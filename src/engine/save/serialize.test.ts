import { describe, expect, it } from 'vitest';
import { NATION_PRESETS } from '@/data/presets';
import { createInitialState } from '@/engine/setup/createInitialState';
import {
  deleteSlot,
  exportSaveToJson,
  importSaveFromJson,
  listSaveSlots,
  loadFromSlot,
  saveToSlot,
} from './serialize';

function createMemoryStorage(): Storage {
  const store = new Map<string, string>();
  return {
    get length() {
      return store.size;
    },
    clear() {
      store.clear();
    },
    getItem(key: string) {
      return store.get(key) ?? null;
    },
    key(index: number) {
      return Array.from(store.keys())[index] ?? null;
    },
    removeItem(key: string) {
      store.delete(key);
    },
    setItem(key: string, value: string) {
      store.set(key, value);
    },
  };
}

describe('save/serialize', () => {
  it('xuất và nhập JSON giữ nguyên trạng thái GameState', () => {
    const state = createInitialState({ ...NATION_PRESETS[0].setup, seed: 555 });
    const json = exportSaveToJson(state, 'Test Save');
    const imported = importSaveFromJson(json);

    expect(imported.ok).toBe(true);
    expect(imported.state?.setup.name).toBe(state.setup.name);
    expect(imported.state?.calendar.turn).toBe(state.calendar.turn);
  });

  it('từ chối an toàn file JSON sai cú pháp hoặc thiếu trường bắt buộc', () => {
    const badJson = importSaveFromJson('{ invalid json ');
    expect(badJson.ok).toBe(false);

    const badSchema = importSaveFromJson(
      JSON.stringify({ format: 'quoc-gia-moi-save', saveVersion: 2, game: { version: 2 } }),
    );
    expect(badSchema.ok).toBe(false);
  });

  it('lưu, liệt kê, tải và xóa đúng trên 3 slot thủ công', () => {
    const storage = createMemoryStorage();
    const state = createInitialState({
      ...NATION_PRESETS[0].setup,
      gameMode: 'newborn',
      scenario: 'velvetDivorce',
      victoryGoal: 'survival',
      seed: 99,
    });

    expect(saveToSlot('slot-1', state, 'Slot 1', storage).ok).toBe(true);
    const list = listSaveSlots(storage);
    const slot1 = list.find((s) => s.slotId === 'slot-1');
    expect(slot1?.exists).toBe(true);
    expect(slot1?.gameMode).toBe('newborn');

    const loaded = loadFromSlot('slot-1', storage);
    expect(loaded.ok).toBe(true);
    expect(loaded.state?.newborn?.scenario).toBe('velvetDivorce');

    deleteSlot('slot-1', storage);
    expect(loadFromSlot('slot-1', storage).ok).toBe(false);
  });
});
