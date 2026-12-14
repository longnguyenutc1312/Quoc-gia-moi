import type { AsymmetricScenarioId } from './world';
import type { ForeignDoctrineId } from './diplomacy';

export type StateStructureId =
  | 'unitary'
  | 'devolved'
  | 'federal'
  | 'asymmetricFederal'
  | 'confederation';

export type RegimeId =
  | 'presidential'
  | 'parliamentary'
  | 'constitutionalMonarchy'
  | 'semiPresidential'
  | 'absoluteMonarchy'
  | 'oneParty'
  | 'militaryJunta'
  | 'directorial'
  | 'theocracy';

export type ElectoralSystemId =
  | 'fptp'
  | 'pr'
  | 'twoRound'
  | 'rcv'
  | 'mmp'
  | 'electoralCollege'
  | 'none';

export type ReviewModelId =
  | 'independentCourt'
  | 'constitutionalCouncil'
  | 'parliamentarySovereignty'
  | 'dependentCourt';

export type LegalSystemId = 'commonLaw' | 'civilLaw';

export type GameModeId = 'standard' | 'newborn';

export type NewbornScenarioId = 'velvetDivorce' | 'ashesOfIndependence' | 'namelessIsland';

export type VictoryGoalId = 'greatReformer' | 'hegemon' | 'survival';

export interface FlagConfig {
  layout: 'horizontal' | 'vertical' | 'canton' | 'diagonal';
  colors: [string, string, string];
  emblem: 'star' | 'sun' | 'lotus' | 'eagle' | 'none';
}

export interface NationSetup {
  name: string;
  capital: string;
  flag: FlagConfig;
  stateStructure: StateStructureId;
  regime: RegimeId;
  electoralSystem: ElectoralSystemId;
  constitutionalReview: ReviewModelId;
  legalSystem: LegalSystemId;
  gameMode: GameModeId;
  scenario: NewbornScenarioId | null;
  victoryGoal: VictoryGoalId;
  asymmetricScenario?: AsymmetricScenarioId | null;
  multipolarEnabled?: boolean;
  /** Randomize the initial macroeconomy and diplomatic situation from this setup seed. */
  randomizeWorld?: boolean;
  startingTrait?: string;
  startingDoctrine?: ForeignDoctrineId;
  seed: number;
}

export interface NationPreset {
  id: string;
  name: string;
  tagline: string;
  difficultyLabel: string;
  description: string;
  setup: Omit<NationSetup, 'seed'>;
}
