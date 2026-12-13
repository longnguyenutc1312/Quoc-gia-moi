import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import { immer } from 'zustand/middleware/immer';
import type { GameState, GameStatus, MinistryId, NationSetup, TaxRates } from '@/types';
import { CONFLICT_MEMO_MAP } from '@/data';
import { clamp, round1, round2 } from '@/engine/core/math';
import { executePrintMoney } from '@/engine/economy/debt';
import { evaluateConditions } from '@/engine/events/conditions';
import { applyEffects } from '@/engine/events/effects';
import { computeDerivedModifiers } from '@/engine/modifiers';
import { enactPolicy as runEnactPolicy } from '@/engine/policies/policyTree';
import { createInitialState } from '@/engine/setup/createInitialState';
import { endTurn as runEndTurn } from '@/engine/turn/endTurn';

export interface EconomyBaseline {
  taxes: TaxRates;
  budget: Record<MinistryId, number>;
}

interface ActionResult {
  ok: boolean;
  error?: string;
}

interface GameStoreState {
  screen: GameStatus;
  game: GameState | null;
  turnStartEconomy: EconomyBaseline | null;
  startNewGame: (setup: NationSetup) => void;
  openSetup: () => void;
  returnToTitle: () => void;
  resumeSavedGame: () => void;
  setTaxRate: (key: keyof TaxRates, value: number) => void;
  setMinistryBudget: (ministry: MinistryId, pct: number) => void;
  printMoney: () => ActionResult;
  enactPolicy: (policyId: string) => ActionResult;
  resolveConflictMemo: (eventId: string, optionId: string) => ActionResult;
  endTurn: () => { completedYear: number | null };
  enableEndlessMode: () => void;
  resetAutosave: () => void;
}

function captureBaseline(game: GameState): EconomyBaseline {
  return {
    taxes: { ...game.economy.taxes },
    budget: { ...game.economy.budget },
  };
}

export const useGameStore = create<GameStoreState>()(
  persist(
    immer((set, get) => ({
      screen: 'title',
      game: null,
      turnStartEconomy: null,

      startNewGame: (setup) => {
        const initial = createInitialState(setup);
        set((draft) => {
          draft.game = initial;
          draft.turnStartEconomy = captureBaseline(initial);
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
            if (!draft.turnStartEconomy) {
              draft.turnStartEconomy = captureBaseline(draft.game);
            }
            draft.screen = draft.game.outcome ? draft.game.outcome.kind : 'playing';
          }
        });
      },

      setTaxRate: (key, value) => {
        set((draft) => {
          if (!draft.game) return;
          const max = key === 'vat' ? 0.35 : 0.7;
          draft.game.economy.taxes[key] = round2(clamp(value, 0.02, max));
        });
      },

      setMinistryBudget: (ministry, pct) => {
        set((draft) => {
          if (!draft.game) return;
          draft.game.economy.budget[ministry] = Math.round(clamp(pct, 0, 150));
        });
      },

      printMoney: () => {
        const current = get().game;
        if (!current) return { ok: false, error: 'Chưa có dữ liệu quốc gia.' };
        const derived = computeDerivedModifiers(current.setup);
        const res = executePrintMoney(current, derived);
        if (res.error) return { ok: false, error: res.error };

        set((draft) => {
          draft.game = res.state;
        });
        return { ok: true };
      },

      enactPolicy: (policyId) => {
        const current = get().game;
        if (!current) return { ok: false, error: 'Chưa có dữ liệu quốc gia.' };
        const res = runEnactPolicy(current, policyId);
        if (res.error) return { ok: false, error: res.error };

        set((draft) => {
          draft.game = res.state;
        });
        return { ok: true };
      },

      resolveConflictMemo: (eventId, optionId) => {
        const current = get().game;
        if (!current) return { ok: false, error: 'Chưa có dữ liệu quốc gia.' };

        const card = CONFLICT_MEMO_MAP[eventId];
        const option = card?.options.find((o) => o.id === optionId);
        if (!card || !option) {
          return { ok: false, error: 'Không tìm thấy phương án xử lý.' };
        }

        const pcCost = option.cost?.politicalCapital ?? 0;
        const cashCost = round1(
          (option.cost?.pctAnnualRevenue ?? 0) * current.economy.annualRevenueBaseline,
        );
        if (current.resources.politicalCapital < pcCost) {
          return { ok: false, error: `Cần ${pcCost} Vốn chính trị.` };
        }
        if (current.resources.treasury < cashCost) {
          return { ok: false, error: `Cần ${cashCost} tỷ Ngân sách.` };
        }

        let next = structuredClone(current);
        next.resources.politicalCapital = round1(next.resources.politicalCapital - pcCost);
        next.resources.treasury = round1(next.resources.treasury - cashCost);

        next = applyEffects(next, option.effects, { source: card.title });
        if (option.setupModifiers) {
          for (const mod of option.setupModifiers) {
            if (evaluateConditions(next, mod.when)) {
              next = applyEffects(next, mod.effects, { source: card.title });
            }
          }
        }

        next.events.hand = next.events.hand.filter((h) => h.eventId !== eventId);
        next.events.resolvedLog.push({
          eventId,
          optionId,
          turn: next.calendar.turn,
        });
        if (card.cooldown > 0) {
          next.events.cooldowns[eventId] = card.cooldown;
        }
        next.log = [
          {
            turn: next.calendar.turn,
            category: 'event' as const,
            text: `Phân xử "${card.title}": ${option.label}.`,
          },
          ...next.log,
        ].slice(0, 50);

        set((draft) => {
          draft.game = next;
        });
        return { ok: true };
      },

      endTurn: () => {
        const current = get().game;
        if (!current) return { completedYear: null };

        const wasQ4 = current.calendar.quarter === 4;
        const completedYear = wasQ4 ? current.calendar.year : null;
        const nextGame = runEndTurn(current);

        set((draft) => {
          draft.game = nextGame;
          draft.turnStartEconomy = captureBaseline(nextGame);
          if (nextGame.outcome) {
            draft.screen = nextGame.outcome.kind;
          }
        });

        return { completedYear };
      },

      enableEndlessMode: () => {
        set((draft) => {
          if (!draft.game) return;
          draft.game.calendar.endlessMode = true;
          draft.game.outcome = null;
          draft.game.status = 'playing';
          draft.screen = 'playing';
        });
      },

      resetAutosave: () => {
        set((draft) => {
          draft.game = null;
          draft.turnStartEconomy = null;
          draft.screen = 'title';
        });
      },
    })),
    {
      name: 'quoc-gia-moi:autosave',
      version: 2,
      partialize: (state) => ({
        game: state.game,
        turnStartEconomy: state.turnStartEconomy,
      }),
    },
  ),
);
