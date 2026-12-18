import { useState } from 'react';
import { getBonfireStatus, getCampProgress } from '../data/campLevels';
import type { AtlasStore, GameMode } from '../types/atlas';
import { CampBlueprintModal } from './CampBlueprintModal';
import { CampSceneArtwork } from './CampSceneArtwork';
import { PixelCardStackIcon, PixelContextArt, PixelListeningArt } from './PixelArtwork';

interface HomeViewProps {
  store: AtlasStore;
  totalCards: number;
  diamondCards: number;
  masteredCards: number;
  scannedCards: number;
  totalBankCount: number;
  pendingChargeCount: number;
  dueChargeCount: number;
  onStartMode: (mode: GameMode) => void;
  onOpenCamp: () => void;
}

export function HomeView({
  store,
  totalCards,
  diamondCards,
  masteredCards,
  scannedCards,
  totalBankCount,
  pendingChargeCount,
  dueChargeCount,
  onStartMode,
  onOpenCamp,
}: HomeViewProps) {
  const [blueprintOpen, setBlueprintOpen] = useState(false);

  const listeningCount = Object.keys(store.records.listening).length;
  const readingCount = Object.keys(store.records.reading).length;
  const contextCount = Object.keys(store.records.context ?? {}).length;

  const progressPct = totalBankCount > 0 ? Math.min(100, (totalCards / totalBankCount) * 100) : 0;
  const camp = getCampProgress(store.campEnergy ?? 0);
  const bonfire = getBonfireStatus(store);

  return (
    <main className="space-y-4">
      {/* 营地建造进化与今日篝火横幅 */}
      <section className="pixel-panel relative overflow-hidden p-0">
        <div className="grid grid-cols-1 items-stretch md:grid-cols-12">
          <div className="relative z-10 flex flex-col justify-between gap-3.5 p-5 sm:p-6 md:col-span-7">
            <div className="space-y-2.5">
              <div className="flex flex-wrap items-center gap-2">
                <button
                  type="button"
                  onClick={() => setBlueprintOpen(true)}
                  className="inline-flex cursor-pointer items-center gap-1.5 rounded-md border-2 border-[#0c121c] bg-[#a87143] px-3 py-1 text-xs font-extrabold text-[#fff4d4] shadow-[inset_0_2px_0_rgba(255,255,255,0.28)] transition hover:brightness-110"
                  title="点击查看 10 级建造蓝图"
                >
                  <span>{camp.current.icon}</span>
                  <span>
                    Lv.{camp.current.level} {camp.current.name}
                  </span>
                  {camp.wonderStars > 0 && (
                    <span className="ml-1 rounded bg-black/30 px-1.5 py-0.5 text-[#ffd95a]">
                      ✨ 星徽 ×{camp.wonderStars}
                    </span>
                  )}
                </button>

                <span
                  className={`inline-flex items-center gap-1.5 rounded-md border-2 border-[#0c121c] px-2.5 py-1 text-xs font-extrabold ${
                    bonfire.isLitToday
                      ? 'bg-gradient-to-b from-[#ff9800] to-[#d86400] text-white'
                      : 'bg-[#1a2536] text-[#cfe0f5]'
                  }`}
                >
                  <span>{bonfire.isLitToday ? '🔥' : '🪵'}</span>
                  <span>
                    {bonfire.isLitToday
                      ? `今日篝火已点亮 · 累计探险 ${bonfire.totalExploredDays} 天`
                      : `今日探索 ${bonfire.todayEnergy}/10 · 累计 ${bonfire.totalExploredDays} 天`}
                  </span>
                </span>
              </div>

              <h1 className="title-stroke m-0 text-2xl font-black leading-tight text-[#ffd95a] sm:text-3xl">
                欢迎回到方块生态营地！
              </h1>
              <p className="m-0 text-xs leading-relaxed text-[#d7e5f5] sm:text-sm">
                {camp.current.description} · 每局 {store.sessionLen} 张卡，探索和扫描同样建设营地！
              </p>
            </div>

            {/* 营地建设进度条与蓝图入口 */}
            <div className="space-y-1.5 border-t border-white/10 pt-3">
              <div className="flex flex-wrap items-center justify-between gap-2 text-[11px] font-bold text-[#a9bdd4]">
                <span>
                  ⚡ 营地建设能量：<strong className="text-white">{camp.energy}</strong>
                </span>
                <span>
                  {camp.next
                    ? `距 Lv.${camp.next.level} ${camp.next.name}：${camp.energyIntoTier} / ${camp.tierSpan}`
                    : `距下颗奇观星徽：还差 ${camp.nextStarRemain} 能量`}
                </span>
              </div>
              <div className="h-2.5 w-full overflow-hidden rounded-full border-2 border-[#0c121c] bg-[#101824]">
                <div
                  className="h-full rounded-full bg-gradient-to-r from-[#ffd14d] via-[#58b947] to-[#4ce0d2] transition-all duration-500"
                  style={{ width: `${camp.progressPct}%` }}
                />
              </div>
            </div>
          </div>

          <button
            type="button"
            onClick={() => setBlueprintOpen(true)}
            className="group relative min-h-[190px] w-full cursor-pointer overflow-hidden border-t-2 border-[#0c121c] p-0 text-left transition hover:brightness-105 md:col-span-5 md:min-h-[230px] md:border-t-0 md:border-l-2"
            title="点击查看 10 级建造蓝图"
          >
            <CampSceneArtwork
              level={camp.current.level}
              wonderStars={camp.wonderStars}
              isLitToday={bonfire.isLitToday}
              levelName={camp.current.name}
            />
          </button>
        </div>
      </section>

      {/* 三频道探索入口 */}
      <section className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {/* 1. 听音召唤 */}
        <button
          type="button"
          onClick={() => onStartMode('listening')}
          className="group relative flex cursor-pointer flex-col items-center justify-between overflow-hidden rounded-2xl border-[3px] border-[#0c121c] bg-gradient-to-b from-[#178b9f] via-[#156982] to-[#124a63] p-5 text-center shadow-[inset_0_3px_0_rgba(145,255,248,0.4),0_6px_0_#0c121c] transition-transform duration-150 hover:-translate-y-0.5 active:translate-y-1"
        >
          <div className="pointer-events-none absolute inset-x-0 top-0 h-20 bg-gradient-to-b from-white/10 to-transparent" />
          <div className="relative z-10 flex w-full flex-col items-center">
            <div className="mb-1 flex h-32 items-center justify-center">
              <PixelListeningArt />
            </div>
            <h2 className="title-stroke text-xl font-black text-white sm:text-2xl">🎧 听音召唤</h2>
            <p className="mt-1 text-xs font-medium text-[#ccf9ff] sm:text-sm">
              听音辨词，召唤神奇炫卡
            </p>
            <div className="mt-2.5 rounded-full border border-white/20 bg-black/25 px-3 py-0.5 text-xs font-bold text-[#ffe27a]">
              已探索 {listeningCount} 张 · 自动抽新词
            </div>
          </div>
          <span className="pixel-btn pixel-btn-gold relative z-10 mt-4 w-full max-w-[180px] py-2 text-sm sm:text-base">
            开始召唤
          </span>
        </button>

        {/* 2. 铭文解码 */}
        <button
          type="button"
          onClick={() => onStartMode('reading')}
          className="group relative flex cursor-pointer flex-col items-center justify-between overflow-hidden rounded-2xl border-[3px] border-[#0c121c] bg-gradient-to-b from-[#723b9e] via-[#54297b] to-[#3a1d5a] p-5 text-center shadow-[inset_0_3px_0_rgba(225,180,255,0.35),0_6px_0_#0c121c] transition-transform duration-150 hover:-translate-y-0.5 active:translate-y-1"
        >
          <div className="pointer-events-none absolute inset-x-0 top-0 h-20 bg-gradient-to-b from-white/10 to-transparent" />
          <div className="relative z-10 flex w-full flex-col items-center">
            <div className="mb-1 flex h-32 items-center justify-center">
              <img
                src="./images/mode-reading.jpg"
                alt="铭文解码卷轴与放大镜"
                className="h-28 w-28 rounded-2xl border-2 border-purple-300/25 object-cover shadow-[0_6px_16px_rgba(0,0,0,0.4)] sm:h-32 sm:w-32"
              />
            </div>
            <h2 className="title-stroke text-xl font-black text-white sm:text-2xl">📜 铭文解码</h2>
            <p className="mt-1 text-xs font-medium text-[#ead7ff] sm:text-sm">
              看词解码，积累视觉认读
            </p>
            <div className="mt-2.5 rounded-full border border-white/20 bg-black/25 px-3 py-0.5 text-xs font-bold text-[#ffe27a]">
              已探索 {readingCount} 张 · 视觉探险
            </div>
          </div>
          <span className="pixel-btn pixel-btn-gold relative z-10 mt-4 w-full max-w-[180px] py-2 text-sm sm:text-base">
            开始解码
          </span>
        </button>

        {/* 3. 剧情语境修补 */}
        <button
          type="button"
          onClick={() => onStartMode('context')}
          className="group relative flex cursor-pointer flex-col items-center justify-between overflow-hidden rounded-2xl border-[3px] border-[#0c121c] bg-gradient-to-b from-[#2f7d4b] via-[#225c39] to-[#174029] p-5 text-center shadow-[inset_0_3px_0_rgba(160,255,190,0.35),0_6px_0_#0c121c] transition-transform duration-150 hover:-translate-y-0.5 active:translate-y-1 sm:col-span-2 lg:col-span-1"
        >
          <div className="pointer-events-none absolute inset-x-0 top-0 h-20 bg-gradient-to-b from-white/10 to-transparent" />
          <div className="relative z-10 flex w-full flex-col items-center">
            <div className="mb-1 flex h-32 items-center justify-center">
              <PixelContextArt />
            </div>
            <h2 className="title-stroke text-xl font-black text-white sm:text-2xl">
              🗺️ 剧情语境修补
            </h2>
            <p className="mt-1 text-xs font-medium text-[#ccf8dc] sm:text-sm">
              读句子选对词，吃透动词与形容词
            </p>
            <div className="mt-2.5 rounded-full border border-white/20 bg-black/25 px-3 py-0.5 text-xs font-bold text-[#ffe27a]">
              已修补 {contextCount} 句 · 语境进阶
            </div>
          </div>
          <span className="pixel-btn pixel-btn-gold relative z-10 mt-4 w-full max-w-[180px] py-2 text-sm sm:text-base">
            修补剧情
          </span>
        </button>
      </section>

      {/* 蓝卡能量充能站入口 */}
      {pendingChargeCount > 0 && (
        <section className="pixel-panel flex flex-col items-stretch justify-between gap-3 border-[#4ce0d2]/70 bg-gradient-to-r from-[#16344a] via-[#1c3252] to-[#242c4f] px-4 py-3.5 sm:flex-row sm:items-center sm:px-5">
          <div className="flex items-center gap-3">
            <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl border-2 border-[#0c121c] bg-[#1b7f8e] text-2xl shadow-[inset_0_2px_0_rgba(255,255,255,0.3)]">
              ⚡
            </div>
            <div>
              <div className="flex flex-wrap items-center gap-2">
                <h3 className="m-0 text-base font-black text-[#7cfef0]">蓝卡能量充能站</h3>
                <span className="rounded-full border border-[#4ce0d2]/45 bg-[#4ce0d2]/15 px-2.5 py-0.5 text-[11px] font-extrabold text-[#9ffcf3]">
                  {dueChargeCount > 0
                    ? `${dueChargeCount} 张已蓄力待充能`
                    : `${pendingChargeCount} 张探索蓝卡可热身`}
                </span>
              </div>
              <p className="mt-0.5 text-xs text-[#cfe4f7]">
                每局 {Math.min(10, pendingChargeCount)} 张卡（约 2 分钟），跨天巩固 2 次即可进化为{' '}
                <strong className="text-[#9ffcf3]">💎 钻石炫卡</strong>！
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={() => onStartMode('charge')}
            className="pixel-btn pixel-btn-diamond shrink-0 px-5 py-2.5 text-sm sm:text-base"
          >
            <span>⚡</span>
            <span>立即充能</span>
          </button>
        </section>
      )}

      {/* 底部营地收集进度条 */}
      <section className="pixel-panel flex flex-col items-stretch justify-between gap-4 px-4 py-3.5 sm:flex-row sm:items-center sm:px-5">
        <div className="flex flex-1 items-center gap-3.5">
          <PixelCardStackIcon />
          <div className="min-w-0 flex-1">
            <div className="flex flex-wrap items-baseline gap-x-3 gap-y-1">
              <span className="text-sm font-extrabold text-white sm:text-base">
                已收集炫卡 <strong className="text-lg text-[#4ce0d2]">{totalCards}</strong> 张
              </span>
              <span className="text-xs font-semibold text-[#a9bdd4]">
                💎 钻石 {diamondCards} · ✨ 熟练 {masteredCards} · 🔍 探索 {scannedCards}
              </span>
            </div>
            <div className="mt-1.5 flex items-center gap-2.5">
              <div className="h-3 flex-1 overflow-hidden rounded-full border-2 border-[#0c121c] bg-[#101824]">
                <div
                  className="h-full rounded-full bg-gradient-to-r from-[#4ce0d2] to-[#58b947] transition-all duration-500"
                  style={{ width: `${progressPct}%` }}
                />
              </div>
              <span className="shrink-0 text-xs font-bold text-[#a9bdd4]">
                {totalCards} / {totalBankCount}
              </span>
            </div>
          </div>
        </div>

        <button
          type="button"
          onClick={onOpenCamp}
          className="pixel-btn pixel-btn-gold shrink-0 px-5 py-2.5 text-sm sm:text-base"
        >
          <span>📖</span>
          <span>查看我的炫卡册</span>
        </button>
      </section>

      <CampBlueprintModal
        open={blueprintOpen}
        campEnergy={camp.energy}
        onClose={() => setBlueprintOpen(false)}
      />
    </main>
  );
}
