import type { MinistryId } from './economy';

export type MinisterIdeology = 'MARKET' | 'WELFARE' | 'HAWK' | 'REFORM' | 'CRONY';

export interface Minister {
  id: string;
  ministry: MinistryId;
  name: string;
  title: string;
  bio: string;
  competence: number; // 1–10 -> Eff_M = 0.5 + comp/10 - 0.3*(corrupt/100)
  loyalty: number; // 0–100
  ambition: number; // 1–10
  corrupt: number; // 0–100
  ideology: MinisterIdeology;
  partyId?: string; // gắn đảng nhỏ trong liên minh Đại nghị
  tenureTurns: number;
  ultimatumCooldown: number;
  lowBudgetStreak?: number;
}

export interface CabinetState {
  ministers: Record<MinistryId, Minister>;
  recentScapegoatPenaltyTurns: number;
}
