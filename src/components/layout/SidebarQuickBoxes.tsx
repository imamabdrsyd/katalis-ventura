'use client';

import { usePathname, useSearchParams } from 'next/navigation';
import Link from 'next/link';
import { useBusinessContext } from '@/context/BusinessContext';
import { Users, Contact, MessagesSquare } from 'lucide-react';
import { useNavData, getPosNavItem } from '@/lib/navigation';

/**
 * Kotak shortcut paling bawah sidebar: Leads, Point of Sales/Calendar, lalu
 * Anggota & Kontak. Empat-empatnya pola kotak yang sama (grid 2 kolom), dan
 * kembali jadi baris ikon biasa saat sidebar collapsed.
 *
 * Anggota & Kontak menunjuk ke DUA TAB pada satu halaman yang sama
 * (/businesses/[id]/config?tab=...), jadi highlight aktifnya tak cukup dari
 * pathname — perlu useSearchParams. Karena itu blok ini dipisah jadi komponen
 * sendiri dan dibungkus <Suspense> di Sidebar: tanpa boundary, useSearchParams
 * di dalam layout membatalkan prerender SELURUH halaman dashboard saat build
 * (mayoritas route dashboard masih static ○).
 */
export function SidebarQuickBoxes({
  isCollapsed,
  onClose,
  canManage,
}: {
  isCollapsed: boolean;
  onClose: () => void;
  canManage: boolean;
}) {
  const pathname = usePathname();
  const searchParams = useSearchParams();
  const { t } = useNavData();
  const { activeBusiness, activeBusinessId, leadCounts } = useBusinessContext();

  // Badge unread lead untuk bisnis yang sedang aktif (sidebar scoped ke 1 bisnis).
  const activeLeadCount = activeBusinessId ? leadCounts.byBusiness[activeBusinessId] ?? 0 : 0;

  const configHref = activeBusinessId ? `/businesses/${activeBusinessId}/config` : null;
  const onConfigPage = configHref !== null && pathname === configHref;
  const configTab = searchParams.get('tab') ?? 'members';

  const startsWith = (href: string) => pathname === href || pathname.startsWith(href + '/');

  const posItem = canManage
    ? getPosNavItem(activeBusiness?.business_type, { ...t.nav, events: t.events.hubTitle }, activeBusiness?.business_sector)
    : null;

  const boxes = [
    {
      // Klik badge Leads (ada unread) → buka lead unread terlama otomatis.
      href: activeLeadCount > 0 ? '/leads?openUnread=1' : '/leads',
      label: t.nav.leads,
      icon: MessagesSquare,
      badge: activeLeadCount,
      isActive: startsWith('/leads'),
    },
    ...(posItem
      ? [{ href: posItem.href, label: posItem.label, icon: posItem.icon, badge: 0, isActive: startsWith(posItem.href) }]
      : []),
    ...(configHref
      ? [
          {
            href: `${configHref}?tab=members`,
            label: t.businessConfig.tabMembers,
            icon: Users,
            badge: 0,
            isActive: onConfigPage && configTab === 'members',
          },
          {
            href: `${configHref}?tab=contacts`,
            label: t.businessConfig.tabContacts,
            icon: Contact,
            badge: 0,
            isActive: onConfigPage && configTab === 'contacts',
          },
        ]
      : []),
  ];

  return (
    <div className="px-2 pt-5 pb-3 space-y-1.5">
      <div className={isCollapsed ? 'space-y-1.5' : 'grid grid-cols-2 gap-1.5'}>
        {boxes.map(({ href, label, icon: Icon, badge, isActive }) => (
          <div key={href} className="relative group">
            <Link
              href={href}
              onClick={onClose}
              className={`flex items-center rounded-xl text-sm font-medium transition-colors
                ${isCollapsed ? 'gap-3 px-3 py-2.5' : 'flex-col gap-1.5 px-2 py-3 text-center border'}
                ${isActive
                  ? 'bg-indigo-50 dark:bg-indigo-900/30 text-indigo-500 dark:text-indigo-400 border-indigo-200 dark:border-indigo-800'
                  : `text-gray-500 dark:text-gray-400 hover:bg-gray-100 dark:hover:bg-gray-700 hover:text-indigo-500 dark:hover:text-indigo-400 ${!isCollapsed ? 'border-gray-200 dark:border-gray-700' : ''}`
                }`}
            >
              <span className="relative flex-shrink-0">
                <Icon className={`w-5 h-5 ${isActive ? 'text-indigo-500 dark:text-indigo-400' : 'text-gray-400 dark:text-gray-500'}`} />
                {/* Badge count sebagai overlay di ikon (bukan baris ketiga di bawah
                    label) — tanpa ini kotak Leads jadi lebih tinggi dari kotak
                    sebelahnya dan grid 2 kolom timpang. Sama persis dengan pola dot
                    collapsed, cuma tampil angka di layar expanded. */}
                {badge > 0 && (
                  <span
                    className={`absolute -top-1.5 flex items-center justify-center bg-indigo-500 text-white font-bold leading-none rounded-full ring-2 ring-white dark:ring-gray-800 ${
                      isCollapsed
                        ? '-right-1 w-2.5 h-2.5'
                        : '-right-2 min-w-[16px] h-4 px-1 text-[9px]'
                    }`}
                  >
                    {!isCollapsed && (badge > 99 ? '99+' : badge)}
                  </span>
                )}
              </span>
              <span className={`overflow-hidden transition-all duration-300 ease-in-out ${isCollapsed ? 'whitespace-nowrap w-0 opacity-0' : 'w-auto opacity-100 text-xs leading-tight'}`}>
                {label}
              </span>
            </Link>
            {isCollapsed && (
              <div className="absolute left-full top-1/2 -translate-y-1/2 ml-2 bg-gray-800 dark:bg-gray-700 text-white text-xs font-medium rounded-lg px-3 py-2 whitespace-nowrap opacity-0 invisible group-hover:opacity-100 group-hover:visible transition-all duration-150 z-[60]">
                {label}
                {badge > 0 && ` (${badge > 99 ? '99+' : badge})`}
                <div className="absolute right-full top-1/2 -translate-y-1/2 border-4 border-transparent border-r-gray-800 dark:border-r-gray-700" />
              </div>
            )}
          </div>
        ))}
      </div>
    </div>
  );
}
