'use client';

import { useMemo, useRef, useState } from 'react';
import { X } from 'lucide-react';
import type { Transaction } from '@/types';
import { updateTransaction } from '@/lib/api/transactions';
import { useLanguage } from '@/context/LanguageContext';

/**
 * Tag transaksi yang bisa ditambah/hapus langsung dari modal detail (optimistik,
 * rollback bila gagal). Pasang dengan `key={transaction.id}` agar state-nya
 * mulai ulang saat berpindah transaksi.
 */
export function TransactionTags({
  transaction,
  allTags,
  onTransactionUpdated,
}: {
  transaction: Transaction;
  allTags: string[];
  onTransactionUpdated?: (transaction: Transaction) => void;
}) {
  const { t } = useLanguage();
  const [tags, setTags] = useState<string[]>(transaction.meta?.tags ?? []);
  const [tagInput, setTagInput] = useState('');
  const [saving, setSaving] = useState(false);
  const [showSuggestions, setShowSuggestions] = useState(false);
  const suggestionsRef = useRef<HTMLDivElement>(null);

  const suggestions = useMemo(() => {
    const q = tagInput.trim().toLowerCase();
    return allTags.filter((tag) => !tags.includes(tag) && (q === '' || tag.toLowerCase().includes(q)));
  }, [allTags, tags, tagInput]);

  const saveTags = async (newTags: string[]) => {
    const prevTags = tags;
    setTags(newTags);
    setSaving(true);
    try {
      const updated = await updateTransaction(transaction.id, {
        meta: { ...transaction.meta, tags: newTags },
      });
      // Gabungkan meta baru, pertahankan field akun hasil join
      onTransactionUpdated?.({
        ...transaction,
        ...updated,
        debit_account: transaction.debit_account,
        credit_account: transaction.credit_account,
      });
    } catch {
      setTags(prevTags);
    } finally {
      setSaving(false);
    }
  };

  const addTag = async (value: string) => {
    const trimmed = value.trim();
    setTagInput('');
    setShowSuggestions(false);
    if (!trimmed || tags.includes(trimmed)) return;
    await saveTags([...tags, trimmed]);
  };

  return (
    <div className="flex items-center gap-1.5 flex-wrap">
      {tags.map((tag) => (
        <span
          key={tag}
          className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-xs font-medium bg-indigo-50 dark:bg-indigo-900/40 text-indigo-600 dark:text-indigo-300 border border-indigo-200 dark:border-indigo-700"
        >
          {tag}
          <button
            onClick={() => saveTags(tags.filter((x) => x !== tag))}
            disabled={saving}
            className="hover:text-indigo-900 dark:hover:text-indigo-100 transition-colors disabled:opacity-50"
            aria-label={t.transactionDetail.removeTag.replace('{tag}', tag)}
          >
            <X className="w-3 h-3" />
          </button>
        </span>
      ))}
      <div className="relative flex items-center gap-1" ref={suggestionsRef}>
        <input
          type="text"
          value={tagInput}
          onChange={(e) => { setTagInput(e.target.value); setShowSuggestions(true); }}
          onFocus={() => setShowSuggestions(true)}
          onBlur={(e) => {
            // Tunda supaya klik saran sempat terjadi
            if (!suggestionsRef.current?.contains(e.relatedTarget as Node)) {
              setTimeout(() => setShowSuggestions(false), 150);
            }
          }}
          onKeyDown={(e) => {
            if (e.key === 'Enter') { e.preventDefault(); addTag(tagInput); }
            if (e.key === 'Escape') setShowSuggestions(false);
          }}
          placeholder={t.transactionDetail.addTag}
          disabled={saving}
          className="w-16 text-xs px-2 py-0.5 rounded-full border border-dashed border-gray-300 dark:border-gray-600 bg-transparent text-gray-500 dark:text-gray-400 placeholder-gray-400 dark:placeholder-gray-500 focus:outline-none focus:border-indigo-400 focus:w-24 transition-all disabled:opacity-50"
        />
        {tagInput.trim() && (
          <button
            onClick={() => addTag(tagInput)}
            disabled={saving}
            className="min-w-[24px] min-h-[24px] w-5 h-5 flex items-center justify-center rounded-full bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-bold transition-colors disabled:opacity-40"
          >
            +
          </button>
        )}
        {showSuggestions && suggestions.length > 0 && (
          <div className="absolute left-0 top-full mt-1 z-30 bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 rounded-lg shadow-lg py-1 min-w-[120px] max-h-40 overflow-y-auto">
            {suggestions.map((s) => (
              <button
                key={s}
                onMouseDown={(e) => e.preventDefault()}
                onClick={() => addTag(s)}
                className="w-full text-left px-3 py-1.5 text-xs text-gray-700 dark:text-gray-300 hover:bg-indigo-50 dark:hover:bg-indigo-900/30 hover:text-indigo-600 dark:hover:text-indigo-300 transition-colors"
              >
                {s}
              </button>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
