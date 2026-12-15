import React, { useState } from 'react';
import {
  Bell,
  Calendar,
  LocateFixed,
  Lock,
  MapPin,
  Megaphone,
  RotateCcw,
  ShieldCheck,
  Smartphone,
} from 'lucide-react';
import { EVENT_LOGO_URL, INDONESIAN_CITIES } from '../data/cities';
import { RamadanSettings } from '../types';
import { PWAInstallButton } from './PWAInstallButton';
import { ResilientImage } from './ResilientImage';

interface PengaturanViewProps {
  settings: RamadanSettings;
  onUpdateSettings: (patch: Partial<RamadanSettings>) => void;
  onResetSettings: () => void;
  onRequestNotification: () => Promise<boolean>;
  onDetectGps: () => Promise<{ ok: boolean; message: string }>;
}

export const PengaturanView: React.FC<PengaturanViewProps> = ({
  settings,
  onUpdateSettings,
  onResetSettings,
  onRequestNotification,
  onDetectGps,
}) => {
  const [notifStatusMsg, setNotifStatusMsg] = useState<string | null>(null);
  const [gpsStatusMsg, setGpsStatusMsg] = useState<string | null>(null);
  const [gpsBusy, setGpsBusy] = useState(false);

  const handleEnableNotif = async () => {
    const ok = await onRequestNotification();
    setNotifStatusMsg(
      ok
        ? 'Notifikasi browser aktif untuk alarm sahur dan waktu sholat.'
        : 'Izin notifikasi belum diaktifkan oleh browser. Alarm suara tetap berfungsi saat aplikasi dibuka.'
    );
  };

  const handleDetectGps = async () => {
    setGpsBusy(true);
    const res = await onDetectGps();
    setGpsStatusMsg(res.message);
    setGpsBusy(false);
  };

  return (
    <div className="max-w-3xl space-y-6">
      <div className="rounded-2xl bg-white border border-slate-200 p-5 sm:p-6 flex items-center justify-between gap-4">
        <div className="min-w-0">
          <h1 className="font-display text-2xl sm:text-3xl font-extrabold tracking-tight text-slate-950">
            Pengaturan Jadwal, Event & Keamanan
          </h1>
          <p className="text-sm text-slate-600 mt-1">
            Sesuaikan lokasi, awal 1 Ramadan, info panitia event, dan lihat informasi keamanan aplikasi untuk pengguna HP.
          </p>
        </div>

        <ResilientImage
          src={EVENT_LOGO_URL}
          alt="Logo Kampung Ramadhan Jayapura 2027"
          className="w-24 sm:w-28 h-auto object-contain shrink-0"
          fallbackLabel="Kampung Ramadhan"
        />
      </div>

      {/* Location & Ramadan Date */}
      <section className="rounded-2xl bg-white border border-slate-200 p-6 space-y-5">
        <div className="space-y-2">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <label
              htmlFor="city-select"
              className="text-sm font-bold text-slate-900 inline-flex items-center gap-2"
            >
              <MapPin className="w-4 h-4 text-emerald-800" aria-hidden="true" />
              <span>Kota / Zona Waktu</span>
            </label>
            <button
              type="button"
              disabled={gpsBusy}
              onClick={() => void handleDetectGps()}
              className="min-h-[40px] px-3 inline-flex items-center gap-1.5 rounded-xl border border-slate-200 bg-slate-50 text-xs font-semibold text-emerald-900 hover:bg-emerald-50 cursor-pointer"
            >
              <LocateFixed className="w-3.5 h-3.5" aria-hidden="true" />
              <span>{gpsBusy ? 'Mendeteksi...' : 'Gunakan Lokasi GPS Saya'}</span>
            </button>
          </div>

          <select
            id="city-select"
            value={settings.cityId}
            onChange={(e) =>
              onUpdateSettings({ cityId: e.target.value, customLocation: null })
            }
            className="w-full min-h-[44px] px-3.5 rounded-xl border border-slate-200 bg-slate-50 text-sm font-medium text-slate-900"
          >
            {INDONESIAN_CITIES.map((c) => (
              <option key={c.id} value={c.id}>
                {c.name} — {c.province} ({c.tzLabel})
              </option>
            ))}
          </select>

          {settings.customLocation && (
            <p className="text-xs font-medium text-emerald-800">
              Sedang memakai koordinat GPS: {settings.customLocation.name}. Pilih kota di atas untuk kembali ke daftar kota.
            </p>
          )}
          {gpsStatusMsg && <p className="text-xs text-slate-600">{gpsStatusMsg}</p>}
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-2 border-t border-slate-100">
          <div className="space-y-2">
            <label
              htmlFor="ramadan-start"
              className="text-sm font-bold text-slate-900 inline-flex items-center gap-2"
            >
              <Calendar className="w-4 h-4 text-emerald-800" aria-hidden="true" />
              <span>Tanggal 1 Ramadan</span>
            </label>
            <input
              id="ramadan-start"
              type="date"
              value={settings.ramadanStartDate}
              onChange={(e) => {
                if (e.target.value) {
                  onUpdateSettings({ ramadanStartDate: e.target.value });
                }
              }}
              className="w-full min-h-[44px] px-3.5 rounded-xl border border-slate-200 text-sm font-mono-num text-slate-900"
            />
            <p className="text-xs text-slate-500">
              Dapat disesuaikan mengikuti ketetapan sidang isbat Kemenag RI.
            </p>
          </div>

          <div className="space-y-2">
            <label
              htmlFor="sahur-offset"
              className="text-sm font-bold text-slate-900 inline-flex items-center gap-2"
            >
              <Bell className="w-4 h-4 text-emerald-800" aria-hidden="true" />
              <span>Alarm Sahur Sebelum Imsak</span>
            </label>
            <select
              id="sahur-offset"
              value={settings.sahurOffsetMinutes}
              onChange={(e) =>
                onUpdateSettings({ sahurOffsetMinutes: Number(e.target.value) })
              }
              className="w-full min-h-[44px] px-3.5 rounded-xl border border-slate-200 bg-slate-50 text-sm font-medium text-slate-900"
            >
              <option value={30}>30 menit sebelum Imsak</option>
              <option value={45}>45 menit sebelum Imsak</option>
              <option value={60}>60 menit sebelum Imsak</option>
              <option value={90}>90 menit sebelum Imsak</option>
            </select>
          </div>
        </div>
      </section>

      {/* Event Organizer Settings */}
      <section className="rounded-2xl bg-white border border-slate-200 p-6 space-y-4">
        <div className="space-y-1">
          <h2 className="font-display text-base font-bold text-slate-950 inline-flex items-center gap-2">
            <Megaphone className="w-4 h-4 text-emerald-800" aria-hidden="true" />
            <span>Pengaturan Panitia & Promo Event</span>
          </h2>
          <p className="text-xs text-slate-600">
            Ubah lokasi event, nomor WhatsApp pendaftaran tenant/sponsor, dan teks promo harian.
          </p>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <label className="block space-y-1.5 text-xs font-semibold text-slate-700">
            <span>Lokasi / Venue Acara</span>
            <input
              type="text"
              value={settings.eventVenue}
              onChange={(e) => onUpdateSettings({ eventVenue: e.target.value })}
              className="w-full min-h-[44px] px-3.5 rounded-xl border border-slate-200 text-sm text-slate-900"
            />
          </label>
          <label className="block space-y-1.5 text-xs font-semibold text-slate-700">
            <span>WhatsApp Panitia (format 628...)</span>
            <input
              type="tel"
              value={settings.organizerWhatsapp}
              onChange={(e) => onUpdateSettings({ organizerWhatsapp: e.target.value })}
              className="w-full min-h-[44px] px-3.5 rounded-xl border border-slate-200 text-sm font-mono-num text-slate-900"
            />
          </label>
        </div>

        <label className="block space-y-1.5 text-xs font-semibold text-slate-700">
          <span>Banner Promo Event di Halaman Utama</span>
          <input
            type="text"
            value={settings.eventHeadlinePromo}
            onChange={(e) => onUpdateSettings({ eventHeadlinePromo: e.target.value })}
            className="w-full min-h-[44px] px-3.5 rounded-xl border border-slate-200 text-sm text-slate-900"
          />
        </label>
      </section>

      {/* Notifications & PWA Install */}
      <section className="rounded-2xl bg-white border border-slate-200 p-6 space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="space-y-1">
            <h2 className="font-display text-base font-bold text-slate-950">
              Notifikasi Pengingat Browser
            </h2>
            <p className="text-xs text-slate-600">
              Tampilkan pemberitahuan saat masuk waktu Sahur, Imsak, dan Sholat.
            </p>
          </div>
          <button
            type="button"
            onClick={() => void handleEnableNotif()}
            className="min-h-[44px] px-4 rounded-xl bg-[#065F46] text-white text-xs sm:text-sm font-semibold hover:bg-emerald-900 cursor-pointer whitespace-nowrap shrink-0"
          >
            {settings.browserNotificationsEnabled
              ? 'Notifikasi Aktif'
              : 'Aktifkan Notifikasi'}
          </button>
        </div>

        {notifStatusMsg && (
          <p className="text-xs text-emerald-800 font-medium">{notifStatusMsg}</p>
        )}

        <div className="pt-4 border-t border-slate-100 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="space-y-1">
            <h2 className="font-display text-base font-bold text-slate-950 inline-flex items-center gap-2">
              <Smartphone className="w-4 h-4 text-emerald-800" aria-hidden="true" />
              <span>Pasang Aman Tanpa File APK (PWA Resmi)</span>
            </h2>
            <p className="text-xs text-slate-600">
              Pasang langsung dari Chrome/Safari agar tidak memicu peringatan “file berbahaya” di Android.
            </p>
          </div>
          <PWAInstallButton
            fallback={
              <span className="text-xs font-medium text-slate-500">
                Gunakan menu Chrome → Instal aplikasi
              </span>
            }
          />
        </div>
      </section>

      {/* Transparency, Privacy & Anti-Warning Guide */}
      <section className="rounded-2xl bg-white border border-slate-200 p-6 space-y-3">
        <div className="flex items-center gap-2">
          <ShieldCheck className="w-5 h-5 text-emerald-800 shrink-0" aria-hidden="true" />
          <h2 className="font-display text-base font-bold text-slate-950">
            Jaminan Keamanan & Privasi Pengguna
          </h2>
        </div>
        <ul className="space-y-2 text-xs text-slate-700 leading-relaxed">
          <li className="flex items-start gap-2">
            <Lock className="w-3.5 h-3.5 text-emerald-800 shrink-0 mt-0.5" aria-hidden="true" />
            <span>
              <strong>Tanpa Izin Sensitif:</strong> Aplikasi ini tidak pernah meminta akses Kontak, SMS, Telepon, Galeri Foto, maupun Kamera.
            </span>
          </li>
          <li className="flex items-start gap-2">
            <Lock className="w-3.5 h-3.5 text-emerald-800 shrink-0 mt-0.5" aria-hidden="true" />
            <span>
              <strong>Data Tetap di HP Anda:</strong> Pilihan kota, kupon promo, dan checklist ibadah tersimpan lokal di perangkat Anda, bukan dijual ke pihak ketiga.
            </span>
          </li>
          <li className="flex items-start gap-2">
            <Lock className="w-3.5 h-3.5 text-emerald-800 shrink-0 mt-0.5" aria-hidden="true" />
            <span>
              <strong>Tips Menghindari Peringatan APK di Android:</strong> Sebarkan tautan web aplikasi ini dan gunakan tombol <strong>Pasang</strong> di Chrome agar warga terhindar dari peringatan Play Protect terhadap file APK mentah.
            </span>
          </li>
        </ul>
      </section>

      {/* Reset */}
      <div className="flex justify-end">
        <button
          type="button"
          onClick={onResetSettings}
          className="min-h-[44px] px-4 inline-flex items-center gap-2 rounded-xl border border-slate-300 bg-white text-xs sm:text-sm font-semibold text-slate-700 hover:bg-slate-50 cursor-pointer"
        >
          <RotateCcw className="w-4 h-4" aria-hidden="true" />
          <span>Kembalikan Pengaturan Awal</span>
        </button>
      </div>
    </div>
  );
};
