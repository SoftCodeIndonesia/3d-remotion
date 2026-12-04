/**
 * Timeline & synced kinetic captions for "Hari Pertama di Neraka Jahanam"
 * Voiceover (Puck, Gemini 3.8 Flash TTS): 71.18s -> composition 72.5s (2175 frames @ 30fps)
 */

export const FPS = 30;
export const DURATION = 72.5;

export const SHOTS = [
  { id: 's01_gate_intro',       start: 0.0,  end: 3.0,  scene: 'jahanam',  transition: 'cut',      shakeAt: 0.3 },
  { id: 's02_hear_roar',        start: 3.0,  end: 8.2,  scene: 'jahanam',  transition: 'cut',      shakeAt: 6.5 },
  { id: 's03_chains',           start: 8.2,  end: 15.2, scene: 'chains',   transition: 'cut',      shakeAt: 13.5 },
  { id: 's04_campfire',         start: 15.2, end: 21.5, scene: 'jahanam',  transition: 'dissolve' },
  { id: 's05_driven_groups',    start: 21.5, end: 26.8, scene: 'jahanam',  transition: 'cut',      shakeAt: 22.0 },
  { id: 's06_guards_ask',       start: 26.8, end: 33.2, scene: 'jahanam',  transition: 'cut',      shakeAt: 29.0,
    arabic: 'أَلَمْ يَأْتِكُمْ نَذِيرٌ', arabicSource: 'QS. Al-Mulk: 8' },
  { id: 's07_admit_deny',       start: 33.2, end: 38.2, scene: 'jahanam',  transition: 'cut' },
  { id: 's08_who_dwellers',     start: 38.2, end: 41.8, scene: 'jahanam',  transition: 'dissolve' },
  { id: 's09_fb_no_shalat',     start: 41.8, end: 44.6, scene: 'world',    transition: 'cut',      shakeAt: 42.0 },
  { id: 's10_fb_no_charity',    start: 44.6, end: 47.6, scene: 'world',    transition: 'cut' },
  { id: 's11_fb_gossip',        start: 47.6, end: 51.0, scene: 'world',    transition: 'cut' },
  { id: 's12_fb_deny_day',      start: 51.0, end: 54.8, scene: 'world',    transition: 'cut' },
  { id: 's13_palace_feast',     start: 54.8, end: 58.6, scene: 'palace',   transition: 'dissolve' },
  { id: 's14_fire_dip_gray',    start: 58.6, end: 65.5, scene: 'palace',   transition: 'cut',      shakeAt: 58.8, flashAt: 58.6 },
  { id: 's15_gate_closes',      start: 65.5, end: 67.8, scene: 'jahanam',  transition: 'cut',      shakeAt: 65.8 },
  { id: 's16_mosque_hope',      start: 67.8, end: 72.5, scene: 'world',    transition: 'dissolve' },
];

export const CAPTIONS = [
  { start: 0.0,  end: 1.5,  text: 'HARI PERTAMA', accent: false },
  { start: 1.5,  end: 3.0,  text: 'DI NERAKA JAHANAM', accent: true },

  { start: 3.0,  end: 4.9,  text: 'SEBELUM SAMPAI', accent: false },
  { start: 4.9,  end: 6.6,  text: 'SUARANYA TERDENGAR JAUH', accent: false },
  { start: 6.6,  end: 8.2,  text: 'MENGGELEGAK & BERGEMURUH', accent: true },

  { start: 8.2,  end: 10.2, text: 'JAHANAM DIDATANGKAN', accent: false },
  { start: 10.2, end: 12.2, text: '70.000 TALI KEKANG', accent: true },
  { start: 12.2, end: 13.7, text: 'SETIAP TALI DITARIK', accent: false },
  { start: 13.7, end: 15.2, text: '70.000 MALAIKAT', accent: true },

  { start: 15.2, end: 16.8, text: 'APINYA?', accent: true },
  { start: 16.8, end: 19.0, text: 'API DUNIA HANYA 1 BAGIAN', accent: false },
  { start: 19.0, end: 21.5, text: 'DARI 70 BAGIAN PANASNYA', accent: true },

  { start: 21.5, end: 24.0, text: 'DIGIRING BEROMBONGAN', accent: false },
  { start: 24.0, end: 26.8, text: '7 PINTUNYA PUN TERBUKA', accent: true },

  { start: 26.8, end: 28.8, text: 'PENJAGANYA BERTANYA', accent: false },
  { start: 28.8, end: 31.0, text: 'APAKAH BELUM DATANG', accent: false },
  { start: 31.0, end: 33.2, text: 'PEMBERI PERINGATAN?', accent: true },

  { start: 33.2, end: 35.6, text: 'MEREKA MENJAWAB: SUDAH DATANG', accent: false },
  { start: 35.6, end: 38.2, text: 'TAPI KAMI MENDUSTAKANNYA', accent: true },

  { start: 38.2, end: 40.0, text: 'LALU SIAPA PENGHUNINYA?', accent: true },
  { start: 40.0, end: 41.8, text: 'MEREKA SENDIRI MENJAWAB', accent: false },

  { start: 41.8, end: 44.6, text: 'KAMI DULU TIDAK SHALAT', accent: true },
  { start: 44.6, end: 47.6, text: 'TIDAK MEMBERI MAKAN MISKIN', accent: true },
  { start: 47.6, end: 51.0, text: 'IKUT MEMBICARAKAN YANG BATIL', accent: true },
  { start: 51.0, end: 54.8, text: 'MENDUSTAKAN HARI PEMBALASAN', accent: true },

  { start: 54.8, end: 57.0, text: 'ORANG PALING NIKMAT', accent: false },
  { start: 57.0, end: 58.6, text: 'HIDUPNYA DI DUNIA', accent: false },
  { start: 58.6, end: 60.8, text: 'DICELUP SEKALI KE NERAKA', accent: true },
  { start: 60.8, end: 63.0, text: 'PERNAHKAH MERASAKAN NIKMAT?', accent: false },
  { start: 63.0, end: 65.5, text: 'TIDAK PERNAH, DEMI ALLAH', accent: true },

  { start: 65.5, end: 67.8, text: 'ITU HARI PERTAMA MEREKA', accent: false },
  { start: 67.8, end: 69.8, text: 'TAPI HARI INI...', accent: false },
  { start: 69.8, end: 72.3, text: 'PINTUNYA MASIH TERTUTUP UNTUKMU', accent: true },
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
