import type {
  AssessmentChannel,
  AtlasStore,
  CardMasteryStatus,
  ChannelStats,
  TierStat,
  TopicStat,
  WordEntry,
  WordLevel,
} from '../types/atlas';
import { TIER_META, TOPIC_META, WORD_BY_ID } from '../data/packs';

const LEVELS: WordLevel[] = [1, 2, 3, 4, 5, 6];

function isMasteredLike(status: CardMasteryStatus): boolean {
  return status === 'mastered' || status === 'diamond';
}

export function computeChannelStats(store: AtlasStore, channel: AssessmentChannel): ChannelStats {
  const recMap = store.records[channel];
  const entries = Object.entries(recMap)
    .map(([id, rec]) => {
      const word = WORD_BY_ID.get(id);
      return word ? { word, rec } : null;
    })
    .filter((item): item is { word: WordEntry; rec: AtlasStore['records'][AssessmentChannel][string] } =>
      Boolean(item),
    );

  const totalTested = entries.length;
  const tiers = {} as Record<WordLevel, TierStat>;

  for (const lvl of LEVELS) {
    const items = entries.filter((e) => e.word.level === lvl);
    const ok = items.filter((e) => isMasteredLike(e.rec.status)).length;
    tiers[lvl] = {
      tested: items.length,
      ok,
      rate: items.length ? ok / items.length : null,
    };
  }

  // 保守插值：已测更高梯度且掌握率 >= 50%，其下方未测基础梯度按 0.88 保守计入；其余未测计 0
  let highestStrongTier = 0;
  for (const lvl of LEVELS) {
    const t = tiers[lvl];
    if (t.tested > 0 && t.rate !== null && t.rate >= 0.5) {
      highestStrongTier = lvl;
    }
  }

  let estTotal = 0;
  for (const lvl of LEVELS) {
    let rate = tiers[lvl].rate;
    if (rate === null) {
      rate = lvl < highestStrongTier ? 0.88 : 0;
    }
    estTotal += TIER_META[lvl].width * rate;
  }

  // 置信区间随累计不重复采样数 N 自动收窄
  let marginPct = 0.25;
  let confLabel = '初探样本（建议再玩 1–2 局提升精度）';
  if (totalTested >= 70) {
    marginPct = 0.11;
    confLabel = '高置信度（样本充足 ±11%）';
  } else if (totalTested >= 35) {
    marginPct = 0.16;
    confLabel = '较稳估算（再玩 1 局更精准 ±16%）';
  }

  const low = Math.max(0, Math.round((estTotal * (1 - marginPct)) / 50) * 50);
  const high = Math.max(low + 100, Math.round((estTotal * (1 + marginPct)) / 50) * 50);

  const coreItems = entries.filter((e) => e.word.category === 'core');
  const interestItems = entries.filter((e) => e.word.category === 'interest');
  const coreOk = coreItems.filter((e) => isMasteredLike(e.rec.status)).length;
  const interestOk = interestItems.filter((e) => isMasteredLike(e.rec.status)).length;

  const topics: Record<string, TopicStat> = {};
  for (const topicKey of Object.keys(TOPIC_META)) {
    const items = entries.filter((e) => e.word.topic === topicKey);
    const ok = items.filter((e) => isMasteredLike(e.rec.status)).length;
    topics[topicKey] = {
      tested: items.length,
      ok,
      rate: items.length ? ok / items.length : 0,
    };
  }

  return {
    totalTested,
    estTotal: Math.round(estTotal),
    low,
    high,
    confLabel,
    tiers,
    core: {
      tested: coreItems.length,
      ok: coreOk,
      rate: coreItems.length ? coreOk / coreItems.length : 0,
    },
    interest: {
      tested: interestItems.length,
      ok: interestOk,
      rate: interestItems.length ? interestOk / interestItems.length : 0,
    },
    topics,
    masteredWords: entries
      .filter((e) => isMasteredLike(e.rec.status))
      .map((e) => e.word)
      .sort((a, b) => a.level - b.level),
    missedWords: entries
      .filter((e) => !isMasteredLike(e.rec.status))
      .map((e) => e.word)
      .sort((a, b) => a.level - b.level),
  };
}

export function buildMarkdownReport(store: AtlasStore): string {
  const ls = computeChannelStats(store, 'listening');
  const rs = computeChannelStats(store, 'reading');
  const today = new Date().toISOString().slice(0, 10);

  const fmtTier = (stats: ChannelStats) =>
    LEVELS.map((l) => {
      const t = stats.tiers[l];
      const pct = t.rate !== null ? Math.round(t.rate * 100) : 0;
      return `- ${TIER_META[l].name}（${TIER_META[l].range}）：${
        t.tested ? `${t.ok}/${t.tested} (${pct}%)` : '未触及'
      }`;
    }).join('\n');

  const pctText = (stat: TopicStat) =>
    stat.tested ? `${Math.round(stat.rate * 100)}%` : '0%';

  return `# Scott's Block Atlas · 派派英语词汇探索报告（${today}）

## 总体词汇量估算
- **听力词汇量（听音召唤）**：${
    ls.totalTested >= 5 ? `${ls.low}–${ls.high} 词` : '样本不足（需至少 5 词）'
  }（累计独立采样 ${ls.totalTested} 词 · ${ls.confLabel}）
- **认读词汇量（铭文解码）**：${
    rs.totalTested >= 5 ? `${rs.low}–${rs.high} 词` : '样本不足（需至少 5 词）'
  }（累计独立采样 ${rs.totalTested} 词 · ${rs.confLabel}）

## 通用核心词 vs. 兴趣拓展词
- 听力：通用核心词 ${ls.core.ok}/${ls.core.tested}（${pctText(ls.core)}）｜ 兴趣词 ${ls.interest.ok}/${ls.interest.tested}（${pctText(ls.interest)}）
- 认读：通用核心词 ${rs.core.ok}/${rs.core.tested}（${pctText(rs.core)}）｜ 兴趣词 ${rs.interest.ok}/${rs.interest.tested}（${pctText(rs.interest)}）

## 听力梯度分布
${fmtTier(ls)}

## 认读梯度分布
${fmtTier(rs)}

## 听力待巩固词（扫描解锁）
${ls.missedWords.map((w) => `\`${w.word}\`(${w.zh})`).join('、') || '暂无'}

## 认读待巩固词（扫描解锁）
${rs.missedWords.map((w) => `\`${w.word}\`(${w.zh})`).join('、') || '暂无'}
`;
}
