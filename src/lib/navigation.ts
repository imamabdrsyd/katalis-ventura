import { useMemo } from 'react';
import { Plus, type LucideIcon } from 'lucide-react';
import { useLanguage } from '@/context/LanguageContext';
import {
  AccountingIcon,
  AccountsIcon,
  AnalyticsIcon,
  ArApIcon,
  AssetConsoleIcon,
  AttachmentsIcon,
  BankIcon,
  BudgetIcon,
  BusinessIcon,
  CalendarIcon,
  CashFlowIcon,
  CatalogIcon,
  ContactsIcon,
  DashboardIcon,
  DataIcon,
  EquityIcon,
  EventsIcon,
  IntegrationsIcon,
  InvoiceIcon,
  JournalIcon,
  LeadsIcon,
  LedgerIcon,
  MarketIcon,
  MembersIcon,
  OmniChannelIcon,
  ProfitLossIcon,
  ReportsIcon,
  ScenarioIcon,
  SiteContentIcon,
  StoreIcon,
  TransactionsIcon,
  TrialBalanceIcon,
  type NavIcon,
} from '@/lib/navIcons';
import { isAssetConsoleSector, supportsEventRegistration } from '@/lib/businessSectors';
import type { Translations } from '@/lib/i18n/types';
import type { Business } from '@/types';

export type NavLink = {
  href: string;
  label: string;
  icon: LucideIcon;
  /** Deskripsi singkat untuk kartu di halaman hub (opsional). */
  description?: string;
};

/** Halaman di menu: ikonnya selalu dua gaya (navIcons.ts). */
export type NavItem = NavLink & { icon: NavIcon };

export type NavSectionKey = 'accounting' | 'financialReports' | 'analytics';

export type NavSection = {
  /** Kunci stabil — dipakai halaman hub untuk mengambil section-nya. */
  key: NavSectionKey;
  /** Label sidebar (UPPERCASE). */
  label: string;
  /** Judul halaman hub (Title Case). */
  title: string;
  /** Sub-judul halaman hub. */
  subtitle: string;
  /** Route halaman hub dedicated. */
  href: string;
  icon: NavIcon;
  items: NavItem[];
  /**
   * Aksi utama section, dirender sebagai tombol di header hub (bukan kartu).
   * Bedanya dengan `items`: ini MEMBUAT data, bukan membuka halaman lihat-lihat
   * — makanya hanya tampil untuk role manager. Dipakai Akuntansi → Journal Entry
   * setelah shortcut balik-arah di header Journal Entry dihapus.
   */
  cta?: NavLink;
};

/**
 * Menu "Catalog" lama kini swap by tipe bisnis (hub Point of Sales / Calendar):
 * - jasa sektor creative_agency → "Events" (/calendar, hub-nya render Event
 *   Manager — lihat supportsEventRegistration & EventManagerLauncher)
 * - jasa lainnya → "Calendar" (/calendar, booking per malam)
 * - sektor finance → "Catalog" (masih /point-of-sales, tapi hub-nya cuma render
 *   tab Katalog tanpa Kasir — bisnis finance tidak jualan lewat checkout,
 *   Katalog di sana dipakai untuk set kelas aset per instrumen Asset Console)
 * - produk/dagang/legacy (tipe kosong) → "Point of Sales" (/point-of-sales)
 * Dipakai DUA situs (Sidebar + SearchDialog) — keduanya wajib panggil helper ini
 * agar tidak drift. Href-nya SAMA (/calendar) utk kedua varian jasa — HubPage
 * yang men-swap isinya dari businessSector, sidebar cuma perlu ikut label/ikon
 * yang sama supaya user tidak melihat "Calendar" di sidebar lalu masuk ke
 * halaman yang isinya "Events".
 */
export function getPosNavItem(
  businessType: string | undefined,
  nav: { pointOfSales: string; calendar: string; catalog: string; events: string },
  businessSector?: string | null
): NavItem {
  if (businessType === 'jasa') {
    if (supportsEventRegistration(businessType, businessSector)) {
      return { href: '/calendar', label: nav.events, icon: EventsIcon };
    }
    return { href: '/calendar', label: nav.calendar, icon: CalendarIcon };
  }
  if (isAssetConsoleSector(businessSector)) {
    // CatalogIcon = ikon yang sama persis dipakai tab Katalog di HubPage — nav
    // sidebar & tab dalam halaman harus konsisten, bukan StoreIcon (ikon toko/POS
    // yang tidak relevan lagi karena hub ini sudah tanpa Cashier).
    return { href: '/point-of-sales', label: nav.catalog, icon: CatalogIcon };
  }
  return { href: '/point-of-sales', label: nav.pointOfSales, icon: StoreIcon };
}

/**
 * Sektor bisnis yang memakai Asset Console.
 *
 * CATATAN: sengaja TIDAK memakai `business_type === 'dagang'`. Badge "TRADING"
 * di header memang berasal dari sana (label EN untuk 'dagang'), tapi semantik
 * 'dagang' adalah perdagangan barang/merchandising — UMKM retail biasa juga
 * 'dagang' dan tidak butuh Asset Console. Penanda yang benar adalah sektornya.
 *
 * Daftar sektornya didefinisikan SATU tempat di `businessSectors.ts` (dipakai
 * juga oleh dropdown BusinessForm) — jangan hardcode literal 'finance' di sini
 * lagi, supaya rename/typo preset sektor tidak diam-diam memutus nav item ini.
 */
export const isAssetConsoleEnabled = isAssetConsoleSector;

export function getAssetConsoleNavItem(nav: { assetConsole: string }): NavItem {
  return { href: '/asset-console', label: nav.assetConsole, icon: AssetConsoleIcon };
}

/**
 * Bagian AKUNTANSI / LAPORAN KEUANGAN / ANALITIK beserta halamannya: nama, ikon,
 * dan tujuannya. Fungsi biasa, supaya Pustaka Ikon (iconLibrary.ts) dan tesnya
 * bisa membacanya di luar React.
 */
export function buildNavSections(t: Translations): NavSection[] {
  return [
    {
      key: 'accounting',
      label: t.nav.accounting,
      title: t.navHub.accountingTitle,
      subtitle: t.navHub.accountingSubtitle,
      href: '/accounting',
      icon: AccountingIcon,
      cta: { href: '/transactions/journal-entry', label: t.nav.journalEntry, icon: Plus },
      items: [
        { href: '/accounts', label: t.nav.chartOfAccounts, icon: AccountsIcon, description: t.navHub.desc.chartOfAccounts },
        { href: '/general-ledger', label: t.nav.generalLedger, icon: LedgerIcon, description: t.navHub.desc.generalLedger },
        { href: '/trial-balance', label: t.nav.trialBalance, icon: TrialBalanceIcon, description: t.navHub.desc.trialBalance },
        { href: '/ar-ap', label: t.nav.arAp, icon: ArApIcon, description: t.navHub.desc.arAp },
        { href: '/invoices', label: t.nav.invoice, icon: InvoiceIcon, description: t.navHub.desc.invoice },
        { href: '/reconciliation', label: t.nav.bankReconciliation, icon: BankIcon, description: t.navHub.desc.bankReconciliation },
      ],
    },
    {
      key: 'financialReports',
      label: t.nav.financialReports,
      title: t.navHub.financialReportsTitle,
      subtitle: t.navHub.financialReportsSubtitle,
      href: '/financial-reports',
      icon: ReportsIcon,
      items: [
        { href: '/income-statement', label: t.nav.profitLoss, icon: ProfitLossIcon, description: t.navHub.desc.profitLoss },
        { href: '/balance-sheet', label: t.nav.balanceSheet, icon: ReportsIcon, description: t.navHub.desc.balanceSheet },
        { href: '/cash-flow', label: t.nav.cashFlow, icon: CashFlowIcon, description: t.navHub.desc.cashFlow },
        { href: '/statement-of-changes-in-equity', label: t.nav.changesInEquity, icon: EquityIcon, description: t.navHub.desc.changesInEquity },
      ],
    },
    {
      key: 'analytics',
      label: t.nav.analytics,
      title: t.navHub.analyticsTitle,
      subtitle: t.navHub.analyticsSubtitle,
      href: '/analytics',
      icon: AnalyticsIcon,
      items: [
        { href: '/scenario-modeling', label: t.nav.scenarioModeling, icon: ScenarioIcon, description: t.navHub.desc.scenarioModeling },
        { href: '/roi-forecast', label: t.nav.budgetForecast, icon: BudgetIcon, description: t.navHub.desc.budgetForecast },
        { href: '/market', label: t.nav.marketTracker, icon: MarketIcon, description: t.navHub.desc.marketTracker },
      ],
    },
  ];
}

/**
 * Nama dan ikon halaman dashboard menurut menunya, untuk alamat apa pun; null bila
 * tidak terdaftar. Awalan terpanjang yang menang, supaya /transactions/attachments
 * tidak terbaca "Transaksi".
 */
export function getPage(
  url: string,
  t: Translations,
  business?: Pick<Business, 'business_type' | 'business_sector'> | null
): { label: string; icon?: NavIcon } | null {
  const [pathname, search = ''] = url.split('?');
  // Tab-nya punya pintasan sendiri di sidebar (Anggota, Kontak), jadi ikut tab yang dibuka.
  if (/^\/businesses\/[^/]+\/config$/.test(pathname)) {
    const tabs: Record<string, { label: string; icon: NavIcon }> = {
      members: { label: t.businessConfig.tabMembers, icon: MembersIcon },
      contacts: { label: t.businessConfig.tabContacts, icon: ContactsIcon },
      'omni-channel': { label: t.businessConfig.tabOmnichannel, icon: OmniChannelIcon },
      integrations: { label: t.businessConfig.tabIntegrations, icon: IntegrationsIcon },
      data: { label: t.businessConfig.tabData, icon: DataIcon },
    };
    return (
      tabs[new URLSearchParams(search).get('tab') ?? 'members'] ?? { label: t.nav.manageBusiness, icon: BusinessIcon }
    );
  }
  const pages: { href: string; label: string; icon?: NavIcon }[] = [
    { href: '/dashboard', label: t.nav.dashboard, icon: DashboardIcon },
    { href: '/transactions', label: t.nav.transactions, icon: TransactionsIcon },
    { href: '/transactions/journal-entry', label: t.nav.journalEntry, icon: JournalIcon },
    { href: '/transactions/attachments', label: t.attachmentGallery.navLabel, icon: AttachmentsIcon },
    { href: '/leads', label: t.nav.leads, icon: LeadsIcon },
    { href: '/businesses', label: t.nav.manageBusiness, icon: BusinessIcon },
    { href: '/admin', label: t.nav.siteContent, icon: SiteContentIcon },
    { href: '/agent', label: t.nav.agenticWorkspace },
    { href: '/settings', label: t.nav.settings },
    getAssetConsoleNavItem(t.nav),
    getPosNavItem(business?.business_type, { ...t.nav, events: t.events.hubTitle }, business?.business_sector),
    ...buildNavSections(t).flatMap(({ href, title, icon, items }) => [{ href, label: title, icon }, ...items]),
  ];
  return (
    pages
      .filter(({ href }) => pathname === href || pathname.startsWith(`${href}/`))
      .sort((a, b) => b.href.length - a.href.length)[0] ?? null
  );
}

/**
 * Sumber tunggal data navigasi bagian AKUNTANSI / LAPORAN KEUANGAN / ANALITIK.
 * Dipakai oleh sidebar (routing ke hub), SearchDialog (daftar sub-menu), dan
 * halaman hub (kartu-kartu). Satu tempat agar tidak drift.
 */
export function useNavData() {
  const { t } = useLanguage();

  const roleLabels: Record<string, string> = useMemo(() => ({
    business_manager: t.roles.businessManager,
    investor: t.roles.investor,
    superadmin: t.roles.superAdmin,
  }), [t]);

  const navSections = useMemo(() => buildNavSections(t), [t]);

  return { roleLabels, navSections, t };
}
