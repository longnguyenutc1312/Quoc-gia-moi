import type { TurnPhase } from '@/types';

const PHASE_ORDER: TurnPhase[] = ['briefing', 'cabinet', 'legislature', 'world', 'resolution'];

export const PHASE_LABELS: Record<TurnPhase, string> = {
  briefing: 'Báo cáo Đầu Quý',
  cabinet: 'Nội các & Ngân sách',
  legislature: 'Nghị trường & Tư pháp',
  world: 'Đối ngoại & Khủng hoảng',
  resolution: 'Tổng kết Quý',
};

export function getNextPhase(current: TurnPhase): TurnPhase | null {
  const idx = PHASE_ORDER.indexOf(current);
  if (idx === -1 || idx >= PHASE_ORDER.length - 1) return null;
  return PHASE_ORDER[idx + 1];
}
