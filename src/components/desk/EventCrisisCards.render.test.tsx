import { renderToStaticMarkup } from 'react-dom/server';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { NATION_PRESETS } from '@/data';
import { createInitialState } from '@/engine/setup/createInitialState';
import { EventCard } from './EventCard';
import { CrisisCard } from './CrisisCard';

const mocks = vi.hoisted(() => ({
  game: null as ReturnType<typeof createMockGame> | null,
  fallout: null as null,
}));

function createMockGame(id: string) {
  const preset = NATION_PRESETS[0];
  const state = createInitialState({ ...preset.setup, seed: 773 });
  state.events.hand = [{ eventId: id, drawnTurn: 1 }];
  return state;
}

vi.mock('@/store/useGameStore', () => ({
  useGameStore: (selector: (state: Record<string, unknown>) => unknown) => selector({
    game: mocks.game,
    resolveEvent: () => ({ ok: true }),
    resolveContextualEvent: () => ({ ok: true }),
    resolveCabinetDebate: () => ({ ok: true }),
  }),
}));
vi.mock('@/store/useUiStore', () => ({
  useUiStore: (selector: (state: Record<string, unknown>) => unknown) => selector({
    soundEnabled: false, sfxVolume: 0, triggerStamp: () => {}, setHoveredOptionEffects: () => {},
    lastDecisionFallout: mocks.fallout, setLastDecisionFallout: () => {},
  }),
}));

const eventId = 'dil_secession_remedial';
const crisisId = 'crisis_pandemic';

function prepareGame(id: string) {
  mocks.game = createMockGame(id);
  mocks.fallout = null;
}

afterEach(() => {
  mocks.game = null;
  mocks.fallout = null;
});

describe('EventCard/CrisisCard server rendering', () => {
  it('render EventCard qua renderToStaticMarkup với tranh luận và lựa chọn', () => {
    prepareGame(eventId);
    const html = renderToStaticMarkup(<EventCard />);
    expect(html).toContain('Tranh luận Nội các');
    expect(html).toContain('Đóng dấu phê duyệt');
    expect(html).toContain('Thỏa hiệp tại Nội các');
  });

  it('render CrisisCard qua renderToStaticMarkup với cảnh báo và lựa chọn khẩn cấp', () => {
    prepareGame(crisisId);
    const html = renderToStaticMarkup(<CrisisCard />);
    expect(html).toContain('Khủng hoảng cấp quốc gia đang diễn ra');
    expect(html).toContain('Thi hành lệnh khẩn cấp');
  });
});
