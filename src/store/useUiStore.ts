import { create } from 'zustand';
import type { Effect } from '@/types';

export type DeskTab =
  | 'urgent'
  | 'economy'
  | 'policies'
  | 'legislature'
  | 'security'
  | 'diplomacy';
export type MobileTab = 'map' | 'desk' | 'institutions';
export type StampVariant = 'red' | 'blue';

export interface ActiveStamp {
  id: number;
  text: string;
  variant: StampVariant;
}

interface UiStoreState {
  deskTab: DeskTab;
  mobileTab: MobileTab;
  activeStamp: ActiveStamp | null;
  soundEnabled: boolean;
  selectedRegionId: string;
  hoveredOptionEffects: Effect[] | null;
  annualReportTurn: number | null;
  codexOpen: boolean;
  codexSearch: string;
  setDeskTab: (tab: DeskTab) => void;
  setMobileTab: (tab: MobileTab) => void;
  triggerStamp: (text: string, variant?: StampVariant, durationMs?: number) => void;
  clearStamp: () => void;
  toggleSound: () => void;
  setSelectedRegionId: (id: string) => void;
  setHoveredOptionEffects: (effects: Effect[] | null) => void;
  openAnnualReport: (turn: number) => void;
  closeAnnualReport: () => void;
  openCodex: (search?: string) => void;
  closeCodex: () => void;
  setCodexSearch: (search: string) => void;
}

let stampSeq = 0;

export const useUiStore = create<UiStoreState>((set) => ({
  deskTab: 'urgent',
  mobileTab: 'desk',
  activeStamp: null,
  soundEnabled: true,
  selectedRegionId: 'capitalRegion',
  hoveredOptionEffects: null,
  annualReportTurn: null,
  codexOpen: false,
  codexSearch: '',

  setDeskTab: (deskTab) => set({ deskTab }),
  setMobileTab: (mobileTab) => set({ mobileTab }),

  triggerStamp: (text, variant = 'red', durationMs = 950) => {
    stampSeq += 1;
    const currentId = stampSeq;
    set({ activeStamp: { id: currentId, text, variant } });
    if (typeof window !== 'undefined') {
      window.setTimeout(() => {
        set((s) => (s.activeStamp?.id === currentId ? { activeStamp: null } : s));
      }, durationMs);
    }
  },

  clearStamp: () => set({ activeStamp: null }),
  toggleSound: () => set((s) => ({ soundEnabled: !s.soundEnabled })),
  setSelectedRegionId: (selectedRegionId) => set({ selectedRegionId }),
  setHoveredOptionEffects: (hoveredOptionEffects) => set({ hoveredOptionEffects }),
  openAnnualReport: (annualReportTurn) => set({ annualReportTurn }),
  closeAnnualReport: () => set({ annualReportTurn: null }),
  openCodex: (search = '') => set({ codexOpen: true, codexSearch: search }),
  closeCodex: () => set({ codexOpen: false }),
  setCodexSearch: (codexSearch) => set({ codexSearch }),
}));
