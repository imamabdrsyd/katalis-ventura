'use client';

import Link from 'next/link';
import { useState, useRef, useEffect, useCallback } from 'react';
import { createPortal } from 'react-dom';
import { ChevronRight } from 'lucide-react';
import { type NavSection } from '@/lib/navigation';

/**
 * Flyout quick-access sub-menu untuk menu hub (Akuntansi, Laporan Keuangan, Analytics).
 * Di-render via portal ke <body> dengan `position: fixed` supaya lolos dari
 * `overflow-hidden`/`overflow-y-auto` milik <aside> & nav container saat sidebar
 * sedang expanded (posisi absolute biasa akan ke-clip di situ).
 */
function SectionFlyout({
  section,
  anchorRect,
  pathname,
  onNavigate,
}: {
  section: NavSection;
  anchorRect: DOMRect;
  pathname: string;
  onNavigate: () => void;
}) {
  const [mounted, setMounted] = useState(false);
  useEffect(() => setMounted(true), []);
  if (!mounted) return null;

  return createPortal(
    <div
      className="fixed bg-gray-800 dark:bg-gray-700 text-white text-xs font-medium rounded-lg whitespace-nowrap z-[70] overflow-hidden shadow-xl"
      style={{ left: anchorRect.right + 8, top: anchorRect.top + anchorRect.height / 2, transform: 'translateY(-50%)' }}
    >
      <Link
        href={section.href}
        onClick={onNavigate}
        className="block px-3 py-1.5 text-[10px] font-semibold uppercase tracking-wider text-gray-300 hover:text-white border-b border-gray-700 dark:border-gray-600 transition-colors"
      >
        {section.label}
      </Link>
      {section.items.map((item) => (
        <Link
          key={item.href}
          href={item.href}
          onClick={onNavigate}
          className={`flex items-center gap-2 px-3 py-2.5 text-sm hover:bg-gray-700 dark:hover:bg-gray-600 transition-colors ${
            pathname === item.href || pathname.startsWith(item.href + '/')
              ? 'text-white font-bold'
              : 'text-gray-100'
          }`}
        >
          {item.label}
        </Link>
      ))}
      <div className="absolute right-full top-5 border-4 border-transparent border-r-gray-800 dark:border-r-gray-700" />
    </div>,
    document.body
  );
}

/**
 * Satu baris menu hub (Akuntansi, Laporan Keuangan, Analytics) di sidebar.
 * Trigger hover di-track lewat ref + state (bukan CSS group-hover) karena
 * flyout-nya di-portal keluar dari <aside> — CSS sibling selector tak lagi
 * berlaku setelah node dipindah ke <body>.
 */
export function SidebarHubSection({
  section,
  pathname,
  isCollapsed,
  onNavigate,
}: {
  section: NavSection;
  pathname: string;
  isCollapsed: boolean;
  onNavigate: () => void;
}) {
  const SectionIcon = section.icon;
  const containerRef = useRef<HTMLDivElement>(null);
  const [anchorRect, setAnchorRect] = useState<DOMRect | null>(null);
  const isActive =
    pathname === section.href ||
    pathname.startsWith(section.href + '/') ||
    section.items.some((item) => pathname === item.href || pathname.startsWith(item.href + '/'));

  const handleMouseEnter = useCallback(() => {
    if (containerRef.current) setAnchorRect(containerRef.current.getBoundingClientRect());
  }, []);
  const handleMouseLeave = useCallback(() => setAnchorRect(null), []);

  return (
    <div
      ref={containerRef}
      className="relative group"
      onMouseEnter={handleMouseEnter}
      onMouseLeave={handleMouseLeave}
    >
      <Link
        href={section.href}
        onClick={onNavigate}
        className={`nav-item flex items-center gap-2.5 w-full px-3 py-2.5 ${isActive ? 'nav-item-active' : ''} ${isCollapsed ? 'justify-center' : ''}`}
      >
        <SectionIcon className="nav-icon" />
        {/* Chevron-right menandai section ini masuk ke halaman hub dulu
            (beda dari menu biasa yang langsung ke tujuannya). */}
        <span className={`items-center justify-between flex-1 overflow-hidden transition-[width,opacity] duration-300 ease-in-out ${isCollapsed ? 'hidden w-0 opacity-0' : 'flex w-auto opacity-100'}`}>
          {/* Huruf tebal lebih lebar: jarak hurufnya dirapatkan supaya "Laporan
              Keuangan" tetap muat di samping chevron. */}
          <span className={`text-xs uppercase whitespace-nowrap ${isActive ? 'font-bold tracking-wide' : 'font-semibold tracking-wider'}`}>
            {section.label}
          </span>
          <ChevronRight className={`w-4 h-4 flex-shrink-0 transition-colors duration-200 ${
            isActive || anchorRect ? 'text-gray-500 dark:text-gray-300' : 'text-gray-300 dark:text-gray-600'
          }`} />
        </span>
      </Link>
      {/* Flyout quick-access sub-menu — muncul saat hover baik collapsed maupun expanded.
          Di-portal ke <body> supaya lolos dari overflow-hidden/overflow-y-auto sidebar. */}
      {anchorRect && (
        <SectionFlyout section={section} anchorRect={anchorRect} pathname={pathname} onNavigate={onNavigate} />
      )}
    </div>
  );
}
