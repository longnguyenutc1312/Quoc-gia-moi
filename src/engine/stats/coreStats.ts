import type { CoreStats, Economy, PopGroup, PopGroupId, Territory } from '@/types';
import { BALANCE } from '@/data/balance';
import { clamp, round1, weightedAverage } from '@/engine/core/math';

export function computePopulationStat(population: Record<PopGroupId, PopGroup>): number {
  const avg = weightedAverage([
    { value: population.citizens.satisfaction, weight: BALANCE.POP_WEIGHT_CITIZENS },
    { value: population.foreigners.satisfaction, weight: BALANCE.POP_WEIGHT_FOREIGNERS },
    { value: population.stateless.satisfaction, weight: BALANCE.POP_WEIGHT_STATELESS },
  ]);
  return round1(clamp(avg, 0, 100));
}

export function computeTerritoryStat(territory: Territory): number {
  const score =
    territory.land * BALANCE.TERRITORY_WEIGHT_LAND +
    territory.waters * BALANCE.TERRITORY_WEIGHT_WATERS +
    territory.airspace * BALANCE.TERRITORY_WEIGHT_AIRSPACE;
  return round1(clamp(score, 0, 100));
}

/**
 * Sức khỏe tài khóa dẫn xuất (0–100) để hiển thị thanh chỉ số Ngân sách ở cột trái.
 */
export function computeFiscalHealth(
  treasury: number,
  publicDebt: number,
  gdp: number,
  economy: Pick<Economy, 'annualRevenueBaseline' | 'deficitStreak'>,
): number {
  const cashScore = clamp((treasury / economy.annualRevenueBaseline) * 55, 0, 65);
  const debtRatio = gdp > 0 ? publicDebt / gdp : 1;
  const debtPenalty = clamp(debtRatio * 40, 0, 55);
  const streakPenalty = economy.deficitStreak * 10;
  return round1(clamp(55 + cashScore - debtPenalty - streakPenalty, 0, 100));
}

export function refreshCoreStats(
  core: CoreStats,
  population: Record<PopGroupId, PopGroup>,
  territory: Territory,
): CoreStats {
  return {
    ...core,
    population: computePopulationStat(population),
    territory: computeTerritoryStat(territory),
  };
}
