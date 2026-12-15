import { create } from 'zustand';
import type { Effect } from '@/types';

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
const SOUND_ENABLED_KEY = 'quoc-gia-moi:sound-enabled';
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
  reducedMotion: boolean;
  selectedRegionId: string;
  hoveredOptionEffects: Effect[] | null;
  lastTurnSummary: LastTurnSummary | null;
  annualReportTurn: number | null;
  autoQuarterlyBriefing: boolean;
  quarterlyBriefing: QuarterlyBriefingData | null;
  codexOpen: boolean;
  codexSearch: string;
  saveLoadOpen: boolean;
  settingsOpen: boolean;
  advisorDialogOpen: boolean;
  hallOfFameOpen: boolean;
  tutorialOpen: boolean;
  tutorialDismissed: boolean;
  setDeskTab: (tab: DeskTab) => void;
  setMobileTab: (tab: MobileTab) => void;
  triggerStamp: (text: string, variant?: StampVariant, durationMs?: number) => void;
  clearStamp: () => void;
  toggleSound: () => void;
  setSoundEnabled: (enabled: boolean) => void;
  setReducedMotion: (reduced: boolean) => void;
  setSelectedRegionId: (id: string) => void;
  setHoveredOptionEffects: (effects: Effect[] | null) => void;
  setLastTurnSummary: (summary: LastTurnSummary | null) => void;
  openAnnualReport: (turn: number) => void;
  closeAnnualReport: () => void;
  setAutoQuarterlyBriefing: (enabled: boolean) => void;
  openQuarterlyBriefing: (data: QuarterlyBriefingData) => void;
  closeQuarterlyBriefing: () => void;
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
}

let stampSeq = 0;

export const useUiStore = create<UiStoreState>((set) => ({
  deskTab: 'urgent',
  mobileTab: 'desk',
  activeStamp: null,
  soundEnabled: readBoolPref(SOUND_ENABLED_KEY, true),
  reducedMotion: readBoolPref(REDUCED_MOTION_KEY, false),
  selectedRegionId: 'capitalRegion',
  hoveredOptionEffects: null,
  lastTurnSummary: null,
  annualReportTurn: null,
  autoQuarterlyBriefing: readBoolPref(QUARTERLY_BRIEFING_AUTO_KEY, true),
  quarterlyBriefing: null,
  codexOpen: false,
  codexSearch: '',
  saveLoadOpen: false,
  settingsOpen: false,
  advisorDialogOpen: false,
  hallOfFameOpen: false,
  tutorialOpen: !readBoolPref(TUTORIAL_DISMISSED_KEY, false),
  tutorialDismissed: readBoolPref(TUTORIAL_DISMISSED_KEY, false),

  setDeskTab: (deskTab) => set({ deskTab }),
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
      return { soundEnabled: next };
    }),
  setSoundEnabled: (enabled) => {
    writeBoolPref(SOUND_ENABLED_KEY, enabled);
    set({ soundEnabled: enabled });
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
}));
