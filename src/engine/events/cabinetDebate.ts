import type { Effect, EventCard, GameState, Minister, MinisterIdeology } from '@/types';
import { ADVISOR_MAP } from '@/data';
import { computeMinisterEfficiency } from '@/engine/cabinet/efficiency';
import { applyEffects } from './effects';

export type CabinetDebateAction = 'implement' | 'compromise';

export interface CabinetDebateMinister {
  minister: Minister;
  position: string;
  efficiency: number;
}

export interface CabinetDebate {
  eventId: string;
  title: string;
  advisorName?: string;
  advisorTier?: 2 | 3;
  sides: [CabinetDebateMinister, CabinetDebateMinister];
  recommendation: string;
  actions: CabinetDebateAction[];
}

export interface DecisionFalloutChip {
  label: string;
  value: string;
  tone: 'positive' | 'negative' | 'neutral';
}

export interface DecisionFallout {
  eventId: string;
  title: string;
  narrative: string;
  press: string;
  chips: DecisionFalloutChip[];
}

const IDEOLOGY_VIEW: Record<MinisterIdeology, string> = {
  MARKET: 'ưu tiên kỷ luật thị trường và vốn tư nhân', WELFARE: 'đặt an sinh và phân phối xã hội lên trước',
  HAWK: 'ủng hộ trật tự và chủ quyền bằng biện pháp cứng rắn', REFORM: 'đề cao cải cách kỹ trị và pháp quyền',
  CRONY: 'bảo vệ mạng lưới lợi ích thân hữu',
};

/** Generates a two-minister ideological debate; a tier-2/3 advisor adds recommendations when present. */
export function generateCabinetDebate(state: GameState, card: EventCard): CabinetDebate | null {
  const advisorId = state.advisor?.activeAdvisorId;
  const profile = advisorId ? ADVISOR_MAP[advisorId] : undefined;
  const advisor = profile && (profile.tier === 2 || profile.tier === 3) ? profile : undefined;
  const ministers = Object.values(state.cabinet?.ministers ?? {});
  if (ministers.length < 2) return null;
  const opposingPairs: Array<[MinisterIdeology, MinisterIdeology]> = [
    ['MARKET', 'WELFARE'], ['REFORM', 'CRONY'], ['HAWK', 'REFORM'], ['HAWK', 'MARKET'], ['WELFARE', 'CRONY'],
  ];
  let pairOfMinisters: [Minister, Minister] | undefined;
  for (const [left, right] of opposingPairs) {
    const leftMinister = ministers.find((minister) => minister.ideology === left);
    const rightMinister = ministers.find((minister) => minister.ideology === right);
    if (leftMinister && rightMinister) {
      pairOfMinisters = [leftMinister, rightMinister];
      break;
    }
  }
  if (!pairOfMinisters) return null;
  const [first, second] = pairOfMinisters;
  const advisorTier: 2 | 3 | undefined = advisor?.tier === 2 || advisor?.tier === 3 ? advisor.tier : undefined;
  return {
    eventId: card.id,
    title: `Tranh luận Nội các: ${card.title}`,
    ...(advisor && advisorTier ? { advisorName: advisor.name, advisorTier } : {}),
    sides: [
      { minister: first, position: IDEOLOGY_VIEW[first.ideology], efficiency: computeMinisterEfficiency(first) },
      { minister: second, position: IDEOLOGY_VIEW[second.ideology], efficiency: computeMinisterEfficiency(second) },
    ],
    recommendation: advisor
      ? advisor.tier === 3
        ? `Cố vấn ${advisor.name} đề nghị cân nhắc phương án có thể kiểm soát thiệt hại dài hạn.`
        : `Cố vấn ${advisor.name} khuyến nghị đối chiếu năng lực thực thi trước khi quyết định.`
      : 'Hai bộ trưởng trình bày quan điểm đối lập để người đứng đầu cân nhắc tác động và năng lực thực thi.',
    actions: ['implement', 'compromise'],
  };
}

export function createDecisionFallout(
  before: GameState,
  after: GameState,
  card: EventCard,
  optionId: string,
): DecisionFallout {
  const option = card.options.find((item) => item.id === optionId);
  const deltas = [
    ['Lòng dân', after.macro.approval - before.macro.approval],
    ['Ổn định', after.macro.stability - before.macro.stability],
    ['Pháp quyền', after.core.ruleOfLaw - before.core.ruleOfLaw],
    ['Vốn CT', after.resources.politicalCapital - before.resources.politicalCapital],
    ['Tham nhũng', after.macro.corruption - before.macro.corruption],
  ] as const;
  const chips: DecisionFalloutChip[] = deltas
    .filter(([, delta]) => Math.abs(delta) >= 0.05)
    .map(([label, delta]) => ({
      label,
      value: `${delta > 0 ? '+' : ''}${Math.round(delta * 10) / 10}`,
      tone: (delta > 0 ? (label === 'Tham nhũng' ? 'negative' : 'positive') : (label === 'Tham nhũng' ? 'positive' : 'negative')) as DecisionFalloutChip['tone'],
    }));
  if (!chips.length) chips.push({ label: 'Tác động', value: 'Chưa ghi nhận biến động chỉ số trực tiếp', tone: 'neutral' });
  const label = option?.label ?? optionId;
  return {
    eventId: card.id,
    title: card.title,
    narrative: `Chính phủ đã chọn “${label}” trong vụ việc “${card.title}”.`,
    press: `Báo chí theo dõi phản ứng trước quyết định “${label}” và các hệ quả chính sách tiếp theo.`,
    chips,
  };
}

function selectedOption(card: EventCard, optionId: string) {
  return card.options.find((option) => option.id === optionId) ?? card.options[0];
}

/** Executes the selected policy line after a debate and creates the UI fallout summary. */
export function implementCabinetDebate(
  state: GameState,
  card: EventCard,
  optionId: string,
  action: CabinetDebateAction,
): { state: GameState; fallout: DecisionFallout } {
  const option = selectedOption(card, optionId);
  const compromiseEffects: Effect[] = [];
  if (action === 'compromise') {
    compromiseEffects.push({ kind: 'stat', path: 'macro.polarization', delta: -2 });
    compromiseEffects.push({ kind: 'stat', path: 'bureaucracy.efficiency', delta: -1 });
  }
  // Base option effects are applied once by resolveEventCard; only the debate modifier belongs here.
  const next = compromiseEffects.length
    ? applyEffects(state, compromiseEffects, { source: `Tranh luận Nội các — ${card.title}` })
    : state;
  const fallout: DecisionFallout = {
    eventId: card.id,
    title: card.title,
    narrative: action === 'compromise'
      ? `Chính phủ chọn thỏa hiệp trong vụ việc “${card.title}”, giảm đối đầu nội bộ nhưng làm chậm khâu thực thi.`
      : `Chính phủ triển khai phương án “${option.label}” sau tranh luận giữa các bộ trưởng.`,
    press: action === 'compromise'
      ? 'Báo chí ghi nhận tín hiệu đồng thuận, đồng thời đặt câu hỏi về tốc độ cải cách.'
      : `Truyền thông tập trung vào quyết định: “${option.label}”.`,
    chips: [
      { label: 'Phương án', value: option.label, tone: 'neutral' },
      { label: 'Đồng thuận Nội các', value: action === 'compromise' ? 'Tăng' : 'Không đổi', tone: action === 'compromise' ? 'positive' : 'neutral' },
      { label: 'Hiệu quả thi hành', value: action === 'compromise' ? '−1' : 'Theo năng lực bộ máy', tone: action === 'compromise' ? 'negative' : 'neutral' },
    ],
  };
  return { state: next, fallout };
}
