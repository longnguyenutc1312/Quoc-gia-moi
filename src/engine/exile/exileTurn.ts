import type { ExileAllocations, GameState } from '@/types';
import { advanceCalendar, getQuarterLabel } from '@/engine/core/calendar';
import { clamp, round1, round2 } from '@/engine/core/math';
import { drawExileEvents } from '@/engine/events/deck';
import { buildLegacyRecord } from '@/engine/legacy/archetypes';

/**
 * Chuẩn hóa phân bổ ngân sách lưu vong sao cho tổng chi <= exileFund.
 */
export function normalizeExileAllocations(
  allocations: ExileAllocations,
  availableFund: number,
): ExileAllocations {
  const clean: ExileAllocations = {
    diplomacy: Math.max(0, round2(allocations.diplomacy)),
    media: Math.max(0, round2(allocations.media)),
    sabotage: Math.max(0, round2(allocations.sabotage)),
    rebel: Math.max(0, round2(allocations.rebel)),
  };
  const total = clean.diplomacy + clean.media + clean.sabotage + clean.rebel;
  if (total <= availableFund || total <= 0) return clean;
  const ratio = Math.max(0, availableFund) / total;
  return {
    diplomacy: round2(clean.diplomacy * ratio),
    media: round2(clean.media * ratio),
    sabotage: round2(clean.sabotage * ratio),
    rebel: round2(clean.rebel * ratio),
  };
}

/**
 * Xử lý 1 Quý trong chế độ Chính phủ Lưu vong:
 * - Exile_Income = 0.05 * Network + 0.03 * Legitimacy
 * - Exile_Fund = max(0, Exile_Fund + Exile_Income - totalSpend)
 * - Delta_Legit = -2.0 + 4.0 * Spend_Dip + 1.5 * Spend_Media - 5.0 * Spend_Rebel
 * - Delta_Net = 3.0 * Spend_Media + 2.0 * Spend_Sabotage - 0.05 * (100 - Enemy_Instab)
 * - Delta_Instab = 0.04 * Network * (Spend_Sabotage + Spend_Rebel) + 0.03 * Legitimacy - 1.5
 * - Game Over vĩnh viễn nếu Legitimacy <= 0 hoặc (Exile_Fund <= 0 && Network < 10)
 */
export function endExileTurn(state: GameState): GameState {
  if (!state.exile || !state.exile.active) return state;

  const next = structuredClone(state);
  const ex = next.exile!;

  const income = round2(0.05 * ex.network + 0.03 * ex.legitimacy);
  const preSpendFund = round2(ex.exileFund + income);
  const spend = normalizeExileAllocations(ex.allocations, preSpendFund);
  const totalSpend = round2(spend.diplomacy + spend.media + spend.sabotage + spend.rebel);

  ex.exileFund = round1(Math.max(0, preSpendFund - totalSpend));

  const deltaLegit = round2(
    -2.0 + 4.0 * spend.diplomacy + 1.5 * spend.media - 5.0 * spend.rebel,
  );
  const deltaNet = round2(
    3.0 * spend.media + 2.0 * spend.sabotage - 0.05 * (100 - ex.enemyInstability),
  );
  const deltaInstab = round2(
    0.04 * ex.network * (spend.sabotage + spend.rebel) + 0.03 * ex.legitimacy - 1.5,
  );

  ex.legitimacy = round1(clamp(ex.legitimacy + deltaLegit, 0, 100));
  ex.network = round1(clamp(ex.network + deltaNet, 0, 100));
  ex.enemyInstability = round1(clamp(ex.enemyInstability + deltaInstab, 0, 100));
  ex.turnsInExile += 1;
  ex.lastTurnReport = {
    income,
    spent: totalSpend,
    deltaLegit,
    deltaNet,
    deltaInstab,
  };

  // Kiểm tra Game Over vĩnh viễn trong Lưu vong
  if (ex.legitimacy <= 0) {
    ex.active = false;
    next.status = 'gameOver';
    next.outcome = {
      kind: 'gameOver',
      reason: 'exileForgotten',
      turn: next.calendar.turn,
      summary:
        'Tính Chính danh Quốc tế sụt giảm về 0%. Cộng đồng quốc tế công nhận chính quyền mới, Chính phủ Lưu vong chính thức tan rã.',
    };
    next.legacy = buildLegacyRecord(next);
    return next;
  }

  if (ex.exileFund <= 0 && ex.network < 10) {
    ex.active = false;
    next.status = 'gameOver';
    next.outcome = {
      kind: 'gameOver',
      reason: 'exileBankrupt',
      turn: next.calendar.turn,
      summary:
        'Quỹ Lưu vong cạn kiệt hoàn toàn và mạng lưới ngầm trong nước bị xóa sổ. Nỗ lực phục quốc thất bại.',
    };
    next.legacy = buildLegacyRecord(next);
    return next;
  }

  // Sang Quý mới & rút thẻ sự kiện Lưu vong
  next.calendar = advanceCalendar(next.calendar);
  const draw = drawExileEvents(next, 2);
  next.events.hand = [...next.events.hand, ...draw.drawn];
  next.rngState = draw.nextRngState;

  next.log = [
    {
      turn: next.calendar.turn,
      category: 'exile' as const,
      text: `${getQuarterLabel(next.calendar)} (Lưu vong): Thu +${income} tỷ, Chi ${totalSpend} tỷ | Chính danh ${ex.legitimacy}%, Mạng lưới ${ex.network}%, Bất ổn địch ${ex.enemyInstability}%.`,
    },
    ...next.log,
  ].slice(0, 50);

  return next;
}
