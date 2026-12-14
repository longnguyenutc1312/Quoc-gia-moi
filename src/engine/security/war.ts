import type { GameState } from '@/types';
import { NATION_MAP } from '@/data/nations';
import { clamp, round1 } from '@/engine/core/math';
import { getEffectiveCombatPower } from './military';
import { getDoctrineModifiers } from '@/engine/diplomacy/doctrines';

export function startBorderWar(state: GameState, enemyId = 'maravia'): GameState {
  if (state.security.war) return state;

  const next = structuredClone(state);
  const allyIntervened = Boolean(next.diplomacy.alliance);

  next.security.war = {
    enemy: enemyId,
    front: 50,
    turns: 0,
    rallyTurnsLeft: 2,
    allyIntervened,
  };

  // Hiệu ứng "Tụ tập dưới lá cờ" (+20% Ổn định & Approval 2 lượt đầu)
  next.macro.stability = round1(clamp(next.macro.stability + 20, 0, 100));
  next.macro.approval = round1(clamp(next.macro.approval + 20, 0, 100));
  next.macro.nationalSpirit = round1(clamp(next.macro.nationalSpirit + 15, 0, 100));

  const enemyName = NATION_MAP[enemyId]?.name ?? enemyId;
  next.log = [
    {
      turn: next.calendar.turn,
      category: 'security' as const,
      text: `Chiến tranh biên giới bùng phát với ${enemyName}. Hiệu ứng Tụ tập dưới lá cờ được kích hoạt.`,
    },
    ...next.log,
  ].slice(0, 50);

  return next;
}

export function tickWar(state: GameState): GameState {
  if (!state.security.war) return state;

  const next = structuredClone(state);
  const war = next.security.war!;
  war.turns += 1;

  if (war.rallyTurnsLeft > 0) {
    war.rallyTurnsLeft -= 1;
    // Duy trì khí thế Tụ tập dưới lá cờ trong 2 lượt đầu
    next.macro.stability = round1(clamp(next.macro.stability + 2, 0, 100));
    next.macro.approval = round1(clamp(next.macro.approval + 2, 0, 100));
  } else {
    // Sau 2 lượt đầu: mệt mỏi chiến tranh và tốn ngân sách
    next.macro.stability = round1(clamp(next.macro.stability - 2.5, 0, 100));
    next.macro.approval = round1(clamp(next.macro.approval - 2.0, 0, 100));
    next.resources.treasury = round1(next.resources.treasury - next.macro.gdp * 0.015);
  }

  const effectivePower = getEffectiveCombatPower(next.security.military);
  const allyBonus = war.allyIntervened ? 18 : 0;
  const enemyPower = NATION_MAP[war.enemy]?.militaryStrength ?? 50;

  const doctrineBonus = (getDoctrineModifiers(next).defenseMultiplier - 1) * 15;
  const firstTurnBonus = next.diplomacy.doctrine === 'poisonShrimp' && war.turns === 1 ? 40 : 0;
  const frontDelta = round1((effectivePower + allyBonus + doctrineBonus + firstTurnBonus - enemyPower) * 0.35);
  war.front = round1(clamp(war.front + frontDelta, 0, 100));

  if (war.front >= 100) {
    next.territory.land = round1(clamp(next.territory.land + 10, 0, 100));
    next.macro.nationalSpirit = round1(clamp(next.macro.nationalSpirit + 10, 0, 100));
    next.security.war = null;
    next.log = [
      {
        turn: next.calendar.turn,
        category: 'security' as const,
        text: 'Quân đội giành thắng lợi quyết định trên mặt trận biên giới, ký hiệp định hòa bình có lợi.',
      },
      ...next.log,
    ].slice(0, 50);
  } else if (war.front <= 0) {
    next.territory.land = round1(clamp(next.territory.land - 15, 0, 100));
    next.macro.stability = round1(clamp(next.macro.stability - 12, 0, 100));
    next.security.war = null;
    next.log = [
      {
        turn: next.calendar.turn,
        category: 'security' as const,
        text: 'Mặt trận biên giới vỡ trận, buộc phải ký thỏa thuận đình chiến bất lợi.',
      },
      ...next.log,
    ].slice(0, 50);
  }

  return next;
}

export function negotiateCeasefire(
  state: GameState,
): { ok: boolean; error?: string; state: GameState } {
  if (!state.security.war) {
    return { ok: false, error: 'Hiện không có chiến tranh biên giới.', state };
  }
  const pcCost = 10;
  if (state.resources.politicalCapital < pcCost) {
    return { ok: false, error: `Cần ${pcCost} Vốn chính trị để đàm phán ngừng bắn.`, state };
  }

  const next = structuredClone(state);
  const war = next.security.war!;
  next.resources.politicalCapital = round1(next.resources.politicalCapital - pcCost);
  const favorable = war.front >= 55;
  next.territory.land = round1(
    clamp(next.territory.land + (favorable ? 3 : -4), 0, 100),
  );
  next.core.diplomacy = round1(clamp(next.core.diplomacy + 4, 0, 100));
  next.security.war = null;

  next.log = [
    {
      turn: next.calendar.turn,
      category: 'diplomacy' as const,
      text: 'Đàm phán thành công lệnh ngừng bắn, chấm dứt xung đột biên giới.',
    },
    ...next.log,
  ].slice(0, 50);

  return { ok: true, state: next };
}
