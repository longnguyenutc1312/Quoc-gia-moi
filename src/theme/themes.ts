import type { GameState, NationSetup } from '@/types';
import { BALANCE } from '@/data/balance';

export type ThemeId = 'ruleOfLaw' | 'neutral' | 'martial';

const AUTHORITARIAN_REGIMES = new Set([
  'absoluteMonarchy',
  'oneParty',
  'militaryJunta',
  'theocracy',
]);

export function resolveThemeFromSetup(setup: NationSetup): ThemeId {
  if (AUTHORITARIAN_REGIMES.has(setup.regime)) {
    return 'martial';
  }
  if (setup.constitutionalReview === 'independentCourt') {
    return 'ruleOfLaw';
  }
  return 'neutral';
}

export function resolveTheme(state: GameState): ThemeId {
  if (
    state.judiciary.emergencyActive ||
    state.core.ruleOfLaw < BALANCE.THEME_MARTIAL_RULE_OF_LAW_MAX ||
    AUTHORITARIAN_REGIMES.has(state.setup.regime)
  ) {
    return 'martial';
  }
  if (state.core.ruleOfLaw >= BALANCE.THEME_RULE_OF_LAW_MIN) {
    return 'ruleOfLaw';
  }
  return 'neutral';
}

export function applyTheme(theme: ThemeId): void {
  if (typeof document === 'undefined') return;
  const root = document.documentElement;
  root.setAttribute('data-theme', theme);
  if (theme === 'martial') {
    root.classList.add('dark');
  } else {
    root.classList.remove('dark');
  }
}

export const THEME_LABELS: Record<ThemeId, string> = {
  ruleOfLaw: 'Pháp quyền',
  neutral: 'Trung tính',
  martial: 'Thiết quân luật',
};
