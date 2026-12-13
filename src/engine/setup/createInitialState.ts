import type { GameState, NationSetup, NewbornState, Party, TurnSnapshot } from '@/types';
import { BALANCE } from '@/data/balance';
import { createInitialFactions } from '@/data/factions';
import { createInitialRegions } from '@/data/regions';
import { NEWBORN_SCENARIO_MAP } from '@/data/scenarios';
import { clamp, round1 } from '@/engine/core/math';
import { computeDerivedModifiers } from '@/engine/modifiers';
import { computePopulationStat, computeTerritoryStat } from '@/engine/stats/coreStats';
import { isAuthoritarianRegime } from '@/engine/setup/validateSetup';
import { drawConflictMemos } from '@/engine/events/deck';

function createInitialParties(setup: NationSetup): Party[] {
  if (setup.electoralSystem === 'none') {
    return [
      {
        id: 'ruling',
        name: 'Khối Cầm quyền Thống nhất',
        color: '#991b1b',
        ideology: 'nationalist',
        seats: 100,
        voteShare: 100,
        inGovernment: true,
        isPlayer: true,
        loyalty: 85,
      },
    ];
  }

  return [
    {
      id: 'playerParty',
      name: 'Liên minh Cải cách Quốc gia',
      color: '#1e40af',
      ideology: 'center',
      seats: 54,
      voteShare: 51,
      inGovernment: true,
      isPlayer: true,
      loyalty: 80,
    },
    {
      id: 'oppositionMain',
      name: 'Đảng Bảo thủ Truyền thống',
      color: '#b91c1c',
      ideology: 'centerRight',
      seats: 32,
      voteShare: 33,
      inGovernment: false,
      isPlayer: false,
      loyalty: 40,
    },
    {
      id: 'oppositionSocial',
      name: 'Mặt trận Lao động & Xã hội',
      color: '#0f766e',
      ideology: 'centerLeft',
      seats: 14,
      voteShare: 16,
      inGovernment: false,
      isPlayer: false,
      loyalty: 55,
    },
  ];
}

function createInitialNewbornState(setup: NationSetup): NewbornState | null {
  if (setup.gameMode !== 'newborn' || !setup.scenario) return null;
  const sc = NEWBORN_SCENARIO_MAP[setup.scenario];
  return {
    scenario: setup.scenario,
    motherStateId: 'austrava',
    montevideo: {
      population: 72,
      territory: sc.effectiveControl,
      government: sc.startingStability,
      capacity: sc.startingDiplomacy,
    },
    effectiveControl: sc.effectiveControl,
    succession: {
      debtShareAccepted: null,
      assetsReceived: 0,
      embassiesRecovered: 0,
      borderTreatyHonored: true,
      treatiesRenegotiated: [],
    },
    citizenship: 'undecided',
    hallsteinActive: sc.hallsteinActive,
    motherHostility: sc.motherHostility,
    softRecognitionOrgs: [],
    unBidAttempts: 0,
    clientStateRisk: sc.id === 'namelessIsland' ? 35 : 10,
  };
}

export function createInitialState(setup: NationSetup): GameState {
  const authoritarian = isAuthoritarianRegime(setup.regime);
  const derived = computeDerivedModifiers(setup);
  const newbornScenario =
    setup.gameMode === 'newborn' && setup.scenario
      ? NEWBORN_SCENARIO_MAP[setup.scenario]
      : null;

  const population = {
    citizens: {
      size: 16800,
      satisfaction: newbornScenario ? newbornScenario.startingApproval : authoritarian ? 54 : 64,
    },
    foreigners: {
      size: 1600,
      satisfaction: authoritarian ? 48 : 62,
    },
    stateless: {
      size: 700,
      satisfaction: newbornScenario ? 42 : 52,
    },
  };

  const territory = {
    land: newbornScenario ? newbornScenario.effectiveControl : 88,
    waters: newbornScenario ? Math.max(45, newbornScenario.effectiveControl - 12) : 82,
    airspace: newbornScenario ? Math.max(55, newbornScenario.effectiveControl - 5) : 90,
  };

  const baseRuleOfLaw =
    setup.constitutionalReview === 'independentCourt'
      ? 72
      : setup.constitutionalReview === 'constitutionalCouncil'
        ? 64
        : setup.constitutionalReview === 'parliamentarySovereignty'
          ? 58
          : 34;

  const ruleOfLaw = clamp(
    baseRuleOfLaw + (authoritarian ? -10 : 4) + (setup.legalSystem === 'commonLaw' ? 2 : 0),
    10,
    95,
  );

  const diplomacy = newbornScenario
    ? newbornScenario.startingDiplomacy
    : authoritarian
      ? 52
      : 68;

  const stability = clamp(
    (newbornScenario ? newbornScenario.startingStability : 64) +
      Math.round(derived.values.stabilityDrift * 5),
    15,
    95,
  );

  const approval = newbornScenario
    ? newbornScenario.startingApproval
    : authoritarian
      ? 52
      : 60;

  const corruption = newbornScenario
    ? newbornScenario.startingCorruption
    : authoritarian
      ? 28
      : 16;

  const treasury = newbornScenario
    ? newbornScenario.startingTreasury
    : BALANCE.STARTING_TREASURY;

  const core = {
    population: computePopulationStat(population),
    territory: computeTerritoryStat(territory),
    ruleOfLaw: round1(ruleOfLaw),
    diplomacy: round1(diplomacy),
  };

  const parties = createInitialParties(setup);
  const recognitionLevel = newbornScenario ? newbornScenario.startingRecognition : 'deJure';
  const hasElection = setup.electoralSystem !== 'none';

  const snapshot: TurnSnapshot = {
    turn: 1,
    core: { ...core },
    stability,
    approval,
    gdpGrowth: BALANCE.STARTING_GDP_GROWTH,
    inflation: BALANCE.STARTING_INFLATION,
    treasury,
    corruption,
  };

  const initialState: GameState = {
    version: BALANCE.GAME_VERSION,
    status: 'playing',
    setup: { ...setup },
    calendar: {
      turn: 1,
      year: 1,
      quarter: 1,
      phase: 'briefing',
      termNumber: 1,
      turnsUntilElection: hasElection ? BALANCE.TERM_TURNS : null,
      maxTurns: BALANCE.MAX_TURNS,
      endlessMode: false,
      termCompletedAtTurn: null,
    },
    rngState: setup.seed | 0,
    resources: {
      politicalCapital: BALANCE.STARTING_POLITICAL_CAPITAL,
      treasury,
      intelAccuracy: authoritarian ? 64 : 92,
    },
    core,
    macro: {
      stability,
      approval,
      gdp: BALANCE.STARTING_GDP,
      gdpGrowth: BALANCE.STARTING_GDP_GROWTH,
      gdpIndex: 55,
      inflation: BALANCE.STARTING_INFLATION,
      corruption,
      publicDebt: BALANCE.STARTING_PUBLIC_DEBT,
      creditRating: authoritarian ? 'BBB' : 'A',
      investmentSafety: clamp(Math.round(52 * derived.values.fdiMult), 10, 95),
      polarization: clamp(Math.round(28 + derived.values.polarizationDrift * 10), 5, 90),
      nationalSpirit: newbornScenario ? 74 : 60,
    },
    hidden: {
      undergroundPressure: authoritarian ? 16 : 4,
      trueUnrest: 18,
      scandalHeat: 5,
      chillingEffectTurns: 0,
    },
    population,
    territory,
    regions: createInitialRegions(setup.stateStructure),
    economy: {
      taxes: {
        corporate: 0.22,
        income: 0.2,
        vat: 0.1,
        property: 0.08,
      },
      budget: {
        finance: 100,
        interior: 100,
        defense: 100,
        justice: 100,
        foreign: 100,
      },
      lastReport: null,
      annualRevenueBaseline: BALANCE.STARTING_ANNUAL_REVENUE,
      centralBankIndependent: !authoritarian,
      currency:
        setup.gameMode === 'newborn' && setup.scenario !== 'namelessIsland'
          ? 'motherCurrency'
          : 'national',
      deficitStreak: 0,
      highInflationStreak: 0,
      imfProgram: null,
    },
    policies: {
      enacted: {},
      locked: [],
    },
    legislature: {
      parliament: {
        totalSeats: 100,
        parties,
        coalition: parties.filter((p) => p.inGovernment).map((p) => p.id),
        majorityThreshold: 51,
        lastElectionTurn: hasElection ? 1 : null,
        upperHouse:
          setup.stateStructure === 'federal' || setup.stateStructure === 'asymmetricFederal'
            ? { seats: 24, supportiveSeats: 14 }
            : null,
        cohabitation: false,
      },
      bills: [],
      promises: [],
      billsThisTurn: 0,
      termLimit: derived.capabilities.has('termLimits') ? 2 : null,
      termLimitRemoved: false,
    },
    judiciary: {
      courtIndependence:
        setup.constitutionalReview === 'independentCourt'
          ? 85
          : setup.constitutionalReview === 'constitutionalCouncil'
            ? 70
            : setup.constitutionalReview === 'parliamentarySovereignty'
              ? 60
              : 22,
      judgesLoyal: authoritarian ? 7 : 3,
      judgesTotal: 9,
      rulings: [],
      emergencyActive: false,
      emergencyTurns: 0,
    },
    bureaucracy: {
      efficiency: authoritarian ? 62 : 74,
      size: 55,
      recruitment: authoritarian ? 'patronage' : 'meritocracy',
      redTape: setup.legalSystem === 'civilLaw' ? 34 : 26,
      payrollShare: authoritarian ? 42 : 34,
      eGov: false,
    },
    factions: createInitialFactions(authoritarian),
    media: {
      model: authoritarian ? 'stateCensorship' : 'free',
      trust: authoritarian ? 46 : 68,
      censorship: authoritarian ? 70 : 12,
      lastSpin: null,
      headlines: [
        {
          id: 'init-headline',
          outlet: authoritarian ? 'Nhật báo Quốc gia' : 'Thời báo Công luận',
          text: `${setup.name} chính thức ban hành Hiến pháp mới tại Thủ đô ${setup.capital}.`,
          tone: 'neutral',
          turn: 1,
        },
      ],
    },
    security: {
      military: {
        loyalty: authoritarian ? 72 : 80,
        combatPower: 65,
        doctrine: authoritarian ? 'counterweightGuard' : 'civilianControl',
        professional: !authoritarian,
        coupRisk: authoritarian ? 18 : 4,
      },
      police: {
        model: authoritarian ? 'secretPolice' : 'ruleOfLaw',
        strength: authoritarian ? 70 : 58,
      },
      intelligence: {
        power: authoritarian ? 68 : 45,
        directorLoyalty: 72,
        deepStateRisk: authoritarian ? 18 : 6,
      },
      war: null,
    },
    diplomacy: {
      nations: {},
      organizations: {},
      sanctions: [],
      alliance: null,
      patron: null,
      hedging: false,
      recognitionLevel,
    },
    newborn: createInitialNewbornState(setup),
    events: {
      hand: [],
      resolvedLog: [],
      cooldowns: {},
      flags: {},
      timedEffects: [],
      activeCrises: [],
    },
    history: [snapshot],
    log: [
      {
        turn: 1,
        category: 'policy',
        text: `Hiến pháp của ${setup.name} chính thức có hiệu lực.`,
      },
    ],
    outcome: null,
  };

  const { drawn, nextRngState } = drawConflictMemos(initialState, 1);
  initialState.events.hand = drawn;
  initialState.rngState = nextRngState;

  return initialState;
}
