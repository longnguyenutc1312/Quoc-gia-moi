import { describe, expect, it } from 'vitest';
import { NATION_PRESETS } from '@/data';
import { createInitialState } from '@/engine/setup/createInitialState';
import { startBorderWar, tickWar } from '@/engine/security/war';

describe('border war & rally round the flag', () => {
  it('Chiến tranh biên giới kích hoạt Tụ tập dưới lá cờ +20% Ổn định & Approval 2 lượt đầu', () => {
    const state = createInitialState({ ...NATION_PRESETS[0].setup, seed: 21 });
    state.macro.stability = 50;
    state.macro.approval = 50;

    const warState = startBorderWar(state, 'maravia');
    expect(warState.security.war).not.toBeNull();
    expect(warState.security.war?.rallyTurnsLeft).toBe(2);
    expect(warState.macro.stability).toBe(70);
    expect(warState.macro.approval).toBe(70);

    const t1 = tickWar(warState);
    expect(t1.security.war?.rallyTurnsLeft).toBe(1);
    const t2 = tickWar(t1);
    expect(t2.security.war?.rallyTurnsLeft).toBe(0);
    // Lượt 3 bắt đầu mệt mỏi chiến tranh
    const t3 = tickWar(t2);
    expect(t3.macro.stability).toBeLessThan(t2.macro.stability);
  });
});
