import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { INDONESIAN_CITIES } from '../data/cities';
import {
  ActiveAlarmEvent,
  AlarmKey,
  CityLocation,
  ClaimedVoucherRecord,
  IbadahKey,
  RamadanSettings,
  TimeZoneAbbr,
} from '../types';
import { playAlarmChime, stopAlarmSound } from '../utils/alarmAudio';
import {
  addDaysToDateKey,
  calculatePrayerTimesForDateKey,
  diffDaysBetweenKeys,
  formatTimeInZone,
  getCityDateParts,
} from '../utils/prayerTimes';

const SETTINGS_STORAGE_KEY = 'pengingat_ramadan_settings_v1';
const VOUCHERS_STORAGE_KEY = 'pengingat_ramadan_vouchers_v1';
const BOOKMARKS_STORAGE_KEY = 'pengingat_ramadan_event_bookmarks_v1';
const IBADAH_STORAGE_KEY = 'pengingat_ramadan_ibadah_v1';
const TASBIH_STORAGE_KEY = 'pengingat_ramadan_tasbih_v1';
const QUIZ_STORAGE_KEY = 'pengingat_ramadan_quiz_v1';

export const DEFAULT_RAMADAN_SETTINGS: RamadanSettings = {
  cityId: 'jayapura',
  customLocation: null,
  ramadanStartDate: '2027-02-08',
  sahurOffsetMinutes: 60,
  imsakOffsetMinutes: 10,
  alarms: {
    sahur: true,
    imsak: true,
    subuh: true,
    dzuhur: true,
    ashar: true,
    maghrib: true,
    isya: true,
  },
  browserNotificationsEnabled: false,
  eventVenue: 'Area Kampung Ramadhan Jayapura 2027',
  organizerWhatsapp: '6281148002027',
  eventHeadlinePromo:
    'Ngabuburit & Bazar 40+ UMKM Jayapura · Klaim kupon takjil Rp 5.000 sebelum Maghrib',
};

function loadJson<T>(key: string, fallback: T): T {
  try {
    const raw = localStorage.getItem(key);
    if (!raw) return fallback;
    return JSON.parse(raw) as T;
  } catch {
    return fallback;
  }
}

function loadSettings(): RamadanSettings {
  const parsed = loadJson<Partial<RamadanSettings>>(SETTINGS_STORAGE_KEY, {});
  return {
    ...DEFAULT_RAMADAN_SETTINGS,
    ...parsed,
    alarms: {
      ...DEFAULT_RAMADAN_SETTINGS.alarms,
      ...(parsed.alarms ?? {}),
    },
  };
}

function inferIndonesianTz(lng: number): { timeZone: string; tzLabel: TimeZoneAbbr } {
  if (lng >= 126) return { timeZone: 'Asia/Jayapura', tzLabel: 'WIT' };
  if (lng >= 114.5) return { timeZone: 'Asia/Makassar', tzLabel: 'WITA' };
  return { timeZone: 'Asia/Jakarta', tzLabel: 'WIB' };
}

export function useRamadanStore() {
  const [settings, setSettings] = useState<RamadanSettings>(loadSettings);
  const [claimedVouchers, setClaimedVouchers] = useState<ClaimedVoucherRecord[]>(() =>
    loadJson<ClaimedVoucherRecord[]>(VOUCHERS_STORAGE_KEY, [])
  );
  const [bookmarkedStages, setBookmarkedStages] = useState<string[]>(() =>
    loadJson<string[]>(BOOKMARKS_STORAGE_KEY, [])
  );
  const [ibadahByDate, setIbadahByDate] = useState<Record<string, Record<IbadahKey, boolean>>>(
    () => loadJson<Record<string, Record<IbadahKey, boolean>>>(IBADAH_STORAGE_KEY, {})
  );
  const [tasbihState, setTasbihState] = useState<{ count: number; target: 33 | 99 }>(() =>
    loadJson<{ count: number; target: 33 | 99 }>(TASBIH_STORAGE_KEY, { count: 0, target: 33 })
  );
  const [quizAnswers, setQuizAnswers] = useState<Record<number, number>>(() =>
    loadJson<Record<number, number>>(QUIZ_STORAGE_KEY, {})
  );

  const [now, setNow] = useState<Date>(() => new Date());
  const [isPlayingTestAlarm, setIsPlayingTestAlarm] = useState(false);
  const [activeAlarmBanner, setActiveAlarmBanner] = useState<string | null>(null);
  const [activeAlarmEvent, setActiveAlarmEvent] = useState<ActiveAlarmEvent | null>(null);
  const [selectedHadisDay, setSelectedHadisDay] = useState<number>(1);
  const firedKeysRef = useRef<Set<string>>(new Set());

  useEffect(() => {
    const timer = window.setInterval(() => {
      setNow(new Date());
    }, 1000);
    return () => window.clearInterval(timer);
  }, []);

  useEffect(() => {
    try {
      localStorage.setItem(SETTINGS_STORAGE_KEY, JSON.stringify(settings));
    } catch {
      // Ignore
    }
  }, [settings]);

  useEffect(() => {
    try {
      localStorage.setItem(VOUCHERS_STORAGE_KEY, JSON.stringify(claimedVouchers));
    } catch {
      // Ignore
    }
  }, [claimedVouchers]);

  useEffect(() => {
    try {
      localStorage.setItem(BOOKMARKS_STORAGE_KEY, JSON.stringify(bookmarkedStages));
    } catch {
      // Ignore
    }
  }, [bookmarkedStages]);

  useEffect(() => {
    try {
      localStorage.setItem(IBADAH_STORAGE_KEY, JSON.stringify(ibadahByDate));
    } catch {
      // Ignore
    }
  }, [ibadahByDate]);

  useEffect(() => {
    try {
      localStorage.setItem(TASBIH_STORAGE_KEY, JSON.stringify(tasbihState));
    } catch {
      // Ignore
    }
  }, [tasbihState]);

  useEffect(() => {
    try {
      localStorage.setItem(QUIZ_STORAGE_KEY, JSON.stringify(quizAnswers));
    } catch {
      // Ignore
    }
  }, [quizAnswers]);

  const city: CityLocation = useMemo(() => {
    if (settings.customLocation) return settings.customLocation;
    return INDONESIAN_CITIES.find((c) => c.id === settings.cityId) ?? INDONESIAN_CITIES[0];
  }, [settings.cityId, settings.customLocation]);

  const cityDateParts = useMemo(
    () => getCityDateParts(now, city.timeZone),
    [now, city.timeZone]
  );

  const todayTimes = useMemo(
    () =>
      calculatePrayerTimesForDateKey(
        cityDateParts.dateKey,
        city,
        settings.sahurOffsetMinutes,
        settings.imsakOffsetMinutes
      ),
    [cityDateParts.dateKey, city, settings.sahurOffsetMinutes, settings.imsakOffsetMinutes]
  );

  const tomorrowKey = useMemo(
    () => addDaysToDateKey(cityDateParts.dateKey, 1),
    [cityDateParts.dateKey]
  );

  const tomorrowTimes = useMemo(
    () =>
      calculatePrayerTimesForDateKey(
        tomorrowKey,
        city,
        settings.sahurOffsetMinutes,
        settings.imsakOffsetMinutes
      ),
    [tomorrowKey, city, settings.sahurOffsetMinutes, settings.imsakOffsetMinutes]
  );

  const ramadanProgress = useMemo(() => {
    const diff = diffDaysBetweenKeys(cityDateParts.dateKey, settings.ramadanStartDate);
    if (diff > 0) {
      return {
        mode: 'countdown' as const,
        daysRemaining: diff,
        ramadanDay: 1,
        label: `${diff} hari menuju 1 Ramadan`,
      };
    }
    const dayIndex = Math.abs(diff) + 1;
    if (dayIndex <= 30) {
      return {
        mode: 'active' as const,
        daysRemaining: 0,
        ramadanDay: dayIndex,
        label: `Hari ke-${dayIndex} Ramadan`,
      };
    }
    return {
      mode: 'ended' as const,
      daysRemaining: 0,
      ramadanDay: 30,
      label: 'Ramadan telah usai · Syawal Mubarak',
    };
  }, [cityDateParts.dateKey, settings.ramadanStartDate]);

  useEffect(() => {
    if (ramadanProgress.mode === 'active') {
      setSelectedHadisDay(ramadanProgress.ramadanDay);
    }
  }, [ramadanProgress.mode, ramadanProgress.ramadanDay]);

  useEffect(() => {
    const currentHHMM = formatTimeInZone(now, city.timeZone);
    const alarmSlots: { key: AlarmKey; label: string; time: Date }[] = [
      { key: 'sahur', label: 'Alarm Sahur', time: todayTimes.sahurAlarm },
      { key: 'imsak', label: 'Waktu Imsak', time: todayTimes.imsak },
      { key: 'subuh', label: 'Waktu Subuh', time: todayTimes.subuh },
      { key: 'dzuhur', label: 'Waktu Dzuhur', time: todayTimes.dzuhur },
      { key: 'ashar', label: 'Waktu Ashar', time: todayTimes.ashar },
      { key: 'maghrib', label: 'Waktu Maghrib / Berbuka', time: todayTimes.maghrib },
      { key: 'isya', label: 'Waktu Isya', time: todayTimes.isya },
    ];

    for (const slot of alarmSlots) {
      if (!settings.alarms[slot.key]) continue;
      const slotHHMM = formatTimeInZone(slot.time, city.timeZone);
      const fireId = `${cityDateParts.dateKey}:${slot.key}:${slotHHMM}`;
      if (currentHHMM === slotHHMM && !firedKeysRef.current.has(fireId)) {
        if (now.getSeconds() <= 5) {
          firedKeysRef.current.add(fireId);
          setActiveAlarmBanner(`${slot.label} (${slotHHMM} ${city.tzLabel})`);
          setActiveAlarmEvent({
            key: slot.key,
            label: slot.label,
            timeStr: `${slotHHMM} ${city.tzLabel}`,
          });
          playAlarmChime();

          if (
            settings.browserNotificationsEnabled &&
            typeof Notification !== 'undefined' &&
            Notification.permission === 'granted'
          ) {
            new Notification('Kampung Ramadhan 2027 Japrax', {
              body: `${slot.label} · ${slotHHMM} ${city.tzLabel} (${city.name})`,
              icon: '/pwa-192x192.png',
            });
          }
        }
      }
    }
  }, [
    now,
    city,
    cityDateParts.dateKey,
    todayTimes,
    settings.alarms,
    settings.browserNotificationsEnabled,
  ]);

  const toggleAlarm = useCallback((key: AlarmKey) => {
    setSettings((prev) => ({
      ...prev,
      alarms: {
        ...prev.alarms,
        [key]: !prev.alarms[key],
      },
    }));
  }, []);

  const toggleTestAlarm = useCallback(() => {
    if (isPlayingTestAlarm) {
      stopAlarmSound();
      setIsPlayingTestAlarm(false);
      setActiveAlarmEvent(null);
    } else {
      const sahurTimeStr = `${formatTimeInZone(todayTimes.sahurAlarm, city.timeZone)} ${city.tzLabel}`;
      setIsPlayingTestAlarm(true);
      setActiveAlarmEvent({
        key: 'sahur',
        label: 'Alarm Sahur',
        timeStr: sahurTimeStr,
        isDemo: true,
      });
      playAlarmChime(() => setIsPlayingTestAlarm(false));
    }
  }, [isPlayingTestAlarm, todayTimes.sahurAlarm, city.timeZone, city.tzLabel]);

  const triggerBerbukaPreview = useCallback(() => {
    const maghribTimeStr = `${formatTimeInZone(todayTimes.maghrib, city.timeZone)} ${city.tzLabel}`;
    setIsPlayingTestAlarm(true);
    setActiveAlarmEvent({
      key: 'maghrib',
      label: 'Waktu Maghrib / Berbuka',
      timeStr: maghribTimeStr,
      isDemo: true,
    });
    playAlarmChime(() => setIsPlayingTestAlarm(false));
  }, [todayTimes.maghrib, city.timeZone, city.tzLabel]);

  const dismissAlarmEvent = useCallback(() => {
    stopAlarmSound();
    setIsPlayingTestAlarm(false);
    setActiveAlarmEvent(null);
    setActiveAlarmBanner(null);
  }, []);

  const updateSettings = useCallback((patch: Partial<RamadanSettings>) => {
    setSettings((prev) => ({ ...prev, ...patch }));
  }, []);

  const resetSettings = useCallback(() => {
    setSettings(DEFAULT_RAMADAN_SETTINGS);
  }, []);

  const requestNotificationPermission = useCallback(async () => {
    if (typeof Notification === 'undefined') return false;
    const result = await Notification.requestPermission();
    const granted = result === 'granted';
    setSettings((prev) => ({ ...prev, browserNotificationsEnabled: granted }));
    return granted;
  }, []);

  const detectGpsLocation = useCallback((): Promise<{ ok: boolean; message: string }> => {
    return new Promise((resolve) => {
      if (!navigator.geolocation) {
        resolve({ ok: false, message: 'Perangkat tidak mendukung GPS browser.' });
        return;
      }
      navigator.geolocation.getCurrentPosition(
        (pos) => {
          const lat = Number(pos.coords.latitude.toFixed(4));
          const lng = Number(pos.coords.longitude.toFixed(4));
          const tz = inferIndonesianTz(lng);
          const customLoc: CityLocation = {
            id: 'gps-custom',
            name: `Lokasi GPS (${lat}, ${lng})`,
            province: 'Deteksi Otomatis',
            latitude: lat,
            longitude: lng,
            timeZone: tz.timeZone,
            tzLabel: tz.tzLabel,
          };
          setSettings((prev) => ({ ...prev, customLocation: customLoc }));
          resolve({
            ok: true,
            message: `Lokasi diperbarui ke koordinat ${lat}, ${lng} (${tz.tzLabel}).`,
          });
        },
        () => {
          resolve({
            ok: false,
            message: 'Izin lokasi ditolak. Anda tetap bisa memilih kota secara manual.',
          });
        },
        { enableHighAccuracy: false, timeout: 8000 }
      );
    });
  }, []);

  const claimVoucher = useCallback((voucherId: string) => {
    setClaimedVouchers((prev) => {
      if (prev.some((v) => v.voucherId === voucherId)) return prev;
      const code = `KR-${Math.floor(1000 + Math.random() * 9000)}`;
      return [...prev, { voucherId, code, claimedAt: Date.now() }];
    });
  }, []);

  const toggleBookmarkStage = useCallback((stageId: string) => {
    setBookmarkedStages((prev) =>
      prev.includes(stageId) ? prev.filter((id) => id !== stageId) : [...prev, stageId]
    );
  }, []);

  const todayIbadah = useMemo(
    () =>
      ibadahByDate[cityDateParts.dateKey] ?? {
        sahur: false,
        subuh: false,
        dzuhur: false,
        ashar: false,
        tilawah: false,
        sedekah: false,
        maghrib: false,
        tarawih: false,
      },
    [ibadahByDate, cityDateParts.dateKey]
  );

  const toggleIbadah = useCallback(
    (key: IbadahKey) => {
      const dateKey = cityDateParts.dateKey;
      setIbadahByDate((prev) => {
        const curr = prev[dateKey] ?? {
          sahur: false,
          subuh: false,
          dzuhur: false,
          ashar: false,
          tilawah: false,
          sedekah: false,
          maghrib: false,
          tarawih: false,
        };
        return {
          ...prev,
          [dateKey]: {
            ...curr,
            [key]: !curr[key],
          },
        };
      });
    },
    [cityDateParts.dateKey]
  );

  const incrementTasbih = useCallback(() => {
    setTasbihState((prev) => ({
      ...prev,
      count: prev.count >= prev.target ? 1 : prev.count + 1,
    }));
  }, []);

  const resetTasbih = useCallback(() => {
    setTasbihState((prev) => ({ ...prev, count: 0 }));
  }, []);

  const setTasbihTarget = useCallback((target: 33 | 99) => {
    setTasbihState({ count: 0, target });
  }, []);

  const submitQuizAnswer = useCallback((day: number, optionIndex: number) => {
    setQuizAnswers((prev) => ({ ...prev, [day]: optionIndex }));
  }, []);

  return {
    settings,
    city,
    now,
    cityDateParts,
    todayTimes,
    tomorrowTimes,
    ramadanProgress,
    selectedHadisDay,
    setSelectedHadisDay,
    isPlayingTestAlarm,
    activeAlarmBanner,
    activeAlarmEvent,
    dismissAlarmBanner: () => setActiveAlarmBanner(null),
    dismissAlarmEvent,
    toggleAlarm,
    toggleTestAlarm,
    triggerBerbukaPreview,
    updateSettings,
    resetSettings,
    requestNotificationPermission,
    detectGpsLocation,
    claimedVouchers,
    claimVoucher,
    bookmarkedStages,
    toggleBookmarkStage,
    todayIbadah,
    toggleIbadah,
    tasbihState,
    incrementTasbih,
    resetTasbih,
    setTasbihTarget,
    quizAnswers,
    submitQuizAnswer,
  };
}
