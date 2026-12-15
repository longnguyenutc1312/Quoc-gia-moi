import type { InfraProjectId, PppModelId } from '@/types';

export interface InfraProjectBuffs {
  gdpGrowthPerTurn: number; // Điểm % tăng trưởng GDP mỗi Quý khi vận hành
  fdiPerTurn?: number; // Tỷ FDI thu hút thêm mỗi Quý
  greenRatioPerTurn?: number; // % năng lượng xanh tăng thêm mỗi Quý
  energySupplyBonus?: number; // Công suất điện bổ sung mỗi Quý
  regionControlPerTurn?: number; // Điểm kiểm soát vùng tăng thêm mỗi Quý
  identityDiscontentRelief?: number; // Giảm bất mãn ở các vùng có bản sắc mỗi Quý
  housingMultipleRelief?: number; // Giảm bội số giá nhà mỗi Quý
  middleClassApprovalPerTurn?: number; // Tăng hài lòng tầng lớp Trung lưu mỗi Quý
}

export interface InfraProjectDefinition {
  id: InfraProjectId;
  name: string;
  subtitle: string;
  description: string;
  baseCost: number; // Tỷ ngân sách (khi Đầu tư Công 100%)
  pcCost: number; // Vốn chính trị tiêu tốn khi khởi công
  buildTurns: number; // Thời gian xây dựng cơ sở (2–4 Quý)
  botOperateTurns: number; // Thời hạn thu phí BOT (10–12 Quý)
  longTermSummary: string;
  buffs: InfraProjectBuffs;
}

export interface PppModelDefinition {
  id: PppModelId;
  name: string;
  shortName: string;
  summary: string;
  budgetCostRatio: number; // Tỷ lệ chi ngân sách so với baseCost (1.0, 0.15, 0, 0)
  buildTurnDelta: number; // Điều chỉnh thời gian xây dựng
  buffMultiplier: number; // Hệ số hưởng lợi ích kinh tế dài hạn (1.0 hoặc 0.75)
  pros: string;
  cons: string;
}

export const INFRA_PROJECTS: InfraProjectDefinition[] = [
  {
    id: 'northSouthExpressway',
    name: 'Tuyến Cao tốc Xuyên quốc gia',
    subtitle: 'Trục Cao tốc Xuyên lục địa',
    description:
      'Xây dựng tuyến cao tốc đa làn xuyên suốt lãnh thổ, cắt giảm mạnh chi phí vận tải hậu cần và tăng năng lực cơ động hành chính tới các vùng xa.',
    baseCost: 42,
    pcCost: 6,
    buildTurns: 3,
    botOperateTurns: 12,
    longTermSummary: '+0,35% tăng trưởng GDP/Quý, +0,4 kiểm soát các vùng, giảm áp lực chi phí lưu thông.',
    buffs: {
      gdpGrowthPerTurn: 0.35,
      regionControlPerTurn: 0.4,
    },
  },
  {
    id: 'mountainTunnel',
    name: 'Hầm Đường bộ Xuyên núi',
    subtitle: 'Kết nối miền núi & cao nguyên',
    description:
      'Đào hầm xuyên dãy núi hiểm trở theo chuẩn kỹ thuật cao, xóa bỏ thế cô lập của các vùng cao nguyên và giảm bất mãn tại các địa phương có bản sắc riêng.',
    baseCost: 30,
    pcCost: 5,
    buildTurns: 3,
    botOperateTurns: 10,
    longTermSummary: '+0,22% tăng trưởng GDP/Quý, +0,35 kiểm soát vùng, -0,5 bất mãn vùng bản sắc/Quý.',
    buffs: {
      gdpGrowthPerTurn: 0.22,
      regionControlPerTurn: 0.35,
      identityDiscontentRelief: 0.5,
    },
  },
  {
    id: 'deepWaterPort',
    name: 'Siêu Cảng Biển Nước sâu',
    subtitle: 'Cửa ngõ trung chuyển hàng hải',
    description:
      'Đầu tư cụm cảng nước sâu đón tàu trọng tải lớn, thúc đẩy kim ngạch xuất khẩu trực tiếp, thu hút dòng vốn FDI và hiện diện trên toàn cảnh quốc gia.',
    baseCost: 48,
    pcCost: 7,
    buildTurns: 4,
    botOperateTurns: 12,
    longTermSummary: '+0,30% tăng trưởng GDP/Quý, +2,2 tỷ FDI/Quý, mở khóa Siêu Cảng trên toàn cảnh.',
    buffs: {
      gdpGrowthPerTurn: 0.3,
      fdiPerTurn: 2.2,
    },
  },
  {
    id: 'cleanGridHub',
    name: 'Tổ hợp Điện Xanh & Lưới Truyền tải',
    subtitle: 'An ninh năng lượng & giảm phát thải',
    description:
      'Xây dựng tổ hợp năng lượng tái tạo công suất lớn cùng lưới truyền tải thông minh, giúp tăng nguồn cung điện quốc gia và né hàng rào thuế các-bon.',
    baseCost: 36,
    pcCost: 5,
    buildTurns: 2,
    botOperateTurns: 10,
    longTermSummary: '+1,2% tỷ lệ năng lượng xanh/Quý, +5,5 công suất điện, +0,18% tăng trưởng GDP/Quý.',
    buffs: {
      gdpGrowthPerTurn: 0.18,
      greenRatioPerTurn: 1.2,
      energySupplyBonus: 5.5,
    },
  },
  {
    id: 'metroRail',
    name: 'Tuyến Đường sắt Đô thị',
    subtitle: 'Giao thông công cộng sức chở lớn',
    description:
      'Phát triển hệ thống đường sắt đô thị kết nối vùng lõi với các đô thị vệ tinh, hạ nhiệt cơn sốt giá nhà nội đô và nâng mức hài lòng của tầng lớp Trung lưu.',
    baseCost: 44,
    pcCost: 6,
    buildTurns: 4,
    botOperateTurns: 11,
    longTermSummary:
      '-0,08 bội số giá nhà/Quý, +0,4 hài lòng Trung lưu/Quý, +0,25% GDP/Quý, mở khóa Đường sắt trên toàn cảnh.',
    buffs: {
      gdpGrowthPerTurn: 0.25,
      housingMultipleRelief: 0.08,
      middleClassApprovalPerTurn: 0.4,
    },
  },
];

export const INFRA_PROJECT_MAP: Record<InfraProjectId, InfraProjectDefinition> =
  Object.fromEntries(INFRA_PROJECTS.map((p) => [p.id, p])) as Record<
    InfraProjectId,
    InfraProjectDefinition
  >;

export const PPP_MODELS: PppModelDefinition[] = [
  {
    id: 'public',
    name: 'Đầu tư Công 100%',
    shortName: 'Đầu tư Công',
    summary: 'Ngân sách Nhà nước cấp toàn bộ vốn, không thu phí người dân và sở hữu vĩnh viễn.',
    budgetCostRatio: 1.0,
    buildTurnDelta: 0,
    buffMultiplier: 1.0,
    pros: 'Không thu phí dân, hưởng 100% lợi ích ngay khi khánh thành, không tăng quyền lực Tài phiệt.',
    cons: 'Tốn 100% tiền mặt ngân sách; chậm thêm 1 Quý nếu bộ máy đang dính tâm lý "sợ sai".',
  },
  {
    id: 'bot',
    name: 'Hợp đồng BOT (Xây dựng – Kinh doanh – Chuyển giao)',
    shortName: 'BOT',
    summary: 'Nhà nước góp 15% vốn mồi; tư nhân xây nhanh và thu phí hoàn vốn 10–12 Quý rồi bàn giao miễn phí.',
    budgetCostRatio: 0.15,
    buildTurnDelta: -1,
    buffMultiplier: 1.0,
    pros: 'Chỉ tốn 15% vốn mồi ngân sách, rút ngắn tiến độ 1 Quý, hết hạn thu phí nhận công trình miễn phí.',
    cons: 'Trong lúc thu phí làm tăng nhẹ lạm phát, giảm nhẹ hài lòng Trung lưu/Công đoàn và tăng quyền lực Tài phiệt.',
  },
  {
    id: 'bt',
    name: 'Hợp đồng BT (Đổi quỹ đất lấy hạ tầng)',
    shortName: 'BT (Đổi đất)',
    summary: 'Tốn 0 đồng tiền mặt, nhận công trình ngay sau khi xây bằng cách giao quỹ đất vàng đối ứng cho nhà đầu tư.',
    budgetCostRatio: 0,
    buildTurnDelta: 0,
    buffMultiplier: 1.0,
    pros: 'Không chi tiền mặt ngân sách, không đặt trạm thu phí, tiếp nhận công trình ngay khi hoàn thành.',
    cons: 'Đánh đổi mạnh: giá nhà tăng (+0,8 bội số), Thâu tóm Nhà nước (+8) và quyền lực Tài phiệt (+10) tăng vọt.',
  },
  {
    id: 'boo',
    name: 'Hợp đồng BOO (Tư nhân Xây dựng & Sở hữu)',
    shortName: 'BOO',
    summary: 'Tư nhân tự bỏ 100% vốn xây cực nhanh, thu hút FDI khởi công nhưng nắm quyền sở hữu và khai thác vĩnh viễn.',
    budgetCostRatio: 0,
    buildTurnDelta: -1,
    buffMultiplier: 0.75,
    pros: 'Tốn 0 đồng ngân sách, xây nhanh (-1 Quý) và kéo thêm dòng vốn FDI ngay khi khởi công.',
    cons: 'Tư nhân độc quyền vĩnh viễn: chỉ hưởng 75% lợi ích kinh tế, tăng nhẹ bất bình đẳng Gini và giảm hài lòng Công đoàn.',
  },
];

export const PPP_MODEL_MAP: Record<PppModelId, PppModelDefinition> = Object.fromEntries(
  PPP_MODELS.map((m) => [m.id, m]),
) as Record<PppModelId, PppModelDefinition>;
