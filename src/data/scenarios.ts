import type { NewbornScenarioId, RecognitionLevel } from '@/types';

export interface NewbornScenarioConfig {
  id: NewbornScenarioId;
  name: string;
  difficultyLabel: 'Dễ – Trung bình' | 'Khó' | 'Cực khó (Hardcore)';
  tagline: string;
  description: string;
  startingRecognition: RecognitionLevel;
  effectiveControl: number;
  startingDiplomacy: number;
  startingApproval: number;
  startingStability: number;
  startingCorruption: number;
  startingTreasury: number;
  startingCurrency: 'motherCurrency' | 'dollarized' | 'newCurrency';
  startingDebtPctGdp: number;
  startingRuleOfLaw: number;
  startingBureaucracyEff: number;
  startingNationalSpirit: number;
  startingStatelessSize: number;
  austravaDebtTotal: number;
  hallsteinActive: boolean;
  motherHostility: number;
  buffs: string[];
  debuffs: string[];
}

export const NEWBORN_SCENARIOS: NewbornScenarioConfig[] = [
  {
    id: 'velvetDivorce',
    name: 'Cuộc Ly Hôn Nhung',
    difficultyLabel: 'Dễ – Trung bình',
    tagline: 'Tách ra trong hòa bình từ Cộng hòa Liên hiệp Austrava',
    description:
      'Quốc gia cũ chấp thuận chia tách trên bàn đàm phán. Bạn có kiểm soát thực tế cao (90%) và công nhận De facto ngay từ đầu, nhưng phải đàm phán tỷ lệ kế thừa nợ công và hiệp ước biên giới.',
    startingRecognition: 'deFacto',
    effectiveControl: 90,
    startingDiplomacy: 58,
    startingApproval: 64,
    startingStability: 68,
    startingCorruption: 18,
    startingTreasury: 115,
    startingCurrency: 'motherCurrency',
    startingDebtPctGdp: 45,
    startingRuleOfLaw: 62,
    startingBureaucracyEff: 60,
    startingNationalSpirit: 62,
    startingStatelessSize: 500,
    austravaDebtTotal: 240,
    hallsteinActive: false,
    motherHostility: 25,
    buffs: [
      'Công nhận De facto và kiểm soát lãnh thổ 90%',
      'Thủ tục hành chính kế thừa tương đối ổn định',
      'Thù địch từ Quốc gia cũ thấp (25%)',
    ],
    debuffs: [
      'Gánh đàm phán nợ công Cộng hòa Liên hiệp Austrava',
      'Toàn bộ hiệp định FTA cũ tự động hết hiệu lực',
      'Phụ thuộc đồng tiền của Quốc gia cũ lúc khởi đầu',
    ],
  },
  {
    id: 'ashesOfIndependence',
    name: 'Tro Tàn Độc Lập',
    difficultyLabel: 'Khó',
    tagline: 'Giành độc lập sau xung đột vũ trang với dân quân cát cứ',
    description:
      'Lòng dân sục sôi tinh thần dân tộc (tín nhiệm 85%), nhưng cơ sở hạ tầng kiệt quệ, tham nhũng cao, nhiều lực lượng dân quân địa phương chưa giải giáp và chỉ mới đạt công nhận Ad hoc.',
    startingRecognition: 'adHoc',
    effectiveControl: 66,
    startingDiplomacy: 34,
    startingApproval: 85,
    startingStability: 48,
    startingCorruption: 36,
    startingTreasury: 60,
    startingCurrency: 'motherCurrency',
    startingDebtPctGdp: 30,
    startingRuleOfLaw: 34,
    startingBureaucracyEff: 28,
    startingNationalSpirit: 88,
    startingStatelessSize: 2200,
    austravaDebtTotal: 180,
    hallsteinActive: false,
    motherHostility: 65,
    buffs: [
      'Tín nhiệm khởi đầu & Tinh thần dân tộc cực cao (85% / 88%)',
      'Dễ thu hút viện trợ nhân đạo và thiện cảm quốc tế',
    ],
    debuffs: [
      'Nghịch lý Lập quốc: dân quân cát cứ, kiểm soát chỉ 66%',
      'Hành chính yếu kém (28%), tham nhũng công thần cao (36%)',
      'Hàng trăm nghìn cư dân không quốc tịch cần giải quyết',
    ],
  },
  {
    id: 'namelessIsland',
    name: 'Hòn Đảo Không Tên',
    difficultyLabel: 'Cực khó (Hardcore)',
    tagline: 'Vùng ly khai bị áp đặt Học thuyết Hallstein và nguy cơ tái chiếm',
    description:
      'Không được công nhận chính thức (Unrecognized), bị quốc gia cũ bao vây ngoại giao bằng Học thuyết Hallstein. Phải dựa vào kinh tế xám, ngoại giao séc và tìm kiếm siêu cường bảo trợ.',
    startingRecognition: 'unrecognized',
    effectiveControl: 78,
    startingDiplomacy: 14,
    startingApproval: 58,
    startingStability: 54,
    startingCorruption: 24,
    startingTreasury: 75,
    startingCurrency: 'dollarized',
    startingDebtPctGdp: 22,
    startingRuleOfLaw: 56,
    startingBureaucracyEff: 74,
    startingNationalSpirit: 74,
    startingStatelessSize: 1100,
    austravaDebtTotal: 160,
    hallsteinActive: true,
    motherHostility: 85,
    buffs: [
      'Bộ máy hành chính tinh gọn, hiệu lực cao (74%)',
      'Đã Đô la hóa sớm, lạm phát ổn định',
    ],
    debuffs: [
      '0 nước công nhận chính thức (Unrecognized), bị cô lập khỏi Hệ thống Thanh toán Liên ngân hàng Toàn cầu (IBN)',
      'Học thuyết Hallstein: bất kỳ nước nào công nhận sẽ bị Austrava cắt quan hệ',
      'Nguy cơ bị Quốc gia cũ tái chiếm nếu mất Siêu cường bảo trợ',
    ],
  },
];

export const NEWBORN_SCENARIO_MAP = Object.fromEntries(
  NEWBORN_SCENARIOS.map((item) => [item.id, item]),
) as Record<NewbornScenarioId, NewbornScenarioConfig>;
