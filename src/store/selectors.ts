import type { DerivedModifiers, GameState } from '@/types';
import { formatDossierCode } from '@/lib/format';
import { computeDerivedModifiers } from '@/engine/modifiers';
import { computeFiscalHealth } from '@/engine/stats/coreStats';
import { resolveTheme, type ThemeId } from '@/theme/themes';

export function selectDerivedModifiers(state: GameState): DerivedModifiers {
  return computeDerivedModifiers(state.setup);
}

export function selectFiscalHealth(state: GameState): number {
  return computeFiscalHealth(
    state.resources.treasury,
    state.macro.publicDebt,
    state.macro.gdp,
    state.economy,
  );
}

export function selectTheme(state: GameState): ThemeId {
  return resolveTheme(state);
}

export function selectCurrentDossierCode(state: GameState, suffix = 'BC'): string {
  return formatDossierCode(state.calendar, suffix);
}
