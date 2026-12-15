import type { GameState, NationSetup, NewbornState, TurnSnapshot } from '@/types';
import { BALANCE } from '@/data/balance';
import { createDefaultCabinetState } from '@/engine/cabinet/appoint';
import { createInitialFactions } from '@/data/factions';
import { createPartiesForSystem } from '@/data/parties';
import { createInitialRegions, REGIONS } from '@/data/regions';
import { generateRegionNames } from './nameGenerator';
import { NEWBORN_SCENARIO_MAP } from '@/data/scenarios';
import { clamp, round1 } from '@/engine/core/math';
import { createDefaultPhase6State } from '@/engine/economy/phase6Defaults';
import { computeDerivedModifiers } from '@/engine/modifiers';
import { computePopulationStat, computeTerritoryStat } from '@/engine/stats/coreStats';
import { isAuthoritarianRegime } from '@/engine/setup/validateSetup';
import { createInitialDiplomacyState } from '@/engine/diplomacy/relations';
import { drawConflictMemos, drawTurnEvents } from '@/engine/events/deck';
import { createInitialGlobalOrder } from '@/engine/world/globalOrder';
import { createRng } from '@/engine/core/rng';
import { createUnicornCompany } from '@/engine/economy/unicorns';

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
  const randomizeWorld = setup.randomizeWorld === true && setup.gameMode !== 'newborn' && !setup.asymmetricScenario;
  const worldRng = createRng((setup.seed + 999) >>> 0);
  const randomBetween = (min: number, max: number) => min + worldRng() * (max - min);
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
      size: newbornScenario ? newbornScenario.startingStatelessSize : 700,
      satisfaction: newbornScenario ? 42 : 52,
    },
  };

  const territory = {
    land: newbornScenario ? newbornScenario.effectiveControl : 88,
    waters: newbornScenario ? Math.max(45, newbornScenario.effectiveControl - 12) : 82,
    airspace: newbornScenario ? Math.max(55, newbornScenario.effectiveControl - 5) : 90,
  };

  const baseRuleOfLaw = newbornScenario
    ? newbornScenario.startingRuleOfLaw
    : setup.constitutionalReview === 'independentCourt'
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
    : randomizeWorld ? round1(randomBetween(110, 185)) : BALANCE.STARTING_TREASURY;

  const core = {
    population: computePopulationStat(population),
    territory: computeTerritoryStat(territory),
    ruleOfLaw: round1(ruleOfLaw),
    diplomacy: round1(diplomacy),
  };

  const generatedRegions = generateRegionNames(setup.seed, setup.capital);
  const identityRegionRawNames = REGIONS.filter((r) => r.hasIdentity)
    .map((r) => generatedRegions[r.id]?.rawName)
    .filter((name): name is string => Boolean(name));
  const parties = createPartiesForSystem(setup, identityRegionRawNames);
  const hasElection = setup.electoralSystem !== 'none';
  const startingGdp = randomizeWorld ? round1(randomBetween(850, 1250)) : BALANCE.STARTING_GDP;
  const startingInflation = randomizeWorld ? round1(randomBetween(2, 5)) : BALANCE.STARTING_INFLATION;
  const phase6 = createDefaultPhase6State(startingGdp, ruleOfLaw, corruption, randomizeWorld, setup.seed);
  if (randomizeWorld) {
    phase6.resourcesClimate.greenRatio = round1(randomBetween(15, 45));
  }
  let startingDebt = randomizeWorld ? round1(randomBetween(200, 450)) : BALANCE.STARTING_PUBLIC_DEBT;
  if (randomizeWorld) {
    phase6.industrial.coreTech = round1(randomBetween(20, 45));
    phase6.industrial.siliconShieldActive = false;
    if (phase6.industrial.unicorns === 0 && worldRng() > 0.65) {
      phase6.industrial.unicornCompanies = [createUnicornCompany(0, 1.1 + worldRng() * 1.4, `_seed${setup.seed}`)];
      phase6.industrial.unicorns = 1;
    }
  }
  let startingTrait: string | undefined;
  if (randomizeWorld) {
    const traits = [
      'Mỏ Tài nguyên Dồi dào',
      'Cảng Biển Chiến lược',
      'Di sản Nợ công Cũ',
      'Hạt giống Công nghệ',
    ];
    startingTrait = traits[Math.floor(worldRng() * traits.length)];
    if (startingTrait === 'Mỏ Tài nguyên Dồi dào') phase6.resourcesClimate.resStock = round1(randomBetween(65, 80));
    if (startingTrait === 'Di sản Nợ công Cũ') startingDebt = round1(randomBetween(350, 450));
    if (startingTrait === 'Hạt giống Công nghệ') phase6.industrial.coreTech = round1(randomBetween(38, 45));
  }
  phase6.industrial.siliconShieldActive = phase6.industrial.coreTech >= 75;

  const snapshot: TurnSnapshot = {
    turn: 1,
    core: { ...core },
    stability,
    approval,
    gdpGrowth: BALANCE.STARTING_GDP_GROWTH,
    inflation: startingInflation,
    treasury,
    corruption,
    gdp: startingGdp,
    gdpPpp: phase6.macroExtensions.gdpPpp,
    unemployment: phase6.macroExtensions.unemployment,
    gini: phase6.macroExtensions.gini,
    fdiStock: phase6.industrial.fdiStock,
    coreTech: phase6.industrial.coreTech,
    unicorns: phase6.industrial.unicorns,
    young: phase6.demographics.young,
    working: phase6.demographics.working,
    elderly: phase6.demographics.elderly,
    greenRatio: phase6.resourcesClimate.greenRatio,
    climateRisk: phase6.resourcesClimate.climateRisk,
    energySupply: phase6.resourcesClimate.energySupply,
    energyDemand: phase6.resourcesClimate.energyDemand,
    resStock: phase6.resourcesClimate.resStock,
  };

  const initialState: GameState = {
    version: BALANCE.GAME_VERSION,
    status: 'playing',
    setup: { ...setup },
    startingTrait,
    advisor: { activeAdvisorId: null, hiredTurn: null, tenureTurns: 0, shadowInfluence: 0 },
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
    gdp: startingGdp,
      gdpGrowth: BALANCE.STARTING_GDP_GROWTH,
      gdpIndex: 55,
      inflation: startingInflation,
      corruption,
      publicDebt: newbornScenario
        ? Math.round((startingGdp * newbornScenario.startingDebtPctGdp) / 100)
        : startingDebt,
      creditRating: authoritarian ? 'BBB' : 'A',
      investmentSafety: clamp(Math.round(52 * derived.values.fdiMult), 10, 95),
      polarization: clamp(Math.round(28 + derived.values.polarizationDrift * 10), 5, 90),
      nationalSpirit: newbornScenario ? newbornScenario.startingNationalSpirit : 60,
      ...phase6.macroExtensions,
    },
    hidden: {
      undergroundPressure: authoritarian ? 16 : 4,
      trueUnrest: 18,
      scandalHeat: 5,
      chillingEffectTurns: 0,
    },
    population,
    territory,
    regions: createInitialRegions(setup.stateStructure, generatedRegions),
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
      annualRevenueBaseline: round1(BALANCE.STARTING_ANNUAL_REVENUE * startingGdp / BALANCE.STARTING_GDP),
      centralBankIndependent:
        newbornScenario?.startingCurrency === 'dollarized' ? true : !authoritarian,
      currency: newbornScenario ? newbornScenario.startingCurrency : 'national',
      infraProjects: [],
      deficitStreak: 0,
      highInflationStreak: 0,
      imfProgram: null,
      shadowEconomy: 18,
      globalMinTax: 'none',
      digitalCurrency: 'none',
    },
    macroLevers: phase6.macroLevers,
    industrial: phase6.industrial,
    demographics: phase6.demographics,
    resourcesClimate: phase6.resourcesClimate,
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
      efficiency: newbornScenario
        ? newbornScenario.startingBureaucracyEff
        : authoritarian
          ? 62
          : 74,
      size: 55,
      recruitment: authoritarian ? 'patronage' : 'meritocracy',
      redTape: setup.legalSystem === 'civilLaw' ? 34 : 26,
      payrollShare: authoritarian ? 42 : 34,
      eGov: false,
      stateCapture: 20,
      antiCorruptionModel: 'topDown',
      competitiveCivilPay: false,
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
    diplomacy: createInitialDiplomacyState(setup),
    newborn: createInitialNewbornState(setup),
    events: {
      hand: [],
      resolvedLog: [],
      cooldowns: {},
      flags: {},
      timedEffects: [],
      activeCrises: [],
      scheduledEvents: [],
    },
    cabinet: createDefaultCabinetState(setup, parties),
    globalOrder: createInitialGlobalOrder(
      Boolean(setup.multipolarEnabled || setup.asymmetricScenario === 'bufferState'),
      setup.asymmetricScenario === 'bufferState' ? 'coldWar' : 'rulesBased',
      setup.asymmetricScenario === 'bufferState' ? 65 : 25,
    ),
    dynasty: {
      generation: 1,
      totalYearsElapsed: 0,
      previousLeaders: [],
      inheritedBuffs: [],
    },
    exile: null,
    asymmetricScenario: setup.asymmetricScenario ?? null,
    regimeTransition: {
      active: false,
      direction: null,
      step: 1,
      risk: 0,
      vetoStrategy: null,
      stepsCompleted: [],
      history: [],
      reactionTurns: 0,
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

  if (setup.asymmetricScenario === 'debtCrisis') {
    initialState.macro.publicDebt = round1(initialState.macro.gdp * 1.65);
    initialState.macro.inflation = 45;
    initialState.macro.corruption = 75;
    initialState.macro.creditRating = 'B';
    initialState.resources.treasury = 0;
  } else if (setup.asymmetricScenario === 'rentierState') {
    initialState.resources.treasury = 300;
    initialState.core.ruleOfLaw = 25;
    initialState.macro.polarization = 78;
    if (initialState.resourcesClimate) {
      initialState.resourcesClimate.resStock = 100;
    }
    if (initialState.industrial) {
      initialState.industrial.coreTech = 5;
      initialState.industrial.siliconShieldActive = false;
    }
  } else if (setup.asymmetricScenario === 'bufferState') {
    if (initialState.industrial) {
      initialState.industrial.fdiStock = 180;
    }
    if (initialState.resourcesClimate) {
      initialState.resourcesClimate.energyImport = 80;
    }
    if (initialState.diplomacy.nations['valeria']) {
      initialState.diplomacy.nations['valeria'].relation = 25;
    }
    if (initialState.diplomacy.nations['korsakov']) {
      initialState.diplomacy.nations['korsakov'].relation = 15;
    }
  } else if (setup.asymmetricScenario === 'sinkingArchipelago') {
    initialState.resources.treasury = 120;
    initialState.territory.land = 68;
    if (initialState.resourcesClimate) {
      initialState.resourcesClimate.climateRisk = 75;
    }
  }

  const memoDraw = drawConflictMemos(initialState, 1);
  initialState.events.hand = memoDraw.drawn;
  initialState.rngState = memoDraw.nextRngState;

  const dilemmaDraw = drawTurnEvents(initialState, 1);
  initialState.events.hand = [...initialState.events.hand, ...dilemmaDraw.drawn];
  initialState.rngState = dilemmaDraw.nextRngState;

  return initialState;
}
