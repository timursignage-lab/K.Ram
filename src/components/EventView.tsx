import React, { useMemo, useState } from 'react';
import {
  Bell,
  BellRing,
  Check,
  Copy,
  ExternalLink,
  Map,
  MapPin,
  Store,
  Ticket,
} from 'lucide-react';
import {
  EVENT_LOGO_URL,
  HERO_BG_IMAGE_URL,
  SPONSOR_BSJ_URL,
  SPONSOR_KREATIVORA_URL,
  SPONSOR_WILDZIBRIL_URL,
} from '../data/cities';
import {
  EVENT_STAGE_SCHEDULE,
  EVENT_TENANTS,
  EVENT_VOUCHERS,
  SPONSOR_PACKAGES,
} from '../data/eventData';
import {
  ClaimedVoucherRecord,
  RamadanSettings,
  TenantCategory,
} from '../types';
import { ResilientImage } from './ResilientImage';

interface EventViewProps {
  settings: RamadanSettings;
  claimedVouchers: ClaimedVoucherRecord[];
  bookmarkedStages: string[];
  onClaimVoucher: (voucherId: string) => void;
  onToggleBookmarkStage: (stageId: string) => void;
}

const VENUE_ZONES: {
  id: string;
  label: string;
  detail: string;
  filter: TenantCategory;
}[] = [
  {
    id: 'zona-a',
    label: 'Blok A · Panggung & Sponsor Utama',
    detail: 'Kreativora Hub, Wildzibril Photo Booth, & Posko Zakat',
    filter: 'sponsor',
  },
  {
    id: 'zona-b',
    label: 'Blok B · Zona Kuliner & Takjil',
    detail: '40+ Booth Minuman, Kue Basah, dan Menu Berbuka',
    filter: 'kuliner',
  },
  {
    id: 'zona-c',
    label: 'Blok C · Busana Muslim & Hampers',
    detail: 'Koko, Gamis, Parfum Non-Alkohol, & Perlengkapan Sholat',
    filter: 'fashion',
  },
];

export const EventView: React.FC<EventViewProps> = ({
  settings,
  claimedVouchers,
  bookmarkedStages,
  onClaimVoucher,
  onToggleBookmarkStage,
}) => {
  const [tenantFilter, setTenantFilter] = useState<TenantCategory>('semua');
  const [copiedCode, setCopiedCode] = useState<string | null>(null);

  const [brandName, setBrandName] = useState('');
  const [picName, setPicName] = useState('');
  const [selectedPkgId, setSelectedPkgId] = useState(SPONSOR_PACKAGES[0].id);
  const [notes, setNotes] = useState('');
  const [copiedProposal, setCopiedProposal] = useState(false);

  const filteredTenants = useMemo(() => {
    if (tenantFilter === 'semua') return EVENT_TENANTS;
    return EVENT_TENANTS.filter((t) => t.category === tenantFilter);
  }, [tenantFilter]);

  const handleCopyCode = async (code: string) => {
    try {
      await navigator.clipboard.writeText(code);
      setCopiedCode(code);
      window.setTimeout(() => setCopiedCode(null), 2000);
    } catch {
      // Ignore clipboard failure
    }
  };

  const selectedPkg =
    SPONSOR_PACKAGES.find((p) => p.id === selectedPkgId) ?? SPONSOR_PACKAGES[0];

  const proposalText = useMemo(() => {
    return [
      `Halo Panitia Kampung Ramadhan Jayapura 2027 (Kreativora & Wildzibril),`,
      `Saya ingin mendaftar / menanyakan ketersediaan slot:`,
      `- Paket: ${selectedPkg.name} (${selectedPkg.priceLabel})`,
      `- Nama Usaha / Brand: ${brandName.trim() || '(Belum diisi)'}`,
      `- Nama PIC: ${picName.trim() || '(Belum diisi)'}`,
      notes.trim() ? `- Keterangan: ${notes.trim()}` : '',
    ]
      .filter(Boolean)
      .join('\n');
  }, [selectedPkg, brandName, picName, notes]);

  const cleanWaDigits = settings.organizerWhatsapp.replace(/[^0-9]/g, '') || '6281148002027';
  const waHref = `https://wa.me/${cleanWaDigits}?text=${encodeURIComponent(proposalText)}`;

  const handleCopyProposal = async () => {
    try {
      await navigator.clipboard.writeText(proposalText);
      setCopiedProposal(true);
      window.setTimeout(() => setCopiedProposal(false), 2200);
    } catch {
      // Ignore
    }
  };

  const categoryTabs: { id: TenantCategory; label: string }[] = [
    { id: 'semua', label: 'Semua' },
    { id: 'sponsor', label: 'Sponsor' },
    { id: 'kuliner', label: 'Kuliner' },
    { id: 'fashion', label: 'Fashion' },
  ];

  return (
    <div className="space-y-8">
      {/* Hero Event Card */}
      <section className="relative overflow-hidden rounded-2xl bg-[#042F24] text-white p-6 sm:p-7">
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

        <div className="relative z-10 flex flex-col lg:flex-row lg:items-center justify-between gap-6">
          <div className="space-y-3 max-w-2xl">
            <p className="text-xs font-semibold text-amber-300 inline-flex items-center gap-1.5">
              <MapPin className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
              <span>{settings.eventVenue}</span>
            </p>
            <h1 className="font-display text-2xl sm:text-3xl font-extrabold tracking-tight text-white drop-shadow-sm">
              Kampung Ramadhan Jayapura 2027
            </h1>
            <p className="text-sm text-emerald-50 leading-relaxed">
              {settings.eventHeadlinePromo}. Klaim kupon diskon langsung untuk ditunjukkan ke tenant bazar atau daftarkan usaha Anda menjadi bagian dari event tahunan ini.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-5 shrink-0 rounded-xl bg-black/30 backdrop-blur-xs px-4 py-3 border border-white/15">
            <ResilientImage
              src={EVENT_LOGO_URL}
              alt="Logo Kampung Ramadhan Jayapura 2027"
              className="w-28 sm:w-32 h-auto object-contain drop-shadow-md"
              fallbackLabel="Kampung Ramadhan"
            />
            <div className="space-y-2 border-l border-white/20 pl-5">
              <p className="text-[11px] font-medium text-emerald-100">Sponsor Utama</p>
              <div className="flex flex-wrap items-center gap-3">
                <ResilientImage
                  src={SPONSOR_KREATIVORA_URL}
                  alt="Kreativora Event Organizer"
                  className="h-7 w-auto object-contain"
                  fallbackLabel="Kreativora"
                />
                <ResilientImage
                  src={SPONSOR_WILDZIBRIL_URL}
                  alt="Wildzibril"
                  className="h-6 w-auto object-contain rounded"
                  fallbackLabel="Wildzibril"
                />
                <ResilientImage
                  src={SPONSOR_BSJ_URL}
                  alt="Bikers Subuhan Jayapura"
                  className="h-9 w-auto object-contain"
                  fallbackLabel="Bikers Subuhan Jayapura"
                />
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Interactive Denah Zona Bazar & Posko Zakat */}
      <section className="rounded-2xl bg-white border border-slate-200 p-5 sm:p-6 space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
          <div>
            <h2 className="font-display text-lg font-extrabold text-slate-950 inline-flex items-center gap-2">
              <Map className="w-5 h-5 text-emerald-800" aria-hidden="true" />
              <span>Denah Zona Bazar & Posko Zakat</span>
            </h2>
            <p className="text-xs text-slate-600 mt-0.5">
              Ketuk salah satu zona di bawah untuk langsung menyaring daftar booth & fasilitas.
            </p>
          </div>
          {tenantFilter !== 'semua' && (
            <button
              type="button"
              onClick={() => setTenantFilter('semua')}
              className="min-h-[40px] px-3 rounded-xl border border-slate-200 text-xs font-semibold text-slate-700 hover:bg-slate-50 cursor-pointer self-start sm:self-auto"
            >
              Tampilkan Semua Zona
            </button>
          )}
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
          {VENUE_ZONES.map((z) => {
            const active = tenantFilter === z.filter;
            return (
              <button
                key={z.id}
                type="button"
                onClick={() => setTenantFilter(active ? 'semua' : z.filter)}
                className={`text-left rounded-2xl border p-4 space-y-1 transition-all cursor-pointer ${
                  active
                    ? 'bg-emerald-50/80 border-[#065F46] shadow-sm'
                    : 'bg-slate-50/70 border-slate-200 hover:border-slate-300'
                }`}
              >
                <p className="text-xs font-bold text-[#065F46]">{z.label}</p>
                <p className="text-xs text-slate-600 leading-relaxed">{z.detail}</p>
              </button>
            );
          })}
        </div>
      </section>

      {/* Kupon Diskon Pengunjung */}
      <section className="space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-2">
          <div>
            <h2 className="font-display text-xl font-extrabold text-slate-950 inline-flex items-center gap-2">
              <Ticket className="w-5 h-5 text-emerald-800" aria-hidden="true" />
              <span>Kupon Promo Pengunjung</span>
            </h2>
            <p className="text-sm text-slate-600 mt-0.5">
              Klaim kupon digital gratis lalu tunjukkan kodenya ke kasir booth untuk memaksimalkan kunjungan bazar.
            </p>
          </div>
          <span className="text-xs font-medium text-slate-500 tabular-nums">
            {claimedVouchers.length} kupon diklaim
          </span>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          {EVENT_VOUCHERS.map((voucher) => {
            const claimed = claimedVouchers.find((c) => c.voucherId === voucher.id);
            return (
              <div
                key={voucher.id}
                className="rounded-2xl bg-white border border-slate-200 p-5 flex flex-col justify-between gap-4"
              >
                <div className="space-y-2">
                  <div className="flex items-center justify-between text-xs">
                    <span className="font-semibold text-emerald-800">
                      {voucher.discountLabel}
                    </span>
                    <span className="text-slate-500">{voucher.booth}</span>
                  </div>
                  <h3 className="font-display text-base font-bold text-slate-950">
                    {voucher.title}
                  </h3>
                  <p className="text-xs font-medium text-slate-700">
                    {voucher.tenantName}
                  </p>
                  <p className="text-xs text-slate-500 leading-relaxed">
                    {voucher.terms}
                  </p>
                </div>

                {claimed ? (
                  <div className="pt-3 border-t border-slate-100 flex items-center justify-between gap-2">
                    <div>
                      <p className="text-[11px] text-slate-500">Kode Kupon Anda</p>
                      <p className="font-mono-num text-base font-extrabold text-[#065F46]">
                        {claimed.code}
                      </p>
                    </div>
                    <button
                      type="button"
                      onClick={() => void handleCopyCode(claimed.code)}
                      className="min-h-[44px] px-3 inline-flex items-center gap-1.5 rounded-xl border border-slate-200 text-xs font-semibold text-slate-800 hover:bg-slate-50 cursor-pointer"
                    >
                      {copiedCode === claimed.code ? (
                        <Check className="w-4 h-4 text-emerald-800" aria-hidden="true" />
                      ) : (
                        <Copy className="w-4 h-4" aria-hidden="true" />
                      )}
                      <span>{copiedCode === claimed.code ? 'Disalin' : 'Salin'}</span>
                    </button>
                  </div>
                ) : (
                  <button
                    type="button"
                    onClick={() => onClaimVoucher(voucher.id)}
                    className="w-full min-h-[44px] rounded-xl bg-[#065F46] text-white text-sm font-semibold hover:bg-emerald-900 transition-colors cursor-pointer"
                  >
                    Klaim Kupon Gratis
                  </button>
                )}
              </div>
            );
          })}
        </div>
      </section>

      {/* Stage Schedule + Tenant Directory */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        <section className="lg:col-span-5 rounded-2xl bg-white border border-slate-200 overflow-hidden">
          <div className="px-6 py-5 border-b border-slate-100">
            <h2 className="font-display text-lg font-extrabold text-slate-950">
              Agenda Panggung & Bazar Harian
            </h2>
            <p className="text-xs text-slate-500 mt-1">
              Tandai acara favorit Anda agar tidak terlewat saat ngabuburit.
            </p>
          </div>

          <div className="divide-y divide-slate-100">
            {EVENT_STAGE_SCHEDULE.map((item) => {
              const saved = bookmarkedStages.includes(item.id);
              return (
                <div
                  key={item.id}
                  className="px-6 py-4 flex items-start justify-between gap-3"
                >
                  <div className="space-y-1 min-w-0">
                    <p className="font-mono-num text-xs font-bold text-emerald-800">
                      {item.timeRange} WIT · {item.zone}
                    </p>
                    <h3 className="text-sm font-bold text-slate-950">{item.title}</h3>
                    <p className="text-xs text-slate-600">{item.speakerOrHost}</p>
                  </div>

                  <button
                    type="button"
                    onClick={() => onToggleBookmarkStage(item.id)}
                    aria-pressed={saved}
                    aria-label={saved ? `Hapus pengingat ${item.title}` : `Ingatkan ${item.title}`}
                    className={`min-h-[44px] px-3 inline-flex items-center gap-1.5 rounded-xl text-xs font-semibold shrink-0 cursor-pointer transition-colors ${
                      saved
                        ? 'bg-[#065F46] text-white'
                        : 'border border-slate-200 bg-white text-slate-700 hover:bg-slate-50'
                    }`}
                  >
                    {saved ? (
                      <BellRing className="w-4 h-4" aria-hidden="true" />
                    ) : (
                      <Bell className="w-4 h-4" aria-hidden="true" />
                    )}
                    <span>{saved ? 'Ditandai' : 'Ingatkan'}</span>
                  </button>
                </div>
              );
            })}
          </div>
        </section>

        <section className="lg:col-span-7 space-y-4">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <h2 className="font-display text-lg font-extrabold text-slate-950 inline-flex items-center gap-2">
              <Store className="w-5 h-5 text-emerald-800" aria-hidden="true" />
              <span>Direktori Booth & Sponsor</span>
            </h2>

            <div
              className="inline-flex items-center gap-1 p-1 rounded-xl bg-slate-200/70 overflow-x-auto max-w-full"
              role="tablist"
              aria-label="Filter kategori tenant bazar"
            >
              {categoryTabs.map((tab) => {
                const active = tenantFilter === tab.id;
                return (
                  <button
                    key={tab.id}
                    type="button"
                    role="tab"
                    aria-selected={active}
                    onClick={() => setTenantFilter(tab.id)}
                    className={`min-h-[40px] px-3.5 rounded-lg text-xs font-semibold whitespace-nowrap cursor-pointer transition-colors ${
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
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
            {filteredTenants.map((tenant) => (
              <div
                key={tenant.id}
                className="rounded-2xl bg-white border border-slate-200 p-4 space-y-2"
              >
                <div className="flex items-center justify-between gap-2 text-xs">
                  <span className="font-semibold text-emerald-800">{tenant.booth}</span>
                  <span className="text-slate-500 capitalize">
                    {tenant.isMainSponsor ? 'Sponsor Utama' : tenant.category}
                  </span>
                </div>
                <h3 className="font-display text-base font-bold text-slate-950">
                  {tenant.name}
                </h3>
                <p className="text-xs text-slate-600 leading-relaxed">
                  {tenant.highlight}
                </p>
                <p className="pt-2 border-t border-slate-100 text-xs font-semibold text-slate-900">
                  Promo: {tenant.promoText}
                </p>
              </div>
            ))}
          </div>
        </section>
      </div>

      {/* Pendaftaran Sponsor & Tenant UMKM */}
      <section className="rounded-2xl bg-white border border-slate-200 p-6 sm:p-7 space-y-6">
        <div className="space-y-1">
          <p className="text-xs font-semibold text-emerald-800">
            Kolaborasi Bisnis & Komunitas
          </p>
          <h2 className="font-display text-xl sm:text-2xl font-extrabold text-slate-950">
            Gabung Jadi Tenant UMKM atau Sponsor Event
          </h2>
          <p className="text-sm text-slate-600 max-w-2xl">
            Buka booth usaha Anda di Kampung Ramadhan Jayapura 2027 atau tampilkan logo merek Anda langsung di aplikasi yang dibuka warga setiap hari selama Ramadan.
          </p>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          <div className="lg:col-span-7 grid grid-cols-1 sm:grid-cols-3 gap-3">
            {SPONSOR_PACKAGES.map((pkg) => {
              const active = pkg.id === selectedPkgId;
              return (
                <button
                  key={pkg.id}
                  type="button"
                  onClick={() => setSelectedPkgId(pkg.id)}
                  className={`text-left rounded-2xl border p-4 space-y-2.5 cursor-pointer transition-all flex flex-col justify-between ${
                    active
                      ? 'bg-emerald-50/70 border-[#065F46] shadow-sm'
                      : 'bg-slate-50/50 border-slate-200 hover:border-slate-300'
                  }`}
                >
                  <div className="space-y-1">
                    <h3 className="font-display text-sm font-bold text-slate-950">
                      {pkg.name}
                    </h3>
                    <p className="font-mono-num text-xs font-bold text-[#065F46]">
                      {pkg.priceLabel}
                    </p>
                  </div>
                  <ul className="space-y-1.5 text-xs text-slate-600">
                    {pkg.benefits.map((b) => (
                      <li key={b} className="leading-snug">
                        • {b}
                      </li>
                    ))}
                  </ul>
                </button>
              );
            })}
          </div>

          <div className="lg:col-span-5 rounded-2xl bg-slate-50 border border-slate-200 p-5 space-y-3.5">
            <h3 className="font-display text-base font-bold text-slate-950">
              Formulir Minat Cepat ({selectedPkg.name})
            </h3>
            <input
              type="text"
              value={brandName}
              onChange={(e) => setBrandName(e.target.value)}
              placeholder="Nama Usaha / Brand *"
              aria-label="Nama Usaha atau Brand"
              className="w-full min-h-[44px] px-3.5 rounded-xl bg-white border border-slate-200 text-sm"
            />
            <input
              type="text"
              value={picName}
              onChange={(e) => setPicName(e.target.value)}
              placeholder="Nama Penanggung Jawab (PIC)"
              aria-label="Nama Penanggung Jawab"
              className="w-full min-h-[44px] px-3.5 rounded-xl bg-white border border-slate-200 text-sm"
            />
            <textarea
              rows={2}
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
              placeholder="Jenis produk / pertanyaan lokasi booth..."
              aria-label="Keterangan produk atau pertanyaan"
              className="w-full p-3.5 rounded-xl bg-white border border-slate-200 text-sm"
            />

            <div className="flex flex-col sm:flex-row gap-2.5 pt-1">
              <a
                href={waHref}
                target="_blank"
                rel="noopener noreferrer"
                className="flex-1 min-h-[48px] px-4 inline-flex items-center justify-center gap-2 rounded-xl bg-[#065F46] text-white text-sm font-semibold hover:bg-emerald-900 transition-colors whitespace-nowrap"
              >
                <span>Hubungi Panitia (WA)</span>
                <ExternalLink className="w-4 h-4 shrink-0" aria-hidden="true" />
              </a>
              <button
                type="button"
                onClick={() => void handleCopyProposal()}
                className="min-h-[48px] px-4 inline-flex items-center justify-center gap-1.5 rounded-xl border border-slate-300 bg-white text-slate-800 text-sm font-semibold hover:bg-slate-100 cursor-pointer whitespace-nowrap"
              >
                {copiedProposal ? (
                  <Check className="w-4 h-4 text-emerald-800" aria-hidden="true" />
                ) : (
                  <Copy className="w-4 h-4" aria-hidden="true" />
                )}
                <span>{copiedProposal ? 'Tersalin' : 'Salin'}</span>
              </button>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
};
