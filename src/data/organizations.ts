export interface OrganizationMeta {
  id: string;
  name: string;
  acronym: string;
  category: 'political' | 'economic' | 'security' | 'legal';
  description: string;
  pcCost: number;
  minDiplomacy: number;
  minRuleOfLaw: number;
  benefits: string;
  tradeoffs: string;
}

export const ORGANIZATIONS: OrganizationMeta[] = [
  {
    id: 'un',
    name: 'Hội đồng Liên quốc gia',
    acronym: 'HĐLQG',
    category: 'political',
    description:
      'Diễn đàn đa phương cao nhất xác lập tư cách thành viên đầy đủ và vị thế pháp lý quốc tế của quốc gia.',
    pcCost: 14,
    minDiplomacy: 55,
    minRuleOfLaw: 40,
    benefits: '+10 Vị thế Quốc tế, nâng cấp công nhận de jure, mở quyền kêu gọi hòa giải HĐLQG.',
    tradeoffs: 'Chịu giám sát trực tiếp từ Hội đồng Bảo an và các nghị quyết nhân quyền.',
  },
  {
    id: 'wto',
    name: 'Tổ chức Giao thương Toàn cầu',
    acronym: 'GTO / FTA',
    category: 'economic',
    description:
      'Khung pháp lý thương mại đa biên giúp dỡ bỏ hàng rào thuế quan và thu hút dòng vốn FDI dài hạn.',
    pcCost: 12,
    minDiplomacy: 48,
    minRuleOfLaw: 48,
    benefits: '+0.7% tăng trưởng GDP, +8 An toàn đầu tư, mở rộng xuất khẩu.',
    tradeoffs: 'Doanh nghiệp nội địa yếu kém chịu sức ép cạnh tranh; buộc minh bạch hóa trợ cấp.',
  },
  {
    id: 'imf',
    name: 'Quỹ Ổn định Tiền tệ Quốc tế',
    acronym: 'ISF',
    category: 'economic',
    description:
      'Cơ chế cho vay cứu trợ thanh khoản khẩn cấp khi ngân sách cạn kiệt hoặc nợ công chạm ngưỡng nguy hiểm.',
    pcCost: 8,
    minDiplomacy: 35,
    minRuleOfLaw: 35,
    benefits: 'Mở quyền vay gói cứu trợ lớn (+25% thu năm vào ngân sách) và ổn định tín nhiệm.',
    tradeoffs: 'Áp đặt điều kiện Thắt lưng buộc bụng: cắt giảm phúc lợi, Công đoàn bất mãn mạnh.',
  },
  {
    id: 'wb',
    name: 'Ngân hàng Tái thiết Toàn cầu',
    acronym: 'GRB',
    category: 'economic',
    description:
      'Nguồn tín dụng ưu đãi dài hạn cho hạ tầng giao thông, y tế và chuyển đổi Chính phủ điện tử.',
    pcCost: 10,
    minDiplomacy: 45,
    minRuleOfLaw: 45,
    benefits: '+10% ngân sách, +5 Hiệu quả bộ máy hành chính.',
    tradeoffs: 'Yêu cầu đấu thầu công khai và kiểm toán chống tham nhũng định kỳ.',
  },
  {
    id: 'defensePact',
    name: 'Minh ước Phòng thủ Bắc Hải',
    acronym: 'MPB',
    category: 'security',
    description:
      'Liên minh quân sự tập thể dưới ô an ninh của siêu cường Valeria, răn đe láng giềng hung hăng.',
    pcCost: 16,
    minDiplomacy: 62,
    minRuleOfLaw: 52,
    benefits: 'Giảm 30% nguy cơ chiến tranh biên giới, nhận tiếp viện đồng minh khi bị tấn công.',
    tradeoffs: 'Rủi ro bị kéo vào chiến tranh (Entanglement) và mất một phần tự chủ đối ngoại.',
  },
  {
    id: 'humanRightsCourt',
    name: 'Tòa án Nhân quyền Khu vực',
    acronym: 'TNR',
    category: 'legal',
    description:
      'Thiết chế tài phán siêu quốc gia bảo vệ quyền công dân, tự do báo chí và nguyên tắc pháp quyền.',
    pcCost: 10,
    minDiplomacy: 50,
    minRuleOfLaw: 62,
    benefits: '+12 Pháp quyền, +8 Uy tín quốc tế, giảm nguy cơ cấm vận từ khối dân chủ.',
    tradeoffs: 'Hạn chế quyền ban hành tình trạng khẩn cấp và kiểm duyệt truyền thông.',
  },
];

export const ORG_MAP: Record<string, OrganizationMeta> = Object.fromEntries(
  ORGANIZATIONS.map((o) => [o.id, o]),
);
