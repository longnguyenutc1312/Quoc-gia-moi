import type { Party, RegimeId } from '@/types';

export interface PartyIdeologyPool {
  prefixes: readonly string[];
  cores: readonly string[];
  suffixes: readonly string[];
}

export const PARTY_IDEOLOGY_POOLS: Record<Party['ideology'], PartyIdeologyPool> = {
  left: {
    prefixes: ['Đảng', 'Mặt trận', 'Liên minh', 'Phong trào'],
    cores: ['Lao động', 'Công nông', 'Xã hội', 'Bình đẳng', 'Giải phóng'],
    suffixes: ['Cách mạng', 'Thống nhất', 'Nhân dân', 'Tự do'],
  },
  centerLeft: {
    prefixes: ['Đảng', 'Liên đoàn', 'Khối', 'Hiệp hội'],
    cores: ['Dân chủ Xã hội', 'Tiến bộ', 'Phúc lợi', 'Công bằng', 'Cải cách'],
    suffixes: ['Nhân dân', 'Mới', 'Hiện đại', 'Đổi mới'],
  },
  center: {
    prefixes: ['Đảng', 'Liên minh', 'Khối', 'Tập hợp'],
    cores: ['Trung dung', 'Tự do', 'Dân chủ', 'Cải cách', 'Hòa hợp'],
    suffixes: ['Quốc gia', 'Thống nhất', 'Cộng đồng', 'Độc lập'],
  },
  centerRight: {
    prefixes: ['Đảng', 'Liên đoàn', 'Khối', 'Mặt trận'],
    cores: ['Dân chủ Tự do', 'Bảo thủ', 'Thị trường', 'Phồn vinh', 'Kỷ cương'],
    suffixes: ['Quốc gia', 'Trật tự', 'Phát triển', 'Cộng hòa'],
  },
  right: {
    prefixes: ['Đảng', 'Mặt trận', 'Liên minh', 'Phong trào'],
    cores: ['Bảo thủ', 'Truyền thống', 'Trật tự', 'Gia đình', 'Di sản'],
    suffixes: ['Dân tộc', 'Kiên định', 'Cổ điển', 'Tối cao'],
  },
  nationalist: {
    prefixes: ['Đảng', 'Mặt trận', 'Phong trào', 'Liên đoàn'],
    cores: ['Dân tộc', 'Ái quốc', 'Phục hưng', 'Chủ quyền', 'Đại đoàn kết'],
    suffixes: ['Tổ quốc', 'Độc lập', 'Cường thịnh', 'Toàn vẹn'],
  },
  regional: {
    prefixes: ['Đảng', 'Liên minh', 'Mặt trận', 'Hội đồng'],
    cores: ['Tự trị', 'Bản địa', 'Liên bang', 'Chủ quyền'],
    suffixes: ['Độc lập', 'Tự do', 'Địa phương'],
  },
  proMother: {
    prefixes: ['Đảng', 'Hội', 'Liên minh', 'Phong trào'],
    cores: ['Phục quốc', 'Trung thành', 'Kết nối', 'Đồng minh', 'Di sản'],
    suffixes: ['Cố quốc', 'Thống nhất', 'Lịch sử', 'Hữu nghị'],
  },
};

export type RegimeModifierGroup = 'monarchy' | 'republic' | 'theocracy';

export interface RegimeModifierPool {
  regimes: readonly RegimeId[];
  prefixes: readonly string[];
  modifiers: readonly string[];
}

export const REGIME_NAME_MODIFIERS: Record<RegimeModifierGroup, RegimeModifierPool> = {
  monarchy: {
    regimes: ['constitutionalMonarchy', 'absoluteMonarchy'],
    prefixes: ['Đảng', 'Hội', 'Liên minh'],
    modifiers: ['Hoàng gia', 'Bảo hoàng', 'Lập hiến', 'Vương quốc', 'Trung quân'],
  },
  republic: {
    regimes: [
      'presidential',
      'parliamentary',
      'semiPresidential',
      'directorial',
      'oneParty',
      'militaryJunta',
    ],
    prefixes: ['Đảng', 'Mặt trận', 'Khối'],
    modifiers: ['Cộng hòa', 'Dân quyền', 'Hiến pháp', 'Quốc dân', 'Liên bang'],
  },
  theocracy: {
    regimes: ['theocracy'],
    prefixes: ['Hội', 'Phong trào', 'Liên đoàn'],
    modifiers: ['Thánh đạo', 'Chính nghĩa', 'Tín ngưỡng', 'Khải huyền', 'Giáo hội'],
  },
};

/** Thay thế các từ thế tục khi chính thể là Thần quyền để giữ sắc thái tôn giáo/đạo đức. */
export const SECULAR_TO_THEOCRACY_TERMS: Record<string, string> = {
  'Thị trường': 'Thiện lương',
  'Tự do': 'Đạo đức',
  'Công nông': 'Tín đồ',
};

export type RegionTerrain = 'coastal' | 'highland' | 'plains' | 'valley_mineral';

export interface RegionNameEntry {
  id: string;
  name: string;
  shortName: string;
  terrain: RegionTerrain;
  description: string;
}

export const REGION_NAME_POOLS: Record<RegionTerrain, readonly RegionNameEntry[]> = {
  coastal: [
    {
      id: 'coastal_lam_hai',
      name: 'Lam Hải',
      shortName: 'Lam Hải',
      terrain: 'coastal',
      description: 'Cửa ngõ hàng hải nước sâu với các thương cảng sầm uất quanh năm.',
    },
    {
      id: 'coastal_tan_cang',
      name: 'Tân Cảng',
      shortName: 'Tân Cảng',
      terrain: 'coastal',
      description: 'Khu kinh tế ven biển năng động tập trung hậu cần và đóng tàu.',
    },
    {
      id: 'coastal_bach_sa',
      name: 'Bạch Sa',
      shortName: 'Bạch Sa',
      terrain: 'coastal',
      description: 'Dải bờ biển cát trắng dài kết hợp ngư nghiệp truyền thống và du lịch.',
    },
    {
      id: 'coastal_trieu_duong',
      name: 'Triều Dương',
      shortName: 'Triều Dương',
      terrain: 'coastal',
      description: 'Vùng vịnh đón nắng sớm với cụm cảng cá và điện gió ngoài khơi.',
    },
    {
      id: 'coastal_vinh_ngoc',
      name: 'Vịnh Ngọc',
      shortName: 'Vịnh Ngọc',
      terrain: 'coastal',
      description: 'Vịnh kín gió có vị trí chiến lược về giao thương và an ninh hàng hải.',
    },
    {
      id: 'coastal_nam_trieu',
      name: 'Nam Triều',
      shortName: 'Nam Triều',
      terrain: 'coastal',
      description: 'Bờ biển thủy triều mạnh, nơi đặt các tuyến vận tải biển trọng yếu.',
    },
    {
      id: 'coastal_thanh_loan',
      name: 'Thanh Loan',
      shortName: 'Thanh Loan',
      terrain: 'coastal',
      description: 'Vùng duyên hải thanh bình nổi tiếng về nuôi trồng thủy sản và đóng tàu gỗ.',
    },
    {
      id: 'coastal_hac_thach',
      name: 'Hắc Thạch',
      shortName: 'Hắc Thạch',
      terrain: 'coastal',
      description: 'Bờ biển đá đen dựng đứng với pháo đài phòng thủ và cảng quân sự tự nhiên.',
    },
  ],
  highland: [
    {
      id: 'highland_van_linh',
      name: 'Vân Lĩnh',
      shortName: 'Vân Lĩnh',
      terrain: 'highland',
      description: 'Dãy núi mây phủ quanh năm, nơi cư trú của nhiều cộng đồng bản sắc lâu đời.',
    },
    {
      id: 'highland_thach_nguyen',
      name: 'Thạch Nguyên',
      shortName: 'Thạch Nguyên',
      terrain: 'highland',
      description: 'Cao nguyên đá hiểm trở giữ vai trò phên dậu chiến lược vùng biên viễn.',
    },
    {
      id: 'highland_bach_phong',
      name: 'Bạch Phong',
      shortName: 'Bạch Phong',
      terrain: 'highland',
      description: 'Đỉnh núi cao quanh năm sương giá với truyền thống tự quản địa phương mạnh mẽ.',
    },
    {
      id: 'highland_truong_linh',
      name: 'Trường Lĩnh',
      shortName: 'Trường Lĩnh',
      terrain: 'highland',
      description: 'Rặng núi dài chia cắt địa hình, giàu lâm sản và văn hóa bộ tộc đặc sắc.',
    },
    {
      id: 'highland_thien_dinh',
      name: 'Thiên Đỉnh',
      shortName: 'Thiên Đỉnh',
      terrain: 'highland',
      description: 'Vùng núi cao linh thiêng với các thung lũng biệt lập và thủy điện đầu nguồn.',
    },
    {
      id: 'highland_co_lam',
      name: 'Cổ Lâm',
      shortName: 'Cổ Lâm',
      terrain: 'highland',
      description: 'Cao nguyên rừng già nguyên sinh có giá trị sinh thái và tài nguyên gỗ quý.',
    },
    {
      id: 'highland_vu_son',
      name: 'Vụ Sơn',
      shortName: 'Vụ Sơn',
      terrain: 'highland',
      description: 'Miền sơn cước mù sương nổi tiếng về chè cổ thụ và tinh thần độc lập.',
    },
    {
      id: 'highland_ngu_phong',
      name: 'Ngũ Phong',
      shortName: 'Ngũ Phong',
      terrain: 'highland',
      description: 'Cụm năm ngọn núi liên hoàn án ngữ tuyến đường bộ xuyên biên giới.',
    },
  ],
  plains: [
    {
      id: 'plains_phu_sa',
      name: 'Phù Sa',
      shortName: 'Phù Sa',
      terrain: 'plains',
      description: 'Vựa lúa trù phú bậc nhất cả nước nhờ hệ thống sông ngòi bồi đắp màu mỡ.',
    },
    {
      id: 'plains_kim_dien',
      name: 'Kim Điền',
      shortName: 'Kim Điền',
      terrain: 'plains',
      description: 'Cánh đồng lúa chín vàng bát ngát nuôi sống phần lớn dân số quốc gia.',
    },
    {
      id: 'plains_luc_chau',
      name: 'Lục Châu',
      shortName: 'Lục Châu',
      terrain: 'plains',
      description: 'Châu thổ xanh mướt với mật độ dân cư cao và công nghiệp chế biến nông sản.',
    },
    {
      id: 'plains_ben_vang',
      name: 'Bến Vàng',
      shortName: 'Bến Vàng',
      terrain: 'plains',
      description: 'Vùng đồng bằng giao thương đường thủy nhộn nhịp nối liền nội địa ra biển.',
    },
    {
      id: 'plains_cuu_khuc',
      name: 'Cửu Khúc',
      shortName: 'Cửu Khúc',
      terrain: 'plains',
      description: 'Lưu vực sông uốn khúc tạo nên mạng lưới thủy lợi và nông nghiệp đa canh.',
    },
    {
      id: 'plains_tan_dien',
      name: 'Tân Điền',
      shortName: 'Tân Điền',
      terrain: 'plains',
      description: 'Vùng đất khai khẩn mới giàu tiềm năng cơ giới hóa nông nghiệp hiện đại.',
    },
    {
      id: 'plains_dai_giang',
      name: 'Đại Giang',
      shortName: 'Đại Giang',
      terrain: 'plains',
      description: 'Đồng bằng hạ lưu sông lớn tập trung nhiều đô thị vệ tinh và khu công nghiệp nhẹ.',
    },
    {
      id: 'plains_van_hoa',
      name: 'Vạn Hòa',
      shortName: 'Vạn Hòa',
      terrain: 'plains',
      description: 'Vùng đồng bằng ôn hòa, ổn định lâu đời với truyền thống canh tác bền vững.',
    },
  ],
  valley_mineral: [
    {
      id: 'mineral_hac_kim',
      name: 'Hắc Kim',
      shortName: 'Hắc Kim',
      terrain: 'valley_mineral',
      description: 'Thung lũng công nghiệp nặng giàu trữ lượng than đá và quặng kim loại đen.',
    },
    {
      id: 'mineral_thiet_coc',
      name: 'Thiết Cốc',
      shortName: 'Thiết Cốc',
      terrain: 'valley_mineral',
      description: 'Trung tâm luyện kim và khai khoáng trọng điểm cung cấp thép cho cả nước.',
    },
    {
      id: 'mineral_xich_thach',
      name: 'Xích Thạch',
      shortName: 'Xích Thạch',
      terrain: 'valley_mineral',
      description: 'Hẻm núi đá đỏ giàu quặng đồng, bauxite và các mỏ vật liệu xây dựng.',
    },
    {
      id: 'mineral_ngan_son',
      name: 'Ngân Sơn',
      shortName: 'Ngân Sơn',
      terrain: 'valley_mineral',
      description: 'Vùng núi quặng quý và đất hiếm thu hút nhiều dự án khai thác chiến lược.',
    },
    {
      id: 'mineral_yen_coc',
      name: 'Yên Cốc',
      shortName: 'Yên Cốc',
      terrain: 'valley_mineral',
      description: 'Thung lũng kín gió đặt các tổ hợp lọc hóa và nhà máy điện công suất lớn.',
    },
    {
      id: 'mineral_hoang_khe',
      name: 'Hoàng Khê',
      shortName: 'Hoàng Khê',
      terrain: 'valley_mineral',
      description: 'Lưu vực khe suối khoáng sản với lịch sử khai mỏ và công đoàn thợ mỏ lâu đời.',
    },
    {
      id: 'mineral_tham_coc',
      name: 'Thâm Cốc',
      shortName: 'Thâm Cốc',
      terrain: 'valley_mineral',
      description: 'Thung lũng sâu nhiều tầng địa chất giàu khoáng sản công nghiệp và năng lượng.',
    },
    {
      id: 'mineral_da_xam',
      name: 'Đá Xám',
      shortName: 'Đá Xám',
      terrain: 'valley_mineral',
      description: 'Vành đai khai thác đá vôi, xi măng và hóa chất cơ bản phục vụ hạ tầng.',
    },
  ],
};
