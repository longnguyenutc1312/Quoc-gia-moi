import { describe, expect, it } from 'vitest';
import { NATION_PRESETS } from '@/data';
import { buildLegacyRecord, resolveLegacyArchetype } from '@/engine/legacy/archetypes';
import {
  classifyFutureOutcome,
  computeFoundationScore,
  deriveExitType,
} from '@/engine/legacy/fastForward';
import {
  computeFinalLegacyScore,
  computeHistorianBias,
} from '@/engine/legacy/historiography';
import { createInitialState } from '@/engine/setup/createInitialState';

describe('legacy — Di sản Hậu nhiệm kỳ & Viết lại Lịch sử', () => {
  const setup = { ...NATION_PRESETS[0].setup, seed: 808 };

  it('tính đúng Foundation_Score và phân loại GOLDEN_AGE | STAGNATION | COLLAPSE', () => {
    const goldenScore = computeFoundationScore({
      gdpPppPerCapita: 45,
      ruleOfLaw: 0.9,
      debtToGdp: 0.4,
      coreTech: 85,
      eduQuality: 0.85,
      dependencyRatio: 0.4,
      corruption: 0.1,
    });
    expect(goldenScore).toBeGreaterThanOrEqual(40);
    expect(classifyFutureOutcome(goldenScore)).toBe('GOLDEN_AGE');

    const stagScore = computeFoundationScore({
      gdpPppPerCapita: 20,
      ruleOfLaw: 0.55,
      debtToGdp: 0.7,
      coreTech: 35,
      eduQuality: 0.55,
      dependencyRatio: 0.5,
      corruption: 0.3,
    });
    expect(stagScore).toBeGreaterThanOrEqual(0);
    expect(stagScore).toBeLessThan(40);
    expect(classifyFutureOutcome(stagScore)).toBe('STAGNATION');

    const collapseScore = computeFoundationScore({
      gdpPppPerCapita: 12,
      ruleOfLaw: 0.2,
      debtToGdp: 1.6,
      coreTech: 15,
      eduQuality: 0.3,
      dependencyRatio: 0.85,
      corruption: 0.85,
    });
    expect(collapseScore).toBeLessThan(0);
    expect(classifyFutureOutcome(collapseScore)).toBe('COLLAPSE');
  });

  it('tính đúng Historian_Bias theo 3 Exit_Type và Final_Legacy_Score', () => {
    expect(computeHistorianBias('TERM_END', 'GOLDEN_AGE')).toBe(1.25);
    expect(computeHistorianBias('TERM_END', 'COLLAPSE')).toBe(-0.8);
    expect(computeHistorianBias('LOST_ELECTION', 'GOLDEN_AGE')).toBe(-0.3);
    expect(computeHistorianBias('COUP_OR_REVOLT', 'GOLDEN_AGE')).toBe(-1.5);

    expect(computeFinalLegacyScore(40, 50, 8, 1.25)).toBeCloseTo(107.5, 1);
    expect(computeFinalLegacyScore(20, -10, 4, -1.5)).toBeCloseTo(-37, 1);
  });

  it('khớp đúng danh hiệu sử học và sinh LegacyRecord hoàn chỉnh', () => {
    const state = createInitialState(setup);
    state.calendar.turn = 32;
    state.core.ruleOfLaw = 92;
    state.macro.corruption = 10;
    state.industrial!.coreTech = 82;
    state.macro.gdpIndex = 135;
    state.macro.gini = 32;
    state.outcome = {
      kind: 'victory',
      reason: 'greatReformer',
      turn: 32,
      summary: 'Hoàn thành nhiệm kỳ xuất sắc.',
    };

    expect(deriveExitType(state.outcome)).toBe('TERM_END');
    const record = buildLegacyRecord(state);
    expect(record.archetypeId).toBe('rule_of_law_architect');
    expect(record.futureOutcome).toBe('GOLDEN_AGE');
    expect(record.historianBias).toBe(1.25);
    expect(record.textbookExcerpt.length).toBeGreaterThan(20);

    // Kẻ Dân Túy Phá Sản
    const populist = createInitialState(setup);
    populist.macro.publicDebt = populist.macro.gdp * 1.5;
    populist.core.ruleOfLaw = 50;
    populist.macro.corruption = 30;
    const popArch = resolveLegacyArchetype(
      populist,
      {
        gdpPppPerCapita: 18,
        ruleOfLaw: 0.5,
        debtToGdp: 1.5,
        coreTech: 25,
        eduQuality: 0.5,
        dependencyRatio: 0.5,
        corruption: 0.3,
      },
      'LOST_ELECTION',
      'COLLAPSE',
    );
    expect(popArch.id).toBe('bankrupt_populist');
  });
});
