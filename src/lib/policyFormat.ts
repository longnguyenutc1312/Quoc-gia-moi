import type { Effect, PolicyNode } from '@/types';
import { formatBillion } from './format';

export interface PolicyImpactChip {
  label: string;
  tone: 'positive' | 'negative' | 'special';
}

const STAT_META: Record<string, { label: string; invertGood?: boolean; unit?: string }> = {
  'core.diplomacy': { label: 'Quốc tế' },
  'core.ruleOfLaw': { label: 'Pháp quyền' },
  'core.population': { label: 'Lòng dân' },
  'core.territory': { label: 'Lãnh thổ' },
  'bureaucracy.efficiency': { label: 'Hiệu quả BM' },
  'judiciary.courtIndependence': { label: 'Độc lập Tư pháp' },
  'macro.approval': { label: 'Tín nhiệm' },
  'macro.corruption': { label: 'Tham nhũng', invertGood: true },
  'macro.inflation': { label: 'Lạm phát', invertGood: true, unit: '%' },
  'macro.investmentSafety': { label: 'An toàn đầu tư' },
  'macro.nationalSpirit': { label: 'Tinh thần dân tộc' },
  'macro.polarization': { label: 'Phân cực', invertGood: true },
  'macro.stability': { label: 'Ổn định' },
  'media.trust': { label: 'Niềm tin Báo chí' },
  'resources.intelAccuracy': { label: 'Độ chính xác Tình báo' },
  'security.military.combatPower': { label: 'Sức mạnh QĐ' },
  'security.military.loyalty': { label: 'Trung thành QĐ' },
  'territory.airspace': { label: 'Không phận' },
  'territory.land': { label: 'Đất liền' },
  'territory.waters': { label: 'Vùng biển' },
  'hidden.undergroundPressure': { label: 'Áp lực ngầm', invertGood: true },
};

const SPECIAL_POLICY_LABELS: Record<string, string> = {
  fin_b1_t2: 'Khóa quyền In tiền (NHTW Độc lập)',
  fin_b2_t3: 'Đô la hóa (Khóa In tiền)',
  int_b1_t1: 'Quốc tịch Lựa chọn số 0',
  int_b1_t3: 'Chính phủ điện tử (-14 Quan liêu)',
  int_b2_t1: 'Quốc tịch Sàng lọc',
  int_b2_t2: 'Kiểm duyệt Nhà nước',
  def_b1_t3: 'Quân đội Chuyên nghiệp (-10 Đảo chính)',
  def_b2_t1: 'Vệ binh Đối trọng (-50% Đảo chính)',
  def_b2_t2: 'Mật vụ (+15 Cảnh sát)',
  def_b2_t3: 'Thiết quân luật (+4 Quý)',
  jus_b2_t3: 'Xóa Giới hạn Nhiệm kỳ',
  for_b2_t2: 'Kích hoạt Cân bằng Nước lớn',
  for_b2_t3: 'Liên minh Bảo trợ Borea',
};

function formatSigned(val: number, unit = ''): string {
  const rounded = Math.round(val * 10) / 10;
  const formatted = Number.isInteger(rounded) ? `${rounded}` : rounded.toFixed(1).replace('.', ',');
  return `${rounded > 0 ? '+' : ''}${formatted}${unit}`;
}

function effectToChip(effect: Effect, suffix = ''): PolicyImpactChip | null {
  switch (effect.kind) {
    case 'stat': {
      const meta = STAT_META[effect.path] ?? { label: effect.path.split('.').pop() ?? effect.path };
      const good = meta.invertGood ? effect.delta < 0 : effect.delta > 0;
      return {
        label: `${meta.label} ${formatSigned(effect.delta, meta.unit ?? '')}${suffix}`,
        tone: good ? 'positive' : 'negative',
      };
    }
    case 'gdpGrowth':
      return {
        label: `GDP ${formatSigned(effect.delta, '%/năm')}${suffix}`,
        tone: effect.delta > 0 ? 'positive' : 'negative',
      };
    case 'treasury': {
      const pct = Math.round(effect.pctAnnualRevenue * 100);
      return {
        label: `Ngân khố ${pct > 0 ? '+' : ''}${pct}% thu năm${suffix}`,
        tone: pct > 0 ? 'positive' : 'negative',
      };
    }
    case 'debt': {
      const pct = Math.round(effect.pctGdp * 100);
      return {
        label: `Nợ công ${pct > 0 ? '+' : ''}${pct}% GDP${suffix}`,
        tone: pct < 0 ? 'positive' : 'negative',
      };
    }
    case 'popGroup': {
      const groupName =
        effect.id === 'citizens'
          ? 'Công dân'
          : effect.id === 'foreigners'
            ? 'Ngoại kiều'
            : 'Không quốc tịch';
      const val = effect.satisfaction ?? effect.sizePct ?? 0;
      if (val === 0) return null;
      return {
        label: `${groupName} ${formatSigned(val)}${suffix}`,
        tone: val > 0 ? 'positive' : 'negative',
      };
    }
    default:
      return null;
  }
}

export function getPolicyImpactChips(node: PolicyNode): PolicyImpactChip[] {
  const chips: PolicyImpactChip[] = [];

  for (const eff of node.effects) {
    const chip = effectToChip(eff);
    if (chip) chips.push(chip);
  }

  for (const eff of node.ongoing) {
    const chip = effectToChip(eff, '/Quý');
    if (chip) chips.push(chip);
  }

  if (node.upkeep > 0) {
    chips.push({
      label: `Duy trì -${formatBillion(node.upkeep)}/Quý`,
      tone: 'negative',
    });
  }

  const specialLabel = SPECIAL_POLICY_LABELS[node.id];
  if (specialLabel) {
    chips.push({
      label: specialLabel,
      tone: 'special',
    });
  }

  if (node.excludes.length > 0) {
    chips.push({
      label: `Khóa chéo ${node.excludes.length} chính sách`,
      tone: 'special',
    });
  }

  return chips;
}

export function formatEffectsSummary(effects: Effect[]): string {
  return effects
    .map((e) => effectToChip(e)?.label)
    .filter((x): x is string => Boolean(x))
    .slice(0, 4)
    .join(' • ');
}
