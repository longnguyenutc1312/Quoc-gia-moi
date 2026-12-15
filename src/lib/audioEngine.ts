import type { GameState } from '@/types';
import { resolveTheme } from '@/theme/themes';

export type AudioMood = 'peace' | 'tension' | 'exile';

export interface BgmTrack {
  title: string;
  src: string;
}

export interface CurrentTrackInfo {
  mood: AudioMood;
  title: string;
  src: string;
  index: number;
  total: number;
}

export const AUDIO_MOOD_LABELS: Record<AudioMood, string> = {
  peace: 'Thời bình',
  tension: 'Căng thẳng',
  exile: 'Lưu vong',
};

export const BGM_PLAYLISTS: Record<AudioMood, BgmTrack[]> = {
  peace: [
    { title: 'Khoảng Lặng Ngoại Giao I', src: '/audio/bgm-peace-1.mp3' },
    { title: 'Khoảng Lặng Ngoại Giao II', src: '/audio/bgm-peace-2.mp3' },
  ],
  tension: [
    { title: 'Bóng Tối Hội Đồng', src: '/audio/bgm-tension-1.mp3' },
    { title: 'Chiến Lược Trong Bóng Đêm', src: '/audio/bgm-tension-2.mp3' },
  ],
  exile: [
    { title: 'Lưu Vong Cung Thứ', src: '/audio/bgm-exile-1.mp3' },
    { title: 'Nghi Thức Lưu Vong', src: '/audio/bgm-exile-2.mp3' },
  ],
};

/**
 * Suy ra tâm trạng nhạc nền từ trạng thái vĩ mô của quốc gia.
 * Hàm thuần, an toàn tuyệt đối trên Node/SSR.
 */
export function deriveAudioMood(state: GameState | null): AudioMood {
  if (!state) return 'peace';
  if (state.status === 'exile') return 'exile';
  if (state.status === 'title' || state.status === 'setup' || state.status === 'victory') {
    return 'peace';
  }

  const hasWar = state.security?.war !== null && state.security?.war !== undefined;
  const hasEmergency = Boolean(state.judiciary?.emergencyActive);
  const hasCrisis = (state.events?.activeCrises?.length ?? 0) > 0;
  const isMartialTheme = resolveTheme(state) === 'martial';

  if (hasWar || hasEmergency || hasCrisis || isMartialTheme) {
    return 'tension';
  }

  return 'peace';
}

const FADE_OUT_MS = 400;
const FADE_IN_MS = 400;
const FADE_STEP_MS = 40;

class AdaptiveBgmPlayer {
  private audio: HTMLAudioElement | null = null;
  private mood: AudioMood = 'peace';
  private trackIndex = 0;
  private enabled = true;
  private targetVolume = 0.35;
  private unlocked = false;
  private unlockListenersBound = false;
  private fadeTimer: ReturnType<typeof setInterval> | null = null;
  private listeners = new Set<() => void>();

  private canUseAudio(): boolean {
    return typeof window !== 'undefined' && typeof Audio !== 'undefined';
  }

  private notify(): void {
    for (const fn of this.listeners) {
      fn();
    }
  }

  subscribe(listener: () => void): () => void {
    this.listeners.add(listener);
    return () => {
      this.listeners.delete(listener);
    };
  }

  initAutoplayUnlock(): void {
    if (!this.canUseAudio() || this.unlocked || this.unlockListenersBound) return;
    this.unlockListenersBound = true;

    const handleFirstInteraction = () => {
      this.unlocked = true;
      window.removeEventListener('pointerdown', handleFirstInteraction, true);
      window.removeEventListener('keydown', handleFirstInteraction, true);
      if (this.enabled) {
        this.startCurrentTrack(true);
      }
    };

    window.addEventListener('pointerdown', handleFirstInteraction, { once: true, capture: true });
    window.addEventListener('keydown', handleFirstInteraction, { once: true, capture: true });
  }

  private ensureAudio(): HTMLAudioElement | null {
    if (!this.canUseAudio()) return null;
    if (!this.audio) {
      const el = new Audio();
      el.preload = 'auto';
      el.loop = false;
      el.volume = this.targetVolume;
      el.addEventListener('ended', () => {
        this.advanceTrack(false);
      });
      this.audio = el;
    }
    return this.audio;
  }

  private clearFade(): void {
    if (this.fadeTimer !== null) {
      clearInterval(this.fadeTimer);
      this.fadeTimer = null;
    }
  }

  private fadeVolume(from: number, to: number, durationMs: number, onComplete?: () => void): void {
    this.clearFade();
    const audio = this.audio;
    if (!audio || durationMs <= 0) {
      if (audio) audio.volume = Math.max(0, Math.min(1, to));
      onComplete?.();
      return;
    }

    const steps = Math.max(1, Math.round(durationMs / FADE_STEP_MS));
    let currentStep = 0;
    audio.volume = Math.max(0, Math.min(1, from));

    this.fadeTimer = setInterval(() => {
      currentStep += 1;
      const ratio = Math.min(1, currentStep / steps);
      const nextVol = from + (to - from) * ratio;
      if (this.audio) {
        this.audio.volume = Math.max(0, Math.min(1, nextVol));
      }
      if (currentStep >= steps) {
        this.clearFade();
        onComplete?.();
      }
    }, FADE_STEP_MS);
  }

  private startCurrentTrack(withFadeIn: boolean): void {
    const audio = this.ensureAudio();
    if (!audio || !this.enabled || !this.unlocked) return;

    const playlist = BGM_PLAYLISTS[this.mood];
    const track = playlist[this.trackIndex % playlist.length];
    if (!track) return;

    if (!audio.src.endsWith(track.src)) {
      audio.src = track.src;
      audio.load();
    }

    if (withFadeIn) {
      audio.volume = 0;
      void audio
        .play()
        .then(() => {
          this.fadeVolume(0, this.targetVolume, FADE_IN_MS);
        })
        .catch(() => {
          // Trình duyệt chưa cho phép autoplay
        });
    } else {
      audio.volume = this.targetVolume;
      void audio.play().catch(() => {
        // Bỏ qua lỗi autoplay
      });
    }
    this.notify();
  }

  private advanceTrack(withFadeIn: boolean): void {
    const playlist = BGM_PLAYLISTS[this.mood];
    this.trackIndex = (this.trackIndex + 1) % playlist.length;
    this.startCurrentTrack(withFadeIn);
    this.notify();
  }

  setMood(nextMood: AudioMood): void {
    if (this.mood === nextMood) return;
    this.mood = nextMood;
    this.trackIndex = 0;
    this.notify();

    if (!this.canUseAudio() || !this.enabled || !this.unlocked) return;

    const audio = this.ensureAudio();
    if (!audio) return;

    if (audio.paused || !audio.src) {
      this.startCurrentTrack(true);
      return;
    }

    const startVol = audio.volume;
    this.fadeVolume(startVol, 0, FADE_OUT_MS, () => {
      if (!this.enabled) return;
      this.startCurrentTrack(true);
    });
  }

  setEnabled(enabled: boolean): void {
    if (this.enabled === enabled) return;
    this.enabled = enabled;
    this.clearFade();

    if (!this.canUseAudio()) {
      this.notify();
      return;
    }

    const audio = this.audio;
    if (!enabled) {
      if (audio && !audio.paused) {
        audio.pause();
      }
    } else if (this.unlocked) {
      this.startCurrentTrack(true);
    }
    this.notify();
  }

  setVolume(volume: number): void {
    const clamped = Math.max(0, Math.min(1, volume));
    this.targetVolume = clamped;
    if (this.audio && this.fadeTimer === null) {
      this.audio.volume = clamped;
    }
    this.notify();
  }

  nextTrack(): CurrentTrackInfo {
    const playlist = BGM_PLAYLISTS[this.mood];
    this.trackIndex = (this.trackIndex + 1) % playlist.length;
    if (this.enabled && this.unlocked) {
      this.startCurrentTrack(true);
    } else {
      this.notify();
    }
    return this.getCurrentTrackInfo();
  }

  getCurrentTrackInfo(): CurrentTrackInfo {
    const playlist = BGM_PLAYLISTS[this.mood];
    const safeIndex = this.trackIndex % playlist.length;
    const track = playlist[safeIndex];
    return {
      mood: this.mood,
      title: track.title,
      src: track.src,
      index: safeIndex,
      total: playlist.length,
    };
  }
}

export const bgmPlayer = new AdaptiveBgmPlayer();
