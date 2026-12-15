import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import { immer } from 'zustand/middleware/immer';
import type {
  DynastyTransitionMode,
  AiLaborPolicy,
  AiRegulation,
  DigitalCurrency,
  EnergyMixId,
  ExileAllocations,
  ExileRestorationPath,
  FactionId,
  GameState,
  GameStatus,
  HousingPolicy,
  InfraProjectId,
  MacroPolicyLevers,
  MediaModelId,
  MilitaryState,
  MinistryId,
  NationSetup,
  PoliceState,
  PppModelId,
  SpinId,
  TaxRates,
  WelfareModelId,
  Bureaucracy,
} from '@/types';
import { ensurePhase6State } from '@/engine/economy/phase6Defaults';
import { startInfraProject } from '@/engine/economy/infrastructure';
import { appointMinister, dismissMinister } from '@/engine/cabinet/appoint';
import { canEnterExile, enterExileMode } from '@/engine/exile/exileInit';
import { normalizeExileAllocations } from '@/engine/exile/exileTurn';
import { executeRestoration } from '@/engine/exile/restoration';
import { buildLegacyRecord, saveLegacyRecord } from '@/engine/legacy/archetypes';
import { startNextGeneration } from '@/engine/legacy/dynasty';
import { applyToOrganization, requestImfBailout } from '@/engine/diplomacy/organizations';
import { requestRecognition } from '@/engine/diplomacy/recognition';
import { improveNationRelation, toggleHedging } from '@/engine/diplomacy/relations';
import { negotiateSanctionRelief } from '@/engine/diplomacy/sanctions';
import { setSoftPowerProgram, toggleAntiCoercionInstrument, type SoftPowerProgram } from '@/engine/diplomacy/softPower';
import { activateDoctrineSkill, switchForeignDoctrine } from '@/engine/diplomacy/doctrines';
import { dismissAdvisor, hireAdvisor } from '@/engine/advisor/advisorEngine';
import { computeRivalReaction, negotiateTreaty, ratifyTreaty, startSummit } from '@/engine/diplomacy/summits';
import { resolveEventCard } from '@/engine/events/deck';
import { asEventOption, getContextualEventOptions } from '@/engine/events/dynamicOptions';
import { createDecisionFallout, implementCabinetDebate, type CabinetDebateAction } from '@/engine/events/cabinetDebate';
import { chooseCitizenshipPolicy } from '@/engine/newborn/citizenship';
import {
  selectCurrencyRegime,
  toggleGrayEconomy,
  type NewbornCurrencyRegime,
} from '@/engine/newborn/currency';
import {
  joinSoftRecognitionOrg,
  launchUnMembershipBid,
  type SoftRecognitionOrg,
} from '@/engine/newborn/montevideo';
import {
  counterHallsteinCampaign,
  runCheckbookDiplomacy,
  seekSuperpowerPatron,
} from '@/engine/newborn/motherState';
import {
  negotiateSuccession,
  renegotiateTreaty,
  type SuccessionTreatyMeta,
} from '@/engine/newborn/succession';
import { migrateSaveData } from '@/engine/save/migrations';
import { handleRegionSecession } from '@/engine/regions';
import { adjustIntelPower, replaceIntelDirector } from '@/engine/security/intelligence';
import { setMilitaryDoctrine } from '@/engine/security/military';
import { setPoliceModel } from '@/engine/security/police';
import { negotiateCeasefire } from '@/engine/security/war';
import { ensureWarfareState, setWarfareLogistics as updateWarfareLogistics, startRegionalWar as beginRegionalWar } from '@/engine/warfare/warfareEngine';
import { resolvePeaceConference as applyPeaceConference, setOccupationPolicy as applyOccupationPolicy } from '@/engine/warfare/peaceConference';
import type { CoinPolicy, LogisticsInput, PeaceOption, StartWarInput } from '@/engine/warfare/types';
import { toggleCyberDefense } from '@/engine/security/cyberDefense';
import { launchAntiCorruptionCampaign, setRecruitmentModel } from '@/engine/bureaucracy';
import { clamp, round2 } from '@/engine/core/math';
import { executePrintMoney } from '@/engine/economy/debt';
import { activateSovereignWealthFund as activateSwf, emergencySovereignWealthWithdrawal as withdrawSwf } from '@/engine/economy/resourcesClimate';
import { applyUnicornAction, type UnicornActionType } from '@/engine/economy/unicorns';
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
import { applyRegimeTransitionStep, beginRegimeTransition } from '@/engine/legislature/regimeTransition';
import { chooseMediaSpin, setMediaModel } from '@/engine/media';
import { computeDerivedModifiers } from '@/engine/modifiers';
import { createInitialState } from '@/engine/setup/createInitialState';
import { endTurn as runEndTurn } from '@/engine/turn/endTurn';
import { checkOutcome } from '@/engine/victory';
import { EVENT_MAP } from '@/data';
import { useUiStore } from '@/store/useUiStore';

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
  setStateCapture: (value: number) => void;
  setAntiCorruptionModel: (model: NonNullable<Bureaucracy['antiCorruptionModel']>) => void;
  toggleCompetitiveCivilPay: () => void;
  setGlobalMinTax: (choice: NonNullable<GameState['economy']['globalMinTax']>) => void;
  setShadowEconomy: (value: number) => void;
  launchAntiCorruption: (intensity: 'moderate' | 'extreme') => ActionResult;
  setMediaModel: (model: MediaModelId) => ActionResult;
  chooseSpin: (spin: SpinId) => ActionResult;
  appeaseFaction: (factionId: FactionId) => ActionResult;
  clearLastElectionResult: () => void;
  resolveEvent: (eventId: string, optionId: string) => ActionResult;
  resolveContextualEvent: (eventId: string, optionId: string) => ActionResult;
  resolveCabinetDebate: (eventId: string, optionId: string, action: CabinetDebateAction) => ActionResult;
  resolveConflictMemo: (eventId: string, optionId: string) => ActionResult;
  setMilitaryDoctrine: (doctrine: MilitaryState['doctrine']) => ActionResult;
  setPoliceModel: (model: PoliceState['model']) => ActionResult;
  adjustIntelPower: (delta: number) => ActionResult;
  replaceIntelDirector: () => ActionResult;
  negotiateCeasefire: () => ActionResult;
  startRegionalWar: (input: StartWarInput) => ActionResult;
  setWarfareLogistics: (input: LogisticsInput) => ActionResult;
  resolvePeaceConference: (option: PeaceOption, opponentAccepted?: boolean) => ActionResult;
  setOccupationPolicy: (regionId: string, policy: CoinPolicy) => ActionResult;
  handleRegionSecession: (
    regionId: string,
    action: 'crackdown' | 'autonomy' | 'referendum',
  ) => ActionResult & { seceded?: boolean };
  improveNationRelation: (nationId: string) => ActionResult;
  requestNationRecognition: (nationId: string) => ActionResult;
  applyOrganization: (orgId: string) => ActionResult;
  requestImfBailout: () => ActionResult;
  toggleHedging: () => ActionResult;
  negotiateSanctionRelief: (sanctionId: string) => ActionResult;
  setSoftPowerProgram: (program: SoftPowerProgram | null) => ActionResult;
  toggleAntiCoercionInstrument: () => ActionResult;
  switchForeignDoctrine: (doctrine: import('@/types').ForeignDoctrineId) => ActionResult;
  activateDoctrineSkill: () => ActionResult;
  hireAdvisor: (advisorId: string) => ActionResult;
  dismissAdvisor: (method: 'amicable' | 'abrupt') => ActionResult;
  startSummit: (nationId: string, role: import('@/types').SummitRole, level: import('@/types').VisitLevel) => ActionResult;
  negotiateSummitTreaty: (treatyId: import('@/types').TreatyId, strategy: import('@/types').TreatyStrategy) => ActionResult;
  resolveSummitRivalReaction: () => ActionResult;
  ratifySummitTreaty: (opts: Parameters<typeof ratifyTreaty>[1]) => ActionResult;
  toggleCyberDefense: () => ActionResult;
  joinSoftOrg: (orgId: SoftRecognitionOrg['id']) => ActionResult;
  bidUnMembership: () => ActionResult & { admitted?: boolean };
  negotiateAustravaSuccession: (debtSharePct: number, honorBorderTreaty: boolean) => ActionResult;
  renegotiateSuccessionTreaty: (treatyId: SuccessionTreatyMeta['id']) => ActionResult;
  changeCurrencyRegime: (regime: NewbornCurrencyRegime) => ActionResult;
  toggleGrayEconomyMode: () => ActionResult;
  setCitizenshipPolicy: (policy: 'zeroOption' | 'screening') => ActionResult;
  doCheckbookDiplomacy: (targetNationId: string) => ActionResult;
  requestPatron: (superpowerId: 'valeria' | 'korsakov') => ActionResult;
  breakHallstein: () => ActionResult;
  beginRegimeTransition: (direction: 'backsliding' | 'democratization') => ActionResult;
  advanceRegimeTransition: (step: 2 | 3 | 4, strategy?: 'personnel' | 'bypass' | 'compromise') => ActionResult;
  // Phase 6: Đòn bẩy Vĩ mô, Công nghiệp, Dân số & Tài nguyên/Năng lượng
  setInterestRate: (rate: number) => void;
  setExchangeRate: (rate: number) => void;
  setProgramSpending: (
    key: keyof MacroPolicyLevers['programSpending'],
    value: number,
  ) => void;
  setTechTransfer: (val: 0 | 1) => void;
  setAntitrust: (val: number) => void;
  setAiRegulation: (value: AiRegulation) => void;
  setAiLaborPolicy: (value: AiLaborPolicy) => void;
  setDigitalCurrency: (value: DigitalCurrency) => void;
  setRetireAge: (age: number) => void;
  setImmigrationPolicy: (val: number) => void;
  setHousingPolicy: (policy: HousingPolicy) => void;
  setWelfareModel: (model: WelfareModelId) => void;
  startInfrastructureProject: (projectId: InfraProjectId, model: PppModelId) => ActionResult;
  setResExploit: (val: number) => void;
  setEnergyMix: (mix: EnergyMixId) => void;
  setEnergyImport: (val: number) => void;
  activateSovereignWealthFund: () => ActionResult;
  emergencySovereignWealthWithdrawal: () => ActionResult;
  // Phase 7: Nội các Có Cái tôi (Cabinet AI)
  interactUnicorn: (
    companyId: string,
    action: UnicornActionType,
  ) => ActionResult & { message?: string };
  appointCabinetMinister: (ministry: MinistryId, candidateId: string) => ActionResult;
  dismissCabinetMinister: (
    ministry: MinistryId,
    mode: 'normal' | 'scapegoat',
    replacementId?: string,
  ) => ActionResult;
  // Phase 8: Chính phủ Lưu vong & Chơi Nối tiếp (Dynasty)
  enterExile: () => ActionResult;
  setExileAllocation: (allocations: Partial<ExileAllocations>) => void;
  restoreFromExile: (path: ExileRestorationPath) => ActionResult;
  startDynasty: (mode?: DynastyTransitionMode) => ActionResult;
  loadGameState: (state: GameState) => void;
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
        const initial = ensureWarfareState(createInitialState(setup));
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

      setStateCapture: (value) => {
        const current = get().game;
        if (!current) return;
        const hydrated = ensurePhase6State(current);
        hydrated.bureaucracy.stateCapture = round2(clamp(value, 0, 100));
        set((draft) => { draft.game = hydrated; });
      },

      setAntiCorruptionModel: (model) => {
        const current = get().game;
        if (!current) return;
        const hydrated = ensurePhase6State(current);
        hydrated.bureaucracy.antiCorruptionModel = model;
        set((draft) => { draft.game = hydrated; });
      },

      toggleCompetitiveCivilPay: () => {
        const current = get().game;
        if (!current) return;
        const hydrated = ensurePhase6State(current);
        hydrated.bureaucracy.competitiveCivilPay = !hydrated.bureaucracy.competitiveCivilPay;
        set((draft) => { draft.game = hydrated; });
      },

      setGlobalMinTax: (choice) => {
        const current = get().game;
        if (!current) return;
        const hydrated = ensurePhase6State(current);
        hydrated.economy.globalMinTax = choice;
        set((draft) => { draft.game = hydrated; });
      },

      setShadowEconomy: (value) => {
        const current = get().game;
        if (!current) return;
        const hydrated = ensurePhase6State(current);
        hydrated.economy.shadowEconomy = round2(clamp(value, 0, 100));
        set((draft) => { draft.game = hydrated; });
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

      resolveEvent: (eventId, optionId) => {
        const current = get().game;
        if (!current) return { ok: false, error: 'Chưa có dữ liệu quốc gia.' };
        const res = resolveEventCard(current, eventId, optionId);
        if (!res.ok) return { ok: false, error: res.error };
        if (res.state.outcome && !res.state.legacy) {
          res.state.legacy = buildLegacyRecord(res.state);
          saveLegacyRecord(res.state.legacy);
        }
        set((draft) => {
          draft.game = res.state;
          if (res.state.outcome) draft.screen = res.state.outcome.kind;
        });
        const card = EVENT_MAP[eventId];
        if (card) useUiStore.getState().setLastDecisionFallout(createDecisionFallout(current, res.state, card, optionId));
        return { ok: true };
      },

      resolveContextualEvent: (eventId, optionId) => {
        const current = get().game;
        if (!current) return { ok: false, error: 'Chưa có dữ liệu quốc gia.' };
        const card = EVENT_MAP[eventId];
        if (!card || !current.events.hand.some((item) => item.eventId === eventId)) {
          return { ok: false, error: 'Không tìm thấy thẻ sự kiện đang chờ xử lý.' };
        }
        const contextual = getContextualEventOptions(current, card).find((option) => option.id === optionId);
        if (!contextual && !card.options.some((option) => option.id === optionId)) return { ok: false, error: 'Phương án không hợp lệ.' };
        if (contextual && !contextual.unlocked) return { ok: false, error: contextual.lockReason ?? 'Phương án hiện đang bị khóa.' };
        if (contextual?.action === 'delay') {
          if (current.events.flags[`contextualDelayUsed:${eventId}`] === true) {
            return { ok: false, error: 'Thẻ này đã được trì hoãn một lần.' };
          }
          if (current.resources.politicalCapital < 3) return { ok: false, error: 'Cần 3 Vốn CT để trì hoãn thẻ.' };
          const next = structuredClone(current);
          next.resources.politicalCapital = round2(next.resources.politicalCapital - 3);
          next.events.flags[`contextualDelayUsed:${eventId}`] = true;
          next.events.hand = next.events.hand.filter((item) => item.eventId !== eventId);
          next.events.scheduledEvents ??= [];
          next.events.scheduledEvents.push({ eventId, triggerTurn: next.calendar.turn + 1 });
          next.log = [{ turn: next.calendar.turn, category: 'event' as const, text: `Đã trì hoãn “${card.title}” một Quý, chi 3 Vốn CT.` }, ...next.log].slice(0, 50);
          set((draft) => { draft.game = next; });
          return { ok: true };
        }
        const contextualCard = contextual
          ? { ...card, options: [...card.options, asEventOption(contextual)] }
          : card;
        const res = resolveEventCard(current, eventId, optionId, { [eventId]: contextualCard });
        if (!res.ok) return { ok: false, error: res.error };
        if (res.state.outcome && !res.state.legacy) {
          res.state.legacy = buildLegacyRecord(res.state);
          saveLegacyRecord(res.state.legacy);
        }
        set((draft) => {
          draft.game = res.state;
          if (res.state.outcome) draft.screen = res.state.outcome.kind;
        });
        useUiStore.getState().setLastDecisionFallout(createDecisionFallout(current, res.state, contextualCard, optionId));
        return { ok: true };
      },

      resolveCabinetDebate: (eventId, optionId, action) => {
        const current = get().game;
        if (!current) return { ok: false, error: 'Chưa có dữ liệu quốc gia.' };
        const card = EVENT_MAP[eventId];
        if (!card || !current.events.hand.some((item) => item.eventId === eventId)) return { ok: false, error: 'Không tìm thấy thẻ sự kiện đang chờ xử lý.' };
        const contextual = getContextualEventOptions(current, card).find((option) => option.id === optionId);
        const selectedBaseId = contextual?.delegatedOptionId ?? optionId;
        if (!contextual && !card.options.some((option) => option.id === selectedBaseId)) return { ok: false, error: 'Phương án tranh luận không hợp lệ.' };
        if (contextual && !contextual.unlocked) return { ok: false, error: contextual.lockReason ?? 'Phương án hiện đang bị khóa.' };
        if (contextual?.action === 'delay') return { ok: false, error: 'Không thể trì hoãn thẻ trong lúc đang triển khai tranh luận Nội các.' };
        const resolutionCard = contextual
          ? { ...card, options: [...card.options, asEventOption(contextual)] }
          : card;
        const result = implementCabinetDebate(current, resolutionCard, contextual?.delegatedOptionId ?? optionId, action);
        const resolved = resolveEventCard(result.state, eventId, optionId, { [eventId]: resolutionCard });
        if (!resolved.ok) return { ok: false, error: resolved.error };
        if (resolved.state.outcome && !resolved.state.legacy) {
          resolved.state.legacy = buildLegacyRecord(resolved.state);
          saveLegacyRecord(resolved.state.legacy);
        }
        set((draft) => {
          draft.game = resolved.state;
          if (resolved.state.outcome) draft.screen = resolved.state.outcome.kind;
        });
        useUiStore.getState().setLastDecisionFallout(createDecisionFallout(current, resolved.state, resolutionCard, optionId));
        return { ok: true };
      },

      resolveConflictMemo: (eventId, optionId) => {
        return get().resolveEvent(eventId, optionId);
      },

      setMilitaryDoctrine: (doctrine) => {
        const current = get().game;
        if (!current) return { ok: false, error: 'Chưa có dữ liệu quốc gia.' };
        const res = setMilitaryDoctrine(current, doctrine);
        if (!res.ok) return { ok: false, error: res.error };
        set((draft) => {
          draft.game = res.state;
        });
        return { ok: true };
      },

      setPoliceModel: (model) => {
        const current = get().game;
        if (!current) return { ok: false, error: 'Chưa có dữ liệu quốc gia.' };
        const res = setPoliceModel(current, model);
        if (!res.ok) return { ok: false, error: res.error };
        set((draft) => {
          draft.game = res.state;
        });
        return { ok: true };
      },

      adjustIntelPower: (delta) => {
        const current = get().game;
        if (!current) return { ok: false, error: 'Chưa có dữ liệu quốc gia.' };
        const res = adjustIntelPower(current, delta);
        if (!res.ok) return { ok: false, error: res.error };
        set((draft) => {
          draft.game = res.state;
        });
        return { ok: true };
      },

      replaceIntelDirector: () => {
        const current = get().game;
        if (!current) return { ok: false, error: 'Chưa có dữ liệu quốc gia.' };
        const res = replaceIntelDirector(current);
        if (!res.ok) return { ok: false, error: res.error };
        set((draft) => {
          draft.game = res.state;
        });
        return { ok: true };
      },

      negotiateCeasefire: () => {
        const current = get().game;
        if (!current) return { ok: false, error: 'Chưa có dữ liệu quốc gia.' };
        const res = negotiateCeasefire(current);
        if (!res.ok) return { ok: false, error: res.error };
        set((draft) => {
          draft.game = res.state;
        });
        return { ok: true };
      },

      startRegionalWar: (input) => {
        const current = get().game;
        if (!current) return { ok: false, error: 'Chưa có dữ liệu quốc gia.' };
        if (ensureWarfareState(structuredClone(current)).warfare.phase !== 'peace') return { ok: false, error: 'Đang có chiến dịch hoặc chưa kết thúc quản trị hậu chiến.' };
        set((draft) => { if (draft.game) draft.game = beginRegionalWar(draft.game, input); });
        return { ok: true };
      },
      setWarfareLogistics: (input) => {
        const current = get().game;
        if (!current) return { ok: false, error: 'Chưa có dữ liệu quốc gia.' };
        if (ensureWarfareState(structuredClone(current)).warfare.phase !== 'front') return { ok: false, error: 'Chỉ có thể điều phối hậu cần khi đang có chiến sự.' };
        set((draft) => { if (draft.game) draft.game = updateWarfareLogistics(draft.game, input); });
        return { ok: true };
      },
      resolvePeaceConference: (option, opponentAccepted = false) => {
        const current = get().game;
        if (!current) return { ok: false, error: 'Chưa có dữ liệu quốc gia.' };
        const war = ensureWarfareState(structuredClone(current)).warfare;
        if (war.phase !== 'peaceConference') return { ok: false, error: 'Hội nghị hòa bình chưa được mở.' };
        if (option === 'landForConcessions' && !opponentAccepted) return { ok: false, error: 'Đối phương chưa chấp thuận hiệp ước.' };
        set((draft) => { if (draft.game) draft.game = applyPeaceConference(draft.game, option, opponentAccepted); });
        return { ok: true };
      },
      setOccupationPolicy: (regionId, policy) => {
        const current = get().game;
        if (!current) return { ok: false, error: 'Chưa có dữ liệu quốc gia.' };
        if (!ensureWarfareState(structuredClone(current)).warfare.occupiedRegions.some((r) => r.regionId === regionId)) return { ok: false, error: 'Không tìm thấy vùng chiếm đóng.' };
        set((draft) => { if (draft.game) draft.game = applyOccupationPolicy(draft.game, regionId, policy); });
        return { ok: true };
      },

      handleRegionSecession: (regionId, action) => {
        const current = get().game;
        if (!current) return { ok: false, error: 'Chưa có dữ liệu quốc gia.' };
        const res = handleRegionSecession(current, regionId, action);
        if (!res.ok) return { ok: false, error: res.error };
        set((draft) => {
          draft.game = res.state;
        });
        return { ok: true, seceded: res.seceded };
      },

      improveNationRelation: (nationId) => {
        const current = get().game;
        if (!current) return { ok: false, error: 'Chưa có dữ liệu quốc gia.' };
        const res = improveNationRelation(current, nationId);
        if (!res.ok) return { ok: false, error: res.error };
        set((draft) => {
          draft.game = res.state;
        });
        return { ok: true };
      },

      requestNationRecognition: (nationId) => {
        const current = get().game;
        if (!current) return { ok: false, error: 'Chưa có dữ liệu quốc gia.' };
        const res = requestRecognition(current, nationId);
        if (!res.ok) return { ok: false, error: res.error };
        set((draft) => {
          draft.game = res.state;
        });
        return { ok: true };
      },

      applyOrganization: (orgId) => {
        const current = get().game;
        if (!current) return { ok: false, error: 'Chưa có dữ liệu quốc gia.' };
        const res = applyToOrganization(current, orgId);
        if (!res.ok) return { ok: false, error: res.error };
        set((draft) => {
          draft.game = res.state;
        });
        return { ok: true };
      },

      requestImfBailout: () => {
        const current = get().game;
        if (!current) return { ok: false, error: 'Chưa có dữ liệu quốc gia.' };
        const res = requestImfBailout(current);
        if (!res.ok) return { ok: false, error: res.error };
        set((draft) => {
          draft.game = res.state;
        });
        return { ok: true };
      },

      toggleHedging: () => {
        const current = get().game;
        if (!current) return { ok: false, error: 'Chưa có dữ liệu quốc gia.' };
        const res = toggleHedging(current);
        if (!res.ok) return { ok: false, error: res.error };
        set((draft) => {
          draft.game = res.state;
        });
        return { ok: true };
      },
      switchForeignDoctrine: (doctrine) => {
        const current=get().game; if(!current)return {ok:false,error:'Chưa có dữ liệu quốc gia.'};
        const res=switchForeignDoctrine(current,doctrine); if(!res.ok)return {ok:false,error:res.error};
        set({game:res.state}); return {ok:true};
      },
      activateDoctrineSkill: () => {
        const current=get().game; if(!current)return {ok:false,error:'Chưa có dữ liệu quốc gia.'};
        const res=activateDoctrineSkill(current); if(!res.ok)return {ok:false,error:res.error};
        set({game:res.state}); return {ok:true};
      },
      hireAdvisor: (advisorId) => {
        const current = get().game;
        if (!current) return { ok: false, error: 'Chưa có dữ liệu quốc gia.' };
        const next = hireAdvisor(current, advisorId);
        if (next === current) return { ok: false, error: 'Không đủ Vốn Chính trị hoặc cố vấn không hợp lệ.' };
        set({ game: next });
        return { ok: true };
      },
      dismissAdvisor: (method) => {
        const current = get().game;
        if (!current) return { ok: false, error: 'Chưa có dữ liệu quốc gia.' };
        const next = dismissAdvisor(current, method);
        set({ game: next });
        return { ok: true };
      },
      startSummit: (nationId, role, level) => {
        const current=get().game;if(!current)return{ok:false,error:'Chưa có dữ liệu quốc gia.'};
        const result=startSummit(current,nationId,role,level);if(!result.ok)return{ok:false,error:result.error};
        set((draft)=>{draft.game=result.state;});return{ok:true};
      },
      negotiateSummitTreaty: (treatyId,strategy) => {
        const current=get().game;if(!current)return{ok:false,error:'Chưa có dữ liệu quốc gia.'};
        const result=negotiateTreaty(current,treatyId,strategy);if(!result.ok)return{ok:false,error:result.error};
        set((draft)=>{draft.game=result.state;});return{ok:true};
      },
      resolveSummitRivalReaction: () => {
        const current=get().game;if(!current)return{ok:false,error:'Chưa có dữ liệu quốc gia.'};
        const result=computeRivalReaction(current);if(!result.ok)return{ok:false,error:result.error};
        set((draft)=>{draft.game=result.state;});return{ok:true};
      },
      ratifySummitTreaty: (opts) => {
        const current=get().game;if(!current)return{ok:false,error:'Chưa có dữ liệu quốc gia.'};
        const result=ratifyTreaty(current,opts);if(!result.ok)return{ok:false,error:result.error};
        set((draft)=>{draft.game=result.state;});return{ok:true};
      },

      negotiateSanctionRelief: (sanctionId) => {
        const current = get().game;
        if (!current) return { ok: false, error: 'Chưa có dữ liệu quốc gia.' };
        const res = negotiateSanctionRelief(current, sanctionId);
        if (!res.ok) return { ok: false, error: res.error };
        set((draft) => {
          draft.game = res.state;
        });
        return { ok: true };
      },

      setSoftPowerProgram: (program) => {
        const current = get().game;
        if (!current) return { ok: false, error: 'Chưa có dữ liệu quốc gia.' };
        const res = setSoftPowerProgram(current, program);
        if (!res.ok) return { ok: false, error: res.error };
        set((draft) => { draft.game = res.state; });
        return { ok: true };
      },

      toggleAntiCoercionInstrument: () => {
        const current = get().game;
        if (!current) return { ok: false, error: 'Chưa có dữ liệu quốc gia.' };
        const res = toggleAntiCoercionInstrument(current);
        if (!res.ok) return { ok: false, error: res.error };
        set((draft) => { draft.game = res.state; });
        return { ok: true };
      },

      toggleCyberDefense: () => {
        const current = get().game;
        if (!current) return { ok: false, error: 'Chưa có dữ liệu quốc gia.' };
        const res = toggleCyberDefense(current);
        if (!res.ok) return { ok: false, error: res.error };
        set((draft) => { draft.game = res.state; });
        return { ok: true };
      },

      joinSoftOrg: (orgId) => {
        const current = get().game;
        if (!current) return { ok: false, error: 'Chưa có dữ liệu quốc gia.' };
        const res = joinSoftRecognitionOrg(current, orgId);
        if (!res.ok) return { ok: false, error: res.error };
        set((draft) => {
          draft.game = res.state;
        });
        return { ok: true };
      },

      bidUnMembership: () => {
        const current = get().game;
        if (!current) return { ok: false, error: 'Chưa có dữ liệu quốc gia.' };
        const res = launchUnMembershipBid(current);
        if (!res.ok) return { ok: false, error: res.error };
        const checkedOutcome = res.admitted ? checkOutcome(res.state) : null;
        if (checkedOutcome) {
          res.state.outcome = checkedOutcome;
          res.state.status = checkedOutcome.kind;
          res.state.legacy = buildLegacyRecord(res.state);
          saveLegacyRecord(res.state.legacy);
        }
        set((draft) => {
          if (checkedOutcome) {
            draft.screen = checkedOutcome.kind;
          }
          draft.game = res.state;
        });
        return { ok: true, admitted: res.admitted };
      },

      negotiateAustravaSuccession: (debtSharePct, honorBorderTreaty) => {
        const current = get().game;
        if (!current) return { ok: false, error: 'Chưa có dữ liệu quốc gia.' };
        const res = negotiateSuccession(current, debtSharePct, honorBorderTreaty);
        if (!res.ok) return { ok: false, error: res.error };
        set((draft) => {
          draft.game = res.state;
        });
        return { ok: true };
      },

      renegotiateSuccessionTreaty: (treatyId) => {
        const current = get().game;
        if (!current) return { ok: false, error: 'Chưa có dữ liệu quốc gia.' };
        const res = renegotiateTreaty(current, treatyId);
        if (!res.ok) return { ok: false, error: res.error };
        set((draft) => {
          draft.game = res.state;
        });
        return { ok: true };
      },

      changeCurrencyRegime: (regime) => {
        const current = get().game;
        if (!current) return { ok: false, error: 'Chưa có dữ liệu quốc gia.' };
        const res = selectCurrencyRegime(current, regime);
        if (!res.ok) return { ok: false, error: res.error };
        set((draft) => {
          draft.game = res.state;
        });
        return { ok: true };
      },

      toggleGrayEconomyMode: () => {
        const current = get().game;
        if (!current) return { ok: false, error: 'Chưa có dữ liệu quốc gia.' };
        const res = toggleGrayEconomy(current);
        if (!res.ok) return { ok: false, error: res.error };
        set((draft) => {
          draft.game = res.state;
        });
        return { ok: true };
      },

      setCitizenshipPolicy: (policy) => {
        const current = get().game;
        if (!current) return { ok: false, error: 'Chưa có dữ liệu quốc gia.' };
        const res = chooseCitizenshipPolicy(current, policy);
        if (!res.ok) return { ok: false, error: res.error };
        set((draft) => {
          draft.game = res.state;
        });
        return { ok: true };
      },

      doCheckbookDiplomacy: (targetNationId) => {
        const current = get().game;
        if (!current) return { ok: false, error: 'Chưa có dữ liệu quốc gia.' };
        const res = runCheckbookDiplomacy(current, targetNationId);
        if (!res.ok) return { ok: false, error: res.error };
        set((draft) => {
          draft.game = res.state;
        });
        return { ok: true };
      },

      requestPatron: (superpowerId) => {
        const current = get().game;
        if (!current) return { ok: false, error: 'Chưa có dữ liệu quốc gia.' };
        const res = seekSuperpowerPatron(current, superpowerId);
        if (!res.ok) return { ok: false, error: res.error };
        set((draft) => {
          draft.game = res.state;
        });
        return { ok: true };
      },

      breakHallstein: () => {
        const current = get().game;
        if (!current) return { ok: false, error: 'Chưa có dữ liệu quốc gia.' };
        const res = counterHallsteinCampaign(current);
        if (!res.ok) return { ok: false, error: res.error };
        set((draft) => {
          draft.game = res.state;
        });
        return { ok: true };
      },

      beginRegimeTransition: (direction) => {
        const current = get().game;
        if (!current) return { ok: false, error: 'Chưa có phiên chơi.' };
        const result = beginRegimeTransition(current, direction);
        if (!result.ok) return { ok: false, error: result.error };
        set((draft) => { draft.game = result.state; });
        return { ok: true };
      },

      advanceRegimeTransition: (step, strategy) => {
        const current = get().game;
        if (!current) return { ok: false, error: 'Chưa có phiên chơi.' };
        const result = applyRegimeTransitionStep(current, step, strategy);
        if (!result.ok) return { ok: false, error: result.error };
        set((draft) => {
          draft.game = result.state;
          if (result.state.outcome) draft.screen = result.state.outcome.kind;
        });
        return { ok: true };
      },

      setInterestRate: (rate) => {
        const current = get().game;
        if (!current) return;
        const hydrated = ensurePhase6State(current);
        hydrated.macroLevers!.interestRate = round2(clamp(rate, 0.01, 0.25));
        set((draft) => {
          draft.game = hydrated;
        });
      },

      setExchangeRate: (rate) => {
        const current = get().game;
        if (!current) return;
        const hydrated = ensurePhase6State(current);
        hydrated.macroLevers!.exchangeRate = round2(clamp(rate, 0.7, 1.3));
        set((draft) => {
          draft.game = hydrated;
        });
      },

      setProgramSpending: (key, value) => {
        const current = get().game;
        if (!current) return;
        const hydrated = ensurePhase6State(current);
        const bounds: Record<keyof MacroPolicyLevers['programSpending'], [number, number]> = {
          rd: [0, 0.08],
          green: [0, 0.08],
          natalBonus: [0, 0.05],
          eduShare: [0.1, 0.45],
          healthShare: [0.1, 0.45],
        };
        const [min, max] = bounds[key];
        hydrated.macroLevers!.programSpending[key] = round2(clamp(value, min, max));
        set((draft) => {
          draft.game = hydrated;
        });
      },

      setTechTransfer: (val) => {
        const current = get().game;
        if (!current) return;
        const hydrated = ensurePhase6State(current);
        hydrated.industrial!.techTransfer = val;
        set((draft) => {
          draft.game = hydrated;
        });
      },

      setAntitrust: (val) => {
        const current = get().game;
        if (!current) return;
        const hydrated = ensurePhase6State(current);
        hydrated.industrial!.antitrust = round2(clamp(val, 0, 1));
        set((draft) => {
          draft.game = hydrated;
        });
      },

      setAiRegulation: (value) => {
        const current = get().game;
        if (!current) return;
        const hydrated = ensurePhase6State(current);
        hydrated.industrial!.aiRegulation = value;
        set((draft) => { draft.game = hydrated; });
      },

      setAiLaborPolicy: (value) => {
        const current = get().game;
        if (!current) return;
        const hydrated = ensurePhase6State(current);
        hydrated.industrial!.aiLaborPolicy = value;
        set((draft) => { draft.game = hydrated; });
      },

      setDigitalCurrency: (value) => {
        const current = get().game;
        if (!current) return;
        const hydrated = ensurePhase6State(current);
        hydrated.economy.digitalCurrency = value;
        set((draft) => { draft.game = hydrated; });
      },

      interactUnicorn: (companyId, action) => {
        const current = get().game;
        if (!current) return { ok: false, error: 'Chưa có phiên chơi.' };
        const hydrated = ensurePhase6State(current);
        const res = applyUnicornAction(hydrated, companyId, action);
        if (!res.ok || !res.state) {
          return { ok: false, error: res.error ?? 'Không thể thực hiện thao tác Kỳ lân.' };
        }
        set((draft) => {
          draft.game = res.state!;
        });
        return { ok: true, message: res.message };
      },

      setRetireAge: (age) => {
        const current = get().game;
        if (!current) return;
        const hydrated = ensurePhase6State(current);
        hydrated.demographics!.retireAge = Math.round(clamp(age, 60, 68));
        set((draft) => {
          draft.game = hydrated;
        });
      },

      setImmigrationPolicy: (val) => {
        const current = get().game;
        if (!current) return;
        const hydrated = ensurePhase6State(current);
        hydrated.demographics!.immigrationPolicy = round2(clamp(val, -1, 1));
        set((draft) => {
          draft.game = hydrated;
        });
      },

      setHousingPolicy: (policy) => {
        const current = get().game;
        if (!current) return;
        const hydrated = ensurePhase6State(current);
        hydrated.demographics!.housingPolicy = policy;
        set((draft) => { draft.game = hydrated; });
      },

      setWelfareModel: (model) => {
        const current = get().game;
        if (!current) return;
        const hydrated = ensurePhase6State(current);
        hydrated.demographics!.welfareModel = model;
        set((draft) => { draft.game = hydrated; });
      },

      startInfrastructureProject: (projectId, model) => {
        const current = get().game;
        if (!current) return { ok: false, error: 'Chưa có phiên chơi.' };
        const res = startInfraProject(current, projectId, model);
        if (!res.ok) return { ok: false, error: res.error };
        set((draft) => {
          draft.game = res.state;
        });
        return { ok: true };
      },

      setResExploit: (val) => {
        const current = get().game;
        if (!current) return;
        const hydrated = ensurePhase6State(current);
        hydrated.resourcesClimate!.resExploit = round2(clamp(val, 0, 1));
        set((draft) => {
          draft.game = hydrated;
        });
      },

      setEnergyMix: (mix) => {
        const current = get().game;
        if (!current) return;
        const hydrated = ensurePhase6State(current);
        const prevMix = hydrated.resourcesClimate!.energyMix;
        hydrated.resourcesClimate!.energyMix = mix;
        if (mix === 'nuclear' && prevMix !== 'nuclear' && hydrated.resourcesClimate!.nuclearBuildTurnsLeft === 0) {
          hydrated.resourcesClimate!.nuclearBuildTurnsLeft = 8;
        }
        set((draft) => {
          draft.game = hydrated;
        });
      },

      setEnergyImport: (val) => {
        const current = get().game;
        if (!current) return;
        const hydrated = ensurePhase6State(current);
        hydrated.resourcesClimate!.energyImport = round2(clamp(val, 0, 1));
        set((draft) => {
          draft.game = hydrated;
        });
      },

      activateSovereignWealthFund: () => {
        const current = get().game;
        if (!current) return { ok: false, error: 'Chưa có phiên chơi.' };
        const result = activateSwf(current);
        if (!result.ok) return { ok: false, error: result.error };
        set((draft) => { draft.game = result.state; });
        return { ok: true };
      },

      emergencySovereignWealthWithdrawal: () => {
        const current = get().game;
        if (!current) return { ok: false, error: 'Chưa có phiên chơi.' };
        const result = withdrawSwf(current);
        if (!result.ok) return { ok: false, error: result.error };
        set((draft) => { draft.game = result.state; });
        return { ok: true };
      },

      loadGameState: (state) => {
        ensureWarfareState(state);
        set((draft) => {
          draft.game = state;
          draft.turnStartEconomy = captureBaseline(state);
          draft.lastElectionResult = null;
          draft.screen = state.outcome ? state.outcome.kind : 'playing';
        });
      },

      appointCabinetMinister: (ministry, candidateId) => {
        const current = get().game;
        if (!current) return { ok: false, error: 'Chưa có dữ liệu quốc gia.' };
        const res = appointMinister(current, ministry, candidateId);
        if (!res.ok) return { ok: false, error: res.error };
        if (res.coalitionCollapsed) {
          const collapsedOutcome = checkOutcome(res.state, { coalitionCollapsed: true });
          if (collapsedOutcome) {
            res.state.outcome = collapsedOutcome;
            res.state.status = collapsedOutcome.kind;
            res.state.legacy = buildLegacyRecord(res.state);
            saveLegacyRecord(res.state.legacy);
          }
        }
        set((draft) => {
          draft.game = res.state;
          if (res.state.outcome) {
            draft.screen = res.state.outcome.kind;
          }
        });
        return { ok: true };
      },

      dismissCabinetMinister: (ministry, mode, replacementId) => {
        const current = get().game;
        if (!current) return { ok: false, error: 'Chưa có dữ liệu quốc gia.' };
        const res = dismissMinister(current, ministry, mode, replacementId);
        if (!res.ok) return { ok: false, error: res.error };
        if (res.coalitionCollapsed) {
          const collapsedOutcome = checkOutcome(res.state, { coalitionCollapsed: true });
          if (collapsedOutcome) {
            res.state.outcome = collapsedOutcome;
            res.state.status = collapsedOutcome.kind;
            res.state.legacy = buildLegacyRecord(res.state);
            saveLegacyRecord(res.state.legacy);
          }
        }
        set((draft) => {
          draft.game = res.state;
          if (res.state.outcome) {
            draft.screen = res.state.outcome.kind;
          }
        });
        return { ok: true };
      },

      endTurn: () => {
        const current = get().game;
        if (!current) return { completedYear: null };

        const wasQ4 = current.calendar.quarter === 4;
        const completedYear = wasQ4 ? current.calendar.year : null;
        const nextGame = runEndTurn(current);
        if (nextGame.outcome) {
          if (!nextGame.legacy) {
            nextGame.legacy = buildLegacyRecord(nextGame);
          }
          saveLegacyRecord(nextGame.legacy);
        }

        set((draft) => {
          draft.game = nextGame;
          draft.turnStartEconomy = captureBaseline(nextGame);
          if (nextGame.outcome) {
            draft.screen = nextGame.outcome.kind;
          } else {
            draft.screen = nextGame.status;
          }
        });

        return { completedYear };
      },

      enterExile: () => {
        const current = get().game;
        if (!current || !canEnterExile(current)) {
          return { ok: false, error: 'Kết cục hiện tại không hỗ trợ thành lập Chính phủ Lưu vong.' };
        }
        const exileState = enterExileMode(current);
        set((draft) => {
          draft.game = exileState;
          draft.screen = 'exile';
        });
        return { ok: true };
      },

      setExileAllocation: (patch) => {
        set((draft) => {
          if (!draft.game?.exile?.active) return;
          const merged = { ...draft.game.exile.allocations, ...patch };
          draft.game.exile.allocations = normalizeExileAllocations(
            merged,
            draft.game.exile.exileFund,
          );
        });
      },

      restoreFromExile: (path) => {
        const current = get().game;
        if (!current) return { ok: false, error: 'Chưa có dữ liệu quốc gia.' };
        const res = executeRestoration(current, path);
        if (!res.ok) return { ok: false, error: res.error };
        set((draft) => {
          draft.game = res.state;
          draft.turnStartEconomy = captureBaseline(res.state);
          draft.screen = 'playing';
        });
        return { ok: true };
      },

      startDynasty: (mode = 'peaceful') => {
        const current = get().game;
        if (!current) return { ok: false, error: 'Chưa có dữ liệu quốc gia.' };
        const nextGen = startNextGeneration(current, mode);
        set((draft) => {
          draft.game = nextGen;
          draft.turnStartEconomy = captureBaseline(nextGen);
          draft.screen = 'playing';
        });
        return { ok: true };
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
      version: 3,
      migrate: (persistedState) => {
        const raw = persistedState as { game?: unknown; turnStartEconomy?: EconomyBaseline | null };
        if (raw?.game) {
          const migrated = migrateSaveData(raw.game);
          if (migrated.ok && migrated.state) {
            ensureWarfareState(migrated.state);
            return {
              ...raw,
              game: migrated.state,
            } as unknown as GameStoreState;
          }
        }
        return persistedState as GameStoreState;
      },
      partialize: (state) => ({
        game: state.game,
        turnStartEconomy: state.turnStartEconomy,
      }),
    },
  ),
);
