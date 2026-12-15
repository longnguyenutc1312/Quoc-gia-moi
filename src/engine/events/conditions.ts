import type { Condition, GameState, RecognitionLevel, StatPath } from '@/types';
import { computeDerivedModifiers } from '@/engine/modifiers';
import { FOREIGN_DOCTRINE_EVENT_ALIASES } from '@/data/foreignDoctrines';

const RECOGNITION_RANK: Record<RecognitionLevel, number> = {
  unrecognized: 0,
  adHoc: 1,
  deFacto: 2,
  deJure: 3,
};

export function getStatByPath(state: GameState, path: StatPath): number {
  switch (path) {
    case 'core.population':
      return state.core.population;
    case 'core.territory':
      return state.core.territory;
    case 'core.ruleOfLaw':
      return state.core.ruleOfLaw;
    case 'core.diplomacy':
      return state.core.diplomacy;
    case 'macro.stability':
      return state.macro.stability;
    case 'macro.approval':
      return state.macro.approval;
    case 'macro.gdpGrowth':
      return state.macro.gdpGrowth;
    case 'macro.inflation':
      return state.macro.inflation;
    case 'macro.corruption':
      return state.macro.corruption;
    case 'macro.investmentSafety':
      return state.macro.investmentSafety;
    case 'macro.polarization':
      return state.macro.polarization;
    case 'macro.nationalSpirit':
      return state.macro.nationalSpirit;
    case 'resources.politicalCapital':
      return state.resources.politicalCapital;
    case 'resources.intelAccuracy':
      return state.resources.intelAccuracy;
    case 'hidden.undergroundPressure':
      return state.hidden.undergroundPressure;
    case 'hidden.scandalHeat':
      return state.hidden.scandalHeat;
    case 'territory.land':
      return state.territory.land;
    case 'territory.waters':
      return state.territory.waters;
    case 'territory.airspace':
      return state.territory.airspace;
    case 'judiciary.courtIndependence':
      return state.judiciary.courtIndependence;
    case 'bureaucracy.efficiency':
      return state.bureaucracy.efficiency;
    case 'media.trust':
      return state.media.trust;
    case 'security.military.loyalty':
      return state.security.military.loyalty;
    case 'security.military.combatPower':
      return state.security.military.combatPower;
    case 'macro.gini':
      return state.macro.gini ?? 35;
    case 'macro.unemployment':
      return state.macro.unemployment ?? 0.055;
    case 'industrial.fdiStock':
      return state.industrial?.fdiStock ?? 120;
    case 'industrial.unicorns':
      return state.industrial?.unicorns ?? 1;
    case 'industrial.coreTech':
      return state.industrial?.coreTech ?? 32;
    case 'demographics.retireAge':
      return state.demographics?.retireAge ?? 60;
    case 'demographics.tfr':
      return state.demographics?.tfr ?? 2.05;
    case 'demographics.eduQuality':
      return state.demographics?.eduQuality ?? 58;
    case 'demographics.elderlyShare': {
      const demo = state.demographics;
      if (!demo) return 13.75;
      const total = Math.max(0.1, demo.young + demo.working + demo.elderly);
      return (demo.elderly / total) * 100;
    }
    case 'resourcesClimate.resStock':
      return state.resourcesClimate?.resStock ?? 55;
    case 'resourcesClimate.greenRatio':
      return state.resourcesClimate?.greenRatio ?? 26;
    case 'resourcesClimate.climateRisk':
      return state.resourcesClimate?.climateRisk ?? 18;
    case 'resourcesClimate.energySupply':
      return state.resourcesClimate?.energySupply ?? 108;
    case 'exile.exileFund':
      return state.exile?.exileFund ?? 0;
    case 'exile.legitimacy':
      return state.exile?.legitimacy ?? 0;
    case 'exile.network':
      return state.exile?.network ?? 0;
    case 'exile.enemyInstability':
      return state.exile?.enemyInstability ?? 0;
    case 'globalOrder.globalTension':
      return state.globalOrder?.globalTension ?? 25;
  }
}

function compareOp(lhs: number, op: '<' | '<=' | '>' | '>=', rhs: number): boolean {
  switch (op) {
    case '<':
      return lhs < rhs;
    case '<=':
      return lhs <= rhs;
    case '>':
      return lhs > rhs;
    case '>=':
      return lhs >= rhs;
  }
}

export function evaluateCondition(state: GameState, cond: Condition): boolean {
  switch (cond.kind) {
    case 'stat':
      return compareOp(getStatByPath(state, cond.path), cond.op, cond.value);
    case 'setup': {
      const val = state.setup[cond.field];
      return cond.in.includes(String(val ?? ''));
    }
    case 'flag':
      return state.events.flags[cond.flag] === cond.equals;
    case 'policy': {
      const enacted = state.policies.enacted[cond.policyId];
      const isEnacted = Boolean(enacted && enacted.active);
      return isEnacted === cond.enacted;
    }
    case 'faction': {
      const faction = state.factions[cond.id];
      const val = faction[cond.field];
      return cond.op === '<' ? val < cond.value : val > cond.value;
    }
    case 'recognition':
      return (
        RECOGNITION_RANK[state.diplomacy.recognitionLevel] >= RECOGNITION_RANK[cond.atLeast]
      );
    case 'minYear':
      return state.calendar.year >= cond.value;
    case 'budget': {
      const val = state.economy.budget[cond.ministry];
      return cond.op === '<' ? val < cond.value : val > cond.value;
    }
    case 'capability': {
      const derived = computeDerivedModifiers(state.setup);
      return derived.capabilities.has(cond.cap);
    }
    case 'mediaModel':
      return cond.in.includes(state.media.model);
    case 'region':
      return Object.values(state.regions).some(
        (r) => r.hasIdentity && r.discontent > cond.anyIdentityDiscontentAbove,
      );
    case 'worldOrder':
      return Boolean(state.globalOrder?.enabled && cond.in.includes(state.globalOrder.worldOrder));
    case 'doctrine':
      return cond.in.some((id) => (FOREIGN_DOCTRINE_EVENT_ALIASES[id] ?? id) === (state.diplomacy.doctrine ?? 'bamboo'));
    case 'infra': {
      const projects = state.economy.infraProjects ?? [];
      return projects.some(
        (p) =>
          (!cond.model || p.model === cond.model) &&
          (!cond.stage || p.stage === cond.stage),
      );
    }
  }
}

export function evaluateConditions(state: GameState, conds?: Condition[]): boolean {
  if (!conds || conds.length === 0) return true;
  return conds.every((c) => evaluateCondition(state, c));
}
