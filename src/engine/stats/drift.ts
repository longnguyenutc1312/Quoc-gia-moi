import type { DerivedModifiers, FactionId, GameState } from '@/types';
import { BALANCE } from '@/data/balance';
import { clamp, round1 } from '@/engine/core/math';
import { computePayrollShare, getFundingTier } from '@/engine/economy/budget';

export function applyMinistryAndMacroDrift(
  state: GameState,
  derived: DerivedModifiers,
): GameState {
  const next = structuredClone(state);
  const { budget, taxes } = next.economy;

  // 1. Drift cơ bản từ Hiến pháp
  next.macro.stability = round1(clamp(next.macro.stability + derived.values.stabilityDrift, 0, 100));
  next.macro.corruption = round1(clamp(next.macro.corruption + derived.values.corruptionDrift, 0, 100));
  next.macro.polarization = round1(
    clamp(next.macro.polarization + derived.values.polarizationDrift, 0, 100),
  );

  // 2. Tác động 3 ngưỡng ngân sách của 5 Bộ
  const finTier = getFundingTier(budget.finance);
  if (finTier === 'cut') {
    next.macro.investmentSafety = round1(clamp(next.macro.investmentSafety - 1.5, 0, 100));
  } else if (finTier === 'invest') {
    next.macro.investmentSafety = round1(clamp(next.macro.investmentSafety + 1.0, 0, 100));
  }

  const intTier = getFundingTier(budget.interior);
  if (intTier === 'cut') {
    next.population.citizens.satisfaction = round1(
      clamp(next.population.citizens.satisfaction - 2.5, 0, 100),
    );
    next.macro.stability = round1(clamp(next.macro.stability - 1.5, 0, 100));
  } else if (intTier === 'invest') {
    next.population.citizens.satisfaction = round1(
      clamp(next.population.citizens.satisfaction + 1.5, 0, 100),
    );
    next.macro.stability = round1(clamp(next.macro.stability + 0.8, 0, 100));
  }

  const defTier = getFundingTier(budget.defense);
  if (defTier === 'cut') {
    next.territory.land = round1(clamp(next.territory.land - 1.5, 0, 100));
    next.territory.waters = round1(clamp(next.territory.waters - 1.5, 0, 100));
    next.security.military.loyalty = round1(clamp(next.security.military.loyalty - 2.0, 0, 100));
  } else if (defTier === 'invest') {
    next.territory.land = round1(clamp(next.territory.land + 0.8, 0, 100));
    next.territory.waters = round1(clamp(next.territory.waters + 1.0, 0, 100));
    next.security.military.combatPower = round1(
      clamp(next.security.military.combatPower + 1.0, 0, 120),
    );
  }

  const jusTier = getFundingTier(budget.justice);
  if (jusTier === 'cut') {
    next.core.ruleOfLaw = round1(clamp(next.core.ruleOfLaw - 2.0, 0, 100));
    next.macro.corruption = round1(clamp(next.macro.corruption + 1.2, 0, 100));
    next.bureaucracy.efficiency = round1(clamp(next.bureaucracy.efficiency - 1.0, 10, 100));
  } else if (jusTier === 'invest') {
    next.core.ruleOfLaw = round1(clamp(next.core.ruleOfLaw + 1.2, 0, 100));
    next.macro.corruption = round1(clamp(next.macro.corruption - 0.6, 0, 100));
    next.bureaucracy.efficiency = round1(clamp(next.bureaucracy.efficiency + 0.8, 10, 100));
  }

  const forTier = getFundingTier(budget.foreign);
  if (forTier === 'cut') {
    next.core.diplomacy = round1(clamp(next.core.diplomacy - 1.8, 0, 100));
  } else if (forTier === 'invest') {
    next.core.diplomacy = round1(clamp(next.core.diplomacy + 1.2, 0, 100));
  }

  // 3. Pháp quyền thấp đẩy tham nhũng tăng âm thầm
  if (next.core.ruleOfLaw < 35) {
    next.macro.corruption = round1(clamp(next.macro.corruption + 0.8, 0, 100));
  }

  // 4. Cập nhật Bộ máy hành chính
  next.bureaucracy.payrollShare = computePayrollShare(next.bureaucracy, next.macro.corruption);
  if (next.bureaucracy.payrollShare > 65) {
    next.bureaucracy.redTape = round1(clamp(next.bureaucracy.redTape + 0.8, 5, 95));
  } else if (next.bureaucracy.eGov) {
    next.bureaucracy.redTape = round1(clamp(next.bureaucracy.redTape - 0.8, 5, 95));
  }

  // 5. Phản ứng của người dân trước thuế & lạm phát
  const vatPain = Math.max(0, taxes.vat - 0.12) * 18;
  const incomePain = Math.max(0, taxes.income - 0.25) * 12;
  const inflationPain = Math.max(0, next.macro.inflation - 5) * 0.45;
  const citizenDelta = -vatPain - incomePain - inflationPain + (next.macro.gdpGrowth > 3 ? 0.6 : -0.6);
  next.population.citizens.satisfaction = round1(
    clamp(next.population.citizens.satisfaction + citizenDelta, 0, 100),
  );

  // Người nước ngoài nhạy cảm với thuế DN, pháp quyền và không phận
  const foreignerDelta =
    (0.24 - taxes.corporate) * 10 +
    (next.core.ruleOfLaw > 65 ? 0.8 : next.core.ruleOfLaw < 35 ? -1.5 : 0) +
    (next.territory.airspace < 50 ? -2.0 : 0);
  next.population.foreigners.satisfaction = round1(
    clamp(next.population.foreigners.satisfaction + foreignerDelta, 0, 100),
  );

  // 6. Phản ứng của 6 Nhóm lợi ích
  const factionDeltas: Record<FactionId, number> = {
    military: defTier === 'cut' ? -2.5 : defTier === 'invest' ? 1.5 : 0.2,
    bureaucracy:
      next.bureaucracy.recruitment === 'patronage'
        ? 0.8
        : jusTier === 'cut'
          ? -0.8
          : 0.2,
    oligarchs:
      (0.24 - taxes.corporate) * 14 +
      (0.1 - taxes.property) * 12 +
      (next.macro.investmentSafety > 60 ? 0.8 : -0.8),
    labor:
      (intTier === 'invest' ? 2.0 : intTier === 'cut' ? -3.0 : 0) +
      (0.11 - taxes.vat) * 20 -
      Math.max(0, next.macro.inflation - 6) * 0.3,
    middleClass:
      (0.22 - taxes.income) * 14 -
      Math.max(0, next.macro.inflation - 4.5) * 0.6 -
      Math.max(0, next.bureaucracy.redTape - 40) * 0.08,
    international:
      (forTier === 'invest' ? 1.4 : forTier === 'cut' ? -1.8 : 0) +
      (next.core.ruleOfLaw > 65 ? 0.8 : next.core.ruleOfLaw < 35 ? -2.5 : 0),
  };

  for (const id of Object.keys(next.factions) as FactionId[]) {
    const f = next.factions[id];
    f.approval = round1(clamp(f.approval + factionDeltas[id], 0, 100));
    if (f.punishmentCooldown > 0) {
      f.punishmentCooldown -= 1;
    }

    // Đòn trừng phạt nếu approval < 25 và power > 60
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
          text: `Cảnh báo: Phe ${id === 'oligarchs' ? 'Tài phiệt' : id === 'labor' ? 'Công đoàn' : id === 'middleClass' ? 'Trung lưu' : id === 'international' ? 'Quốc tế' : id === 'military' ? 'Quân đội' : 'Quan chức'} tung đòn trừng phạt do bất mãn sâu sắc.`,
        },
        ...next.log,
      ].slice(0, 50);
    }
  }

  // 7. Tổng hợp Tỷ lệ ủng hộ (approval)
  const targetApproval =
    next.population.citizens.satisfaction * 0.45 +
    next.factions.middleClass.approval * 0.3 +
    next.factions.labor.approval * 0.15 +
    clamp(50 + next.macro.gdpGrowth * 4 - next.macro.inflation * 1.2, 0, 100) * 0.1;

  next.macro.approval = round1(
    clamp(next.macro.approval * 0.55 + targetApproval * 0.45, 0, 100),
  );

  // Bẫy Ảo giác Ổn định
  if (next.media.model === 'stateCensorship' && next.security.police.model === 'secretPolice') {
    next.hidden.undergroundPressure = round1(clamp(next.hidden.undergroundPressure + 2.5, 0, 100));
  }

  return next;
}
