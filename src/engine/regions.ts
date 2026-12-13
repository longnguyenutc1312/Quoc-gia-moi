import type { DerivedModifiers, GameState } from '@/types';
import { clamp, round1, weightedAverage } from '@/engine/core/math';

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

    if (region.discontent > 65) {
      region.control = round1(
        clamp(region.control - 1.2 * derived.values.secessionRiskMult, 0, 100),
      );
    } else if (next.economy.budget.defense >= 100 && region.control < 95) {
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
