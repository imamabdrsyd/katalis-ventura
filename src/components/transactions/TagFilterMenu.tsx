'use client';

import { useEffect, useId, useRef, useState } from 'react';
import { ChevronDown, Tag } from 'lucide-react';
import { useLanguage } from '@/context/LanguageContext';

/**
 * Filter tag di baris tab /transactions (lg+). Tag yang aktif tertulis di
 * tombolnya, jadi daftar tidak pernah tersaring tanpa kelihatan sebabnya.
 */
export function TagFilterMenu({
  tags,
  selected,
  onToggle,
  onClear,
}: {
  tags: string[];
  selected: string[];
  onToggle: (tag: string) => void;
  onClear: () => void;
}) {
  const { t } = useLanguage();
  const [open, setOpen] = useState(false);
  const rootRef = useRef<HTMLDivElement>(null);
  const buttonRef = useRef<HTMLButtonElement>(null);
  const panelId = useId();
  const active = selected.length > 0;

  useEffect(() => {
    if (!open) return;
    const onPointerDown = (e: MouseEvent) => {
      if (!rootRef.current?.contains(e.target as Node)) setOpen(false);
    };
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key !== 'Escape') return;
      setOpen(false);
      buttonRef.current?.focus();
    };
    document.addEventListener('mousedown', onPointerDown);
    document.addEventListener('keydown', onKeyDown);
    return () => {
      document.removeEventListener('mousedown', onPointerDown);
      document.removeEventListener('keydown', onKeyDown);
    };
  }, [open]);

  return (
    <div ref={rootRef} className="relative">
      <button
        ref={buttonRef}
        type="button"
        onClick={() => setOpen((value) => !value)}
        aria-expanded={open}
        aria-controls={panelId}
        aria-label={active ? `${t.transactions.tagFilter}: ${selected.join(', ')}` : undefined}
        title={active ? selected.join(', ') : undefined}
        className={`flex items-center gap-1.5 rounded-full px-3 py-1.5 text-sm font-medium transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary-500 ${
          active
            ? 'bg-primary-50 text-primary-600 dark:bg-primary-900/30 dark:text-primary-300'
            : 'text-gray-500 hover:bg-gray-100 hover:text-gray-700 dark:text-gray-400 dark:hover:bg-gray-700 dark:hover:text-gray-200'
        }`}
      >
        <Tag className="h-4 w-4 flex-shrink-0" aria-hidden="true" />
        <span className="max-w-[8rem] truncate">{active ? selected[0] : t.transactions.tagFilter}</span>
        {selected.length > 1 && <span>+{selected.length - 1}</span>}
        <ChevronDown
          className={`h-3.5 w-3.5 flex-shrink-0 transition-transform motion-reduce:transition-none ${open ? 'rotate-180' : ''}`}
          aria-hidden="true"
        />
      </button>

      {open && (
        <div
          id={panelId}
          role="group"
          aria-label={t.transactions.tagFilter}
          className="absolute right-0 top-full z-30 mt-2 w-56 rounded-xl border border-gray-200 bg-white py-1.5 shadow-lg dark:border-gray-700 dark:bg-gray-800"
        >
          <div className="max-h-72 overflow-y-auto">
            {tags.map((tag) => (
              <label
                key={tag}
                className="flex cursor-pointer items-center gap-2.5 px-3.5 py-2 text-sm text-gray-700 hover:bg-gray-100 dark:text-gray-300 dark:hover:bg-gray-700"
              >
                <input
                  type="checkbox"
                  checked={selected.includes(tag)}
                  onChange={() => onToggle(tag)}
                  className="h-4 w-4 flex-shrink-0 rounded border-gray-300 accent-gray-900 focus:ring-gray-500 dark:border-gray-600 dark:accent-gray-100"
                />
                <span className="truncate">{tag}</span>
              </label>
            ))}
          </div>
          {active && (
            <div className="mt-1.5 border-t border-gray-100 px-2 pt-1.5 dark:border-gray-700">
              <button
                type="button"
                onClick={onClear}
                className="w-full rounded-lg px-1.5 py-1.5 text-left text-sm font-medium text-gray-500 transition-colors hover:bg-gray-100 hover:text-gray-700 dark:text-gray-400 dark:hover:bg-gray-700 dark:hover:text-gray-200"
              >
                {t.common.reset}
              </button>
            </div>
          )}
        </div>
      )}
    </div>
  );
}
