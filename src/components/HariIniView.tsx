import React, { useState } from 'react';
import {
  Bell,
  BellOff,
  BookOpen,
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  Circle,
  Download,
  MapPin,
  Share2,
  Sunset,
  Ticket,
  Volume2,
  VolumeX,
} from 'lucide-react';
import {
  EVENT_LOGO_URL,
  HERO_BG_IMAGE_URL,
  SPONSOR_BSJ_URL,
  SPONSOR_KREATIVORA_URL,
  SPONSOR_WILDZIBRIL_URL,
} from '../data/cities';
import { IBADAH_ITEMS } from '../data/eventData';
import { DAILY_QUOTES, HADIS_LIST } from '../data/hadisRamadan';
import {
  AlarmKey,
  CityLocation,
  DayPrayerTimes,
  IbadahKey,
  RamadanSettings,
} from '../types';
import {
  formatClockWithSeconds,
  formatIndonesianDate,
  formatTimeInZone,
  getHeroPhaseInfo,
} from '../utils/prayerTimes';
import {
  buildWhatsappScheduleShareUrl,
  downloadRamadanSharePoster,
} from '../utils/sharePoster';
import { KuisHarianCard } from './KuisHarianCard';
import { ResilientImage } from './ResilientImage';
import { SponsorLogosBar } from './SponsorLogosBar';

interface HariIniViewProps {
  city: CityLocation;
  now: Date;
  todayTimes: DayPrayerTimes;
  tomorrowTimes: DayPrayerTimes;
  settings: RamadanSettings;
  ramadanLabel: string;
  selectedHadisDay: number;
  isPlayingTestAlarm: boolean;
  todayIbadah: Record<IbadahKey, boolean>;
  quizAnswers: Record<number, number>;
  onSelectHadisDay: (day: number) => void;
  onToggleAlarm: (key: AlarmKey) => void;
  onToggleTestAlarm: () => void;
  onTriggerBerbukaPreview: () => void;
  onToggleIbadah: (key: IbadahKey) => void;
  onSubmitQuizAnswer: (day: number, optionIndex: number) => void;
  onOpenEvent: () => void;
  onOpenSettings: () => void;
  onOpenHadisList: () => void;
}

export const HariIniView: React.FC<HariIniViewProps> = ({
  city,
  now,
  todayTimes,
  tomorrowTimes,
  settings,
  ramadanLabel,
  selectedHadisDay,
  isPlayingTestAlarm,
  todayIbadah,
  quizAnswers,
  onSelectHadisDay,
  onToggleAlarm,
  onToggleTestAlarm,
  onTriggerBerbukaPreview,
  onToggleIbadah,
  onSubmitQuizAnswer,
  onOpenEvent,
  onOpenSettings,
  onOpenHadisList,
}) => {
  const [posterSavedMsg, setPosterSavedMsg] = useState(false);

  const hero = getHeroPhaseInfo(now, todayTimes, tomorrowTimes, city);
  const dateText = formatIndonesianDate(now, city.timeZone);
  const clockText = formatClockWithSeconds(now, city.timeZone);

  const clampedDay = Math.min(30, Math.max(1, selectedHadisDay));
  const dailyQuote = DAILY_QUOTES[clampedDay - 1] ?? DAILY_QUOTES[0];
  const hadisItem =
    (dailyQuote.hadisRefNo
      ? HADIS_LIST.find((h) => h.no === dailyQuote.hadisRefNo)
      : undefined) ?? HADIS_LIST[clampedDay - 1] ?? HADIS_LIST[0];

  const completedIbadahCount = IBADAH_ITEMS.filter((i) => todayIbadah[i.key]).length;

  const waShareHref = buildWhatsappScheduleShareUrl({
    city,
    now,
    todayTimes,
    quote: dailyQuote,
    eventVenue: settings.eventVenue,
  });

  const handleDownloadPoster = async () => {
    const ok = await downloadRamadanSharePoster({
      city,
      now,
      todayTimes,
      quote: dailyQuote,
      ramadanLabel,
      eventVenue: settings.eventVenue,
    });
    if (ok) {
      setPosterSavedMsg(true);
      window.setTimeout(() => setPosterSavedMsg(false), 2600);
    }
  };

  const scheduleRows: {
    id: string;
    label: string;
    subtitle?: string;
    time: Date;
    alarmKey?: AlarmKey;
  }[] = [
    {
      id: 'sahur',
      label: 'Alarm Sahur',
      subtitle: `${settings.sahurOffsetMinutes} menit sebelum Imsak`,
      time: todayTimes.sahurAlarm,
      alarmKey: 'sahur',
    },
    {
      id: 'imsak',
      label: 'Imsak',
      subtitle: `${settings.imsakOffsetMinutes} menit sebelum Subuh`,
      time: todayTimes.imsak,
      alarmKey: 'imsak',
    },
    { id: 'subuh', label: 'Subuh', time: todayTimes.subuh, alarmKey: 'subuh' },
    { id: 'terbit', label: 'Terbit', time: todayTimes.terbit },
    { id: 'dzuhur', label: 'Dzuhur', time: todayTimes.dzuhur, alarmKey: 'dzuhur' },
    { id: 'ashar', label: 'Ashar', time: todayTimes.ashar, alarmKey: 'ashar' },
    {
      id: 'maghrib',
      label: 'Maghrib / Berbuka',
      subtitle: 'Waktu berbuka puasa',
      time: todayTimes.maghrib,
      alarmKey: 'maghrib',
    },
    { id: 'isya', label: 'Isya', time: todayTimes.isya, alarmKey: 'isya' },
  ];

  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
      {/* Left Column: Hero Banner + Event Strip + Hadis & Kutipan + Ibadah Tracker */}
      <div className="lg:col-span-7 space-y-6">
        {/* Hero Countdown Card */}
        <section className="relative overflow-hidden rounded-2xl bg-[#042F24] text-white p-6 sm:p-7 shadow-sm">
          <img
            src={HERO_BG_IMAGE_URL}
            alt=""
            aria-hidden="true"
            className="absolute inset-0 w-full h-full object-cover object-[50%_38%] opacity-75 pointer-events-none select-none"
          />
          <div
            aria-hidden="true"
            className="absolute inset-0 bg-gradient-to-br from-[#022C22]/85 via-[#064E3B]/70 to-[#022C22]/85 pointer-events-none"
          />

          <div className="relative z-10 space-y-5">
            {/* Top Row: Location, Date, Clock + Event Logo */}
            <div className="flex items-start justify-between gap-4 pb-5 border-b border-white/15">
              <div className="space-y-1.5 min-w-0">
                <div className="inline-flex items-center gap-1.5 text-sm font-medium text-emerald-100">
                  <MapPin className="w-4 h-4 text-amber-300 shrink-0" aria-hidden="true" />
                  <span>
                    {city.name} · {city.tzLabel}
                  </span>
                </div>
                <p className="text-sm text-emerald-50">
                  <span>{dateText}</span>
                  <span className="mx-2 text-emerald-300" aria-hidden="true">
                    ·
                  </span>
                  <span className="font-mono-num font-semibold text-amber-300">
                    Jam {clockText} {city.tzLabel}
                  </span>
                </p>
                <button
                  type="button"
                  onClick={onOpenSettings}
                  className="text-sm text-emerald-100 underline underline-offset-4 hover:text-white cursor-pointer text-left"
                >
                  {ramadanLabel}
                </button>
              </div>

              <div className="shrink-0">
                <ResilientImage
                  src={EVENT_LOGO_URL}
                  alt="Logo Kampung Ramadhan Jayapura 2027"
                  className="w-24 sm:w-32 h-auto object-contain drop-shadow-md"
                  fallbackLabel="Kampung Ramadhan"
                />
              </div>
            </div>

            {/* Middle Row: Phase Headline + Sponsors */}
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-6">
              <div className="space-y-2 min-w-0">
                <p className="text-sm font-semibold text-amber-300">{hero.kicker}</p>
                <h1 className="font-display text-3xl sm:text-4xl font-extrabold tracking-tight text-white leading-tight drop-shadow-sm">
                  {hero.headline}
                </h1>
                <p className="text-sm sm:text-base text-emerald-50">
                  {hero.targetLabel} ({hero.targetTimeStr}) dalam{' '}
                  <span className="font-mono-num font-bold text-amber-300">
                    {hero.countdownStr}
                  </span>
                </p>
              </div>

              <div className="flex flex-wrap sm:flex-col items-center gap-2.5 shrink-0 self-start sm:self-center rounded-xl bg-black/30 backdrop-blur-xs px-3.5 py-2.5 border border-white/15">
                <span className="w-full sm:w-auto text-[11px] font-medium text-emerald-100 tracking-wide">
                  Sponsor Utama
                </span>
                <ResilientImage
                  src={SPONSOR_KREATIVORA_URL}
                  alt="Sponsor Kreativora Event Organizer"
                  className="h-7 sm:h-7 w-auto object-contain"
                  fallbackLabel="Kreativora"
                />
                <ResilientImage
                  src={SPONSOR_WILDZIBRIL_URL}
                  alt="Sponsor Wildzibril"
                  className="h-6 sm:h-6 w-auto object-contain rounded"
                  fallbackLabel="Wildzibril"
                />
                <ResilientImage
                  src={SPONSOR_BSJ_URL}
                  alt="Sponsor Bikers Subuhan Jayapura"
                  className="h-9 sm:h-10 w-auto object-contain"
                  fallbackLabel="Bikers Subuhan Jayapura"
                />
              </div>
            </div>

            {/* Action Buttons */}
            <div className="flex flex-wrap items-center gap-2.5 pt-1">
              <button
                type="button"
                onClick={onToggleTestAlarm}
                className="min-h-[44px] px-4 inline-flex items-center gap-2 rounded-xl bg-white text-emerald-950 text-sm font-bold hover:bg-emerald-50 active:scale-[0.98] transition-all cursor-pointer whitespace-nowrap shadow-sm"
              >
                {isPlayingTestAlarm ? (
                  <VolumeX className="w-4 h-4 shrink-0" aria-hidden="true" />
                ) : (
                  <Volume2 className="w-4 h-4 shrink-0" aria-hidden="true" />
                )}
                <span>{isPlayingTestAlarm ? 'Hentikan Alarm' : 'Tes Alarm Sahur'}</span>
              </button>

              <button
                type="button"
                onClick={onTriggerBerbukaPreview}
                className="min-h-[44px] px-4 inline-flex items-center gap-2 rounded-xl bg-amber-300 text-emerald-950 text-sm font-bold hover:bg-amber-200 active:scale-[0.98] transition-all cursor-pointer whitespace-nowrap shadow-sm"
              >
                <Sunset className="w-4 h-4 shrink-0" aria-hidden="true" />
                <span>Tes Berbuka</span>
              </button>

              <button
                type="button"
                onClick={onOpenSettings}
                className="min-h-[44px] px-4 inline-flex items-center rounded-xl border border-white/30 bg-black/30 text-white text-sm font-semibold hover:bg-black/45 transition-colors cursor-pointer whitespace-nowrap"
              >
                Ubah Tanggal 1 Ramadan
              </button>
            </div>
          </div>
        </section>

        {/* Event Spotlight & Kupon CTA */}
        <section className="rounded-2xl bg-white border border-slate-200 p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="space-y-1 min-w-0">
            <p className="text-xs font-semibold text-emerald-800">
              Kampung Ramadhan Jayapura 2027 · {settings.eventVenue}
            </p>
            <p className="text-sm font-semibold text-slate-900">
              {settings.eventHeadlinePromo}
            </p>
          </div>
          <button
            type="button"
            onClick={onOpenEvent}
            className="min-h-[44px] px-4 inline-flex items-center justify-center gap-2 rounded-xl bg-[#065F46] text-white text-xs sm:text-sm font-semibold hover:bg-emerald-900 cursor-pointer shrink-0 whitespace-nowrap"
          >
            <Ticket className="w-4 h-4 shrink-0" aria-hidden="true" />
            <span>Klaim Kupon & Bazar</span>
          </button>
        </section>

        {/* Hadis & Kutipan Harian Card + Bagikan Poster */}
        <section className="rounded-2xl bg-white border border-slate-200 p-6 space-y-5">
          <div className="flex items-center justify-between gap-3">
            <div className="flex items-center gap-2.5 min-w-0">
              <BookOpen className="w-5 h-5 text-emerald-800 shrink-0" aria-hidden="true" />
              <h2 className="font-display text-lg sm:text-xl font-extrabold text-slate-950 truncate">
                Hadis & Kutipan Hari ke-{clampedDay}
              </h2>
            </div>

            <div className="flex items-center gap-1.5 shrink-0">
              <button
                type="button"
                onClick={() => onSelectHadisDay(clampedDay <= 1 ? 30 : clampedDay - 1)}
                aria-label="Hari sebelumnya"
                className="min-h-[44px] min-w-[44px] flex items-center justify-center rounded-xl border border-slate-200 text-slate-700 hover:bg-slate-50 cursor-pointer"
              >
                <ChevronLeft className="w-4 h-4" aria-hidden="true" />
              </button>
              <button
                type="button"
                onClick={() => onSelectHadisDay(clampedDay >= 30 ? 1 : clampedDay + 1)}
                aria-label="Hari berikutnya"
                className="min-h-[44px] min-w-[44px] flex items-center justify-center rounded-xl border border-slate-200 text-slate-700 hover:bg-slate-50 cursor-pointer"
              >
                <ChevronRight className="w-4 h-4" aria-hidden="true" />
              </button>
            </div>
          </div>

          <div className="pt-4 border-t border-slate-100 space-y-2">
            <p className="text-xs font-semibold text-emerald-800">Hadis Sahih Hari Ini</p>
            <p className="text-base font-medium text-slate-900 leading-relaxed">
              “{hadisItem.ringkasan}”
            </p>
            <p className="text-xs text-slate-600">
              Perawi: {hadisItem.perawi} · {hadisItem.riwayat}
            </p>
          </div>

          <div className="pt-4 border-t border-slate-100 space-y-2">
            <p className="text-xs font-semibold text-emerald-800">Kutipan Hari Ini</p>
            <p className="text-base italic text-slate-900 leading-relaxed">
              “{dailyQuote.isi}”
            </p>
            <p className="text-xs text-slate-600">Sumber: {dailyQuote.sumber}</p>
          </div>

          <div className="pt-2 border-t border-slate-100 flex flex-wrap items-center justify-between gap-3">
            <button
              type="button"
              onClick={onOpenHadisList}
              className="min-h-[44px] text-sm font-semibold text-emerald-800 underline underline-offset-4 hover:text-emerald-950 cursor-pointer"
            >
              Lihat Daftar Lengkap 30 Hari
            </button>

            <div className="flex flex-wrap items-center gap-2">
              <button
                type="button"
                onClick={() => void handleDownloadPoster()}
                className="min-h-[44px] px-3.5 inline-flex items-center gap-1.5 rounded-xl border border-slate-200 bg-white text-xs font-semibold text-slate-800 hover:bg-slate-50 cursor-pointer whitespace-nowrap"
              >
                <Download className="w-4 h-4 text-emerald-800" aria-hidden="true" />
                <span>{posterSavedMsg ? 'Poster Tersimpan' : 'Unduh Poster WA'}</span>
              </button>
              <a
                href={waShareHref}
                target="_blank"
                rel="noopener noreferrer"
                className="min-h-[44px] px-3.5 inline-flex items-center gap-1.5 rounded-xl bg-emerald-50 text-emerald-900 text-xs font-semibold hover:bg-emerald-100 whitespace-nowrap"
              >
                <Share2 className="w-4 h-4" aria-hidden="true" />
                <span>Bagikan ke WA</span>
              </a>
            </div>
          </div>

          {/* Separated Sponsor Pendukung Block */}
          <div className="pt-4 border-t border-slate-100">
            <SponsorLogosBar
              label="Sponsor Pendukung Hadis Harian"
              variant="light"
              compact
            />
          </div>
        </section>

        {/* Kuis Harian Dipersembahkan Oleh Sponsor */}
        <KuisHarianCard
          selectedDay={clampedDay}
          quizAnswers={quizAnswers}
          onSelectDay={onSelectHadisDay}
          onSubmitAnswer={onSubmitQuizAnswer}
          onOpenEvent={onOpenEvent}
        />

        {/* Daily Ibadah Retention Checklist */}
        <section className="rounded-2xl bg-white border border-slate-200 p-6 space-y-4">
          <div className="flex items-center justify-between gap-2">
            <div>
              <h2 className="font-display text-lg font-extrabold text-slate-950">
                Target Ibadah & Kebaikan Hari Ini
              </h2>
              <p className="text-xs text-slate-500 mt-0.5">
                Tersimpan otomatis di perangkat Anda
              </p>
            </div>
            <span className="font-mono-num text-sm font-bold text-emerald-800">
              {completedIbadahCount}/{IBADAH_ITEMS.length}
            </span>
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5">
            {IBADAH_ITEMS.map((item) => {
              const checked = Boolean(todayIbadah[item.key]);
              return (
                <button
                  key={item.key}
                  type="button"
                  onClick={() => onToggleIbadah(item.key)}
                  aria-pressed={checked}
                  className={`min-h-[48px] px-3 py-2 rounded-xl border text-left flex items-center gap-2 text-xs font-semibold transition-colors cursor-pointer ${
                    checked
                      ? 'bg-emerald-50/80 border-emerald-800 text-emerald-950'
                      : 'bg-white border-slate-200 text-slate-700 hover:bg-slate-50'
                  }`}
                >
                  {checked ? (
                    <CheckCircle2
                      className="w-4 h-4 text-emerald-800 shrink-0"
                      aria-hidden="true"
                    />
                  ) : (
                    <Circle className="w-4 h-4 text-slate-300 shrink-0" aria-hidden="true" />
                  )}
                  <span className="leading-tight">{item.label}</span>
                </button>
              );
            })}
          </div>
        </section>
      </div>

      {/* Right Column: Jadwal Hari Ini */}
      <aside className="lg:col-span-5 rounded-2xl bg-white border border-slate-200 overflow-hidden lg:sticky lg:top-20">
        <div className="px-6 py-5 border-b border-slate-100 flex items-center justify-between gap-3">
          <div className="min-w-0">
            <h2 className="font-display text-xl font-extrabold text-slate-950">
              Jadwal Hari Ini
            </h2>
            <p className="text-xs text-slate-500 mt-1">
              Metode Kemenag RI · {city.name} ({city.tzLabel})
            </p>
          </div>
          <ResilientImage
            src={EVENT_LOGO_URL}
            alt="Logo Kampung Ramadhan Jayapura 2027"
            className="w-20 sm:w-24 h-auto object-contain shrink-0"
            fallbackLabel="Kampung Ramadhan"
          />
        </div>

        <div className="divide-y divide-slate-100">
          {scheduleRows.map((row) => {
            const alarmEnabled = row.alarmKey ? settings.alarms[row.alarmKey] : false;
            return (
              <div
                key={row.id}
                className="px-6 py-3.5 flex items-center justify-between gap-4"
              >
                <div className="min-w-0">
                  <p className="text-sm sm:text-base font-semibold text-slate-900">
                    {row.label}
                  </p>
                  {row.subtitle && (
                    <p className="text-xs text-slate-500 mt-0.5">{row.subtitle}</p>
                  )}
                </div>

                <div className="flex items-center gap-3 shrink-0">
                  <span className="font-mono-num text-lg sm:text-xl font-bold text-slate-900">
                    {formatTimeInZone(row.time, city.timeZone)}
                  </span>
                  {row.alarmKey && (
                    <button
                      type="button"
                      onClick={() => onToggleAlarm(row.alarmKey!)}
                      aria-label={
                        alarmEnabled
                          ? `Matikan pengingat ${row.label}`
                          : `Aktifkan pengingat ${row.label}`
                      }
                      aria-pressed={alarmEnabled}
                      className={`min-h-[44px] min-w-[44px] flex items-center justify-center rounded-xl transition-colors cursor-pointer ${
                        alarmEnabled
                          ? 'bg-[#065F46] text-white hover:bg-emerald-900'
                          : 'border border-slate-200 bg-white text-slate-400 hover:text-slate-700 hover:bg-slate-50'
                      }`}
                    >
                      {alarmEnabled ? (
                        <Bell className="w-4 h-4" aria-hidden="true" />
                      ) : (
                        <BellOff className="w-4 h-4" aria-hidden="true" />
                      )}
                    </button>
                  )}
                </div>
              </div>
            );
          })}
        </div>

        {/* Sponsor Pendukung Jadwal Sholat 5 Waktu */}
        <div className="px-5 py-4 border-t border-slate-100 bg-slate-50/70">
          <SponsorLogosBar
            label="Jadwal Sholat 5 Waktu · Didukung oleh"
            variant="light"
            compact
          />
        </div>
      </aside>
    </div>
  );
};
