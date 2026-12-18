import type { WordEntry, WordLevel, WordPack } from '../../types/atlas';
import corePackJson from './core_v1.json';
import interestsPackJson from './interests_v2.json';
import ketCorePackJson from './ket_core_v2.json';

/**
 * 词包注册表：
 * 后续只需把新的词包 JSON 放到 src/data/packs/
 * 并在下方 REGISTERED_PACKS 数组中追加导入即可，无需改动任何业务代码。
 */
export const REGISTERED_PACKS: WordPack[] = [
  corePackJson as WordPack,
  interestsPackJson as WordPack,
  ketCorePackJson as WordPack,
];

/** 聚合全部已启用词包的词条（按 id 去重，后注册词包可覆盖同名 id） */
export const WORD_BANK: WordEntry[] = (() => {
  const map = new Map<string, WordEntry>();
  for (const pack of REGISTERED_PACKS) {
    for (const raw of pack.words) {
      map.set(raw.id, {
        ...raw,
        pack: raw.pack || pack.id,
      });
    }
  }
  return Array.from(map.values());
})();

export const WORD_BY_ID = new Map<string, WordEntry>(WORD_BANK.map((w) => [w.id, w]));

export const TIER_META: Record<
  WordLevel,
  { name: string; shortName: string; range: string; width: number }
> = {
  1: { name: 'L1 启蒙基础', shortName: 'L1 启蒙', range: '0–200', width: 200 },
  2: { name: 'L2 二三年级', shortName: 'L2 初阶', range: '200–450', width: 250 },
  3: { name: 'L3 三四年级', shortName: 'L3 进阶', range: '450–800', width: 350 },
  4: { name: 'L4 四五年级', shortName: 'L4 冒险', range: '800–1250', width: 450 },
  5: { name: 'L5 五六年级', shortName: 'L5 拓展', range: '1250–1800', width: 550 },
  6: { name: 'L6 KET / 小学毕业', shortName: 'L6 冲刺', range: '1800–2500', width: 700 },
};

export const TOPIC_META: Record<string, { label: string; emoji: string }> = {
  mc: { label: '方块冒险', emoji: '⛏️' },
  animal: { label: '动物伙伴', emoji: '🐾' },
  mecha: { label: '炫卡机甲', emoji: '🤖' },
  action: { label: '动作技能', emoji: '⚡' },
  nature: { label: '自然世界', emoji: '🌿' },
  daily: { label: '日常生活', emoji: '🎒' },
  music: { label: '音乐彩蛋', emoji: '🎻' },
};

export function getTopicLabel(topic: string): string {
  const meta = TOPIC_META[topic];
  return meta ? `${meta.emoji} ${meta.label}` : `🧊 ${topic}`;
}
