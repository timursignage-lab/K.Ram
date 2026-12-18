import React, { useEffect, useMemo, useState } from 'react';
import { BookOpen, Compass, RotateCcw, Search, Sparkles } from 'lucide-react';
import { EVENT_LOGO_URL } from '../data/cities';
import { RAMADAN_PRAYERS, TASBIH_PHRASES } from '../data/doaZakatData';
import { DAILY_QUOTES, HADIS_LIST } from '../data/hadisRamadan';
import { CityLocation } from '../types';
import {
  calculateQiblaDegrees,
  getCompassDirectionId,
} from '../utils/prayerTimes';
import { ResilientImage } from './ResilientImage';
import { SponsorLogosBar } from './SponsorLogosBar';

interface HadisViewProps {
  city: CityLocation;
  selectedDay: number;
  tasbihCount: number;
  tasbihTarget: 33 | 99;
  onSelectDay: (day: number) => void;
  onIncrementTasbih: () => void;
  onResetTasbih: () => void;
  onChangeTasbihTarget: (target: 33 | 99) => void;
  onOpenEventZakat: () => void;
}

type PanduanSubTab = 'kutipan' | 'hadis' | 'doa' | 'kiblat';

export const HadisView: React.FC<HadisViewProps> = ({
  city,
  selectedDay,
  tasbihCount,
  tasbihTarget,
  onSelectDay,
  onIncrementTasbih,
  onResetTasbih,
  onChangeTasbihTarget,
  onOpenEventZakat,
}) => {
  const [subTab, setSubTab] = useState<PanduanSubTab>('kutipan');
  const [query, setQuery] = useState('');
  const [phraseIdx, setPhraseIdx] = useState(0);

  // Qibla & Compass sensor
  const qiblaBearing = useMemo(
    () => calculateQiblaDegrees(city.latitude, city.longitude),
    [city.latitude, city.longitude]
  );
  const qiblaDirectionLabel = useMemo(
    () => getCompassDirectionId(qiblaBearing),
    [qiblaBearing]
  );
  const [deviceHeading, setDeviceHeading] = useState<number | null>(null);
  const [compassActive, setCompassActive] = useState(false);

  // Zakat Calculator state
  const [zakatPeople, setZakatPeople] = useState(1);
  const [ricePricePerPerson, setRicePricePerPerson] = useState(45000);
  const [monthlyIncome, setMonthlyIncome] = useState(5000000);

  const zakatFitrahTotal = Math.max(0, zakatPeople) * Math.max(0, ricePricePerPerson);
  const annualIncome = Math.max(0, monthlyIncome) * 12;
  const nisabTahunan = 85 * 1400000; // estimasi 85g emas
  const zakatMalAmount = annualIncome >= nisabTahunan ? Math.round(annualIncome * 0.025) : 0;

  useEffect(() => {
    if (!compassActive) return;
    const handleOrientation = (e: DeviceOrientationEvent) => {
      const webkitHeading = (e as unknown as { webkitCompassHeading?: number })
        .webkitCompassHeading;
      if (typeof webkitHeading === 'number') {
        setDeviceHeading(webkitHeading);
      } else if (typeof e.alpha === 'number') {
        setDeviceHeading((360 - e.alpha) % 360);
      }
    };
    window.addEventListener('deviceorientation', handleOrientation);
    return () => window.removeEventListener('deviceorientation', handleOrientation);
  }, [compassActive]);

  const handleEnableCompass = async () => {
    const devOrientation = DeviceOrientationEvent as unknown as {
      requestPermission?: () => Promise<'granted' | 'denied'>;
    };
    if (typeof devOrientation?.requestPermission === 'function') {
      try {
        const res = await devOrientation.requestPermission();
        if (res === 'granted') setCompassActive(true);
      } catch {
        setCompassActive(false);
      }
    } else {
      setCompassActive((prev) => !prev);
    }
  };

  const needleRotation =
    deviceHeading !== null ? qiblaBearing - deviceHeading : qiblaBearing;

  const filteredQuotes = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return DAILY_QUOTES;
    return DAILY_QUOTES.filter(
      (item) =>
        item.isi.toLowerCase().includes(q) ||
        item.sumber.toLowerCase().includes(q) ||
        String(item.day) === q
    );
  }, [query]);

  const filteredHadis = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return HADIS_LIST;
    return HADIS_LIST.filter(
      (item) =>
        item.ringkasan.toLowerCase().includes(q) ||
        item.perawi.toLowerCase().includes(q) ||
        item.riwayat.toLowerCase().includes(q) ||
        String(item.no) === q
    );
  }, [query]);

  const jenisLabel = (jenis: 'A' | 'H' | 'N') => {
    if (jenis === 'A') return 'Ayat Al-Qur’an';
    if (jenis === 'H') return 'Hadis';
    return 'Nasihat';
  };

  const currentPhrase = TASBIH_PHRASES[phraseIdx] ?? TASBIH_PHRASES[0];

  return (
    <div className="space-y-6">
      <div className="rounded-2xl bg-white border border-slate-200 p-5 sm:p-6 flex items-center justify-between gap-4">
        <div className="min-w-0">
          <p className="text-xs font-semibold text-emerald-800 inline-flex items-center gap-1.5">
            <BookOpen className="w-3.5 h-3.5" aria-hidden="true" />
            <span>Pustaka & Panduan Ibadah Ramadan</span>
          </p>
          <h1 className="font-display text-2xl sm:text-3xl font-extrabold tracking-tight text-slate-950 mt-1">
            Hadis, Doa, Tasbih & Arah Kiblat
          </h1>
          <p className="text-sm text-slate-600 mt-1">
            Kumpulan 30 kutipan & hadis sahih, bacaan doa puasa, tasbih digital, arah kiblat akurat, dan hitung zakat.
          </p>
        </div>

        <ResilientImage
          src={EVENT_LOGO_URL}
          alt="Logo Kampung Ramadhan Jayapura 2027"
          className="w-24 sm:w-28 h-auto object-contain shrink-0"
          fallbackLabel="Kampung Ramadhan"
        />
      </div>

      {/* Controls */}
      <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-3">
        <div
          className="inline-flex items-center gap-1 p-1 rounded-xl bg-slate-200/70 overflow-x-auto max-w-full"
          role="tablist"
          aria-label="Filter panduan Ramadan"
        >
          {(
            [
              { id: 'kutipan', label: 'Kutipan 30 Hari' },
              { id: 'hadis', label: '30 Hadis Sahih' },
              { id: 'doa', label: 'Doa & Tasbih' },
              { id: 'kiblat', label: 'Kiblat & Zakat' },
            ] as { id: PanduanSubTab; label: string }[]
          ).map((tab) => {
            const active = subTab === tab.id;
            return (
              <button
                key={tab.id}
                type="button"
                role="tab"
                aria-selected={active}
                onClick={() => setSubTab(tab.id)}
                className={`min-h-[40px] px-3.5 rounded-lg text-xs sm:text-sm font-semibold whitespace-nowrap shrink-0 cursor-pointer transition-colors ${
                  active
                    ? 'bg-white text-slate-950 shadow-sm'
                    : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                {tab.label}
              </button>
            );
          })}
        </div>

        {(subTab === 'kutipan' || subTab === 'hadis') && (
          <div className="relative flex-1 lg:max-w-xs">
            <Search
              className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none"
              aria-hidden="true"
            />
            <input
              type="search"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Cari hadis, perawi, atau hari..."
              aria-label="Cari hadis atau kutipan"
              className="w-full min-h-[44px] pl-10 pr-4 rounded-xl bg-white border border-slate-200 text-sm"
            />
          </div>
        )}
      </div>

      {/* SubTab 1: Kutipan 30 Hari */}
      {subTab === 'kutipan' && (
        <div className="space-y-4">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {filteredQuotes.map((q) => {
              const active = q.day === selectedDay;
              return (
                <button
                  key={q.day}
                  type="button"
                  onClick={() => onSelectDay(q.day)}
                  className={`text-left rounded-2xl border p-5 space-y-2.5 transition-all cursor-pointer ${
                    active
                      ? 'bg-emerald-50/70 border-emerald-800 shadow-sm'
                      : 'bg-white border-slate-200 hover:border-slate-300'
                  }`}
                >
                  <div className="flex items-center justify-between text-xs">
                    <span className="font-mono-num font-bold text-emerald-800">
                      Hari ke-{q.day}
                    </span>
                    <span className="text-slate-500">{jenisLabel(q.jenis)}</span>
                  </div>
                  <p className="text-base font-medium text-slate-900 leading-relaxed">
                    “{q.isi}”
                  </p>
                  <p className="text-xs text-slate-600">Sumber: {q.sumber}</p>
                </button>
              );
            })}
          </div>
          <SponsorLogosBar
            label="Sponsor Pendukung Kutipan & Hadis Harian"
            variant="light"
            compact
          />
        </div>
      )}

      {/* SubTab 2: Daftar 30 Hadis */}
      {subTab === 'hadis' && (
        <div className="space-y-4">
          <div className="rounded-2xl bg-white border border-slate-200 divide-y divide-slate-100 overflow-hidden">
            {filteredHadis.map((h) => (
              <div key={h.no} className="p-5 space-y-1.5">
                <div className="flex flex-wrap items-center gap-2 text-xs text-slate-500">
                  <span className="font-mono-num font-bold text-emerald-800">
                    Hadis #{h.no}
                  </span>
                  <span aria-hidden="true">·</span>
                  <span className="font-medium text-slate-700">Perawi: {h.perawi}</span>
                  <span aria-hidden="true">·</span>
                  <span>{h.riwayat}</span>
                </div>
                <p className="text-sm sm:text-base text-slate-900 leading-relaxed">
                  “{h.ringkasan}”
                </p>
              </div>
            ))}
          </div>
          <SponsorLogosBar
            label="Sponsor Pendukung Hadis Harian"
            variant="light"
            compact
          />
        </div>
      )}

      {/* SubTab 3: Doa Harian & Tasbih Digital */}
      {subTab === 'doa' && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          <div className="lg:col-span-7 space-y-4">
            {RAMADAN_PRAYERS.map((prayer) => (
              <article
                key={prayer.id}
                className="rounded-2xl bg-white border border-slate-200 p-5 sm:p-6 space-y-3"
              >
                <div className="flex items-center justify-between gap-2">
                  <h2 className="font-display text-base sm:text-lg font-bold text-slate-950">
                    {prayer.title}
                  </h2>
                </div>
                <p
                  dir="rtl"
                  lang="ar"
                  className="text-right text-2xl sm:text-3xl leading-loose text-emerald-950 font-medium pt-1"
                >
                  {prayer.arabic}
                </p>
                <p className="text-sm italic text-emerald-900">{prayer.latin}</p>
                <p className="text-sm text-slate-700 leading-relaxed">
                  Artinya: “{prayer.meaning}”
                </p>
                <p className="text-xs text-slate-500 pt-1 border-t border-slate-100">
                  {prayer.source}
                </p>
              </article>
            ))}
          </div>

          {/* Tasbih Digital */}
          <aside className="lg:col-span-5 rounded-2xl bg-[#065F46] text-white p-6 space-y-5 lg:sticky lg:top-20">
            <div className="flex items-center justify-between gap-2">
              <div className="flex items-center gap-2">
                <Sparkles className="w-5 h-5 text-amber-300" aria-hidden="true" />
                <h2 className="font-display text-lg font-extrabold">Tasbih Digital</h2>
              </div>
              <div className="inline-flex items-center gap-1 p-1 rounded-xl bg-emerald-800/80">
                {([33, 99] as const).map((tgt) => (
                  <button
                    key={tgt}
                    type="button"
                    onClick={() => onChangeTasbihTarget(tgt)}
                    className={`min-h-[36px] px-3 rounded-lg text-xs font-bold cursor-pointer transition-colors ${
                      tasbihTarget === tgt
                        ? 'bg-white text-emerald-950'
                        : 'text-emerald-100 hover:text-white'
                    }`}
                  >
                    {tgt}×
                  </button>
                ))}
              </div>
            </div>

            <div className="flex flex-wrap gap-1.5">
              {TASBIH_PHRASES.map((p, idx) => (
                <button
                  key={p.id}
                  type="button"
                  onClick={() => setPhraseIdx(idx)}
                  className={`min-h-[40px] px-3 rounded-xl text-xs font-semibold cursor-pointer transition-colors ${
                    phraseIdx === idx
                      ? 'bg-amber-300 text-emerald-950'
                      : 'bg-emerald-800/60 text-emerald-100 hover:bg-emerald-800'
                  }`}
                >
                  {p.label}
                </button>
              ))}
            </div>

            <div className="text-center py-4 space-y-1">
              <p className="text-base font-bold text-amber-300">{currentPhrase.label}</p>
              <p className="text-xs text-emerald-100">{currentPhrase.meaning}</p>
              <p className="font-mono-num text-6xl font-extrabold pt-3">
                {tasbihCount}
                <span className="text-2xl text-emerald-300 font-semibold">
                  /{tasbihTarget}
                </span>
              </p>
            </div>

            <div className="flex gap-2.5">
              <button
                type="button"
                onClick={onIncrementTasbih}
                className="flex-1 min-h-[56px] rounded-2xl bg-white text-emerald-950 text-base font-extrabold hover:bg-emerald-50 active:scale-[0.98] transition-all cursor-pointer"
              >
                Ketuk Hitung (+1)
              </button>
              <button
                type="button"
                onClick={onResetTasbih}
                aria-label="Reset hitungan tasbih"
                className="min-h-[56px] min-w-[56px] flex items-center justify-center rounded-2xl border border-emerald-400/50 bg-emerald-800/60 text-white hover:bg-emerald-800 cursor-pointer"
              >
                <RotateCcw className="w-5 h-5" aria-hidden="true" />
              </button>
            </div>
          </aside>
        </div>
      )}

      {/* SubTab 4: Arah Kiblat & Kalkulator Zakat */}
      {subTab === 'kiblat' && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          {/* Qibla Compass */}
          <section className="lg:col-span-6 rounded-2xl bg-white border border-slate-200 p-6 space-y-5">
            <div className="flex items-start justify-between gap-3">
              <div>
                <h2 className="font-display text-lg font-extrabold text-slate-950 inline-flex items-center gap-2">
                  <Compass className="w-5 h-5 text-emerald-800" aria-hidden="true" />
                  <span>Arah Kiblat · {city.name}</span>
                </h2>
                <p className="text-xs text-slate-500 mt-1">
                  Dihitung akurat dari koordinat ({city.latitude}, {city.longitude})
                </p>
              </div>
              <button
                type="button"
                onClick={() => void handleEnableCompass()}
                className={`min-h-[40px] px-3 rounded-xl text-xs font-semibold cursor-pointer whitespace-nowrap ${
                  compassActive
                    ? 'bg-[#065F46] text-white'
                    : 'border border-slate-200 bg-slate-50 text-slate-800 hover:bg-slate-100'
                }`}
              >
                {compassActive ? 'Sensor Kompas Aktif' : 'Aktifkan Sensor HP'}
              </button>
            </div>

            <div className="flex flex-col items-center py-4 gap-4">
              <div className="relative w-52 h-52 rounded-full border-4 border-slate-200 bg-slate-50 flex items-center justify-center">
                <span className="absolute top-2 text-xs font-bold text-slate-500">U</span>
                <span className="absolute right-3 text-xs font-bold text-slate-400">T</span>
                <span className="absolute bottom-2 text-xs font-bold text-slate-400">S</span>
                <span className="absolute left-3 text-xs font-bold text-slate-400">B</span>

                <div
                  style={{ transform: `rotate(${needleRotation}deg)` }}
                  className="w-40 h-40 flex items-center justify-center transition-transform duration-200"
                >
                  <svg viewBox="0 0 100 100" className="w-full h-full" aria-hidden="true">
                    <polygon points="50,8 60,52 50,45 40,52" fill="#065F46" />
                    <polygon points="50,92 58,52 50,58 42,52" fill="#CBD5E1" />
                    <circle cx="50" cy="50" r="6" fill="#065F46" />
                  </svg>
                </div>
              </div>

              <div className="text-center space-y-1">
                <p className="font-mono-num text-2xl font-extrabold text-[#065F46]">
                  {qiblaBearing.toFixed(1)}° ({qiblaDirectionLabel})
                </p>
                <p className="text-xs text-slate-600 max-w-sm">
                  {deviceHeading !== null
                    ? 'Putar HP hingga jarum hijau mengarah lurus ke atas untuk menghadap Ka’bah.'
                    : 'Arahkan bagian atas HP ke Utara sejati, lalu hadap sesuai sudut jarum hijau ke arah Ka’bah.'}
                </p>
              </div>
            </div>
          </section>

          {/* Zakat Fitrah & Mal Calculator */}
          <section className="lg:col-span-6 rounded-2xl bg-white border border-slate-200 p-6 space-y-5">
            <div>
              <h2 className="font-display text-lg font-extrabold text-slate-950">
                Kalkulator Zakat Fitrah & Penghasilan
              </h2>
              <p className="text-xs text-slate-500 mt-1">
                Hitung estimasi zakat Anda lalu salurkan langsung melalui Posko Zakat Kampung Ramadhan.
              </p>
            </div>

            {/* Fitrah */}
            <div className="rounded-xl bg-slate-50 border border-slate-200 p-4 space-y-3">
              <p className="text-xs font-bold text-emerald-800">Zakat Fitrah (2,5 kg / 3,5 liter beras)</p>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <label className="block space-y-1 text-xs font-semibold text-slate-700">
                  <span>Jumlah Jiwa</span>
                  <input
                    type="number"
                    min={1}
                    max={50}
                    value={zakatPeople}
                    onChange={(e) => setZakatPeople(Number(e.target.value) || 1)}
                    className="w-full min-h-[44px] px-3 rounded-xl bg-white border border-slate-200 text-sm font-mono-num"
                  />
                </label>
                <label className="block space-y-1 text-xs font-semibold text-slate-700">
                  <span>Nominal Beras / Jiwa (Rp)</span>
                  <input
                    type="number"
                    min={10000}
                    step={5000}
                    value={ricePricePerPerson}
                    onChange={(e) => setRicePricePerPerson(Number(e.target.value) || 0)}
                    className="w-full min-h-[44px] px-3 rounded-xl bg-white border border-slate-200 text-sm font-mono-num"
                  />
                </label>
              </div>
              <div className="flex items-center justify-between pt-2 border-t border-slate-200 text-sm">
                <span className="font-medium text-slate-700">Total Zakat Fitrah</span>
                <span className="font-mono-num font-extrabold text-[#065F46] text-lg">
                  Rp {zakatFitrahTotal.toLocaleString('id-ID')}
                </span>
              </div>
            </div>

            {/* Zakat Penghasilan */}
            <div className="rounded-xl bg-slate-50 border border-slate-200 p-4 space-y-3">
              <p className="text-xs font-bold text-emerald-800">Simulasi Zakat Penghasilan (2,5%)</p>
              <label className="block space-y-1 text-xs font-semibold text-slate-700">
                <span>Penghasilan Bersih per Bulan (Rp)</span>
                <input
                  type="number"
                  min={0}
                  step={500000}
                  value={monthlyIncome}
                  onChange={(e) => setMonthlyIncome(Number(e.target.value) || 0)}
                  className="w-full min-h-[44px] px-3 rounded-xl bg-white border border-slate-200 text-sm font-mono-num"
                />
              </label>
              <div className="flex items-center justify-between pt-2 border-t border-slate-200 text-sm">
                <span className="font-medium text-slate-700">
                  {zakatMalAmount > 0 ? 'Estimasi Zakat Tahunan (2,5%)' : 'Belum mencapai nisab tahunan'}
                </span>
                <span className="font-mono-num font-extrabold text-slate-950 text-base">
                  Rp {zakatMalAmount.toLocaleString('id-ID')}
                </span>
              </div>
            </div>

            <button
              type="button"
              onClick={onOpenEventZakat}
              className="w-full min-h-[48px] rounded-xl bg-[#065F46] text-white text-sm font-semibold hover:bg-emerald-900 cursor-pointer"
            >
              Lihat Lokasi Posko Zakat & Booth Event
            </button>
          </section>
        </div>
      )}
    </div>
  );
};
