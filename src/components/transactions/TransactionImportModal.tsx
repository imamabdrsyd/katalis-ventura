'use client';

import { useState, useRef, useEffect, useId } from 'react';
import { useLanguage } from '@/context/LanguageContext';
import { toast } from 'sonner';
import { AnimatedDialog } from '@/components/ui/AnimatedDialog';
import { X, Upload, FileText, AlertCircle, CheckCircle, Download, Sparkles, Table2, Bot, FileDown } from 'lucide-react';
import { ChannelImportTab } from '@/components/agent/ChannelImportTab';
import { Tabs } from '@/components/ui/Tabs';
import { parseExcelFile, validateFile, detectImportMode } from '@/lib/import/excelParser';
import { normalizeRowDates } from '@/lib/import/importDate';
import { validateRows, validateRowsSmart, sanitizeText } from '@/lib/import/excelValidator';
import { parseImportAmount } from '@/lib/import/importAmount';
import { downloadTemplate, downloadSmartTemplate, downloadErrorReport } from '@/lib/import/templateGenerator';
import { postableAccounts, resolveForCategory, smartResolveTransaction } from '@/lib/import/smartResolver';
import { createTransactionsBulk, type TransactionInsert } from '@/lib/api/transactions';
import {
  createImportBatch,
  finalizeImportBatch,
  type ImportBatchError,
} from '@/lib/api/importBatches';
import { getAccounts } from '@/lib/api/accounts';
import type { ValidationResult, ImportProgress, SmartResolvedRow, ImportMode } from '@/lib/import/types';
import { TransactionExportTab } from './TransactionExportTab';
import type { Account, TransactionCategory } from '@/types';
import { formatCurrency } from '@/lib/utils';

const CATEGORIES: TransactionCategory[] = ['EARN', 'OPEX', 'VAR', 'CAPEX', 'TAX', 'FIN'];

const CONFIDENCE_STYLES = {
  high: 'bg-emerald-50 dark:bg-emerald-900/20 text-emerald-600 dark:text-emerald-400',
  medium: 'bg-amber-50 dark:bg-amber-900/20 text-amber-500 dark:text-amber-400',
  low: 'bg-red-50 dark:bg-red-900/20 text-red-500 dark:text-red-400',
};

type TransactionImportMode = ImportMode | 'channel' | 'export';

interface TransactionImportModalProps {
  isOpen: boolean;
  onClose: () => void;
  businessId: string;
  businessName: string;
  userId: string;
  onImportComplete: (importedAt?: string) => void;
}

export default function TransactionImportModal({
  isOpen,
  onClose,
  businessId,
  businessName,
  userId,
  onImportComplete,
}: TransactionImportModalProps) {
  const { t } = useLanguage();
  const ti = t.importModal;
  // Label kepercayaan hasil smart-resolve. Dulu konstanta modul-level; dipindah
  // ke dalam komponen supaya ikut berganti bahasa.
  const confidenceLabel = (c: 'high' | 'medium' | 'low'): string =>
    ({ high: ti.confidenceHigh, medium: ti.confidenceMedium, low: ti.confidenceLow })[c];
  const [file, setFile] = useState<File | null>(null);
  const [validationResult, setValidationResult] = useState<ValidationResult | null>(null);
  const [progress, setProgress] = useState<ImportProgress>({
    stage: 'idle',
    current: 0,
    total: 0,
    percentage: 0,
    message: ti.msgChooseFile,
  });
  const [importing, setImporting] = useState(false);
  const [accounts, setAccounts] = useState<Account[]>([]);
  const [importMode, setImportMode] = useState<TransactionImportMode>('smart');
  const [smartRows, setSmartRows] = useState<SmartResolvedRow[]>([]);
  const [showFilter, setShowFilter] = useState<'all' | 'review'>('all');
  const fileInputRef = useRef<HTMLInputElement>(null);
  const titleId = useId();
  const sameAccountErrorId = useId();

  // Fetch accounts when modal opens
  useEffect(() => {
    if (isOpen) {
      async function fetchAccounts() {
        try {
          const data = await getAccounts(businessId);
          setAccounts(data);
        } catch (error) {
          console.error('Failed to fetch accounts:', error);
        }
      }

      fetchAccounts();
    } else {
      setAccounts([]);
    }
  }, [isOpen, businessId]);

  /**
   * AI assist pass: ambil baris dengan confidence 'low' (rule-based gagal yakin),
   * kirim deskripsinya ke Gemini untuk klasifikasi kategori, lalu re-resolve akun
   * dengan kategori hasil AI. Enhancement opsional — kalau AI tidak tersedia
   * (quota/error/no key), endpoint return suggestions kosong & hasil rule-based dipakai.
   */
  const aiAssistLowConfidence = async (
    rows: SmartResolvedRow[],
    accountList: Account[]
  ): Promise<SmartResolvedRow[]> => {
    const lowRows = rows
      .map((r, i) => ({ r, i }))
      .filter(({ r }) => r._smart.confidence === 'low')
      .slice(0, 50); // cap hemat token

    if (lowRows.length === 0) return rows;

    try {
      const res = await fetch('/api/ai/smart-import-assist', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          business_id: businessId,
          rows: lowRows.map(({ r, i }) => ({
            index: i,
            description: r.description || r.name,
            category_hint: String(r.category || '').trim() || undefined,
          })),
        }),
      });
      if (!res.ok) return rows;
      const json = await res.json();
      const suggestions: Array<{ index: number; category: TransactionCategory }> = json.suggestions ?? [];
      if (suggestions.length === 0) return rows;

      const updated = [...rows];
      for (const sug of suggestions) {
        const target = updated[sug.index];
        if (!target) continue;
        // Akunnya mengikuti kategori dari AI
        const reResolved = resolveForCategory(target.description || target.name, accountList, sug.category);
        updated[sug.index] = {
          ...target,
          category: sug.category,
          debit_account: reResolved.debit_account_code,
          credit_account: reResolved.credit_account_code,
          _smart: {
            ...target._smart,
            confidence: 'medium', // AI-assisted → naik dari low ke medium
            resolve_source: 'ai_assist',
          },
        };
      }
      return updated;
    } catch {
      return rows; // fallback diam-diam ke rule-based
    }
  };

  const handleFileSelect = async (selectedFile: File) => {
    setFile(null);
    setValidationResult(null);
    setSmartRows([]);

    setProgress({
      stage: 'uploading',
      current: 0,
      total: 0,
      percentage: 0,
      message: ti.msgValidating,
    });

    const fileValidation = validateFile(selectedFile);
    if (!fileValidation.valid) {
      setProgress({
        stage: 'error',
        current: 0,
        total: 0,
        percentage: 0,
        message: fileValidation.error || ti.msgInvalidFile,
      });
      return;
    }

    setFile(selectedFile);

    try {
      setProgress({
        stage: 'parsing',
        current: 0,
        total: 0,
        percentage: 30,
        message: ti.msgReadingFile,
      });

      const data = normalizeRowDates(await parseExcelFile(selectedFile));

      if (data.length === 0) {
        setProgress({
          stage: 'error',
          current: 0,
          total: 0,
          percentage: 0,
          message: ti.msgNoData,
        });
        return;
      }


      // Auto-detect mode
      const detectedMode = detectImportMode(data);
      setImportMode(detectedMode);

      setProgress({
        stage: 'validating',
        current: 0,
        total: data.length,
        percentage: 60,
        message: `Validating ${data.length} rows...`,
      });

      if (detectedMode === 'smart') {
        // Smart mode: validate minimal fields, then auto-resolve
        const validation = validateRowsSmart(data);
        setValidationResult(validation);

        if (validation.validCount > 0) {
          setProgress({
            stage: 'validating',
            current: 0,
            total: validation.validCount,
            percentage: 80,
            message: 'Auto-detecting categories & accounts...',
          });

          // Auto-resolve each valid row (rule-based dulu)
          const resolved: SmartResolvedRow[] = validation.validRows.map((row) => {
            // Pass the raw category column value as a hint (e.g. "Bahan / Kemasan")
            const categoryHint = String(row.data.category || '').trim() || undefined;
            const result = smartResolveTransaction(row.data.description, accounts, categoryHint);
            return {
              ...row.data,
              category: result.category,
              name: result.name,
              debit_account: result.debit_account_code,
              credit_account: result.credit_account_code,
              _smart: {
                confidence: result.confidence,
                pattern_id: result.pattern_id,
                resolve_source: result.resolve_source,
                user_edited: false,
              },
            };
          });

          // AI assist pass: minta Gemini klasifikasi ulang baris low-confidence.
          // Enhancement opsional — kalau quota habis/error, hasil rule-based tetap dipakai.
          const enhanced = await aiAssistLowConfidence(resolved, accounts);
          setSmartRows(enhanced);
        }

        setProgress({
          stage: 'previewing',
          current: validation.validCount,
          total: validation.totalRows,
          percentage: 100,
          message: `${validation.validCount} rows ready, ${validation.errorCount} errors`,
        });
      } else {
        // Full mode: existing validation
        const validation = validateRows(data, accounts);
        setValidationResult(validation);

        setProgress({
          stage: 'previewing',
          current: validation.validCount,
          total: validation.totalRows,
          percentage: 100,
          message: `${validation.validCount} valid rows, ${validation.errorCount} errors`,
        });
      }
    } catch (error) {
      setProgress({
        stage: 'error',
        current: 0,
        total: 0,
        percentage: 0,
        message: error instanceof Error ? error.message : ti.msgParseFailed,
      });
    }
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    const droppedFile = e.dataTransfer.files[0];
    if (droppedFile) {
      handleFileSelect(droppedFile);
    }
  };

  const handleDragOver = (e: React.DragEvent) => {
    e.preventDefault();
  };

  // Update a smart resolved row field
  const updateSmartRow = (index: number, field: keyof SmartResolvedRow, value: string) => {
    setSmartRows((prev) => {
      const updated = [...prev];
      const row = { ...updated[index] };

      if (field === 'category') {
        row.category = value;
      } else if (field === 'name') {
        row.name = value;
      } else if (field === 'debit_account') {
        row.debit_account = value;
      } else if (field === 'credit_account') {
        row.credit_account = value;
      }

      row._smart = { ...row._smart, user_edited: true };
      updated[index] = row;
      return updated;
    });
  };

  const handleImport = async () => {
    if (importMode === 'smart') {
      await handleSmartImport();
    } else {
      await handleFullImport();
    }
  };

  const handleSmartImport = async () => {
    if (smartRows.length === 0) return;

    setImporting(true);
    const importedAt = new Date().toISOString();

    // Buat import batch record dulu (status 'pending')
    let batchId: string | null = null;
    try {
      const batch = await createImportBatch({
        business_id: businessId,
        imported_by: userId,
        file_name: file?.name || 'unknown.xlsx',
        file_size: file?.size,
        mime_type: file?.type || undefined,
        import_mode: 'smart',
        total_rows: smartRows.length,
      });
      batchId = batch.id;
    } catch (err) {
      // Jangan blokir import kalau batch record gagal dibuat —
      // user tetap bisa import, tapi tanpa history tracking.
      console.error('Failed to create import batch:', err);
    }

    try {
      setProgress({
        stage: 'importing',
        current: 0,
        total: smartRows.length,
        percentage: 0,
        message: ti.msgImporting,
      });

      const transactions: TransactionInsert[] = smartRows.map((row) => {
        const debitCode = row.debit_account?.trim();
        const creditCode = row.credit_account?.trim();

        const debitAccount = debitCode ? accounts.find((acc) => acc.account_code === debitCode) : undefined;
        const creditAccount = creditCode ? accounts.find((acc) => acc.account_code === creditCode) : undefined;

        const isDoubleEntry = !!(debitAccount && creditAccount);

        const transaction: TransactionInsert = {
          business_id: businessId,
          created_by: userId,
          date: row.date,
          category: (row.category || 'OPEX').toUpperCase().trim() as TransactionCategory,
          name: sanitizeText(String(row.name || row.description.slice(0, 50))),
          description: sanitizeText(String(row.description)),
          amount: parseImportAmount(row.amount),
          account: isDoubleEntry ? (debitAccount?.account_name || '') : '',
          // Kalau baru satu sisi yang diketahui, sisi itu tetap tersimpan di draft
          debit_account_id: debitAccount?.id,
          credit_account_id: creditAccount?.id,
          is_double_entry: isDoubleEntry,
        };

        if (batchId) {
          transaction.import_batch_id = batchId;
        }

        // Build unit_breakdown meta when qty + unit_price are present
        const qty = row.qty !== undefined && row.qty !== '' ? parseImportAmount(row.qty) : null;
        const unitPrice = row.unit_price !== undefined && row.unit_price !== '' ? parseImportAmount(row.unit_price) : null;
        if (qty && unitPrice) {
          transaction.meta = {
            unit_breakdown: {
              quantity: qty,
              price_per_unit: unitPrice,
              unit: 'pcs',
            },
          };
        }

        return transaction;
      });

      const result = await createTransactionsBulk(transactions, (current, total) => {
        setProgress({
          stage: 'importing',
          current,
          total,
          percentage: Math.round((current / total) * 100),
          message: `Importing row ${current}/${total}...`,
        });
      });

      // Finalize batch status (best-effort, tidak mengganggu alur utama)
      if (batchId) {
        const batchErrors: ImportBatchError[] = result.errors.map((msg) => ({ message: msg }));
        const batchStatus = result.success
          ? 'success'
          : result.inserted > 0
          ? 'partial'
          : 'failed';
        finalizeImportBatch({
          id: batchId,
          inserted_count: result.inserted,
          failed_count: result.failed,
          errors: batchErrors,
          status: batchStatus,
        }).catch((err) => console.error('Failed to finalize import batch:', err));
      }

      if (result.success) {
        setProgress({
          stage: 'success',
          current: result.inserted,
          total: result.inserted,
          percentage: 100,
          message: `Berhasil import ${result.inserted} transaksi!`,
        });

        setTimeout(() => {
          onImportComplete(importedAt);
          handleClose();
        }, 2000);
      } else {
        setProgress({
          stage: 'error',
          current: 0,
          total: 0,
          percentage: 0,
          message: `Import failed: ${result.errors.join(', ')}`,
        });
        setImporting(false);
      }
    } catch (error) {
      // Finalize batch sebagai failed jika ada exception
      if (batchId) {
        finalizeImportBatch({
          id: batchId,
          inserted_count: 0,
          failed_count: smartRows.length,
          errors: [{ message: error instanceof Error ? error.message : ti.msgImportFailed }],
          status: 'failed',
        }).catch((err) => console.error('Failed to finalize import batch:', err));
      }
      setProgress({
        stage: 'error',
        current: 0,
        total: 0,
        percentage: 0,
        message: error instanceof Error ? error.message : ti.msgImportFailed,
      });
      setImporting(false);
    }
  };

  const handleFullImport = async () => {
    if (!validationResult || validationResult.validCount === 0) return;

    setImporting(true);
    const importedAt = new Date().toISOString();

    // Buat import batch record dulu (status 'pending')
    let batchId: string | null = null;
    try {
      const batch = await createImportBatch({
        business_id: businessId,
        imported_by: userId,
        file_name: file?.name || 'unknown.xlsx',
        file_size: file?.size,
        mime_type: file?.type || undefined,
        import_mode: 'full',
        total_rows: validationResult.validCount,
      });
      batchId = batch.id;
    } catch (err) {
      // Impor sengaja tetap lanjut — batch hanya untuk jejak audit, bukan syarat
      // tersimpannya transaksi. Tapi user harus tahu jejak itu tidak ada.
      console.error('Failed to create import batch:', err);
      toast.warning(ti.batchRecordFailed);
    }

    try {
      setProgress({
        stage: 'importing',
        current: 0,
        total: validationResult.validCount,
        percentage: 0,
        message: ti.msgImporting,
      });

      const transactions: TransactionInsert[] = validationResult.validRows.map((row) => {
        const debitCode = row.data.debit_account?.trim();
        const creditCode = row.data.credit_account?.trim();

        const debitAccount = debitCode ? accounts.find((acc) => acc.account_code === debitCode) : undefined;
        const creditAccount = creditCode ? accounts.find((acc) => acc.account_code === creditCode) : undefined;

        const isDoubleEntry = !!(debitAccount && creditAccount);

        const transaction: TransactionInsert = {
          business_id: businessId,
          created_by: userId,
          date: row.data.date,
          category: row.data.category.toUpperCase().trim() as TransactionCategory,
          name: sanitizeText(String(row.data.name)),
          description: sanitizeText(String(row.data.description)),
          amount: parseImportAmount(row.data.amount),
          account: sanitizeText(String(row.data.account)),
        };

        if (batchId) {
          transaction.import_batch_id = batchId;
        }

        if (isDoubleEntry) {
          transaction.debit_account_id = debitAccount!.id;
          transaction.credit_account_id = creditAccount!.id;
          transaction.is_double_entry = true;
        }

        return transaction;
      });

      const result = await createTransactionsBulk(transactions, (current, total) => {
        setProgress({
          stage: 'importing',
          current,
          total,
          percentage: Math.round((current / total) * 100),
          message: `Importing row ${current}/${total}...`,
        });
      });

      // Finalize batch status (best-effort)
      if (batchId) {
        const batchErrors: ImportBatchError[] = result.errors.map((msg) => ({ message: msg }));
        const batchStatus = result.success
          ? 'success'
          : result.inserted > 0
          ? 'partial'
          : 'failed';
        finalizeImportBatch({
          id: batchId,
          inserted_count: result.inserted,
          failed_count: result.failed,
          errors: batchErrors,
          status: batchStatus,
        }).catch((err) => console.error('Failed to finalize import batch:', err));
      }

      if (result.success) {
        setProgress({
          stage: 'success',
          current: result.inserted,
          total: result.inserted,
          percentage: 100,
          message: `Berhasil import ${result.inserted} transaksi!`,
        });

        setTimeout(() => {
          onImportComplete(importedAt);
          handleClose();
        }, 2000);
      } else {
        setProgress({
          stage: 'error',
          current: 0,
          total: 0,
          percentage: 0,
          message: `Import failed: ${result.errors.join(', ')}`,
        });
        setImporting(false);
      }
    } catch (error) {
      // Finalize batch sebagai failed jika ada exception
      if (batchId) {
        finalizeImportBatch({
          id: batchId,
          inserted_count: 0,
          failed_count: validationResult?.validCount ?? 0,
          errors: [{ message: error instanceof Error ? error.message : ti.msgImportFailed }],
          status: 'failed',
        }).catch((err) => console.error('Failed to finalize import batch:', err));
      }
      setProgress({
        stage: 'error',
        current: 0,
        total: 0,
        percentage: 0,
        message: error instanceof Error ? error.message : ti.msgImportFailed,
      });
      setImporting(false);
    }
  };

  const handleDownloadTemplate = () => {
    if (importMode === 'smart') {
      downloadSmartTemplate();
    } else {
      downloadTemplate();
    }
  };

  const handleDownloadErrors = () => {
    if (!validationResult) return;

    const errors = validationResult.invalidRows.flatMap((row) =>
      row.errors.map((err) => ({
        row: err.row,
        column: err.column,
        message: err.message,
        originalValue: err.originalValue,
        suggestion: err.suggestion,
      }))
    );

    downloadErrorReport(errors);
  };

  const handleClose = () => {
    setFile(null);
    setValidationResult(null);
    setSmartRows([]);
    setProgress({
      stage: 'idle',
      current: 0,
      total: 0,
      percentage: 0,
      message: ti.msgChooseFile,
    });
    setImporting(false);
    setImportMode('smart');
    setShowFilter('all');
    onClose();
  };

  const filteredSmartRows = showFilter === 'review'
    ? smartRows.filter((r) => r._smart.confidence !== 'high')
    : smartRows;

  const reviewCount = smartRows.filter((r) => r._smart.confidence !== 'high').length;

  // Nomor baris yang akun debit dan kreditnya sama. Satu saja membuat server menolak seluruh file.
  const sameAccountRows = smartRows.flatMap((r, i) =>
    r.debit_account && r.debit_account === r.credit_account ? [i + 1] : []
  );
  const accountOptions = postableAccounts(accounts);

  const importCount = importMode === 'smart' ? smartRows.length : (validationResult?.validCount || 0);
  // Panel unggah/template hanya milik alur import berkas; channel & export punya panelnya sendiri.
  const isFileImportMode = importMode === 'smart' || importMode === 'full';

  return (
    <AnimatedDialog
      isOpen={isOpen}
      onClose={onClose}
      ariaLabelledBy={titleId}
      panelClassName="bg-white dark:bg-gray-800 rounded-2xl shadow-xl max-w-5xl w-full max-h-modal overflow-hidden flex flex-col"
      backdropClassName="fixed inset-0 bg-black/40 z-50 flex items-center justify-center p-4 backdrop-blur-sm"
    >
        {/* Header */}
        <div className="flex items-center justify-between p-6 border-b border-gray-200 dark:border-gray-700">
          <h2 id={titleId} className="text-2xl font-bold text-gray-900 dark:text-white">{ti.title}</h2>
          <button
            onClick={handleClose}
            className="p-2 hover:bg-gray-100 dark:hover:bg-gray-700 rounded-lg transition-colors"
            disabled={importing}
            aria-label={t.common.close}
          >
            <X className="h-5 w-5 text-gray-500 dark:text-gray-400" />
          </button>
        </div>

        {/* Content */}
        <div className="flex-1 overflow-y-auto p-6 space-y-6 min-h-[480px] transition-[min-height] duration-300 ease-out">
          {/* Mode Toggle */}
          {(progress.stage === 'idle' || progress.stage === 'error' || importMode === 'channel' || importMode === 'export') && (
            <Tabs<TransactionImportMode>
              value={importMode}
              onChange={setImportMode}
              scrollable
              tabs={[
                { value: 'smart', label: ti.tabSmart, icon: <Sparkles className="h-4 w-4" /> },
                { value: 'full', label: ti.tabFull, icon: <Table2 className="h-4 w-4" /> },
                { value: 'channel', label: ti.tabChannel, icon: <Bot className="h-4 w-4" /> },
                { value: 'export', label: ti.tabExport, icon: <FileDown className="h-4 w-4" /> },
              ]}
            />
          )}

          {/* Channel CSV Tab */}
          {importMode === 'channel' && (
            <ChannelImportTab
              businessId={businessId}
              onImportComplete={() => { onImportComplete(); handleClose(); }}
            />
          )}

          {/* Export Tab */}
          {importMode === 'export' && (
            <TransactionExportTab businessId={businessId} businessName={businessName} />
          )}

          {/* Template Download — only for smart/full modes */}
          {isFileImportMode && (
            <div className="bg-gray-50 dark:bg-gray-800 border border-gray-200 dark:border-gray-700 rounded-lg p-4">
              <div className="flex flex-col sm:flex-row sm:items-start gap-3">
                <div className="flex items-start gap-3 flex-1">
                  <FileText className="h-5 w-5 text-gray-500 dark:text-gray-400 flex-shrink-0 mt-0.5" />
                  <div className="flex-1">
                    <h3 className="font-semibold text-gray-800 dark:text-gray-200">
                      {importMode === 'smart' ? ti.templateSmartTitle : ti.templateFullTitle}
                    </h3>
                    <p className="text-sm text-gray-500 dark:text-gray-400 mt-1">
                      {importMode === 'smart'
                        ? ti.templateSmartHint
                        : ti.templateFullHint}
                    </p>
                  </div>
                </div>
                <button
                  onClick={handleDownloadTemplate}
                  className="btn-primary-glow flex items-center justify-center gap-2 w-full sm:w-auto whitespace-nowrap"
                >
                  <Download className="h-4 w-4" />
                  <span>{ti.downloadTemplate}</span>
                </button>
              </div>
            </div>
          )}

          {/* File Upload — only for smart/full modes */}
          {isFileImportMode && (progress.stage === 'idle' || progress.stage === 'error') && (
            <div
              onDrop={handleDrop}
              onDragOver={handleDragOver}
              onClick={() => fileInputRef.current?.click()}
              className="border-2 border-dashed border-gray-300 dark:border-gray-600 rounded-lg p-12 text-center cursor-pointer hover:border-indigo-400 dark:hover:border-indigo-500 transition-colors"
            >
              <Upload className="h-12 w-12 text-gray-400 dark:text-gray-500 mx-auto mb-4" />
              <p className="text-lg font-medium text-gray-700 dark:text-gray-300 mb-2">
                {ti.dropzone}
              </p>
              <p className="text-sm text-gray-500 dark:text-gray-400">
                {ti.dropzoneFormat}
              </p>
              <input
                ref={fileInputRef}
                type="file"
                accept=".xlsx,.xls,.csv"
                onChange={(e) => {
                  const selectedFile = e.target.files?.[0];
                  if (selectedFile) handleFileSelect(selectedFile);
                }}
                className="hidden"
              />
            </div>
          )}

          {/* Error Message */}
          {progress.stage === 'error' && (
            <div className="bg-red-50 dark:bg-red-900/20 border border-red-200 dark:border-red-800 rounded-lg p-4">
              <div className="flex items-start gap-3">
                <AlertCircle className="h-5 w-5 text-red-500 dark:text-red-400 flex-shrink-0 mt-0.5" />
                <div>
                  <h3 className="font-semibold text-red-900 dark:text-red-100">{ti.errorHeading}</h3>
                  <p className="text-sm text-red-500 dark:text-red-300 mt-1">{progress.message}</p>
                </div>
              </div>
            </div>
          )}

          {/* Progress */}
          {(progress.stage === 'parsing' || progress.stage === 'validating' || progress.stage === 'importing') && (
            <div className="space-y-3">
              <div className="flex items-center justify-between">
                <span className="text-sm font-medium text-gray-700 dark:text-gray-300">
                  {progress.message}
                </span>
                <span className="text-sm text-gray-500 dark:text-gray-400">{progress.percentage}%</span>
              </div>
              <div className="w-full bg-gray-200 dark:bg-gray-700 rounded-full h-2">
                <div
                  className="bg-indigo-600 h-2 rounded-full transition-all duration-300"
                  style={{ width: `${progress.percentage}%` }}
                />
              </div>
            </div>
          )}

          {/* Smart Mode Preview */}
          {importMode === 'smart' && smartRows.length > 0 && progress.stage === 'previewing' && (
            <div className="space-y-4">
              {/* Summary Cards */}
              <div className="grid grid-cols-3 gap-3">
                <div className="bg-emerald-50 dark:bg-emerald-900/20 border border-emerald-200 dark:border-emerald-800 rounded-lg p-3 text-center">
                  <div className="text-xl font-bold text-emerald-600 dark:text-emerald-400">{smartRows.length}</div>
                  <div className="text-xs text-emerald-600 dark:text-emerald-400">{ti.statTotalRows}</div>
                </div>
                <div className="bg-emerald-50 dark:bg-emerald-900/20 border border-emerald-200 dark:border-emerald-800 rounded-lg p-3 text-center">
                  <div className="text-xl font-bold text-emerald-600 dark:text-emerald-400">
                    {smartRows.filter((r) => r._smart.confidence === 'high').length}
                  </div>
                  <div className="text-xs text-emerald-600 dark:text-emerald-400">{ti.statAutoDetected}</div>
                </div>
                <div className={`border rounded-lg p-3 text-center ${reviewCount > 0 ? 'bg-amber-50 dark:bg-amber-900/20 border-amber-200 dark:border-amber-800' : 'bg-emerald-50 dark:bg-emerald-900/20 border-emerald-200 dark:border-emerald-800'}`}>
                  <div className={`text-xl font-bold ${reviewCount > 0 ? 'text-amber-500 dark:text-amber-400' : 'text-emerald-600 dark:text-emerald-400'}`}>
                    {reviewCount}
                  </div>
                  <div className={`text-xs ${reviewCount > 0 ? 'text-amber-500 dark:text-amber-400' : 'text-emerald-600 dark:text-emerald-400'}`}>
                    {ti.statNeedsReview}
                  </div>
                </div>
              </div>

              {/* Validation Errors */}
              {validationResult && validationResult.errorCount > 0 && (
                <div className="bg-red-50 dark:bg-red-900/20 border border-red-200 dark:border-red-800 rounded-lg p-4">
                  <div className="flex items-start justify-between gap-3">
                    <div className="flex-1">
                      <h3 className="font-semibold text-red-900 dark:text-red-100 mb-2">
                        {ti.invalidRowsSkipped(validationResult.errorCount)}
                      </h3>
                      <div className="max-h-24 overflow-y-auto space-y-1">
                        {validationResult.invalidRows.slice(0, 5).map((row) => (
                          <div key={row.row} className="text-sm text-red-700 dark:text-red-300">
                            <span className="font-medium">Row {row.row}:</span>{' '}
                            {row.errors.map((e) => e.message).join(', ')}
                          </div>
                        ))}
                      </div>
                    </div>
                    <button
                      onClick={handleDownloadErrors}
                      className="px-3 py-2 bg-red-600 text-white rounded-lg hover:bg-red-700 transition-colors text-xs flex items-center gap-1.5 flex-shrink-0"
                    >
                      <Download className="h-3.5 w-3.5" />
                      Errors
                    </button>
                  </div>
                </div>
              )}

              {/* Filter */}
              <div className="flex items-center gap-2">
                <span className="text-sm text-gray-500 dark:text-gray-400">Tampilkan:</span>
                <button
                  onClick={() => setShowFilter('all')}
                  className={`px-3 py-1 text-xs rounded-lg transition-colors ${
                    showFilter === 'all'
                      ? 'bg-gray-900 dark:bg-gray-100 text-white dark:text-gray-900'
                      : 'bg-gray-100 dark:bg-gray-700 text-gray-600 dark:text-gray-400'
                  }`}
                >
                  {ti.filterAll(smartRows.length)}
                </button>
                {reviewCount > 0 && (
                  <button
                    onClick={() => setShowFilter('review')}
                    className={`px-3 py-1 text-xs rounded-lg transition-colors ${
                      showFilter === 'review'
                        ? 'bg-amber-500 text-white'
                        : 'bg-amber-50 dark:bg-amber-900/20 text-amber-600 dark:text-amber-400'
                    }`}
                  >
                    {ti.filterReview(reviewCount)}
                  </button>
                )}
              </div>

              {/* Smart Preview Table */}
              <div className="border border-gray-200 dark:border-gray-700 rounded-lg overflow-hidden">
                <div className="overflow-x-auto">
                  <table className="w-full text-sm">
                    <thead className="bg-gray-50 dark:bg-gray-900">
                      <tr>
                        <th className="px-3 py-2 text-left font-medium text-gray-600 dark:text-gray-400 w-8">#</th>
                        <th className="px-3 py-2 text-left font-medium text-gray-600 dark:text-gray-400">Tanggal</th>
                        <th className="px-3 py-2 text-left font-medium text-gray-600 dark:text-gray-400 min-w-[120px] sm:min-w-[200px]">Deskripsi</th>
                        <th className="px-3 py-2 text-right font-medium text-gray-600 dark:text-gray-400">Nominal</th>
                        <th className="px-3 py-2 text-left font-medium text-gray-600 dark:text-gray-400">
                          <span className="flex items-center gap-1">
                            <Sparkles className="h-3 w-3 text-primary-500" />
                            {ti.colCategory}
                          </span>
                        </th>
                        <th className="px-3 py-2 text-left font-medium text-gray-600 dark:text-gray-400">
                          <span className="flex items-center gap-1">
                            <Sparkles className="h-3 w-3 text-primary-500" />
                            {ti.colDebit}
                          </span>
                        </th>
                        <th className="px-3 py-2 text-left font-medium text-gray-600 dark:text-gray-400">
                          <span className="flex items-center gap-1">
                            <Sparkles className="h-3 w-3 text-primary-500" />
                            {ti.colCredit}
                          </span>
                        </th>
                        <th className="px-3 py-2 text-center font-medium text-gray-600 dark:text-gray-400 w-16">Status</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-gray-100 dark:divide-gray-700">
                      {filteredSmartRows.map((row, idx) => {
                        const realIndex = showFilter === 'review'
                          ? smartRows.findIndex((r) => r === row)
                          : idx;
                        const sameAccount = sameAccountRows.includes(realIndex + 1);
                        const accountSelectClass = `bg-primary-50 dark:bg-primary-900/20 border rounded px-2 py-1 text-xs max-w-[140px] cursor-pointer ${
                          sameAccount ? 'border-red-500 dark:border-red-400' : 'border-primary-200 dark:border-primary-800'
                        }`;
                        return (
                          <tr key={realIndex} className="bg-white dark:bg-gray-800 hover:bg-gray-50 dark:hover:bg-gray-700/30">
                            <td className="px-3 py-2 text-gray-400 dark:text-gray-500 text-xs">{realIndex + 1}</td>
                            <td className="px-3 py-2 text-gray-900 dark:text-gray-100 whitespace-nowrap">{row.date}</td>
                            <td className="px-3 py-2 text-gray-900 dark:text-gray-100">
                              <div className="max-w-[250px] truncate" title={row.description}>
                                {row.description}
                              </div>
                            </td>
                            <td className="px-3 py-2 text-right text-gray-900 dark:text-gray-100 whitespace-nowrap font-medium">
                              {formatCurrency(parseImportAmount(row.amount))}
                              {row.qty && row.unit_price && (
                                <div className="text-[10px] text-gray-400 dark:text-gray-500 font-normal mt-0.5">
                                  {String(row.qty)} × {formatCurrency(parseImportAmount(row.unit_price))}
                                </div>
                              )}
                            </td>
                            {/* Category (editable) */}
                            <td className="px-3 py-2">
                              <select
                                value={row.category}
                                onChange={(e) => updateSmartRow(realIndex, 'category', e.target.value)}
                                className="bg-primary-50 dark:bg-primary-900/20 border border-primary-200 dark:border-primary-800 rounded px-2 py-1 text-xs font-medium text-primary-700 dark:text-primary-300 cursor-pointer"
                              >
                                {CATEGORIES.map((cat) => (
                                  <option key={cat} value={cat}>{cat} — {t.categories[cat]}</option>
                                ))}
                              </select>
                            </td>
                            {/* Debit Account (editable) */}
                            <td className="px-3 py-2">
                              <select
                                value={row.debit_account || ''}
                                onChange={(e) => updateSmartRow(realIndex, 'debit_account', e.target.value)}
                                aria-invalid={sameAccount || undefined}
                                aria-describedby={sameAccount ? sameAccountErrorId : undefined}
                                className={accountSelectClass}
                              >
                                <option value="">—</option>
                                {accountOptions.map((acc) => (
                                  <option key={acc.id} value={acc.account_code}>
                                    {acc.account_code} {acc.account_name}
                                  </option>
                                ))}
                              </select>
                            </td>
                            {/* Credit Account (editable) */}
                            <td className="px-3 py-2">
                              <select
                                value={row.credit_account || ''}
                                onChange={(e) => updateSmartRow(realIndex, 'credit_account', e.target.value)}
                                aria-invalid={sameAccount || undefined}
                                aria-describedby={sameAccount ? sameAccountErrorId : undefined}
                                className={accountSelectClass}
                              >
                                <option value="">—</option>
                                {accountOptions.map((acc) => (
                                  <option key={acc.id} value={acc.account_code}>
                                    {acc.account_code} {acc.account_name}
                                  </option>
                                ))}
                              </select>
                            </td>
                            {/* Confidence */}
                            <td className="px-3 py-2 text-center">
                              <span className="inline-flex items-center gap-1">
                                <span
                                  className={`inline-flex items-center px-2 py-0.5 rounded-full text-[10px] font-semibold ${CONFIDENCE_STYLES[row._smart.confidence]}`}
                                  title={row._smart.resolve_source}
                                >
                                  {row._smart.user_edited ? ti.edited : confidenceLabel(row._smart.confidence)}
                                </span>
                                {row._smart.resolve_source === 'ai_assist' && !row._smart.user_edited && (
                                  <span
                                    className="inline-flex items-center gap-0.5 px-1.5 py-0.5 rounded-full text-[9px] font-semibold bg-primary-50 dark:bg-primary-900/30 text-primary-600 dark:text-primary-400"
                                    title={ti.aiAssistedCategory}
                                  >
                                    <Sparkles className="w-2.5 h-2.5" /> AI
                                  </span>
                                )}
                              </span>
                            </td>
                          </tr>
                        );
                      })}
                    </tbody>
                  </table>
                </div>
                {filteredSmartRows.length === 0 && (
                  <div className="text-center py-8 text-gray-400 dark:text-gray-500 text-sm">
                    {ti.noRowsToReview}
                  </div>
                )}
              </div>
            </div>
          )}

          {/* Full Mode Preview */}
          {importMode === 'full' && validationResult && progress.stage === 'previewing' && (
            <div className="space-y-4">
              <div className="grid grid-cols-2 gap-4">
                <div className="bg-green-50 dark:bg-green-900/20 border border-green-200 dark:border-green-800 rounded-lg p-4">
                  <div className="flex items-center gap-3">
                    <CheckCircle className="h-8 w-8 text-green-600 dark:text-green-400" />
                    <div>
                      <div className="text-2xl font-bold text-green-900 dark:text-green-100">
                        {validationResult.validCount}
                      </div>
                      <div className="text-sm text-green-700 dark:text-green-300">{ti.statValidRows}</div>
                    </div>
                  </div>
                </div>

                <div className="bg-red-50 dark:bg-red-900/20 border border-red-200 dark:border-red-800 rounded-lg p-4">
                  <div className="flex items-center gap-3">
                    <AlertCircle className="h-8 w-8 text-red-500 dark:text-red-400" />
                    <div>
                      <div className="text-2xl font-bold text-red-900 dark:text-red-100">
                        {validationResult.errorCount}
                      </div>
                      <div className="text-sm text-red-500 dark:text-red-300">{ti.statErrors}</div>
                    </div>
                  </div>
                </div>
              </div>

              {/* Error Details */}
              {validationResult.errorCount > 0 && (
                <div className="bg-yellow-50 dark:bg-yellow-900/20 border border-yellow-200 dark:border-yellow-800 rounded-lg p-4">
                  <div className="flex items-start justify-between gap-3">
                    <div className="flex-1">
                      <h3 className="font-semibold text-yellow-900 dark:text-yellow-100 mb-2">
                        {ti.rowsHaveErrors(validationResult.errorCount)}
                      </h3>
                      <div className="max-h-40 overflow-y-auto space-y-1">
                        {validationResult.invalidRows.slice(0, 10).map((row) => (
                          <div key={row.row} className="text-sm text-yellow-800 dark:text-yellow-200">
                            <span className="font-medium">Row {row.row}:</span>{' '}
                            {row.errors.map((e) => e.message).join(', ')}
                          </div>
                        ))}
                        {validationResult.invalidRows.length > 10 && (
                          <div className="text-sm text-yellow-700 dark:text-yellow-300 italic">
                            ... dan {validationResult.invalidRows.length - 10} error lainnya
                          </div>
                        )}
                      </div>
                    </div>
                    <button
                      onClick={handleDownloadErrors}
                      className="px-3 py-2 bg-yellow-600 text-white rounded-lg hover:bg-yellow-700 transition-colors text-sm flex items-center gap-2 flex-shrink-0"
                    >
                      <Download className="h-4 w-4" />
                      {ti.downloadErrors}
                    </button>
                  </div>
                </div>
              )}

              {/* Preview Table */}
              {validationResult.validCount > 0 && (
                <div>
                  <h3 className="font-semibold text-gray-900 dark:text-white mb-3">
                    {ti.previewFirstRows}
                  </h3>
                  <div className="border border-gray-200 dark:border-gray-700 rounded-lg overflow-hidden">
                    <div className="overflow-x-auto">
                      <table className="w-full text-sm">
                        <thead className="bg-gray-50 dark:bg-gray-900">
                          <tr>
                            <th className="px-4 py-2 text-left font-medium text-gray-700 dark:text-gray-300">{ti.colDate}</th>
                            <th className="px-4 py-2 text-left font-medium text-gray-700 dark:text-gray-300">{ti.colCategory}</th>
                            <th className="px-4 py-2 text-left font-medium text-gray-700 dark:text-gray-300">{ti.colName}</th>
                            <th className="px-4 py-2 text-left font-medium text-gray-700 dark:text-gray-300">{ti.colDescription}</th>
                            <th className="px-4 py-2 text-right font-medium text-gray-700 dark:text-gray-300">{ti.colAmount}</th>
                            <th className="px-4 py-2 text-left font-medium text-gray-700 dark:text-gray-300">{ti.colAccount}</th>
                            {validationResult.validRows.some((r) => r.data.debit_account || r.data.credit_account) && (
                              <>
                                <th className="px-4 py-2 text-left font-medium text-gray-700 dark:text-gray-300">{ti.colDebit}</th>
                                <th className="px-4 py-2 text-left font-medium text-gray-700 dark:text-gray-300">{ti.colCredit}</th>
                              </>
                            )}
                          </tr>
                        </thead>
                        <tbody className="divide-y divide-gray-200 dark:divide-gray-700">
                          {validationResult.validRows.slice(0, 10).map((row, idx) => {
                            const showDoubleEntry = validationResult.validRows.some(
                              (r) => r.data.debit_account || r.data.credit_account
                            );
                            return (
                              <tr key={idx} className="bg-white dark:bg-gray-800">
                                <td className="px-4 py-2 text-gray-900 dark:text-gray-100">{row.data.date}</td>
                                <td className="px-4 py-2 text-gray-900 dark:text-gray-100">{row.data.category}</td>
                                <td className="px-4 py-2 text-gray-900 dark:text-gray-100">{row.data.name}</td>
                                <td className="px-4 py-2 text-gray-900 dark:text-gray-100">{row.data.description}</td>
                                <td className="px-4 py-2 text-right text-gray-900 dark:text-gray-100">
                                  {parseImportAmount(row.data.amount).toLocaleString('id-ID')}
                                </td>
                                <td className="px-4 py-2 text-gray-900 dark:text-gray-100">{row.data.account}</td>
                                {showDoubleEntry && (
                                  <>
                                    <td className="px-4 py-2 text-gray-900 dark:text-gray-100">{row.data.debit_account || '-'}</td>
                                    <td className="px-4 py-2 text-gray-900 dark:text-gray-100">{row.data.credit_account || '-'}</td>
                                  </>
                                )}
                              </tr>
                            );
                          })}
                        </tbody>
                      </table>
                    </div>
                  </div>
                </div>
              )}
            </div>
          )}

          {/* Success Message */}
          {progress.stage === 'success' && (
            <div className="bg-green-50 dark:bg-green-900/20 border border-green-200 dark:border-green-800 rounded-lg p-6 text-center">
              <CheckCircle className="h-16 w-16 text-green-600 dark:text-green-400 mx-auto mb-4" />
              <h3 className="text-xl font-semibold text-green-900 dark:text-green-100 mb-2">
                Import Berhasil!
              </h3>
              <p className="text-green-700 dark:text-green-300">{progress.message}</p>
            </div>
          )}
        </div>

        {/* Footer */}
        {progress.stage === 'previewing' && importCount > 0 && (
          <div className="p-6 border-t border-gray-200 dark:border-gray-700 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div className="text-sm text-gray-500 dark:text-gray-400 empty:hidden">
              {importMode === 'smart' && sameAccountRows.length === 0 && (
                <span className="flex items-center gap-1.5">
                  <Sparkles className="h-3.5 w-3.5 text-primary-500" />
                  {ti.smartFooter(smartRows.filter((r) => r._smart.confidence === 'high').length)}
                </span>
              )}
              {importMode === 'smart' && sameAccountRows.length > 0 && (
                <span id={sameAccountErrorId} role="alert" className="flex items-start gap-1.5 text-red-500 dark:text-red-400">
                  <AlertCircle className="h-4 w-4 mt-0.5 shrink-0" />
                  {ti.sameAccountRows(sameAccountRows.join(', '))}
                </span>
              )}
            </div>
            <div className="flex justify-end gap-3 shrink-0 sm:ml-auto">
              <button
                onClick={handleClose}
                className="btn-ghost"
                disabled={importing}
              >
                {t.common.cancel}
              </button>
              <button
                onClick={handleImport}
                disabled={importCount === 0 || importing || (importMode === 'smart' && sameAccountRows.length > 0)}
                className="btn-primary"
              >
                {importing ? ti.importing : ti.importButton(importCount)}
              </button>
            </div>
          </div>
        )}
    </AnimatedDialog>
  );
}
