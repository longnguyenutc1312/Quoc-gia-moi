import type { Capability, Modifier, ReviewModelId } from '@/types';

export interface ReviewModelOption {
  id: ReviewModelId;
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

export const CONSTITUTIONAL_REVIEWS: ReviewModelOption[] = [
  {
    id: 'independentCourt',
    name: 'Tòa án Hiến pháp Độc lập (Hậu kiểm)',
    shortName: 'Tòa độc lập',
    tagline: 'Tòa án có quyền tuyên hủy đạo luật hoặc sắc lệnh vi hiến sau khi ban hành',
    description:
      'Áp dụng mô hình [[toa_an_hien_phap|Tòa án Hiến pháp]] độc lập nhằm bảo vệ [[nha_nuoc_phap_quyen|Nhà nước pháp quyền]] và quyền hiến định.',
    examples: 'Đức, Hoa Kỳ (Tòa Tối cao), Hàn Quốc',
    buffs: [
      'Thu hút FDI mạnh (+40%), nâng cao uy tín pháp lý quốc tế',
      'Kiềm chế lạm quyền hành pháp hiệu quả',
    ],
    debuffs: [
      'Dự luật hoặc sắc lệnh mạnh tay có nguy cơ bị tuyên VI HIẾN (+30%)',
    ],
    modifiers: [
      { key: 'fdiMult', value: 1.4, op: 'mul', source: 'Tòa án Độc lập' },
      { key: 'courtStrikeMult', value: 1.3, op: 'mul', source: 'Tòa án Độc lập' },
    ],
    capabilities: ['courtPacking'],
  },
  {
    id: 'constitutionalCouncil',
    name: 'Hội đồng Bảo hiến (Tiền kiểm)',
    shortName: 'Tiền kiểm',
    tagline: 'Kiểm tra tính hợp hiến của dự luật trước khi trình hoặc ban hành chính thức',
    description:
      'Ngăn chặn sớm các đạo luật có khiếm khuyết hiến định ngay từ giai đoạn dự thảo, tránh xáo trộn sau khi thi hành.',
    examples: 'Pháp (Conseil constitutionnel)',
    buffs: [
      'Giảm 35% rủi ro luật bị bác sau khi đã có hiệu lực',
      'Thu hút FDI tăng nhẹ (+15%)',
    ],
    debuffs: [
      'Tạo nút cổ chai quy trình, tốc độ thông qua luật giảm 15%',
    ],
    modifiers: [
      { key: 'lawPassSpeed', value: 0.85, op: 'mul', source: 'Hội đồng Bảo hiến' },
      { key: 'courtStrikeMult', value: 0.65, op: 'mul', source: 'Hội đồng Bảo hiến' },
      { key: 'fdiMult', value: 1.15, op: 'mul', source: 'Hội đồng Bảo hiến' },
    ],
    capabilities: [],
  },
  {
    id: 'parliamentarySovereignty',
    name: 'Chủ quyền Nghị viện',
    shortName: 'Chủ quyền NV',
    tagline: 'Ý chí của Nghị viện là tối cao; Tòa án không có quyền bác bỏ đạo luật',
    description:
      'Mọi đạo luật được Nghị viện thông qua đều mặc nhiên hợp hiến, đặt đại diện dân cử làm cơ quan quyền lực tối cao.',
    examples: 'Anh Quốc (truyền thống), New Zealand',
    buffs: [
      'Tốc độ lập pháp tối đa (+15%), không bị Tòa án chặn dự luật',
    ],
    debuffs: [
      'Nguy cơ "chuyên chế của số đông" làm tăng 20% bất mãn vùng/nhóm thiểu số',
    ],
    modifiers: [
      { key: 'courtStrikeMult', value: 0, op: 'mul', source: 'Chủ quyền Nghị viện' },
      { key: 'lawPassSpeed', value: 1.15, op: 'mul', source: 'Chủ quyền Nghị viện' },
      { key: 'regionalUnrestMult', value: 1.2, op: 'mul', source: 'Chủ quyền Nghị viện' },
    ],
    capabilities: [],
  },
  {
    id: 'dependentCourt',
    name: 'Tư pháp Lệ thuộc (Công cụ)',
    shortName: 'Tư pháp lệ thuộc',
    tagline: 'Hành pháp chi phối bổ nhiệm thẩm phán và sử dụng pháp luật làm công cụ chính trị',
    description:
      'Tòa án phục vụ mục tiêu chính trị của chính quyền, mở khóa công cụ Lawfare để triệt hạ đối thủ.',
    examples: 'Các chế độ tập quyền chuyên chế',
    buffs: [
      'Toàn quyền điều hành, mở khóa công cụ Lawfare xử lý đối lập',
    ],
    debuffs: [
      'Tham nhũng tăng (+0.35/lượt), FDI giảm 25% và dễ bị Cấm vận',
    ],
    modifiers: [
      { key: 'courtStrikeMult', value: 0.1, op: 'mul', source: 'Tư pháp Lệ thuộc' },
      { key: 'corruptionDrift', value: 0.35, op: 'add', source: 'Tư pháp Lệ thuộc' },
      { key: 'fdiMult', value: 0.75, op: 'mul', source: 'Tư pháp Lệ thuộc' },
    ],
    capabilities: ['lawfare'],
  },
];

export const CONSTITUTIONAL_REVIEW_MAP = Object.fromEntries(
  CONSTITUTIONAL_REVIEWS.map((item) => [item.id, item]),
) as Record<ReviewModelId, ReviewModelOption>;
