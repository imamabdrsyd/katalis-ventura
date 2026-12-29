'use client';

import { useState } from 'react';
import { LayoutGrid } from 'lucide-react';
import { Modal } from '@/components/ui/Modal';
import { SegmentedToggle } from '@/components/ui/SegmentedToggle';
import { useBusinessContext } from '@/context/BusinessContext';
import { useLanguage } from '@/context/LanguageContext';
import { useUIPreferences } from '@/context/UIPreferencesContext';
import { buildIconLibrary } from '@/lib/iconLibrary';
import { NAV_ICON_STYLES, type NavIconStyle } from '@/lib/navIconStyle';

/** Tombol di kartu Gaya Ikon yang membuka daftar semua ikon beserta namanya. */
export function IconLibrary() {
  const { t } = useLanguage();
  const { isSuperadmin, activeBusiness } = useBusinessContext();
  const { navIconStyle } = useUIPreferences();
  const [isOpen, setIsOpen] = useState(false);
  // Gaya yang sedang dilihat, terpisah dari yang dipilih di kartunya: melihat-lihat
  // gaya lain tidak boleh mengganti ikon seluruh aplikasi.
  const [shownStyle, setShownStyle] = useState<NavIconStyle>(navIconStyle);

  const open = () => {
    setShownStyle(navIconStyle);
    setIsOpen(true);
  };

  return (
    <>
      <button type="button" onClick={open} className="btn-ghost mt-4 inline-flex items-center gap-2 max-md:min-h-[44px]">
        <LayoutGrid className="h-4 w-4" />
        {t.settings.iconLibraryOpen}
      </button>

      <Modal isOpen={isOpen} onClose={() => setIsOpen(false)} title={t.settings.iconLibraryTitle} size="3xl">
        {/* Menempel di atas: di HP daftarnya beberapa layar panjangnya. -top-4 =
            padding isi Modal; dengan top-0 ikon yang digulir mengintip di atasnya. */}
        <div className="sticky -top-4 z-10 -mx-5 -mt-4 mb-5 flex flex-wrap items-center gap-x-4 gap-y-2 border-b border-gray-100 bg-white px-5 py-3 dark:border-gray-700 dark:bg-gray-800">
          <SegmentedToggle
            options={NAV_ICON_STYLES.map((style) => ({
              value: style,
              label: style === 'axion' ? t.settings.navIconsAxion : t.settings.navIconsClassic,
            }))}
            value={shownStyle}
            onChange={setShownStyle}
            ariaLabel={t.settings.navIconsTitle}
          />
          <p className="text-xs text-gray-500 dark:text-gray-400">{t.settings.iconLibraryHint}</p>
        </div>

        <div data-nav-icons={shownStyle} className="space-y-6">
          {buildIconLibrary(t, { isSuperadmin, business: activeBusiness }).map((group) => (
            <section key={group.title}>
              <h3 className="mb-2 text-sm font-semibold text-gray-800 dark:text-gray-100">{group.title}</h3>
              <ul className="grid grid-cols-[repeat(auto-fill,minmax(6rem,1fr))] gap-2">
                {group.icons.map(({ label, icon: Icon }) => (
                  <li
                    key={label}
                    className="flex flex-col items-center gap-2.5 rounded-xl bg-gray-50 px-2 py-4 text-center dark:bg-gray-700/40"
                  >
                    <Icon className="nav-icon-on h-7 w-7" />
                    <span className="text-xs text-gray-600 dark:text-gray-300">{label}</span>
                  </li>
                ))}
              </ul>
            </section>
          ))}
        </div>
      </Modal>
    </>
  );
}
