import { useEffect, useMemo, useState } from 'react';
import { getTopicLabel } from '../data/packs';
import type { GameSessionState } from '../engine/adaptive';
import type { Channel, WordEntry } from '../types/atlas';
import { buildBlankedSentence } from '../utils/contextSentence';
import { WordVisual } from './PixelArtwork';

interface GameViewProps {
  session: GameSessionState;
  isScanning: boolean;
  isSpeaking: boolean;
  isReviewCard: boolean;
  upgradedFromScan: boolean;
  chargeOutcomeNote: string;
  chargeCardMeta: {
    channels: Channel[];
    stage: number;
    sameDayWarmup?: boolean;
  } | null;
  wrongIds: string[];
  nudgeWordId: string | null;
  feedbackLine: string;
  lastOutcome: 'mastered' | 'assisted' | 'scanned' | 'charged' | 'diamond' | null;
  onExitGame: () => void;
  onReplayAudio: (slow: boolean) => void;
  onReplayExample: (text: string) => void;
  onSelectOption: (opt: WordEntry) => void;
  onTriggerScanner: () => void;
  onNextCard: () => void;
}

const CELEBRATION_PARTICLES = [
  { px: '-70px', py: '-64px', color: '#ffd14d', size: 8 },
  { px: '68px', py: '-60px', color: '#4ce0d2', size: 8 },
  { px: '-92px', py: '-14px', color: '#7be05e', size: 7 },
  { px: '90px', py: '-18px', color: '#b37feb', size: 7 },
  { px: '-46px', py: '-84px', color: '#ffffff', size: 6 },
  { px: '42px', py: '-86px', color: '#ffd14d', size: 6 },
  { px: '-58px', py: '46px', color: '#4ce0d2', size: 7 },
  { px: '62px', py: '44px', color: '#ffd14d', size: 7 },
];

const MODE_LABEL: Record<GameSessionState['mode'], string> = {
  listening: '🎧 声音信号',
  reading: '📜 方块铭文',
  context: '🗺️ 语境修补',
  charge: '⚡ 蓝卡充能',
};

const CHANNEL_SHORT_LABEL: Record<Channel, string> = {
  listening: '听音',
  reading: '认读',
  context: '语境',
};

export function GameView({
  session,
  isScanning,
  isSpeaking,
  isReviewCard,
  upgradedFromScan,
  chargeOutcomeNote,
  chargeCardMeta,
  wrongIds,
  nudgeWordId,
  feedbackLine,
  lastOutcome,
  onExitGame,
  onReplayAudio,
  onReplayExample,
  onSelectOption,
  onTriggerScanner,
  onNextCard,
}: GameViewProps) {
  const [burstKey, setBurstKey] = useState(0);
  const [showContextZh, setShowContextZh] = useState(true);
  const word = session.currentWord;

  useEffect(() => {
    if (session.resolved) {
      setBurstKey((k) => k + 1);
    }
  }, [session.resolved, word?.id]);

  const sentenceParts = useMemo(
    () => (word ? buildBlankedSentence(word) : null),
    [word],
  );

  if (!word) return null;

  const displayIndex = Math.min(session.total, session.index + 1);
  const progressPct = Math.min(
    100,
    ((session.index + (session.resolved ? 1 : 0)) / session.total) * 100,
  );
  const isDiamondResult = lastOutcome === 'diamond';
  const isChargedResult = lastOutcome === 'charged';
  const isMasteredResult = lastOutcome === 'mastered';
  const isContextMode = session.mode === 'context';
  const isChargeMode = session.mode === 'charge';

  const modeBadgeLabel =
    isChargeMode && chargeCardMeta
      ? `⚡ ${
          chargeCardMeta.channels.length > 0
            ? chargeCardMeta.channels.map((c) => CHANNEL_SHORT_LABEL[c]).join('+')
            : '蓝卡'
        }充能 · ${chargeCardMeta.stage}/2`
      : MODE_LABEL[session.mode];

  // 语境修补模式下，L4–L6 默认隐藏选项图标（温和去掉拐杖），L1–L3 保留图标辅助
  const showOptionIcons = !isContextMode || word.level <= 3;

  return (
    <section className="pixel-panel space-y-4 p-4 sm:p-6">
      {/* 顶部游戏进度栏（无生命值/扣分，100% 零压力） */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <button
          type="button"
          onClick={onExitGame}
          className="pixel-btn pixel-btn-wood px-3.5 py-2 text-xs sm:text-sm"
        >
          <span>⛺</span>
          <span>回营地</span>
        </button>

        <div className="flex min-w-[180px] flex-1 items-center gap-2 sm:max-w-md">
          <div className="relative h-5 flex-1 overflow-hidden rounded-full border-[2.5px] border-[#0c121c] bg-[#101824] shadow-inner">
            <div
              className="h-full rounded-full bg-gradient-to-r from-[#58b947] to-[#87e65c] transition-all duration-300"
              style={{ width: `${progressPct}%` }}
            />
            <span className="title-stroke absolute inset-0 flex items-center justify-center text-xs font-black text-white">
              {displayIndex} / {session.total}
            </span>
          </div>
          <div
            className="flex h-7 w-7 shrink-0 items-center justify-center rounded-md border-2 border-[#0c121c] bg-[#f6c43c] text-xs font-black text-[#241700] shadow-sm"
            title={MODE_LABEL[session.mode]}
          >
            {isChargeMode ? '⚡' : isContextMode ? '🗺️' : '★'}
          </div>
        </div>

        <div className="flex items-center gap-2 rounded-lg border-2 border-[#0c121c] bg-[#141e2e] px-3 py-1.5 text-xs font-extrabold text-[#ffe27a]">
          <span>{isChargeMode ? '⚡ 本轮充能' : '✨ 本局收集'}</span>
          <span className="text-sm text-[#4ce0d2]">{session.sessionUnlocked.length}</span>
        </div>
      </div>

      {/* 中央科技感扫描舞台框 */}
      <div
        className={`scanner-stage relative flex min-h-[245px] flex-col items-center justify-center px-4 py-6 sm:min-h-[270px] ${
          session.resolved
            ? isDiamondResult
              ? 'diamond-glow'
              : isChargedResult
                ? 'charge-glow'
                : isMasteredResult
                  ? 'gold-glow'
                  : 'scan-glow'
            : ''
        }`}
      >
        {/* 四角科技装饰角标 */}
        <span className="pointer-events-none absolute top-2.5 left-2.5 h-4 w-4 border-t-[3px] border-l-[3px] border-[#4ce0d2]" />
        <span className="pointer-events-none absolute top-2.5 right-2.5 h-4 w-4 border-t-[3px] border-r-[3px] border-[#4ce0d2]" />
        <span className="pointer-events-none absolute bottom-2.5 left-2.5 h-4 w-4 border-b-[3px] border-l-[3px] border-[#4ce0d2]" />
        <span className="pointer-events-none absolute bottom-2.5 right-2.5 h-4 w-4 border-b-[3px] border-r-[3px] border-[#4ce0d2]" />

        {/* 激光扫描光束 */}
        {isScanning && <div className="scan-laser-line" />}

        {/* 顶部标签 */}
        <div className="absolute top-3 left-4 flex items-center gap-1.5">
          <span className="rounded-full border border-white/15 bg-black/35 px-2.5 py-0.5 text-xs font-bold text-[#d8e6f7]">
            {getTopicLabel(word.topic)}
          </span>
          {isReviewCard && !isChargeMode && (
            <span className="rounded-full border border-[#ffd14d]/45 bg-[#ffd14d]/15 px-2.5 py-0.5 text-xs font-bold text-[#ffe27a]">
              🔄 温故复习
            </span>
          )}
        </div>
        <div
          className={`absolute top-3 right-4 rounded-full border px-2.5 py-0.5 text-xs font-bold ${
            isChargeMode
              ? 'border-[#67e8f9]/55 bg-gradient-to-r from-[#22d3ee]/20 to-[#a855f7]/25 text-[#a5f3fc]'
              : 'border-[#4ce0d2]/35 bg-[#4ce0d2]/12 text-[#7cfef0]'
          }`}
        >
          {modeBadgeLabel}
        </div>

        {!session.resolved ? (
          session.mode === 'listening' ? (
            <div className="mt-4 flex flex-col items-center gap-3.5 text-center">
              <div className="relative flex items-center justify-center">
                {isSpeaking && (
                  <span className="sound-pulse-ring absolute inset-0 rounded-full border-4 border-[#4ce0d2]" />
                )}
                <button
                  type="button"
                  onClick={() => onReplayAudio(false)}
                  className={`relative flex h-24 w-24 cursor-pointer items-center justify-center rounded-full border-[3px] border-[#0c121c] bg-gradient-to-b from-[#33c7c2] to-[#1a7d84] text-4xl shadow-[inset_0_3px_0_rgba(255,255,255,0.45),0_5px_0_#0c121c] transition-transform active:translate-y-1 ${
                    isSpeaking ? 'scale-105 ring-4 ring-[#4ce0d2]/45' : ''
                  }`}
                  title="点击重听发音"
                >
                  🔊
                </button>
              </div>
              <div className="flex flex-wrap items-center justify-center gap-2.5">
                <button
                  type="button"
                  onClick={() => onReplayAudio(false)}
                  className="pixel-btn pixel-btn-slate px-3.5 py-1.5 text-xs sm:text-sm"
                >
                  ▶ 再听一遍
                </button>
                <button
                  type="button"
                  onClick={() => onReplayAudio(true)}
                  className="pixel-btn pixel-btn-slate px-3.5 py-1.5 text-xs sm:text-sm"
                >
                  🐢 慢速听 (0.7x)
                </button>
              </div>
            </div>
          ) : session.mode === 'context' ? (
            <div className="mt-5 flex max-w-xl flex-col items-center gap-3 text-center">
              {sentenceParts?.matched ? (
                <div className="rounded-xl border border-white/15 bg-black/35 px-4 py-3 text-lg font-bold leading-relaxed text-white sm:text-2xl">
                  <span>{sentenceParts.before}</span>
                  <span className="mx-1.5 inline-flex min-w-[82px] items-center justify-center rounded-md border-2 border-[#4ce0d2] bg-[#4ce0d2]/20 px-3 py-0.5 text-base font-black tracking-widest text-[#7cfef0] shadow-[0_0_12px_rgba(76,224,210,0.4)] sm:text-xl">
                    ____
                  </span>
                  <span>{sentenceParts.after}</span>
                </div>
              ) : (
                <div className="rounded-xl border border-white/15 bg-black/35 px-4 py-3 text-lg font-bold text-white sm:text-xl">
                  语境线索：<span className="text-[#ffd95a]">{word.zh}</span>
                </div>
              )}

              {/* 当前语句中文翻译辅助（留白不剧透目标词） */}
              {(word.exampleZhBlank || word.exampleZh) && showContextZh && (
                <div className="rounded-lg border border-[#ffd14d]/25 bg-[#ffd14d]/10 px-3.5 py-1.5 text-xs font-semibold text-[#ffe89e] sm:text-sm">
                  📖 {word.exampleZhBlank || word.exampleZh}
                </div>
              )}

              <div className="flex flex-wrap items-center justify-center gap-2">
                {word.example && (
                  <button
                    type="button"
                    onClick={() => onReplayExample(word.example!)}
                    className="pixel-btn pixel-btn-diamond px-3.5 py-1.5 text-xs sm:text-sm"
                  >
                    🔊 听整句提示
                  </button>
                )}
                {(word.exampleZhBlank || word.exampleZh) && (
                  <button
                    type="button"
                    onClick={() => setShowContextZh((v) => !v)}
                    className="pixel-btn pixel-btn-slate px-3 py-1.5 text-xs"
                  >
                    {showContextZh ? '🙈 隐藏翻译' : '📖 显示翻译'}
                  </button>
                )}
                <span className="text-xs font-medium text-[#a9bdd4]">
                  {word.level >= 4 ? '纯英文词卡挑战（无图提示）' : '选出最贴合句意的方块词'}
                </span>
              </div>
            </div>
          ) : (
            <div className="mt-4 flex flex-col items-center gap-2.5 text-center">
              <div className="title-stroke text-4xl font-black tracking-wide text-white sm:text-5xl">
                {word.word}
              </div>
              {isChargeMode ? (
                <div className="flex flex-wrap items-center justify-center gap-2">
                  <button
                    type="button"
                    onClick={() => onReplayAudio(false)}
                    className="pixel-btn pixel-btn-slate px-3 py-1 text-xs"
                  >
                    🔊 听发音
                  </button>
                  <span className="text-xs font-bold text-[#7cfef0]">
                    选出正确释义为蓝卡充能！
                  </span>
                </div>
              ) : (
                <p className="mt-1 text-xs font-medium text-[#a9bdd4] sm:text-sm">
                  看看方块铭文，选出对应的图鉴卡，或点扫描仪直接听音解锁
                </p>
              )}
            </div>
          )
        ) : (
          <div key={burstKey} className="relative mt-4 flex flex-col items-center gap-2 text-center">
            {/* 粒子庆祝效果 */}
            <div className="pointer-events-none absolute top-1/2 left-1/2">
              {CELEBRATION_PARTICLES.map((p, idx) => (
                <span
                  key={idx}
                  className="particle-dot rounded-xs"
                  style={
                    {
                      width: `${p.size}px`,
                      height: `${p.size}px`,
                      backgroundColor: p.color,
                      '--px': p.px,
                      '--py': p.py,
                    } as React.CSSProperties
                  }
                />
              ))}
            </div>

            <div className="text-2xl font-black tracking-wider text-white uppercase title-stroke sm:text-3xl">
              {word.word}
            </div>
            <div className="text-sm font-bold text-[#a9bdd4]">[{word.zh}]</div>

            <div className="my-1 flex h-20 items-center justify-center">
              <WordVisual word={word} size="lg" />
            </div>

            {isChargedResult ? (
              <div className="flex flex-col items-center gap-2 rounded-2xl border border-[#67e8f9]/75 bg-gradient-to-r from-[#0ea5e9]/25 via-[#6366f1]/25 to-[#8b5cf6]/25 px-4 py-2 shadow-[0_0_20px_rgba(56,189,248,0.28)]">
                {/* 两格充能进度胶囊，明确区分于金卡 */}
                <div className="flex items-center gap-2">
                  <span className="text-[11px] font-extrabold tracking-wider text-[#a5f3fc]">
                    充能进度
                  </span>
                  <div className="flex items-center gap-1.5">
                    {[1, 2].map((slot) => {
                      const filled = (chargeCardMeta?.stage ?? 0) >= slot;
                      return (
                        <span
                          key={slot}
                          className={`h-2.5 w-8 rounded-full border transition-all ${
                            filled
                              ? 'border-[#bae6fd] bg-gradient-to-r from-[#22d3ee] via-[#60a5fa] to-[#a855f7] shadow-[0_0_10px_rgba(56,189,248,0.85)]'
                              : 'border-[#67e8f9]/40 bg-[#0f172a]/75'
                          }`}
                        />
                      );
                    })}
                  </div>
                  <span className="text-xs font-black text-[#e0f2fe]">
                    {chargeCardMeta?.stage ?? 0}/2
                  </span>
                </div>
                <div className="text-xs font-extrabold text-[#cffafe] sm:text-sm">
                  {chargeOutcomeNote || '⚡ 蓝卡充能成功 · 继续蓄力进化 💎 钻石卡'}
                </div>
              </div>
            ) : (
              <div
                className={`rounded-full border px-4 py-1 text-xs font-extrabold sm:text-sm ${
                  isDiamondResult
                    ? 'border-[#b9f2ff]/80 bg-gradient-to-r from-[#4ce0d2]/30 via-[#a864e8]/25 to-[#4ce0d2]/30 text-[#d4fbff]'
                    : isMasteredResult
                      ? 'border-[#f6c43c]/65 bg-[#f6c43c]/18 text-[#ffe27a]'
                      : 'border-[#4ce0d2]/65 bg-[#4ce0d2]/18 text-[#7cfef0]'
                }`}
              >
                {isChargeMode && chargeOutcomeNote
                  ? chargeOutcomeNote
                  : isDiamondResult
                    ? '💎 能量满格！已进化为最高阶钻石炫卡！'
                    : isMasteredResult
                      ? upgradedFromScan
                        ? '🌟 进阶成功！探索卡升级为熟练金卡！'
                        : isContextMode
                          ? '🗺️ 语境修补成功！已收录为熟练炫卡'
                          : '✨ 召唤成功！已收录为熟练炫卡'
                      : '🔍 扫描发现新图鉴！已放入探索背包'}
              </div>
            )}

            {word.example && (
              <div className="mt-0.5 max-w-md space-y-1 rounded-lg border border-white/10 bg-black/25 px-3 py-2">
                <div className="flex flex-wrap items-center justify-center gap-2">
                  {sentenceParts?.matched ? (
                    <span className="text-xs font-medium text-[#d7e5f5] sm:text-sm">
                      💬 {sentenceParts.before}
                      <strong className="mx-0.5 rounded bg-[#4ce0d2]/25 px-1.5 py-0.5 text-[#7cfef0]">
                        {sentenceParts.matchedToken}
                      </strong>
                      {sentenceParts.after}
                    </span>
                  ) : (
                    <span className="text-xs font-medium text-[#d7e5f5] sm:text-sm">
                      💬 {word.example}
                    </span>
                  )}
                  <button
                    type="button"
                    onClick={() => onReplayExample(word.example!)}
                    className="pixel-btn pixel-btn-diamond px-2.5 py-1 text-[11px]"
                    title="朗读完整英文例句"
                  >
                    🔊 听例句
                  </button>
                </div>
                {word.exampleZh && (
                  <div className="text-xs font-medium text-[#ffe89e]">
                    📖 {word.exampleZh}
                  </div>
                )}
              </div>
            )}

            <button
              type="button"
              onClick={() => onReplayAudio(false)}
              className="pixel-btn pixel-btn-slate mt-1 px-3.5 py-1.5 text-xs"
            >
              🔊 听发音
            </button>
          </div>
        )}
      </div>

      {/* 温和无压力提示区 */}
      <div className="min-h-[22px] text-center text-xs font-bold text-[#ffd166] sm:text-sm">
        {feedbackLine}
      </div>

      {/* 2x2 大触控选项按钮 */}
      <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
        {session.currentOptions.map((opt) => {
          const isTarget = opt.id === word.id;
          const isWrong = wrongIds.includes(opt.id);
          const isNudging = nudgeWordId === opt.id;
          const isHighlightedCorrect = session.resolved && isTarget;

          let btnVisualClass =
            'bg-gradient-to-b from-[#33445f] to-[#233045] border-[#0c121c] text-white hover:border-[#4ce0d2]';
          if (isHighlightedCorrect) {
            btnVisualClass = isChargedResult
              ? 'bg-gradient-to-b from-[#38d9e8] to-[#2563eb] border-[#bae6fd] text-white shadow-[0_0_20px_rgba(56,217,232,0.5),0_4px_0_#0c121c]'
              : isDiamondResult
                ? 'bg-gradient-to-b from-[#67e8f9] via-[#a78bfa] to-[#38bdf8] border-[#e0f2fe] text-[#0b1324] shadow-[0_0_22px_rgba(167,139,250,0.55),0_4px_0_#0c121c]'
                : 'bg-gradient-to-b from-[#f9d152] to-[#c98e1a] border-[#fff0ad] text-[#241700] shadow-[0_0_20px_rgba(246,196,60,0.45),0_4px_0_#0c121c]';
          } else if (isWrong) {
            btnVisualClass =
              'bg-[#2b2a29] border-[#d99b38]/60 text-[#f3c677] opacity-65';
          }

          return (
            <button
              key={opt.id}
              type="button"
              disabled={session.resolved || isWrong || isScanning}
              onClick={() => onSelectOption(opt)}
              className={`pixel-btn min-h-[68px] px-4 py-3 sm:min-h-[76px] ${
                isContextMode && !showOptionIcons ? 'justify-center text-center' : 'justify-start text-left'
              } ${btnVisualClass} ${isNudging ? 'soft-nudge' : ''}`}
            >
              {showOptionIcons && (
                <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-lg border border-black/25 bg-black/20">
                  <WordVisual word={opt} size="sm" />
                </span>
              )}
              <span className="text-lg font-black tracking-wide sm:text-xl">
                {isContextMode ? opt.word : opt.zh}
              </span>
            </button>
          );
        })}
      </div>

      {/* 底部行动区 */}
      <div className="pt-1">
        {!session.resolved ? (
          <button
            type="button"
            disabled={isScanning}
            onClick={onTriggerScanner}
            className="pixel-btn pixel-btn-diamond w-full py-3.5 text-sm sm:text-base"
          >
            <span>🔍</span>
            <span>
              {isScanning
                ? '正在扫描图鉴信号...'
                : isChargeMode
                  ? '图鉴扫描仪（先温习一下，不扣进度）'
                  : '图鉴扫描仪（不认识，扫一下解锁）'}
            </span>
          </button>
        ) : (
          <button
            type="button"
            onClick={onNextCard}
            className="pixel-btn pixel-btn-green w-full py-3.5 text-base sm:text-lg"
          >
            {session.index + 1 >= session.total
              ? '回到营地看战利品 🏆'
              : '下一张方块卡 ➔'}
          </button>
        )}
      </div>
    </section>
  );
}
