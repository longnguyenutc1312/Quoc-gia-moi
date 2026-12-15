import type { LegacyArchetype } from '@/types';

export const LEGACY_ARCHETYPES: LegacyArchetype[] = [
  {
    id: 'father_of_nation',
    name: 'Cha Đẻ Lập Quốc',
    subtitle: 'Từ cô lập đến chủ quyền Chính thức',
    category: 'triumph',
    badgeTone: 'emerald',
    criteriaHint: 'Đưa quốc gia mới nổi gia nhập Hội đồng Liên quốc gia và giữ vững toàn vẹn lãnh thổ.',
    textbookQuote:
      'Từ đống tro tàn và sự cô lập quốc tế, nhà lãnh đạo đã khai sinh ra một quốc gia có chủ quyền trọn vẹn trên bản đồ thế giới.',
    priority: 100,
  },
  {
    id: 'rule_of_law_architect',
    name: 'Người Kiến Tạo Pháp Quyền',
    subtitle: 'Thượng tôn Hiến pháp & chuyển giao ôn hòa',
    category: 'triumph',
    badgeTone: 'emerald',
    criteriaHint: 'Pháp quyền >= 85, Tham nhũng < 20 và rời nhiệm kỳ trong hòa bình.',
    textbookQuote:
      'Ông/bà để lại di sản quý giá nhất không phải là những tòa cao ốc, mà là một bản Hiến pháp sống động đủ sức tồn tại hàng thế kỷ.',
    priority: 95,
  },
  {
    id: 'economic_miracle_architect',
    name: 'Kiến Trúc Sư Thần Kỳ Kinh Tế',
    subtitle: 'Hóa rồng công nghệ & chia sẻ thịnh vượng',
    category: 'triumph',
    badgeTone: 'emerald',
    criteriaHint: 'GDP PPP tăng mạnh, Công nghệ lõi > 70 và Hệ số Gini < 38.',
    textbookQuote:
      'Dưới sự chèo lái tài tình, quốc gia đã vượt qua bẫy thu nhập trung bình để vươn lên thành cường quốc công nghệ đáng nể trọng.',
    priority: 90,
  },
  {
    id: 'silicon_shield_builder',
    name: 'Người Xây Lá Chắn Silicon',
    subtitle: 'Biến bán dẫn thành lá chắn an ninh quốc gia',
    category: 'triumph',
    badgeTone: 'indigo',
    criteriaHint: 'Công nghệ lõi >= 65 cùng hệ sinh thái kỳ lân hoặc Lá chắn Silicon vững chắc.',
    textbookQuote:
      'Khi đưa chuỗi cung ứng công nghệ lõi trở thành mạch máu không thể thay thế của thế giới, hòa bình đã được bảo đảm bằng trí tuệ.',
    priority: 85,
  },
  {
    id: 'green_transition_pioneer',
    name: 'Nhà Tiên Phong Chuyển Đổi Xanh',
    subtitle: 'Thoát bẫy carbon & giữ vững khí hậu',
    category: 'triumph',
    badgeTone: 'emerald',
    criteriaHint: 'Tỷ lệ năng lượng xanh >= 55% và rủi ro khí hậu được kiểm soát dưới 35.',
    textbookQuote:
      'Trong khi nhiều quốc gia láng giềng chật vật vì thuế carbon và thiên tai, thế hệ sau được thừa hưởng một nền kinh tế sạch và bền vững.',
    priority: 80,
  },
  {
    id: 'pragmatic_autocrat',
    name: 'Bạo Chúa Thực Dụng',
    subtitle: 'Bàn tay sắt & kỷ luật liêm chính',
    category: 'pragmatic',
    badgeTone: 'amber',
    criteriaHint: 'Pháp quyền < 45 nhưng Tham nhũng < 25 và GDP tăng trưởng mạnh.',
    textbookQuote:
      'Một nhà lãnh đạo thực dụng cứng rắn: bị chỉ trích gay gắt vì thu hẹp tự do báo chí, nhưng không ai phủ nhận sự thịnh vượng và kỷ cương đã tạo dựng.',
    priority: 75,
  },
  {
    id: 'diplomatic_tightrope_artist',
    name: 'Nghệ Sĩ Đi Dây Ngoại Giao',
    subtitle: 'Cân bằng siêu cường trong giông bão',
    category: 'pragmatic',
    badgeTone: 'indigo',
    criteriaHint: 'Vị thế Ngoại giao >= 75 và duy trì thế cân bằng đa phương.',
    textbookQuote:
      'Giữa bàn cờ địa chính trị đầy sóng gió, những nước cờ ngoại giao mềm dẻo đã giữ cho con tàu quốc gia không bị nghiền nát bởi các cường quốc.',
    priority: 70,
  },
  {
    id: 'austerity_technocrat',
    name: 'Kỹ Trị Thắt Lưng Buộc Bụng',
    subtitle: 'Kỷ luật tài khóa vượt qua khủng hoảng nợ',
    category: 'pragmatic',
    badgeTone: 'indigo',
    criteriaHint: 'Tỷ lệ Nợ công / GDP <= 55% và giữ vững xếp hạng tín nhiệm lành mạnh.',
    textbookQuote:
      'Dù không phải lúc nào cũng được lòng dân chúng trong ngắn hạn, kỷ luật ngân sách sắt đá đã cứu thế hệ con cháu khỏi gánh nặng nợ công.',
    priority: 65,
  },
  {
    id: 'velvet_reformer',
    name: 'Nhà Cải Cách Nhung Lụa',
    subtitle: 'Mở cửa thể chế trong ôn hòa',
    category: 'pragmatic',
    badgeTone: 'emerald',
    criteriaHint: 'Pháp quyền >= 68 và Lòng dân >= 60 khi kết thúc nhiệm kỳ.',
    textbookQuote:
      'Không ồn ào cách mạng, những cải cách từng bước nhưng kiên định đã đặt nền móng cho một xã hội cởi mở và văn minh hơn.',
    priority: 60,
  },
  {
    id: 'bankrupt_populist',
    name: 'Kẻ Dân Túy Phá Sản',
    subtitle: 'Mua phiếu bầu bằng tương lai thế hệ sau',
    category: 'cautionary',
    badgeTone: 'rose',
    criteriaHint: 'Để lại tỷ lệ Nợ công / GDP > 120% hoặc lạm phát phi mã.',
    textbookQuote:
      'Được tung hô như vị cứu tinh lúc tại vị nhờ những gói trợ cấp hào phóng, nhưng thực chất đã bán rẻ tương lai thế hệ sau bằng núi nợ công.',
    priority: 88,
  },
  {
    id: 'institutional_gravedigger',
    name: 'Kẻ Đào Mồ Thể Chế',
    subtitle: 'Tha hóa quyền lực tuyệt đối',
    category: 'crisis',
    badgeTone: 'rose',
    criteriaHint: 'Tham nhũng > 65% hoặc xóa bỏ giới hạn nhiệm kỳ rồi bị lật đổ.',
    textbookQuote:
      'Tên tuổi của ông/bà trở thành bài học cảnh tỉnh kinh điển trong giáo trình khoa học chính trị về sự tha hóa của quyền lực không bị kiểm soát.',
    priority: 92,
  },
  {
    id: 'shadow_of_generals',
    name: 'Cái Bóng Của Tướng Lĩnh',
    subtitle: 'Chính quyền sụp đổ dưới họng súng',
    category: 'crisis',
    badgeTone: 'rose',
    criteriaHint: 'Rời ghế do đảo chính quân sự hoặc thanh trừng nội bộ.',
    textbookQuote:
      'Sự rạn nứt giữa chính quyền dân sự và bộ máy an ninh đã chấm dứt nhiệm kỳ trong tiếng xe thiết giáp, mở ra nhiều năm dài bất ổn.',
    priority: 86,
  },
  {
    id: 'tragic_idealist',
    name: 'Nhà Lý Tưởng Bi Kịch',
    subtitle: 'Thất cử trước thực tế khắc nghiệt',
    category: 'cautionary',
    badgeTone: 'amber',
    criteriaHint: 'Thua bầu cử dù Pháp quyền >= 55 và Tham nhũng < 45.',
    textbookQuote:
      'Những dự án cải cách đúng đắn nhưng thiếu đồng thuận ngắn hạn đã khiến chính phủ thất cử trước khi hạt giống kịp nảy mầm.',
    priority: 55,
  },
  {
    id: 'keeper_of_stagnation',
    name: 'Người Giữ Cửa Trì Trệ',
    subtitle: 'Ổn định mong manh trong bẫy trung bình',
    category: 'cautionary',
    badgeTone: 'amber',
    criteriaHint: 'Kết cục 30 năm rơi vào STAGNATION mà không có đột phá thể chế hay công nghệ.',
    textbookQuote:
      'Nhiệm kỳ trôi qua tương đối yên ả, nhưng sự thiếu quyết đoán trước cải cách đã khiến đất nước lỡ nhịp trong cuộc đua công nghệ toàn cầu.',
    priority: 10,
  },
];

export const LEGACY_ARCHETYPE_MAP: Record<string, LegacyArchetype> = Object.fromEntries(
  LEGACY_ARCHETYPES.map((a) => [a.id, a]),
);
