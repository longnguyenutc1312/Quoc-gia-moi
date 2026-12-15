import type { Capability, Modifier, StateStructureId } from '@/types';

export interface StateStructureOption {
  id: StateStructureId;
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

export const STATE_STRUCTURES: StateStructureOption[] = [
  {
    id: 'unitary',
    name: 'Nhà nước Đơn nhất',
    shortName: 'Đơn nhất',
    tagline: 'Quyền lực tập trung, thống nhất từ trung ương đến địa phương',
    description:
      'Mọi đơn vị hành chính địa phương đều trực thuộc chính quyền trung ương theo mô hình [[nha_nuoc_don_nhat|Nhà nước đơn nhất]], sử dụng một hệ thống pháp luật và hiến pháp duy nhất.',
    examples: 'Pháp, Nhật Bản, Thụy Điển',
    buffs: [
      'Tốc độ thông qua luật +30%',
      'Điều tiết ngân sách giữa các vùng thuận lợi',
    ],
    debuffs: [
      'Nguy cơ ly khai +50% tại các vùng có bản sắc riêng',
      'Dễ phát sinh bất mãn khi áp thuế đồng loạt',
    ],
    modifiers: [
      { key: 'lawPassSpeed', value: 1.3, op: 'mul', source: 'Nhà nước Đơn nhất' },
      { key: 'secessionRiskMult', value: 1.5, op: 'mul', source: 'Nhà nước Đơn nhất' },
    ],
    capabilities: [],
  },
  {
    id: 'devolved',
    name: 'Đơn nhất Phi tập trung',
    shortName: 'Phi tập trung',
    tagline: 'Trung ương giữ chủ quyền tối cao, trao tự quản có điều kiện cho vùng',
    description:
      'Chính quyền trung ương ủy quyền lập pháp và ngân sách cho nghị viện địa phương, nhưng vẫn giữ quyền thu hồi khi xảy ra khủng hoảng.',
    examples: 'Anh Quốc (Scotland, Wales), Tây Ban Nha',
    buffs: [
      'Giảm 20% nguy cơ ly khai và 15% bất ổn vùng miền',
      'Linh hoạt điều chỉnh chính sách địa phương',
    ],
    debuffs: [
      'Khó áp đặt tiêu chuẩn hành chính đồng nhất toàn quốc',
      'Chi phí điều phối tăng nhẹ (+5%)',
    ],
    modifiers: [
      { key: 'secessionRiskMult', value: 0.8, op: 'mul', source: 'Đơn nhất Phi tập trung' },
      { key: 'regionalUnrestMult', value: 0.85, op: 'mul', source: 'Đơn nhất Phi tập trung' },
      { key: 'adminCostMult', value: 1.05, op: 'mul', source: 'Đơn nhất Phi tập trung' },
    ],
    capabilities: [],
  },
  {
    id: 'federal',
    name: 'Nhà nước Liên bang',
    shortName: 'Liên bang',
    tagline: 'Phân chia chủ quyền hiến định giữa Liên bang và các Bang thành viên',
    description:
      'Các bang có hiến pháp, tòa án và quyền thu thuế riêng theo mô hình [[nha_nuoc_lien_bang|Nhà nước liên bang]]. Quốc hội có thêm Thượng viện đại diện các bang.',
    examples: 'Hoa Kỳ, Đức, Úc',
    buffs: [
      'Giảm 50% bất ổn vùng miền; các bang tự thử nghiệm cải cách',
      'Giảm 30% nguy cơ ly khai bạo lực',
    ],
    debuffs: [
      'Hiệu suất thu thuế trung ương giảm 10%',
      'Sửa đổi Hiến pháp khó hơn nhiều (+25%)',
    ],
    modifiers: [
      { key: 'regionalUnrestMult', value: 0.5, op: 'mul', source: 'Nhà nước Liên bang' },
      { key: 'secessionRiskMult', value: 0.7, op: 'mul', source: 'Nhà nước Liên bang' },
      { key: 'taxCollectionEff', value: 0.9, op: 'mul', source: 'Nhà nước Liên bang' },
      { key: 'amendmentDifficulty', value: 0.25, op: 'add', source: 'Nhà nước Liên bang' },
    ],
    capabilities: [],
  },
  {
    id: 'asymmetricFederal',
    name: 'Liên bang Bất đối xứng',
    shortName: 'LB Bất đối xứng',
    tagline: 'Trao quy chế tự trị đặc biệt cho vùng bản sắc hoặc đầu tàu kinh tế',
    description:
      'Một số bang hoặc vùng đặc thù được hưởng quyền tự chủ và giữ lại tỷ lệ thuế cao hơn các vùng còn lại nhằm giữ ổn định lãnh thổ.',
    examples: 'Canada (Quebec), Malaysia (Sabah & Sarawak)',
    buffs: [
      'Giảm 40% nguy cơ ly khai ở vùng bản sắc',
      'Thu hút vốn FDI vùng đặc khu (+10%)',
    ],
    debuffs: [
      'Chi phí hành chính tăng 10% do cơ chế đặc thù chồng chéo',
      'Các vùng khác dễ so bì đòi đặc quyền tương tự',
    ],
    modifiers: [
      { key: 'secessionRiskMult', value: 0.6, op: 'mul', source: 'Liên bang Bất đối xứng' },
      { key: 'adminCostMult', value: 1.1, op: 'mul', source: 'Liên bang Bất đối xứng' },
      { key: 'fdiMult', value: 1.1, op: 'mul', source: 'Liên bang Bất đối xứng' },
    ],
    capabilities: [],
  },
  {
    id: 'confederation',
    name: 'Liên minh Quốc gia (Thử thách)',
    shortName: 'Liên minh',
    tagline: 'Liên kết lỏng lẻo trên cơ sở điều ước; thành viên có quyền rút lui',
    description:
      'Các bang giữ chủ quyền gần như nguyên vẹn trong một [[lien_minh_quoc_gia|Liên minh quốc gia]], trung ương chỉ điều phối quốc phòng và đối ngoại chung.',
    examples: 'Thụy Sĩ (lịch sử), Hợp chủng quốc Hoa Kỳ thời kỳ đầu',
    buffs: [
      'Tự chủ địa phương tối đa; gần như triệt tiêu bất ổn nội vùng (-60%)',
    ],
    debuffs: [
      'Tốc độ ra luật toàn quốc giảm 40%',
      'Chi phí hành chính tăng 35%; nguy cơ rút khỏi liên minh (+40%)',
    ],
    modifiers: [
      { key: 'regionalUnrestMult', value: 0.4, op: 'mul', source: 'Liên minh Quốc gia' },
      { key: 'lawPassSpeed', value: 0.6, op: 'mul', source: 'Liên minh Quốc gia' },
      { key: 'adminCostMult', value: 1.35, op: 'mul', source: 'Liên minh Quốc gia' },
      { key: 'secessionRiskMult', value: 1.4, op: 'mul', source: 'Liên minh Quốc gia' },
      { key: 'taxCollectionEff', value: 0.8, op: 'mul', source: 'Liên minh Quốc gia' },
    ],
    capabilities: [],
  },
];

export const STATE_STRUCTURE_MAP = Object.fromEntries(
  STATE_STRUCTURES.map((item) => [item.id, item]),
) as Record<StateStructureId, StateStructureOption>;
