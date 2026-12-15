import type { GameState, Sanction } from '@/types';
import { clamp, round1 } from '@/engine/core/math';
import { getDoctrineModifiers } from './doctrines';
import { getPartnershipSanctionReduction } from './summits';

export function imposeSanction(
  state: GameState,
  from: string,
  type: Sanction['type'],
  turns: number | null,
): GameState {
  const next = structuredClone(state);
  const already = next.diplomacy.sanctions.find(
    (s) => s.from === from && s.type === type,
  );
  if (already) {
    already.turnsLeft = turns;
    return next;
  }

  next.diplomacy.sanctions.push({
    id: `sanc_${from}_${type}_${next.calendar.turn}`,
    from,
    type,
    turnsLeft: turns,
  });

  next.log = [
    {
      turn: next.calendar.turn,
      category: 'diplomacy' as const,
      text: `${from.toUpperCase()} áp đặt lệnh cấm vận (${type}) đối với quốc gia của bạn.`,
    },
    ...next.log,
  ].slice(0, 50);

  return next;
}

export function tickSanctions(state: GameState): GameState {
  if (state.diplomacy.sanctions.length === 0) return state;

  const next = structuredClone(state);
  const remaining: Sanction[] = [];
  // Lá chắn Silicon (Core_Tech >= 75) giảm 60% thiệt hại cấm vận; Kỳ lân/Siêu Kỳ lân tăng sức chống chịu
  const shieldScale = next.industrial?.siliconShieldActive ? 0.4 : 1.0;
  const unicornResilience = Math.min(0.25, (next.industrial?.unicorns ?? 0) * 0.05);
  const aciScale = next.diplomacy.antiCoercionInstrument ? 0.7 : 1;
  const doctrineScale = getDoctrineModifiers(next).sanctionMultiplier;
  const partnershipReduction = getPartnershipSanctionReduction(next);
  const currencyScale = next.economy.digitalCurrency === 'surveillanceCbdc' ? 0.75 : 1;
  const dmgScale = Math.max(
    0.25,
    shieldScale * (1 - unicornResilience) * (1 - partnershipReduction) * currencyScale * doctrineScale,
  );

  for (const s of next.diplomacy.sanctions) {
    switch (s.type) {
      case 'targeted':
        next.factions.oligarchs.approval = round1(
          clamp(next.factions.oligarchs.approval - 3 * dmgScale, 0, 100),
        );
        next.security.military.loyalty = round1(
          clamp(next.security.military.loyalty - 2 * dmgScale, 0, 100),
        );
        break;
      case 'economic':
        next.macro.gdpGrowth = round1(clamp(next.macro.gdpGrowth - 0.8 * dmgScale * aciScale, -10, 15));
        next.macro.investmentSafety = round1(
          clamp(next.macro.investmentSafety - 4 * dmgScale * aciScale, 0, 100),
        );
        break;
      case 'technology':
        next.macro.gdpGrowth = round1(clamp(next.macro.gdpGrowth - 0.5 * dmgScale * aciScale, -10, 15));
        next.bureaucracy.efficiency = round1(
          clamp(next.bureaucracy.efficiency - 2 * dmgScale * aciScale, 0, 100),
        );
        break;
      case 'swiftCutoff':
        next.macro.gdpGrowth = round1(clamp(next.macro.gdpGrowth - 1.5 * dmgScale * aciScale, -10, 15));
        next.macro.inflation = round1(clamp(next.macro.inflation + 1.5 * dmgScale * aciScale, -5, 100));
        next.resources.treasury = round1(
          next.resources.treasury - next.macro.gdp * 0.015 * dmgScale * aciScale,
        );
        break;
    }

    if (s.turnsLeft === null) {
      remaining.push(s);
    } else if (s.turnsLeft - 1 > 0) {
      remaining.push({ ...s, turnsLeft: s.turnsLeft - 1 });
    }
  }

  next.diplomacy.sanctions = remaining;
  return next;
}

export function negotiateSanctionRelief(
  state: GameState,
  sanctionId: string,
): { ok: boolean; error?: string; state: GameState } {
  const target = state.diplomacy.sanctions.find((s) => s.id === sanctionId);
  if (!target) return { ok: false, error: 'Không tìm thấy lệnh cấm vận.', state };

  const pcCost = 10;
  if (state.resources.politicalCapital < pcCost) {
    return { ok: false, error: `Cần ${pcCost} Vốn chính trị để đàm phán dỡ bỏ cấm vận.`, state };
  }
  if (state.core.diplomacy < 45 && state.core.ruleOfLaw < 45) {
    return {
      ok: false,
      error: 'Cần Vị thế Quốc tế ≥ 45% hoặc Pháp quyền ≥ 45% để đàm phán dỡ cấm vận.',
      state,
    };
  }

  const next = structuredClone(state);
  next.resources.politicalCapital = round1(next.resources.politicalCapital - pcCost);
  next.diplomacy.sanctions = next.diplomacy.sanctions.filter((s) => s.id !== sanctionId);
  next.core.diplomacy = round1(clamp(next.core.diplomacy + 3, 0, 100));

  next.log = [
    {
      turn: next.calendar.turn,
      category: 'diplomacy' as const,
      text: `Đàm phán thành công dỡ bỏ lệnh cấm vận từ ${target.from}.`,
    },
    ...next.log,
  ].slice(0, 50);

  return { ok: true, state: next };
}
