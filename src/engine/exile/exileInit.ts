import type { GameOverReason, GameState } from '@/types';
import { clamp, round1 } from '@/engine/core/math';
import { drawExileEvents } from '@/engine/events/deck';

const EXILE_ELIGIBLE_REASONS: ReadonlySet<GameOverReason> = new Set([
  'coup',
  'palaceCoup',
  'partyPurge',
  'reannexation',
  'electionLost',
  'noConfidence',
  'coalitionCollapse',
  'revolution',
]);

export function canEnterExile(state: GameState): boolean {
  if (!state.outcome || state.outcome.kind !== 'gameOver') return false;
  if (state.exile?.active) return false;
  return EXILE_ELIGIBLE_REASONS.has(state.outcome.reason as GameOverReason);
}

/**
 * Kích hoạt chế độ Chính phủ Lưu vong / Phe Đối lập từ một kết cục thất bại hợp lệ.
 * Tính lượng tài sản tẩu tán (Exile_Fund), Tính chính danh (Legitimacy),
 * Mạng lưới ngầm (Network) và Độ bất ổn của chính quyền mới (Enemy_Instability).
 */
export function enterExileMode(state: GameState): GameState {
  if (!canEnterExile(state)) return state;

  const next = structuredClone(state);
  const reason = next.outcome!.reason as GameOverReason;

  // Quy tắc "Tài sản tẩu tán": phụ thuộc ngoại giao, ngân khố còn lại và đại sứ quán
  const embassyCount = Object.values(next.diplomacy.nations).filter((n) => n.embassy).length;
  const startingFund = round1(
    clamp(4.0 + embassyCount * 1.2 + Math.max(0, next.resources.treasury) * 0.03, 5.0, 25.0),
  );
  const startingLegit = round1(
    clamp(35 + next.core.diplomacy * 0.45 + (next.diplomacy.recognitionLevel === 'deJure' ? 12 : 0), 25, 85),
  );
  const startingNetwork = round1(
    clamp(20 + next.core.population * 0.3 + next.hidden.undergroundPressure * 0.2, 18, 70),
  );
  const startingEnemyInstab = round1(
    clamp(25 + (100 - next.macro.stability) * 0.35 + next.macro.inflation * 0.4, 20, 72),
  );

  next.status = 'exile';
  next.outcome = null;
  next.exile = {
    active: true,
    triggerReason: reason,
    exileFund: startingFund,
    legitimacy: startingLegit,
    network: startingNetwork,
    enemyInstability: startingEnemyInstab,
    allocations: {
      diplomacy: 1.0,
      media: 1.0,
      sabotage: 0.5,
      rebel: 0,
    },
    turnsInExile: 0,
  };

  next.events.hand = [];
  const draw = drawExileEvents(next, 2);
  next.events.hand = draw.drawn;
  next.rngState = draw.nextRngState;

  next.log = [
    {
      turn: next.calendar.turn,
      category: 'exile' as const,
      text: `Thành lập Chính phủ Lưu vong tại hải ngoại (Quỹ ${startingFund} tỷ, Chính danh ${startingLegit}%, Mạng lưới ${startingNetwork}%).`,
    },
    ...next.log,
  ].slice(0, 50);

  return next;
}
