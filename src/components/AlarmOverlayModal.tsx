import React from 'react';
import { BellRing, MoonStar, Sunset, VolumeX, X } from 'lucide-react';
import { EVENT_LOGO_URL, HERO_BG_IMAGE_URL } from '../data/cities';
import { ActiveAlarmEvent, CityLocation } from '../types';
import { ResilientImage } from './ResilientImage';
import { SponsorLogosBar } from './SponsorLogosBar';

interface AlarmOverlayModalProps {
  alarm: ActiveAlarmEvent;
  city: CityLocation;
  onDismiss: () => void;
}

export const AlarmOverlayModal: React.FC<AlarmOverlayModalProps> = ({
  alarm,
  city,
  onDismiss,
}) => {
  const isSahur = alarm.key === 'sahur';
  const isBerbuka = alarm.key === 'maghrib';

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="alarm-modal-title"
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/65 p-4 backdrop-blur-sm"
    >
      <div className="relative w-full max-w-lg overflow-hidden rounded-3xl bg-[#042F24] text-white shadow-2xl border border-white/15">
        <img
          src={HERO_BG_IMAGE_URL}
          alt=""
          aria-hidden="true"
          className="absolute inset-0 w-full h-full object-cover object-[50%_38%] opacity-60 pointer-events-none select-none"
        />
        <div
          aria-hidden="true"
          className="absolute inset-0 bg-gradient-to-b from-[#022C22]/90 via-[#064E3B]/80 to-[#022C22]/95 pointer-events-none"
        />

        <div className="relative z-10 p-6 sm:p-7 space-y-5">
          {/* Top Bar */}
          <div className="flex items-start justify-between gap-3">
            <div className="flex items-center gap-2.5">
              <div className="w-10 h-10 rounded-xl bg-amber-400/20 border border-amber-300/30 flex items-center justify-center text-amber-300 shrink-0">
                {isBerbuka ? (
                  <Sunset className="w-5 h-5" aria-hidden="true" />
                ) : isSahur ? (
                  <MoonStar className="w-5 h-5" aria-hidden="true" />
                ) : (
                  <BellRing className="w-5 h-5" aria-hidden="true" />
                )}
              </div>
              <div>
                <p className="text-xs font-semibold text-amber-300">
                  {isBerbuka
                    ? 'Waktu Maghrib Telah Tiba'
                    : isSahur
                      ? 'Alarm Sahur Berbunyi'
                      : `Pengingat ${alarm.label}`}
                </p>
                <p className="font-mono-num text-sm font-bold text-white">
                  {alarm.timeStr} · {city.name}
                </p>
              </div>
            </div>

            <div className="flex items-center gap-2">
              <ResilientImage
                src={EVENT_LOGO_URL}
                alt="Logo Kampung Ramadhan Jayapura 2027"
                className="w-16 h-auto object-contain"
                fallbackLabel="Kampung Ramadhan"
              />
              <button
                type="button"
                onClick={onDismiss}
                aria-label="Tutup pengingat"
                className="min-h-[44px] min-w-[44px] flex items-center justify-center rounded-xl bg-black/30 text-white hover:bg-black/50 cursor-pointer"
              >
                <X className="w-5 h-5" aria-hidden="true" />
              </button>
            </div>
          </div>

          {/* Main Message */}
          <div className="space-y-2.5">
            <h2
              id="alarm-modal-title"
              className="font-display text-2xl sm:text-3xl font-extrabold tracking-tight text-white"
            >
              {isBerbuka
                ? 'Selamat Berbuka Puasa'
                : isSahur
                  ? 'Waktunya Sahur, Warga Jayapura!'
                  : `Saatnya ${alarm.label}`}
            </h2>

            {isBerbuka ? (
              <div className="rounded-2xl bg-black/30 border border-white/15 p-4 space-y-2">
                <p dir="rtl" lang="ar" className="text-right text-xl leading-relaxed text-amber-200">
                  ذَهَبَ الظَّمَأُ وَابْتَلَّتِ الْعُرُوقُ، وَثَبَتَ الأَجْرُ إِنْ شَاءَ اللّٰهُ
                </p>
                <p className="text-xs italic text-emerald-100">
                  Dzahabazh zhama&apos;u wabtallatil &apos;uruuqu, wa tsabatal ajru insyaaAllah.
                </p>
                <p className="text-xs text-emerald-50">
                  “Telah hilang rasa haus, telah basah urat-urat, dan telah ditetapkan pahala, insyaAllah.”
                </p>
              </div>
            ) : isSahur ? (
              <p className="text-sm text-emerald-50 leading-relaxed">
                “Bersahurlah kalian, karena pada santap sahur itu terdapat keberkahan.” (HR. Bukhari &amp; Muslim).
              </p>
            ) : (
              <p className="text-sm text-emerald-50 leading-relaxed">
                Pengingat waktu ibadah untuk wilayah {city.name} ({city.tzLabel}).
              </p>
            )}
          </div>

          {/* Sponsor Attribution */}
          <SponsorLogosBar label="Dipersembahkan oleh" variant="dark" />

          {/* Dismiss Action */}
          <button
            type="button"
            onClick={onDismiss}
            className="w-full min-h-[48px] inline-flex items-center justify-center gap-2 rounded-xl bg-white text-emerald-950 text-sm font-bold hover:bg-emerald-50 active:scale-[0.99] transition-all cursor-pointer shadow-sm"
          >
            <VolumeX className="w-4 h-4 shrink-0" aria-hidden="true" />
            <span>
              {isBerbuka
                ? 'Tutup & Matikan Suara'
                : isSahur
                  ? 'Matikan Alarm Sahur'
                  : 'Matikan Pengingat'}
            </span>
          </button>
        </div>
      </div>
    </div>
  );
};
