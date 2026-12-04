/**
 * Timeline & synced kinetic captions for "Patok Tanah Satu Jengkal"
 * Voiceover duration: 73.17s -> total composition duration: 74.0s (2220 frames @ 30fps)
 */

export const FPS = 30;
export const DURATION = 74.0;

export const SHOTS = [
  { id: 's01_hook_patok',     start: 0.0,  end: 3.5,  scene: 'paddy',     transition: 'cut' },
  { id: 's02_hook_mahsyar',   start: 3.5,  end: 9.2,  scene: 'mahsyar',   transition: 'cut',      shakeAt: 5.0 },
  { id: 's03_neighbors',      start: 9.2,  end: 12.6, scene: 'paddy',     transition: 'dissolve' },
  { id: 's04_patok_aerial',   start: 12.6, end: 16.2, scene: 'paddy',     transition: 'cut' },
  { id: 's05_night_walk',     start: 16.2, end: 19.6, scene: 'night',     transition: 'dissolve' },
  { id: 's06_night_pull',     start: 19.6, end: 25.8, scene: 'night',     transition: 'cut' },
  { id: 's07_night_smirk',    start: 25.8, end: 30.8, scene: 'night',     transition: 'cut' },
  { id: 's08_timelapse',      start: 30.8, end: 35.0, scene: 'paddy',     transition: 'dissolve' },
  { id: 's09_salim_confused', start: 35.0, end: 39.2, scene: 'paddy',     transition: 'cut' },
  { id: 's10_hadith_laknat',  start: 39.2, end: 44.8, scene: 'paddy',     transition: 'dissolve',
    arabic: 'لَعَنَ اللَّهُ مَنْ غَيَّرَ مَنَارَ الْأَرْضِ', arabicSource: 'HR. Muslim' },
  { id: 's11_hadith_seven',   start: 44.8, end: 52.8, scene: 'mahsyar',   transition: 'cut',      shakeAt: 48.2,
    arabic: 'طُوِّقَهُ مِنْ سَبْعِ أَرَضِينَ', arabicSource: 'HR. Bukhari & Muslim' },
  { id: 's12_mahsyar_close',  start: 52.8, end: 57.5, scene: 'mahsyar',   transition: 'cut' },
  { id: 's13_graveyard',      start: 57.5, end: 61.0, scene: 'graveyard', transition: 'dissolve' },
  { id: 's14_son_returns',    start: 61.0, end: 66.2, scene: 'paddy',     transition: 'dissolve' },
  { id: 's15_outro_crane',    start: 66.2, end: 74.0, scene: 'paddy',     transition: 'dissolve' },
];

/**
 * Kinetic 1–3 word captions timed tightly to public/voiceover.mp3
 */
export const CAPTIONS = [
  // 00:00 - 00:03.5
  { start: 0.0,  end: 1.0,  text: 'IA HANYA', accent: false },
  { start: 1.0,  end: 2.1,  text: 'MENGGESER PATOK', accent: false },
  { start: 2.1,  end: 3.4,  text: 'SATU JENGKAL', accent: true },

  // 00:03.5 - 00:09.2
  { start: 3.5,  end: 5.0,  text: 'TAPI DI HARI KIAMAT', accent: false },
  { start: 5.0,  end: 6.8,  text: 'TUJUH LAPIS BUMI', accent: true },
  { start: 6.8,  end: 8.8,  text: 'DIKALUNGKAN KE LEHERNYA', accent: true },

  // 00:09.2 - 00:16.2
  { start: 9.2,  end: 10.9, text: 'PAK DARTO & PAK SALIM', accent: false },
  { start: 10.9, end: 12.5, text: 'BERTETANGGA SEJAK KECIL', accent: false },
  { start: 12.6, end: 14.2, text: 'SAWAH MEREKA', accent: false },
  { start: 14.2, end: 16.1, text: 'DIPISAHKAN PATOK KECIL', accent: true },

  // 00:16.2 - 00:25.8
  { start: 16.3, end: 17.6, text: 'SUATU MALAM', accent: false },
  { start: 17.6, end: 19.5, text: 'SAAT DESA TERLELAP', accent: false },
  { start: 19.6, end: 21.7, text: 'PAK DARTO MENCABUT', accent: true },
  { start: 21.7, end: 23.6, text: 'MENANAMNYA KEMBALI', accent: false },
  { start: 23.6, end: 25.7, text: 'KE TANAH TETANGGANYA', accent: true },

  // 00:25.8 - 00:30.8
  { start: 26.0, end: 27.3, text: 'SATU JENGKAL', accent: true },
  { start: 27.3, end: 29.0, text: 'TIDAK ADA YANG MELIHAT', accent: false },
  { start: 29.0, end: 30.7, text: 'TIDAK ADA YANG TAHU', accent: false },

  // 00:30.8 - 00:39.2
  { start: 30.9, end: 32.5, text: 'TAHUN DEMI TAHUN', accent: false },
  { start: 32.5, end: 34.9, text: 'BERGESER LAGI & LAGI', accent: true },
  { start: 35.0, end: 37.1, text: 'SAWAHNYA MAKIN SEMPIT', accent: false },
  { start: 37.1, end: 39.1, text: 'TAK PUNYA BUKTI', accent: true },

  // 00:39.2 - 00:44.8
  { start: 39.3, end: 41.4, text: 'RASULULLAH BERSABDA', accent: false },
  { start: 41.4, end: 43.0, text: 'ALLAH MELAKNAT', accent: true },
  { start: 43.0, end: 44.8, text: 'PENGUBAH BATAS TANAH', accent: true },

  // 00:44.8 - 00:52.8
  { start: 44.9, end: 46.8, text: 'MENGAMBIL SEJENGKAL', accent: false },
  { start: 46.8, end: 48.4, text: 'SECARA ZALIM', accent: true },
  { start: 48.4, end: 50.6, text: 'DIKALUNGKAN 7 LAPIS BUMI', accent: true },
  { start: 50.6, end: 52.7, text: 'PADA HARI KIAMAT', accent: true },

  // 00:52.8 - 00:57.5
  { start: 52.9, end: 54.9, text: 'SATU JENGKAL DICURI', accent: false },
  { start: 54.9, end: 57.4, text: 'SEBERAT 7 LAPIS BUMI', accent: true },

  // 00:57.5 - 01:06.2
  { start: 57.6, end: 59.3, text: 'PAK DARTO MENINGGAL', accent: false },
  { start: 59.3, end: 61.0, text: 'SEBELUM MENGEMBALIKAN', accent: true },
  { start: 61.1, end: 63.3, text: 'ANAKNYA MENEMUKAN CATATAN', accent: false },
  { start: 63.3, end: 66.1, text: 'MENGEMBALIKAN PATOK ITU', accent: true },

  // 01:06.2 - 01:13.2
  { start: 66.3, end: 68.3, text: 'KEMBALIKAN HAK ORANG LAIN', accent: true },
  { start: 68.3, end: 70.0, text: 'SELAGI DI DUNIA', accent: false },
  { start: 70.0, end: 71.5, text: 'KARENA DI AKHIRAT', accent: false },
  { start: 71.5, end: 73.4, text: 'TAK BISA DIKEMBALIKAN', accent: true },
];

export function getShotAt(t) {
  for (let i = 0; i < SHOTS.length; i++) {
    const s = SHOTS[i];
    if (t >= s.start && t < s.end) {
      return {
        ...s,
        index: i,
        localT: t - s.start,
        progress: Math.max(0, Math.min(1, (t - s.start) / Math.max(0.001, s.end - s.start))),
      };
    }
  }
  const last = SHOTS[SHOTS.length - 1];
  return { ...last, index: SHOTS.length - 1, localT: last.end - last.start, progress: 1 };
}

export function getCaptionAt(t) {
  for (let i = 0; i < CAPTIONS.length; i++) {
    const c = CAPTIONS[i];
    if (t >= c.start && t < c.end) {
      return { ...c, index: i, localT: t - c.start };
    }
  }
  return null;
}
