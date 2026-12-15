import type { ExileRestorationPath, ExileState, GameState } from '@/types';
import { clamp, round1 } from '@/engine/core/math';
import { drawTurnEvents } from '@/engine/events/deck';

export interface RestorationPathInfo {
  id: ExileRestorationPath;
  name: string;
  requirementLabel: string;
  consequenceLabel: string;
  unlocked: boolean;
}

export function getAvailableRestorationPaths(exile: ExileState): RestorationPathInfo[] {
  return [
    {
      id: 'velvetRevolution',
      name: 'Cách mạng Nhung / Bất tuân Dân sự',
      requirementLabel: 'Mạng lưới Ngầm ≥ 75% VÀ Bất ổn Địch ≥ 85%',
      consequenceLabel:
        'Trở về nắm quyền trong sự ủng hộ của toàn dân: Lòng dân & Pháp quyền tăng mạnh.',
      unlocked: exile.network >= 75 && exile.enemyInstability >= 85,
    },
    {
      id: 'counterCoup',
      name: 'Đảo chính Ngược / Nội gián Quân đội',
      requirementLabel: 'Bất ổn Địch ≥ 90% VÀ Quỹ Lưu vong ≥ 5.0 tỷ',
      consequenceLabel:
        'Lật đổ nhanh gọn bằng nội gián quân đội, nhưng bộ máy kế thừa nhiều phe phái và Tham nhũng cao.',
      unlocked: exile.enemyInstability >= 90 && exile.exileFund >= 5.0,
    },
    {
      id: 'internationalMediation',
      name: 'Hòa giải Dân tộc & Bầu cử Giám sát HĐLQG',
      requirementLabel: 'Chính danh Quốc tế ≥ 80% VÀ Bất ổn Địch ≥ 70%',
      consequenceLabel:
        'Hội đồng Liên quốc gia bảo trợ Chính phủ Liên minh lâm thời và tổ chức bầu cử lại với vị thế quốc tế cao.',
      unlocked: exile.legitimacy >= 80 && exile.enemyInstability >= 70,
    },
  ];
}

export function executeRestoration(
  state: GameState,
  path: ExileRestorationPath,
): { ok: boolean; error?: string; state: GameState } {
  if (!state.exile || !state.exile.active) {
    return { ok: false, error: 'Không ở trong chế độ Chính phủ Lưu vong.', state };
  }

  const info = getAvailableRestorationPaths(state.exile).find((p) => p.id === path);
  if (!info || !info.unlocked) {
    return { ok: false, error: 'Chưa đủ điều kiện kích hoạt con đường Phục quốc này.', state };
  }

  const next = structuredClone(state);
  const exileFundLeft = next.exile!.exileFund;

  next.status = 'playing';
  next.exile = null;
  next.outcome = null;
  next.resources.politicalCapital = 55;
  next.resources.treasury = round1(Math.max(next.resources.treasury, 35) + exileFundLeft);
  next.hidden.undergroundPressure = 12;

  if (path === 'velvetRevolution') {
    next.core.population = round1(clamp(Math.max(next.core.population, 78), 0, 100));
    next.core.ruleOfLaw = round1(clamp(Math.max(next.core.ruleOfLaw, 74), 0, 100));
    next.macro.approval = 76;
    next.macro.stability = 68;
    for (const grp of Object.values(next.population)) {
      grp.satisfaction = round1(clamp(Math.max(grp.satisfaction, 74), 0, 100));
    }
  } else if (path === 'counterCoup') {
    next.exile = null;
    next.macro.corruption = round1(clamp(next.macro.corruption + 22, 0, 100));
    next.macro.stability = 54;
    next.macro.approval = 52;
    next.security.military.loyalty = 78;
    next.security.military.coupRisk = 18;
  } else {
    // internationalMediation
    next.core.diplomacy = round1(clamp(Math.max(next.core.diplomacy, 82), 0, 100));
    next.diplomacy.recognitionLevel = 'deJure';
    next.macro.stability = 62;
    next.macro.approval = 64;
    if (next.calendar.turnsUntilElection !== null) {
      next.calendar.turnsUntilElection = 8;
    }
  }

  next.events.hand = [];
  const draw = drawTurnEvents(next, 2);
  next.events.hand = draw.drawn;
  next.rngState = draw.nextRngState;

  next.log = [
    {
      turn: next.calendar.turn,
      category: 'exile' as const,
      text: `PHỤC QUỐC THÀNH CÔNG (${info.name})! Bạn chính thức trở lại điều hành quốc gia.`,
    },
    ...next.log,
  ].slice(0, 50);

  return { ok: true, state: next };
}
