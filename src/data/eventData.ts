import {
  EventStageItem,
  EventTenant,
  EventVoucher,
  IbadahKey,
  SponsorPackage,
} from '../types';

export const EVENT_STAGE_SCHEDULE: EventStageItem[] = [
  {
    id: 'stg-1',
    timeRange: '15:30 - 16:30',
    title: 'Bazar UMKM & Berburu Takjil Sore',
    speakerOrHost: '40+ Tenant Kuliner Jayapura',
    zone: 'Koridor Utama A & B',
    category: 'Bazar',
  },
  {
    id: 'stg-2',
    timeRange: '16:30 - 17:15',
    title: 'Lomba Dai Cilik & Hadrah Pelajar',
    speakerOrHost: 'Panggung Kreativora',
    zone: 'Panggung Utama',
    category: 'Lomba',
  },
  {
    id: 'stg-3',
    timeRange: '17:15 - 17:40',
    title: 'Kultum Menjelang Berbuka & Doa Bersama',
    speakerOrHost: 'Ustaz & Tokoh Masjid Jayapura',
    zone: 'Panggung Utama',
    category: 'Kajian',
  },
  {
    id: 'stg-4',
    timeRange: '17:40 - 18:15',
    title: 'Buka Puasa Bersama & Berbagi Takjil Gratis',
    speakerOrHost: 'Didukung Kreativora & Wildzibril',
    zone: 'Area Plaza Takjil',
    category: 'Komunitas',
  },
  {
    id: 'stg-5',
    timeRange: '19:30 - 21:00',
    title: 'Live Acoustic Religi & Flash Sale Booth Malam',
    speakerOrHost: 'Wildzibril Studio Session',
    zone: 'Panggung Utama',
    category: 'Hiburan',
  },
];

export const EVENT_TENANTS: EventTenant[] = [
  {
    id: 'ten-kreativora',
    name: 'Kreativora Event Hub & Merch',
    booth: 'Booth Utama A01',
    category: 'sponsor',
    highlight: 'Pusat informasi acara, penukaran kupon undian & registrasi lomba Ramadan.',
    promoText: 'Gratis stiker & kupon doorprize tiap daftar lomba',
    isMainSponsor: true,
  },
  {
    id: 'ten-wildzibril',
    name: 'Wildzibril Creative Corner',
    booth: 'Booth Utama A02',
    category: 'sponsor',
    highlight: 'Photo booth tematik Ramadan, desain kemasan UMKM, dan live audio visual.',
    promoText: 'Cetak foto Ramadan instan diskon 30% untuk pengunjung',
    isMainSponsor: true,
  },
  {
    id: 'ten-esbuah',
    name: 'Takjil Segar Mama Papua',
    booth: 'Blok Kuliner B04',
    category: 'kuliner',
    highlight: 'Es buah segar, kolak pisang raja, jalangkote, dan kue basah hangat.',
    promoText: 'Paket Buka Hemat 3 pcs kue + es hanya Rp 15.000',
  },
  {
    id: 'ten-kopisenja',
    name: 'Kopi Senja & Kurma Susu',
    booth: 'Blok Kuliner B09',
    category: 'kuliner',
    highlight: 'Susu kurma dingin, kopi gula aren, dan roti bakar keju untuk berbuka.',
    promoText: 'Beli 2 Kurma Susu gratis 1 air mineral dingin',
  },
  {
    id: 'ten-busana',
    name: 'Galeri Busana Muslim Cendrawasih',
    booth: 'Blok Fashion C03',
    category: 'fashion',
    highlight: 'Baju koko, gamis keluarga, mukena travel, dan peci rajut.',
    promoText: 'Diskon Lebaran awal 20% setiap transaksi Rp 200.000+',
  },
  {
    id: 'ten-parfum',
    name: 'Al-Haramain Oud & Sajadah Travel',
    booth: 'Blok Fashion C07',
    category: 'fashion',
    highlight: 'Parfum non-alkohol, sajadah lipat saku, dan paket hampers Lebaran.',
    promoText: 'Gratis tasbih kayu untuk pembelian paket hampers',
  },
];

export const EVENT_VOUCHERS: EventVoucher[] = [
  {
    id: 'vcr-takjil-5k',
    title: 'Potongan Takjil Ngabuburit',
    tenantName: 'Semua Booth Kuliner Blok B',
    booth: 'Blok B01 - B20',
    discountLabel: 'Hemat Rp 5.000',
    terms: 'Minimal belanja Rp 25.000 sebelum azan Maghrib (15:30 - 17:35 WIT).',
    quotaTotal: 150,
  },
  {
    id: 'vcr-wildzibril-foto',
    title: 'Voucher Photo Booth Ramadan',
    tenantName: 'Wildzibril Creative Corner',
    booth: 'Booth Utama A02',
    discountLabel: 'Diskon 30%',
    terms: 'Tunjukkan kode kupon digital ini ke petugas booth Wildzibril.',
    quotaTotal: 100,
  },
  {
    id: 'vcr-fashion-25k',
    title: 'Potongan Belanja Busana Lebaran',
    tenantName: 'Galeri Busana Muslim Cendrawasih',
    booth: 'Blok Fashion C03',
    discountLabel: 'Hemat Rp 25.000',
    terms: 'Berlaku untuk pembelian gamis, koko, atau paket sarimbit minimal Rp 150.000.',
    quotaTotal: 60,
  },
];

export const SPONSOR_PACKAGES: SponsorPackage[] = [
  {
    id: 'pkg-umkm',
    name: 'Booth Tenant UMKM',
    priceLabel: 'Mulai Rp 150rb / hari',
    benefits: [
      'Tenda & meja bazar ukuran 2x2m + titik lampu',
      'Nama booth tampil di Direktori Aplikasi Pengingat Ramadan',
      'Bisa menerbitkan voucher diskon untuk tarik pengunjung',
    ],
  },
  {
    id: 'pkg-takjil',
    name: 'Sponsor Berbagi Takjil',
    priceLabel: 'Mulai Rp 500rb / sesi',
    benefits: [
      'Branding merek saat pembagian 100+ paket takjil gratis',
      'Sebutan MC panggung utama menjelang Maghrib',
      'Logo tampil di kartu pengingat jadwal sholat harian',
    ],
  },
  {
    id: 'pkg-utama',
    name: 'Sponsor Utama Event',
    priceLabel: 'Paket Kustom 30 Hari',
    benefits: [
      'Logo eksklusif di halaman utama aplikasi selama Ramadan',
      'Booth strategis VIP di depan panggung utama',
      'Eksposur di seluruh materi publikasi Kreativora & Wildzibril',
    ],
  },
];

export const IBADAH_ITEMS: { key: IbadahKey; label: string }[] = [
  { key: 'sahur', label: 'Makan Sahur' },
  { key: 'subuh', label: 'Sholat Subuh' },
  { key: 'dzuhur', label: 'Sholat Dzuhur' },
  { key: 'ashar', label: 'Sholat Ashar' },
  { key: 'tilawah', label: 'Tilawah Al-Qur’an' },
  { key: 'sedekah', label: 'Sedekah / Takjil' },
  { key: 'maghrib', label: 'Sholat Maghrib' },
  { key: 'tarawih', label: 'Isya & Tarawih' },
];
