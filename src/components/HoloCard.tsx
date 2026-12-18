import { useState } from 'react';
import { getTopicLabel, TIER_META } from '../data/packs';
import type { CardMasteryStatus, WordEntry } from '../types/atlas';
import { WordVisual } from './PixelArtwork';

interface HoloCardProps {
  word: WordEntry;
  status: CardMasteryStatus;
  reviewStage?: number;
  onSpeak: (word: WordEntry) => void;
  onSpeakExample: (text: string) => void;
  onFlipSound: () => void;
}

export function HoloCard({
  word,
  status,
  reviewStage = 0,
  onSpeak,
  onSpeakExample,
  onFlipSound,
}: HoloCardProps) {
  const [flipped, setFlipped] = useState(false);
  const isDiamond = status === 'diamond';
  const isMastered = status === 'mastered';
  const isHalfCharged = status === 'scanned' && reviewStage === 1;

  const cardSurfaceClass = isDiamond
    ? 'holo-diamond'
    : isMastered
      ? 'holo-gold'
      : 'holo-scan';

  const badgeClass = isDiamond
    ? 'border border-[#b9f2ff]/75 bg-gradient-to-r from-[#4ce0d2]/35 to-[#a864e8]/35 text-[#e6fbff]'
    : isMastered
      ? 'border border-[#f6c43c]/55 bg-[#f6c43c]/25 text-[#ffe68a]'
      : isHalfCharged
        ? 'border border-[#67e8f9]/80 bg-gradient-to-r from-[#0ea5e9]/35 via-[#6366f1]/35 to-[#a855f7]/35 text-[#e0f2fe] shadow-[0_0_8px_rgba(56,189,248,0.45)]'
        : 'border border-[#4ce0d2]/55 bg-[#4ce0d2]/20 text-[#9ffcf3]';

  const badgeText = isDiamond
    ? '💎 钻石卡'
    : isMastered
      ? '★ 熟练卡'
      : isHalfCharged
        ? '⚡ 充能 1/2'
        : '🧭 探索卡';

  const handleCardTap = () => {
    setFlipped((prev) => !prev);
    onFlipSound();
    onSpeak(word);
  };

  return (
    <div
      role="button"
      tabIndex={0}
      onClick={handleCardTap}
      onKeyDown={(e) => {
        if (e.key === 'Enter' || e.key === ' ') {
          e.preventDefault();
          handleCardTap();
        }
      }}
      className="card-perspective group h-[250px] w-full cursor-pointer text-left focus:outline-none sm:h-[268px]"
      aria-label={`${word.word} ${word.zh}，点击翻转并朗读`}
    >
      <div className={`card-flip-inner ${flipped ? 'is-flipped' : ''}`}>
        {/* 正面：全息炫卡 */}
        <div
          className={`card-face holo-sheen flex flex-col items-center justify-between p-3 text-center ${cardSurfaceClass}`}
        >
          <div className="flex w-full items-center justify-between">
            <span
              className={`inline-flex items-center gap-1 rounded-full px-2 py-0.5 text-[11px] font-extrabold ${badgeClass}`}
            >
              {badgeText}
            </span>
            <span className="text-[11px] font-bold text-white/55">L{word.level}</span>
          </div>

          <div className="my-1 flex flex-1 items-center justify-center transition-transform duration-200 group-hover:scale-105">
            <WordVisual word={word} size="md" />
          </div>

          <div className="w-full">
            <div className="title-stroke truncate text-base font-black tracking-wide text-white uppercase sm:text-lg">
              {word.word}
            </div>
            <div className="truncate text-xs font-bold text-[#d7e5f5] sm:text-sm">{word.zh}</div>
            {isHalfCharged && (
              <div
                className="mt-1.5 flex items-center justify-center gap-1"
                title="已充能 1/2，再跨天巩固 1 次进化钻石卡"
              >
                <span className="h-1.5 w-8 rounded-full bg-gradient-to-r from-[#22d3ee] via-[#60a5fa] to-[#a855f7] shadow-[0_0_8px_rgba(56,189,248,0.85)]" />
                <span className="h-1.5 w-8 rounded-full border border-[#67e8f9]/35 bg-[#0f172a]/70" />
              </div>
            )}
          </div>
        </div>

        {/* 背面：方块档案 + 例句朗读 + 单词朗读 */}
        <div
          className={`card-face card-face-back flex flex-col items-center justify-between p-3 text-center ${cardSurfaceClass}`}
        >
          <div className="flex w-full items-center justify-between text-[11px] font-bold text-white/75">
            <span>{TIER_META[word.level].shortName}</span>
            <span>{word.category === 'core' ? '通用核心' : '兴趣拓展'}</span>
          </div>

          <div className="space-y-1 px-1">
            <div className="text-base font-black text-white sm:text-lg">{word.word}</div>
            <div className="text-xs font-bold text-[#ffe27a] sm:text-sm">{word.zh}</div>
            <div className="inline-block rounded-md bg-black/30 px-2 py-0.5 text-[11px] font-semibold text-[#d7e5f5]">
              {getTopicLabel(word.topic)}
            </div>
            {word.example && (
              <div className="space-y-1 pt-0.5">
                <p className="line-clamp-2 text-[11px] leading-snug text-white/90">
                  {word.example}
                </p>
                {word.exampleZh && (
                  <p className="line-clamp-2 text-[10px] leading-snug text-[#ffe89e]">
                    {word.exampleZh}
                  </p>
                )}
                <button
                  type="button"
                  onClick={(e) => {
                    e.stopPropagation();
                    onSpeakExample(word.example!);
                  }}
                  className="inline-flex cursor-pointer items-center gap-1 rounded-full border border-[#4ce0d2]/60 bg-[#4ce0d2]/20 px-2.5 py-0.5 text-[11px] font-bold text-[#9ffcf3] transition hover:bg-[#4ce0d2]/35 active:scale-95"
                  title="朗读例句"
                >
                  <span>🔊</span>
                  <span>听例句</span>
                </button>
              </div>
            )}
          </div>

          <div className="flex items-center gap-1 rounded-full bg-black/35 px-3 py-1 text-[11px] font-bold text-[#7cfef0]">
            <span>🔊</span>
            <span>点击翻回并读单词</span>
          </div>
        </div>
      </div>
    </div>
  );
}
