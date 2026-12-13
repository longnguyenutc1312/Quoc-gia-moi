import type { Capability, ElectoralSystemId, Modifier } from '@/types';

export interface ElectoralSystemOption {
  id: ElectoralSystemId;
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

export const ELECTORAL_SYSTEMS: ElectoralSystemOption[] = [
  {
    id: 'fptp',
    name: 'Đa số Tương đối (FPTP)',
    shortName: 'Đa số (FPTP)',
    tagline: 'Người thắng lấy tất cả tại mỗi đơn vị bầu cử một đại biểu',
    description:
      'Theo [[bau_cu_fptp|Hệ thống FPTP]] và định luật Duverger, cử tri có xu hướng dồn phiếu tạo thành hệ thống 2 đảng lớn.',
    examples: 'Anh Quốc, Hoa Kỳ, Ấn Độ',
    buffs: [
      'Dễ tạo đa số tuyệt đối ổn định trong Quốc hội',
      'Mở khóa công cụ phân chia lại đơn vị bầu cử (Gerrymandering)',
    ],
    debuffs: [
      'Tăng phân cực xã hội (+0.4/lượt)',
      'Có thể thắng đa số ghế nhưng thua tổng phiếu phổ thông → gây biểu tình',
    ],
    modifiers: [
      { key: 'polarizationDrift', value: 0.4, op: 'add', source: 'Bầu cử FPTP' },
    ],
    capabilities: ['gerrymandering'],
  },
  {
    id: 'pr',
    name: 'Đại diện Tỷ lệ (PR)',
    shortName: 'Tỷ lệ (PR)',
    tagline: 'Số ghế Quốc hội chia tỷ lệ thuận theo số phiếu (phương pháp D’Hondt)',
    description:
      'Áp dụng [[dai_dien_ty_le|Đại diện tỷ lệ]] với ngưỡng tối thiểu 5%, phản ánh trung thực mọi tiếng nói xã hội.',
    examples: 'Hà Lan, Israel, Tây Ban Nha',
    buffs: [
      'Giảm phân cực xã hội (-0.25/lượt), tính đại diện cao',
    ],
    debuffs: [
      'Hiếm khi có một đảng quá bán; đảng nhỏ dễ làm giá (Kingmaker)',
      'Tăng nguy cơ bế tắc lập pháp nhẹ (+10%)',
    ],
    modifiers: [
      { key: 'polarizationDrift', value: -0.25, op: 'add', source: 'Đại diện Tỷ lệ' },
      { key: 'gridlockChance', value: 0.1, op: 'add', source: 'Đại diện Tỷ lệ' },
    ],
    capabilities: [],
  },
  {
    id: 'twoRound',
    name: 'Bầu cử Hai vòng',
    shortName: 'Hai vòng',
    tagline: 'Nếu không ai đạt >50% ở vòng 1, 2 ứng viên dẫn đầu đấu vòng 2',
    description:
      'Đảm bảo người thắng cử có sự ủng hộ quá bán, tạo không gian thỏa hiệp giữa các đảng giữa hai vòng bầu cử.',
    examples: 'Pháp, Brazil',
    buffs: [
      'Tăng tính chính danh của người thắng cử; dễ liên minh ở vòng 2',
    ],
    debuffs: [
      'Các đảng đối lập có thể bắt tay "vây đánh" ứng viên cầm quyền ở vòng 2',
    ],
    modifiers: [
      { key: 'approvalVolatility', value: 1.05, op: 'mul', source: 'Bầu cử Hai vòng' },
    ],
    capabilities: [],
  },
  {
    id: 'rcv',
    name: 'Bỏ phiếu Xếp hạng (RCV)',
    shortName: 'Xếp hạng (RCV)',
    tagline: 'Cử tri xếp thứ tự ưu tiên; loại dần ứng viên thấp nhất và chuyển phiếu',
    description:
      'Triệt tiêu hiện tượng "phiếu bầu lãng phí", giúp các ứng viên ôn hòa được nhiều cử tri chấp nhận dễ thắng cử hơn.',
    examples: 'Úc, Ireland',
    buffs: [
      'Giảm phân cực xã hội (-0.3/lượt), ứng viên ôn hòa có lợi thế',
    ],
    debuffs: [
      'Khó tạo đột phá chính sách mang tính cách mạng hoặc cực đoan',
    ],
    modifiers: [
      { key: 'polarizationDrift', value: -0.3, op: 'add', source: 'Bầu cử RCV' },
      { key: 'approvalVolatility', value: 0.9, op: 'mul', source: 'Bầu cử RCV' },
    ],
    capabilities: [],
  },
  {
    id: 'mmp',
    name: 'Hỗn hợp Tỷ lệ (MMP)',
    shortName: 'Hỗn hợp (MMP)',
    tagline: 'Mỗi cử tri có 2 lá phiếu: chọn đại biểu địa phương và chọn đảng toàn quốc',
    description:
      'Kết hợp ưu điểm gắn kết địa phương của FPTP với tính công bằng ghế của Đại diện tỷ lệ.',
    examples: 'Đức, New Zealand',
    buffs: [
      'Cân bằng tốt giữa đại diện địa phương và tỷ lệ đảng phái',
      'Tăng nhẹ uy tín Pháp quyền và ổn định (+0.15/lượt)',
    ],
    debuffs: [
      'Chi phí tổ chức và hành chính nhỉnh hơn (+5%)',
    ],
    modifiers: [
      { key: 'stabilityDrift', value: 0.15, op: 'add', source: 'Bầu cử MMP' },
      { key: 'adminCostMult', value: 1.05, op: 'mul', source: 'Bầu cử MMP' },
    ],
    capabilities: [],
  },
  {
    id: 'electoralCollege',
    name: 'Đại cử tri đoàn',
    shortName: 'Đại cử tri đoàn',
    tagline: 'Mỗi bang có số phiếu đại cử tri riêng; thắng bang chiến địa quyết định kết quả',
    description:
      'Áp dụng mô hình [[cu_tri_doan|Cử tri đoàn]] nhằm bảo vệ trọng số tiếng nói của các bang nhỏ trong chính thể Tổng thống hoặc Bán tổng thống.',
    examples: 'Hoa Kỳ',
    buffs: [
      'Giảm bất ổn tại các bang ít dân (-15% bất ổn vùng)',
    ],
    debuffs: [
      'Phải dồn nguồn lực vào các Bang chiến địa; có nguy cơ thắng đại cử tri nhưng thua phiếu phổ thông',
    ],
    modifiers: [
      { key: 'regionalUnrestMult', value: 0.85, op: 'mul', source: 'Đại cử tri đoàn' },
      { key: 'polarizationDrift', value: 0.25, op: 'add', source: 'Đại cử tri đoàn' },
    ],
    capabilities: [],
  },
  {
    id: 'none',
    name: 'Không bầu cử cạnh tranh',
    shortName: 'Không bầu cử',
    tagline: 'Quốc hội mang tính hình thức hoặc bổ nhiệm; không tổ chức tranh cử đa đảng',
    description:
      'Dành riêng cho các chính thể chuyên chế hoặc quân quản; toàn bộ nguồn lực tập trung vào điều hành trực tiếp.',
    examples: 'Chính thể chuyên chế / Quân quản',
    buffs: [
      'Không tốn Vốn chính trị cho vận động tranh cử định kỳ',
    ],
    debuffs: [
      'Chịu áp lực ngoại giao từ các nước dân chủ; dễ tích tụ bất mãn ngầm',
    ],
    modifiers: [
      { key: 'pcIncomeMult', value: 1.05, op: 'mul', source: 'Không bầu cử' },
    ],
    capabilities: [],
  },
];

export const ELECTORAL_SYSTEM_MAP = Object.fromEntries(
  ELECTORAL_SYSTEMS.map((item) => [item.id, item]),
) as Record<ElectoralSystemId, ElectoralSystemOption>;
