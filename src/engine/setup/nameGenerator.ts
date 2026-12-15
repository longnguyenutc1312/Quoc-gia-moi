import { createRng } from '@/engine/core/rng';
import {
  PARTY_IDEOLOGY_POOLS,
  REGIME_NAME_MODIFIERS,
  REGION_NAME_POOLS,
  SECULAR_TO_THEOCRACY_TERMS,
  type RegimeModifierGroup,
  type RegionNameEntry,
} from '@/data/namingPools';
import type { Party, RegimeId } from '@/types';

export interface GeneratedRegionMeta {
  name: string;
  shortName: string;
  rawName: string;
  description: string;
}

const MONARCHY_FORBIDDEN_FOR_LEFT = ['Hoàng gia', 'Bảo hoàng', 'Vương quốc', 'Trung quân'];
const LEFT_MARKERS = ['Lao động', 'Công nông', 'Cách mạng'];
const RIGHT_MARKERS = ['Bảo thủ', 'Truyền thống'];
const REVOLUTION_MARKERS = ['Cách mạng', 'Đổi mới', 'Cấp tiến'];
const THEOCRACY_MARKERS = ['Thánh đạo', 'Giáo hội', 'Tín ngưỡng'];
const SECULAR_MARKERS = ['Thị trường', 'Tự do', 'Công nông'];
const REGIONAL_MARKERS = ['Tự trị', 'Bản địa'];
const UNITARY_MARKERS = ['Thống nhất', 'Toàn vẹn', 'Quốc gia'];
const LOYALIST_MARKERS = ['Phục quốc', 'Cố quốc'];
const INDEP_MARKERS = ['Độc lập', 'Chủ quyền', 'Tự trị'];

function tokenize(text: string): string[] {
  return text
    .trim()
    .toLowerCase()
    .split(/\s+/)
    .filter(Boolean);
}

function containsAny(text: string, terms: readonly string[]): boolean {
  const lower = text.toLowerCase();
  return terms.some((term) => lower.includes(term.toLowerCase()));
}

export function getRegimeModifierGroup(regime: RegimeId): RegimeModifierGroup {
  if (regime === 'constitutionalMonarchy' || regime === 'absoluteMonarchy') {
    return 'monarchy';
  }
  if (regime === 'theocracy') {
    return 'theocracy';
  }
  return 'republic';
}

/**
 * Kiểm tra 6 quy tắc cấm ghép chéo (ConflictRules) khi tổ hợp tên Đảng phái.
 */
export function validatePartyName(
  prefix: string,
  core: string,
  suffix: string,
  ideology: Party['ideology'],
  regime: RegimeId,
): boolean {
  const prefixTokens = tokenize(prefix);
  const coreTokens = tokenize(core);
  const suffixTokens = tokenize(suffix);
  const fullText = `${prefix} ${core} ${suffix}`;

  // 1. NO_DUP_WORD: không có từ nào trong suffix trùng với từ trong prefix hoặc core
  const baseTokenSet = new Set([...prefixTokens, ...coreTokens]);
  if (suffixTokens.some((tok) => baseTokenSet.has(tok))) {
    return false;
  }

  // 2. LEFT_MONARCHY: cánh tả / lao động / công nông / cách mạng không ghép với Hoàng gia / Bảo hoàng / Vương quốc
  const isLeftLike = ideology === 'left' || containsAny(fullText, LEFT_MARKERS);
  if (isLeftLike && containsAny(fullText, MONARCHY_FORBIDDEN_FOR_LEFT)) {
    return false;
  }
  if (
    ideology === 'left' &&
    getRegimeModifierGroup(regime) === 'monarchy' &&
    REGIME_NAME_MODIFIERS.monarchy.modifiers.includes(suffix) &&
    suffix !== 'Lập hiến'
  ) {
    return false;
  }

  // 3. RIGHT_REVOLUTION: cánh hữu / bảo thủ / truyền thống không ghép với Cách mạng / Đổi mới / Cấp tiến
  const isRightLike = ideology === 'right' || containsAny(fullText, RIGHT_MARKERS);
  if (isRightLike && containsAny(fullText, REVOLUTION_MARKERS)) {
    return false;
  }

  // 4. THEO_SECULAR: cấm ghép Thánh đạo / Giáo hội / Tín ngưỡng với Thị trường / Tự do / Công nông
  if (containsAny(fullText, THEOCRACY_MARKERS) && containsAny(fullText, SECULAR_MARKERS)) {
    return false;
  }

  // 5. REGIONAL_UNITARY: vùng miền / tự trị / bản địa không ghép với Thống nhất / Toàn vẹn / Quốc gia
  const isRegionalLike = ideology === 'regional' || containsAny(fullText, REGIONAL_MARKERS);
  if (isRegionalLike && containsAny(fullText, UNITARY_MARKERS)) {
    return false;
  }

  // 6. LOYALIST_INDEP: thân mẫu quốc / phục quốc / cố quốc không ghép với Độc lập / Chủ quyền / Tự trị
  const isLoyalistLike = ideology === 'proMother' || containsAny(fullText, LOYALIST_MARKERS);
  if (isLoyalistLike && containsAny(fullText, INDEP_MARKERS)) {
    return false;
  }

  return true;
}

function pickOne<T>(items: readonly T[], rng: () => number): T {
  const index = Math.floor(rng() * items.length);
  return items[Math.min(items.length - 1, Math.max(0, index))];
}

function pickTwoDistinct(items: readonly RegionNameEntry[], rng: () => number): [RegionNameEntry, RegionNameEntry] {
  const firstIdx = Math.floor(rng() * items.length);
  const first = items[Math.min(items.length - 1, Math.max(0, firstIdx))];
  const remaining = items.filter((_, idx) => idx !== firstIdx);
  const second = pickOne(remaining, rng);
  return [first, second];
}

/**
 * Sinh bộ tên, tên ngắn và mô tả cho 6 vùng lãnh thổ dựa trên seed và tên Thủ đô.
 * Tách nhánh RNG riêng (seed ^ 0x51a7e1) để không làm lệch chuỗi rút thẻ sự kiện.
 */
export function generateRegionNames(
  seed: number,
  capitalName: string,
): Record<string, GeneratedRegionMeta> {
  const rng = createRng((seed || 1) ^ 0x51a7e1);
  const cleanCapital = capitalName.trim() || 'Trung ương';

  const [highlandNorth, highlandWest] = pickTwoDistinct(REGION_NAME_POOLS.highland, rng);
  const plainsEntry = pickOne(REGION_NAME_POOLS.plains, rng);
  const coastalEntry = pickOne(REGION_NAME_POOLS.coastal, rng);
  const mineralEntry = pickOne(REGION_NAME_POOLS.valley_mineral, rng);

  const coastalFullName =
    coastalEntry.name.startsWith('Vịnh') || coastalEntry.name.startsWith('Tân Cảng')
      ? coastalEntry.name
      : `Duyên hải ${coastalEntry.name}`;

  return {
    capitalRegion: {
      name: `Vùng Thủ đô ${cleanCapital}`,
      shortName: `Thủ đô ${cleanCapital}`,
      rawName: cleanCapital,
      description: 'Trung tâm hành chính, tài chính và nghị trường quốc gia.',
    },
    northMountain: {
      name: `Miền núi ${highlandNorth.name}`,
      shortName: highlandNorth.shortName,
      rawName: highlandNorth.name,
      description: highlandNorth.description,
    },
    westHighland: {
      name: `Cao nguyên ${highlandWest.name}`,
      shortName: highlandWest.shortName,
      rawName: highlandWest.name,
      description: highlandWest.description,
    },
    goldValley: {
      name: `Thung lũng ${mineralEntry.name}`,
      shortName: mineralEntry.shortName,
      rawName: mineralEntry.name,
      description: mineralEntry.description,
    },
    eastCoast: {
      name: coastalFullName,
      shortName: coastalEntry.shortName,
      rawName: coastalEntry.name,
      description: coastalEntry.description,
    },
    southDelta: {
      name: `Đồng bằng ${plainsEntry.name}`,
      shortName: plainsEntry.shortName,
      rawName: plainsEntry.name,
      description: plainsEntry.description,
    },
  };
}

function sanitizeForTheocracy(term: string): string {
  let result = term;
  for (const [secular, religious] of Object.entries(SECULAR_TO_THEOCRACY_TERMS)) {
    if (result.includes(secular)) {
      result = result.replace(secular, religious);
    }
  }
  return result;
}

function getRegimeModifierProbability(ideology: Party['ideology'], group: RegimeModifierGroup): number {
  if (group === 'monarchy') {
    if (ideology === 'centerRight' || ideology === 'right' || ideology === 'nationalist') return 0.45;
    if (ideology === 'left') return 0.25;
    return 0.35;
  }
  if (group === 'theocracy') {
    return 0.45;
  }
  return 0.38;
}

/**
 * Sinh tên một Đảng phái hợp lệ theo hệ tư tưởng, chính thể và vùng bản sắc (nếu là đảng địa phương).
 */
export function generatePartyName(
  ideology: Party['ideology'],
  regime: RegimeId,
  rng: () => number,
  usedNames: Set<string>,
  identityRegionRawNames: readonly string[] = [],
): string {
  const pool = PARTY_IDEOLOGY_POOLS[ideology];
  const regimeGroup = getRegimeModifierGroup(regime);
  const regimePool = REGIME_NAME_MODIFIERS[regimeGroup];
  const useTheocracyTerms = regimeGroup === 'theocracy';

  // 1. Đảng vùng miền ưu tiên ghép trực tiếp với tên vùng bản sắc
  if (ideology === 'regional' && identityRegionRawNames.length > 0) {
    for (let attempt = 0; attempt < 20; attempt++) {
      const prefix = pickOne(pool.prefixes, rng);
      const core = pickOne(pool.cores, rng);
      const regionRaw = pickOne(identityRegionRawNames, rng);
      if (!validatePartyName(prefix, core, regionRaw, ideology, regime)) continue;
      const candidate = `${prefix} ${core} ${regionRaw}`;
      if (!usedNames.has(candidate)) {
        usedNames.add(candidate);
        return candidate;
      }
    }
  }

  // 2. Thử tối đa 20 lần với biến thể chính thể & kiểm tra ConflictRules
  const modProb = getRegimeModifierProbability(ideology, regimeGroup);
  for (let attempt = 0; attempt < 20; attempt++) {
    const applyRegimeMod = ideology !== 'regional' && rng() < modProb;
    const prefix = applyRegimeMod && rng() < 0.5 ? pickOne(regimePool.prefixes, rng) : pickOne(pool.prefixes, rng);

    let core = pickOne(pool.cores, rng);
    let suffix: string;
    if (applyRegimeMod) {
      if (regimeGroup === 'monarchy' && ideology === 'left') {
        suffix = 'Lập hiến';
      } else {
        suffix = pickOne(regimePool.modifiers, rng);
      }
    } else {
      suffix = pickOne(pool.suffixes, rng);
    }

    if (useTheocracyTerms) {
      core = sanitizeForTheocracy(core);
      suffix = sanitizeForTheocracy(suffix);
    }

    if (!validatePartyName(prefix, core, suffix, ideology, regime)) {
      continue;
    }

    const candidate = `${prefix} ${core} ${suffix}`;
    if (!usedNames.has(candidate)) {
      usedNames.add(candidate);
      return candidate;
    }
  }

  // 3. Fallback an toàn: duyệt tuần tự tổ hợp hợp lệ chưa dùng
  for (const prefix of pool.prefixes) {
    for (const rawCore of pool.cores) {
      const core = useTheocracyTerms ? sanitizeForTheocracy(rawCore) : rawCore;
      const suffixes =
        ideology === 'regional' && identityRegionRawNames.length > 0
          ? identityRegionRawNames
          : pool.suffixes;
      for (const rawSuffix of suffixes) {
        const suffix = useTheocracyTerms ? sanitizeForTheocracy(rawSuffix) : rawSuffix;
        if (!validatePartyName(prefix, core, suffix, ideology, regime)) continue;
        const candidate = `${prefix} ${core} ${suffix}`;
        if (!usedNames.has(candidate)) {
          usedNames.add(candidate);
          return candidate;
        }
      }
    }
  }

  const lastResort = `${pool.prefixes[0]} ${pool.cores[0]} ${usedNames.size + 1}`;
  usedNames.add(lastResort);
  return lastResort;
}
