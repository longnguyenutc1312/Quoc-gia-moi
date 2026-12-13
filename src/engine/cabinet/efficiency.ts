import type { GameState, Minister, MinistryId } from '@/types';
import { clamp, round1, round2 } from '@/engine/core/math';

/**
 * Hệ số Hiệu suất thực thi của Bộ trưởng (Eff_M):
 * Eff_M = 0.50 + (Comp / 10.0) - (0.30 * (Corrupt_M / 100))
 * Giới hạn [0.5, 1.5]. Nếu không có Bộ trưởng (hoặc save chưa bật cabinet), trả về 1.0 trung tính.
 */
export function computeMinisterEfficiency(minister?: Minister | null): number {
  if (!minister) return 1.0;
  const eff = 0.5 + minister.competence / 10 - 0.3 * (minister.corrupt / 100);
  return round2(clamp(eff, 0.5, 1.5));
}

export function getMinistryEfficiency(state: GameState, ministry: MinistryId): number {
  const minister = state.cabinet?.ministers?.[ministry];
  return computeMinisterEfficiency(minister);
}

/**
 * Tác động cộng thêm vào Tham nhũng Quốc gia từ mức tham nhũng trung bình của 5 Bộ trưởng.
 * Spec: Trung_bình(Corrupt_M_0..1) * 0.25 -> quy đổi thang 0..100: avgCorrupt * 0.25.
 */
export function getCabinetCorruptionPressure(state: GameState): number {
  if (!state.cabinet?.ministers) return 0;
  const list = Object.values(state.cabinet.ministers);
  if (list.length === 0) return 0;
  const avgCorrupt = list.reduce((acc, m) => acc + m.corrupt, 0) / list.length;
  return round1(clamp((avgCorrupt - 25) * 0.03, -0.5, 2.0));
}
