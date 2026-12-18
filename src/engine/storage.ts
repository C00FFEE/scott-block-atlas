import type {
  AtlasStore,
  CardMasteryStatus,
  Channel,
  DailyEnergyState,
  UnlockedCard,
  WordRecord,
} from '../types/atlas';
import { WORD_BY_ID } from '../data/packs';

export const STORAGE_KEY = 'scott_block_atlas_v1';

export function getLocalDateKey(ts = Date.now()): string {
  const d = new Date(ts);
  const y = d.getFullYear();
  const m = String(d.getMonth() + 1).padStart(2, '0');
  const day = String(d.getDate()).padStart(2, '0');
  return `${y}-${m}-${day}`;
}

export function createDefaultStore(): AtlasStore {
  return {
    muted: false,
    sessionLen: 15,
    records: {
      listening: {},
      reading: {},
      context: {},
    },
    sessionsCompleted: 0,
    campEnergy: 0,
    exploredDates: [],
    dailyEnergy: {
      date: getLocalDateKey(),
      energy: 0,
      litNotified: false,
    },
  };
}

function normalizeStatus(raw: unknown): CardMasteryStatus {
  if (raw === 'diamond') return 'diamond';
  if (raw === 'mastered') return 'mastered';
  return 'scanned';
}

function normalizeRecordMap(raw: unknown): Record<string, WordRecord> {
  if (!raw || typeof raw !== 'object') return {};
  const result: Record<string, WordRecord> = {};
  for (const [id, val] of Object.entries(raw as Record<string, unknown>)) {
    if (!val || typeof val !== 'object') continue;
    const item = val as Record<string, unknown>;
    const status = normalizeStatus(item.status);
    const rec: WordRecord = {
      status,
      firstMastered: Boolean(item.firstMastered),
      attempts: typeof item.attempts === 'number' && item.attempts > 0 ? item.attempts : 1,
      ts: typeof item.ts === 'number' ? item.ts : Date.now(),
    };
    if (typeof item.reviewStage === 'number' && item.reviewStage >= 0) {
      rec.reviewStage = item.reviewStage;
    }
    if (typeof item.nextReviewAt === 'number' && item.nextReviewAt > 0) {
      rec.nextReviewAt = item.nextReviewAt;
    }
    if (typeof item.lastReviewedDay === 'string' && item.lastReviewedDay) {
      rec.lastReviewedDay = item.lastReviewedDay;
    }
    result[id] = rec;
  }
  return result;
}

function countUniqueUnlocked(records: AtlasStore['records']): number {
  const ids = new Set<string>();
  for (const map of [records.listening, records.reading, records.context ?? {}]) {
    for (const id of Object.keys(map)) {
      if (WORD_BY_ID.has(id)) ids.add(id);
    }
  }
  return ids.size;
}

function normalizeDailyEnergy(raw: unknown): DailyEnergyState {
  const today = getLocalDateKey();
  if (!raw || typeof raw !== 'object') {
    return { date: today, energy: 0, litNotified: false };
  }
  const item = raw as Record<string, unknown>;
  if (item.date !== today) {
    return { date: today, energy: 0, litNotified: false };
  }
  return {
    date: today,
    energy: typeof item.energy === 'number' && item.energy >= 0 ? item.energy : 0,
    litNotified: Boolean(item.litNotified),
  };
}

export function normalizeStore(raw: unknown): AtlasStore {
  const fallback = createDefaultStore();
  if (!raw || typeof raw !== 'object') return fallback;
  const parsed = raw as Record<string, unknown>;
  const sessionLen =
    parsed.sessionLen === 15 || parsed.sessionLen === 25 || parsed.sessionLen === 30
      ? parsed.sessionLen
      : 15;
  const recordsObj =
    parsed.records && typeof parsed.records === 'object'
      ? (parsed.records as Record<string, unknown>)
      : {};

  const records: AtlasStore['records'] = {
    listening: normalizeRecordMap(recordsObj.listening),
    reading: normalizeRecordMap(recordsObj.reading),
    context: normalizeRecordMap(recordsObj.context),
  };

  const sessionsCompleted =
    typeof parsed.sessionsCompleted === 'number' && parsed.sessionsCompleted >= 0
      ? parsed.sessionsCompleted
      : 0;

  // V2 老存档首次迁入 V3 时，自动按已有解锁卡数与完成局数折算初始营地建设能量
  const migratedEnergy =
    typeof parsed.campEnergy === 'number' && parsed.campEnergy >= 0
      ? parsed.campEnergy
      : countUniqueUnlocked(records) * 10 + sessionsCompleted * 15;

  const exploredDates = Array.isArray(parsed.exploredDates)
    ? Array.from(
        new Set(parsed.exploredDates.filter((d): d is string => typeof d === 'string' && d.length > 0)),
      )
    : [];

  return {
    muted: Boolean(parsed.muted),
    sessionLen,
    records,
    sessionsCompleted,
    campEnergy: migratedEnergy,
    exploredDates,
    dailyEnergy: normalizeDailyEnergy(parsed.dailyEnergy),
  };
}

export function loadStore(): AtlasStore {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return createDefaultStore();
    return normalizeStore(JSON.parse(raw));
  } catch {
    return createDefaultStore();
  }
}

export function saveStore(store: AtlasStore): void {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(store));
  } catch {
    // 忽略隐私模式或配额异常
  }
}

export function exportStoreJson(store: AtlasStore): string {
  return JSON.stringify(
    {
      app: "Scott's Block Atlas",
      schemaVersion: 3,
      exportedAt: new Date().toISOString(),
      data: store,
    },
    null,
    2,
  );
}

export function parseImportedStore(jsonText: string): AtlasStore {
  const parsed = JSON.parse(jsonText) as Record<string, unknown>;
  const payload =
    parsed && typeof parsed === 'object' && 'data' in parsed && parsed.data
      ? parsed.data
      : parsed;

  if (
    !payload ||
    typeof payload !== 'object' ||
    !('records' in (payload as Record<string, unknown>))
  ) {
    throw new Error('无效的备份文件格式：缺少 records 字段');
  }
  return normalizeStore(payload);
}

const STATUS_RANK: Record<CardMasteryStatus, number> = {
  scanned: 1,
  mastered: 2,
  diamond: 3,
};

/** 合并全部频道已解锁炫卡（优先级：diamond > mastered > scanned） */
export function getAllUnlockedCards(store: AtlasStore): UnlockedCard[] {
  const merged = new Map<string, UnlockedCard>();
  const channels: Channel[] = ['listening', 'reading', 'context'];

  for (const ch of channels) {
    const rec = store.records[ch] ?? {};
    for (const [id, entry] of Object.entries(rec)) {
      const word = WORD_BY_ID.get(id);
      if (!word) continue;
      const existing = merged.get(id);
      const entryStage = entry.reviewStage ?? (entry.status === 'diamond' ? 2 : 0);

      if (!existing || STATUS_RANK[entry.status] > STATUS_RANK[existing.status]) {
        merged.set(id, {
          word,
          status: entry.status,
          ts: Math.max(existing?.ts ?? 0, entry.ts),
          reviewStage: Math.max(existing?.reviewStage ?? 0, entryStage),
        });
      } else {
        merged.set(id, {
          ...existing,
          ts: Math.max(existing.ts, entry.ts),
          reviewStage: Math.max(existing.reviewStage, entryStage),
        });
      }
    }
  }

  return Array.from(merged.values()).sort((a, b) => b.ts - a.ts);
}
