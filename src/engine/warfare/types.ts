/** Mô hình chiến tranh khu vực và quản trị hậu chiến. */
export type WarfarePhase = 'peace' | 'front' | 'peaceConference' | 'postwar';
/** Mức giao tranh lưu trong save; none đồng nghĩa không giao tranh. */
export type ConflictLevel = 'none' | 'border_limited' | 'proxy' | 'total_war';
/** Tên mức tương thích mà UI v5 ban đầu đang gửi. */
export type ConflictLevelInput = 'limited' | 'proxy' | 'total';
export type CasusBelli = 'minorityProtection' | 'historicalClaim' | 'bufferSecurity';
export type Mobilization = 'standing' | 'contract' | 'general';
export type PeaceOption = 'annexation' | 'puppet' | 'occupation' | 'landForConcessions';
export type CoinPolicy = 'none' | 'heartsAndMinds' | 'hardSuppression';

export interface OccupiedRegion {
  regionId: string;
  population: number;
  garrison: number;
  garrisonPerThousand: number;
  insurgency: number;
  policy: CoinPolicy;
}

export interface WarfareState {
  phase: WarfarePhase;
  conflictLevel: ConflictLevel | null;
  casusBelli: CasusBelli | null;
  mobilization: Mobilization | null;
  turnsAtWar: number;
  victoryPoints: number;
  warExhaustion: number;
  internationalAlert: number;
  ammunition: number;
  drones: number;
  electronicWarfare: number;
  frontline: number;
  occupiedRegions: OccupiedRegion[];
  peaceConferenceAvailable: boolean;
  postwarPolicy: PeaceOption | null;
  wartimeEconomy: boolean;
  sanctionsActive: boolean;
  frozenForeignReserves: number;
  swiftDisconnected: boolean;
  iccWarrant: boolean;
  stimsonDoctrineLocked: boolean;
}

declare module '@/types/game' {
  interface GameState {
    /** Tùy chọn để save cũ được hydrate an toàn trong engine. */
    warfare?: WarfareState;
  }
}

export interface WarfareGameState {
  warfare?: WarfareState;
  [key: string]: unknown;
}

export interface StartWarInput {
  conflictLevel: ConflictLevelInput | Exclude<ConflictLevel, 'none'>;
  casusBelli: CasusBelli;
  mobilization: Mobilization;
}

export interface LogisticsInput {
  ammunition: number;
  drones: number;
  electronicWarfare: number;
}
