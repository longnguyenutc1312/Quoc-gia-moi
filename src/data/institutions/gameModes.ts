import type { GameModeId, VictoryGoalId } from '@/types';

export interface GameModeOption {
  id: GameModeId;
  name: string;
  tagline: string;
  description: string;
}

export interface VictoryGoalOption {
  id: VictoryGoalId;
  name: string;
  tagline: string;
  requirementText: string;
}

export const GAME_MODES: GameModeOption[] = [
  {
    id: 'standard',
    name: 'Quốc gia Tiêu chuẩn',
    tagline: 'Quản trị quốc gia đã có chủ quyền và vị thế quốc tế đầy đủ',
    description:
      'Khởi đầu với tư cách một quốc gia thành viên Hội đồng Liên quốc gia, tập trung vào cải cách thể chế, phát triển kinh tế, cân bằng tam quyền và đối ngoại trong 32 Quý (8 năm).',
  },
  {
    id: 'newborn',
    name: 'Quốc gia Mới nổi',
    tagline: 'Sinh tồn từ vùng ly khai non trẻ đến khi được công nhận chính thức',
    description:
      'Vừa tuyên bố độc lập, phải đáp ứng 4 tiêu chí [[montevideo_1933|Công ước Montevideo 1933]], xử lý [[ke_thua_quoc_gia|Kế thừa quốc gia]] và vượt qua [[hoc_thuyet_hallstein|Học thuyết Hallstein]] để gia nhập Hội đồng Liên quốc gia.',
  },
];

export const VICTORY_GOALS: VictoryGoalOption[] = [
  {
    id: 'greatReformer',
    name: 'Nhà Cải cách Vĩ đại',
    tagline: 'Xây dựng nền kinh tế thịnh vượng, ổn định và thượng tôn pháp luật',
    requirementText: 'Hoàn thành 32 Quý với Chỉ số GDP > 80, Ổn định > 80 và Pháp quyền > 80.',
  },
  {
    id: 'hegemon',
    name: 'Bá chủ Quyền lực',
    tagline: 'Tập trung quyền lực tuyệt đối, xóa bỏ mọi đối trọng chính trị',
    requirementText:
      'Bỏ giới hạn nhiệm kỳ trong Hiến pháp, không còn đảng đối lập > 20% ghế và kiểm soát ổn định toàn bộ phe phái.',
  },
  {
    id: 'survival',
    name: 'Sinh tồn & Công nhận',
    tagline: 'Đưa quốc gia non trẻ bước vào hàng ngũ cộng đồng quốc tế',
    requirementText: 'Đạt mức công nhận De jure và gia nhập thành công Hội đồng Liên quốc gia.',
  },
];
