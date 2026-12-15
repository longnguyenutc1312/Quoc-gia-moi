import type { Capability, Modifier, RegimeId } from '@/types';

export interface RegimeOption {
  id: RegimeId;
  name: string;
  shortName: string;
  isAuthoritarian: boolean;
  hidden?: boolean;
  tagline: string;
  description: string;
  examples: string;
  buffs: string[];
  debuffs: string[];
  modifiers: Modifier[];
  capabilities: Capability[];
}

export const REGIMES: RegimeOption[] = [
  {
    id: 'presidential',
    name: 'Cộng hòa Tổng thống',
    shortName: 'Tổng thống',
    isAuthoritarian: false,
    tagline: 'Hành pháp và Lập pháp tách bạch theo nguyên tắc tam quyền phân lập',
    description:
      'Tổng thống vừa là Nguyên thủ vừa đứng đầu Chính phủ, được bầu độc lập với Quốc hội theo [[tam_quyen_phan_lap|Tam quyền phân lập]] và [[kiem_che_doi_trong|Kiềm chế – Đối trọng]].',
    examples: 'Hoa Kỳ, Hàn Quốc, Brazil',
    buffs: [
      'Miễn nhiễm bỏ phiếu bất tín nhiệm; sở hữu quyền Sắc lệnh & Phủ quyết',
      'Nhiệm kỳ cố định giúp hoạch định chính sách dài hạn',
    ],
    debuffs: [
      'Dễ rơi vào bế tắc Quốc hội (+20% Gridlock) khi đối lập nắm đa số',
      'Giới hạn 2 nhiệm kỳ và đối mặt nguy cơ Luận tội',
    ],
    modifiers: [
      { key: 'gridlockChance', value: 0.2, op: 'add', source: 'Cộng hòa Tổng thống' },
      { key: 'pcIncomeMult', value: 1.05, op: 'mul', source: 'Cộng hòa Tổng thống' },
    ],
    capabilities: ['executiveOrder', 'veto', 'impeachment', 'termLimits'],
  },
  {
    id: 'parliamentary',
    name: 'Cộng hòa Đại nghị',
    shortName: 'Đại nghị',
    isAuthoritarian: false,
    tagline: 'Chính phủ hình thành từ đa số Quốc hội, phản ứng lập pháp linh hoạt',
    description:
      'Thủ tướng và Nội các chịu trách nhiệm trực tiếp trước Nghị viện theo mô hình [[cong_hoa_dai_nghi|Cộng hòa đại nghị]]; có thể giải tán Quốc hội bầu cử sớm.',
    examples: 'Đức, Ý, Ấn Độ',
    buffs: [
      'Tốc độ thông qua luật +20%, không giới hạn số nhiệm kỳ',
      'Có quyền Giải tán Quốc hội tổ chức bầu cử sớm',
    ],
    debuffs: [
      'Có thể bị lật đổ ngay lập tức bởi bỏ phiếu Bất tín nhiệm hoặc tan liên minh',
    ],
    modifiers: [
      { key: 'lawPassSpeed', value: 1.2, op: 'mul', source: 'Cộng hòa Đại nghị' },
    ],
    capabilities: ['snapElection', 'noConfidenceVote'],
  },
  {
    id: 'constitutionalMonarchy',
    name: 'Quân chủ Lập hiến',
    shortName: 'Quân chủ LH',
    isAuthoritarian: false,
    tagline: 'Quân chủ mang tính biểu tượng đoàn kết; quyền hành pháp thuộc Nội các',
    description:
      'Nhà vua "trị vì nhưng không cai trị", đóng vai trò biểu tượng thống nhất quốc gia trong khi Thủ tướng điều hành qua đa số Nghị viện.',
    examples: 'Anh Quốc, Nhật Bản, Thụy Điển',
    buffs: [
      'Ổn định nền tảng cao (+0.4/lượt), giảm biến động tín nhiệm',
      'Tốc độ thông qua luật +15%',
    ],
    debuffs: [
      'Rủi ro bỏ phiếu Bất tín nhiệm và tan vỡ liên minh cầm quyền',
    ],
    modifiers: [
      { key: 'stabilityDrift', value: 0.4, op: 'add', source: 'Quân chủ Lập hiến' },
      { key: 'approvalVolatility', value: 0.85, op: 'mul', source: 'Quân chủ Lập hiến' },
      { key: 'lawPassSpeed', value: 1.15, op: 'mul', source: 'Quân chủ Lập hiến' },
    ],
    capabilities: ['snapElection', 'noConfidenceVote'],
  },
  {
    id: 'semiPresidential',
    name: 'Cộng hòa Bán tổng thống',
    shortName: 'Bán tổng thống',
    isAuthoritarian: false,
    tagline: 'Hành pháp hai đầu giữa Tổng thống (Đối ngoại/An ninh) và Thủ tướng',
    description:
      'Kết hợp đặc trưng Tổng thống và Đại nghị theo [[cong_hoa_ban_tong_thong|Cộng hòa bán tổng thống]]. Nếu đối lập thắng Quốc hội sẽ bước vào trạng thái Đồng cư (Cohabitation).',
    examples: 'Pháp, Ba Lan, Romania',
    buffs: [
      'Linh hoạt vừa ra Sắc lệnh vừa Giải tán Quốc hội bầu cử sớm',
      'Vốn chính trị thu nhập +10%',
    ],
    debuffs: [
      'Nguy cơ Cohabitation buộc phải chia sẻ quyền lực với Thủ tướng đối lập',
    ],
    modifiers: [
      { key: 'pcIncomeMult', value: 1.1, op: 'mul', source: 'Cộng hòa Bán tổng thống' },
      { key: 'gridlockChance', value: 0.1, op: 'add', source: 'Cộng hòa Bán tổng thống' },
    ],
    capabilities: ['executiveOrder', 'snapElection', 'cohabitation'],
  },
  {
    id: 'absoluteMonarchy',
    name: 'Quân chủ Chuyên chế',
    shortName: 'Quân chủ CC',
    isAuthoritarian: true,
    hidden: true,
    tagline: 'Quyền lực tối thượng tập trung trong tay Quân chủ và Hoàng gia',
    description:
      'Không có bầu cử cạnh tranh; Quốc vương trực tiếp ban hành luật và quyết định nhân sự chủ chốt, gắn liền với bài toán kế vị.',
    examples: 'Ả Rập Xê Út, Brunei',
    buffs: [
      'Tốc độ ban hành luật +50%, không phải tranh cử định kỳ',
      'Sở hữu quyền Sắc lệnh & Tình trạng khẩn cấp',
    ],
    debuffs: [
      'Nguy cơ Đảo chính cung đình & Cách mạng (+35% rủi ro đảo chính)',
      'Phải quản lý vấn đề Kế vị; áp lực quốc tế về dân chủ',
    ],
    modifiers: [
      { key: 'lawPassSpeed', value: 1.5, op: 'mul', source: 'Quân chủ Chuyên chế' },
      { key: 'coupRiskMult', value: 1.35, op: 'mul', source: 'Quân chủ Chuyên chế' },
      { key: 'fdiMult', value: 0.9, op: 'mul', source: 'Quân chủ Chuyên chế' },
    ],
    capabilities: ['executiveOrder', 'stateOfEmergency', 'succession', 'printMoney'],
  },
  {
    id: 'oneParty',
    name: 'Chính thể Độc đảng',
    shortName: 'Độc đảng',
    isAuthoritarian: true,
    hidden: true,
    tagline: 'Đảng cầm quyền duy nhất lãnh đạo nhà nước và định hướng xã hội',
    description:
      'Bộ máy nhà nước hợp nhất với cơ cấu Đảng; quyết sách lớn thông qua Hội đồng nội bộ và kiểm soát chặt chẽ truyền thông.',
    examples: 'Mô hình đơn đảng hiện đại',
    buffs: [
      'Ít rào cản lập pháp (+35%), thực thi chiến lược dài hạn ổn định',
      'Vốn chính trị thu nhập +15%',
    ],
    debuffs: [
      'Phải cân bằng các phe phái trong Hội đồng nội bộ; nguy cơ thanh trừng',
      'Tham nhũng có xu hướng tích tụ (+0.3/lượt)',
    ],
    modifiers: [
      { key: 'lawPassSpeed', value: 1.35, op: 'mul', source: 'Chính thể Độc đảng' },
      { key: 'pcIncomeMult', value: 1.15, op: 'mul', source: 'Chính thể Độc đảng' },
      { key: 'corruptionDrift', value: 0.3, op: 'add', source: 'Chính thể Độc đảng' },
    ],
    capabilities: ['executiveOrder', 'internalCouncil', 'stateOfEmergency', 'printMoney'],
  },
  {
    id: 'militaryJunta',
    name: 'Chính quyền Quân sự',
    shortName: 'Quân sự',
    isAuthoritarian: true,
    hidden: true,
    tagline: 'Hội đồng Quân nhân nắm quyền điều hành trực tiếp quốc gia',
    description:
      'Quân đội trực tiếp kiểm soát hành pháp, đặt an ninh và kỷ luật lên trên các thủ tục nghị trường dân sự.',
    examples: 'Chính quyền quân quản thời kỳ chuyển tiếp',
    buffs: [
      'Ra quyết định tức thì (+40%), nắm quyền Thiết quân luật & Khẩn cấp',
    ],
    debuffs: [
      'Nguy cơ đảo chính nội bộ tăng mạnh (+60%) và giảm 25% vốn FDI',
      'Dễ bị các nước dân chủ áp đặt Cấm vận',
    ],
    modifiers: [
      { key: 'lawPassSpeed', value: 1.4, op: 'mul', source: 'Chính quyền Quân sự' },
      { key: 'coupRiskMult', value: 1.6, op: 'mul', source: 'Chính quyền Quân sự' },
      { key: 'fdiMult', value: 0.75, op: 'mul', source: 'Chính quyền Quân sự' },
    ],
    capabilities: ['executiveOrder', 'internalCouncil', 'stateOfEmergency', 'printMoney'],
  },
  {
    id: 'directorial',
    name: 'Chế độ Hội đồng (Tập thể)',
    shortName: 'Hội đồng',
    isAuthoritarian: false,
    tagline: 'Quyền hành pháp thuộc Hội đồng tập thể đa đảng, luân phiên chủ tịch',
    description:
      'Mọi quyết sách lớn đều đòi hỏi đồng thuận trong Hội đồng liên bang gồm nhiều xu hướng chính trị, triệt tiêu tham vọng độc tài cá nhân.',
    examples: 'Thụy Sĩ',
    buffs: [
      'Ổn định thể chế cực cao (+0.8/lượt), triệt tiêu nguy cơ đảo chính (-60%)',
      'Giảm phân cực xã hội (-0.3/lượt)',
    ],
    debuffs: [
      'Phản ứng trước khủng hoảng chậm hơn 1 lượt do cần đồng thuận tập thể',
      'Tốc độ thông qua luật giảm 15%',
    ],
    modifiers: [
      { key: 'stabilityDrift', value: 0.8, op: 'add', source: 'Chế độ Hội đồng' },
      { key: 'coupRiskMult', value: 0.4, op: 'mul', source: 'Chế độ Hội đồng' },
      { key: 'polarizationDrift', value: -0.3, op: 'add', source: 'Chế độ Hội đồng' },
      { key: 'crisisReactionDelay', value: 1, op: 'add', source: 'Chế độ Hội đồng' },
      { key: 'lawPassSpeed', value: 0.85, op: 'mul', source: 'Chế độ Hội đồng' },
    ],
    capabilities: ['internalCouncil'],
  },
  {
    id: 'theocracy',
    name: 'Chính thể Thần quyền',
    shortName: 'Thần quyền',
    isAuthoritarian: true,
    hidden: true,
    tagline: 'Giáo luật tối cao song hành cùng Hội đồng Giáo sĩ giám sát nhà nước',
    description:
      'Tính chính danh nhà nước bắt nguồn từ giáo lý tôn giáo; mọi dự luật quan trọng phải qua sự phê chuẩn của Hội đồng Giáo sĩ.',
    examples: 'Iran, Tòa Thánh Vatican',
    buffs: [
      'Chính danh tinh thần vững chắc khi chính sách hợp giáo lý (+0.3 ổn định)',
    ],
    debuffs: [
      'Hội đồng Giáo sĩ có quyền phủ quyết; sửa Hiến pháp cực khó (+50%)',
      'Giảm 20% FDI từ các nền kinh tế thế tục',
    ],
    modifiers: [
      { key: 'stabilityDrift', value: 0.3, op: 'add', source: 'Chính thể Thần quyền' },
      { key: 'amendmentDifficulty', value: 0.5, op: 'add', source: 'Chính thể Thần quyền' },
      { key: 'fdiMult', value: 0.8, op: 'mul', source: 'Chính thể Thần quyền' },
    ],
    capabilities: ['clericalCouncil', 'stateOfEmergency'],
  },
];

export const VISIBLE_REGIMES = REGIMES.filter((item) => !item.hidden);

export const REGIME_MAP = Object.fromEntries(
  REGIMES.map((item) => [item.id, item]),
) as Record<RegimeId, RegimeOption>;
