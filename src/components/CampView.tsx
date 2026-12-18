import { useMemo, useState } from 'react';
import { TOPIC_META, WORD_BANK } from '../data/packs';
import type { UnlockedCard, WordEntry } from '../types/atlas';
import { HoloCard } from './HoloCard';
import { PixelCompassBlock } from './PixelArtwork';

interface CampViewProps {
  cards: UnlockedCard[];
  fromSessionEnd: boolean;
  sessionUnlockedCount: number;
  onBackHome: () => void;
  onPlayAgain: () => void;
  onSpeakWord: (word: WordEntry) => void;
  onSpeakExample: (text: string) => void;
  onFlipSound: () => void;
}

type FilterKey = 'all' | 'diamond' | 'mastered' | 'scanned' | string;

export function CampView({
  cards,
  fromSessionEnd,
  sessionUnlockedCount,
  onBackHome,
  onPlayAgain,
  onSpeakWord,
  onSpeakExample,
  onFlipSound,
}: CampViewProps) {
  const [filter, setFilter] = useState<FilterKey>('all');

  const filteredCards = useMemo(() => {
    return cards.filter((item) => {
      if (filter === 'all') return true;
      if (filter === 'diamond') return item.status === 'diamond';
      if (filter === 'mastered') return item.status === 'mastered';
      if (filter === 'scanned') return item.status === 'scanned';
      return item.word.topic === filter;
    });
  }, [cards, filter]);

  const filterChips: Array<{ key: FilterKey; label: string }> = [
    { key: 'all', label: '🃏 全部卡片' },
    { key: 'diamond', label: '💎 钻石炫卡' },
    { key: 'mastered', label: '★ 熟练召唤卡' },
    { key: 'scanned', label: '🧭 扫描探索卡' },
    ...Object.entries(TOPIC_META).map(([key, meta]) => ({
      key,
      label: `${meta.emoji} ${meta.label}`,
    })),
  ];

  return (
    <section className="pixel-panel space-y-4 p-4 sm:p-6">
      {/* 顶部收藏册标题栏 */}
      <div className="flex flex-wrap items-center justify-between gap-3 border-b-2 border-[#121a28] pb-3.5">
        <div className="flex items-center gap-3">
          <PixelCompassBlock size={38} />
          <div>
            <h2 className="title-stroke m-0 text-xl font-black text-[#ffd95a] sm:text-2xl">
              {fromSessionEnd
                ? `探险完成！本次收获 ${sessionUnlockedCount} 张炫卡`
                : '派派的方块炫卡册'}
            </h2>
            <p className="mt-0.5 text-xs font-medium text-[#a9bdd4] sm:text-sm">
              {cards.length > 0
                ? '点击任意炫卡即可 3D 翻转档案并朗读英文发音！'
                : '还没有收集到卡片，快去选一个频道开始第一次探险吧！'}
            </p>
          </div>
        </div>

        <div className="flex items-center gap-2">
          <div className="flex items-center gap-2 rounded-lg border-2 border-[#0c121c] bg-[#141e2e] px-3 py-1.5 text-xs font-extrabold text-[#ffe27a] sm:text-sm">
            <span>🏆</span>
            <span>
              {cards.length} / {WORD_BANK.length}
            </span>
          </div>
          <button
            type="button"
            onClick={onBackHome}
            className="pixel-btn pixel-btn-wood px-3 py-1.5 text-sm"
            aria-label="返回营地首页"
          >
            ✕
          </button>
        </div>
      </div>

      {/* 行动按钮组 */}
      <div className="flex flex-wrap items-center justify-center gap-3">
        <button
          type="button"
          onClick={onBackHome}
          className="pixel-btn pixel-btn-green px-5 py-2.5 text-sm sm:text-base"
        >
          ⛺ 返回营地首页
        </button>
        <button
          type="button"
          onClick={onPlayAgain}
          className="pixel-btn pixel-btn-diamond px-5 py-2.5 text-sm sm:text-base"
        >
          ✨ 再探险一局
        </button>
      </div>

      {/* 主题与状态筛选药丸 */}
      <div className="flex flex-wrap justify-center gap-2">
        {filterChips.map((chip) => {
          const active = filter === chip.key;
          return (
            <button
              key={chip.key}
              type="button"
              onClick={() => setFilter(chip.key)}
              className={`cursor-pointer rounded-full border-2 px-3 py-1.5 text-xs font-extrabold transition-all sm:text-sm ${
                active
                  ? 'border-[#fff1b5] bg-gradient-to-b from-[#ffd14d] to-[#d89614] text-[#241700] shadow-[0_3px_0_#0c121c]'
                  : 'border-[#334663] bg-[#172233] text-[#c3d3e6] hover:border-[#4ce0d2]'
              }`}
            >
              {chip.label}
            </button>
          );
        })}
      </div>

      {/* 炫卡网格 */}
      {filteredCards.length === 0 ? (
        <div className="pixel-inset rounded-xl px-4 py-12 text-center text-sm font-medium text-[#a9bdd4]">
          这个分类下暂时还没有解锁卡片，回营地开启新一局探险吧！
        </div>
      ) : (
        <div className="grid grid-cols-2 gap-3.5 sm:grid-cols-3 md:grid-cols-4">
          {filteredCards.map((item) => (
            <HoloCard
              key={item.word.id}
              word={item.word}
              status={item.status}
              reviewStage={item.reviewStage}
              onSpeak={onSpeakWord}
              onSpeakExample={onSpeakExample}
              onFlipSound={onFlipSound}
            />
          ))}
        </div>
      )}
    </section>
  );
}
