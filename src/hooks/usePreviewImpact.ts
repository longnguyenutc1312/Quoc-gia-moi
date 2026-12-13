import { useMemo } from 'react';
import { useGameStore } from '@/store/useGameStore';
import { useUiStore } from '@/store/useUiStore';
import { MINISTRIES } from '@/data';
import { round1, round2 } from '@/engine/core/math';
import { calculateBudgetSummary, type BudgetSummary } from '@/engine/economy/budget';
import { applyEffects } from '@/engine/events/effects';
import { computeDerivedModifiers } from '@/engine/modifiers';
import { computeFiscalHealth } from '@/engine/stats/coreStats';
import { endTurn } from '@/engine/turn/endTurn';

export interface PendingChangeItem {
  label: string;
  from: string;
  to: string;
}

export interface PreviewImpactResult {
  coreDeltas: {
    population: number;
    territory: number;
    ruleOfLaw: number;
    diplomacy: number;
    fiscalHealth: number;
  };
  macroDeltas: {
    stability: number;
    approval: number;
    gdpGrowth: number;
    inflation: number;
    treasury: number;
  };
  budgetSummary: BudgetSummary | null;
  pendingChanges: PendingChangeItem[];
}

const TAX_LABELS: Record<string, string> = {
  corporate: 'Thuế DN',
  income: 'Thuế TNCN',
  vat: 'Thuế VAT',
  property: 'Thuế Tài sản',
};

export function usePreviewImpact(): PreviewImpactResult {
  const game = useGameStore((s) => s.game);
  const turnStartEconomy = useGameStore((s) => s.turnStartEconomy);
  const hoveredOptionEffects = useUiStore((s) => s.hoveredOptionEffects);

  return useMemo(() => {
    if (!game) {
      return {
        coreDeltas: { population: 0, territory: 0, ruleOfLaw: 0, diplomacy: 0, fiscalHealth: 0 },
        macroDeltas: { stability: 0, approval: 0, gdpGrowth: 0, inflation: 0, treasury: 0 },
        budgetSummary: null,
        pendingChanges: [],
      };
    }

    const derived = computeDerivedModifiers(game.setup);
    const budgetSummary = calculateBudgetSummary(game, derived);

    const baseFiscal = computeFiscalHealth(
      game.resources.treasury,
      game.macro.publicDebt,
      game.macro.gdp,
      game.economy,
    );

    const previewBase = hoveredOptionEffects
      ? applyEffects(game, hoveredOptionEffects, { source: 'preview' })
      : game;
    const simulated = endTurn(previewBase);

    const nextFiscal = computeFiscalHealth(
      simulated.resources.treasury,
      simulated.macro.publicDebt,
      simulated.macro.gdp,
      simulated.economy,
    );

    const pendingChanges: PendingChangeItem[] = [];
    if (turnStartEconomy) {
      for (const [k, label] of Object.entries(TAX_LABELS)) {
        const key = k as keyof typeof game.economy.taxes;
        const oldVal = Math.round(turnStartEconomy.taxes[key] * 100);
        const newVal = Math.round(game.economy.taxes[key] * 100);
        if (oldVal !== newVal) {
          pendingChanges.push({ label, from: `${oldVal}%`, to: `${newVal}%` });
        }
      }
      for (const m of MINISTRIES) {
        const oldVal = turnStartEconomy.budget[m.id];
        const newVal = game.economy.budget[m.id];
        if (oldVal !== newVal) {
          pendingChanges.push({ label: `NS ${m.shortName}`, from: `${oldVal}%`, to: `${newVal}%` });
        }
      }
    }

    return {
      coreDeltas: {
        population: round1(simulated.core.population - game.core.population),
        territory: round1(simulated.core.territory - game.core.territory),
        ruleOfLaw: round1(simulated.core.ruleOfLaw - game.core.ruleOfLaw),
        diplomacy: round1(simulated.core.diplomacy - game.core.diplomacy),
        fiscalHealth: round1(nextFiscal - baseFiscal),
      },
      macroDeltas: {
        stability: round1(simulated.macro.stability - game.macro.stability),
        approval: round1(simulated.macro.approval - game.macro.approval),
        gdpGrowth: round2(simulated.macro.gdpGrowth - game.macro.gdpGrowth),
        inflation: round2(simulated.macro.inflation - game.macro.inflation),
        treasury: round1(simulated.resources.treasury - game.resources.treasury),
      },
      budgetSummary,
      pendingChanges,
    };
  }, [game, turnStartEconomy, hoveredOptionEffects]);
}
