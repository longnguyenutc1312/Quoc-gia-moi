import type { NationPreset } from '@/types';

export const NATION_PRESETS: NationPreset[] = [
  {
    id: 'modernRepublic',
    name: 'Cộng hòa Pháp quyền Hiện đại',
    tagline: 'Liên bang • Tổng thống • FPTP • Tòa độc lập',
    difficultyLabel: 'Cân bằng',
    description:
      'Mô hình cộng hòa liên bang thu hút FDI mạnh nhờ Tòa án Hiến pháp độc lập và Thông luật, nhưng phải đối mặt với nguy cơ bế tắc Quốc hội.',
    setup: {
      name: 'Liên bang Tân Hải',
      capital: 'Khải Minh',
      flag: {
        layout: 'canton',
        colors: ['#1e3a5f', '#f8fafc', '#c8a24b'],
        emblem: 'star',
      },
      stateStructure: 'federal',
      regime: 'presidential',
      electoralSystem: 'fptp',
      constitutionalReview: 'independentCourt',
      legalSystem: 'commonLaw',
      gameMode: 'standard',
      scenario: null,
      victoryGoal: 'greatReformer',
    },
  },
  {
    id: 'consensusKingdom',
    name: 'Vương quốc Đại nghị Đồng thuận',
    tagline: 'Phi tập trung • Quân chủ Lập hiến • PR • Tiền kiểm',
    difficultyLabel: 'Ổn định cao',
    description:
      'Quân chủ lập hiến ổn định với bầu cử Đại diện Tỷ lệ và Hội đồng Bảo hiến tiền kiểm; dễ thông qua cải cách nếu giữ được liên minh đa số.',
    setup: {
      name: 'Vương quốc Lam Châu',
      capital: 'Hoàng Thành',
      flag: {
        layout: 'horizontal',
        colors: ['#1d4ed8', '#fbbf24', '#f8fafc'],
        emblem: 'lotus',
      },
      stateStructure: 'devolved',
      regime: 'constitutionalMonarchy',
      electoralSystem: 'pr',
      constitutionalReview: 'constitutionalCouncil',
      legalSystem: 'civilLaw',
      gameMode: 'standard',
      scenario: null,
      victoryGoal: 'greatReformer',
    },
  },
  {
    id: 'martialRegime',
    name: 'Chế độ Tập quyền Thiết quân luật',
    tagline: 'Đơn nhất • Quân sự • Không bầu cử • Tư pháp lệ thuộc',
    difficultyLabel: 'Quyền lực tập trung',
    description:
      'Ban hành quyết sách tức thì không qua nghị trường, nhưng phải liên tục kiềm chế nguy cơ đảo chính quân sự, tham nhũng và áp lực cấm vận.',
    setup: {
      name: 'Cộng hòa Thiết Đỉnh',
      capital: 'Trấn Quốc',
      flag: {
        layout: 'diagonal',
        colors: ['#7f1d1d', '#18181b', '#d97706'],
        emblem: 'eagle',
      },
      stateStructure: 'unitary',
      regime: 'militaryJunta',
      electoralSystem: 'none',
      constitutionalReview: 'dependentCourt',
      legalSystem: 'civilLaw',
      gameMode: 'standard',
      scenario: null,
      victoryGoal: 'hegemon',
    },
  },
  {
    id: 'newbornVelvet',
    name: 'Quốc gia Mới nổi — Ly Hôn Nhung',
    tagline: 'Newborn State • Đại nghị • MMP • Tòa độc lập',
    difficultyLabel: 'Thử thách sinh tồn',
    description:
      'Tách ra từ Cộng hòa Liên hiệp Austrava trong hòa bình; bắt đầu ở bậc De facto để đàm phán kế thừa nợ công và vận động gia nhập Liên Hợp Quốc.',
    setup: {
      name: 'Cộng hòa Đông Ánh',
      capital: 'Tân Lập',
      flag: {
        layout: 'vertical',
        colors: ['#0f766e', '#f8fafc', '#f59e0b'],
        emblem: 'sun',
      },
      stateStructure: 'devolved',
      regime: 'parliamentary',
      electoralSystem: 'mmp',
      constitutionalReview: 'independentCourt',
      legalSystem: 'civilLaw',
      gameMode: 'newborn',
      scenario: 'velvetDivorce',
      victoryGoal: 'survival',
    },
  },
];
