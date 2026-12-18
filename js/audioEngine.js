import { MUSIC_TRACKS } from './themes.js';

class AudioEngine {
  constructor() {
    this.audioEl = null;
    this.timer = null;
    this.playingId = null;
    this.onTick = null;
  }

  stop() {
    if (this.timer) {
      clearInterval(this.timer);
      this.timer = null;
    }
    if (this.audioEl) {
      this.audioEl.pause();
      this.audioEl.src = '';
      this.audioEl = null;
    }
    this.playingId = null;
    if (this.onTick) this.onTick(null);
  }

  playTrack(musicState, onTick) {
    this.stop();
    this.onTick = onTick || null;
    const track = MUSIC_TRACKS.find((t) => t.id === musicState.trackId) || MUSIC_TRACKS[3] || MUSIC_TRACKS[0];
    const src = musicState.customSrc || track.file;
    const startSec = Math.max(0, Number(musicState.startSec) || 0);
    const dur = Math.max(10, Number(musicState.duration) || track.duration || 180);
    const loopEnd = musicState.loopLen > 0 ? Math.min(dur, startSec + musicState.loopLen) : dur;

    this.playingId = track.id;
    const audio = new Audio(src);
    this.audioEl = audio;

    audio.addEventListener('loadedmetadata', () => {
      const target = Math.min(startSec, Math.max(0, (audio.duration || dur) - 1));
      try { audio.currentTime = target; } catch {}
      audio.play().catch(() => {});
    });

    try { audio.currentTime = startSec; } catch {}
    audio.play().catch(() => {});

    this.timer = setInterval(() => {
      if (!this.audioEl) return;
      const pos = this.audioEl.currentTime || 0;
      if (pos >= loopEnd || (this.audioEl.ended)) {
        try {
          this.audioEl.currentTime = startSec;
          this.audioEl.play().catch(() => {});
        } catch {}
      }
      if (this.onTick) this.onTick(pos);
    }, 120);
  }
}

export const audioEngine = new AudioEngine();

export function formatTime(sec) {
  const s = Math.max(0, Math.floor(sec));
  const m = Math.floor(s / 60);
  const r = s % 60;
  return `${m}:${String(r).padStart(2, '0')}`;
}
