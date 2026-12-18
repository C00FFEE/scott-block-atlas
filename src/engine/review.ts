import type { AtlasStore, Channel, WordEntry, WordRecord } from '../types/atlas';
import { WORD_BY_ID } from '../data/packs';
import { getLocalDateKey } from './storage';

const DAY_MS = 24 * 60 * 60 * 1000;

/** 间隔复习推荐等待天数：stage 0 -> 1天，stage 1 -> 3天，stage 2+ -> 7天 */
export const REVIEW_INTERVAL_DAYS = [1, 3, 7] as const;

export interface PendingBlueCard {
  word: WordEntry;
  channels: Channel[];
  reviewStage: number;
  nextReviewAt: number;
  isDue: boolean;
  lastTouchedDay: string;
}

/**
 * 提取待充能探索蓝卡列表：
 * 只要某词尚未晋升为 diamond 且在任一频道记录为 scanned（且合并后仍非 diamond），
 * 即可进入充能站队列；到期的卡片排最前，当天新扫的卡排在后面但仍允许主动练习。
 */
export function getPendingBlueCards(store: AtlasStore, now = Date.now()): PendingBlueCard[] {
  const byWord = new Map<
    string,
    {
      word: WordEntry;
      scannedChannels: Channel[];
      hasDiamond: boolean;
      maxStage: number;
      earliestNextAt: number;
      latestDay: string;
    }
  >();

  const channels: Channel[] = ['listening', 'reading', 'context'];

  for (const ch of channels) {
    const recMap = store.records[ch] ?? {};
    for (const [id, rec] of Object.entries(recMap)) {
      const word = WORD_BY_ID.get(id);
      if (!word) continue;

      let entry = byWord.get(id);
      if (!entry) {
        entry = {
          word,
          scannedChannels: [],
          hasDiamond: false,
          maxStage: 0,
          earliestNextAt: Infinity,
          latestDay: '',
        };
        byWord.set(id, entry);
      }

      if (rec.status === 'diamond') {
        entry.hasDiamond = true;
      } else if (rec.status === 'scanned') {
        entry.scannedChannels.push(ch);
      }

      const stage = rec.reviewStage ?? 0;
      if (stage > entry.maxStage) entry.maxStage = stage;

      const recDay = rec.lastReviewedDay || getLocalDateKey(rec.ts);
      if (recDay > entry.latestDay) entry.latestDay = recDay;

      // 若历史上没有 nextReviewAt（老存档迁移的扫描词），默认视作已到期可立即充能
      const nextAt = rec.nextReviewAt ?? rec.ts;
      if (nextAt < entry.earliestNextAt) entry.earliestNextAt = nextAt;
    }
  }

  const list: PendingBlueCard[] = [];
  for (const item of byWord.values()) {
    if (item.hasDiamond || item.scannedChannels.length === 0) continue;
    const nextReviewAt = Number.isFinite(item.earliestNextAt) ? item.earliestNextAt : now;
    list.push({
      word: item.word,
      channels: item.scannedChannels,
      reviewStage: item.maxStage,
      nextReviewAt,
      isDue: nextReviewAt <= now,
      lastTouchedDay: item.latestDay,
    });
  }

  // 到期且 stage 较低的蓝卡优先，同级按时间先后排序
  return list.sort((a, b) => {
    if (a.isDue !== b.isDue) return a.isDue ? -1 : 1;
    if (a.reviewStage !== b.reviewStage) return a.reviewStage - b.reviewStage;
    return a.nextReviewAt - b.nextReviewAt;
  });
}

export interface ChargeApplyResult {
  nextRecords: AtlasStore['records'];
  evolvedToDiamond: boolean;
  advancedStage: boolean;
  newStage: number;
  sameDayWarmup: boolean;
}

/**
 * 处理蓝卡能量充能站一次成功巩固（独立答对）：
 * - 跨不同日期巩固才推进 reviewStage（0->1->2），间隔 1天 -> 3天 -> 7天；
 * - 同一天内主动练也给予肯定和营地能量，但不虚增 stage；
 * - reviewStage >= 2 时卡片进化为钻石炫卡（diamond）。
 */
export function applyBlueCardChargeSuccess(
  records: AtlasStore['records'],
  wordId: string,
  now = Date.now(),
): ChargeApplyResult {
  const today = getLocalDateKey(now);
  const channels: Channel[] = ['listening', 'reading', 'context'];

  let currentMaxStage = 0;
  let lastActionDay = '';

  for (const ch of channels) {
    const rec = records[ch]?.[wordId];
    if (!rec) continue;
    if ((rec.reviewStage ?? 0) > currentMaxStage) {
      currentMaxStage = rec.reviewStage ?? 0;
    }
    const day = rec.lastReviewedDay || getLocalDateKey(rec.ts);
    if (day > lastActionDay) lastActionDay = day;
  }

  const isCrossDay = !lastActionDay || lastActionDay !== today;
  const newStage = isCrossDay ? Math.min(2, currentMaxStage + 1) : currentMaxStage;
  const evolvedToDiamond = newStage >= 2;
  const intervalDays =
    REVIEW_INTERVAL_DAYS[Math.min(newStage, REVIEW_INTERVAL_DAYS.length - 1)];
  const nextReviewAt = now + intervalDays * DAY_MS;

  const nextRecords: AtlasStore['records'] = {
    listening: { ...records.listening },
    reading: { ...records.reading },
    context: { ...(records.context ?? {}) },
  };

  for (const ch of channels) {
    const map = nextRecords[ch];
    if (!map) continue;
    const prev: WordRecord | undefined = map[wordId];
    if (!prev) continue;

    // 蓝卡或已有记录随充能进度同步更新；若跨天到达 stage 2 则晋升为 diamond
    const nextStatus = evolvedToDiamond
      ? 'diamond'
      : prev.status === 'scanned' && isCrossDay
        ? 'scanned'
        : prev.status;

    map[wordId] = {
      ...prev,
      status: nextStatus,
      attempts: prev.attempts + 1,
      ts: now,
      reviewStage: newStage,
      nextReviewAt,
      lastReviewedDay: today,
    };
  }

  return {
    nextRecords,
    evolvedToDiamond,
    advancedStage: isCrossDay && newStage > currentMaxStage,
    newStage,
    sameDayWarmup: !isCrossDay,
  };
}
