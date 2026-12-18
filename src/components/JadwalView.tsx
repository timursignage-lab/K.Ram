import React, { useMemo, useState } from 'react';
import { CalendarDays, CalendarPlus, Check, MapPin } from 'lucide-react';
import { EVENT_LOGO_URL } from '../data/cities';
import { CityLocation, RamadanSettings } from '../types';
import {
  addDaysToDateKey,
  calculatePrayerTimesForDateKey,
  downloadRamadanIcsCalendar,
  formatShortDateFromKey,
  formatTimeInZone,
} from '../utils/prayerTimes';
import { ResilientImage } from './ResilientImage';
import { SponsorLogosBar } from './SponsorLogosBar';

interface JadwalViewProps {
  city: CityLocation;
  settings: RamadanSettings;
  todayDateKey: string;
  onOpenSettings: () => void;
}

export const JadwalView: React.FC<JadwalViewProps> = ({
  city,
  settings,
  todayDateKey,
  onOpenSettings,
}) => {
  const [icsSaved, setIcsSaved] = useState(false);

  const days = useMemo(() => {
    return Array.from({ length: 30 }, (_, idx) => {
      const dateKey = addDaysToDateKey(settings.ramadanStartDate, idx);
      const times = calculatePrayerTimesForDateKey(
        dateKey,
        city,
        settings.sahurOffsetMinutes,
        settings.imsakOffsetMinutes
      );
      return {
        ramadanDay: idx + 1,
        dateKey,
        dateLabel: formatShortDateFromKey(dateKey),
        times,
      };
    });
  }, [
    settings.ramadanStartDate,
    city,
    settings.sahurOffsetMinutes,
    settings.imsakOffsetMinutes,
  ]);

  const handleExportCalendar = () => {
    downloadRamadanIcsCalendar({
      city,
      ramadanStartDate: settings.ramadanStartDate,
      sahurOffsetMinutes: settings.sahurOffsetMinutes,
      imsakOffsetMinutes: settings.imsakOffsetMinutes,
    });
    setIcsSaved(true);
    window.setTimeout(() => setIcsSaved(false), 3000);
  };

  return (
    <div className="space-y-6">
      <div className="rounded-2xl bg-white border border-slate-200 p-5 sm:p-6 space-y-4">
        <div className="flex items-start justify-between gap-4">
          <div className="min-w-0">
            <p className="text-xs font-semibold text-emerald-800 inline-flex items-center gap-1.5">
              <MapPin className="w-3.5 h-3.5" aria-hidden="true" />
              <span>
                {city.name} ({city.tzLabel}) · Metode Kemenag RI
              </span>
            </p>
            <h1 className="font-display text-2xl sm:text-3xl font-extrabold tracking-tight text-slate-950 mt-1">
              Jadwal Imsakiyah 30 Hari Ramadan
            </h1>
            <p className="text-sm text-slate-600 mt-1">
              Mulai 1 Ramadan pada {formatShortDateFromKey(settings.ramadanStartDate)} ({settings.ramadanStartDate}).
            </p>
          </div>

          <ResilientImage
            src={EVENT_LOGO_URL}
            alt="Logo Kampung Ramadhan Jayapura 2027"
            className="w-24 sm:w-28 h-auto object-contain shrink-0"
            fallbackLabel="Kampung Ramadhan"
          />
        </div>

        <div className="flex flex-wrap items-center gap-2.5 pt-2 border-t border-slate-100">
          <button
            type="button"
            onClick={handleExportCalendar}
            className="min-h-[44px] px-4 inline-flex items-center gap-2 rounded-xl bg-[#065F46] text-white text-sm font-semibold hover:bg-emerald-900 cursor-pointer whitespace-nowrap"
          >
            {icsSaved ? (
              <Check className="w-4 h-4 shrink-0" aria-hidden="true" />
            ) : (
              <CalendarPlus className="w-4 h-4 shrink-0" aria-hidden="true" />
            )}
            <span>{icsSaved ? 'File Kalender Diunduh' : 'Simpan ke Kalender HP (.ICS)'}</span>
          </button>

          <button
            type="button"
            onClick={onOpenSettings}
            className="min-h-[44px] px-4 inline-flex items-center gap-2 rounded-xl border border-slate-300 bg-white text-sm font-semibold text-slate-800 hover:bg-slate-50 cursor-pointer whitespace-nowrap"
          >
            <CalendarDays className="w-4 h-4 text-emerald-800" aria-hidden="true" />
            <span>Ubah Kota / 1 Ramadan</span>
          </button>
        </div>

        <SponsorLogosBar
          label="Jadwal Sholat 5 Waktu · Didukung oleh"
          variant="light"
          compact
        />
      </div>

      {/* Desktop Table */}
      <div className="hidden md:block rounded-2xl bg-white border border-slate-200 overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="bg-slate-50 border-b border-slate-200 text-xs font-semibold text-slate-600">
                <th className="py-3.5 px-4">Hari</th>
                <th className="py-3.5 px-4">Tanggal</th>
                <th className="py-3.5 px-4">Sahur</th>
                <th className="py-3.5 px-4">Imsak</th>
                <th className="py-3.5 px-4">Subuh</th>
                <th className="py-3.5 px-4">Dzuhur</th>
                <th className="py-3.5 px-4">Ashar</th>
                <th className="py-3.5 px-4 text-emerald-900">Maghrib</th>
                <th className="py-3.5 px-4">Isya</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 text-sm">
              {days.map((d) => {
                const isToday = d.dateKey === todayDateKey;
                return (
                  <tr
                    key={d.ramadanDay}
                    className={isToday ? 'bg-emerald-50/80 font-semibold' : 'hover:bg-slate-50/70'}
                  >
                    <td className="py-3 px-4 font-mono-num text-slate-900">
                      {d.ramadanDay} Ramadan
                    </td>
                    <td className="py-3 px-4 text-slate-700">{d.dateLabel}</td>
                    <td className="py-3 px-4 font-mono-num text-slate-700">
                      {formatTimeInZone(d.times.sahurAlarm, city.timeZone)}
                    </td>
                    <td className="py-3 px-4 font-mono-num text-slate-900">
                      {formatTimeInZone(d.times.imsak, city.timeZone)}
                    </td>
                    <td className="py-3 px-4 font-mono-num text-slate-900">
                      {formatTimeInZone(d.times.subuh, city.timeZone)}
                    </td>
                    <td className="py-3 px-4 font-mono-num text-slate-700">
                      {formatTimeInZone(d.times.dzuhur, city.timeZone)}
                    </td>
                    <td className="py-3 px-4 font-mono-num text-slate-700">
                      {formatTimeInZone(d.times.ashar, city.timeZone)}
                    </td>
                    <td className="py-3 px-4 font-mono-num font-bold text-emerald-800">
                      {formatTimeInZone(d.times.maghrib, city.timeZone)}
                    </td>
                    <td className="py-3 px-4 font-mono-num text-slate-700">
                      {formatTimeInZone(d.times.isya, city.timeZone)}
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>

      {/* Mobile Cards */}
      <div className="md:hidden space-y-3">
        {days.map((d) => {
          const isToday = d.dateKey === todayDateKey;
          return (
            <div
              key={d.ramadanDay}
              className={`rounded-2xl border p-4 space-y-3 ${
                isToday
                  ? 'bg-emerald-50/70 border-emerald-800'
                  : 'bg-white border-slate-200'
              }`}
            >
              <div className="flex items-center justify-between text-sm">
                <span className="font-display font-bold text-slate-950">
                  {d.ramadanDay} Ramadan
                </span>
                <span className="text-xs text-slate-600">{d.dateLabel}</span>
              </div>

              <div className="grid grid-cols-4 gap-2 text-center pt-2 border-t border-slate-100">
                <div>
                  <p className="text-[11px] text-slate-500">Imsak</p>
                  <p className="font-mono-num text-xs font-bold text-slate-900">
                    {formatTimeInZone(d.times.imsak, city.timeZone)}
                  </p>
                </div>
                <div>
                  <p className="text-[11px] text-slate-500">Subuh</p>
                  <p className="font-mono-num text-xs font-bold text-slate-900">
                    {formatTimeInZone(d.times.subuh, city.timeZone)}
                  </p>
                </div>
                <div>
                  <p className="text-[11px] text-emerald-800 font-semibold">Berbuka</p>
                  <p className="font-mono-num text-xs font-bold text-emerald-800">
                    {formatTimeInZone(d.times.maghrib, city.timeZone)}
                  </p>
                </div>
                <div>
                  <p className="text-[11px] text-slate-500">Isya</p>
                  <p className="font-mono-num text-xs font-bold text-slate-900">
                    {formatTimeInZone(d.times.isya, city.timeZone)}
                  </p>
                </div>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
};
