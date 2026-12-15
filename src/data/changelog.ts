export const CURRENT_APP_VERSION = 'v4.1';

export interface ChangelogEntry {
  version: string;
  title: string;
  tag?: string;
  highlights: string[];
}

export const CHANGELOG_ENTRIES: ChangelogEntry[] = [
  {
    version: 'v4.1',
    title: 'Trải nghiệm Khởi đầu Nhanh & Trực quan',
    tag: 'Mới nhất',
    highlights: [
      'Nút "Chơi nhanh ngay" trên màn hình chính: vào thẳng Quý 1 với kịch bản Cộng hòa Pháp quyền Hiện đại (seed ngẫu nhiên).',
      'Checklist "Việc cần làm Quý này" (3 bước) trong 2 Quý đầu giúp người mới làm quen nhanh chóng.',
      'Hộp thoại Nhật ký Cập nhật tóm tắt toàn bộ lộ trình phát triển từ v1.0 đến v4.1.',
      'Chuẩn hóa ghi chú hệ thống pháp luật Việt Nam (nền tảng Dân luật giao thoa áp dụng Án lệ từ năm 2015).',
    ],
  },
  {
    version: 'v4.0',
    title: 'Lựa chọn Đa tầng & Tranh luận Nội các',
    highlights: [
      'Bổ sung phương án bối cảnh theo thể chế khi xử lý hồ sơ sự kiện.',
      'Tranh luận Bộ trưởng trước các quyết sách lớn, phản ánh xung đột lợi ích trong Nội các.',
    ],
  },
  {
    version: 'v3.8',
    title: 'Hạ tầng BOT / BT & Dự án Công tư (PPP)',
    highlights: [
      'Khởi công, vận hành và chuyển giao các dự án hạ tầng trọng điểm theo mô hình BOT/BT.',
      'Cân đối ngân sách công, phí sử dụng hạ tầng và hiệu ứng lan tỏa tăng trưởng.',
    ],
  },
  {
    version: 'v3.6',
    title: 'Phòng Cố vấn Chiến lược',
    highlights: [
      'Tuyển chọn quân sư theo cấp bậc để soi thấu rủi ro ẩn và nhận cảnh báo sớm mỗi Quý.',
      'Tổng hợp tham mưu trực tiếp ngay trên Báo cáo Tình hình Quốc gia.',
    ],
  },
  {
    version: 'v3.4',
    title: 'Toàn cảnh Pixel Art 16-bit & Nhạc nền Thích ứng',
    highlights: [
      'Cảnh quan Pixel Art 16-bit biến đổi sống động theo chỉ số phát triển và ổn định quốc gia.',
      'Hệ thống nhạc nền thích ứng tự động chuyển sắc thái theo tình hình thực tế.',
    ],
  },
  {
    version: 'v3.2',
    title: '10 Học thuyết Đối ngoại & Công du 4 bước',
    highlights: [
      'Định hình đường lối ngoại giao ngay từ lúc lập quốc với kỹ năng học thuyết riêng biệt.',
      'Đàm phán thượng đỉnh và công du 4 chặng với các cường quốc.',
    ],
  },
  {
    version: 'v3.0',
    title: 'Thế giới Đa cực & Chính phủ Lưu vong',
    highlights: [
      'Cạnh tranh địa chính trị đa cực và các kịch bản thử thách bất đối xứng.',
      'Cơ chế thành lập Chính phủ Lưu vong và hành trình phục quốc khi mất quyền lực.',
    ],
  },
  {
    version: 'v2.5',
    title: 'Hội đồng Bộ trưởng & Di sản 30 năm',
    highlights: [
      'Bổ nhiệm, bãi nhiệm Bộ trưởng theo năng lực và lòng trung thành.',
      'Phòng Danh hiệu lưu dấu di sản qua nhiều thế hệ lãnh đạo.',
    ],
  },
  {
    version: 'v2.0',
    title: 'Kinh tế Vĩ mô & Kỳ lân Công nghệ',
    highlights: [
      'Quản trị lạm phát, đình lạm, Lá chắn Silicon và Quỹ Tài sản Quốc gia.',
      'Phát triển hệ sinh thái Kỳ lân công nghệ và cân đối cơ cấu thuế – chi tiêu.',
    ],
  },
  {
    version: 'v1.5',
    title: 'Chế độ Quốc gia Mới nổi',
    highlights: [
      'Áp dụng Công ước Montevideo, đàm phán Ly hôn Nhung và xử lý nợ công kế thừa.',
      'Vận động công nhận ngoại giao và gia nhập Liên Hợp Quốc.',
    ],
  },
  {
    version: 'v1.0',
    title: 'Lõi Hiến pháp & Tam quyền Phân lập',
    highlights: [
      '5 cấu trúc nhà nước, 9 chính thể, 6 hệ thống bầu cử và 4 mô hình bảo hiến.',
      'Bách khoa Pháp lý tích hợp tra cứu thuật ngữ luật học và khoa học chính trị.',
    ],
  },
];
