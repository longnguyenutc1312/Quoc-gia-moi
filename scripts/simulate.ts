import { NATION_PRESETS } from '../src/data/presets';
import { EVENT_MAP, POLICIES } from '../src/data';
import { createInitialState } from '../src/engine/setup/createInitialState';
import { endTurn } from '../src/engine/turn/endTurn';
import { resolveEventCard } from '../src/engine/events/deck';
import { enactPolicy } from '../src/engine/policies/policyTree';
import { evaluateConditions } from '../src/engine/events/conditions';
import type { EventOption, GameState, NationSetup } from '../src/types';

type StrategyId = 'democraticReformer' | 'authoritarianControl' | 'pragmaticBalance';

interface SimResult {
  strategy: StrategyId;
  won: boolean;
  reason: string;
  turns: number;
  earlyLoss: boolean;
}

const STRATEGY_LABELS: Record<StrategyId, string> = {
  democraticReformer: 'Cải cách dân chủ',
  authoritarianControl: 'Chuyên chế kiểm soát',
  pragmaticBalance: 'Cân bằng thực dụng',
};

function buildSetupForStrategy(index: number, seed: number): NationSetup {
  const scenariosPool: NationSetup[] = [
    { ...NATION_PRESETS[0].setup, seed },
    { ...NATION_PRESETS[1].setup, seed },
    { ...NATION_PRESETS[2].setup, seed },
    { ...NATION_PRESETS[3].setup, scenario: 'velvetDivorce', seed },
    { ...NATION_PRESETS[3].setup, scenario: 'ashesOfIndependence', seed },
    { ...NATION_PRESETS[3].setup, scenario: 'namelessIsland', seed },
    { ...NATION_PRESETS[0].setup, asymmetricScenario: 'debtCrisis', multipolarEnabled: true, seed },
    { ...NATION_PRESETS[1].setup, asymmetricScenario: 'rentierState', multipolarEnabled: true, seed },
    { ...NATION_PRESETS[0].setup, asymmetricScenario: 'bufferState', multipolarEnabled: true, seed },
    { ...NATION_PRESETS[0].setup, asymmetricScenario: 'sinkingArchipelago', multipolarEnabled: true, seed },
  ];
  return scenariosPool[index % scenariosPool.length];
}

function pickOption(state: GameState, options: EventOption[], strategy: StrategyId): EventOption {
  const valid = options.filter((o) => {
    if (o.requires && !evaluateConditions(state, o.requires)) return false;
    if ((o.cost?.politicalCapital ?? 0) > state.resources.politicalCapital) return false;
    return true;
  });
  const pool = valid.length > 0 ? valid : options;

  const preferredTags: Record<StrategyId, EventOption['tag'][]> = {
    democraticReformer: ['lawful', 'pragmatic', 'concession', 'hardline'],
    authoritarianControl:
      state.hidden.undergroundPressure > 65 || state.macro.stability < 35
        ? ['concession', 'pragmatic', 'lawful', 'hardline']
        : ['hardline', 'pragmatic', 'concession', 'lawful'],
    pragmaticBalance: ['pragmatic', 'lawful', 'concession', 'hardline'],
  };

  for (const tag of preferredTags[strategy]) {
    const found = pool.find((o) => o.tag === tag);
    if (found) return found;
  }
  return pool[0];
}

function applyStrategyTurnDecisions(state: GameState, strategy: StrategyId): GameState {
  let next = state;

  // 1. Điều chỉnh thuế & ngân sách theo chiến lược và tình hình ngân khố
  const lowTreasury = next.resources.treasury < 55 || next.economy.deficitStreak >= 1;
  if (strategy === 'democraticReformer') {
    next.economy.taxes.corporate = lowTreasury ? 0.3 : 0.24;
    next.economy.taxes.income = lowTreasury ? 0.28 : 0.22;
    next.economy.taxes.vat = lowTreasury ? 0.16 : 0.11;
    next.economy.budget.justice = lowTreasury ? 90 : 105;
    next.economy.budget.foreign = lowTreasury ? 85 : 100;
    next.economy.budget.defense = lowTreasury ? 65 : 90;
    next.economy.budget.interior = lowTreasury ? 75 : 95;
  } else if (strategy === 'authoritarianControl') {
    next.economy.taxes.vat = lowTreasury ? 0.19 : 0.14;
    next.economy.taxes.corporate = lowTreasury ? 0.28 : 0.22;
    next.economy.budget.defense = lowTreasury ? 85 : 110;
    next.economy.budget.interior = lowTreasury ? 85 : 110;
    next.economy.budget.justice = 80;
    next.economy.budget.foreign = lowTreasury ? 75 : 95;
  } else {
    next.economy.taxes.corporate = lowTreasury ? 0.21 : 0.19;
    next.economy.taxes.income = lowTreasury ? 0.19 : 0.17;
    next.economy.taxes.vat = lowTreasury ? 0.1 : 0.09;
    next.economy.budget.finance = 100;
    next.economy.budget.interior = lowTreasury ? 85 : 100;
    next.economy.budget.defense = lowTreasury ? 80 : 95;
  }

  // 2. Xử lý thẻ trên bàn làm việc
  for (const pending of [...next.events.hand]) {
    const card = EVENT_MAP[pending.eventId];
    if (!card) continue;
    const opt = pickOption(next, card.options, strategy);
    const res = resolveEventCard(next, pending.eventId, opt.id);
    if (res.ok) {
      next = res.state;
    }
  }

  // 3. Thử ký 1 chính sách phù hợp nếu đủ PC
  if (next.resources.politicalCapital >= 18) {
    const candidate = POLICIES.find((p) => {
      if (next.policies.enacted[p.id] || next.policies.locked.includes(p.id)) return false;
      if (p.newbornOnly && !next.newborn) return false;
      if (p.pcCost > next.resources.politicalCapital) return false;
      if (!p.requires.every((req) => next.policies.enacted[req]?.active)) return false;
      if (strategy === 'democraticReformer' && p.sensitive) return false;
      return true;
    });
    if (candidate) {
      const res = enactPolicy(next, candidate.id, { viaExecutiveOrder: false });
      if (res.ok) next = res.state;
    }
  }

  return next;
}

function runSingleGame(strategy: StrategyId, index: number, seed: number): SimResult {
  const setup = buildSetupForStrategy(index, seed);
  let state = createInitialState(setup);

  while (!state.outcome && state.calendar.turn <= state.calendar.maxTurns + 1) {
    state = applyStrategyTurnDecisions(state, strategy);
    state = endTurn(state);
  }

  const turns = state.outcome?.turn ?? state.calendar.turn;
  const won = state.outcome?.kind === 'victory';
  const reason = state.outcome?.reason ?? 'timeout';
  return {
    strategy,
    won,
    reason,
    turns,
    earlyLoss: !won && turns < 8,
  };
}

function main() {
  const runsPerStrategy = 80; // Tổng 240 ván (>= 200)
  const strategies: StrategyId[] = [
    'democraticReformer',
    'authoritarianControl',
    'pragmaticBalance',
  ];

  console.log(`\n=== MÔ PHỎNG CÂN BẰNG SỐ LIỆU (${runsPerStrategy * strategies.length} ván) ===\n`);

  const rows: Array<{
    Chiến_lược: string;
    Số_ván: number;
    Thắng_pct: string;
    Thua_sớm_trước_L8_pct: string;
    Lượt_TB: string;
    Lý_do_thua_phổ_biến: string;
  }> = [];

  for (const strategy of strategies) {
    const results: SimResult[] = [];
    for (let i = 0; i < runsPerStrategy; i++) {
      results.push(runSingleGame(strategy, i, 1000 + i * 37));
    }

    const wins = results.filter((r) => r.won).length;
    const earlyLosses = results.filter((r) => r.earlyLoss).length;
    const avgTurns = results.reduce((s, r) => s + r.turns, 0) / results.length;

    const lossReasons: Record<string, number> = {};
    for (const r of results) {
      if (!r.won) {
        lossReasons[r.reason] = (lossReasons[r.reason] ?? 0) + 1;
      }
    }
    const topLoss =
      Object.entries(lossReasons).sort((a, b) => b[1] - a[1])[0]?.[0] ?? 'Không có';

    rows.push({
      Chiến_lược: STRATEGY_LABELS[strategy],
      Số_ván: runsPerStrategy,
      Thắng_pct: `${((wins / runsPerStrategy) * 100).toFixed(1)}%`,
      Thua_sớm_trước_L8_pct: `${((earlyLosses / runsPerStrategy) * 100).toFixed(1)}%`,
      Lượt_TB: avgTurns.toFixed(1),
      Lý_do_thua_phổ_biến: topLoss,
    });
  }

  console.table(rows);
}

main();
