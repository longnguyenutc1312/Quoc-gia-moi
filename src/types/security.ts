export interface MilitaryState {
  loyalty: number;
  combatPower: number;
  doctrine: 'civilianControl' | 'counterweightGuard' | 'divideRule' | 'economicPrivileges';
  professional: boolean;
  coupRisk: number;
}

export interface PoliceState {
  model: 'ruleOfLaw' | 'secretPolice';
  strength: number;
}

export interface IntelState {
  power: number;
  directorLoyalty: number;
  deepStateRisk: number;
}

export interface WarState {
  enemy: string;
  front: number;
  turns: number;
  rallyTurnsLeft: number;
  allyIntervened: boolean;
}

export interface SecurityState {
  military: MilitaryState;
  police: PoliceState;
  intelligence: IntelState;
  war: WarState | null;
  /** Optional cyber posture fields for backward-compatible saves. */
  cyberDefense?: boolean;
  cyberResilience?: number;
}
