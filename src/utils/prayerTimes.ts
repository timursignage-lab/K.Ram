import { CalculationMethod, Coordinates, PrayerTimes, Qibla } from 'adhan';
import { CityLocation, DayPrayerTimes } from '../types';

export function getCityDateParts(date: Date, timeZone: string): {
  year: number;
  month: number;
  day: number;
  dateKey: string;
} {
  const parts = new Intl.DateTimeFormat('en-CA', {
    timeZone,
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
  }).formatToParts(date);

  const year = Number(parts.find((p) => p.type === 'year')?.value ?? '2026');
  const month = Number(parts.find((p) => p.type === 'month')?.value ?? '1');
  const day = Number(parts.find((p) => p.type === 'day')?.value ?? '1');

  const pad = (n: number) => String(n).padStart(2, '0');
  return {
    year,
    month,
    day,
    dateKey: `${year}-${pad(month)}-${pad(day)}`,
  };
}

export function formatTimeInZone(date: Date, timeZone: string): string {
  const formatted = new Intl.DateTimeFormat('id-ID', {
    timeZone,
    hour: '2-digit',
    minute: '2-digit',
    hour12: false,
  }).format(date);
  return formatted.replace('.', ':');
}

export function formatClockWithSeconds(date: Date, timeZone: string): string {
  const formatted = new Intl.DateTimeFormat('id-ID', {
    timeZone,
    hour: '2-digit',
    minute: '2-digit',
    second: '2-digit',
    hour12: false,
  }).format(date);
  return formatted.replaceAll('.', ':');
}

export function formatIndonesianDate(date: Date, timeZone: string): string {
  return new Intl.DateTimeFormat('id-ID', {
    timeZone,
    weekday: 'long',
    day: 'numeric',
    month: 'long',
    year: 'numeric',
  }).format(date);
}

export function formatShortDateFromKey(dateKey: string): string {
  const [y, m, d] = dateKey.split('-').map(Number);
  const dt = new Date(Date.UTC(y, m - 1, d, 12, 0, 0));
  return new Intl.DateTimeFormat('id-ID', {
    timeZone: 'UTC',
    weekday: 'short',
    day: 'numeric',
    month: 'short',
  }).format(dt);
}

export function addDaysToDateKey(dateKey: string, deltaDays: number): string {
  const [y, m, d] = dateKey.split('-').map(Number);
  const dt = new Date(Date.UTC(y, m - 1, d + deltaDays, 12, 0, 0));
  const year = dt.getUTCFullYear();
  const month = String(dt.getUTCMonth() + 1).padStart(2, '0');
  const day = String(dt.getUTCDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
}

export function diffDaysBetweenKeys(fromKey: string, toKey: string): number {
  const [y1, m1, d1] = fromKey.split('-').map(Number);
  const [y2, m2, d2] = toKey.split('-').map(Number);
  const t1 = Date.UTC(y1, m1 - 1, d1);
  const t2 = Date.UTC(y2, m2 - 1, d2);
  return Math.round((t2 - t1) / (1000 * 60 * 60 * 24));
}

export function calculatePrayerTimesForDateKey(
  dateKey: string,
  city: CityLocation,
  sahurOffsetMinutes: number,
  imsakOffsetMinutes: number
): DayPrayerTimes {
  const [year, month, day] = dateKey.split('-').map(Number);
  // adhan expects local/calendar year, month (1-based), day on Date object
  const calcDate = new Date(year, month - 1, day);
  const coordinates = new Coordinates(city.latitude, city.longitude);
  // Kemenag RI uses Fajr 20°, Isha 18° (Singapore method) with 2-minute ihtiyat safety margin
  const params = CalculationMethod.Singapore();
  params.adjustments.fajr = 2;
  params.adjustments.sunrise = -2;
  params.adjustments.dhuhr = 2;
  params.adjustments.asr = 2;
  params.adjustments.maghrib = 2;
  params.adjustments.isha = 2;
  const pt = new PrayerTimes(coordinates, calcDate, params);

  const imsak = new Date(pt.fajr.getTime() - imsakOffsetMinutes * 60 * 1000);
  const sahurAlarm = new Date(imsak.getTime() - sahurOffsetMinutes * 60 * 1000);

  return {
    dateKey,
    sahurAlarm,
    imsak,
    subuh: pt.fajr,
    terbit: pt.sunrise,
    dzuhur: pt.dhuhr,
    ashar: pt.asr,
    maghrib: pt.maghrib,
    isya: pt.isha,
  };
}

export function calculateQiblaDegrees(latitude: number, longitude: number): number {
  return Qibla(new Coordinates(latitude, longitude));
}

export function getCompassDirectionId(degrees: number): string {
  const norm = ((degrees % 360) + 360) % 360;
  const dirs = [
    'Utara',
    'Timur Laut',
    'Timur',
    'Tenggara',
    'Selatan',
    'Barat Daya',
    'Barat',
    'Barat Laut',
  ];
  return dirs[Math.round(norm / 45) % 8];
}

function toIcsUtcString(date: Date): string {
  return date.toISOString().replace(/[-:]/g, '').replace(/\.\d{3}Z$/, 'Z');
}

export function downloadRamadanIcsCalendar(params: {
  city: CityLocation;
  ramadanStartDate: string;
  sahurOffsetMinutes: number;
  imsakOffsetMinutes: number;
}): void {
  const lines: string[] = [
    'BEGIN:VCALENDAR',
    'VERSION:2.0',
    'PRODID:-//Pengingat Ramadan//Kampung Ramadhan Jayapura 2027//ID',
    'CALSCALE:GREGORIAN',
  ];

  for (let i = 0; i < 30; i++) {
    const dateKey = addDaysToDateKey(params.ramadanStartDate, i);
    const pt = calculatePrayerTimesForDateKey(
      dateKey,
      params.city,
      params.sahurOffsetMinutes,
      params.imsakOffsetMinutes
    );
    const dayNum = i + 1;

    // Sahur Alarm Event
    const sahurEnd = new Date(pt.sahurAlarm.getTime() + 15 * 60 * 1000);
    lines.push(
      'BEGIN:VEVENT',
      `UID:sahur-${dateKey}-${params.city.id}@pengingat-ramadan`,
      `DTSTAMP:${toIcsUtcString(new Date())}`,
      `DTSTART:${toIcsUtcString(pt.sahurAlarm)}`,
      `DTEND:${toIcsUtcString(sahurEnd)}`,
      `SUMMARY:Alarm Sahur (${dayNum} Ramadan · ${params.city.name})`,
      `DESCRIPTION:Imsak pukul ${formatTimeInZone(pt.imsak, params.city.timeZone)} ${params.city.tzLabel}`,
      'END:VEVENT'
    );

    // Maghrib / Berbuka Event
    const maghribEnd = new Date(pt.maghrib.getTime() + 15 * 60 * 1000);
    lines.push(
      'BEGIN:VEVENT',
      `UID:berbuka-${dateKey}-${params.city.id}@pengingat-ramadan`,
      `DTSTAMP:${toIcsUtcString(new Date())}`,
      `DTSTART:${toIcsUtcString(pt.maghrib)}`,
      `DTEND:${toIcsUtcString(maghribEnd)}`,
      `SUMMARY:Waktu Berbuka Puasa (${dayNum} Ramadan · ${params.city.name})`,
      `DESCRIPTION:Selamat berbuka puasa! Kunjungi Kampung Ramadhan Jayapura.`,
      'END:VEVENT'
    );
  }

  lines.push('END:VCALENDAR');
  const blob = new Blob([lines.join('\r\n')], { type: 'text/calendar;charset=utf-8' });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = `imsakiyah-ramadan-${params.city.id}.ics`;
  link.click();
  window.setTimeout(() => URL.revokeObjectURL(url), 1000);
}

export function formatDurationHMS(diffMs: number): string {
  const totalSec = Math.max(0, Math.floor(diffMs / 1000));
  const h = Math.floor(totalSec / 3600);
  const m = Math.floor((totalSec % 3600) / 60);
  const s = totalSec % 60;
  const pad = (n: number) => String(n).padStart(2, '0');
  return `${pad(h)}:${pad(m)}:${pad(s)}`;
}

export interface HeroPhaseInfo {
  kicker: string;
  headline: string;
  targetLabel: string;
  targetTimeStr: string;
  countdownStr: string;
}

export function getHeroPhaseInfo(
  now: Date,
  todayTimes: DayPrayerTimes,
  tomorrowTimes: DayPrayerTimes,
  city: CityLocation
): HeroPhaseInfo {
  const nowMs = now.getTime();
  const sahurMs = todayTimes.sahurAlarm.getTime();
  const imsakMs = todayTimes.imsak.getTime();
  const subuhMs = todayTimes.subuh.getTime();
  const maghribMs = todayTimes.maghrib.getTime();

  if (nowMs < sahurMs) {
    return {
      kicker: 'Malam Menjelang Sahur',
      headline: 'Persiapkan Sahur Anda',
      targetLabel: 'Menuju Alarm Sahur hari ini',
      targetTimeStr: `${formatTimeInZone(todayTimes.sahurAlarm, city.timeZone)} ${city.tzLabel}`,
      countdownStr: formatDurationHMS(sahurMs - nowMs),
    };
  }

  if (nowMs < imsakMs) {
    return {
      kicker: 'Waktunya Sahur',
      headline: 'Selamat Menunaikan Sahur',
      targetLabel: 'Menuju waktu Imsak',
      targetTimeStr: `${formatTimeInZone(todayTimes.imsak, city.timeZone)} ${city.tzLabel}`,
      countdownStr: formatDurationHMS(imsakMs - nowMs),
    };
  }

  if (nowMs < subuhMs) {
    return {
      kicker: 'Waktu Imsak Telah Tiba',
      headline: 'Bersiap Menunaikan Subuh',
      targetLabel: 'Menuju waktu Subuh',
      targetTimeStr: `${formatTimeInZone(todayTimes.subuh, city.timeZone)} ${city.tzLabel}`,
      countdownStr: formatDurationHMS(subuhMs - nowMs),
    };
  }

  if (nowMs < maghribMs) {
    return {
      kicker: 'Selamat Menjalankan Puasa',
      headline: 'Menanti Waktu Berbuka',
      targetLabel: 'Menuju Maghrib / Berbuka',
      targetTimeStr: `${formatTimeInZone(todayTimes.maghrib, city.timeZone)} ${city.tzLabel}`,
      countdownStr: formatDurationHMS(maghribMs - nowMs),
    };
  }

  return {
    kicker: 'Waktu Berbuka Telah Tiba',
    headline: 'Selamat Berbuka Puasa',
    targetLabel: 'Menuju Alarm Sahur besok',
    targetTimeStr: `${formatTimeInZone(tomorrowTimes.sahurAlarm, city.timeZone)} ${city.tzLabel}`,
    countdownStr: formatDurationHMS(tomorrowTimes.sahurAlarm.getTime() - nowMs),
  };
}
