import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import { immer } from 'zustand/middleware/immer';
import type { GameState, GameStatus, NationSetup } from '@/types';
import { createInitialState } from '@/engine/setup/createInitialState';
import { endTurn as runEndTurn } from '@/engine/turn/endTurn';

interface GameStoreState {
  screen: GameStatus;
  game: GameState | null;
  startNewGame: (setup: NationSetup) => void;
  openSetup: () => void;
  returnToTitle: () => void;
  resumeSavedGame: () => void;
  endTurn: () => void;
  enableEndlessMode: () => void;
  resetAutosave: () => void;
}

export const useGameStore = create<GameStoreState>()(
  persist(
    immer((set) => ({
      screen: 'title',
      game: null,

      startNewGame: (setup) => {
        const initial = createInitialState(setup);
        set((draft) => {
          draft.game = initial;
          draft.screen = 'playing';
        });
      },

      openSetup: () => {
        set((draft) => {
          draft.screen = 'setup';
        });
      },

      returnToTitle: () => {
        set((draft) => {
          draft.screen = 'title';
        });
      },

      resumeSavedGame: () => {
        set((draft) => {
          if (draft.game) {
            draft.screen = 'playing';
          }
        });
      },

      endTurn: () => {
        set((draft) => {
          if (!draft.game) return;
          draft.game = runEndTurn(draft.game);
        });
      },

      enableEndlessMode: () => {
        set((draft) => {
          if (!draft.game) return;
          draft.game.calendar.endlessMode = true;
        });
      },

      resetAutosave: () => {
        set((draft) => {
          draft.game = null;
          draft.screen = 'title';
        });
      },
    })),
    {
      name: 'quoc-gia-moi:autosave',
      version: 1,
      partialize: (state) => ({
        game: state.game,
      }),
    },
  ),
);
