import type { LucideIcon } from 'lucide-react';
import { isAccommodationSector } from '@/lib/businessSectors';
import type { Translations } from '@/lib/i18n/types';
import {
  BookingsKpiIcon,
  DownKpiIcon,
  InvestedKpiIcon,
  MarketValueKpiIcon,
  NetPositionKpiIcon,
  OccupancyKpiIcon,
  ProfitKpiIcon,
  RealizedKpiIcon,
  RevParKpiIcon,
  RoiKpiIcon,
  TimeLeftKpiIcon,
  UpKpiIcon,
  WalletKpiIcon,
} from '@/lib/kpiIcons';
import {
  AssetConsoleIcon,
  AttachmentsIcon,
  BusinessIcon,
  CalendarIcon,
  CashierIcon,
  CatalogIcon,
  ContactsIcon,
  DashboardIcon,
  DataIcon,
  EventsIcon,
  IntegrationsIcon,
  JournalIcon,
  LeadsIcon,
  MembersIcon,
  OmniChannelIcon,
  SiteContentIcon,
  StoreIcon,
  TransactionsIcon,
} from '@/lib/navIcons';
import { buildNavSections, getPosNavItem, isAssetConsoleEnabled } from '@/lib/navigation';
import type { Business } from '@/types';

export interface IconLibraryEntry {
  label: string;
  icon: LucideIcon;
}

export interface IconLibraryGroup {
  title: string;
  icons: IconLibraryEntry[];
}

/**
 * Isi Pustaka Ikon di Pengaturan: ikon dua gaya, dikelompokkan menurut tempat
 * tampilnya. Namanya memakai kunci kamus yang sama dengan menu, tab, atau kartunya,
 * jadi yang terbaca di sini sama dengan yang terbaca di sana.
 *
 * Superadmin melihat semua ikon, bisnis mana pun yang sedang dipilih. Pengguna lain
 * hanya melihat ikon yang ada di bisnisnya, dengan syarat yang sama seperti menu dan
 * kartunya.
 *
 * Ikon baru wajib didaftarkan; yang terlewat digagalkan tests/unit/iconLibrary.test.ts.
 */
export function buildIconLibrary(
  t: Translations,
  { isSuperadmin, business }: {
    isSuperadmin: boolean;
    business: Pick<Business, 'business_type' | 'business_sector'> | null;
  }
): IconLibraryGroup[] {
  const sections = buildNavSections(t);
  const type = business?.business_type;
  const sector = business?.business_sector;
  // Menu yang ikut jenis bisnis: Point of Sales, Katalog, Kalender, atau Event.
  const hubIcon = getPosNavItem(type, { ...t.nav, events: t.events.hubTitle }, sector).icon;
  const hasAssetConsole = isAssetConsoleEnabled(sector);
  const onlyIf = (present: boolean, ...icons: IconLibraryEntry[]) => (isSuperadmin || present ? icons : []);

  return [
    {
      title: t.settings.iconLibraryMenu,
      icons: [
        { label: t.nav.transactions, icon: TransactionsIcon },
        { label: t.nav.dashboard, icon: DashboardIcon },
        ...onlyIf(hasAssetConsole, { label: t.nav.assetConsole, icon: AssetConsoleIcon }),
        { label: t.nav.manageBusiness, icon: BusinessIcon },
        // Bukan milik bisnis mana pun: menunya hanya ada untuk superadmin.
        ...onlyIf(false, { label: t.nav.siteContent, icon: SiteContentIcon }),
        { label: t.nav.leads, icon: LeadsIcon },
        ...onlyIf(
          hubIcon === StoreIcon,
          { label: t.nav.pointOfSales, icon: StoreIcon },
          { label: t.hub.tabKasir, icon: CashierIcon }
        ),
        // Tab yang sama bernama "Layanan" di bisnis jasa.
        { label: !isSuperadmin && type === 'jasa' ? t.hub.tabServices : t.nav.catalog, icon: CatalogIcon },
        ...onlyIf(hubIcon === CalendarIcon, { label: t.nav.calendar, icon: CalendarIcon }),
        ...onlyIf(hubIcon === EventsIcon, { label: t.events.hubTitle, icon: EventsIcon }),
        ...sections.map(({ title, icon }) => ({ label: title, icon })),
        { label: t.attachmentGallery.title, icon: AttachmentsIcon },
      ],
    },
    ...sections.map(({ key, title, items }) => ({
      title,
      icons: [
        ...(key === 'accounting' ? [{ label: t.nav.journalEntry, icon: JournalIcon }] : []),
        ...items.map(({ label, icon }) => ({ label, icon })),
      ],
    })),
    {
      title: t.nav.manageBusiness,
      icons: [
        { label: t.businessConfig.tabMembers, icon: MembersIcon },
        { label: t.businessConfig.tabContacts, icon: ContactsIcon },
        { label: t.businessConfig.tabOmnichannel, icon: OmniChannelIcon },
        { label: t.businessConfig.tabIntegrations, icon: IntegrationsIcon },
        { label: t.businessConfig.tabData, icon: DataIcon },
      ],
    },
    {
      title: t.settings.iconLibraryCards,
      icons: [
        { label: t.dashboard.profitLoss, icon: ProfitKpiIcon },
        { label: t.dashboard.cashBalance, icon: WalletKpiIcon },
        { label: t.dashboard.revenue, icon: UpKpiIcon },
        { label: t.budget.expenseKpi, icon: DownKpiIcon },
        { label: t.dashboard.roi, icon: RoiKpiIcon },
        ...onlyIf(
          hasAssetConsole,
          { label: t.assetConsole.kpiInvested, icon: InvestedKpiIcon },
          { label: t.assetConsole.kpiMarketValue, icon: MarketValueKpiIcon },
          { label: t.assetConsole.kpiRealized, icon: RealizedKpiIcon }
        ),
        { label: t.budget.remainingPeriod, icon: TimeLeftKpiIcon },
        // Kalender booking per malam hanya untuk akomodasi (lihat CalendarLauncher).
        ...onlyIf(
          hubIcon === CalendarIcon && isAccommodationSector(sector),
          { label: t.calendar.kpiOccupancy, icon: OccupancyKpiIcon },
          { label: t.calendar.kpiRevpar, icon: RevParKpiIcon },
          { label: t.calendar.kpiBookings, icon: BookingsKpiIcon }
        ),
        { label: t.arAp.netPosition, icon: NetPositionKpiIcon },
      ],
    },
  ];
}
