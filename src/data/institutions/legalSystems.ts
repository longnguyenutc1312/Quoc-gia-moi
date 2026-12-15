import type { Capability, LegalSystemId, Modifier } from '@/types';

export interface LegalSystemOption {
  id: LegalSystemId;
  name: string;
  shortName: string;
  tagline: string;
  description: string;
  examples: string;
  buffs: string[];
  debuffs: string[];
  modifiers: Modifier[];
  capabilities: Capability[];
}

export const LEGAL_SYSTEMS: LegalSystemOption[] = [
  {
    id: 'commonLaw',
    name: 'Thông luật (Common Law)',
    shortName: 'Thông luật',
    tagline: 'Án lệ là nguồn luật quan trọng; thẩm phán đóng vai trò sáng tạo pháp luật',
    description:
      'Theo truyền thống [[thong_luat|Thông luật]], tòa án giải thích luật linh hoạt theo thực tiễn kinh doanh và công nghệ mới.',
    examples: 'Anh Quốc, Hoa Kỳ, Singapore, Úc',
    buffs: [
      'Môi trường kinh doanh linh hoạt, thu hút FDI (+10%)',
      'Thích nghi nhanh với đổi mới công nghệ',
    ],
    debuffs: [
      'Thẩm phán có quyền lực lớn hơn (khả năng tuýt còi +10%)',
    ],
    modifiers: [
      { key: 'fdiMult', value: 1.1, op: 'mul', source: 'Thông luật' },
      { key: 'courtStrikeMult', value: 1.1, op: 'mul', source: 'Thông luật' },
    ],
    capabilities: [],
  },
  {
    id: 'civilLaw',
    name: 'Dân luật (Civil Law)',
    shortName: 'Dân luật',
    tagline: 'Pháp điển hóa chặt chẽ bằng bộ luật thành văn; hành pháp dễ kiểm soát chuẩn mực',
    description:
      'Theo truyền thống [[dan_luat|Dân luật]], thẩm phán chỉ áp dụng trực tiếp các điều khoản đã được Quốc hội luật hóa thành văn bản.',
    examples: 'Pháp, Đức, Nhật Bản (Việt Nam mang nền tảng Dân luật nhưng có giao thoa áp dụng Án lệ từ năm 2015)',
    buffs: [
      'Quy trình lập pháp chuẩn hóa (+10% tốc độ thông qua luật)',
      'Giảm 10% rủi ro Tòa án diễn giải mở rộng bác luật',
    ],
    debuffs: [
      'Hệ thống quy định chi tiết làm tăng nhẹ chi phí hành chính (+5%)',
    ],
    modifiers: [
      { key: 'lawPassSpeed', value: 1.1, op: 'mul', source: 'Dân luật' },
      { key: 'courtStrikeMult', value: 0.9, op: 'mul', source: 'Dân luật' },
      { key: 'adminCostMult', value: 1.05, op: 'mul', source: 'Dân luật' },
    ],
    capabilities: [],
  },
];

export const LEGAL_SYSTEM_MAP = Object.fromEntries(
  LEGAL_SYSTEMS.map((item) => [item.id, item]),
) as Record<LegalSystemId, LegalSystemOption>;
