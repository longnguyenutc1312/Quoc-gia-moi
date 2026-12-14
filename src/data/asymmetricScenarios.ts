import type { AsymmetricScenarioId } from '@/types';

export interface AsymmetricScenarioMeta {
  id: AsymmetricScenarioId;
  name: string;
  englishName: string;
  tagline: string;
  difficultyLabel: string;
  targetTurns: number;
  description: string;
  startingConditions: string[];
  victoryConditionLabel: string;
}

export const ASYMMETRIC_SCENARIOS: AsymmetricScenarioMeta[] = [
  {
    id: 'debtCrisis',
    name: 'Con Bệnh Của Khu Vực',
    englishName: 'Sovereign Debt Crisis',
    tagline: 'Nợ công 165% GDP, lạm phát 45%, ngân khố trống rỗng.',
    difficultyLabel: 'Cực khó • 12 Quý',
    targetTurns: 12,
    description:
      'Bạn tiếp quản một nền kinh tế bên bờ vỡ nợ: nợ công vượt 165% GDP, lạm phát phi mã 45%, tham nhũng 75% và dự trữ ngân khố bằng 0. Nhiệm vụ là tái cơ cấu nợ, kiềm chế lạm phát và giữ ổn định xã hội qua 12 Quý mà không để vỡ nợ hay bùng nổ cách mạng.',
    startingConditions: [
      'Nợ công = 165% GDP • Ngân khố = 0 tỷ',
      'Lạm phát = 45% • Tham nhũng = 75%',
      'Xếp hạng tín nhiệm tụt xuống B',
    ],
    victoryConditionLabel:
      'Sống sót đủ 12 Quý không vỡ nợ và đưa Nợ/GDP < 120% hoặc Lạm phát < 20%.',
  },
  {
    id: 'rentierState',
    name: 'Lời Nguyền Vàng Đen',
    englishName: 'The Rentier State',
    tagline: 'Ngập tiền dầu mỏ nhưng Công nghệ lõi = 5, Pháp quyền = 25%.',
    difficultyLabel: 'Khó • 24 Quý',
    targetTurns: 24,
    description:
      'Trữ lượng tài nguyên đạt mức tối đa (100) mang lại dòng tiền dồi dào, nhưng nền kinh tế mắc Bệnh Hà Lan nặng nề: Công nghệ lõi chỉ ở mức 5, Pháp quyền 25% và phân cực xã hội sâu sắc. Hãy chuyển đổi sang kinh tế công nghệ cao trước khi mỏ cạn kiệt.',
    startingConditions: [
      'Trữ lượng tài nguyên = 100 • Ngân khố = 300 tỷ',
      'Công nghệ lõi = 5 • Pháp quyền = 25%',
      'Phân cực xã hội = 78%',
    ],
    victoryConditionLabel:
      'Đạt Công nghệ lõi > 65 trong vòng 24 Quý trước khi tài nguyên cạn về 0.',
  },
  {
    id: 'bufferState',
    name: 'Tiền Đồn Giữa Hai Làn Đạn',
    englishName: 'Buffer State',
    tagline: 'Kẹt giữa 2 siêu cường: FDI phụ thuộc Valeria, 80% năng lượng từ Korsakov.',
    difficultyLabel: 'Khó • 20 Quý',
    targetTurns: 20,
    description:
      'Quốc gia nhỏ nằm ngay vùng đệm địa chính trị trong Thế giới Chiến tranh Lạnh Mới: vốn FDI phụ thuộc siêu cường Valeria nhưng 80% nguồn cung năng lượng lại do Korsakov nắm giữ. Chỉ một bước đi sai lầm sẽ dẫn tới cấm vận hoặc chiến tranh.',
    startingConditions: [
      'Thế giới Đa cực bật sẵn (Chiến tranh Lạnh Mới)',
      'FDI phụ thuộc Valeria • 80% năng lượng từ Korsakov',
      'Căng thẳng toàn cầu = 65%',
    ],
    victoryConditionLabel:
      'Sống sót 20 Quý không thua chiến tranh, không mất chủ quyền và giữ GDP tăng trưởng dương.',
  },
  {
    id: 'sinkingArchipelago',
    name: 'Cuộc Di Tản Khí Hậu',
    englishName: 'Sinking Archipelago',
    tagline: 'Nước biển dâng đe dọa nhấn chìm đất liền (Rủi ro khí hậu 75%).',
    difficultyLabel: 'Rất khó • 24 Quý',
    targetTurns: 24,
    description:
      'Đảo quốc đang mất dần đất canh tác và lãnh thổ mỗi năm do nước biển dâng (Rủi ro khí hậu 75%). Bạn phải chạy đua tích lũy ngân sách và công nghệ để xây dựng hệ thống đê biển/đô thị nổi, hoặc vận động ngoại giao thuê đặc khu di dời dân cư.',
    startingConditions: [
      'Rủi ro khí hậu = 75% • Lãnh thổ đất liền suy giảm mỗi Quý',
      'Ngân khố khởi điểm = 120 tỷ',
      'Áp lực di cư và bất ổn vùng ven biển',
    ],
    victoryConditionLabel:
      'Trong 24 Quý: đạt Công nghệ lõi ≥ 60 & Ngân khố ≥ 250 tỷ (Đô thị nổi), HOẶC Ngoại giao ≥ 85 & Ngân khố ≥ 180 tỷ (Đặc khu di tản).',
  },
];

export const ASYMMETRIC_SCENARIO_MAP: Record<AsymmetricScenarioId, AsymmetricScenarioMeta> =
  Object.fromEntries(ASYMMETRIC_SCENARIOS.map((s) => [s.id, s])) as Record<
    AsymmetricScenarioId,
    AsymmetricScenarioMeta
  >;
