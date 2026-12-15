import { describe, expect, it } from 'vitest';
import { NATION_PRESETS } from '@/data';
import { createInitialState } from '@/engine/setup/createInitialState';
import { applyRegimeTransitionStep, beginRegimeTransition, tickRegimeTransition } from './regimeTransition';

describe('legislature/regimeTransition — bốn bước chuyển hóa thể chế', () => {
  it('hoàn tất đủ bốn bước xói mòn dân chủ, cập nhật setup và ghi lịch sử', () => {
    const state = createInitialState({ ...NATION_PRESETS[0].setup, seed: 231, randomizeWorld: false });
    const started = beginRegimeTransition(state, 'backsliding');
    expect(started.ok).toBe(true);
    let current = started.state;
    expect(current.regimeTransition?.step).toBe(2);
    current = applyRegimeTransitionStep(current, 2, 'personnel').state;
    expect(current.regimeTransition?.step).toBe(3);
    current = applyRegimeTransitionStep(current, 3).state;
    expect(current.regimeTransition?.step).toBe(4);
    const beforeRule = current.core.ruleOfLaw;
    const finished = applyRegimeTransitionStep(current, 4);
    expect(finished.ok).toBe(true);
    expect(finished.state.regimeTransition?.active).toBe(false);
    expect(finished.state.setup.regime).toBe('presidential');
    expect(finished.state.setup.constitutionalReview).toBe('dependentCourt');
    expect(finished.state.setup.electoralSystem).toBe('twoRound');
    expect(finished.state.core.ruleOfLaw).toBeLessThan(beforeRule);
    expect(finished.state.regimeTransition?.history).toHaveLength(1);
    expect(finished.state.dynasty?.regimeTransitions).toHaveLength(1);
  });

  it('hoàn tất chuyển giao dân chủ hóa và giảm rủi ro đảo chính qua thỏa hiệp', () => {
    const setup = { ...NATION_PRESETS[2].setup, regime: 'militaryJunta' as const, electoralSystem: 'none' as const, seed: 810, randomizeWorld: false };
    const state = createInitialState(setup);
    state.factions.military.power = 55;
    state.factions.military.approval = 60;
    const started = beginRegimeTransition(state, 'democratization');
    expect(started.ok).toBe(true);
    let current = applyRegimeTransitionStep(started.state, 2, 'compromise').state;
    const riskAfterCompromise = current.regimeTransition!.risk;
    current = applyRegimeTransitionStep(current, 3).state;
    const finished = applyRegimeTransitionStep(current, 4);
    expect(finished.ok).toBe(true);
    expect(finished.state.setup.regime).toBe('parliamentary');
    expect(finished.state.setup.constitutionalReview).toBe('independentCourt');
    expect(finished.state.setup.electoralSystem).toBe('pr');
    expect(finished.state.factions.military.power).toBeLessThan(state.factions.military.power + 4);
    expect(finished.state.regimeTransition?.history[0].outcome).toBe('completed');
    expect(riskAfterCompromise).toBeLessThan(started.state.regimeTransition!.risk);
  });

  it('không cho phép bước sai thứ tự và phản ứng trễ làm suy giảm ổn định', () => {
    const state = createInitialState({ ...NATION_PRESETS[2].setup, regime: 'militaryJunta', electoralSystem: 'none', seed: 88, randomizeWorld: false });
    const started = beginRegimeTransition(state, 'democratization');
    const wrongStep = applyRegimeTransitionStep(started.state, 3);
    expect(wrongStep.ok).toBe(false);
    let current = applyRegimeTransitionStep(started.state, 2, 'bypass').state;
    current = applyRegimeTransitionStep(current, 3).state;
    expect(current.regimeTransition?.reactionTurns).toBe(1);
    const beforeStability = current.macro.stability;
    const reacted = tickRegimeTransition(current);
    expect(reacted.macro.stability).toBeLessThan(beforeStability);
    expect(reacted.regimeTransition?.reactionTurns).toBe(0);
  });

  it('nguy cơ quân sự cao có thể đánh bại chuyển giao và gây đảo chính', () => {
    const state = createInitialState({ ...NATION_PRESETS[2].setup, regime: 'militaryJunta', electoralSystem: 'none', seed: 89, randomizeWorld: false });
    state.factions.military.power = 80;
    state.factions.military.approval = 0;
    const started = beginRegimeTransition(state, 'democratization');
    let current = applyRegimeTransitionStep(started.state, 2, 'bypass').state;
    current = applyRegimeTransitionStep(current, 3).state;
    current.regimeTransition!.risk = 100;
    const failed = applyRegimeTransitionStep(current, 4);
    expect(failed.state.setup.regime).toBe(state.setup.regime);
    expect(failed.state.regimeTransition?.history[0].outcome).toBe('failed');
    expect(failed.state.factions.military.power).toBeGreaterThan(state.factions.military.power);
  });
});
