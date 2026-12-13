import type { CoreStats, GameState, Macro } from '@/types';
import { BALANCE } from '@/data/balance';
import { clamp, round1 } from '@/engine/core/math';

export interface PerceivedState {
  core: CoreStats;
  macro: Macro;
  isNoisy: boolean;
  intelAccuracy: number;
}

function deterministicUnitNoise(seed: number, salt: number): number {
  let x = (seed ^ (salt * 0x9e3779b9)) >>> 0;
  x = Math.imul(x ^ (x >>> 16), 0x85ebca6b) >>> 0;
  x = Math.imul(x ^ (x >>> 13), 0xc2b2ae35) >>> 0;
  x = (x ^ (x >>> 16)) >>> 0;
  return (x / 4294967296) * 2 - 1; // [-1, 1)
}

/**
 * Lớp Nhận thức (Perception Layer):
 * Khi intelAccuracy < 70 (do kiểm duyệt báo chí, cảnh sát mật hoặc cù nhầy báo cáo láo),
 * số liệu hiển thị cho người chơi bị nhiễu với biên độ (100 - intelAccuracy) * 0.3
 * và UI gắn dấu `~` cảnh báo Bẫy Mù thông tin.
 */
export function perceive(state: GameState): PerceivedState {
  const accuracy = state.resources.intelAccuracy;
  const isNoisy = accuracy < BALANCE.INTEL_ACCURACY_THRESHOLD;

  if (!isNoisy) {
    return {
      core: { ...state.core },
      macro: { ...state.macro },
      isNoisy: false,
      intelAccuracy: accuracy,
    };
  }

  const amplitude = (100 - accuracy) * 0.3;
  const censorshipBias = state.media.model === 'stateCensorship' ? 0.35 * amplitude : 0;
  const seed = state.calendar.turn * 101 + (state.rngState & 0xffff);

  const distort = (val: number, salt: number, bias = 0, min = 0, max = 100) => {
    const unit = deterministicUnitNoise(seed, salt);
    return round1(clamp(val + unit * amplitude + bias, min, max));
  };

  return {
    core: {
      population: distort(state.core.population, 1, censorshipBias),
      territory: distort(state.core.territory, 2, censorshipBias * 0.4),
      ruleOfLaw: distort(state.core.ruleOfLaw, 3, censorshipBias * 0.2),
      diplomacy: distort(state.core.diplomacy, 4, 0),
    },
    macro: {
      ...state.macro,
      stability: distort(state.macro.stability, 5, censorshipBias),
      approval: distort(state.macro.approval, 6, censorshipBias),
      corruption: distort(state.macro.corruption, 7, -censorshipBias * 0.6),
      inflation: distort(state.macro.inflation, 8, -censorshipBias * 0.2, -2, 150),
    },
    isNoisy: true,
    intelAccuracy: accuracy,
  };
}
