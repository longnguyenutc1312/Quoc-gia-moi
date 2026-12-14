import { describe, expect, it } from 'vitest';
import { NATION_PRESETS } from '@/data/presets';
import { createInitialState } from '@/engine/setup/createInitialState';
import { canEnterExile, enterExileMode } from './exileInit';
import { endExileTurn } from './exileTurn';
import { executeRestoration, getAvailableRestorationPaths } from './restoration';

function makeLostState() {
  const state = createInitialState({ ...NATION_PRESETS[0].setup, seed: 301 });
  state.status = 'gameOver';
  state.outcome = {
    kind: 'gameOver',
    reason: 'coup',
    turn: 10,
    summary: 'Đảo chính quân sự.',
  };
  return state;
}

describe('exile mode', () => {
  it('cho phép chuyển sang Chính phủ Lưu vong từ kết cục đảo chính/thua cử và tính đúng công thức quý', () => {
    const lost = makeLostState();
    expect(canEnterExile(lost)).toBe(true);

    const exState = enterExileMode(lost);
    expect(exState.status).toBe('exile');
    expect(exState.exile?.active).toBe(true);
    expect(exState.events.hand.length).toBeGreaterThan(0);

    exState.exile!.exileFund = 10;
    exState.exile!.legitimacy = 50;
    exState.exile!.network = 40;
    exState.exile!.enemyInstability = 60;
    exState.exile!.allocations = {
      diplomacy: 1.0,
      media: 1.0,
      sabotage: 1.0,
      rebel: 0,
    };

    const next = endExileTurn(exState);
    // income = 0.05*40 + 0.03*50 = 2.0 + 1.5 = 3.5; spend = 3.0 -> fund = 10.5
    expect(next.exile?.exileFund).toBe(10.5);
    // deltaLegit = -2.0 + 4.0*1 + 1.5*1 - 0 = +3.5 -> 53.5
    expect(next.exile?.legitimacy).toBe(53.5);
    // deltaNet = 3.0*1 + 2.0*1 - 0.05*(100-60) = 5 - 2 = +3.0 -> 43.0
    expect(next.exile?.network).toBe(43);
    // deltaInstab = 0.04*40*1 + 0.03*50 - 1.5 = 1.6 + 1.5 - 1.5 = +1.6 -> 61.6
    expect(next.exile?.enemyInstability).toBe(61.6);
  });

  it('Game Over vĩnh viễn khi Legitimacy <= 0 hoặc phá sản (Fund <= 0 & Network < 10)', () => {
    const ex1 = enterExileMode(makeLostState());
    ex1.exile!.legitimacy = 1.0;
    ex1.exile!.allocations = { diplomacy: 0, media: 0, sabotage: 0, rebel: 1.0 };
    const deadLegit = endExileTurn(ex1);
    expect(deadLegit.status).toBe('gameOver');
    expect(deadLegit.outcome?.reason).toBe('exileForgotten');

    const ex2 = enterExileMode(makeLostState());
    ex2.exile!.exileFund = 0;
    ex2.exile!.network = 5;
    ex2.exile!.legitimacy = 20;
    ex2.exile!.allocations = { diplomacy: 2, media: 2, sabotage: 0, rebel: 0 };
    const deadBankrupt = endExileTurn(ex2);
    expect(deadBankrupt.status).toBe('gameOver');
    expect(deadBankrupt.outcome?.reason).toBe('exileBankrupt');
  });

  it('kiểm tra đủ 3 con đường Phục quốc và khôi phục về chế độ điều hành quốc gia', () => {
    const ex = enterExileMode(makeLostState());
    ex.exile!.network = 76;
    ex.exile!.enemyInstability = 91;
    ex.exile!.exileFund = 6.0;
    ex.exile!.legitimacy = 82;

    const paths = getAvailableRestorationPaths(ex.exile!);
    expect(paths.every((p) => p.unlocked)).toBe(true);

    const r1 = executeRestoration(structuredClone(ex), 'velvetRevolution');
    expect(r1.ok).toBe(true);
    expect(r1.state.status).toBe('playing');
    expect(r1.state.exile).toBeNull();
    expect(r1.state.core.ruleOfLaw).toBeGreaterThanOrEqual(74);

    const r2 = executeRestoration(structuredClone(ex), 'counterCoup');
    expect(r2.ok).toBe(true);
    expect(r2.state.status).toBe('playing');

    const r3 = executeRestoration(structuredClone(ex), 'internationalMediation');
    expect(r3.ok).toBe(true);
    expect(r3.state.status).toBe('playing');
    expect(r3.state.diplomacy.recognitionLevel).toBe('deJure');
  });
});
