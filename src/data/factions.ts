import type { FactionId, FactionState } from '@/types';

export interface FactionMeta {
  id: FactionId;
  name: string;
  concern: string;
  punishment: string;
  defaultApproval: number;
  defaultPower: number;
}

export const FACTIONS: FactionMeta[] = [
  {
    id: 'military',
    name: 'Quân đội & Tình báo',
    concern: 'Ngân sách quốc phòng, an ninh biên giới và đặc quyền lực lượng',
    punishment: 'Đảo chính quân sự hoặc gây dựng Nhà nước ngầm',
    defaultApproval: 60,
    defaultPower: 55,
  },
  {
    id: 'bureaucracy',
    name: 'Bộ máy Quan liêu',
    concern: 'Biên chế, lương công chức và sự ổn định quy trình hành chính',
    punishment: 'Cù nhầy làm tắc chính sách, báo cáo láo hoặc tâm lý sợ sai',
    defaultApproval: 58,
    defaultPower: 52,
  },
  {
    id: 'oligarchs',
    name: 'Tài phiệt & Doanh nghiệp',
    concern: 'Thuế doanh nghiệp thấp, môi trường đầu tư thoáng và quyền tài sản',
    punishment: 'Chảy máu vốn, đình công đầu tư và dùng truyền thông công kích',
    defaultApproval: 56,
    defaultPower: 58,
  },
  {
    id: 'labor',
    name: 'Công đoàn & Lao động',
    concern: 'Phúc lợi xã hội, tiền lương tối thiểu và thuế tiêu dùng (VAT) thấp',
    punishment: 'Tổng đình công làm tê liệt sản xuất và biểu tình đường phố',
    defaultApproval: 55,
    defaultPower: 48,
  },
  {
    id: 'middleClass',
    name: 'Trung lưu & Công chúng',
    concern: 'Kiểm soát lạm phát, giảm thủ tục hành chính và tự do dân sự',
    punishment: 'Bỏ phiếu lật đổ chính phủ ở kỳ bầu cử tiếp theo',
    defaultApproval: 60,
    defaultPower: 62,
  },
  {
    id: 'international',
    name: 'Quốc tế & Siêu cường',
    concern: 'Pháp quyền, cam kết thương mại tự do và định hướng đối ngoại',
    punishment: 'Áp đặt cấm vận kinh tế, cắt viện trợ và hạ hạng tín nhiệm',
    defaultApproval: 58,
    defaultPower: 50,
  },
];

export const FACTION_MAP = Object.fromEntries(
  FACTIONS.map((item) => [item.id, item]),
) as Record<FactionId, FactionMeta>;

export function createInitialFactions(isAuthoritarian: boolean): Record<FactionId, FactionState> {
  return {
    military: {
      approval: isAuthoritarian ? 70 : 58,
      power: isAuthoritarian ? 74 : 48,
      punishmentCooldown: 0,
    },
    bureaucracy: {
      approval: 58,
      power: isAuthoritarian ? 60 : 50,
      punishmentCooldown: 0,
    },
    oligarchs: {
      approval: isAuthoritarian ? 54 : 58,
      power: 56,
      punishmentCooldown: 0,
    },
    labor: {
      approval: isAuthoritarian ? 46 : 56,
      power: isAuthoritarian ? 35 : 50,
      punishmentCooldown: 0,
    },
    middleClass: {
      approval: isAuthoritarian ? 48 : 62,
      power: isAuthoritarian ? 42 : 64,
      punishmentCooldown: 0,
    },
    international: {
      approval: isAuthoritarian ? 42 : 64,
      power: 52,
      punishmentCooldown: 0,
    },
  };
}
