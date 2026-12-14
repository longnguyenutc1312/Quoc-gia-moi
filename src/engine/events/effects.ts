import type { Effect, GameState, StatPath } from '@/types';
import { BALANCE } from '@/data/balance';
import { clamp, round1, round2 } from '@/engine/core/math';
import { ensurePhase6State } from '@/engine/economy/phase6Defaults';
import {
  createUnicornCompany,
  ensureUnicornCompanies,
  syncUnicornCount,
} from '@/engine/economy/unicorns';
import { refreshCoreStats } from '@/engine/stats/coreStats';

export interface EffectContext {
  source?: string;
  targetRegionId?: string;
  targetNationId?: string;
  scale?: number;
}

export function applyStatDelta(state: GameState, path: StatPath, delta: number): GameState {
  const next = structuredClone(state);
  switch (path) {
    case 'core.population':
      next.core.population = round1(clamp(next.core.population + delta, 0, 100));
      break;
    case 'core.territory':
      next.core.territory = round1(clamp(next.core.territory + delta, 0, 100));
      break;
    case 'core.ruleOfLaw':
      next.core.ruleOfLaw = round1(clamp(next.core.ruleOfLaw + delta, 0, 100));
      break;
    case 'core.diplomacy':
      next.core.diplomacy = round1(clamp(next.core.diplomacy + delta, 0, 100));
      break;
    case 'macro.stability':
      next.macro.stability = round1(clamp(next.macro.stability + delta, 0, 100));
      break;
    case 'macro.approval':
      next.macro.approval = round1(clamp(next.macro.approval + delta, 0, 100));
      break;
    case 'macro.gdpGrowth':
      next.macro.gdpGrowth = round2(clamp(next.macro.gdpGrowth + delta, -15, 18));
      break;
    case 'macro.inflation':
      next.macro.inflation = round2(clamp(next.macro.inflation + delta, -5, 150));
      break;
    case 'macro.corruption':
      next.macro.corruption = round1(clamp(next.macro.corruption + delta, 0, 100));
      break;
    case 'macro.investmentSafety':
      next.macro.investmentSafety = round1(clamp(next.macro.investmentSafety + delta, 0, 100));
      break;
    case 'macro.polarization':
      next.macro.polarization = round1(clamp(next.macro.polarization + delta, 0, 100));
      break;
    case 'macro.nationalSpirit':
      next.macro.nationalSpirit = round1(clamp(next.macro.nationalSpirit + delta, 0, 100));
      break;
    case 'resources.politicalCapital':
      next.resources.politicalCapital = round1(
        clamp(next.resources.politicalCapital + delta, 0, BALANCE.MAX_POLITICAL_CAPITAL),
      );
      break;
    case 'resources.intelAccuracy':
      next.resources.intelAccuracy = round1(clamp(next.resources.intelAccuracy + delta, 10, 100));
      break;
    case 'hidden.undergroundPressure':
      next.hidden.undergroundPressure = round1(
        clamp(next.hidden.undergroundPressure + delta, 0, 100),
      );
      break;
    case 'hidden.scandalHeat':
      next.hidden.scandalHeat = round1(clamp(next.hidden.scandalHeat + delta, 0, 100));
      break;
    case 'territory.land':
      next.territory.land = round1(clamp(next.territory.land + delta, 0, 100));
      break;
    case 'territory.waters':
      next.territory.waters = round1(clamp(next.territory.waters + delta, 0, 100));
      break;
    case 'territory.airspace':
      next.territory.airspace = round1(clamp(next.territory.airspace + delta, 0, 100));
      break;
    case 'judiciary.courtIndependence':
      next.judiciary.courtIndependence = round1(
        clamp(next.judiciary.courtIndependence + delta, 0, 100),
      );
      break;
    case 'bureaucracy.efficiency':
      next.bureaucracy.efficiency = round1(clamp(next.bureaucracy.efficiency + delta, 10, 100));
      break;
    case 'media.trust':
      next.media.trust = round1(clamp(next.media.trust + delta, 0, 100));
      break;
    case 'security.military.loyalty':
      next.security.military.loyalty = round1(
        clamp(next.security.military.loyalty + delta, 0, 100),
      );
      break;
    case 'security.military.combatPower':
      next.security.military.combatPower = round1(
        clamp(next.security.military.combatPower + delta, 0, 120),
      );
      break;
    case 'macro.gini': {
      const p6 = ensurePhase6State(next);
      next.macro.gini = round1(clamp((p6.macro.gini ?? 35) + delta, 20, 80));
      break;
    }
    case 'macro.unemployment': {
      const p6 = ensurePhase6State(next);
      next.macro.unemployment = round2(clamp((p6.macro.unemployment ?? 0.055) + delta, 0.02, 0.4));
      break;
    }
    case 'industrial.fdiStock': {
      const p6 = ensurePhase6State(next);
      next.industrial = {
        ...p6.industrial!,
        fdiStock: round1(Math.max(0, p6.industrial!.fdiStock + delta)),
      };
      break;
    }
    case 'industrial.unicorns': {
      const p6 = ensurePhase6State(next);
      const companies = ensureUnicornCompanies(p6.industrial!);
      const intDelta = Math.round(delta);
      if (intDelta > 0) {
        for (let i = 0; i < intDelta; i++) {
          companies.push(
            createUnicornCompany(companies.length + next.calendar.turn + i, 1.5, `_ev${next.calendar.turn}_${i}`),
          );
        }
      } else if (intDelta < 0) {
        for (let i = 0; i < Math.abs(intDelta) && companies.length > 0; i++) {
          companies.pop();
        }
      }
      next.industrial = {
        ...p6.industrial!,
        unicornCompanies: companies,
        unicorns: syncUnicornCount(companies),
      };
      break;
    }
    case 'industrial.coreTech': {
      const p6 = ensurePhase6State(next);
      const coreTech = round1(clamp(p6.industrial!.coreTech + delta, 0, 100));
      next.industrial = {
        ...p6.industrial!,
        coreTech,
        siliconShieldActive: coreTech >= 75,
      };
      break;
    }
    case 'demographics.retireAge': {
      const p6 = ensurePhase6State(next);
      next.demographics = {
        ...p6.demographics!,
        retireAge: Math.round(clamp(p6.demographics!.retireAge + delta, 60, 68)),
      };
      break;
    }
    case 'demographics.tfr': {
      const p6 = ensurePhase6State(next);
      next.demographics = {
        ...p6.demographics!,
        tfr: round2(clamp(p6.demographics!.tfr + delta, 0.8, 5.0)),
      };
      break;
    }
    case 'demographics.eduQuality': {
      const p6 = ensurePhase6State(next);
      next.demographics = {
        ...p6.demographics!,
        eduQuality: round1(clamp(p6.demographics!.eduQuality + delta, 10, 100)),
      };
      break;
    }
    case 'demographics.elderlyShare':
      // Tỷ lệ người cao tuổi được tính dẫn xuất từ 3 nhóm tuổi; không chỉnh trực tiếp
      break;
    case 'resourcesClimate.resStock': {
      const p6 = ensurePhase6State(next);
      next.resourcesClimate = {
        ...p6.resourcesClimate!,
        resStock: round1(clamp(p6.resourcesClimate!.resStock + delta, 0, 100)),
      };
      break;
    }
    case 'resourcesClimate.greenRatio': {
      const p6 = ensurePhase6State(next);
      next.resourcesClimate = {
        ...p6.resourcesClimate!,
        greenRatio: round1(clamp(p6.resourcesClimate!.greenRatio + delta, 0, 100)),
      };
      break;
    }
    case 'resourcesClimate.climateRisk': {
      const p6 = ensurePhase6State(next);
      next.resourcesClimate = {
        ...p6.resourcesClimate!,
        climateRisk: round1(clamp(p6.resourcesClimate!.climateRisk + delta, 0, 100)),
      };
      break;
    }
    case 'resourcesClimate.energySupply': {
      const p6 = ensurePhase6State(next);
      next.resourcesClimate = {
        ...p6.resourcesClimate!,
        energySupply: round1(Math.max(10, p6.resourcesClimate!.energySupply + delta)),
      };
      break;
    }
    case 'exile.exileFund': {
      if (next.exile) {
        next.exile.exileFund = round1(Math.max(0, next.exile.exileFund + delta));
      }
      break;
    }
    case 'exile.legitimacy': {
      if (next.exile) {
        next.exile.legitimacy = round1(clamp(next.exile.legitimacy + delta, 0, 100));
      }
      break;
    }
    case 'exile.network': {
      if (next.exile) {
        next.exile.network = round1(clamp(next.exile.network + delta, 0, 100));
      }
      break;
    }
    case 'exile.enemyInstability': {
      if (next.exile) {
        next.exile.enemyInstability = round1(clamp(next.exile.enemyInstability + delta, 0, 100));
      }
      break;
    }
    case 'globalOrder.globalTension': {
      if (next.globalOrder) {
        next.globalOrder.globalTension = round1(
          clamp(next.globalOrder.globalTension + delta, 0, 100),
        );
      }
      break;
    }
  }
  next.core = refreshCoreStats(next.core, next.population, next.territory);
  return next;
}

export function applyEffect(
  state: GameState,
  effect: Effect,
  ctx: EffectContext = {},
): GameState {
  const scale = ctx.scale ?? 1;
  switch (effect.kind) {
    case 'stat':
      return applyStatDelta(state, effect.path, effect.delta * scale);

    case 'cyberImpact':
      return applyStatDelta(
        state,
        effect.path,
        effect.delta * scale * (state.security.cyberDefense ? 0.75 : 1),
      );

    case 'treasury': {
      const next = structuredClone(state);
      const delta = round1(next.economy.annualRevenueBaseline * effect.pctAnnualRevenue * scale);
      next.resources.treasury = round1(next.resources.treasury + delta);
      return next;
    }

    case 'gdpGrowth': {
      const next = structuredClone(state);
      next.macro.gdpGrowth = round2(clamp(next.macro.gdpGrowth + effect.delta * scale, -15, 18));
      return next;
    }

    case 'debt': {
      const next = structuredClone(state);
      const debtDelta = round1(next.macro.gdp * effect.pctGdp * scale);
      next.macro.publicDebt = round1(Math.max(0, next.macro.publicDebt + debtDelta));
      return next;
    }

    case 'faction': {
      const next = structuredClone(state);
      const faction = next.factions[effect.id];
      if (effect.approval !== undefined) {
        faction.approval = round1(clamp(faction.approval + effect.approval * scale, 0, 100));
      }
      if (effect.power !== undefined) {
        faction.power = round1(clamp(faction.power + effect.power * scale, 0, 100));
      }
      return next;
    }

    case 'popGroup': {
      const next = structuredClone(state);
      const group = next.population[effect.id];
      if (effect.satisfaction !== undefined) {
        group.satisfaction = round1(
          clamp(group.satisfaction + effect.satisfaction * scale, 0, 100),
        );
      }
      if (effect.sizePct !== undefined) {
        group.size = Math.max(0, Math.round(group.size * (1 + (effect.sizePct * scale) / 100)));
      }
      next.core = refreshCoreStats(next.core, next.population, next.territory);
      return next;
    }

    case 'region': {
      const next = structuredClone(state);
      const targetId =
        effect.target === 'event' ? ctx.targetRegionId ?? 'capitalRegion' : effect.target;
      const region = next.regions[targetId];
      if (region) {
        if (effect.control !== undefined) {
          region.control = round1(clamp(region.control + effect.control * scale, 0, 100));
        }
        if (effect.discontent !== undefined) {
          region.discontent = round1(clamp(region.discontent + effect.discontent * scale, 0, 100));
        }
        if (effect.autonomy !== undefined) {
          region.autonomy = effect.autonomy;
        }
      }
      return next;
    }

    case 'relation': {
      const next = structuredClone(state);
      if (effect.recognition) {
        next.diplomacy.recognitionLevel = effect.recognition;
      }
      if (effect.nation === 'allDemocracies') {
        for (const nation of Object.values(next.diplomacy.nations)) {
          nation.relation = round1(clamp(nation.relation + effect.delta * scale, -100, 100));
        }
      } else {
        const targetId = effect.nation === 'event' ? ctx.targetNationId : effect.nation;
        if (targetId && next.diplomacy.nations[targetId]) {
          next.diplomacy.nations[targetId].relation = round1(
            clamp(next.diplomacy.nations[targetId].relation + effect.delta * scale, -100, 100),
          );
        }
      }
      return next;
    }

    case 'flag': {
      const next = structuredClone(state);
      next.events.flags[effect.flag] = effect.value;
      if (effect.flag === 'swf_activate_pending' && effect.value === true && next.resourcesClimate) {
        next.resourcesClimate.swfActive = true;
        next.resourcesClimate.swfBalance = next.resourcesClimate.swfBalance ?? 0;
      }
      return next;
    }

    case 'timed': {
      const next = structuredClone(state);
      next.events.timedEffects.push({
        id: `timed-${next.calendar.turn}-${next.events.timedEffects.length + 1}`,
        source: ctx.source ?? 'Quyết định',
        effects: effect.effects,
        turnsLeft: effect.turns,
      });
      return next;
    }

    case 'sanction': {
      const next = structuredClone(state);
      next.diplomacy.sanctions.push({
        id: `sanction-${next.calendar.turn}-${next.diplomacy.sanctions.length + 1}`,
        from: effect.from,
        type: effect.type,
        turnsLeft: effect.turns,
      });
      return next;
    }

    case 'startCrisis': {
      const next = structuredClone(state);
      if (!next.events.activeCrises.some((c) => c.crisisId === effect.crisisId)) {
        next.events.activeCrises.push({
          crisisId: effect.crisisId,
          startedTurn: next.calendar.turn,
          stage: 1,
          turnsActive: 0,
        });
      }
      return next;
    }

    case 'queueEvent': {
      const next = structuredClone(state);
      next.events.scheduledEvents ??= [];
      const triggerTurn = next.calendar.turn + Math.max(1, Math.round(effect.delay));
      if (!next.events.scheduledEvents.some((item) => item.eventId === effect.eventId)) {
        next.events.scheduledEvents.push({ eventId: effect.eventId, triggerTurn });
      }
      return next;
    }

    case 'gameOver': {
      const next = structuredClone(state);
      next.status = 'gameOver';
      next.outcome = {
        kind: 'gameOver',
        reason: effect.reason,
        turn: next.calendar.turn,
        summary: 'Chính phủ sụp đổ do khủng hoảng không thể kiểm soát.',
      };
      return next;
    }

    case 'setWorldOrder': {
      const next = structuredClone(state);
      if (!next.globalOrder) {
        next.globalOrder = {
          enabled: true,
          worldOrder: effect.worldOrder,
          globalTension: 35,
          nextShiftInTurns: 12,
        };
      } else {
        next.globalOrder.worldOrder = effect.worldOrder;
      }
      if (effect.tensionDelta !== undefined) {
        next.globalOrder.globalTension = round1(
          clamp(next.globalOrder.globalTension + effect.tensionDelta, 0, 100),
        );
      }
      return next;
    }

    case 'transitionRisk': {
      const next = structuredClone(state);
      if (next.regimeTransition?.active) {
        next.regimeTransition.risk = round1(clamp(next.regimeTransition.risk + effect.delta * scale, 0, 100));
      }
      return next;
    }

    case 'startRegimeTransition': {
      const next = structuredClone(state);
      if (next.regimeTransition && !next.regimeTransition.active) {
        if (next.resources.politicalCapital < 8) return next;
        next.resources.politicalCapital = round1(next.resources.politicalCapital - 8);
        next.regimeTransition.active = true;
        next.regimeTransition.direction = effect.direction;
        next.regimeTransition.step = 2;
        next.regimeTransition.stepsCompleted = [1];
        next.regimeTransition.risk = round1(clamp(next.regimeTransition.risk + (effect.direction === 'backsliding' ? 22 : 30 + next.factions.military.power * 0.2), 0, 100));
        next.regimeTransition.vetoStrategy = null;
        next.regimeTransition.reactionTurns = 0;
      }
      return next;
    }
  }
}

export function applyEffects(
  state: GameState,
  effects: Effect[],
  ctx: EffectContext = {},
): GameState {
  let current = state;
  for (const eff of effects) {
    current = applyEffect(current, eff, ctx);
  }
  return current;
}
