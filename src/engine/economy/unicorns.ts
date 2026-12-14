import type {
  GameState,
  IndustrialState,
  UnicornCompany,
  UnicornSector,
  UnicornTier,
} from '@/types';
import { clamp, round1, round2 } from '@/engine/core/math';

export type UnicornActionType = 'subsidize' | 'windfallTax' | 'antitrustSplit';

export const UNICORN_SECTOR_LABELS: Record<UnicornSector, string> = {
  semiconductor: 'Bán dẫn',
  aiCloud: 'AI & Điện toán đám mây',
  biotech: 'Công nghệ sinh học',
  fintech: 'FinTech',
  cleanEnergy: 'Năng lượng sạch',
};

export const UNICORN_TIER_LABELS: Record<UnicornTier, string> = {
  startup: 'Khởi nghiệp (<1 tỷ)',
  unicorn: 'Kỳ lân (≥1 tỷ)',
  decacorn: 'Siêu Kỳ lân (≥10 tỷ)',
};

const UNICORN_TEMPLATES: Array<{ name: string; sector: UnicornSector }> = [
  { name: 'Lạc Việt Semi', sector: 'semiconductor' },
  { name: 'Hồng Hà AI', sector: 'aiCloud' },
  { name: 'Bách Thảo Bio', sector: 'biotech' },
  { name: 'Sông Hồng Pay', sector: 'fintech' },
  { name: 'Thái Dương Green', sector: 'cleanEnergy' },
  { name: 'Trường Sơn Silicon', sector: 'semiconductor' },
  { name: 'Mê Kông Cloud', sector: 'aiCloud' },
  { name: 'Vân Đồn Biotech', sector: 'biotech' },
  { name: 'Cửu Long FinTech', sector: 'fintech' },
  { name: 'Bạch Đằng Wind', sector: 'cleanEnergy' },
];

export function resolveUnicornTier(valuation: number): UnicornTier {
  if (valuation >= 10) return 'decacorn';
  if (valuation >= 1) return 'unicorn';
  return 'startup';
}

export function createUnicornCompany(
  index: number,
  initialValuation = 1.4,
  idSuffix = '',
): UnicornCompany {
  const tpl = UNICORN_TEMPLATES[index % UNICORN_TEMPLATES.length];
  const val = round2(Math.max(0.4, initialValuation));
  return {
    id: `unicorn_${index}_${tpl.sector}${idSuffix}`,
    name: index >= UNICORN_TEMPLATES.length ? `${tpl.name} ${Math.floor(index / UNICORN_TEMPLATES.length) + 1}` : tpl.name,
    sector: tpl.sector,
    valuation: val,
    tier: resolveUnicornTier(val),
    satisfaction: 68,
    rdBoostTurns: 0,
    antitrustSplit: false,
  };
}

export function ensureUnicornCompanies(ind: IndustrialState): UnicornCompany[] {
  if (Array.isArray(ind.unicornCompanies)) {
    return ind.unicornCompanies.map((c) => ({
      ...c,
      tier: resolveUnicornTier(c.valuation),
      satisfaction: clamp(c.satisfaction, 0, 100),
    }));
  }

  const count = Math.max(0, Math.round(ind.unicorns ?? 0));
  const synthesized: UnicornCompany[] = [];
  for (let i = 0; i < count; i++) {
    synthesized.push(createUnicornCompany(i, round2(1.4 + i * 0.6)));
  }
  return synthesized;
}

export function syncUnicornCount(companies: UnicornCompany[]): number {
  return companies.filter((c) => c.tier === 'unicorn' || c.tier === 'decacorn').length;
}

export interface UnicornContribution {
  taxPerQuarter: number;
  gdpBonus: number;
  coreTechPerQuarter: number;
}

export function getCompanyContribution(c: UnicornCompany): UnicornContribution {
  const sectorTechMult = c.sector === 'semiconductor' || c.sector === 'aiCloud' ? 1.35 : 1.0;
  const tierMult = c.tier === 'decacorn' ? 1.4 : c.tier === 'unicorn' ? 1.0 : 0.4;
  return {
    taxPerQuarter: round2(clamp(c.valuation * 0.28 * tierMult, 0.1, 6.0)),
    gdpBonus: round2(clamp(c.valuation * 0.04 * tierMult, 0.02, 0.8)),
    coreTechPerQuarter: round2(clamp((0.3 + c.valuation * 0.08) * sectorTechMult * tierMult, 0.1, 2.2)),
  };
}

export interface UnicornMacroImpact {
  taxBonus: number;
  gdpGrowthBonus: number;
  coreTechBonus: number;
  unemploymentReduction: number;
  brainDrainMult: number;
  diplomacyDelta: number;
  oligarchPowerDelta: number;
  decacornCount: number;
  unicornCount: number;
}

export function computeUnicornMacroImpact(companies: UnicornCompany[]): UnicornMacroImpact {
  let taxBonus = 0;
  let gdpGrowthBonus = 0;
  let coreTechBonus = 0;
  let unicornCount = 0;
  let decacornCount = 0;

  for (const c of companies) {
    const contrib = getCompanyContribution(c);
    taxBonus += contrib.taxPerQuarter;
    gdpGrowthBonus += contrib.gdpBonus;
    coreTechBonus += contrib.coreTechPerQuarter;
    if (c.tier === 'decacorn') {
      decacornCount += 1;
      unicornCount += 1;
    } else if (c.tier === 'unicorn') {
      unicornCount += 1;
    }
  }

  return {
    taxBonus: round2(taxBonus),
    gdpGrowthBonus: round2(clamp(gdpGrowthBonus, 0, 2.5)),
    coreTechBonus: round2(clamp(coreTechBonus, 0, 6.0)),
    unemploymentReduction: round4(clamp(0.0012 * unicornCount + 0.0015 * decacornCount, 0, 0.025)),
    brainDrainMult: round2(clamp(1 - 0.1 * unicornCount - 0.12 * decacornCount, 0.35, 1.0)),
    diplomacyDelta: round2(clamp(0.2 * unicornCount + 0.45 * decacornCount, 0, 2.0)),
    oligarchPowerDelta: round2(clamp(0.35 * decacornCount, 0, 1.5)),
    decacornCount,
    unicornCount,
  };
}

function round4(n: number): number {
  return Math.round(n * 10000) / 10000;
}

export function getSubsidizeCost(company: UnicornCompany): number {
  return round1(clamp(company.valuation * 0.4 + 2.0, 2.0, 12.0));
}

export function getWindfallTaxGain(company: UnicornCompany): number {
  return round1(clamp(company.valuation * 0.45 + 1.0, 1.5, 10.0));
}

export interface UnicornActionOutcome {
  ok: boolean;
  state?: GameState;
  message?: string;
  error?: string;
}

export function applyUnicornAction(
  state: GameState,
  companyId: string,
  action: UnicornActionType,
): UnicornActionOutcome {
  const next = structuredClone(state);
  if (!next.industrial) {
    return { ok: false, error: 'Chưa khởi tạo dữ liệu Công nghiệp.' };
  }

  const companies = ensureUnicornCompanies(next.industrial);
  const idx = companies.findIndex((c) => c.id === companyId);
  if (idx === -1) {
    return { ok: false, error: 'Không tìm thấy công ty Kỳ lân này.' };
  }

  const target = { ...companies[idx] };

  if (action === 'subsidize') {
    const cost = getSubsidizeCost(target);
    if (next.resources.treasury < cost) {
      return { ok: false, error: `Ngân khố không đủ ${cost} tỷ để trợ vốn R&D.` };
    }
    next.resources.treasury = round1(next.resources.treasury - cost);
    const valBoost = round2(target.valuation * 0.22 + 0.65);
    target.valuation = round2(target.valuation + valBoost);
    target.tier = resolveUnicornTier(target.valuation);
    target.satisfaction = clamp(target.satisfaction + 12, 0, 100);
    target.rdBoostTurns = (target.rdBoostTurns ?? 0) + 3;

    const techGain = target.sector === 'semiconductor' || target.sector === 'aiCloud' ? 3.0 : 2.0;
    next.industrial.coreTech = round1(clamp(next.industrial.coreTech + techGain, 0, 100));
    next.industrial.siliconShieldActive = next.industrial.coreTech >= 75;

    companies[idx] = target;
    next.industrial.unicornCompanies = companies;
    next.industrial.unicorns = syncUnicornCount(companies);

    return {
      ok: true,
      state: next,
      message: `Đã trợ vốn R&D cho ${target.name} (-${cost} tỷ): định giá +${valBoost} tỷ USD, Công nghệ lõi +${techGain}.`,
    };
  }

  if (action === 'windfallTax') {
    const gain = getWindfallTaxGain(target);
    next.resources.treasury = round1(next.resources.treasury + gain);
    target.satisfaction = clamp(target.satisfaction - 18, 0, 100);
    next.factions.oligarchs.approval = round1(clamp(next.factions.oligarchs.approval - 4, 0, 100));
    next.factions.labor.approval = round1(clamp(next.factions.labor.approval + 3, 0, 100));

    companies[idx] = target;
    next.industrial.unicornCompanies = companies;
    next.industrial.unicorns = syncUnicornCount(companies);

    return {
      ok: true,
      state: next,
      message: `Đã đánh thuế siêu lợi nhuận ${target.name} (+${gain} tỷ vào Ngân khố, hài lòng DN -18).`,
    };
  }

  // antitrustSplit
  if (target.valuation < 2.0 && target.tier === 'startup') {
    return { ok: false, error: 'Công ty còn quá nhỏ để áp dụng chia tách chống độc quyền.' };
  }

  const prevVal = target.valuation;
  target.valuation = round2(Math.max(0.8, target.valuation * 0.65));
  target.tier = resolveUnicornTier(target.valuation);
  target.satisfaction = clamp(target.satisfaction - 15, 0, 100);
  target.antitrustSplit = true;

  next.macro.gini = round1(clamp((next.macro.gini ?? 35) - 2.5, 20, 80));
  next.factions.oligarchs.power = round1(clamp(next.factions.oligarchs.power - 5, 5, 100));
  next.factions.oligarchs.approval = round1(clamp(next.factions.oligarchs.approval - 6, 0, 100));
  next.factions.labor.approval = round1(clamp(next.factions.labor.approval + 4, 0, 100));

  companies[idx] = target;
  next.industrial.unicornCompanies = companies;
  next.industrial.unicorns = syncUnicornCount(companies);

  return {
    ok: true,
    state: next,
    message: `Đã chia tách chống độc quyền ${target.name} (${prevVal.toFixed(1)} → ${target.valuation.toFixed(1)} tỷ USD, Gini -2,5, quyền lực Tài phiệt -5).`,
  };
}
