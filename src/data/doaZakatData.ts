export interface RamadanPrayerGuide {
  id: string;
  title: string;
  arabic: string;
  latin: string;
  meaning: string;
  source: string;
}

export const RAMADAN_PRAYERS: RamadanPrayerGuide[] = [
  {
    id: 'doa-niat-puasa',
    title: 'Niat Puasa Ramadan (Malam Hari)',
    arabic: 'نَوَيْتُ صَوْمَ غَدٍ عَنْ أَدَاءِ فَرْضِ شَهْرِ رَمَضَانَ هٰذِهِ السَّنَةِ لِلّٰهِ تَعَالَى',
    latin:
      'Nawaitu shauma ghadin ‘an adā’i fardhi syahri Ramadhāna hādzihis sanati lillāhi ta‘ālā.',
    meaning:
      'Aku berniat puasa esok hari untuk menunaikan kewajiban bulan Ramadan tahun ini karena Allah Ta’ala.',
    source: 'Niat puasa fardhu Ramadan',
  },
  {
    id: 'doa-buka-shahih',
    title: 'Doa Berbuka Puasa (Riwayat Abu Dawud)',
    arabic: 'ذَهَبَ الظَّمَأُ وَابْتَلَّتِ الْعُرُوقُ، وَثَبَتَ الْأَجْرُ إِنْ شَاءَ اللَّهُ',
    latin:
      'Dzahabazh zhama’u wabtallatil ‘urūqu, wa tsabatal ajru in syā’Allāh.',
    meaning:
      'Telah hilang rasa haus, telah basah urat-urat, dan telah tetap pahala, insya Allah.',
    source: 'HR. Abu Dawud 2357 (dinilai hasan oleh Al-Albani)',
  },
  {
    id: 'doa-buka-populer',
    title: 'Doa Berbuka Puasa (Umum Dibaca di Masyarakat)',
    arabic: 'اللَّهُمَّ لَكَ صُمْتُ وَعَلَى رِزْقِكَ أَفْطَرْتُ',
    latin: 'Allāhumma laka shumtu wa ‘alā rizqika afthartu.',
    meaning: 'Ya Allah, karena-Mu aku berpuasa dan atas rezeki-Mu aku berbuka.',
    source: 'HR. Abu Dawud 2358',
  },
  {
    id: 'doa-lailatul-qadar',
    title: 'Doa Malam Lailatul Qadar',
    arabic: 'اللَّهُمَّ إِنَّكَ عَفُوٌّ تُحِبُّ الْعَفْوَ فَاعْفُ عَنِّي',
    latin: 'Allāhumma innaka ‘afuwwun tuhibbul ‘afwa fa‘fu ‘annī.',
    meaning:
      'Ya Allah, sesungguhnya Engkau Maha Pemaaf dan menyukai pemaafan, maka maafkanlah aku.',
    source: 'HR. Tirmidzi 3513; Ibnu Majah 3850 (Aisyah r.a.)',
  },
];

export const TASBIH_PHRASES = [
  { id: 'subhanallah', label: 'Subhanallah', meaning: 'Maha Suci Allah' },
  { id: 'alhamdulillah', label: 'Alhamdulillah', meaning: 'Segala puji bagi Allah' },
  { id: 'allahuakbar', label: 'Allahu Akbar', meaning: 'Allah Maha Besar' },
  { id: 'istighfar', label: 'Astaghfirullah', meaning: 'Aku memohon ampun kepada Allah' },
] as const;
