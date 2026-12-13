import type { Capability, DerivedModifiers, Modifier, ModifierKey, NationSetup } from '@/types';
import { STATE_STRUCTURE_MAP } from '@/data/institutions/stateStructures';
import { REGIME_MAP } from '@/data/institutions/regimes';
import { ELECTORAL_SYSTEM_MAP } from '@/data/institutions/electoralSystems';
import { CONSTITUTIONAL_REVIEW_MAP } from '@/data/institutions/constitutionalReview';
import { LEGAL_SYSTEM_MAP } from '@/data/institutions/legalSystems';

export const DEFAULT_MODIFIER_VALUES: Record<ModifierKey, number> = {
  lawPassSpeed: 1,
  regionalUnrestMult: 1,
  secessionRiskMult: 1,
  taxCollectionEff: 1,
  amendmentDifficulty: 0,
  fdiMult: 1,
  courtStrikeMult: 1,
  corruptionDrift: 0,
  pcIncomeMult: 1,
  coupRiskMult: 1,
  gridlockChance: 0,
  polarizationDrift: 0,
  stabilityDrift: 0,
  crisisReactionDelay: 0,
  adminCostMult: 1,
  approvalVolatility: 1,
};

export function collectSetupModifiers(setup: NationSetup): {
  modifiers: Modifier[];
  capabilities: Set<Capability>;
} {
  const sources = [
    STATE_STRUCTURE_MAP[setup.stateStructure],
    REGIME_MAP[setup.regime],
    ELECTORAL_SYSTEM_MAP[setup.electoralSystem],
    CONSTITUTIONAL_REVIEW_MAP[setup.constitutionalReview],
    LEGAL_SYSTEM_MAP[setup.legalSystem],
  ];

  const modifiers: Modifier[] = [];
  const capabilities = new Set<Capability>();

  for (const src of sources) {
    modifiers.push(...src.modifiers);
    for (const cap of src.capabilities) {
      capabilities.add(cap);
    }
  }

  return { modifiers, capabilities };
}

export function computeDerivedModifiers(
  setup: NationSetup,
  extraModifiers: Modifier[] = [],
): DerivedModifiers {
  const values: Record<ModifierKey, number> = { ...DEFAULT_MODIFIER_VALUES };
  const { modifiers, capabilities } = collectSetupModifiers(setup);

  const all = [...modifiers, ...extraModifiers];

  // Áp dụng các phép cộng trước, nhân sau để kết quả ổn định và dễ dự đoán
  for (const mod of all) {
    if (mod.op === 'add') {
      values[mod.key] += mod.value;
    }
  }
  for (const mod of all) {
    if (mod.op === 'mul') {
      values[mod.key] *= mod.value;
    }
  }

  return { values, capabilities };
}

export const MODIFIER_LABELS: Record<ModifierKey, string> = {
  lawPassSpeed: 'Tốc độ thông qua luật',
  regionalUnrestMult: 'Hệ số bất ổn vùng miền',
  secessionRiskMult: 'Hệ số nguy cơ ly khai',
  taxCollectionEff: 'Hiệu suất thu thuế',
  amendmentDifficulty: 'Độ khó sửa Hiến pháp',
  fdiMult: 'Hệ số thu hút FDI',
  courtStrikeMult: 'Tỷ lệ Tòa bác luật',
  corruptionDrift: 'Biến động tham nhũng/Quý',
  pcIncomeMult: 'Hệ số thu nhập Vốn chính trị',
  coupRiskMult: 'Hệ số nguy cơ đảo chính',
  gridlockChance: 'Xác suất bế tắc Quốc hội',
  polarizationDrift: 'Biến động phân cực/Quý',
  stabilityDrift: 'Biến động Ổn định/Quý',
  crisisReactionDelay: 'Độ trễ phản ứng khủng hoảng',
  adminCostMult: 'Hệ số chi phí hành chính',
  approvalVolatility: 'Biên độ dao động tín nhiệm',
};

export const CAPABILITY_LABELS: Record<Capability, string> = {
  executiveOrder: 'Sắc lệnh Hành pháp',
  veto: 'Quyền Phủ quyết',
  snapElection: 'Giải tán Quốc hội bầu cử sớm',
  noConfidenceVote: 'Bỏ phiếu Bất tín nhiệm',
  impeachment: 'Quy trình Luận tội',
  lawfare: 'Tư pháp hóa chính trị (Lawfare)',
  courtPacking: 'Tái cơ cấu / Nhồi thẩm phán',
  stateOfEmergency: 'Ban bố Tình trạng khẩn cấp',
  printMoney: 'In tiền trực tiếp',
  gerrymandering: 'Phân chia lại đơn vị bầu cử',
  succession: 'Quản lý Kế vị Hoàng gia',
  cohabitation: 'Đồng cư Hành pháp (Cohabitation)',
  internalCouncil: 'Hội đồng Nội bộ',
  clericalCouncil: 'Hội đồng Giáo sĩ phê chuẩn',
  termLimits: 'Giới hạn 2 nhiệm kỳ',
};
