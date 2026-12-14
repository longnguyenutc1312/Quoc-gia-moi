import { z } from 'zod';
import type { GameState } from '@/types';
import { CURRENT_SAVE_VERSION, migrateSaveData } from './migrations';

export type SaveSlotId = 'autosave' | 'slot-1' | 'slot-2' | 'slot-3';
export const MANUAL_SLOTS: Array<Exclude<SaveSlotId, 'autosave'>> = ['slot-1', 'slot-2', 'slot-3'];

const SLOT_STORAGE_KEYS: Record<SaveSlotId, string> = {
  autosave: 'quoc-gia-moi:autosave',
  'slot-1': 'quoc-gia-moi:save-slot-1',
  'slot-2': 'quoc-gia-moi:save-slot-2',
  'slot-3': 'quoc-gia-moi:save-slot-3',
};

const GameStateCoreSchema = z
  .object({
    version: z.number().int().positive(),
    status: z.enum(['title', 'setup', 'playing', 'exile', 'gameOver', 'victory']),
    setup: z.object({
      name: z.string().min(1),
      capital: z.string().min(1),
      gameMode: z.enum(['standard', 'newborn']),
      regime: z.string().min(1),
      stateStructure: z.string().min(1),
      electoralSystem: z.string().min(1),
      constitutionalReview: z.string().min(1),
      legalSystem: z.string().min(1),
      victoryGoal: z.string().min(1),
      seed: z.number(),
    }),
    calendar: z.object({
      turn: z.number().int().positive(),
      year: z.number().int().positive(),
      quarter: z.union([z.literal(1), z.literal(2), z.literal(3), z.literal(4)]),
      maxTurns: z.number().int().positive(),
      endlessMode: z.boolean(),
    }),
    resources: z.object({
      politicalCapital: z.number(),
      treasury: z.number(),
      intelAccuracy: z.number(),
    }),
    core: z.object({
      population: z.number(),
      territory: z.number(),
      ruleOfLaw: z.number(),
      diplomacy: z.number(),
    }),
    macro: z.object({
      stability: z.number(),
      approval: z.number(),
      gdp: z.number(),
      gdpGrowth: z.number(),
      inflation: z.number(),
      corruption: z.number(),
      publicDebt: z.number(),
    }),
    economy: z.object({
      taxes: z.object({
        corporate: z.number(),
        income: z.number(),
        vat: z.number(),
        property: z.number(),
      }),
      currency: z.string(),
    }),
    diplomacy: z.object({
      recognitionLevel: z.enum(['unrecognized', 'adHoc', 'deFacto', 'deJure']),
    }),
  })
  .passthrough();

const SaveEnvelopeSchema = z.object({
  format: z.literal('quoc-gia-moi-save'),
  saveVersion: z.number().int().positive(),
  savedAt: z.string().min(1),
  label: z.string().optional(),
  game: GameStateCoreSchema,
});

export interface SaveSlotSummary {
  slotId: SaveSlotId;
  exists: boolean;
  label: string;
  nationName: string | null;
  year: number | null;
  quarter: number | null;
  turn: number | null;
  gameMode: 'standard' | 'newborn' | null;
  savedAt: string | null;
}

function getStorage(storage?: Storage): Storage | null {
  if (storage) return storage;
  if (typeof window !== 'undefined' && window.localStorage) {
    return window.localStorage;
  }
  return null;
}

export function exportSaveToJson(state: GameState, label?: string): string {
  const envelope = {
    format: 'quoc-gia-moi-save' as const,
    saveVersion: CURRENT_SAVE_VERSION,
    savedAt: new Date().toISOString(),
    label: label ?? `${state.setup.name} - Năm ${state.calendar.year}, Quý ${state.calendar.quarter}`,
    game: state,
  };
  return JSON.stringify(envelope, null, 2);
}

export function importSaveFromJson(rawJson: string): {
  ok: boolean;
  state?: GameState;
  error?: string;
} {
  let parsedJson: unknown;
  try {
    parsedJson = JSON.parse(rawJson);
  } catch {
    return { ok: false, error: 'File JSON không hợp lệ hoặc bị hỏng cú pháp.' };
  }

  let candidateGame: unknown = parsedJson;
  if (
    parsedJson &&
    typeof parsedJson === 'object' &&
    'format' in parsedJson &&
    (parsedJson as { format?: unknown }).format === 'quoc-gia-moi-save'
  ) {
    candidateGame = (parsedJson as { game?: unknown }).game;
  }

  const migrated = migrateSaveData(candidateGame);
  if (!migrated.ok || !migrated.state) {
    return { ok: false, error: migrated.error ?? 'Không thể chuyển đổi phiên bản save.' };
  }

  const validated = GameStateCoreSchema.safeParse(migrated.state);
  if (!validated.success) {
    return {
      ok: false,
      error: 'Cấu trúc dữ liệu lưu game không hợp lệ hoặc thiếu trường bắt buộc.',
    };
  }

  if (
    parsedJson &&
    typeof parsedJson === 'object' &&
    'format' in parsedJson &&
    (parsedJson as { format?: unknown }).format === 'quoc-gia-moi-save'
  ) {
    const envCheck = SaveEnvelopeSchema.safeParse({
      ...(parsedJson as Record<string, unknown>),
      game: validated.data,
    });
    if (!envCheck.success) {
      return { ok: false, error: 'Metadata của file lưu game không hợp lệ.' };
    }
  }

  return { ok: true, state: migrated.state };
}

export function saveToSlot(
  slotId: Exclude<SaveSlotId, 'autosave'>,
  state: GameState,
  label?: string,
  storage?: Storage,
): { ok: boolean; error?: string } {
  const store = getStorage(storage);
  if (!store) return { ok: false, error: 'Trình duyệt không hỗ trợ localStorage.' };

  try {
    const json = exportSaveToJson(state, label);
    store.setItem(SLOT_STORAGE_KEYS[slotId], json);
    return { ok: true };
  } catch {
    return { ok: false, error: 'Không thể ghi dữ liệu vào bộ nhớ trình duyệt.' };
  }
}

export function loadFromSlot(
  slotId: SaveSlotId,
  storage?: Storage,
): { ok: boolean; state?: GameState; error?: string } {
  const store = getStorage(storage);
  if (!store) return { ok: false, error: 'Trình duyệt không hỗ trợ localStorage.' };

  const raw = store.getItem(SLOT_STORAGE_KEYS[slotId]);
  if (!raw) return { ok: false, error: 'Ô lưu trữ này hiện đang trống.' };

  if (slotId === 'autosave') {
    try {
      const zustandPersist = JSON.parse(raw) as { state?: { game?: unknown } };
      const gameObj = zustandPersist?.state?.game;
      if (!gameObj) {
        return { ok: false, error: 'Không tìm thấy dữ liệu autosave hợp lệ.' };
      }
      return importSaveFromJson(JSON.stringify(gameObj));
    } catch {
      return { ok: false, error: 'Dữ liệu autosave bị hỏng.' };
    }
  }

  return importSaveFromJson(raw);
}

export function deleteSlot(slotId: Exclude<SaveSlotId, 'autosave'>, storage?: Storage): void {
  const store = getStorage(storage);
  if (!store) return;
  store.removeItem(SLOT_STORAGE_KEYS[slotId]);
}

export function listSaveSlots(storage?: Storage): SaveSlotSummary[] {
  const store = getStorage(storage);
  const slots: SaveSlotId[] = ['autosave', ...MANUAL_SLOTS];

  return slots.map((slotId, index) => {
    const defaultLabel = slotId === 'autosave' ? 'Tự động lưu (Autosave)' : `Slot ${index}`;
    if (!store) {
      return {
        slotId,
        exists: false,
        label: defaultLabel,
        nationName: null,
        year: null,
        quarter: null,
        turn: null,
        gameMode: null,
        savedAt: null,
      };
    }

    const raw = store.getItem(SLOT_STORAGE_KEYS[slotId]);
    if (!raw) {
      return {
        slotId,
        exists: false,
        label: defaultLabel,
        nationName: null,
        year: null,
        quarter: null,
        turn: null,
        gameMode: null,
        savedAt: null,
      };
    }

    let savedAt: string | null = null;
    if (slotId !== 'autosave') {
      try {
        const parsed = JSON.parse(raw) as { savedAt?: string };
        savedAt = typeof parsed.savedAt === 'string' ? parsed.savedAt : null;
      } catch {
        savedAt = null;
      }
    }

    const loaded = loadFromSlot(slotId, store);
    if (!loaded.ok || !loaded.state) {
      return {
        slotId,
        exists: false,
        label: defaultLabel,
        nationName: null,
        year: null,
        quarter: null,
        turn: null,
        gameMode: null,
        savedAt: null,
      };
    }

    const g = loaded.state;
    return {
      slotId,
      exists: true,
      label: defaultLabel,
      nationName: g.setup.name,
      year: g.calendar.year,
      quarter: g.calendar.quarter,
      turn: g.calendar.turn,
      gameMode: g.setup.gameMode,
      savedAt,
    };
  });
}
