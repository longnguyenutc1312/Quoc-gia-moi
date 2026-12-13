import type { NewbornScenarioId } from './setup';

export interface NewbornState {
  scenario: NewbornScenarioId;
  motherStateId: string;
  montevideo: {
    population: number;
    territory: number;
    government: number;
    capacity: number;
  };
  effectiveControl: number;
  succession: {
    debtShareAccepted: number | null;
    assetsReceived: number;
    embassiesRecovered: number;
    borderTreatyHonored: boolean;
    treatiesRenegotiated: string[];
  };
  citizenship: 'undecided' | 'zeroOption' | 'screening';
  hallsteinActive: boolean;
  motherHostility: number;
  softRecognitionOrgs: string[];
  unBidAttempts: number;
  clientStateRisk: number;
}
