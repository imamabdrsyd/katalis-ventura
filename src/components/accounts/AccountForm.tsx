'use client';

import { useState, useEffect, useCallback, useId, useRef } from 'react';
import type { Account, AccountType, NormalBalance, TransactionCategory, Contact } from '@/types';
import { AlertCircle, Check, ChevronDown } from 'lucide-react';
import * as accountsApi from '@/lib/api/accounts';
import * as contactsApi from '@/lib/api/contacts';
import FloatingField, { FloatingSelect } from '@/components/ui/FloatingField';
import { renderWithStrong } from '@/components/ui/RichText';
import { useLanguage } from '@/context/LanguageContext';
import { getErrorMessage } from '@/lib/utils';

export interface AccountFormData {
  account_code: string;
  account_name: string;
  account_type: AccountType;
  normal_balance: NormalBalance;
  parent_account_id?: string;
  description?: string;
  sort_order: number;
  default_category?: TransactionCategory;
  is_retained_earnings?: boolean;
  is_stock?: boolean;             // EQUITY: tandai akun modal disetor pemilik/investor
  is_dividend?: boolean;          // EQUITY: tandai akun Dividen / Prive
  is_dividend_payable?: boolean;  // LIABILITY: tandai akun Hutang Dividen
  profit_share_pct?: number | null;        // EQUITY is_stock: hak atas laba (%)
  owner_stock_account_id?: string | null;  // EQUITY is_dividend: akun stock pemiliknya
  contact_id?: string | null;              // EQUITY is_stock: link ke kontak pemilik
  is_cash_equivalent?: boolean;   // ASSET: tandai akun sebagai Kas / Setara Kas
  is_trade_receivable?: boolean;  // ASSET: tandai akun sebagai Piutang Usaha
  is_operating_payable?: boolean; // LIABILITY: tandai akun sebagai Hutang Operasional
  // Depreciation fields (PSAK 16) — only for ASSET + CAPEX
  useful_life_months?: number;
  residual_value?: number;
  acquisition_date?: string;
}

interface AccountFormProps {
  account?: Account | null;
  onSubmit: (data: AccountFormData) => Promise<void>;
  onCancel: () => void;
  loading?: boolean;
  businessId: string;
  existingCodes: string[];
  parentAccounts: Account[]; // Main accounts (parent_account_id IS NULL)
  parentAccountId?: string; // Pre-selected parent (when adding sub-account from card)
  /** Prefill nama (mis. dari kata kunci pencarian di dropdown akun transaksi) */
  initialName?: string;
}

// Helper: suggest normal balance based on type
/**
 * Nama yang lazim untuk rekening tempat uang disimpan (bank, e-wallet, kas).
 * HANYA untuk menampilkan saran yang bisa ditolak — tidak pernah menyetel
 * flag diam-diam (lihat aturan klasifikasi: struktur data, bukan keyword).
 * Kata piutang/hutang/kasbon/talangan dikecualikan.
 */
function looksLikeCashAccountName(name: string): boolean {
  const lower = name.toLowerCase();
  if (/piutang|hutang|utang|kasbon|talangan|pinjaman|receivable|payable/.test(lower)) return false;
  return /\b(kas|cash|bank|rekening|tabungan|giro)\b|\b(bca|bri|bni|mandiri|cimb|permata|btn|bsi|jago|seabank|blu)\b|gopay|ovo|\bdana\b|shopeepay|linkaja|e-?wallet|dompet/.test(lower);
}

function suggestNormalBalance(type: AccountType): NormalBalance {
  return ['ASSET', 'EXPENSE'].includes(type) ? 'DEBIT' : 'CREDIT';
}

export function AccountForm({
  account,
  onSubmit,
  onCancel,
  loading = false,
  businessId,
  existingCodes,
  parentAccounts,
  parentAccountId,
  initialName,
}: AccountFormProps) {
  const { t } = useLanguage();
  const af = t.accountForm;
  const isEditMode = !!account;
  const isSystemAccount = !!account?.is_system;

  const [formData, setFormData] = useState<AccountFormData>({
    account_code: account?.account_code || '',
    account_name: account?.account_name || initialName || '',
    account_type: account?.account_type || 'ASSET',
    normal_balance: account?.normal_balance || 'DEBIT',
    parent_account_id: account?.parent_account_id || parentAccountId || '',
    description: account?.description || '',
    sort_order: account?.sort_order || 0,
    default_category: account?.default_category,
    is_retained_earnings: account?.is_retained_earnings ?? false,
    is_stock: account?.is_stock ?? false,
    is_dividend: account?.is_dividend ?? false,
    is_dividend_payable: account?.is_dividend_payable ?? false,
    profit_share_pct: account?.profit_share_pct ?? null,
    owner_stock_account_id: account?.owner_stock_account_id ?? null,
    contact_id: account?.contact_id ?? null,
    is_cash_equivalent: account?.is_cash_equivalent ?? false,
    is_trade_receivable: account?.is_trade_receivable ?? false,
    is_operating_payable: account?.is_operating_payable ?? false,
    useful_life_months: account?.useful_life_months,
    residual_value: account?.residual_value,
    acquisition_date: account?.acquisition_date,
  });

  const [errors, setErrors] = useState<Record<string, string>>({});
  // Kode akun punya EMPAT pesan yang bisa muncul bergantian (hasil validasi,
  // hint auto, error rentang, error field) dan sebagiannya datang async —
  // semuanya dikumpulkan di satu live region supaya diumumkan saat berubah.
  const codeStatusId = `${useId()}-code-status`;
  const [loadingCode, setLoadingCode] = useState(false);
  const [codeRangeError, setCodeRangeError] = useState<string | null>(null);
  const [guideOpen, setGuideOpen] = useState(true);
  // Track auto-generated suggestion separately so user can override
  const [suggestedCode, setSuggestedCode] = useState('');
  const [codeValidation, setCodeValidation] = useState<{ valid: boolean; message: string } | null>(null);
  // Kode akun dibuat otomatis — field-nya baru dibuka bila user minta ("Ubah")
  // atau ada masalah dengan kode. Pemilik usaha tidak perlu memikirkan kode.
  const [codeExpanded, setCodeExpanded] = useState(false);
  // Setelah user memilih kategori sendiri, tebakan dari nama akun berhenti
  // menimpanya.
  const categoryTouchedRef = useRef(false);
  // Saran "tandai sebagai rekening kas" yang sudah ditolak user.
  const [cashHintDismissed, setCashHintDismissed] = useState(false);

  // Kontak (untuk link akun is_stock ke pemilik) & daftar akun stock (untuk mapping owner akun dividen)
  const [contacts, setContacts] = useState<Contact[]>([]);
  const [stockAccounts, setStockAccounts] = useState<Account[]>([]);
  useEffect(() => {
    if (formData.account_type !== 'EQUITY') return;
    contactsApi.getContacts(businessId).then(setContacts).catch(() => {});
    accountsApi
      .getAccounts(businessId, false)
      .then((accs) =>
        setStockAccounts(accs.filter((a) => a.is_stock && a.id !== account?.id))
      )
      .catch(() => {});
  }, [businessId, formData.account_type, account?.id]);

  // Get the selected parent for display and validation
  const selectedParent = parentAccounts.find(p => p.id === formData.parent_account_id);

  // Auto-generate code when parent changes (create mode only)
  useEffect(() => {
    if (isEditMode || !formData.parent_account_id) return;

    async function generateCode() {
      setLoadingCode(true);
      setCodeRangeError(null);
      setCodeValidation(null);
      try {
        const nextCode = await accountsApi.getNextAccountCode(businessId, formData.parent_account_id!);
        setSuggestedCode(nextCode);
        setFormData(prev => ({
          ...prev,
          account_code: nextCode,
          sort_order: parseInt(nextCode) || 0,
        }));
      } catch (err) {
        console.error('Failed to generate code:', err);
        setCodeRangeError(getErrorMessage(err, af.errCodeGenerate));
      } finally {
        setLoadingCode(false);
      }
    }

    generateCode();
  }, [formData.parent_account_id, businessId, isEditMode, af]);

  // Auto-set type and normal balance when parent changes
  useEffect(() => {
    if (isEditMode || !formData.parent_account_id) return;

    const parent = parentAccounts.find(p => p.id === formData.parent_account_id);
    if (parent) {
      setFormData(prev => ({
        ...prev,
        account_type: parent.account_type,
        normal_balance: suggestNormalBalance(parent.account_type),
      }));
    }
  }, [formData.parent_account_id, parentAccounts, isEditMode]);

  // Validate account code on change (create mode, when user edits manually)
  const validateAccountCode = useCallback((code: string) => {
    if (!code) {
      setCodeValidation(null);
      return;
    }

    // Must be 4-digit numeric
    if (!/^\d{4}$/.test(code)) {
      setCodeValidation({ valid: false, message: af.errCodeFormat });
      return;
    }

    // Must be within parent range
    if (selectedParent) {
      const baseCode = parseInt(selectedParent.account_code);
      const codeNum = parseInt(code);
      const minCode = baseCode + 1;
      const maxCode = baseCode + 999;
      if (codeNum < minCode || codeNum > maxCode) {
        setCodeValidation({ valid: false, message: `Kode harus dalam rentang ${minCode}–${maxCode}` });
        return;
      }
    }

    // Must not be already taken
    if (existingCodes.includes(code)) {
      setCodeValidation({ valid: false, message: af.codeTakenLive });
      return;
    }

    setCodeValidation({ valid: true, message: af.codeValid });
  }, [selectedParent, existingCodes, af]);

  // Handle manual account code input
  const handleCodeChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const value = e.target.value.replace(/\D/g, '').slice(0, 4); // numeric only, max 4 chars
    setFormData(prev => ({
      ...prev,
      account_code: value,
      sort_order: parseInt(value) || 0,
    }));
    validateAccountCode(value);
    // Clear submit-time errors for this field
    if (errors.account_code) {
      setErrors(prev => {
        const next = { ...prev };
        delete next.account_code;
        return next;
      });
    }
  };

  const validate = (): boolean => {
    const newErrors: Record<string, string> = {};

    if (!formData.parent_account_id && !isEditMode) {
      newErrors.parent_account_id = af.errParentRequired;
    }

    if (!formData.account_name.trim()) {
      newErrors.account_name = af.errNameRequired;
    } else if (formData.account_name.length < 3) {
      newErrors.account_name = af.errNameMin;
    } else if (formData.account_name.length > 100) {
      newErrors.account_name = af.errNameMax;
    }

    if (!formData.account_code) {
      newErrors.account_code = af.errCodeMissing;
    } else if (!isEditMode) {
      if (!/^\d{4}$/.test(formData.account_code)) {
        newErrors.account_code = af.errCodeFormat;
      } else if (selectedParent) {
        const baseCode = parseInt(selectedParent.account_code);
        const codeNum = parseInt(formData.account_code);
        if (codeNum < baseCode + 1 || codeNum > baseCode + 999) {
          newErrors.account_code = `Kode harus dalam rentang ${baseCode + 1}–${baseCode + 999}`;
        } else if (existingCodes.includes(formData.account_code)) {
          newErrors.account_code = af.errCodeTaken;
        }
      } else if (existingCodes.includes(formData.account_code)) {
        newErrors.account_code = af.errCodeTaken;
      }
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (validate()) {
      await onSubmit(formData);
    }
  };

  const handleChange = (
    e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement>
  ) => {
    const { name, value } = e.target;
    setFormData(prev => ({ ...prev, [name]: value }));
    if (errors[name]) {
      setErrors(prev => {
        const newErrors = { ...prev };
        delete newErrors[name];
        return newErrors;
      });
    }

    // Auto-suggest default_category for ASSET sub-accounts based on account name
    if (name === 'account_name' && selectedParent?.account_type === 'ASSET' && !isEditMode && !categoryTouchedRef.current) {
      const lower = value.toLowerCase();
      let suggested: TransactionCategory | undefined;
      if (/persediaan|inventory|stok|bahan|barang/.test(lower)) {
        suggested = 'VAR';
      } else if (/piutang|receivable/.test(lower)) {
        suggested = 'EARN';
      } else if (/peralatan|equipment|kendaraan|vehicle|properti|property|gedung|mesin|furniture|tanah/.test(lower)) {
        suggested = 'CAPEX';
      }
      if (suggested) {
        setFormData(prev => ({ ...prev, default_category: suggested }));
      }
    }
  };


  return (
    <form onSubmit={handleSubmit} className="p-6 space-y-7">
      <h2 className="text-xl font-bold text-gray-900 dark:text-gray-100 mb-4">
        {isEditMode ? af.titleEdit : af.titleCreate}
      </h2>

      {/* Warning for edit mode */}
      {isEditMode && (
        <div className="flex items-start gap-2 p-3 bg-gray-50 dark:bg-gray-700/50 border border-gray-200 dark:border-gray-600 rounded-lg">
          <AlertCircle className="w-5 h-5 text-gray-400 dark:text-gray-500 flex-shrink-0 mt-0.5" />
          <p className="text-sm text-gray-500 dark:text-gray-400">
            {isSystemAccount
              ? af.editWarnSystem
              : af.editWarnNormal}
          </p>
        </div>
      )}

      {/* Parent Account Selector (create mode only) */}
      {!isEditMode && (
        <div>
          <FloatingSelect
            label={af.parentLabel}
            name="parent_account_id"
            value={formData.parent_account_id}
            onChange={handleChange}
            disabled={loading || !!parentAccountId}
            required
            error={errors.parent_account_id}
          >
            <option value="" disabled hidden />
            {parentAccounts.map(parent => (
              <option key={parent.id} value={parent.id}>
                {t.common.accountTypes[parent.account_type]} — {parent.account_name}
              </option>
            ))}
          </FloatingSelect>
          {parentAccountId && selectedParent && (
            <p className="flex items-center gap-1.5 text-xs text-emerald-500 dark:text-emerald-400 mt-1">
              <Check className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
              <span>{af.addingToParent.replace('{name}', selectedParent.account_name)}</span>
            </p>
          )}

        </div>
      )}

      {/* Asset Account Guidance */}
      {selectedParent?.account_type === 'ASSET' && !isEditMode && (
        <div className="bg-gray-100 dark:bg-gray-800 border border-gray-200 dark:border-gray-700 rounded-lg overflow-hidden text-xs">
          <button
            type="button"
            onClick={() => setGuideOpen((v) => !v)}
            aria-expanded={guideOpen}
            className="w-full flex items-center justify-between px-3 py-2.5 text-left"
          >
            <span className="font-semibold text-blue-700 dark:text-blue-400">{af.guideTitle}</span>
            <ChevronDown className={`w-4 h-4 text-gray-400 dark:text-gray-500 transition-transform ${guideOpen ? 'rotate-180' : ''}`} aria-hidden />
          </button>
          {guideOpen && (
            <div className="px-3 pb-3 space-y-1.5 text-gray-700 dark:text-gray-300">
              <p><strong>{af.guideCurrentAssets}</strong> {af.guideCurrentAssetsNote}</p>
              <ul className="list-disc list-inside pl-2 space-y-0.5">
                <li>{af.guideInventory} <strong>{af.optVar}</strong></li>
                <li>{af.guideReceivable} <strong>{af.optEarn}</strong></li>
                <li>{af.guidePrepaid}</li>
              </ul>
              <p><strong>{af.guideFixedAssets}</strong> {af.guideFixedAssetsNote}</p>
              <ul className="list-disc list-inside pl-2 space-y-0.5">
                <li>{af.guideFixedAssetsItems} <strong>{af.optCapex}</strong></li>
              </ul>
              <p className="text-gray-500 dark:text-gray-400 italic">{af.guideAutoDetect}</p>
            </div>
          )}
        </div>
      )}

      {/* Kode & tipe akun — ringkas satu baris. Kode dibuat otomatis dari induk;
          field-nya hanya dibuka saat user menekan "Ubah" atau ada masalah kode. */}
      {(() => {
        const codeProblem =
          !!errors.account_code || !!codeRangeError || (!!codeValidation && !codeValidation.valid);
        const showCodeField = !isEditMode && (codeExpanded || codeProblem);
        if (showCodeField) {
          return (
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <FloatingField
                  label={af.codeLabel}
                  name="account_code"
                  value={loadingCode ? '' : formData.account_code}
                  onChange={handleCodeChange}
                  placeholder={loadingCode ? af.codeGenerating : suggestedCode || undefined}
                  className={`${
                    !isEditMode && codeValidation
                      ? codeValidation.valid
                        ? '!border-emerald-400 dark:!border-emerald-500'
                        : '!border-red-400 dark:!border-red-500'
                      : ''
                  }`}
                  disabled={loading || loadingCode || isEditMode}
                  readOnly={isEditMode}
                  inputMode="numeric"
                  maxLength={4}
                  aria-describedby={codeStatusId}
                  aria-invalid={
                    errors.account_code || codeRangeError || (codeValidation && !codeValidation.valid)
                      ? true
                      : undefined
                  }
                  trailing={
                    !isEditMode && !loadingCode && formData.account_code && codeValidation ? (
                      codeValidation.valid ? (
                        <Check className="w-4 h-4 text-emerald-500" />
                      ) : (
                        <AlertCircle className="w-4 h-4 text-red-500" />
                      )
                    ) : undefined
                  }
                />
                {/* Semua pesan status kode akun — satu live region, lihat codeStatusId */}
                <div id={codeStatusId} aria-live="polite">
                  {!isEditMode && !loadingCode && codeValidation && (
                    <p className={`text-xs mt-1 ${codeValidation.valid ? 'text-emerald-500 dark:text-emerald-400' : 'text-red-500 dark:text-red-400'}`}>
                      {codeValidation.message}
                    </p>
                  )}
                  {!isEditMode && !codeValidation && formData.account_code && !codeRangeError && !loadingCode && (
                    <p className="text-xs text-gray-500 dark:text-gray-400 mt-1">
                      {af.codeAutoHint}
                    </p>
                  )}
                  {codeRangeError && (
                    <p className="text-sm text-red-500 dark:text-red-400 mt-1">{codeRangeError}</p>
                  )}
                  {errors.account_code && (
                    <p className="text-sm text-red-500 dark:text-red-400 mt-1">{errors.account_code}</p>
                  )}
                </div>
              </div>
            </div>
          );
        }
        // Sebelum jenis akun dipilih, tipe di state masih default — jangan tampilkan.
        if (!isEditMode && !formData.parent_account_id) return null;
        return (
          <div className="flex flex-wrap items-center gap-x-2 gap-y-1 text-sm text-gray-500 dark:text-gray-400">
            <span className="font-medium text-gray-700 dark:text-gray-300">
              {t.common.accountTypes[formData.account_type]}
            </span>
            {(formData.account_code || loadingCode) && (
              <>
                <span aria-hidden="true">·</span>
                <span>
                  {loadingCode
                    ? af.codeGenerating
                    : isEditMode
                      ? `${af.codeLabel} ${formData.account_code}`
                      : af.codeSummary.replace('{code}', formData.account_code)}
                </span>
              </>
            )}
            {!isEditMode && !loadingCode && formData.account_code && (
              <button
                type="button"
                onClick={() => setCodeExpanded(true)}
                className="text-primary-600 dark:text-primary-400 hover:underline min-h-[24px]"
              >
                {t.quickForm.change}
              </button>
            )}
          </div>
        );
      })()}

      {/* Account Name */}
      <div>
        <FloatingField
          label={af.nameLabel}
          name="account_name"
          value={formData.account_name}
          onChange={handleChange}
          placeholder={af.namePlaceholder}
          maxLength={100}
          disabled={loading}
          required
          error={errors.account_name}
        />
        {/* Saran (bukan penandaan diam-diam): nama mirip rekening bank / e-wallet
            tapi belum ditandai Kas — tanpa tanda ini akun tidak muncul sebagai
            pilihan "Masuk ke / Keluar dari" saat mencatat. User yang memutuskan. */}
        {!isEditMode &&
          formData.account_type === 'ASSET' &&
          !formData.is_cash_equivalent &&
          !cashHintDismissed &&
          looksLikeCashAccountName(formData.account_name) && (
            <div className="mt-2 flex flex-wrap items-center gap-x-3 gap-y-2 rounded-lg border border-primary-100 dark:border-primary-900/50 bg-primary-50/60 dark:bg-primary-950/20 px-3 py-2 text-sm">
              <span className="text-gray-700 dark:text-gray-300 flex-1 min-w-[12rem]">{af.cashSuggestion}</span>
              <span className="flex items-center gap-3">
                <button
                  type="button"
                  onClick={() => setFormData((prev) => ({ ...prev, is_cash_equivalent: true }))}
                  className="font-medium text-primary-600 dark:text-primary-400 hover:underline min-h-[24px]"
                >
                  {af.cashSuggestionAccept}
                </button>
                <button
                  type="button"
                  onClick={() => setCashHintDismissed(true)}
                  className="text-gray-500 dark:text-gray-400 hover:underline min-h-[24px]"
                >
                  {af.cashSuggestionDismiss}
                </button>
              </span>
            </div>
          )}
      </div>

      {/* Description */}
      <div>
        <label className="label">{af.descriptionLabel}</label>
        <textarea
          name="description"
          value={formData.description}
          onChange={handleChange}
          className="input"
          rows={2}
          placeholder={af.descriptionPlaceholder}
          disabled={loading}
        />
      </div>

      {/* Default Category */}
      <div>
        <label className="label">
          {af.defaultCategoryLabel}
          <span className="text-xs text-gray-500 dark:text-gray-400 ml-2">({t.common.optional})</span>
        </label>
        <select
          name="default_category"
          value={formData.default_category || ''}
          onChange={(e) => {
            const value = e.target.value as TransactionCategory | '';
            categoryTouchedRef.current = true;
            setFormData(prev => ({
              ...prev,
              default_category: value || undefined
            }));
          }}
          className="input"
          disabled={loading || isSystemAccount}
          title={isSystemAccount ? af.defaultCategorySystemTooltip : undefined}
        >
          <option value="">{af.defaultCategoryAuto}</option>
          <option value="EARN">{af.optEarn}</option>
          <option value="OPEX">{af.optOpex}</option>
          <option value="VAR">{af.optVar}</option>
          <option value="CAPEX">{af.optCapex}</option>
          <option value="TAX">{af.optTax}</option>
          <option value="FIN">{af.optFin}</option>
        </select>
        <p className="text-xs text-gray-500 dark:text-gray-400 mt-1">
          {af.defaultCategoryHint}
        </p>
      </div>

      {/* Depreciation Settings — only for ASSET + CAPEX accounts (PSAK 16) */}
      {(formData.account_type === 'ASSET' && formData.default_category === 'CAPEX') && (
        <div className="border border-gray-200 dark:border-gray-700 rounded-lg p-4 space-y-3 bg-gray-50 dark:bg-gray-800/50">
          <h3 className="text-sm font-semibold text-gray-700 dark:text-gray-300">
            {af.depreciationTitle}
            <span className="text-xs font-normal text-gray-500 dark:text-gray-400 ml-2">{af.depreciationBadge}</span>
          </h3>
          <p className="text-xs text-gray-500 dark:text-gray-400">
            {af.depreciationHint}
          </p>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="label">{af.acquisitionDate}</label>
              <input
                type="date"
                name="acquisition_date"
                value={formData.acquisition_date || ''}
                onChange={handleChange}
                className="input"
                disabled={loading}
              />
            </div>
            <div>
              <label className="label">{af.usefulLifeMonths}</label>
              <input
                type="number"
                name="useful_life_months"
                value={formData.useful_life_months ?? ''}
                onChange={(e) => {
                  const val = e.target.value ? parseInt(e.target.value) : undefined;
                  setFormData(prev => ({ ...prev, useful_life_months: val }));
                }}
                className="input"
                placeholder={af.usefulLifePlaceholder}
                min={1}
                disabled={loading}
              />
              <p className="text-xs text-gray-400 dark:text-gray-500 mt-1">
                {af.usefulLifeExamples}
              </p>
            </div>
          </div>

          <div>
            <label className="label">{af.residualValue}</label>
            <input
              type="number"
              inputMode="decimal"
              name="residual_value"
              value={formData.residual_value ?? ''}
              onChange={(e) => {
                const val = e.target.value ? parseFloat(e.target.value) : undefined;
                setFormData(prev => ({ ...prev, residual_value: val }));
              }}
              className="input"
              placeholder="0"
              min={0}
              disabled={loading}
            />
            <p className="text-xs text-gray-400 dark:text-gray-500 mt-1">
              Estimasi nilai aset saat masa manfaat habis. Default: 0
            </p>
          </div>
        </div>
      )}

      {/* Share / Owner Capital designation — hanya untuk EQUITY accounts */}
      {formData.account_type === 'EQUITY' && !formData.is_dividend && (
        <div className="border border-gray-200 dark:border-gray-600 rounded-lg p-4 bg-gray-50 dark:bg-gray-700/50">
          <div className="flex items-start justify-between gap-4">
            <div className="flex-1">
              <p className="text-sm font-semibold text-gray-800 dark:text-gray-100">
                {af.flagStockTitle}
              </p>
              <p className="text-xs text-gray-500 dark:text-gray-400 mt-0.5">
                {af.flagStockHint}
              </p>
            </div>
            <button
              type="button"
              role="switch"
              aria-checked={formData.is_stock}
              onClick={() =>
                setFormData(prev => ({
                  ...prev,
                  is_stock: !prev.is_stock,
                  is_dividend: false,
                }))
              }
              disabled={loading}
              className={`relative inline-flex h-6 w-11 flex-shrink-0 cursor-pointer rounded-full border-2 border-transparent transition-colors focus:outline-none ${
                formData.is_stock
                  ? 'bg-indigo-600 dark:bg-indigo-500'
                  : 'bg-gray-200 dark:bg-gray-600'
              } disabled:opacity-50`}
            >
              <span
                className={`inline-block h-5 w-5 transform rounded-full bg-white shadow transition-transform ${
                  formData.is_stock ? 'translate-x-5' : 'translate-x-0'
                }`}
              />
            </button>
          </div>

          {/* Hak atas laba & link kontak — muncul saat is_stock aktif */}
          {formData.is_stock && (
            <div className="mt-4 pt-4 border-t border-gray-200 dark:border-gray-600 space-y-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                  Hak atas Laba (%)
                </label>
                <input
                  type="number"
                  min={0}
                  max={100}
                  step="0.01"
                  inputMode="decimal"
                  value={formData.profit_share_pct ?? ''}
                  onChange={(e) =>
                    setFormData(prev => ({
                      ...prev,
                      profit_share_pct: e.target.value === '' ? null : Number(e.target.value),
                    }))
                  }
                  disabled={loading}
                  placeholder={af.profitSharePlaceholder}
                  className="w-full px-3 py-2 rounded-lg border border-gray-300 dark:border-gray-600 bg-white dark:bg-gray-800 text-gray-900 dark:text-gray-100 focus:outline-none focus:ring-2 focus:ring-indigo-500"
                />
                <p className="text-xs text-gray-500 dark:text-gray-400 mt-1">
                  Porsi pembagian laba pemilik ini, lepas dari besarnya modal. Mis. 50 untuk bagi rata 50:50. Kosong = pakai % modal disetor (cap table).
                </p>
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                  {af.linkOwnerContact}
                </label>
                <select
                  value={formData.contact_id ?? ''}
                  onChange={(e) =>
                    setFormData(prev => ({ ...prev, contact_id: e.target.value || null }))
                  }
                  disabled={loading}
                  className="w-full px-3 py-2 rounded-lg border border-gray-300 dark:border-gray-600 bg-white dark:bg-gray-800 text-gray-900 dark:text-gray-100 focus:outline-none focus:ring-2 focus:ring-indigo-500"
                >
                  <option value="">— Tidak ditautkan —</option>
                  {[...contacts]
                    .sort((a, b) => {
                      const rank = (t: string) => (t === 'investor' ? 0 : t === 'partner' ? 1 : 2);
                      return rank(a.type) - rank(b.type) || a.name.localeCompare(b.name);
                    })
                    .map((c) => (
                      <option key={c.id} value={c.id}>
                        {c.name} · {c.type}
                      </option>
                    ))}
                </select>
                <p className="text-xs text-gray-500 dark:text-gray-400 mt-1">
                  Integrasi data: hubungkan akun modal ini ke kontak (investor/partner) agar nama & info pemilik tersinkron di laporan.
                </p>
              </div>
            </div>
          )}
        </div>
      )}

      {/* Kas / Setara Kas designation — hanya untuk ASSET accounts */}
      {formData.account_type === 'ASSET' && (
        <div className="border border-gray-200 dark:border-gray-600 rounded-lg p-4 bg-gray-50 dark:bg-gray-700/50">
          <div className="flex items-start justify-between gap-4">
            <div className="flex-1">
              <p className="text-sm font-semibold text-gray-800 dark:text-gray-100">
                {af.flagCashTitle}
              </p>
              <p className="text-xs text-gray-500 dark:text-gray-400 mt-0.5">
                {af.flagCashHint}
              </p>
              {isSystemAccount && (
                <p className="text-xs text-gray-400 dark:text-gray-500 mt-2 flex items-center gap-1">
                  <AlertCircle className="w-3.5 h-3.5 flex-shrink-0" />
                  {af.flagSystemLocked}
                </p>
              )}
            </div>
            <button
              type="button"
              role="switch"
              aria-checked={formData.is_cash_equivalent}
              onClick={() =>
                setFormData(prev => ({ ...prev, is_cash_equivalent: !prev.is_cash_equivalent }))
              }
              disabled={loading || isSystemAccount}
              aria-disabled={isSystemAccount}
              title={isSystemAccount ? 'Akun sistem — status kas dikelola otomatis' : undefined}
              className={`relative inline-flex h-6 w-11 flex-shrink-0 rounded-full border-2 border-transparent transition-colors focus:outline-none ${
                formData.is_cash_equivalent
                  ? 'bg-indigo-600 dark:bg-indigo-500'
                  : 'bg-gray-200 dark:bg-gray-600'
              } ${isSystemAccount ? 'cursor-not-allowed opacity-60' : 'cursor-pointer'} disabled:opacity-60`}
            >
              <span
                className={`inline-block h-5 w-5 transform rounded-full bg-white shadow transition-transform ${
                  formData.is_cash_equivalent ? 'translate-x-5' : 'translate-x-0'
                }`}
              />
            </button>
          </div>
        </div>
      )}

      {/* Piutang Usaha designation — hanya untuk ASSET accounts (selain kas) */}
      {formData.account_type === 'ASSET' && !formData.is_cash_equivalent && (
        <div className="border border-gray-200 dark:border-gray-600 rounded-lg p-4 bg-gray-50 dark:bg-gray-700/50">
          <div className="flex items-start justify-between gap-4">
            <div className="flex-1">
              <p className="text-sm font-semibold text-gray-800 dark:text-gray-100">
                {af.flagReceivableTitle}
              </p>
              <p className="text-xs text-gray-500 dark:text-gray-400 mt-0.5">
                {renderWithStrong(af.flagReceivableHint, { strong: af.wordOperating })}
              </p>
              {isSystemAccount && (
                <p className="text-xs text-gray-400 dark:text-gray-500 mt-2 flex items-center gap-1">
                  <AlertCircle className="w-3.5 h-3.5 flex-shrink-0" />
                  {af.flagSystemLocked}
                </p>
              )}
            </div>
            <button
              type="button"
              role="switch"
              aria-checked={formData.is_trade_receivable}
              onClick={() =>
                setFormData(prev => ({ ...prev, is_trade_receivable: !prev.is_trade_receivable }))
              }
              disabled={loading || isSystemAccount}
              aria-disabled={isSystemAccount}
              title={isSystemAccount ? 'Akun sistem — status piutang dikelola otomatis' : undefined}
              className={`relative inline-flex h-6 w-11 flex-shrink-0 rounded-full border-2 border-transparent transition-colors focus:outline-none ${
                formData.is_trade_receivable
                  ? 'bg-indigo-600 dark:bg-indigo-500'
                  : 'bg-gray-200 dark:bg-gray-600'
              } ${isSystemAccount ? 'cursor-not-allowed opacity-60' : 'cursor-pointer'} disabled:opacity-60`}
            >
              <span
                className={`inline-block h-5 w-5 transform rounded-full bg-white shadow transition-transform ${
                  formData.is_trade_receivable ? 'translate-x-5' : 'translate-x-0'
                }`}
              />
            </button>
          </div>
        </div>
      )}

      {/* Dividen / Prive designation — hanya untuk EQUITY accounts */}
      {formData.account_type === 'EQUITY' && !formData.is_stock && (
        <div className="border border-gray-200 dark:border-gray-600 rounded-lg p-4 bg-gray-50 dark:bg-gray-700/50">
          <div className="flex items-start justify-between gap-4">
            <div className="flex-1">
              <p className="text-sm font-semibold text-gray-800 dark:text-gray-100">
                {af.flagDividendTitle}
              </p>
              <p className="text-xs text-gray-500 dark:text-gray-400 mt-0.5">
                {renderWithStrong(af.flagDividendHint, { declare: 'Declare', cashout: 'Cashout' })}
              </p>
            </div>
            <button
              type="button"
              role="switch"
              aria-checked={formData.is_dividend}
              onClick={() =>
                setFormData(prev => ({
                  ...prev,
                  is_dividend: !prev.is_dividend,
                  is_stock: false,
                }))
              }
              disabled={loading}
              className={`relative inline-flex h-6 w-11 flex-shrink-0 cursor-pointer rounded-full border-2 border-transparent transition-colors focus:outline-none ${
                formData.is_dividend
                  ? 'bg-indigo-600 dark:bg-indigo-500'
                  : 'bg-gray-200 dark:bg-gray-600'
              } disabled:opacity-50`}
            >
              <span
                className={`inline-block h-5 w-5 transform rounded-full bg-white shadow transition-transform ${
                  formData.is_dividend ? 'translate-x-5' : 'translate-x-0'
                }`}
              />
            </button>
          </div>

          {/* Pemilik akun dividen — muncul saat is_dividend aktif */}
          {formData.is_dividend && (
            <div className="mt-4 pt-4 border-t border-gray-200 dark:border-gray-600">
              <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                {af.dividendOwnerLabel}
              </label>
              <select
                value={formData.owner_stock_account_id ?? ''}
                onChange={(e) =>
                  setFormData(prev => ({ ...prev, owner_stock_account_id: e.target.value || null }))
                }
                disabled={loading}
                className="w-full px-3 py-2 rounded-lg border border-gray-300 dark:border-gray-600 bg-white dark:bg-gray-800 text-gray-900 dark:text-gray-100 focus:outline-none focus:ring-2 focus:ring-indigo-500"
              >
                <option value="">— Belum dipetakan —</option>
                {stockAccounts.map((a) => (
                  <option key={a.id} value={a.id}>
                    {a.account_code} · {a.account_name}
                  </option>
                ))}
              </select>
              <p className="text-xs text-gray-500 dark:text-gray-400 mt-1">
                Pilih akun modal pemilik (is_stock) yang menerima dividen ini. Dipakai untuk merekonsiliasi hak dividen vs dividen aktual di laporan Perubahan Ekuitas.
              </p>
              {stockAccounts.length === 0 && (
                <p className="text-xs text-amber-600 dark:text-amber-400 mt-1 flex items-center gap-1">
                  <AlertCircle className="w-3.5 h-3.5 flex-shrink-0" />
                  {af.dividendOwnerEmpty}
                </p>
              )}
            </div>
          )}
        </div>
      )}

      {/* Hutang Dividen designation — hanya untuk LIABILITY accounts */}
      {formData.account_type === 'LIABILITY' && (
        <div className="border border-gray-200 dark:border-gray-600 rounded-lg p-4 bg-gray-50 dark:bg-gray-700/50">
          <div className="flex items-start justify-between gap-4">
            <div className="flex-1">
              <p className="text-sm font-semibold text-gray-800 dark:text-gray-100">
                {af.flagDividendPayableTitle}
              </p>
              <p className="text-xs text-gray-500 dark:text-gray-400 mt-0.5">
                {renderWithStrong(af.flagDividendPayableHint, { declare: 'declare' }, 'em')}
              </p>
            </div>
            <button
              type="button"
              role="switch"
              aria-checked={formData.is_dividend_payable}
              onClick={() =>
                setFormData(prev => ({ ...prev, is_dividend_payable: !prev.is_dividend_payable }))
              }
              disabled={loading}
              className={`relative inline-flex h-6 w-11 flex-shrink-0 cursor-pointer rounded-full border-2 border-transparent transition-colors focus:outline-none ${
                formData.is_dividend_payable
                  ? 'bg-indigo-600 dark:bg-indigo-500'
                  : 'bg-gray-200 dark:bg-gray-600'
              } disabled:opacity-50`}
            >
              <span
                className={`inline-block h-5 w-5 transform rounded-full bg-white shadow transition-transform ${
                  formData.is_dividend_payable ? 'translate-x-5' : 'translate-x-0'
                }`}
              />
            </button>
          </div>
          {formData.is_dividend_payable && (
            <p className="text-xs text-gray-400 dark:text-gray-500 mt-2 flex items-center gap-1">
              <AlertCircle className="w-3.5 h-3.5 flex-shrink-0" />
              {af.dividendPayableMoveNote}
            </p>
          )}
        </div>
      )}

      {/* Hutang Operasional designation — hanya untuk LIABILITY accounts (selain dividen) */}
      {formData.account_type === 'LIABILITY' && !formData.is_dividend_payable && (
        <div className="border border-gray-200 dark:border-gray-600 rounded-lg p-4 bg-gray-50 dark:bg-gray-700/50">
          <div className="flex items-start justify-between gap-4">
            <div className="flex-1">
              <p className="text-sm font-semibold text-gray-800 dark:text-gray-100">
                {af.flagPayableTitle}
              </p>
              <p className="text-xs text-gray-500 dark:text-gray-400 mt-0.5">
                {renderWithStrong(af.flagPayableHint, { strong: af.wordOperating })}
              </p>
              {isSystemAccount && (
                <p className="text-xs text-gray-400 dark:text-gray-500 mt-2 flex items-center gap-1">
                  <AlertCircle className="w-3.5 h-3.5 flex-shrink-0" />
                  {af.flagSystemLocked}
                </p>
              )}
            </div>
            <button
              type="button"
              role="switch"
              aria-checked={formData.is_operating_payable}
              onClick={() =>
                setFormData(prev => ({ ...prev, is_operating_payable: !prev.is_operating_payable }))
              }
              disabled={loading || isSystemAccount}
              aria-disabled={isSystemAccount}
              title={isSystemAccount ? 'Akun sistem — status hutang operasional dikelola otomatis' : undefined}
              className={`relative inline-flex h-6 w-11 flex-shrink-0 rounded-full border-2 border-transparent transition-colors focus:outline-none ${
                formData.is_operating_payable
                  ? 'bg-indigo-600 dark:bg-indigo-500'
                  : 'bg-gray-200 dark:bg-gray-600'
              } ${isSystemAccount ? 'cursor-not-allowed opacity-60' : 'cursor-pointer'} disabled:opacity-60`}
            >
              <span
                className={`inline-block h-5 w-5 transform rounded-full bg-white shadow transition-transform ${
                  formData.is_operating_payable ? 'translate-x-5' : 'translate-x-0'
                }`}
              />
            </button>
          </div>
        </div>
      )}

      {/* Actions */}
      <div className="flex flex-col-reverse sm:flex-row gap-3 pt-2">
        <button
          type="button"
          onClick={onCancel}
          className="btn-secondary flex-1"
          disabled={loading}
        >
          {t.common.cancel}
        </button>
        <button
          type="submit"
          className="btn-primary-glow flex-1"
          disabled={loading || loadingCode || !!codeRangeError || (!isEditMode && !formData.parent_account_id) || (codeValidation !== null && !codeValidation.valid)}
        >
          {loading ? t.common.saving : isEditMode ? af.submitUpdate : af.submitCreate}
        </button>
      </div>
    </form>
  );
}
