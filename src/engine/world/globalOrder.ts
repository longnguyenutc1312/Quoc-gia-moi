import type { GameState, GlobalOrderState, WorldOrderId } from '@/types';
import { clamp, round1, round2 } from '@/engine/core/math';
import { getDoctrineModifiers } from '@/engine/diplomacy/doctrines';

export interface WorldOrderModifiers {
  fdiRuleOfLawMult: number;
  militaryCostMult: number;
  unclosViolationMult: number;
  ruleOfLawDefenseMult: number;
  eezViolationRiskMult: number;
  coreTechValueMult: number;
}

export const WORLD_ORDER_META: Record<
  WorldOrderId,
  { label: string; shortLabel: string; description: string }
> = {
  rulesBased: {
    label: 'Trật tự Pháp quyền Đa phương',
    shortLabel: 'Pháp quyền Đa phương',
    description:
      'HĐLQG, GTO và UNCLOS hoạt động hiệu quả. Pháp quyền hút FDI mạnh (x1.5), chi phí quân sự tăng (x1.2) và vi phạm luật quốc tế bị phạt nặng (x1.5).',
  },
  coldWar: {
    label: 'Chiến tranh Lạnh Mới (Lưỡng cực)',
    shortLabel: 'Chiến tranh Lạnh',
    description:
      'Hai siêu cường Valeria và Korsakov đối đầu gay gắt. Đi dây trung lập bị phạt thiện cảm; chọn hẳn một phe sẽ nhận viện trợ +3% GDP/quý nhưng bị phe kia cấm vận.',
  },
  anarchy: {
    label: 'Đa cực Vô chính phủ (Cường quyền)',
    shortLabel: 'Đa cực Hỗn loạn',
    description:
      'Định chế quốc tế tê liệt. Sức mạnh bảo vệ của Pháp quyền giảm còn 0.4x, nguy cơ xâm phạm EEZ tăng x2.0, nhưng Công nghệ lõi có giá trị x1.5.',
  },
};

export function createInitialGlobalOrder(
  enabled: boolean,
  worldOrder: WorldOrderId = 'rulesBased',
  globalTension = worldOrder === 'anarchy' ? 80 : worldOrder === 'coldWar' ? 58 : 25,
): GlobalOrderState {
  return {
    enabled,
    worldOrder,
    globalTension,
    nextShiftInTurns: 10,
  };
}

export function getWorldOrderModifiers(state: GameState): WorldOrderModifiers {
  if (!state.globalOrder?.enabled) {
    return {
      fdiRuleOfLawMult: 1,
      militaryCostMult: 1,
      unclosViolationMult: 1,
      ruleOfLawDefenseMult: 1,
      eezViolationRiskMult: 1,
      coreTechValueMult: 1,
    };
  }

  switch (state.globalOrder.worldOrder) {
    case 'rulesBased':
      return {
        fdiRuleOfLawMult: 1.5,
        militaryCostMult: 1.2,
        unclosViolationMult: 1.5,
        ruleOfLawDefenseMult: 1.0,
        eezViolationRiskMult: 1.0,
        coreTechValueMult: 1.0,
      };
    case 'coldWar':
      return {
        fdiRuleOfLawMult: 1.0,
        militaryCostMult: 1.0,
        unclosViolationMult: 1.0,
        ruleOfLawDefenseMult: 0.85,
        eezViolationRiskMult: 1.25,
        coreTechValueMult: 1.15,
      };
    case 'anarchy':
      return {
        fdiRuleOfLawMult: 0.7,
        militaryCostMult: 1.0,
        unclosViolationMult: 0.5,
        ruleOfLawDefenseMult: 0.4,
        eezViolationRiskMult: 2.0,
        coreTechValueMult: 1.5,
      };
  }
}

export function resolveOrderFromTension(tension: number): WorldOrderId {
  if (tension >= 75) return 'anarchy';
  if (tension >= 45) return 'coldWar';
  return 'rulesBased';
}

/**
 * Cập nhật Trật tự Thế giới mỗi Quý:
 * - Chiến tranh Lạnh Mới: phạt đi dây khi |Hegemon_A - Hegemon_B| < 20; thưởng viện trợ +3% GDP/quý & cấm vận phe kia nếu > 70.
 * - Đa cực Hỗn loạn: tăng áp lực EEZ nếu quân lực yếu và giảm sức bảo vệ của Pháp quyền (0.4x).
 * - Dịch chuyển trật tự theo chu kỳ & căng thẳng toàn cầu.
 */
export function tickGlobalOrder(state: GameState): GameState {
  if (!state.globalOrder?.enabled) return state;

  const next = structuredClone(state);
  const go = next.globalOrder!;
  const mods = getWorldOrderModifiers(next);

  // 1. Cơ chế đặc thù theo World_Order
  if (go.worldOrder === 'coldWar') {
    const valeria = next.diplomacy.nations['valeria'];
    const korsakov = next.diplomacy.nations['korsakov'];
    if (valeria && korsakov) {
      const diff = Math.abs(valeria.relation - korsakov.relation);
       if (diff < 20) {
         const wirePenalty = 2 * getDoctrineModifiers(next).hedgingPenaltyMultiplier;
         valeria.relation = round1(clamp(valeria.relation - wirePenalty, -100, 100));
         korsakov.relation = round1(clamp(korsakov.relation - wirePenalty, -100, 100));
      }

      if (valeria.relation > 70) {
        const aid = round2((next.macro.gdp * 0.03) / 4);
        next.resources.treasury = round1(next.resources.treasury + aid);
        next.macro.gdpGrowth = round2(clamp(next.macro.gdpGrowth + 0.3, -15, 18));
        if (!next.diplomacy.sanctions.some((s) => s.from === 'korsakov')) {
          next.diplomacy.sanctions.push({
            id: `cw-sanction-korsakov-${next.calendar.turn}`,
            from: 'korsakov',
            type: 'economic',
            turnsLeft: 4,
          });
        }
      } else if (korsakov.relation > 70) {
        const aid = round2((next.macro.gdp * 0.03) / 4);
        next.resources.treasury = round1(next.resources.treasury + aid);
        next.macro.gdpGrowth = round2(clamp(next.macro.gdpGrowth + 0.3, -15, 18));
        if (!next.diplomacy.sanctions.some((s) => s.from === 'valeria')) {
          next.diplomacy.sanctions.push({
            id: `cw-sanction-valeria-${next.calendar.turn}`,
            from: 'valeria',
            type: 'economic',
            turnsLeft: 4,
          });
        }
      }
    }
  } else if (go.worldOrder === 'anarchy') {
    const effectiveDeterrence =
      next.security.military.combatPower +
      next.core.ruleOfLaw * mods.ruleOfLawDefenseMult * 0.35;
    if (effectiveDeterrence < 72) {
      const eezLoss = round1(0.6 * mods.eezViolationRiskMult);
      next.territory.waters = round1(clamp(next.territory.waters - eezLoss, 0, 100));
    }
  }

  // 2. Biến động căng thẳng toàn cầu & Chu kỳ dịch chuyển
  const warCount = Object.values(next.diplomacy.nations).filter((n) => n.tension > 70).length;
  const tensionDrift = warCount > 0 ? 3.5 : go.worldOrder === 'coldWar' ? 1.5 : -1.0;
  go.globalTension = round1(clamp(go.globalTension + tensionDrift, 0, 100));

  go.nextShiftInTurns -= 1;
  if (go.nextShiftInTurns <= 0) {
    go.nextShiftInTurns = 8;
    const prevOrder = go.worldOrder;
    const candidate = resolveOrderFromTension(go.globalTension);
    if (candidate !== prevOrder) {
      go.worldOrder = candidate;
      next.log = [
        {
          turn: next.calendar.turn,
          category: 'world' as const,
          text: `Trật tự Thế giới dịch chuyển sang: ${WORLD_ORDER_META[candidate].label}.`,
        },
        ...next.log,
      ].slice(0, 50);
    }
  }

  return next;
}
