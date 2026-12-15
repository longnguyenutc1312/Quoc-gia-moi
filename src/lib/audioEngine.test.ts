import { createElement } from 'react';
import { describe, expect, it, vi } from 'vitest';
import { renderToStaticMarkup } from 'react-dom/server';
import { NATION_PRESETS } from '@/data/presets';
import { createInitialState } from '@/engine/setup/createInitialState';
import { BGM_PLAYLISTS, bgmPlayer, deriveAudioMood } from './audioEngine';
import {
  playCoinTick,
  playCrisisAlert,
  playGavelSound,
  playPageFlip,
  playStampSound,
  playSuccessChime,
  playUiClick,
} from './sound';

describe('audioEngine', () => {
  it('deriveAudioMood returns peace for null, title, setup, victory, and normal rule-of-law play', () => {
    expect(deriveAudioMood(null)).toBe('peace');

    const base = createInitialState({ ...NATION_PRESETS[0].setup, seed: 3401 });
    expect(deriveAudioMood({ ...base, status: 'title' })).toBe('peace');
    expect(deriveAudioMood({ ...base, status: 'setup' })).toBe('peace');
    expect(deriveAudioMood({ ...base, status: 'victory' })).toBe('peace');
    expect(deriveAudioMood(base)).toBe('peace');
  });

  it('deriveAudioMood returns exile when status is exile', () => {
    const base = createInitialState({ ...NATION_PRESETS[0].setup, seed: 3402 });
    expect(deriveAudioMood({ ...base, status: 'exile' })).toBe('exile');
  });

  it('deriveAudioMood returns tension for war, emergency, active crises, or martial theme', () => {
    const base = createInitialState({ ...NATION_PRESETS[0].setup, seed: 3403 });

    const withWar = {
      ...base,
      security: {
        ...base.security,
        war: {
          enemy: 'valeria',
          front: 50,
          turns: 2,
          rallyTurnsLeft: 1,
          allyIntervened: false,
        },
      },
    };
    expect(deriveAudioMood(withWar)).toBe('tension');

    const withEmergency = {
      ...base,
      judiciary: { ...base.judiciary, emergencyActive: true },
    };
    expect(deriveAudioMood(withEmergency)).toBe('tension');

    const withCrisis = {
      ...base,
      events: {
        ...base.events,
        activeCrises: [{ crisisId: 'crisis_test', startedTurn: 1, stage: 1, turnsActive: 1 }],
      },
    };
    expect(deriveAudioMood(withCrisis)).toBe('tension');

    const withMartial = {
      ...base,
      core: { ...base.core, ruleOfLaw: 15 },
    };
    expect(deriveAudioMood(withMartial)).toBe('tension');
  });

  it('BGM_PLAYLISTS has 2 tracks for each of peace, tension, and exile', () => {
    expect(BGM_PLAYLISTS.peace).toHaveLength(2);
    expect(BGM_PLAYLISTS.tension).toHaveLength(2);
    expect(BGM_PLAYLISTS.exile).toHaveLength(2);

    for (const mood of ['peace', 'tension', 'exile'] as const) {
      for (const track of BGM_PLAYLISTS[mood]) {
        expect(track.title.length).toBeGreaterThan(0);
        expect(track.src.startsWith('/audio/bgm-')).toBe(true);
        expect(track.src.endsWith('.mp3')).toBe(true);
      }
    }
  });

  it('bgmPlayer methods are safe on Node/SSR', () => {
    expect(() => {
      bgmPlayer.initAutoplayUnlock();
      bgmPlayer.setMood('tension');
      bgmPlayer.setVolume(0.4);
      bgmPlayer.setEnabled(true);
      const info1 = bgmPlayer.getCurrentTrackInfo();
      const info2 = bgmPlayer.nextTrack();
      expect(info1.mood).toBe('tension');
      expect(info2.mood).toBe('tension');
      expect(info2.title).not.toBe(info1.title);
      bgmPlayer.setMood('peace');
    }).not.toThrow();
  });
});

describe('sound.ts 7 SFX on Node/SSR', () => {
  it('all 7 sound functions run safely without AudioContext', () => {
    expect(() => {
      playStampSound();
      playStampSound(true);
      playStampSound(false);
      playStampSound('approve', 0.8);
      playStampSound('reject', 0.5);
      playPageFlip(0.65);
      playGavelSound(0.65);
      playCrisisAlert(0.65);
      playSuccessChime(0.65);
      playCoinTick(0.65);
      playUiClick(0.65);
    }).not.toThrow();
  });
});

describe('SettingsDialog and TopBar SSR render', () => {
  it('renders TopBar and SettingsDialog via renderToStaticMarkup without errors', async () => {
    vi.resetModules();
    const game = createInitialState({ ...NATION_PRESETS[0].setup, seed: 3404 });
    const actions = new Proxy({}, { get: () => vi.fn(() => ({ ok: true })) });

    vi.doMock('@/store/useGameStore', () => ({
      useGameStore: (selector: (state: Record<string, unknown>) => unknown) =>
        selector({ game, ...actions }),
    }));
    vi.doMock('@/store/useUiStore', () => ({
      useUiStore: (selector: (state: Record<string, unknown>) => unknown) =>
        selector({
          soundEnabled: true,
          sfxEnabled: true,
          sfxVolume: 0.65,
          bgmEnabled: true,
          bgmVolume: 0.35,
          reducedMotion: false,
          autoQuarterlyBriefing: true,
          settingsOpen: false,
          codexOpen: false,
          codexSearch: '',
          saveLoadOpen: false,
          advisorDialogOpen: false,
          hallOfFameOpen: false,
          tutorialOpen: false,
          tutorialDismissed: true,
          triggerStamp: vi.fn(),
          setSoundEnabled: vi.fn(),
          setSfxEnabled: vi.fn(),
          setSfxVolume: vi.fn(),
          setBgmEnabled: vi.fn(),
          setBgmVolume: vi.fn(),
          setReducedMotion: vi.fn(),
          setAutoQuarterlyBriefing: vi.fn(),
          setSettingsOpen: vi.fn(),
          openCodex: vi.fn(),
          closeCodex: vi.fn(),
          setCodexSearch: vi.fn(),
          setSaveLoadOpen: vi.fn(),
          setAdvisorDialogOpen: vi.fn(),
          setHallOfFameOpen: vi.fn(),
          openTutorial: vi.fn(),
          closeTutorial: vi.fn(),
          resetTutorialPref: vi.fn(),
        }),
    }));

    const { TopBar } = await import('@/components/layout/TopBar');
    const { SettingsDialog } = await import('@/components/screens/SettingsDialog');

    const topBarHtml = renderToStaticMarkup(createElement(TopBar));
    const settingsHtml = renderToStaticMarkup(createElement(SettingsDialog));

    expect(topBarHtml).toContain('Tắt âm thanh (Nhạc nền &amp; Hiệu ứng)');
    expect(typeof settingsHtml).toBe('string');
  }, 15000);
});
