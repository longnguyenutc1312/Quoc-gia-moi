import type { GameState } from '@/types';
import { ORG_MAP } from '@/data/organizations';
import { clamp, round1 } from '@/engine/core/math';
import { recomputeRecognitionLevel } from './recognition';

export function applyToOrganization(
  state: GameState,
  orgId: string,
): { ok: boolean; error?: string; state: GameState } {
  const meta = ORG_MAP[orgId];
  if (!meta) return { ok: false, error: 'Tổ chức quốc tế không tồn tại.', state };

  const current = state.diplomacy.organizations[orgId];
  if (current?.status === 'member') {
    return { ok: false, error: `Quốc gia đã là thành viên ${meta.acronym}.`, state };
  }
  if (state.resources.politicalCapital < meta.pcCost) {
    return { ok: false, error: `Cần ${meta.pcCost} Vốn chính trị để gia nhập ${meta.acronym}.`, state };
  }
  if (state.core.diplomacy < meta.minDiplomacy) {
    return {
      ok: false,
      error: `Cần Vị thế Quốc tế ≥ ${meta.minDiplomacy}% để đủ điều kiện gia nhập ${meta.acronym}.`,
      state,
    };
  }
  if (state.core.ruleOfLaw < meta.minRuleOfLaw) {
    return {
      ok: false,
      error: `Cần Pháp quyền ≥ ${meta.minRuleOfLaw}% để đáp ứng chuẩn mực ${meta.acronym}.`,
      state,
    };
  }

  const next = structuredClone(state);
  next.resources.politicalCapital = round1(next.resources.politicalCapital - meta.pcCost);
  next.diplomacy.organizations[orgId] = { id: orgId, status: 'member' };

  if (orgId === 'un') {
    next.core.diplomacy = round1(clamp(next.core.diplomacy + 10, 0, 100));
    next.diplomacy.recognitionLevel = recomputeRecognitionLevel(next);
  } else if (orgId === 'wto') {
    next.macro.gdpGrowth = round1(clamp(next.macro.gdpGrowth + 0.7, -10, 15));
    next.macro.investmentSafety = round1(clamp(next.macro.investmentSafety + 8, 0, 100));
  } else if (orgId === 'wb') {
    next.resources.treasury = round1(next.resources.treasury + next.macro.gdp * 0.03);
    next.bureaucracy.efficiency = round1(clamp(next.bureaucracy.efficiency + 5, 0, 100));
  } else if (orgId === 'defensePact') {
    next.diplomacy.alliance = 'defensePact';
    next.diplomacy.hedging = false;
    next.diplomacy.patron = 'valeria';
    if (next.diplomacy.nations.valeria) {
      next.diplomacy.nations.valeria.relation = round1(
        clamp(next.diplomacy.nations.valeria.relation + 15, -100, 100),
      );
    }
    if (next.diplomacy.nations.korsakov) {
      next.diplomacy.nations.korsakov.relation = round1(
        clamp(next.diplomacy.nations.korsakov.relation - 18, -100, 100),
      );
      next.diplomacy.nations.korsakov.tension = round1(
        clamp(next.diplomacy.nations.korsakov.tension + 15, 0, 100),
      );
    }
  } else if (orgId === 'humanRightsCourt') {
    next.core.ruleOfLaw = round1(clamp(next.core.ruleOfLaw + 12, 0, 100));
    next.core.diplomacy = round1(clamp(next.core.diplomacy + 8, 0, 100));
  }

  next.log = [
    {
      turn: next.calendar.turn,
      category: 'diplomacy' as const,
      text: `Chính thức trở thành thành viên của ${meta.name} (${meta.acronym}).`,
    },
    ...next.log,
  ].slice(0, 50);

  return { ok: true, state: next };
}

export function requestImfBailout(
  state: GameState,
): { ok: boolean; error?: string; state: GameState } {
  const imfStatus = state.diplomacy.organizations.imf?.status;
  if (imfStatus !== 'member') {
    return { ok: false, error: 'Cần gia nhập ISF trước khi xin gói vay cứu trợ.', state };
  }
  if (state.events.flags.imfAusterityActive) {
    return { ok: false, error: 'Đang trong thời gian thực thi điều kiện Thắt lưng buộc bụng của ISF.', state };
  }

  const next = structuredClone(state);
  const bailoutAmount = round1(Math.max(15, next.macro.gdp * 0.08));
  next.resources.treasury = round1(next.resources.treasury + bailoutAmount);
  next.macro.publicDebt = round1(next.macro.publicDebt + bailoutAmount * 0.9);
  next.macro.stability = round1(clamp(next.macro.stability - 12, 0, 100));
  next.factions.labor.approval = round1(clamp(next.factions.labor.approval - 18, 0, 100));
  next.events.flags.imfAusterityActive = true;

  next.events.timedEffects.push({
    id: `imf_austerity_${next.calendar.turn}`,
    source: 'Điều kiện Thắt lưng buộc bụng ISF',
    turnsLeft: 4,
    effects: [
      { kind: 'faction', id: 'labor', approval: -3 },
      { kind: 'stat', path: 'macro.stability', delta: -2 },
    ],
  });

  next.log = [
    {
      turn: next.calendar.turn,
      category: 'diplomacy' as const,
      text: `Nhận gói cứu trợ ISF (+${bailoutAmount} tỷ) kèm điều kiện Thắt lưng buộc bụng trong 4 Quý.`,
    },
    ...next.log,
  ].slice(0, 50);

  return { ok: true, state: next };
}
