'use client';

import FloatingField from '@/components/ui/FloatingField';
import { useLanguage } from '@/context/LanguageContext';

/**
 * Isian label jabatan anggota berakses penuh (Migration 159): teks bebas +
 * pilihan cepat. Kosong = tampil sebagai "Pemilik". Dipakai di modal setujui
 * permintaan bergabung dan modal ubah label di daftar anggota.
 */
export function MemberTitleField({
  value,
  onChange,
  autoFocus,
}: {
  value: string;
  onChange: (value: string) => void;
  autoFocus?: boolean;
}) {
  const { t } = useLanguage();
  const tm = t.members;
  const trimmed = value.trim();

  const chips: Array<{ key: string; label: string; value: string }> = [
    { key: '__none', label: tm.titleNone, value: '' },
    ...tm.titlePresets.map((p) => ({ key: p, label: p, value: p })),
  ];

  return (
    <div className="space-y-3">
      <FloatingField
        label={tm.titleLabel}
        type="text"
        maxLength={40}
        value={value}
        onChange={(e) => onChange(e.target.value)}
        placeholder={tm.titlePlaceholder}
        autoFocus={autoFocus}
      />
      <div className="flex flex-wrap gap-2">
        {chips.map((chip) => {
          const active = chip.value === '' ? trimmed === '' : trimmed === chip.value;
          return (
            <button
              key={chip.key}
              type="button"
              onClick={() => onChange(chip.value)}
              aria-pressed={active}
              className={`min-h-[32px] px-3 py-1 rounded-full text-xs font-medium transition-colors ${
                active
                  ? 'bg-primary-50 dark:bg-primary-900/30 text-primary-700 dark:text-primary-300 ring-1 ring-inset ring-primary-500/30'
                  : 'bg-gray-100 dark:bg-gray-700 text-gray-600 dark:text-gray-300 hover:bg-gray-200 dark:hover:bg-gray-600'
              }`}
            >
              {chip.label}
            </button>
          );
        })}
      </div>
      <p className="text-xs text-gray-500 dark:text-gray-400">{tm.titleHint}</p>
    </div>
  );
}
