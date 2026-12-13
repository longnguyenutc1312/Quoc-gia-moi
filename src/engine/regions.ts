import type { DerivedModifiers, GameState } from '@/types';
import { clamp, round1, weightedAverage } from '@/engine/core/math';
import { nextFloat } from '@/engine/core/rng';
import { imposeSanction } from '@/engine/diplomacy/sanctions';

export function updateRegions(state: GameState, derived: DerivedModifiers): GameState {
  const next = structuredClone(state);
  const taxBurden =
    (next.economy.taxes.income + next.economy.taxes.vat - 0.3) * 10;

  const regionInputs: { value: number; weight: number }[] = [];

  for (const region of Object.values(next.regions)) {
    const autonomyRelief =
      region.autonomy === 'autonomous' ? -1.5 : region.autonomy === 'devolved' ? -0.6 : 0.4;
    const identityFriction = region.hasIdentity ? 0.8 : 0;
    const deltaDiscontent =
      (Math.max(0, taxBurden) + identityFriction + autonomyRelief) *
      derived.values.regionalUnrestMult;

    region.discontent = round1(clamp(region.discontent + deltaDiscontent * 0.4, 0, 100));

    if (region.discontent >= 70) {
      region.insurgency = round1(
        clamp(region.insurgency + 3.5 * derived.values.secessionRiskMult, 0, 100),
      );
    } else if (region.discontent < 45 && region.insurgency > 0) {
      region.insurgency = round1(clamp(region.insurgency - 3.0, 0, 100));
    }

    if (region.discontent > 65) {
      region.control = round1(
        clamp(region.control - 1.2 * derived.values.secessionRiskMult, 0, 100),
      );
    } else if (next.economy.budget.defense >= 100 && region.control < 95 && region.control > 0) {
      region.control = round1(clamp(region.control + 0.5, 0, 100));
    }

    regionInputs.push({ value: region.control, weight: region.population });
  }

  if (regionInputs.length > 0) {
    const avgControl = weightedAverage(regionInputs);
    next.territory.land = round1(clamp(next.territory.land * 0.6 + avgControl * 0.4, 0, 100));
  }

  return next;
}

export function handleRegionSecession(
  state: GameState,
  regionId: string,
  action: 'crackdown' | 'autonomy' | 'referendum',
): { ok: boolean; error?: string; seceded?: boolean; state: GameState } {
  const region = state.regions[regionId];
  if (!region) return { ok: false, error: 'Vùng lãnh thổ không tồn tại.', state };
  if (region.control <= 0) {
    return { ok: false, error: 'Vùng này đã mất kiểm soát hoàn toàn.', state };
  }

  const pcCost = action === 'autonomy' ? 8 : 6;
  if (state.resources.politicalCapital < pcCost) {
    return { ok: false, error: `Cần ${pcCost} Vốn chính trị.`, state };
  }

  let next = structuredClone(state);
  next.resources.politicalCapital = round1(next.resources.politicalCapital - pcCost);
  const target = next.regions[regionId];

  if (action === 'crackdown') {
    target.control = round1(clamp(target.control + 20, 0, 100));
    target.insurgency = round1(clamp(target.insurgency - 25, 0, 100));
    target.discontent = round1(clamp(target.discontent + 8, 0, 100));
    next.core.diplomacy = round1(clamp(next.core.diplomacy - 10, 0, 100));
    next.core.ruleOfLaw = round1(clamp(next.core.ruleOfLaw - 8, 0, 100));
    if (next.security.military.doctrine === 'civilianControl') {
      next.security.military.loyalty = round1(
        clamp(next.security.military.loyalty - 8, 0, 100),
      );
    }
    next = imposeSanction(next, 'valeria', 'targeted', 4);
    next.log = [
      {
        turn: next.calendar.turn,
        category: 'security' as const,
        text: `Điều quân trấn áp phong trào ly khai tại ${target.name}.`,
      },
      ...next.log,
    ].slice(0, 50);
    return { ok: true, seceded: false, state: next };
  }

  if (action === 'autonomy') {
    target.autonomy = 'autonomous';
    target.discontent = round1(clamp(target.discontent - 32, 0, 100));
    target.insurgency = 0;
    target.taxShare = round1(Math.max(0.35, target.taxShare - 0.15));
    next.core.ruleOfLaw = round1(clamp(next.core.ruleOfLaw + 6, 0, 100));
    next.core.diplomacy = round1(clamp(next.core.diplomacy + 6, 0, 100));
    next.log = [
      {
        turn: next.calendar.turn,
        category: 'policy' as const,
        text: `Trao quy chế Tự trị mở rộng cho ${target.name}, dập tắt nguy cơ ly khai.`,
      },
      ...next.log,
    ].slice(0, 50);
    return { ok: true, seceded: false, state: next };
  }

  // Trưng cầu dân ý: 30% rủi ro tách
  const { value, nextState } = nextFloat(next.rngState);
  next.rngState = nextState;
  const seceded = value < 0.3;

  if (seceded) {
    target.control = 0;
    target.insurgency = 0;
    next.territory.land = round1(clamp(next.territory.land - 18, 0, 100));
    next.macro.stability = round1(clamp(next.macro.stability - 15, 0, 100));
    next.macro.approval = round1(clamp(next.macro.approval - 12, 0, 100));
    next.log = [
      {
        turn: next.calendar.turn,
        category: 'security' as const,
        text: `Trưng cầu dân ý thất bại: ${target.name} bỏ phiếu tách khỏi quốc gia!`,
      },
      ...next.log,
    ].slice(0, 50);
  } else {
    target.discontent = round1(clamp(target.discontent - 35, 0, 100));
    target.insurgency = 0;
    target.control = round1(clamp(target.control + 15, 0, 100));
    next.core.diplomacy = round1(clamp(next.core.diplomacy + 10, 0, 100));
    next.macro.stability = round1(clamp(next.macro.stability + 8, 0, 100));
    next.log = [
      {
        turn: next.calendar.turn,
        category: 'policy' as const,
        text: `Trưng cầu dân ý thành công: Đa số cử tri ${target.name} chọn ở lại quốc gia.`,
      },
      ...next.log,
    ].slice(0, 50);
  }

  return { ok: true, seceded, state: next };
}
