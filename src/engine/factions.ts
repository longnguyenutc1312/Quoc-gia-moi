import type { FactionId, GameState } from '@/types';
import { BALANCE } from '@/data/balance';
import { clamp, round1 } from '@/engine/core/math';

const FACTION_NAMES: Record<FactionId, string> = {
  military: 'Quân đội & Tình báo',
  bureaucracy: 'Bộ máy Quan liêu',
  oligarchs: 'Tài phiệt & Doanh nghiệp',
  labor: 'Công đoàn & Lao động',
  middleClass: 'Trung lưu & Công chúng',
  international: 'Quốc tế / Siêu cường',
};

export function appeaseFaction(
  state: GameState,
  factionId: FactionId,
): { state: GameState; error?: string } {
  const pcCost = 6;
  const cashCost = round1(state.economy.annualRevenueBaseline * 0.05);

  if (state.resources.politicalCapital < pcCost) {
    return { state, error: `Cần ${pcCost} Vốn chính trị để nhượng bộ phe ${FACTION_NAMES[factionId]}.` };
  }
  if (state.resources.treasury < cashCost) {
    return { state, error: `Cần ${cashCost} tỷ Ngân sách để đáp ứng yêu sách.` };
  }

  const next = structuredClone(state);
  next.resources.politicalCapital = round1(next.resources.politicalCapital - pcCost);
  next.resources.treasury = round1(next.resources.treasury - cashCost);
  next.factions[factionId].approval = round1(
    clamp(next.factions[factionId].approval + 14, 0, 100),
  );
  next.factions[factionId].power = round1(
    clamp(next.factions[factionId].power + 3, 0, 100),
  );

  next.log = [
    {
      turn: next.calendar.turn,
      category: 'economy' as const,
      text: `Nhượng bộ & xoa dịu ${FACTION_NAMES[factionId]} (+14 hài lòng, chi ${cashCost} tỷ).`,
    },
    ...next.log,
  ].slice(0, 50);

  return { state: next };
}

export function updateFactions(
  state: GameState,
  factionDeltas: Record<FactionId, number>,
): GameState {
  const next = structuredClone(state);

  // Truyền thông tài phiệt tự động tấn công nếu thuế DN > 32%
  if (next.media.model === 'oligarchic' && next.economy.taxes.corporate > 0.32) {
    factionDeltas.oligarchs -= 2.5;
    next.macro.approval = round1(clamp(next.macro.approval - 2, 0, 100));
  }

  for (const id of Object.keys(next.factions) as FactionId[]) {
    const f = next.factions[id];
    f.approval = round1(clamp(f.approval + factionDeltas[id], 0, 100));
    if (f.punishmentCooldown > 0) {
      f.punishmentCooldown -= 1;
    }

    if (
      f.approval < BALANCE.FACTION_PUNISH_APPROVAL &&
      f.power > BALANCE.FACTION_PUNISH_POWER &&
      f.punishmentCooldown === 0
    ) {
      f.punishmentCooldown = BALANCE.FACTION_PUNISH_COOLDOWN;
      next.macro.stability = round1(clamp(next.macro.stability - 4, 0, 100));

      if (id === 'oligarchs') {
        next.macro.investmentSafety = round1(clamp(next.macro.investmentSafety - 6, 0, 100));
        next.macro.gdpGrowth = round1(clamp(next.macro.gdpGrowth - 0.8, -12, 14));
      } else if (id === 'labor') {
        next.population.citizens.satisfaction = round1(
          clamp(next.population.citizens.satisfaction - 5, 0, 100),
        );
      } else if (id === 'middleClass') {
        next.macro.approval = round1(clamp(next.macro.approval - 6, 0, 100));
      } else if (id === 'international') {
        next.core.diplomacy = round1(clamp(next.core.diplomacy - 5, 0, 100));
      } else if (id === 'military') {
        next.security.military.coupRisk = round1(clamp(next.security.military.coupRisk + 6, 0, 100));
      } else if (id === 'bureaucracy') {
        next.bureaucracy.efficiency = round1(clamp(next.bureaucracy.efficiency - 5, 10, 100));
      }

      next.log = [
        {
          turn: next.calendar.turn,
          category: 'economy' as const,
          text: `Cảnh báo: Phe ${FACTION_NAMES[id]} tung đòn trừng phạt do bất mãn sâu sắc.`,
        },
        ...next.log,
      ].slice(0, 50);
    }
  }

  return next;
}
