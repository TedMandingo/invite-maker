function synthPeaks(seedStr, len = 120) {
  let h = 2166136261;
  for (let i = 0; i < seedStr.length; i += 1) {
    h ^= seedStr.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  const out = [];
  for (let i = 0; i < len; i += 1) {
    h ^= h << 13;
    h ^= h >>> 17;
    h ^= h << 5;
    const raw = (h >>> 0) / 4294967295;
    const wave = 0.35 + 0.45 * Math.abs(Math.sin(i * 0.24 + raw * 1.1));
    out.push(Number(Math.min(1, Math.max(0.14, wave * (0.65 + 0.35 * raw))).toFixed(2)));
  }
  return out;
}

const STUDIO_TRACKS = [
  {
    id: 'royal-strings',
    title: 'Royal Shehnai Strings',
    artist: 'Studio Ensemble',
    dur: 18,
    duration: 18,
    hook: 0,
    file: 'assets/audio/royal-strings.m4a',
    peaks: [0.23, 0.52, 0.66, 0.56, 0.48, 0.39, 0.33, 0.27, 0.23, 0.19, 0.93, 0.87, 0.72, 0.6, 0.49, 0.4, 0.33, 0.27, 0.23, 0.19, 0.93, 0.86, 0.72, 0.6, 0.49, 0.39, 0.33, 0.27, 0.23, 0.19, 1.0, 0.92, 0.77, 0.63, 0.51, 0.4, 0.33, 0.28, 0.23, 0.19, 0.89, 0.82, 0.7, 0.57, 0.48, 0.39, 0.33, 0.27, 0.23, 0.19, 0.93, 0.86, 0.72, 0.6, 0.49, 0.4, 0.33, 0.28, 0.23, 0.19, 0.93, 0.86, 0.72, 0.6, 0.5, 0.39, 0.33, 0.27, 0.23, 0.19, 1.0, 0.92, 0.77, 0.64, 0.51, 0.4, 0.33, 0.28, 0.23, 0.19, 0.89, 0.82, 0.7, 0.57, 0.48, 0.39, 0.33, 0.27, 0.23, 0.19, 0.93, 0.85, 0.73, 0.6, 0.5, 0.39, 0.33, 0.28, 0.23, 0.19, 0.92, 0.86, 0.73, 0.6, 0.5, 0.39, 0.33, 0.27, 0.23, 0.19, 1.0, 0.92, 0.77, 0.64, 0.51, 0.4, 0.33, 0.27, 0.16, 0.12],
  },
  {
    id: 'moonlit-piano',
    title: 'Moonlit Vows Piano',
    artist: 'Aurelia Keys',
    dur: 18,
    duration: 18,
    hook: 0,
    file: 'assets/audio/moonlit-piano.m4a',
    peaks: [0.25, 0.57, 0.72, 0.62, 0.51, 0.43, 0.36, 0.3, 0.25, 0.21, 0.94, 0.86, 0.73, 0.61, 0.51, 0.43, 0.36, 0.3, 0.25, 0.21, 0.98, 0.91, 0.76, 0.63, 0.52, 0.43, 0.36, 0.3, 0.25, 0.21, 0.97, 0.92, 0.74, 0.64, 0.53, 0.43, 0.36, 0.3, 0.25, 0.21, 1.0, 0.93, 0.77, 0.65, 0.53, 0.43, 0.36, 0.3, 0.25, 0.21, 0.94, 0.86, 0.73, 0.6, 0.52, 0.43, 0.36, 0.3, 0.25, 0.21, 0.98, 0.91, 0.76, 0.63, 0.52, 0.43, 0.36, 0.3, 0.25, 0.21, 0.97, 0.93, 0.74, 0.64, 0.53, 0.43, 0.36, 0.3, 0.25, 0.21, 1.0, 0.92, 0.77, 0.65, 0.52, 0.44, 0.36, 0.3, 0.25, 0.21, 0.94, 0.86, 0.73, 0.6, 0.52, 0.43, 0.36, 0.3, 0.25, 0.21, 0.97, 0.92, 0.76, 0.63, 0.52, 0.43, 0.36, 0.3, 0.25, 0.21, 0.97, 0.93, 0.73, 0.65, 0.53, 0.43, 0.36, 0.3, 0.17, 0.12],
  },
  {
    id: 'velvet-waltz',
    title: 'Velvet Rose Waltz',
    artist: 'Maison Strings',
    dur: 18,
    duration: 18,
    hook: 0,
    file: 'assets/audio/velvet-waltz.m4a',
    peaks: [0.26, 0.55, 0.67, 0.53, 0.43, 0.33, 0.27, 0.7, 0.98, 0.8, 0.61, 0.48, 0.38, 0.29, 0.23, 1.0, 0.9, 0.68, 0.55, 0.43, 0.33, 0.27, 0.66, 0.97, 0.77, 0.59, 0.48, 0.37, 0.3, 0.23, 0.97, 0.85, 0.68, 0.53, 0.43, 0.33, 0.26, 0.7, 0.98, 0.8, 0.61, 0.48, 0.38, 0.29, 0.24, 1.0, 0.9, 0.69, 0.55, 0.43, 0.33, 0.27, 0.66, 0.97, 0.77, 0.6, 0.48, 0.38, 0.3, 0.23, 0.97, 0.84, 0.68, 0.53, 0.43, 0.33, 0.26, 0.68, 0.99, 0.8, 0.61, 0.48, 0.38, 0.29, 0.24, 1.0, 0.9, 0.68, 0.55, 0.43, 0.33, 0.27, 0.65, 0.97, 0.76, 0.6, 0.48, 0.38, 0.3, 0.23, 0.97, 0.84, 0.68, 0.53, 0.43, 0.33, 0.26, 0.67, 0.99, 0.8, 0.62, 0.48, 0.38, 0.29, 0.24, 1.0, 0.9, 0.68, 0.55, 0.43, 0.33, 0.27, 0.65, 0.97, 0.77, 0.6, 0.48, 0.37, 0.2, 0.12],
  },
  {
    id: 'starlight-chimes',
    title: 'Starlight Celesta',
    artist: 'Nocturne Harp',
    dur: 18,
    duration: 18,
    hook: 0,
    file: 'assets/audio/starlight-chimes.m4a',
    peaks: [0.25, 0.52, 0.59, 0.44, 0.33, 0.24, 0.98, 0.81, 0.6, 0.44, 0.33, 0.24, 0.97, 0.81, 0.6, 0.44, 0.33, 0.24, 1.0, 0.82, 0.6, 0.45, 0.33, 0.24, 0.99, 0.83, 0.61, 0.44, 0.33, 0.25, 0.97, 0.81, 0.6, 0.44, 0.33, 0.24, 0.97, 0.81, 0.61, 0.44, 0.33, 0.24, 1.0, 0.82, 0.61, 0.45, 0.33, 0.24, 0.99, 0.83, 0.61, 0.44, 0.33, 0.25, 0.97, 0.81, 0.6, 0.44, 0.33, 0.24, 0.97, 0.81, 0.6, 0.44, 0.33, 0.24, 0.99, 0.83, 0.61, 0.45, 0.33, 0.24, 0.99, 0.83, 0.61, 0.45, 0.33, 0.25, 0.97, 0.81, 0.6, 0.44, 0.33, 0.24, 0.97, 0.81, 0.6, 0.44, 0.33, 0.24, 0.99, 0.83, 0.61, 0.45, 0.33, 0.24, 0.99, 0.83, 0.61, 0.45, 0.33, 0.25, 0.97, 0.81, 0.6, 0.45, 0.33, 0.24, 0.97, 0.81, 0.6, 0.45, 0.33, 0.24, 0.98, 0.84, 0.61, 0.44, 0.23, 0.12],
  },
  {
    id: 'courtyard-flute',
    title: 'Courtyard Morning Flute',
    artist: 'Raag Yaman Ambient',
    dur: 18,
    duration: 18,
    hook: 0,
    file: 'assets/audio/courtyard-flute.m4a',
    peaks: [0.25, 0.56, 0.71, 0.62, 0.51, 0.43, 0.36, 0.3, 0.25, 0.21, 0.96, 0.88, 0.75, 0.62, 0.52, 0.42, 0.36, 0.3, 0.25, 0.21, 1.0, 0.94, 0.77, 0.65, 0.52, 0.43, 0.35, 0.3, 0.25, 0.21, 0.97, 0.91, 0.74, 0.62, 0.52, 0.43, 0.36, 0.3, 0.25, 0.21, 0.97, 0.89, 0.75, 0.63, 0.51, 0.43, 0.36, 0.3, 0.25, 0.21, 0.96, 0.88, 0.75, 0.62, 0.52, 0.42, 0.36, 0.3, 0.25, 0.21, 1.0, 0.94, 0.77, 0.65, 0.53, 0.43, 0.35, 0.3, 0.25, 0.21, 0.97, 0.9, 0.75, 0.62, 0.52, 0.43, 0.36, 0.3, 0.25, 0.21, 0.97, 0.89, 0.75, 0.63, 0.51, 0.43, 0.36, 0.3, 0.25, 0.21, 0.96, 0.88, 0.75, 0.62, 0.52, 0.42, 0.36, 0.3, 0.25, 0.21, 1.0, 0.93, 0.78, 0.65, 0.53, 0.43, 0.35, 0.3, 0.25, 0.21, 0.97, 0.89, 0.76, 0.62, 0.52, 0.43, 0.36, 0.29, 0.17, 0.12],
  },
];

const LUXURY_AUDIO_RAW = [
  { id: 'design', title: 'Design’s own music', artist: 'Instrumental', dur: 35, hook: 0, file: 'assets/audio/song.mp3' },
  { id: 'heatstroke', title: 'Heatstroke', artist: 'Khalid', dur: 236, hook: 15, file: 'assets/audio/heatstroke.mp3' },
  { id: 'kaafi-hai-na', title: 'Kaafi Hai Na', artist: 'Priyansh Srivastava, Jonita Gandhi', dur: 195, hook: 11, file: 'assets/audio/kaafi-hai-na.mp3' },
  { id: 'a-thousand-years', title: 'A Thousand Years', artist: 'Christina Perri', dur: 310, hook: 27, file: 'assets/audio/a-thousand-years.mp3' },
  { id: 'barsaat-lagdi-ae', title: 'Barsaat Lagdi Ae', artist: 'Darshan Raval', dur: 280, hook: 74, file: 'assets/audio/barsaat-lagdi-ae.mp3' },
  { id: 'naal-naal-ve', title: 'Naal Naal Ve', artist: 'Darshan Raval', dur: 407, hook: 115, file: 'assets/audio/naal-naal-ve.mp3' },
  { id: 'saathiya', title: 'Saathiya', artist: 'Darshan Raval', dur: 189, hook: 47, file: 'assets/audio/saathiya.mp3' },
  { id: 'only-mine', title: 'Only Mine', artist: 'Darshan Raval', dur: 281, hook: 49, file: 'assets/audio/only-mine.mp3' },
  { id: 'sajna', title: 'Sajna', artist: 'Darshan Raval, Dharal Surelia', dur: 248, hook: 87, file: 'assets/audio/sajna.mp3' },
  { id: 'raanjhanaa', title: 'Raanjhanaa', artist: 'A. R. Rahman', dur: 256, hook: 40, file: 'assets/audio/raanjhanaa.mp3' },
  { id: 'kinna-sona', title: 'Kinna Sona', artist: 'Sunil Kamath', dur: 153, hook: 12, file: 'assets/audio/kinna-sona.mp3' },
  { id: 'rasiya', title: 'Rasiya (Studio Version)', artist: 'Darshan Raval', dur: 80, hook: 27, file: 'assets/audio/rasiya.mp3' },
  { id: 'zulfein', title: 'Zulfein', artist: 'Mehul Mahesh', dur: 199, hook: 19, file: 'assets/audio/zulfein.mp3' },
  { id: 'ishqa-ve', title: 'Ishqa Ve', artist: 'Zeeshan Ali', dur: 229, hook: 14, file: 'assets/audio/ishqa-ve.mp3' },
  { id: 'tum-tak-lofi', title: 'Tum Tak (Lofi)', artist: 'Javed Ali', dur: 232, hook: 34, file: 'assets/audio/tum-tak-lofi.mp3' },
  { id: 'o-beliya', title: 'O Beliya', artist: 'Darshan Raval, Ahsaas Channa', dur: 180, hook: 42, file: 'assets/audio/o-beliya.mp3' },
  { id: 'amaran-intro', title: 'Amaran: Sai Pallavi Intro', artist: 'G. V. Prakash Kumar', dur: 70, hook: 0, file: 'assets/audio/amaran-intro.mp3' },
  { id: 'morni', title: 'Morni', artist: 'Darshan Raval', dur: 192, hook: 49, file: 'assets/audio/morni.mp3' },
  { id: 'titli', title: 'Titli', artist: 'Chinmayi, Gopi Sundar', dur: 233, hook: 72, file: 'assets/audio/titli.mp3' },
  { id: 'bheegi-si', title: 'Bheegi Si Bhaagi Si', artist: 'Mohit Chauhan, Antara Mitra', dur: 258, hook: 42, file: 'assets/audio/bheegi-si.mp3' },
  { id: 'call-this-love', title: 'I Think They Call This Love (Cover)', artist: 'Cover', dur: 196, hook: 11, file: 'assets/audio/call-this-love.mp3' },
  { id: 'tera-ho-gaya', title: 'Tera Ho Gaya', artist: 'Darshan Raval', dur: 162, hook: 44, file: 'assets/audio/tera-ho-gaya.mp3' },
  { id: 'jhaanjar', title: 'Jhaanjar', artist: 'B Praak', dur: 248, hook: 66, file: 'assets/audio/jhaanjar.mp3' },
  { id: 'until-i-found-you', title: 'Until I Found You', artist: 'Stephen Sanchez', dur: 176, hook: 28, file: 'assets/audio/until-i-found-you.mp3' },
  { id: 'blue', title: 'blue', artist: 'yung kai', dur: 214, hook: 35, file: 'assets/audio/blue.mp3' },
];

export const MUSIC_TRACKS = [
  ...STUDIO_TRACKS,
  ...LUXURY_AUDIO_RAW.map((t) => ({
    ...t,
    duration: t.dur,
    peaks: synthPeaks(t.id),
  })),
];

export function getMusicTrack(id) {
  return MUSIC_TRACKS.find((t) => t.id === id) || MUSIC_TRACKS[0];
}
