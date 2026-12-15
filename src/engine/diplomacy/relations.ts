import type { DiplomacyState, GameState, NationSetup, RecognitionLevel } from '@/types';
import { NATIONS } from '@/data/nations';
import { ORGANIZATIONS } from '@/data/organizations';
import { clamp, round1 } from '@/engine/core/math';
import { createRng } from '@/engine/core/rng';

import { NEWBORN_SCENARIO_MAP } from '@/data/scenarios';
import { getDoctrineModifiers } from './doctrines';

export function createInitialDiplomacyState(setup: NationSetup): DiplomacyState {
  const isNewborn = setup.gameMode === 'newborn';
  const scenarioCfg = isNewborn && setup.scenario ? NEWBORN_SCENARIO_MAP[setup.scenario] : null;
  const recognitionLevel: RecognitionLevel = scenarioCfg
    ? scenarioCfg.startingRecognition
    : isNewborn
      ? 'deFacto'
      : 'deJure';

  const nations: DiplomacyState['nations'] = {};
  const random = createRng((setup.seed + 999) >>> 0);
  for (const n of NATIONS) {
    let nationRecognition: RecognitionLevel = n.initialRecognition;
    let embassy = n.initialEmbassy;
    let tradeOpen = n.initialTradeOpen;

    if (isNewborn) {
      if (recognitionLevel === 'unrecognized') {
        nationRecognition = 'unrecognized';
        embassy = false;
        tradeOpen = false;
      } else if (recognitionLevel === 'adHoc') {
        nationRecognition = n.id === 'taldor' || n.id === 'maravia' ? 'adHoc' : 'unrecognized';
        embassy = false;
        tradeOpen = n.id === 'taldor';
      } else {
        // deFacto (Cuộc Ly Hôn Nhung)
        nationRecognition =
          n.id === 'valeria' || n.id === 'ostria' || n.id === 'taldor' ? 'deFacto' : 'adHoc';
        embassy = n.id === 'valeria' || n.id === 'ostria';
        tradeOpen = n.id === 'valeria' || n.id === 'taldor';
      }
    }

    const randomized = setup.randomizeWorld === true && !isNewborn;
    const relationShift = randomized ? Math.round((random() * 2 - 1) * 20) : 0;
    const tensionShift = randomized ? Math.round((random() * 2 - 1) * 15) : 0;
    nations[n.id] = {
      id: n.id,
      relation: clamp(n.initialRelation + relationShift, -100, 100),
      tension: clamp(n.initialTension + tensionShift, 0, 100),
      recognition: nationRecognition,
      tradeOpen,
      embassy,
      partnershipTier: 'normal',
      stateVisitUsed: false,
    };
  }

  const organizations: DiplomacyState['organizations'] = {};
  for (const org of ORGANIZATIONS) {
    organizations[org.id] = {
      id: org.id,
      status: isNewborn
        ? 'none'
        : org.id === 'un' || org.id === 'wto'
          ? 'member'
          : 'none',
    };
  }

  return {
    nations,
    organizations,
    sanctions: [],
    alliance: null,
    patron: null,
    hedging: false,
    recognitionLevel,
    softPowerProgram: null,
    antiCoercionInstrument: false,
    doctrine: setup.startingDoctrine ?? (setup.regime === 'militaryJunta' || setup.regime === 'absoluteMonarchy' ? 'bigStick' : setup.regime === 'oneParty' ? 'pandaWolf' : setup.constitutionalReview === 'independentCourt' ? 'normativePower' : 'bamboo'),
    doctrinePhase: 'panda',
    doctrineCooldown: 0,
    doctrineTransitionLag: 0,
    firstVisitNationId: null,
    activeTreaties: [],
    pendingSummit: null,
  };
}

export function improveNationRelation(
  state: GameState,
  nationId: string,
): { ok: boolean; error?: string; state: GameState } {
  const rel = state.diplomacy.nations[nationId];
  if (!rel) return { ok: false, error: 'Quốc gia không tồn tại.', state };

  const pcCost = 5;
  if (state.resources.politicalCapital < pcCost) {
    return { ok: false, error: `Cần ${pcCost} Vốn chính trị để cử phái đoàn ngoại giao.`, state };
  }

  const next = structuredClone(state);
  next.resources.politicalCapital = round1(next.resources.politicalCapital - pcCost);
  const target = next.diplomacy.nations[nationId];
  target.relation = round1(clamp(target.relation + 12, -100, 100));
  target.tension = round1(clamp(target.tension - 10, 0, 100));
  if (target.relation >= 20) target.embassy = true;
  if (target.relation >= 10) target.tradeOpen = true;

  next.core.diplomacy = round1(clamp(next.core.diplomacy + 2, 0, 100));
  return { ok: true, state: next };
}

export function toggleHedging(
  state: GameState,
): { ok: boolean; error?: string; state: GameState } {
  const next = structuredClone(state);
  if (!next.diplomacy.hedging && next.core.diplomacy < 50) {
    return {
      ok: false,
      error: 'Cần Vị thế Quốc tế ≥ 50% để vận hành chiến lược Đi dây (Hedging).',
      state,
    };
  }

  next.diplomacy.hedging = !next.diplomacy.hedging;
  if (next.diplomacy.hedging && next.diplomacy.alliance) {
    // Đi dây đòi hỏi không liên minh quân sự cứng với một phe
    next.diplomacy.alliance = null;
  }
  return { ok: true, state: next };
}

export function tickRelations(state: GameState): GameState {
  const next = structuredClone(state);

  for (const rel of Object.values(next.diplomacy.nations)) {
    // Căng thẳng giảm nhẹ nếu quan hệ dương, tăng nếu quan hệ âm sâu
    if (rel.relation >= 25 && rel.tension > 5) {
      rel.tension = round1(clamp(rel.tension - 2, 0, 100));
    } else if (rel.relation <= -30) {
      rel.tension = round1(clamp(rel.tension + 3, 0, 100));
    }
  }

  if (next.diplomacy.hedging) {
    // Chiến lược Đi dây giúp hưởng lợi nhẹ từ cả hai khối nếu Diplomacy cao
    if (next.core.diplomacy >= 55) {
      next.macro.gdpGrowth = round1(clamp(next.macro.gdpGrowth + 0.15, -10, 15));
    } else {
      // Nếu kỹ năng ngoại giao yếu, dễ bị cả hai siêu cường nghi ngờ
      if (next.diplomacy.nations.valeria) {
        const multiplier = getDoctrineModifiers(next).hedgingPenaltyMultiplier;
        next.diplomacy.nations.valeria.relation = round1(
          clamp(next.diplomacy.nations.valeria.relation - 2 * multiplier, -100, 100),
        );
      }
      if (next.diplomacy.nations.korsakov) {
        next.diplomacy.nations.korsakov.relation = round1(
          clamp(next.diplomacy.nations.korsakov.relation - 2 * getDoctrineModifiers(next).hedgingPenaltyMultiplier, -100, 100),
        );
      }
    }
  }

  return next;
}
