export const FPS = 30;
export const DURATION = 72;

export const SHOTS = [
  {
    id: 's01',
    world: 'mosqueExterior',
    start: 0.0,
    end: 6.9,
    transition: 'cut',
  },
  {
    id: 's02',
    world: 'celestialSky',
    start: 6.9,
    end: 11.4,
    transition: 'dissolve',
    arabic: 'آمِين',
  },
  {
    id: 's03',
    world: 'mosqueInterior',
    start: 11.4,
    end: 18.0,
    transition: 'dissolve',
  },
  {
    id: 's04',
    world: 'mosqueInterior',
    start: 18.0,
    end: 25.1,
    transition: 'cut',
    arabic: 'وَلَا الضَّالِّينَ',
  },
  {
    id: 's05',
    world: 'celestialSky',
    start: 25.1,
    end: 36.4,
    transition: 'dissolve',
    arabic: 'آمِين',
  },
  {
    id: 's06',
    world: 'celestialSky',
    start: 36.4,
    end: 44.2,
    transition: 'cut',
    arabic: 'إِذَا أَمَّنَ الْإِمَامُ فَأَمِّنُوا',
    arabicSource: 'HR. Bukhari 780 & Muslim 410',
  },
  {
    id: 's07',
    world: 'celestialSky',
    start: 44.2,
    end: 52.5,
    transition: 'dissolve',
    flashAt: 48.8,
    arabic: 'غُفِرَ لَهُ مَا تَقَدَّمَ مِنْ ذَنْبِهِ',
    arabicSource: 'HR. Bukhari 780 & Muslim 410',
  },
  {
    id: 's08',
    world: 'mosqueInterior',
    start: 52.5,
    end: 60.8,
    transition: 'dissolve',
  },
  {
    id: 's09',
    world: 'mosqueInterior',
    start: 60.8,
    end: 65.5,
    transition: 'dissolve',
  },
  {
    id: 's10',
    world: 'mosqueExterior',
    start: 65.5,
    end: 72.0,
    transition: 'dissolve',
  },
];

export const CAPTIONS = [
  // s01 (0.10 - 6.80)
  { start: 0.1, end: 1.85, text: 'SETIAP IMAM SELESAI', accent: false },
  { start: 1.85, end: 3.45, text: 'MEMBACA AL-FATIHAH', accent: true },
  { start: 4.35, end: 5.75, text: 'BUKAN CUMA JAMAAH', accent: false },
  { start: 5.75, end: 6.9, text: 'YANG MENGUCAP AAMIIN', accent: true },

  // s02 (7.80 - 10.65)
  { start: 7.7, end: 9.15, text: 'MALAIKAT DI LANGIT', accent: true },
  { start: 9.15, end: 10.85, text: 'IKUT MENGUCAPKANNYA', accent: false },

  // s03 (11.75 - 17.40)
  { start: 11.7, end: 13.85, text: 'DI SHALAT BERJAMAAH', accent: false },
  { start: 14.65, end: 16.05, text: 'BARISAN SHAF', accent: false },
  { start: 16.05, end: 17.6, text: 'LURUS DI SAJADAH', accent: true },

  // s04 (18.40 - 24.60)
  { start: 18.35, end: 20.0, text: 'SUARA IMAM MENGALUN', accent: false },
  { start: 20.0, end: 21.1, text: 'DI UJUNG AYAT', accent: false },
  { start: 21.15, end: 24.7, text: 'WALADHDHAALLIIN...', accent: true },

  // s05 (25.55 - 35.75)
  { start: 25.5, end: 26.85, text: 'TEPAT DI DETIK ITU', accent: true },
  { start: 27.6, end: 29.4, text: 'DI ATAS ATAP MASJID', accent: false },
  { start: 30.2, end: 32.15, text: 'MALAIKAT DI LANGIT', accent: false },
  { start: 32.15, end: 34.1, text: 'MENGGEMAKAN SATU KATA', accent: false },
  { start: 34.9, end: 36.1, text: 'AAMIIN.', accent: true },

  // s06 (36.80 - 43.65)
  { start: 36.75, end: 38.35, text: 'RASULULLAH BERSABDA', accent: false },
  { start: 39.05, end: 41.45, text: 'APABILA IMAM AAMIIN', accent: false },
  { start: 42.0, end: 43.8, text: 'UCAPKANLAH AAMIIN', accent: true },

  // s07 (44.70 - 51.95)
  { start: 44.65, end: 46.6, text: 'JIKA BERTEPATAN', accent: false },
  { start: 46.6, end: 48.35, text: 'AAMIIN MALAIKAT', accent: true },
  { start: 48.9, end: 50.5, text: 'DIAMPUNI SELURUH', accent: true },
  { start: 50.5, end: 52.2, text: 'DOSA YANG LALU', accent: true },

  // s08 (52.90 - 60.05)
  { start: 52.85, end: 54.3, text: 'NAMUN SERING KALI', accent: false },
  { start: 54.7, end: 56.85, text: 'BIBIR MENGUCAP AAMIIN', accent: false },
  { start: 57.65, end: 60.25, text: 'HATI MASIH MELAMUN', accent: true },

  // s09 (61.05 - 65.00)
  { start: 61.0, end: 62.1, text: 'MALAM INI', accent: true },
  { start: 62.45, end: 65.15, text: 'SAAT SELESAI AL-FATIHAH', accent: false },

  // s10 (65.95 - 69.10)
  { start: 65.9, end: 67.6, text: 'AKANKAH AAMIIN-MU', accent: false },
  { start: 67.6, end: 69.8, text: 'BERTEMU MALAIKAT?', accent: true },
];

export function getShotAt(t) {
  const clamped = Math.max(0, Math.min(DURATION - 0.001, t));
  for (let i = 0; i < SHOTS.length; i++) {
    const s = SHOTS[i];
    if (clamped >= s.start && clamped < s.end) {
      const localT = clamped - s.start;
      const dur = s.end - s.start;
      return { ...s, localT, progress: localT / dur };
    }
  }
  const last = SHOTS[SHOTS.length - 1];
  return { ...last, localT: last.end - last.start, progress: 1 };
}

export function getCaptionAt(t) {
  for (let i = 0; i < CAPTIONS.length; i++) {
    const c = CAPTIONS[i];
    if (t >= c.start && t < c.end) {
      return { ...c, localT: t - c.start };
    }
  }
  return null;
}
