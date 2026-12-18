export type TabId = 'hari-ini' | 'event' | 'jadwal' | 'hadis' | 'pengaturan';

export type TimeZoneAbbr = 'WIB' | 'WITA' | 'WIT';

export interface CityLocation {
  id: string;
  name: string;
  province: string;
  latitude: number;
  longitude: number;
  timeZone: string;
  tzLabel: TimeZoneAbbr;
}

export type AlarmKey =
  | 'sahur'
  | 'imsak'
  | 'subuh'
  | 'dzuhur'
  | 'ashar'
  | 'maghrib'
  | 'isya';

export interface RamadanSettings {
  cityId: string;
  customLocation?: CityLocation | null;
  ramadanStartDate: string; // YYYY-MM-DD
  sahurOffsetMinutes: number; // default 60 min before Imsak
  imsakOffsetMinutes: number; // default 10 min before Subuh
  alarms: Record<AlarmKey, boolean>;
  browserNotificationsEnabled: boolean;
  eventVenue: string;
  organizerWhatsapp: string;
  eventHeadlinePromo: string;
}

export interface DayPrayerTimes {
  dateKey: string; // YYYY-MM-DD in city timezone
  sahurAlarm: Date;
  imsak: Date;
  subuh: Date;
  terbit: Date;
  dzuhur: Date;
  ashar: Date;
  maghrib: Date;
  isya: Date;
}

export interface HadisEntry {
  no: number;
  ringkasan: string;
  perawi: string;
  riwayat: string;
}

export type QuoteCategory = 'A' | 'H' | 'N';

export interface DailyQuoteEntry {
  day: number;
  jenis: QuoteCategory;
  isi: string;
  sumber: string;
  hadisRefNo?: number;
}

export type TenantCategory = 'semua' | 'kuliner' | 'fashion' | 'sponsor';

export interface EventTenant {
  id: string;
  name: string;
  booth: string;
  category: Exclude<TenantCategory, 'semua'>;
  highlight: string;
  promoText: string;
  isMainSponsor?: boolean;
}

export interface EventVoucher {
  id: string;
  title: string;
  tenantName: string;
  booth: string;
  discountLabel: string;
  terms: string;
  quotaTotal: number;
}

export interface ClaimedVoucherRecord {
  voucherId: string;
  code: string;
  claimedAt: number;
}

export interface EventStageItem {
  id: string;
  timeRange: string;
  title: string;
  speakerOrHost: string;
  zone: string;
  category: string;
}

export interface SponsorPackage {
  id: string;
  name: string;
  priceLabel: string;
  benefits: string[];
}

export type IbadahKey =
  | 'sahur'
  | 'subuh'
  | 'dzuhur'
  | 'ashar'
  | 'tilawah'
  | 'sedekah'
  | 'maghrib'
  | 'tarawih';

export interface ActiveAlarmEvent {
  key: AlarmKey;
  label: string;
  timeStr: string;
  isDemo?: boolean;
}

export interface QuizQuestion {
  day: number;
  question: string;
  options: [string, string, string, string];
  correctIndex: number;
  explanation: string;
}
