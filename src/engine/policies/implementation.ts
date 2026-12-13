import type { GameState } from '@/types';
import { POLICY_MAP } from '@/data';
import { isBureaucracySlowdown } from '@/engine/bureaucracy';
import { getMinistryEfficiency } from '@/engine/cabinet/efficiency';
import { clamp, round2 } from '@/engine/core/math';
import { applyEffects } from '@/engine/events/effects';

function applySpecialPolicyFlags(state: GameState, policyId: string): GameState {
  const next = structuredClone(state);
  switch (policyId) {
    case 'fin_b1_t2':
      next.economy.centralBankIndependent = true;
      break;
    case 'fin_b2_t3':
      next.economy.currency = 'dollarized';
      break;
    case 'int_b1_t1':
      if (next.newborn) next.newborn.citizenship = 'zeroOption';
      break;
    case 'int_b1_t3':
      next.bureaucracy.eGov = true;
      next.bureaucracy.redTape = Math.max(5, next.bureaucracy.redTape - 14);
      break;
    case 'int_b2_t1':
      if (next.newborn) next.newborn.citizenship = 'screening';
      break;
    case 'int_b2_t2':
      next.media.model = 'stateCensorship';
      next.media.censorship = Math.min(100, next.media.censorship + 25);
      break;
    case 'def_b1_t3':
      next.security.military.professional = true;
      next.security.military.doctrine = 'civilianControl';
      next.security.military.coupRisk = Math.max(0, next.security.military.coupRisk - 10);
      break;
    case 'def_b2_t1':
      next.security.military.doctrine = 'counterweightGuard';
      next.security.military.coupRisk = Math.max(0, Math.round(next.security.military.coupRisk * 0.5));
      break;
    case 'def_b2_t2':
      next.security.police.model = 'secretPolice';
      next.security.police.strength = Math.min(100, next.security.police.strength + 15);
      break;
    case 'def_b2_t3':
      next.judiciary.emergencyActive = true;
      next.judiciary.emergencyTurns += 4;
      break;
    case 'jus_b2_t3':
      next.legislature.termLimitRemoved = true;
      next.legislature.termLimit = null;
      break;
    case 'for_b2_t2':
      next.diplomacy.hedging = true;
      break;
    case 'for_b2_t3':
      next.diplomacy.patron = 'borea';
      break;
  }
  return next;
}

export function computeEffectivePolicyStrength(
  baseStrength: number,
  efficiency: number,
  corruption: number,
  ministryEfficiency = 1,
): number {
  const eff = clamp(efficiency, 10, 100) / 100;
  const corr = 1 - clamp(corruption, 0, 100) / 100;
  return round2(clamp(baseStrength * eff * corr * ministryEfficiency, 0.1, 1.5));
}

export function tickPolicies(state: GameState): GameState {
  let next = structuredClone(state);
  const chilling = next.hidden.chillingEffectTurns > 0;
  const slowdown = isBureaucracySlowdown(next);

  if (chilling) {
    next.hidden.chillingEffectTurns = Math.max(0, next.hidden.chillingEffectTurns - 1);
  }

  const policyIds = Object.keys(next.policies.enacted);
  for (const id of policyIds) {
    const node = POLICY_MAP[id];
    const enacted = next.policies.enacted[id];
    if (!node || !enacted) continue;

    if (!enacted.active) {
      // Nếu đang chịu tâm lý sợ sai hoặc bộ máy "cù nhầy", tiến độ dự án bị chững lại
      if (!chilling && (!slowdown || next.calendar.turn % 2 === 0)) {
        enacted.lagRemaining = Math.max(0, enacted.lagRemaining - 1);
      }

      if (enacted.lagRemaining === 0) {
        enacted.active = true;
        const effective = computeEffectivePolicyStrength(
          enacted.strength,
          next.bureaucracy.efficiency,
          next.macro.corruption,
          getMinistryEfficiency(next, node.ministry),
        );
        next = applyEffects(next, node.effects, {
          source: node.name,
          scale: effective,
        });
        next = applySpecialPolicyFlags(next, id);
        next.log = [
          {
            turn: next.calendar.turn,
            category: 'policy' as const,
            text: `Chính sách "${node.name}" chính thức có hiệu lực (hiệu suất ${Math.round(effective * 100)}%).`,
          },
          ...next.log,
        ].slice(0, 50);
      }
    } else if (node.ongoing.length > 0) {
      const effective = computeEffectivePolicyStrength(
        enacted.strength,
        next.bureaucracy.efficiency,
        next.macro.corruption,
      );
      next = applyEffects(next, node.ongoing, {
        source: node.name,
        scale: effective,
      });
    }
  }

  return next;
}

export function tickTimedEffects(state: GameState): GameState {
  let next = structuredClone(state);
  const remaining = [];

  for (const timed of next.events.timedEffects) {
    next = applyEffects(next, timed.effects, { source: timed.source });
    if (timed.turnsLeft > 1) {
      remaining.push({ ...timed, turnsLeft: timed.turnsLeft - 1 });
    }
  }

  next.events.timedEffects = remaining;

  // Giảm cooldown của các thẻ sự kiện
  const nextCooldowns: Record<string, number> = {};
  for (const [eventId, cd] of Object.entries(next.events.cooldowns)) {
    if (cd > 1) nextCooldowns[eventId] = cd - 1;
  }
  next.events.cooldowns = nextCooldowns;

  return next;
}
