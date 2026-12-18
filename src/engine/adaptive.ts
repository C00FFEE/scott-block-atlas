import type {
  AtlasStore,
  GameMode,
  WordEntry,
  WordLevel,
  WordRecord,
} from '../types/atlas';
import { WORD_BANK, WORD_BY_ID } from '../data/packs';
import { getPendingBlueCards } from './review';

export interface LevelStat {
  ok: number;
  miss: number;
}

export interface SessionUnlockedItem {
  word: WordEntry;
  status: 'mastered' | 'scanned' | 'diamond';
  upgraded?: boolean;
}

export interface GameSessionState {
  mode: GameMode;
  total: number;
  index: number;
  smartStartLevel: 1 | 2 | 3;
  currentLevel: WordLevel;
  maxLevelCap: WordLevel;
  streakOk: number;
  streakMiss: number;
  confidenceBoostNext: boolean;
  reviewCount: number;
  queueIds: string[];
  usedIds: string[];
  levelStats: Record<WordLevel, LevelStat>;
  currentWord: WordEntry | null;
  currentOptions: WordEntry[];
  hadWrongAttempt: boolean;
  resolved: boolean;
  sessionUnlocked: SessionUnlockedItem[];
}

export function shuffle<T>(arr: readonly T[]): T[] {
  const copy = arr.slice();
  for (let i = copy.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [copy[i], copy[j]] = [copy[j], copy[i]];
  }
  return copy;
}

function isMasteredStatus(status: WordRecord['status']): boolean {
  return status === 'mastered' || status === 'diamond';
}

function shouldUseSmartStartL3(recMap?: Record<string, WordRecord>): boolean {
  if (!recMap) return false;
  let l1Tested = 0;
  let l1Ok = 0;
  let l2Tested = 0;
  let l2Ok = 0;

  for (const [id, rec] of Object.entries(recMap)) {
    const word = WORD_BY_ID.get(id);
    if (!word) continue;
    if (word.level === 1) {
      l1Tested += 1;
      if (isMasteredStatus(rec.status)) l1Ok += 1;
    } else if (word.level === 2) {
      l2Tested += 1;
      if (isMasteredStatus(rec.status)) l2Ok += 1;
    }
  }

  return (
    l1Tested >= 5 &&
    l1Ok / l1Tested >= 0.85 &&
    l2Tested >= 5 &&
    l2Ok / l2Tested >= 0.85
  );
}

export function createInitialSession(
  mode: GameMode,
  requestedTotal: number,
  store: AtlasStore,
): GameSessionState {
  if (mode === 'charge') {
    const pending = getPendingBlueCards(store);
    const queueIds = pending.slice(0, 10).map((item) => item.word.id);
    return {
      mode,
      total: Math.max(1, queueIds.length),
      index: 0,
      smartStartLevel: 2,
      currentLevel: 2,
      maxLevelCap: 6,
      streakOk: 0,
      streakMiss: 0,
      confidenceBoostNext: false,
      reviewCount: 0,
      queueIds,
      usedIds: [],
      levelStats: {
        1: { ok: 0, miss: 0 },
        2: { ok: 0, miss: 0 },
        3: { ok: 0, miss: 0 },
        4: { ok: 0, miss: 0 },
        5: { ok: 0, miss: 0 },
        6: { ok: 0, miss: 0 },
      },
      currentWord: null,
      currentOptions: [],
      hadWrongAttempt: false,
      resolved: false,
      sessionUnlocked: [],
    };
  }

  let smartStartLevel: 1 | 2 | 3 = 1;
  if (mode === 'context') {
    const hasHighProgress =
      shouldUseSmartStartL3(store.records.reading) ||
      shouldUseSmartStartL3(store.records.listening);
    smartStartLevel = hasHighProgress ? 3 : 2;
  } else {
    smartStartLevel = shouldUseSmartStartL3(store.records[mode]) ? 3 : 1;
  }

  return {
    mode,
    total: requestedTotal,
    index: 0,
    smartStartLevel,
    currentLevel: smartStartLevel,
    maxLevelCap: 6,
    streakOk: 0,
    streakMiss: 0,
    confidenceBoostNext: false,
    reviewCount: 0,
    queueIds: [],
    usedIds: [],
    levelStats: {
      1: { ok: 0, miss: 0 },
      2: { ok: 0, miss: 0 },
      3: { ok: 0, miss: 0 },
      4: { ok: 0, miss: 0 },
      5: { ok: 0, miss: 0 },
      6: { ok: 0, miss: 0 },
    },
    currentWord: null,
    currentOptions: [],
    hadWrongAttempt: false,
    resolved: false,
    sessionUnlocked: [],
  };
}

export function pickNextWord(
  session: GameSessionState,
  store: AtlasStore,
): { word: WordEntry; consumedBoost: boolean; isReview: boolean } {
  // 充能站模式：严格按待充能蓝卡队列顺序出题
  if (session.mode === 'charge') {
    const targetId = session.queueIds[session.index];
    const word = (targetId ? WORD_BY_ID.get(targetId) : undefined) ?? WORD_BANK[0];
    return { word, consumedBoost: false, isReview: true };
  }

  const recMap =
    session.mode === 'context'
      ? (store.records.context ?? {})
      : store.records[session.mode];
  const usedSet = new Set(session.usedIds);
  let targetLvl: number = session.currentLevel;
  let preferInterest = false;
  let consumedBoost = false;

  // 语境修补模式：优先覆盖近期在其他频道扫描过的词 + L3-L6 抽象动词/形容词
  if (session.mode === 'context') {
    const recentScannedPool = WORD_BANK.filter((w) => {
      if (usedSet.has(w.id)) return false;
      if (recMap[w.id]) return false;
      const scannedInL = store.records.listening[w.id]?.status === 'scanned';
      const scannedInR = store.records.reading[w.id]?.status === 'scanned';
      return (scannedInL || scannedInR) && w.level >= 2;
    });

    if (session.index < 2) {
      targetLvl = session.smartStartLevel === 3 ? (session.index === 0 ? 2 : 3) : 2;
    } else if (session.confidenceBoostNext) {
      targetLvl = Math.max(1, session.currentLevel - 1);
      consumedBoost = true;
    } else if (recentScannedPool.length > 0 && session.index % 3 === 0) {
      // 每 3 题左右优先穿插 1 个他在听力/认读里扫描过的词，在语境里再次吃透
      return {
        word: recentScannedPool[Math.floor(Math.random() * recentScannedPool.length)],
        consumedBoost: false,
        isReview: true,
      };
    } else {
      targetLvl = Math.min(Math.max(3, targetLvl), session.maxLevelCap);
    }

    const levelOrder: number[] = [targetLvl];
    for (let d = 1; d <= 5; d++) {
      if (targetLvl + d <= session.maxLevelCap) levelOrder.push(targetLvl + d);
      if (targetLvl - d >= 1) levelOrder.push(targetLvl - d);
    }

    for (const lvl of levelOrder) {
      const candidates = WORD_BANK.filter((w) => w.level === lvl && !usedSet.has(w.id));
      if (!candidates.length) continue;

      let pool = candidates.filter((w) => !recMap[w.id]);
      if (!pool.length) pool = candidates;

      // 语境修补优先挑选抽象动词、形容词与生活核心词（action/daily）
      if (session.index >= 2) {
        const focusPool = pool.filter((w) => w.topic === 'action' || w.topic === 'daily');
        if (focusPool.length && Math.random() < 0.7) {
          pool = focusPool;
        }
      }

      return {
        word: pool[Math.floor(Math.random() * pool.length)],
        consumedBoost,
        isReview: false,
      };
    }
  }

  // 常规听音 / 铭文模式：
  // 1. 前 2 题暖场
  if (session.index < 2) {
    if (session.smartStartLevel === 3) {
      targetLvl = session.index === 0 ? 2 : 3;
    } else {
      targetLvl = 1;
    }
    preferInterest = true;
  } else if (session.confidenceBoostNext) {
    targetLvl = Math.max(1, session.currentLevel - 1);
    preferInterest = true;
    consumedBoost = true;
  } else {
    targetLvl = Math.min(targetLvl, session.maxLevelCap);
  }

  // 2. 日常温故：第 5 题起穿插少量扫描蓝卡
  const maxReviews = session.total <= 15 ? 3 : 4;
  if (
    session.index >= 4 &&
    !consumedBoost &&
    session.reviewCount < maxReviews &&
    session.index % 4 === 1
  ) {
    const reviewCandidates = WORD_BANK.filter((w) => {
      if (usedSet.has(w.id)) return false;
      const rec = recMap[w.id];
      return rec && rec.status === 'scanned' && w.level <= Math.min(5, targetLvl + 1);
    }).sort((a, b) => (recMap[a.id]?.ts ?? 0) - (recMap[b.id]?.ts ?? 0));

    if (reviewCandidates.length > 0) {
      return {
        word: reviewCandidates[0],
        consumedBoost: false,
        isReview: true,
      };
    }
  }

  // 3. 按当前梯度向外找词（优先抽尚未遇到过的新词）
  const levelOrder: number[] = [targetLvl];
  for (let d = 1; d <= 5; d++) {
    if (targetLvl - d >= 1) levelOrder.push(targetLvl - d);
    if (targetLvl + d <= session.maxLevelCap) levelOrder.push(targetLvl + d);
  }

  for (const lvl of levelOrder) {
    const candidates = WORD_BANK.filter((w) => w.level === lvl && !usedSet.has(w.id));
    if (!candidates.length) continue;

    let pool = candidates.filter((w) => !recMap[w.id]);
    if (!pool.length) pool = candidates;

    if (preferInterest) {
      const interestPool = pool.filter((w) => w.category === 'interest');
      if (interestPool.length) pool = interestPool;
    } else if (session.index >= 2) {
      const wantCore = Math.random() < 0.56;
      const typed = pool.filter((w) =>
        wantCore ? w.category === 'core' : w.category === 'interest',
      );
      if (typed.length) pool = typed;
    }

    return {
      word: pool[Math.floor(Math.random() * pool.length)],
      consumedBoost,
      isReview: false,
    };
  }

  const fallbackPool = WORD_BANK.filter((w) => !usedSet.has(w.id));
  const word = fallbackPool.length
    ? fallbackPool[Math.floor(Math.random() * fallbackPool.length)]
    : WORD_BANK[0];

  return { word, consumedBoost, isReview: false };
}

/**
 * 构建 4 选 1 干扰项：
 * 优先同级同主题 -> 同级同类别 -> 同级任意词 -> 相邻级同主题/同类别 -> 相邻级其他词，
 * 避免“难词配三个简单具象名词”导致一眼排除。
 */
export function buildOptions(target: WordEntry): WordEntry[] {
  const distractors: WordEntry[] = [];
  const usedZh = new Set<string>([target.zh]);

  const tryPickFrom = (candidates: WordEntry[]) => {
    for (const item of shuffle(candidates)) {
      if (distractors.length >= 3) break;
      if (item.id !== target.id && !usedZh.has(item.zh)) {
        usedZh.add(item.zh);
        distractors.push(item);
      }
    }
  };

  // 1. 同等级 + 同主题
  tryPickFrom(WORD_BANK.filter((w) => w.level === target.level && w.topic === target.topic));

  // 2. 同等级 + 同类别
  if (distractors.length < 3) {
    tryPickFrom(WORD_BANK.filter((w) => w.level === target.level && w.category === target.category));
  }

  // 3. 同等级其他词
  if (distractors.length < 3) {
    tryPickFrom(WORD_BANK.filter((w) => w.level === target.level));
  }

  // 4. 相邻等级（±1）同主题或同类别
  if (distractors.length < 3) {
    tryPickFrom(
      WORD_BANK.filter(
        (w) =>
          Math.abs(w.level - target.level) === 1 &&
          (w.topic === target.topic || w.category === target.category),
      ),
    );
  }

  // 5. 兜底相邻及全库
  if (distractors.length < 3) {
    const broader = shuffle(WORD_BANK).sort(
      (a, b) => Math.abs(a.level - target.level) - Math.abs(b.level - target.level),
    );
    tryPickFrom(broader);
  }

  return shuffle([target, ...distractors]);
}

export function applyResolution(
  session: GameSessionState,
  word: WordEntry,
  isMastered: boolean,
  resultStatus: 'mastered' | 'scanned' | 'diamond' = isMastered ? 'mastered' : 'scanned',
  upgraded = false,
): GameSessionState {
  const nextLevelStats: Record<WordLevel, LevelStat> = {
    1: { ...session.levelStats[1] },
    2: { ...session.levelStats[2] },
    3: { ...session.levelStats[3] },
    4: { ...session.levelStats[4] },
    5: { ...session.levelStats[5] },
    6: { ...session.levelStats[6] },
  };

  const st = nextLevelStats[word.level];
  let currentLevel: number = session.currentLevel;
  let maxLevelCap: number = session.maxLevelCap;
  let streakOk = session.streakOk;
  let streakMiss = session.streakMiss;
  let confidenceBoostNext = session.confidenceBoostNext;

  if (session.mode !== 'charge') {
    if (isMastered) {
      st.ok += 1;
      streakOk += 1;
      streakMiss = 0;
      if (session.index >= 2 && streakOk >= 2) {
        currentLevel = Math.min(maxLevelCap, currentLevel + 1);
        streakOk = 0;
      }
    } else {
      st.miss += 1;
      streakMiss += 1;
      streakOk = 0;

      if (streakMiss >= 2) {
        const drop = currentLevel >= 4 ? 2 : 1;
        currentLevel = Math.max(1, currentLevel - drop);
        confidenceBoostNext = true;
        streakMiss = 0;
      }

      const totalAtLvl = st.ok + st.miss;
      if (st.miss >= 3 && st.ok / totalAtLvl < 0.35 && word.level > 1) {
        maxLevelCap = Math.min(maxLevelCap, word.level);
        currentLevel = Math.max(1, word.level - 1);
      }
    }
  }

  return {
    ...session,
    resolved: true,
    currentLevel: currentLevel as WordLevel,
    maxLevelCap: maxLevelCap as WordLevel,
    streakOk,
    streakMiss,
    confidenceBoostNext,
    levelStats: nextLevelStats,
    sessionUnlocked: [
      ...session.sessionUnlocked,
      { word, status: resultStatus, upgraded },
    ],
  };
}
