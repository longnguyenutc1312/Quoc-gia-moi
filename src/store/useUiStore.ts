import { create } from 'zustand';
import type { Effect } from '@/types';
import type { DecisionFallout } from '@/engine/events/cabinetDebate';

export type DeskTab =
  | 'urgent'
  | 'economy'
  | 'macroHub'
  | 'cabinet'
  | 'policies'
  | 'legislature'
  | 'security'
  | 'diplomacy'
  | 'newborn';
export type MobileTab = 'map' | 'desk' | 'institutions';
export type StampVariant = 'red' | 'blue';

export interface ActiveStamp {
  id: number;
  text: string;
  variant: StampVariant;
}

const TUTORIAL_DISMISSED_KEY = 'quoc-gia-moi:tutorial-dismissed';
const ONBOARDING_CHECKLIST_HIDDEN_KEY = 'quoc-gia-moi:onboarding-checklist-hidden';
const SOUND_ENABLED_KEY = 'quoc-gia-moi:sound-enabled';
const BGM_ENABLED_KEY = 'quoc-gia-moi:bgm-enabled';
const BGM_VOLUME_KEY = 'quoc-gia-moi:bgm-volume';
const SFX_VOLUME_KEY = 'quoc-gia-moi:sfx-volume';
const REDUCED_MOTION_KEY = 'quoc-gia-moi:reduced-motion';
const QUARTERLY_BRIEFING_AUTO_KEY = 'quoc-gia-moi:auto-quarterly-briefing';

function readBoolPref(key: string, fallback: boolean): boolean {
  if (typeof window === 'undefined' || !window.localStorage) return fallback;
  const val = window.localStorage.getItem(key);
  if (val === 'true') return true;
  if (val === 'false') return false;
  return fallback;
}

function writeBoolPref(key: string, val: boolean): void {
  if (typeof window === 'undefined' || !window.localStorage) return;
  window.localStorage.setItem(key, val ? 'true' : 'false');
}

function readNumPref(key: string, fallback: number): number {
  if (typeof window === 'undefined' || !window.localStorage) return fallback;
  const raw = window.localStorage.getItem(key);
  if (raw === null) return fallback;
  const parsed = Number(raw);
  if (!Number.isFinite(parsed)) return fallback;
  return Math.max(0, Math.min(1, parsed));
}

function writeNumPref(key: string, val: number): void {
  if (typeof window === 'undefined' || !window.localStorage) return;
  const clamped = Math.max(0, Math.min(1, val));
  window.localStorage.setItem(key, String(clamped));
}

export interface TurnSummaryHighlight {
  label: string;
  deltaText: string;
  positive: boolean;
}

export interface LastTurnSummary {
  turn: number;
  activatedPolicies: string[];
  highlights: TurnSummaryHighlight[];
}

export interface QuarterlyBriefingStatDelta {
  key: string;
  label: string;
  valueText: string;
  delta: number;
  deltaText: string;
}

export interface QuarterlyBriefingData {
  turn: number;
  quarterLabel: string;
  deltas: QuarterlyBriefingStatDelta[];
  activatedPolicies: string[];
  completedInfra: string[];
  drawnEvents: string[];
}

interface UiStoreState {
  deskTab: DeskTab;
  mobileTab: MobileTab;
  activeStamp: ActiveStamp | null;
  soundEnabled: boolean;
  sfxEnabled: boolean;
  sfxVolume: number;
  bgmEnabled: boolean;
  bgmVolume: number;
  reducedMotion: boolean;
  selectedRegionId: string;
  hoveredOptionEffects: Effect[] | null;
  lastTurnSummary: LastTurnSummary | null;
  annualReportTurn: number | null;
  autoQuarterlyBriefing: boolean;
  quarterlyBriefing: QuarterlyBriefingData | null;
  lastDecisionFallout: DecisionFallout | null;
  codexOpen: boolean;
  codexSearch: string;
  saveLoadOpen: boolean;
  settingsOpen: boolean;
  advisorDialogOpen: boolean;
  hallOfFameOpen: boolean;
  tutorialOpen: boolean;
  tutorialDismissed: boolean;
  onboardingChecklistHidden: boolean;
  visitedEconomyOrPolicy: boolean;
  setDeskTab: (tab: DeskTab) => void;
  setMobileTab: (tab: MobileTab) => void;
  triggerStamp: (text: string, variant?: StampVariant, durationMs?: number) => void;
  clearStamp: () => void;
  toggleSound: () => void;
  setSoundEnabled: (enabled: boolean) => void;
  setSfxEnabled: (enabled: boolean) => void;
  setSfxVolume: (volume: number) => void;
  toggleBgm: () => void;
  setBgmEnabled: (enabled: boolean) => void;
  setBgmVolume: (volume: number) => void;
  setReducedMotion: (reduced: boolean) => void;
  setSelectedRegionId: (id: string) => void;
  setHoveredOptionEffects: (effects: Effect[] | null) => void;
  setLastTurnSummary: (summary: LastTurnSummary | null) => void;
  openAnnualReport: (turn: number) => void;
  closeAnnualReport: () => void;
  setAutoQuarterlyBriefing: (enabled: boolean) => void;
  openQuarterlyBriefing: (data: QuarterlyBriefingData) => void;
  closeQuarterlyBriefing: () => void;
  setLastDecisionFallout: (fallout: DecisionFallout | null) => void;
  openCodex: (search?: string) => void;
  closeCodex: () => void;
  setCodexSearch: (search: string) => void;
  setSaveLoadOpen: (open: boolean) => void;
  setSettingsOpen: (open: boolean) => void;
  setAdvisorDialogOpen: (open: boolean) => void;
  setHallOfFameOpen: (open: boolean) => void;
  openTutorial: () => void;
  closeTutorial: (dontShowAgain?: boolean) => void;
  resetTutorialPref: () => void;
  hideOnboardingChecklist: () => void;
  resetOnboardingChecklist: () => void;
}

let stampSeq = 0;

export const useUiStore = create<UiStoreState>((set) => ({
  deskTab: 'urgent',
  mobileTab: 'desk',
  activeStamp: null,
  soundEnabled: readBoolPref(SOUND_ENABLED_KEY, true),
  sfxEnabled: readBoolPref(SOUND_ENABLED_KEY, true),
  sfxVolume: readNumPref(SFX_VOLUME_KEY, 0.65),
  bgmEnabled: readBoolPref(BGM_ENABLED_KEY, true),
  bgmVolume: readNumPref(BGM_VOLUME_KEY, 0.35),
  reducedMotion: readBoolPref(REDUCED_MOTION_KEY, false),
  selectedRegionId: 'capitalRegion',
  hoveredOptionEffects: null,
  lastTurnSummary: null,
  annualReportTurn: null,
  autoQuarterlyBriefing: readBoolPref(QUARTERLY_BRIEFING_AUTO_KEY, true),
  quarterlyBriefing: null,
  lastDecisionFallout: null,
  codexOpen: false,
  codexSearch: '',
  saveLoadOpen: false,
  settingsOpen: false,
  advisorDialogOpen: false,
  hallOfFameOpen: false,
  tutorialOpen: !readBoolPref(TUTORIAL_DISMISSED_KEY, false),
  tutorialDismissed: readBoolPref(TUTORIAL_DISMISSED_KEY, false),
  onboardingChecklistHidden: readBoolPref(ONBOARDING_CHECKLIST_HIDDEN_KEY, false),
  visitedEconomyOrPolicy: false,

  setDeskTab: (deskTab) =>
    set((s) => ({
      deskTab,
      visitedEconomyOrPolicy:
        s.visitedEconomyOrPolicy || deskTab === 'economy' || deskTab === 'policies',
    })),
  setMobileTab: (mobileTab) => set({ mobileTab }),

  triggerStamp: (text, variant = 'red', durationMs = 700) => {
    const id = ++stampSeq;
    set({ activeStamp: { id, text, variant } });
    if (typeof window !== 'undefined') {
      window.setTimeout(() => {
        set((state) => (state.activeStamp?.id === id ? { activeStamp: null } : state));
      }, durationMs);
    }
  },

  clearStamp: () => set({ activeStamp: null }),
  toggleSound: () =>
    set((s) => {
      const next = !s.soundEnabled;
      writeBoolPref(SOUND_ENABLED_KEY, next);
      return { soundEnabled: next, sfxEnabled: next };
    }),
  setSoundEnabled: (enabled) => {
    writeBoolPref(SOUND_ENABLED_KEY, enabled);
    set({ soundEnabled: enabled, sfxEnabled: enabled });
  },
  setSfxEnabled: (enabled) => {
    writeBoolPref(SOUND_ENABLED_KEY, enabled);
    set({ soundEnabled: enabled, sfxEnabled: enabled });
  },
  setSfxVolume: (volume) => {
    const clamped = Math.max(0, Math.min(1, volume));
    writeNumPref(SFX_VOLUME_KEY, clamped);
    set({ sfxVolume: clamped });
  },
  toggleBgm: () =>
    set((s) => {
      const next = !s.bgmEnabled;
      writeBoolPref(BGM_ENABLED_KEY, next);
      return { bgmEnabled: next };
    }),
  setBgmEnabled: (enabled) => {
    writeBoolPref(BGM_ENABLED_KEY, enabled);
    set({ bgmEnabled: enabled });
  },
  setBgmVolume: (volume) => {
    const clamped = Math.max(0, Math.min(1, volume));
    writeNumPref(BGM_VOLUME_KEY, clamped);
    set({ bgmVolume: clamped });
  },
  setReducedMotion: (reduced) => {
    writeBoolPref(REDUCED_MOTION_KEY, reduced);
    set({ reducedMotion: reduced });
  },
  setSelectedRegionId: (selectedRegionId) => set({ selectedRegionId }),
  setHoveredOptionEffects: (hoveredOptionEffects) => set({ hoveredOptionEffects }),
  setLastTurnSummary: (lastTurnSummary) => set({ lastTurnSummary }),
  openAnnualReport: (annualReportTurn) => set({ annualReportTurn }),
  closeAnnualReport: () => set({ annualReportTurn: null }),
  setAutoQuarterlyBriefing: (enabled) => {
    writeBoolPref(QUARTERLY_BRIEFING_AUTO_KEY, enabled);
    set({ autoQuarterlyBriefing: enabled });
  },
  openQuarterlyBriefing: (quarterlyBriefing) => set({ quarterlyBriefing }),
  closeQuarterlyBriefing: () => set({ quarterlyBriefing: null }),
  setLastDecisionFallout: (lastDecisionFallout) => set({ lastDecisionFallout }),
  openCodex: (search = '') => set({ codexOpen: true, codexSearch: search }),
  closeCodex: () => set({ codexOpen: false }),
  setCodexSearch: (codexSearch) => set({ codexSearch }),
  setSaveLoadOpen: (saveLoadOpen) => set({ saveLoadOpen }),
  setSettingsOpen: (settingsOpen) => set({ settingsOpen }),
  setAdvisorDialogOpen: (advisorDialogOpen) => set({ advisorDialogOpen }),
  setHallOfFameOpen: (hallOfFameOpen) => set({ hallOfFameOpen }),
  openTutorial: () => set({ tutorialOpen: true }),
  closeTutorial: (dontShowAgain = false) => {
    if (dontShowAgain) {
      writeBoolPref(TUTORIAL_DISMISSED_KEY, true);
    }
    set((s) => ({
      tutorialOpen: false,
      tutorialDismissed: dontShowAgain ? true : s.tutorialDismissed,
    }));
  },
  resetTutorialPref: () => {
    writeBoolPref(TUTORIAL_DISMISSED_KEY, false);
    set({ tutorialDismissed: false, tutorialOpen: true });
  },
  hideOnboardingChecklist: () => {
    writeBoolPref(ONBOARDING_CHECKLIST_HIDDEN_KEY, true);
    set({ onboardingChecklistHidden: true });
  },
  resetOnboardingChecklist: () => {
    writeBoolPref(ONBOARDING_CHECKLIST_HIDDEN_KEY, false);
    set({ onboardingChecklistHidden: false, visitedEconomyOrPolicy: false });
  },
}));
