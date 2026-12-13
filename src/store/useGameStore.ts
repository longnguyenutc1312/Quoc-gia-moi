import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import { immer } from 'zustand/middleware/immer';
import type {
  FactionId,
  GameState,
  GameStatus,
  MediaModelId,
  MinistryId,
  NationSetup,
  SpinId,
  TaxRates,
} from '@/types';
import { CONFLICT_MEMO_MAP } from '@/data';
import { launchAntiCorruptionCampaign, setRecruitmentModel } from '@/engine/bureaucracy';
import { clamp, round1, round2 } from '@/engine/core/math';
import { executePrintMoney } from '@/engine/economy/debt';
import { evaluateConditions } from '@/engine/events/conditions';
import { applyEffects } from '@/engine/events/effects';
import { appeaseFaction } from '@/engine/factions';
import {
  introduceBill,
  lobbyBill,
  passPreReview,
  voteOnBill,
  withdrawBill,
} from '@/engine/legislature/bills';
import { negotiateCoalition } from '@/engine/legislature/coalition';
import { amendConstitution, toggleStateOfEmergency, type AmendmentKind } from '@/engine/legislature/constitution';
import { packCourt, respondToCourtRuling, useLawfare } from '@/engine/legislature/court';
import type { ElectionResult } from '@/engine/legislature/elections';
import { applyGerrymandering, triggerSnapElection } from '@/engine/legislature/parliament';
import { chooseMediaSpin, setMediaModel } from '@/engine/media';
import { computeDerivedModifiers } from '@/engine/modifiers';
import { createInitialState } from '@/engine/setup/createInitialState';
import { endTurn as runEndTurn } from '@/engine/turn/endTurn';
import { checkOutcome } from '@/engine/victory';

export interface EconomyBaseline {
  taxes: TaxRates;
  budget: Record<MinistryId, number>;
}

interface ActionResult {
  ok: boolean;
  error?: string;
  passed?: boolean;
  verdict?: 'constitutional' | 'unconstitutional';
}

interface GameStoreState {
  screen: GameStatus;
  game: GameState | null;
  turnStartEconomy: EconomyBaseline | null;
  lastElectionResult: ElectionResult | null;
  startNewGame: (setup: NationSetup) => void;
  openSetup: () => void;
  returnToTitle: () => void;
  resumeSavedGame: () => void;
  setTaxRate: (key: keyof TaxRates, value: number) => void;
  setMinistryBudget: (ministry: MinistryId, pct: number) => void;
  printMoney: () => ActionResult;
  enactPolicy: (policyId: string, viaExecutiveOrder?: boolean) => ActionResult;
  passBillPreReview: (billId: string) => ActionResult;
  lobbyBill: (
    billId: string,
    method: 'pc' | 'concession' | 'promise',
    promiseTarget?: MinistryId,
  ) => ActionResult;
  voteBill: (billId: string) => ActionResult;
  withdrawBill: (billId: string) => ActionResult;
  respondToRuling: (billId: string, response: 'accept' | 'amend' | 'pressure') => ActionResult;
  packCourt: () => ActionResult;
  useLawfare: (partyId: string) => ActionResult;
  toggleEmergency: (active: boolean) => ActionResult;
  amendConstitution: (kind: AmendmentKind) => ActionResult;
  callSnapElection: () => ActionResult;
  toggleGerrymandering: () => ActionResult;
  negotiateCoalition: (partyId: string, promiseMinistry?: MinistryId) => ActionResult;
  setRecruitment: (model: 'meritocracy' | 'patronage') => ActionResult;
  launchAntiCorruption: (intensity: 'moderate' | 'extreme') => ActionResult;
  setMediaModel: (model: MediaModelId) => ActionResult;
  chooseSpin: (spin: SpinId) => ActionResult;
  appeaseFaction: (factionId: FactionId) => ActionResult;
  clearLastElectionResult: () => void;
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
      lastElectionResult: null,

      startNewGame: (setup) => {
        const initial = createInitialState(setup);
        set((draft) => {
          draft.game = initial;
          draft.turnStartEconomy = captureBaseline(initial);
          draft.lastElectionResult = null;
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

      enactPolicy: (policyId, viaExecutiveOrder = false) => {
        const current = get().game;
        if (!current) return { ok: false, error: 'Chưa có dữ liệu quốc gia.' };
        const res = introduceBill(current, policyId, { viaExecutiveOrder });
        if (res.error) return { ok: false, error: res.error };

        set((draft) => {
          draft.game = res.state;
        });
        return { ok: true };
      },

      passBillPreReview: (billId) => {
        const current = get().game;
        if (!current) return { ok: false, error: 'Chưa có dữ liệu quốc gia.' };
        const res = passPreReview(current, billId);
        if (res.error) return { ok: false, error: res.error };
        set((draft) => {
          draft.game = res.state;
        });
        return { ok: true };
      },

      lobbyBill: (billId, method, promiseTarget) => {
        const current = get().game;
        if (!current) return { ok: false, error: 'Chưa có dữ liệu quốc gia.' };
        const res = lobbyBill(current, billId, method, promiseTarget);
        if (res.error) return { ok: false, error: res.error };
        set((draft) => {
          draft.game = res.state;
        });
        return { ok: true };
      },

      voteBill: (billId) => {
        const current = get().game;
        if (!current) return { ok: false, error: 'Chưa có dữ liệu quốc gia.' };
        const res = voteOnBill(current, billId);
        if (res.error) return { ok: false, error: res.error };
        const updatedBill = res.state.legislature.bills.find((b) => b.id === billId);
        const verdict = updatedBill?.stage === 'court' ? 'unconstitutional' : 'constitutional';
        set((draft) => {
          draft.game = res.state;
        });
        return { ok: true, passed: res.passed, verdict };
      },

      withdrawBill: (billId) => {
        const current = get().game;
        if (!current) return { ok: false, error: 'Chưa có dữ liệu quốc gia.' };
        const res = withdrawBill(current, billId);
        if (res.error) return { ok: false, error: res.error };
        set((draft) => {
          draft.game = res.state;
        });
        return { ok: true };
      },

      respondToRuling: (billId, response) => {
        const current = get().game;
        if (!current) return { ok: false, error: 'Chưa có dữ liệu quốc gia.' };
        const res = respondToCourtRuling(current, billId, response);
        if (res.error) return { ok: false, error: res.error };
        set((draft) => {
          draft.game = res.state;
        });
        return { ok: true };
      },

      packCourt: () => {
        const current = get().game;
        if (!current) return { ok: false, error: 'Chưa có dữ liệu quốc gia.' };
        const res = packCourt(current);
        if (res.error) return { ok: false, error: res.error };
        set((draft) => {
          draft.game = res.state;
        });
        return { ok: true };
      },

      useLawfare: (partyId) => {
        const current = get().game;
        if (!current) return { ok: false, error: 'Chưa có dữ liệu quốc gia.' };
        const res = useLawfare(current, partyId);
        if (res.error) return { ok: false, error: res.error };
        set((draft) => {
          draft.game = res.state;
        });
        return { ok: true };
      },

      toggleEmergency: (active) => {
        const current = get().game;
        if (!current) return { ok: false, error: 'Chưa có dữ liệu quốc gia.' };
        const res = toggleStateOfEmergency(current, active);
        if (res.error) return { ok: false, error: res.error };
        set((draft) => {
          draft.game = res.state;
        });
        return { ok: true };
      },

      amendConstitution: (kind) => {
        const current = get().game;
        if (!current) return { ok: false, error: 'Chưa có dữ liệu quốc gia.' };
        const res = amendConstitution(current, kind);
        if (res.error) return { ok: false, error: res.error };
        set((draft) => {
          draft.game = res.state;
        });
        return { ok: true };
      },

      callSnapElection: () => {
        const current = get().game;
        if (!current) return { ok: false, error: 'Chưa có dữ liệu quốc gia.' };
        const res = triggerSnapElection(current);
        if (res.error) return { ok: false, error: res.error };
        let nextState = res.state;
        if (res.outcome?.playerLostElection) {
          const outcome = checkOutcome(nextState, { playerLostElection: true });
          if (outcome) {
            nextState.outcome = outcome;
            nextState.status = outcome.kind;
          }
        }
        set((draft) => {
          draft.game = nextState;
          draft.lastElectionResult = res.outcome?.result ?? null;
          if (nextState.outcome) {
            draft.screen = nextState.outcome.kind;
          }
        });
        return { ok: true };
      },

      toggleGerrymandering: () => {
        const current = get().game;
        if (!current) return { ok: false, error: 'Chưa có dữ liệu quốc gia.' };
        const res = applyGerrymandering(current);
        if (res.error) return { ok: false, error: res.error };
        set((draft) => {
          draft.game = res.state;
        });
        return { ok: true };
      },

      negotiateCoalition: (partyId, promiseMinistry) => {
        const current = get().game;
        if (!current) return { ok: false, error: 'Chưa có dữ liệu quốc gia.' };
        const res = negotiateCoalition(current, partyId, promiseMinistry);
        if (res.error) return { ok: false, error: res.error };
        set((draft) => {
          draft.game = res.state;
        });
        return { ok: true };
      },

      setRecruitment: (model) => {
        const current = get().game;
        if (!current) return { ok: false, error: 'Chưa có dữ liệu quốc gia.' };
        const res = setRecruitmentModel(current, model);
        if (res.error) return { ok: false, error: res.error };
        set((draft) => {
          draft.game = res.state;
        });
        return { ok: true };
      },

      launchAntiCorruption: (intensity) => {
        const current = get().game;
        if (!current) return { ok: false, error: 'Chưa có dữ liệu quốc gia.' };
        const res = launchAntiCorruptionCampaign(current, intensity);
        if (res.error) return { ok: false, error: res.error };
        set((draft) => {
          draft.game = res.state;
        });
        return { ok: true };
      },

      setMediaModel: (model) => {
        const current = get().game;
        if (!current) return { ok: false, error: 'Chưa có dữ liệu quốc gia.' };
        const res = setMediaModel(current, model);
        if (res.error) return { ok: false, error: res.error };
        set((draft) => {
          draft.game = res.state;
        });
        return { ok: true };
      },

      chooseSpin: (spin) => {
        const current = get().game;
        if (!current) return { ok: false, error: 'Chưa có dữ liệu quốc gia.' };
        const res = chooseMediaSpin(current, spin);
        if (res.error) return { ok: false, error: res.error };
        set((draft) => {
          draft.game = res.state;
        });
        return { ok: true };
      },

      appeaseFaction: (factionId) => {
        const current = get().game;
        if (!current) return { ok: false, error: 'Chưa có dữ liệu quốc gia.' };
        const res = appeaseFaction(current, factionId);
        if (res.error) return { ok: false, error: res.error };
        set((draft) => {
          draft.game = res.state;
        });
        return { ok: true };
      },

      clearLastElectionResult: () => {
        set((draft) => {
          draft.lastElectionResult = null;
        });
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
