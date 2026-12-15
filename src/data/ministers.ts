import type { Minister, MinisterIdeology, MinistryId } from '@/types';

export const IDEOLOGY_LABELS: Record<MinisterIdeology, string> = {
  MARKET: 'Thị trường Tự do',
  WELFARE: 'Phúc lợi Xã hội',
  HAWK: 'Dân tộc Cứng rắn',
  REFORM: 'Kỹ trị Cải cách',
  CRONY: 'Thân hữu Lợi ích',
};

export interface MinisterTemplate {
  id: string;
  ministry: MinistryId;
  name: string;
  title: string;
  bio: string;
  competence: number;
  loyalty: number;
  ambition: number;
  corrupt: number;
  ideology: MinisterIdeology;
}

export const MINISTER_POOL: MinisterTemplate[] = [
  // ===== BỘ TÀI CHÍNH =====
  {
    id: 'min_fin_khoi',
    ministry: 'finance',
    name: 'TS. Arthur Vance',
    title: 'Bộ trưởng Tài chính',
    bio: 'Kỹ trị thị trường từng tu nghiệp tại ngân hàng trung ương quốc tế. Thúc đẩy tăng trưởng và FDI cực tốt, nhưng sẵn sàng rò rỉ hồ sơ hoặc từ chức nếu tăng thuế doanh nghiệp quá cao hay in tiền.',
    competence: 9,
    loyalty: 45,
    ambition: 8,
    corrupt: 15,
    ideology: 'MARKET',
  },
  {
    id: 'min_fin_binh',
    ministry: 'finance',
    name: 'Ông Henrik Lindholm',
    title: 'Bộ trưởng Tài chính',
    bio: 'Cán bộ ngân sách kỳ cựu đề cao an sinh và thuế lũy tiến. Ít tham vọng cá nhân nhưng dễ xung đột với giới tài phiệt khi bị ép cắt giảm chi tiêu công.',
    competence: 6,
    loyalty: 70,
    ambition: 4,
    corrupt: 18,
    ideology: 'WELFARE',
  },
  {
    id: 'min_fin_tuan',
    ministry: 'finance',
    name: 'Ông Victor Korolev',
    title: 'Bộ trưởng Tài chính',
    bio: 'Trùm vận động hành lang gắn bó với các tập đoàn sân sau. Rất trung thành nếu được chia phần ngân sách, nhưng làm rò rỉ tiền thuế và tăng tham nhũng ngầm.',
    competence: 5,
    loyalty: 85,
    ambition: 6,
    corrupt: 72,
    ideology: 'CRONY',
  },
  {
    id: 'min_fin_linh',
    ministry: 'finance',
    name: 'Bà Claire Moreau',
    title: 'Bộ trưởng Tài chính',
    bio: 'Chuyên gia kiểm toán công và tài chính xanh. Khắt khe với chi tiêu sai mục đích, giúp giảm thất thoát ngân sách nhưng không ngại phản bác người đứng đầu.',
    competence: 8,
    loyalty: 55,
    ambition: 6,
    corrupt: 8,
    ideology: 'REFORM',
  },

  // ===== BỘ NỘI VỤ =====
  {
    id: 'min_int_ha',
    ministry: 'interior',
    name: 'Bà Elena Rostova',
    title: 'Bộ trưởng Nội vụ',
    bio: 'Tuyệt đối trung thành và khéo lấy lòng dân qua các gói trợ cấp, nhưng năng lực điều hành hạn chế khiến thủ tục hành chính và tham nhũng vặt tăng dần.',
    competence: 4,
    loyalty: 90,
    ambition: 3,
    corrupt: 45,
    ideology: 'WELFARE',
  },
  {
    id: 'min_int_hung',
    ministry: 'interior',
    name: 'Ông Kenji Sato',
    title: 'Bộ trưởng Nội vụ',
    bio: 'Kiến trúc sư Chính phủ điện tử, quyết liệt cắt bỏ giấy phép con và chuẩn hóa công vụ theo thực tài.',
    competence: 8,
    loyalty: 60,
    ambition: 7,
    corrupt: 12,
    ideology: 'REFORM',
  },
  {
    id: 'min_int_long',
    ministry: 'interior',
    name: 'Ông Marcus Thorne',
    title: 'Bộ trưởng Nội vụ',
    bio: 'Ưu tiên bàn tay sắt trong trật tự công cộng và kiểm soát biểu tình, sẵn sàng dùng bộ máy hành chính để gây sức ép với phe đối lập.',
    competence: 6,
    loyalty: 65,
    ambition: 7,
    corrupt: 35,
    ideology: 'HAWK',
  },
  {
    id: 'min_int_mai',
    ministry: 'interior',
    name: 'Bà Nadia Al-Mansoor',
    title: 'Bộ trưởng Nội vụ',
    bio: 'Người quản lý mạng lưới bảo trợ địa phương. Giữ ổn định các tỉnh thành nhờ phân bổ dự án cho thân hữu, đổi lại chi phí hành chính phình to.',
    competence: 3,
    loyalty: 82,
    ambition: 4,
    corrupt: 68,
    ideology: 'CRONY',
  },

  // ===== BỘ QUỐC PHÒNG =====
  {
    id: 'min_def_vu',
    ministry: 'defense',
    name: 'Đại tướng Roman Kestrel',
    title: 'Bộ trưởng Quốc phòng',
    bio: 'Chỉ huy thiết giáp danh tiếng theo đường lối cứng rắn. Bảo vệ vững chắc biên giới và vùng biển EEZ, nhưng cực kỳ nguy hiểm nếu bị cắt ngân sách liên tiếp.',
    competence: 8,
    loyalty: 50,
    ambition: 7,
    corrupt: 20,
    ideology: 'HAWK',
  },
  {
    id: 'min_def_nam',
    ministry: 'defense',
    name: 'Thượng tướng Soren Lindqvist',
    title: 'Bộ trưởng Quốc phòng',
    bio: 'Tướng lĩnh ủng hộ chuyên nghiệp hóa và dân sự hóa quân đội, giảm gánh nặng ngân sách quốc phòng để tập trung công nghệ.',
    competence: 7,
    loyalty: 72,
    ambition: 4,
    corrupt: 15,
    ideology: 'REFORM',
  },
  {
    id: 'min_def_son',
    ministry: 'defense',
    name: 'Trung tướng Rafael Mendoza',
    title: 'Bộ trưởng Quốc phòng',
    bio: 'Nắm giữ các doanh nghiệp quốc phòng lớn. Trung thành khi quân đội được hưởng đặc quyền kinh tế, nhưng dễ gây bê bối mua sắm vũ khí.',
    competence: 5,
    loyalty: 78,
    ambition: 6,
    corrupt: 62,
    ideology: 'CRONY',
  },
  {
    id: 'min_def_duc',
    ministry: 'defense',
    name: 'Ông Darius Vane',
    title: 'Bộ trưởng Quốc phòng',
    bio: 'Bộ trưởng Quốc phòng dân sự đầu tiên xuất thân từ công nghiệp quốc phòng tư nhân. Chú trọng tự chủ UAV và bán dẫn quân sự.',
    competence: 7,
    loyalty: 58,
    ambition: 6,
    corrupt: 22,
    ideology: 'MARKET',
  },

  // ===== BỘ TƯ PHÁP =====
  {
    id: 'min_jus_chau',
    ministry: 'justice',
    name: 'Thẩm phán Hannah Richter',
    title: 'Bộ trưởng Tư pháp',
    bio: 'Biểu tượng của Nhà nước Pháp quyền và tư pháp độc lập. Nâng cao hiệu quả chống tham nhũng, nhưng sẽ phản đối gay gắt mọi sắc lệnh vi hiến.',
    competence: 9,
    loyalty: 48,
    ambition: 6,
    corrupt: 5,
    ideology: 'REFORM',
  },
  {
    id: 'min_jus_quang',
    ministry: 'justice',
    name: 'Ông Matteo Bellini',
    title: 'Bộ trưởng Tư pháp',
    bio: 'Bậc thầy sử dụng luật lệ làm vũ khí chính trị (Lawfare). Trung thành tuyệt đối với phe cầm quyền nhưng làm xói mòn niềm tin pháp quyền.',
    competence: 7,
    loyalty: 85,
    ambition: 5,
    corrupt: 48,
    ideology: 'HAWK',
  },
  {
    id: 'min_jus_thao',
    ministry: 'justice',
    name: 'Luật sư Sofia Delgado',
    title: 'Bộ trưởng Tư pháp',
    bio: 'Chuyên gia luật lao động và bảo vệ người yếu thế. Thúc đẩy tiếp cận công lý miễn phí cho công nhân nhưng hay va chạm với giới chủ.',
    competence: 6,
    loyalty: 68,
    ambition: 4,
    corrupt: 14,
    ideology: 'WELFARE',
  },
  {
    id: 'min_jus_kiet',
    ministry: 'justice',
    name: 'Ông Oskar Novak',
    title: 'Bộ trưởng Tư pháp',
    bio: 'Cựu cố vấn pháp lý tập đoàn lớn, ưu tiên bảo hộ quyền sở hữu trí tuệ và trọng tài thương mại nhằm thu hút vốn ngoại.',
    competence: 7,
    loyalty: 62,
    ambition: 5,
    corrupt: 28,
    ideology: 'MARKET',
  },

  // ===== BỘ NGOẠI GIAO =====
  {
    id: 'min_for_vy',
    ministry: 'foreign',
    name: 'Bà Amara Okafor',
    title: 'Bộ trưởng Ngoại giao',
    bio: 'Nhà ngoại giao đa phương dày dạn kinh nghiệm, thành thạo nghệ thuật đi dây giữa các siêu cường và đàm phán gỡ bỏ cấm vận.',
    competence: 9,
    loyalty: 52,
    ambition: 8,
    corrupt: 10,
    ideology: 'REFORM',
  },
  {
    id: 'min_for_tri',
    ministry: 'foreign',
    name: 'Ông Julian Mercer',
    title: 'Bộ trưởng Ngoại giao',
    bio: 'Đại diện đường lối ngoại giao dân tộc cứng rắn, không nhượng bộ chủ quyền nhưng dễ khiến đối tác thương mại nổi giận.',
    competence: 6,
    loyalty: 66,
    ambition: 7,
    corrupt: 16,
    ideology: 'HAWK',
  },
  {
    id: 'min_for_an',
    ministry: 'foreign',
    name: 'Ông Tariq Haddad',
    title: 'Bộ trưởng Ngoại giao',
    bio: 'Cựu đại sứ thương mại chuyên mở đường cho các hiệp định FTA và chuỗi cung ứng bán dẫn toàn cầu.',
    competence: 8,
    loyalty: 60,
    ambition: 6,
    corrupt: 20,
    ideology: 'MARKET',
  },
  {
    id: 'min_for_phat',
    ministry: 'foreign',
    name: 'Ông Lucas Brandt',
    title: 'Bộ trưởng Ngoại giao',
    bio: 'Chính trị gia khéo léo giữ cân bằng phe phái trong liên minh. Ít đột phá đối ngoại nhưng giúp giữ ổn định ghế Quốc hội.',
    competence: 5,
    loyalty: 74,
    ambition: 5,
    corrupt: 42,
    ideology: 'CRONY',
  },
];

export const MINISTER_MAP: Record<string, MinisterTemplate> = Object.fromEntries(
  MINISTER_POOL.map((m) => [m.id, m]),
);

export const DEFAULT_MINISTER_IDS: Record<MinistryId, string> = {
  finance: 'min_fin_khoi',
  interior: 'min_int_ha',
  defense: 'min_def_vu',
  justice: 'min_jus_chau',
  foreign: 'min_for_vy',
};

export function toMinisterInstance(
  template: MinisterTemplate,
  partyId?: string,
): Minister {
  return {
    ...template,
    partyId,
    tenureTurns: 0,
    ultimatumCooldown: 0,
    lowBudgetStreak: 0,
  };
}
