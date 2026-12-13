import { create } from 'zustand';

export type DeskTab = 'urgent' | 'memos' | 'bills';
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
  setDeskTab: (tab: DeskTab) => void;
  setMobileTab: (tab: MobileTab) => void;
  triggerStamp: (text: string, variant?: StampVariant, durationMs?: number) => void;
  clearStamp: () => void;
  toggleSound: () => void;
  setSelectedRegionId: (id: string) => void;
}

let stampSeq = 0;

export const useUiStore = create<UiStoreState>((set) => ({
  deskTab: 'urgent',
  mobileTab: 'desk',
  activeStamp: null,
  soundEnabled: true,
  selectedRegionId: 'capitalRegion',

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
}));
