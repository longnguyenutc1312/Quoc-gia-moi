import type { NewbornScenarioId, RecognitionLevel } from '@/types';

export interface NewbornScenarioConfig {
  id: NewbornScenarioId;
  name: string;
  tagline: string;
  description: string;
  startingRecognition: RecognitionLevel;
  effectiveControl: number;
  startingDiplomacy: number;
  startingApproval: number;
  startingStability: number;
  startingCorruption: number;
  startingTreasury: number;
  hallsteinActive: boolean;
  motherHostility: number;
}

export const NEWBORN_SCENARIOS: NewbornScenarioConfig[] = [
  {
    id: 'velvetDivorce',
    name: 'Cuộc Ly Hôn Nhung',
    tagline: 'Tách ra trong hòa bình từ Cộng hòa Liên hiệp Austrava',
    description:
      'Quốc gia cũ chấp thuận chia tách trên bàn đàm phán. Bạn có kiểm soát thực tế cao (90%) và công nhận De facto ngay từ đầu, nhưng phải đàm phán tỷ lệ kế thừa nợ công và hiệp ước biên giới.',
    startingRecognition: 'deFacto',
    effectiveControl: 90,
    startingDiplomacy: 58,
    startingApproval: 64,
    startingStability: 68,
    startingCorruption: 18,
    startingTreasury: 95,
    hallsteinActive: false,
    motherHostility: 25,
  },
  {
    id: 'ashesOfIndependence',
    name: 'Tro Tàn Độc Lập',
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
    hallsteinActive: false,
    motherHostility: 65,
  },
  {
    id: 'namelessIsland',
    name: 'Hòn Đảo Không Tên',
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
    hallsteinActive: true,
    motherHostility: 85,
  },
];

export const NEWBORN_SCENARIO_MAP = Object.fromEntries(
  NEWBORN_SCENARIOS.map((item) => [item.id, item]),
) as Record<NewbornScenarioId, NewbornScenarioConfig>;
