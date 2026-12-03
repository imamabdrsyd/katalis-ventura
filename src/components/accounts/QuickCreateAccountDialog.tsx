'use client';

import { useMemo, useState } from 'react';
import { toast } from 'sonner';
import type { Account, AccountType } from '@/types';
import { AnimatedDialog } from '@/components/ui/AnimatedDialog';
import { useLanguage } from '@/context/LanguageContext';
import { AccountForm, type AccountFormData } from './AccountForm';
import { createAccountFromForm } from './createAccountFromForm';

interface QuickCreateAccountDialogProps {
  isOpen: boolean;
  onClose: () => void;
  businessId: string;
  /** Semua akun bisnis — dipakai untuk daftar induk & validasi kode unik. */
  accounts: Account[];
  /** Prefill nama dari kata kunci yang dicari user. */
  initialName?: string;
  /** Induk yang dipilih otomatis (mis. EXPENSE untuk sisi "untuk apa" pengeluaran). */
  defaultType?: AccountType;
  onCreated: (account: Account) => void;
}

/**
 * Buat akun baru TANPA meninggalkan form transaksi. Dipanggil dari
 * `AccountDropdown` / combobox Entri Cepat saat pencarian tidak menemukan akun.
 */
export function QuickCreateAccountDialog({
  isOpen,
  onClose,
  businessId,
  accounts,
  initialName,
  defaultType,
  onCreated,
}: QuickCreateAccountDialogProps) {
  const { t } = useLanguage();
  const [saving, setSaving] = useState(false);

  const parentAccounts = useMemo(
    () => accounts.filter((a) => !a.parent_account_id && a.is_active),
    [accounts]
  );
  const existingCodes = useMemo(() => accounts.map((a) => a.account_code), [accounts]);
  const defaultParentId = defaultType
    ? parentAccounts.find((p) => p.account_type === defaultType)?.id
    : undefined;

  const handleSubmit = async (data: AccountFormData) => {
    setSaving(true);
    try {
      const created = await createAccountFromForm(businessId, data);
      toast.success(t.accounts.createSuccess.replace('{name}', created.account_name));
      onCreated(created);
      onClose();
    } catch (err) {
      console.error('Failed to create account:', err);
      toast.error(t.accounts.createFailed);
    } finally {
      setSaving(false);
    }
  };

  return (
    <AnimatedDialog
      isOpen={isOpen}
      onClose={onClose}
      ariaLabel={t.accounts.quickCreateTitle}
      // Selalu dibuka DARI form transaksi yang sudah berupa modal (z-50 s/d
      // z-[90]) — harus di atasnya, tapi tetap di bawah menu dropdown portal.
      backdropClassName="fixed inset-0 bg-black/50 z-[95] flex items-center justify-center p-4"
    >
      {/* AnimatedDialog melepas isi setelah animasi tutup, jadi form selalu
          dimount ulang (prefill nama & induk segar) tiap kali dibuka. */}
      <AccountForm
        onSubmit={handleSubmit}
        onCancel={onClose}
        loading={saving}
        businessId={businessId}
        existingCodes={existingCodes}
        parentAccounts={parentAccounts}
        parentAccountId={defaultParentId}
        initialName={initialName}
      />

    </AnimatedDialog>
  );
}
