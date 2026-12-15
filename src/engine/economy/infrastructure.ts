import type {
  GameState,
  InfraProjectId,
  InfraProjectState,
  PppModelId,
} from '@/types';
import { INFRA_PROJECT_MAP, PPP_MODEL_MAP } from '@/data/infrastructure';
import { clamp, round1, round2 } from '@/engine/core/math';

export interface StartInfraResult {
  state: GameState;
  ok: boolean;
  error?: string;
}

export interface InfraTickResult {
  state: GameState;
  gdpGrowthBonus: number;
  inflationDelta: number;
}

export function getInfraBudgetCost(projectId: InfraProjectId, model: PppModelId): number {
  const project = INFRA_PROJECT_MAP[projectId];
  const modelDef = PPP_MODEL_MAP[model];
  return round1(project.baseCost * modelDef.budgetCostRatio);
}

export function getInfraBuildTurns(
  state: GameState,
  projectId: InfraProjectId,
  model: PppModelId,
): number {
  const project = INFRA_PROJECT_MAP[projectId];
  const modelDef = PPP_MODEL_MAP[model];
  let turns = Math.max(1, project.buildTurns + modelDef.buildTurnDelta);
  if (model === 'public' && (state.hidden.chillingEffectTurns ?? 0) > 0) {
    turns += 1;
  }
  return turns;
}

export function canStartInfraProject(
  state: GameState,
  projectId: InfraProjectId,
  model: PppModelId,
): { ok: boolean; reason?: string } {
  const existing = (state.economy.infraProjects ?? []).find((p) => p.id === projectId);
  if (existing) {
    return { ok: false, reason: 'Công trình này đã được khởi công hoặc hoàn thành.' };
  }
  const project = INFRA_PROJECT_MAP[projectId];
  const budgetCost = getInfraBudgetCost(projectId, model);
  if (state.resources.treasury < budgetCost) {
    return {
      ok: false,
      reason: `Ngân khố không đủ tiền mặt (cần ${budgetCost} tỷ, hiện có ${round1(state.resources.treasury)} tỷ).`,
    };
  }
  if (state.resources.politicalCapital < project.pcCost) {
    return {
      ok: false,
      reason: `Vốn chính trị không đủ (cần ${project.pcCost}, hiện có ${round1(state.resources.politicalCapital)}).`,
    };
  }
  return { ok: true };
}

export function startInfraProject(
  state: GameState,
  projectId: InfraProjectId,
  model: PppModelId,
): StartInfraResult {
  const check = canStartInfraProject(state, projectId, model);
  if (!check.ok) {
    return { state, ok: false, error: check.reason };
  }

  const next = structuredClone(state);
  const project = INFRA_PROJECT_MAP[projectId];
  const modelDef = PPP_MODEL_MAP[model];
  const budgetCost = getInfraBudgetCost(projectId, model);
  const buildTurns = getInfraBuildTurns(next, projectId, model);
  const operateTurns = model === 'bot' ? project.botOperateTurns : 0;

  next.resources.treasury = round1(Math.max(0, next.resources.treasury - budgetCost));
  next.resources.politicalCapital = round1(
    Math.max(0, next.resources.politicalCapital - project.pcCost),
  );

  const entry: InfraProjectState = {
    id: projectId,
    model,
    stage: 'building',
    startedTurn: next.calendar.turn,
    buildTurnsLeft: buildTurns,
    totalBuildTurns: buildTurns,
    operateTurnsLeft: operateTurns,
    totalOperateTurns: operateTurns,
  };

  next.economy.infraProjects = [...(next.economy.infraProjects ?? []), entry];

  if (model === 'bt') {
    if (next.demographics) {
      next.demographics.housingMultiple = round2(
        clamp((next.demographics.housingMultiple ?? 4.5) + 0.8, 1.5, 25),
      );
    }
    next.bureaucracy.stateCapture = round1(
      clamp((next.bureaucracy.stateCapture ?? 20) + 8, 0, 100),
    );
    next.factions.oligarchs.power = round1(
      clamp(next.factions.oligarchs.power + 10, 0, 100),
    );
  } else if (model === 'boo') {
    if (next.industrial) {
      next.industrial.fdiStock = round1(next.industrial.fdiStock + 6);
    }
  } else if (model === 'bot') {
    next.factions.oligarchs.power = round1(
      clamp(next.factions.oligarchs.power + 2, 0, 100),
    );
  }

  next.log = [
    {
      turn: next.calendar.turn,
      category: 'economy' as const,
      text: `Khởi công ${project.name} (${modelDef.shortName}): chi ngân sách ${budgetCost} tỷ, dự kiến hoàn thành sau ${buildTurns} Quý.`,
    },
    ...next.log,
  ].slice(0, 50);

  return { state: next, ok: true };
}

function applyProjectBuffs(
  state: GameState,
  projectId: InfraProjectId,
  multiplier: number,
): number {
  const def = INFRA_PROJECT_MAP[projectId];
  const b = def.buffs;
  const gdpBonus = round2(b.gdpGrowthPerTurn * multiplier);

  if (b.fdiPerTurn && state.industrial) {
    state.industrial.fdiStock = round1(state.industrial.fdiStock + b.fdiPerTurn * multiplier);
  }

  if (b.greenRatioPerTurn && state.resourcesClimate) {
    state.resourcesClimate.greenRatio = round1(
      clamp(state.resourcesClimate.greenRatio + b.greenRatioPerTurn * multiplier, 0, 100),
    );
  }

  if (b.energySupplyBonus && state.resourcesClimate) {
    state.resourcesClimate.energySupply = round1(
      state.resourcesClimate.energySupply + b.energySupplyBonus * multiplier,
    );
  }

  if (b.regionControlPerTurn || b.identityDiscontentRelief) {
    for (const region of Object.values(state.regions)) {
      if (b.regionControlPerTurn) {
        region.control = round1(clamp(region.control + b.regionControlPerTurn * multiplier, 0, 100));
      }
      if (b.identityDiscontentRelief && region.hasIdentity) {
        region.discontent = round1(
          clamp(region.discontent - b.identityDiscontentRelief * multiplier, 0, 100),
        );
      }
    }
  }

  if (b.housingMultipleRelief && state.demographics) {
    state.demographics.housingMultiple = round2(
      clamp(
        (state.demographics.housingMultiple ?? 4.5) - b.housingMultipleRelief * multiplier,
        1.5,
        25,
      ),
    );
  }

  if (b.middleClassApprovalPerTurn) {
    state.factions.middleClass.approval = round1(
      clamp(state.factions.middleClass.approval + b.middleClassApprovalPerTurn * multiplier, 0, 100),
    );
  }

  return gdpBonus;
}

export function tickInfrastructure(state: GameState): InfraTickResult {
  const projects = state.economy.infraProjects ?? [];
  if (projects.length === 0) {
    return { state, gdpGrowthBonus: 0, inflationDelta: 0 };
  }

  const next = structuredClone(state);
  const nextProjects = next.economy.infraProjects ?? [];
  let gdpGrowthBonus = 0;
  let inflationDelta = 0;

  for (const proj of nextProjects) {
    const def = INFRA_PROJECT_MAP[proj.id];
    const modelDef = PPP_MODEL_MAP[proj.model];

    if (proj.stage === 'building') {
      proj.buildTurnsLeft = Math.max(0, proj.buildTurnsLeft - 1);
      if (proj.buildTurnsLeft === 0) {
        if (proj.model === 'bot') {
          proj.stage = 'operating';
          next.log = [
            {
              turn: next.calendar.turn,
              category: 'economy' as const,
              text: `Khánh thành ${def.name} (BOT): Nhà đầu tư bắt đầu thu phí hoàn vốn trong ${proj.operateTurnsLeft} Quý.`,
            },
            ...next.log,
          ].slice(0, 50);
        } else if (proj.model === 'boo') {
          proj.stage = 'privateOwned';
          next.log = [
            {
              turn: next.calendar.turn,
              category: 'economy' as const,
              text: `Khánh thành ${def.name} (BOO): Doanh nghiệp tư nhân chính thức sở hữu và khai thác.`,
            },
            ...next.log,
          ].slice(0, 50);
        } else {
          proj.stage = 'transferred';
          next.log = [
            {
              turn: next.calendar.turn,
              category: 'economy' as const,
              text: `Khánh thành ${def.name} (${modelDef.shortName}): Nhà nước tiếp nhận vận hành toàn phần.`,
            },
            ...next.log,
          ].slice(0, 50);
        }
      }
      continue;
    }

    if (proj.stage === 'operating') {
      gdpGrowthBonus = round2(gdpGrowthBonus + applyProjectBuffs(next, proj.id, 1.0));
      inflationDelta = round2(inflationDelta + 0.15);
      next.factions.middleClass.approval = round1(
        clamp(next.factions.middleClass.approval - 0.5, 0, 100),
      );
      next.factions.labor.approval = round1(
        clamp(next.factions.labor.approval - 0.4, 0, 100),
      );
      next.factions.oligarchs.power = round1(
        clamp(next.factions.oligarchs.power + 0.4, 0, 100),
      );

      proj.operateTurnsLeft = Math.max(0, proj.operateTurnsLeft - 1);
      if (proj.operateTurnsLeft === 0) {
        proj.stage = 'transferred';
        next.log = [
          {
            turn: next.calendar.turn,
            category: 'economy' as const,
            text: `Đã tiếp nhận bàn giao miễn phí công trình BOT: ${def.name}. Chấm dứt thu phí hoàn vốn.`,
          },
          ...next.log,
        ].slice(0, 50);
      }
      continue;
    }

    if (proj.stage === 'transferred') {
      gdpGrowthBonus = round2(gdpGrowthBonus + applyProjectBuffs(next, proj.id, 1.0));
      continue;
    }

    if (proj.stage === 'privateOwned') {
      gdpGrowthBonus = round2(gdpGrowthBonus + applyProjectBuffs(next, proj.id, 0.75));
      next.macro.gini = round1(clamp((next.macro.gini ?? 35) + 0.15, 20, 80));
      next.factions.labor.approval = round1(
        clamp(next.factions.labor.approval - 0.35, 0, 100),
      );
    }
  }

  if (inflationDelta !== 0) {
    next.macro.inflation = round2(clamp(next.macro.inflation + inflationDelta, -5, 150));
  }

  return {
    state: next,
    gdpGrowthBonus,
    inflationDelta,
  };
}

export function isInfraCompleted(
  state: GameState,
  projectId: InfraProjectId,
): boolean {
  const proj = (state.economy.infraProjects ?? []).find((p) => p.id === projectId);
  return Boolean(proj && proj.stage !== 'building');
}
