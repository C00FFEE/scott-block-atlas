import { useMemo, useRef, useState } from 'react';
import { getBonfireStatus, getCampProgress } from '../data/campLevels';
import { REGISTERED_PACKS, TIER_META, TOPIC_META, WORD_BANK } from '../data/packs';
import { buildMarkdownReport, computeChannelStats } from '../engine/estimator';
import { exportStoreJson, parseImportedStore } from '../engine/storage';
import type { AssessmentChannel, AtlasStore, WordEntry, WordLevel } from '../types/atlas';

interface ParentDashboardProps {
  store: AtlasStore;
  onClose: () => void;
  onChangeSessionLen: (len: 15 | 25 | 30) => void;
  onImportStore: (nextStore: AtlasStore) => void;
  onResetAll: () => void;
  onSpeakWord: (word: WordEntry) => void;
  onToast: (msg: string) => void;
}

const LEVELS: WordLevel[] = [1, 2, 3, 4, 5, 6];

export function ParentDashboard({
  store,
  onClose,
  onChangeSessionLen,
  onImportStore,
  onResetAll,
  onSpeakWord,
  onToast,
}: ParentDashboardProps) {
  const [activeChannel, setActiveChannel] = useState<AssessmentChannel>('listening');
  const [wordTab, setWordTab] = useState<'miss' | 'ok'>('miss');
  const [confirmReset, setConfirmReset] = useState(false);
  const fileInputRef = useRef<HTMLInputElement | null>(null);

  const listeningStats = useMemo(() => computeChannelStats(store, 'listening'), [store]);
  const readingStats = useMemo(() => computeChannelStats(store, 'reading'), [store]);
  const cur = activeChannel === 'listening' ? listeningStats : readingStats;
  const camp = useMemo(() => getCampProgress(store.campEnergy ?? 0), [store.campEnergy]);
  const bonfire = useMemo(() => getBonfireStatus(store), [store]);
  const contextCount = Object.keys(store.records.context ?? {}).length;

  const handleCopyMarkdown = async () => {
    const md = buildMarkdownReport(store);
    try {
      await navigator.clipboard.writeText(md);
      onToast('已复制 Markdown 报告到剪贴板！');
    } catch {
      const blob = new Blob([md], { type: 'text/markdown;charset=utf-8' });
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `scott-vocab-report-${new Date().toISOString().slice(0, 10)}.md`;
      a.click();
      URL.revokeObjectURL(url);
      onToast('已下载 Markdown 报告！');
    }
  };

  const handleDownloadMarkdown = () => {
    const md = buildMarkdownReport(store);
    const blob = new Blob([md], { type: 'text/markdown;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `scott-vocab-report-${new Date().toISOString().slice(0, 10)}.md`;
    a.click();
    URL.revokeObjectURL(url);
    onToast('已下载 Markdown 报告！');
  };

  const handleExportJson = () => {
    const json = exportStoreJson(store);
    const blob = new Blob([json], { type: 'application/json;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `scott-block-atlas-backup-${new Date().toISOString().slice(0, 10)}.json`;
    a.click();
    URL.revokeObjectURL(url);
    onToast('已导出 JSON 数据备份！');
  };

  const handleFileChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    e.target.value = '';
    if (!file) return;
    try {
      const text = await file.text();
      const imported = parseImportedStore(text);
      onImportStore(imported);
      onToast('JSON 数据备份已恢复！');
    } catch (err) {
      onToast(err instanceof Error ? err.message : '备份文件解析失败');
    }
  };

  const wordList = wordTab === 'miss' ? cur.missedWords : cur.masteredWords;

  return (
    <section className="pixel-panel space-y-5 p-4 sm:p-6">
      <div className="flex flex-wrap items-center justify-between gap-3 border-b-2 border-[#121a28] pb-3.5">
        <div>
          <h2 className="m-0 text-xl font-black text-white">📊 家长洞察面板（Scott 词汇画像）</h2>
          <p className="mt-1 text-xs text-[#a9bdd4]">
            仅将「首次独立选对 / 进化钻石卡」计入熟练度；已启用 {REGISTERED_PACKS.length} 个词包（共{' '}
            {WORD_BANK.length} 词）
          </p>
          <p className="mt-1 text-xs font-bold text-[#ffe27a]">
            {camp.current.icon} 营地 Lv.{camp.current.level} {camp.current.name}（能量 {camp.energy}）· 🔥 累计探险{' '}
            {bonfire.totalExploredDays} 天 · 🗺️ 语境修补 {contextCount} 句
          </p>
        </div>
        <button
          type="button"
          onClick={onClose}
          className="pixel-btn pixel-btn-slate px-4 py-2 text-xs sm:text-sm"
        >
          返回孩子界面
        </button>
      </div>

      {/* 双频道估算总览 */}
      <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
        <div className="pixel-inset rounded-xl p-4">
          <div className="text-xs font-bold text-[#a9bdd4]">🎧 听力词汇量估算（听音召唤）</div>
          <div className="my-1.5 text-2xl font-black text-[#f6c43c]">
            {listeningStats.totalTested >= 5
              ? `${listeningStats.low} – ${listeningStats.high} 词`
              : '待采样'}
          </div>
          <div className="text-xs text-[#4ce0d2]">
            {listeningStats.totalTested >= 5
              ? `累计独立采样 ${listeningStats.totalTested} 词 · ${listeningStats.confLabel}`
              : `已测 ${listeningStats.totalTested} 词（至少玩 5 词后生成估算）`}
          </div>
        </div>

        <div className="pixel-inset rounded-xl p-4">
          <div className="text-xs font-bold text-[#a9bdd4]">📜 认读词汇量估算（铭文解码）</div>
          <div className="my-1.5 text-2xl font-black text-[#f6c43c]">
            {readingStats.totalTested >= 5
              ? `${readingStats.low} – ${readingStats.high} 词`
              : '待采样'}
          </div>
          <div className="text-xs text-[#4ce0d2]">
            {readingStats.totalTested >= 5
              ? `累计独立采样 ${readingStats.totalTested} 词 · ${readingStats.confLabel}`
              : `已测 ${readingStats.totalTested} 词（至少玩 5 词后生成估算）`}
          </div>
        </div>
      </div>

      {/* 维度切换 */}
      <div className="flex flex-wrap gap-2">
        <button
          type="button"
          onClick={() => setActiveChannel('listening')}
          className={`cursor-pointer rounded-full border-2 px-4 py-1.5 text-xs font-extrabold ${
            activeChannel === 'listening'
              ? 'border-[#fff1b5] bg-[#ffd14d] text-[#241700]'
              : 'border-[#334663] bg-[#172233] text-[#c3d3e6]'
          }`}
        >
          🎧 查看：听力维度详情
        </button>
        <button
          type="button"
          onClick={() => setActiveChannel('reading')}
          className={`cursor-pointer rounded-full border-2 px-4 py-1.5 text-xs font-extrabold ${
            activeChannel === 'reading'
              ? 'border-[#fff1b5] bg-[#ffd14d] text-[#241700]'
              : 'border-[#334663] bg-[#172233] text-[#c3d3e6]'
          }`}
        >
          📜 查看：认读维度详情
        </button>
      </div>

      {/* 通用核心词 vs 兴趣拓展词 */}
      <div className="space-y-2">
        <h3 className="m-0 text-sm font-extrabold text-white">
          通用核心词 vs. 兴趣拓展词（MC / 动物 / 音乐）
        </h3>
        <div className="pixel-inset space-y-2.5 rounded-xl p-4">
          {[
            { label: '通用核心词 (core)', data: cur.core },
            { label: '兴趣拓展词 (interest)', data: cur.interest },
          ].map((row) => {
            const pct = row.data.tested ? Math.round(row.data.rate * 100) : 0;
            return (
              <div
                key={row.label}
                className="grid grid-cols-[135px_1fr_82px] items-center gap-3 text-xs"
              >
                <span className="font-semibold text-[#d7e5f5]">{row.label}</span>
                <div className="h-2.5 overflow-hidden rounded-full bg-[#0e1520]">
                  <div
                    className="h-full rounded-full bg-gradient-to-r from-[#4ce0d2] to-[#58b947]"
                    style={{ width: `${pct}%` }}
                  />
                </div>
                <span className="text-right text-[#a9bdd4]">
                  {row.data.ok}/{row.data.tested} ({pct}%)
                </span>
              </div>
            );
          })}
        </div>
      </div>

      {/* L1-L6 梯度分布 */}
      <div className="space-y-2">
        <h3 className="m-0 text-sm font-extrabold text-white">L1–L6 难度阶梯掌握分布</h3>
        <div className="pixel-inset space-y-2.5 rounded-xl p-4">
          {LEVELS.map((lvl) => {
            const t = cur.tiers[lvl];
            const pct = t.tested && t.rate !== null ? Math.round(t.rate * 100) : 0;
            return (
              <div
                key={lvl}
                className="grid grid-cols-[135px_1fr_82px] items-center gap-3 text-xs"
              >
                <span className="font-semibold text-[#d7e5f5]">
                  {TIER_META[lvl].name}
                </span>
                <div className="h-2.5 overflow-hidden rounded-full bg-[#0e1520]">
                  <div
                    className="h-full rounded-full bg-gradient-to-r from-[#4ce0d2] to-[#58b947]"
                    style={{ width: `${pct}%` }}
                  />
                </div>
                <span className="text-right text-[#a9bdd4]">
                  {t.tested ? `${t.ok}/${t.tested} (${pct}%)` : '未触及'}
                </span>
              </div>
            );
          })}
        </div>
      </div>

      {/* 主题分布 */}
      <div className="space-y-2">
        <h3 className="m-0 text-sm font-extrabold text-white">主题分布</h3>
        <div className="pixel-inset space-y-2.5 rounded-xl p-4">
          {Object.entries(TOPIC_META).map(([key, meta]) => {
            const t = cur.topics[key] ?? { tested: 0, ok: 0, rate: 0 };
            const pct = t.tested ? Math.round(t.rate * 100) : 0;
            return (
              <div
                key={key}
                className="grid grid-cols-[135px_1fr_82px] items-center gap-3 text-xs"
              >
                <span className="font-semibold text-[#d7e5f5]">
                  {meta.emoji} {meta.label}
                </span>
                <div className="h-2.5 overflow-hidden rounded-full bg-[#0e1520]">
                  <div
                    className="h-full rounded-full bg-gradient-to-r from-[#b37feb] to-[#4ce0d2]"
                    style={{ width: `${pct}%` }}
                  />
                </div>
                <span className="text-right text-[#a9bdd4]">
                  {t.tested ? `${t.ok}/${t.tested} (${pct}%)` : '0/0'}
                </span>
              </div>
            );
          })}
        </div>
      </div>

      {/* 词表记录 */}
      <div className="space-y-2">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <h3 className="m-0 text-sm font-extrabold text-white">词表记录（点击单词可听发音）</h3>
          <div className="flex gap-2">
            <button
              type="button"
              onClick={() => setWordTab('miss')}
              className={`cursor-pointer rounded-full border px-3 py-1 text-xs font-bold ${
                wordTab === 'miss'
                  ? 'border-[#4ce0d2] bg-[#4ce0d2]/20 text-[#9ffcf3]'
                  : 'border-[#334663] bg-[#172233] text-[#a9bdd4]'
              }`}
            >
              待巩固 / 扫描词 ({cur.missedWords.length})
            </button>
            <button
              type="button"
              onClick={() => setWordTab('ok')}
              className={`cursor-pointer rounded-full border px-3 py-1 text-xs font-bold ${
                wordTab === 'ok'
                  ? 'border-[#f6c43c] bg-[#f6c43c]/20 text-[#ffe68a]'
                  : 'border-[#334663] bg-[#172233] text-[#a9bdd4]'
              }`}
            >
              已熟练掌握 ({cur.masteredWords.length})
            </button>
          </div>
        </div>

        <div className="pixel-inset max-h-48 overflow-y-auto rounded-xl p-3">
          {wordList.length === 0 ? (
            <div className="py-4 text-center text-xs text-[#a9bdd4]">暂无记录</div>
          ) : (
            <div className="flex flex-wrap gap-1.5">
              {wordList.map((w) => (
                <button
                  key={w.id}
                  type="button"
                  onClick={() => onSpeakWord(w)}
                  className={`cursor-pointer rounded-md border px-2.5 py-1 text-xs font-semibold transition hover:brightness-125 ${
                    wordTab === 'miss'
                      ? 'border-[#4ce0d2]/45 bg-[#4ce0d2]/10 text-[#9ffcf3]'
                      : 'border-[#f6c43c]/45 bg-[#f6c43c]/10 text-[#ffe68a]'
                  }`}
                >
                  L{w.level} {w.word} · {w.zh}
                </button>
              ))}
            </div>
          )}
        </div>
      </div>

      {/* 设置、报告与 JSON 备份恢复 */}
      <div className="pixel-inset space-y-3 rounded-xl p-4 text-xs sm:text-sm">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <label className="flex items-center gap-2 font-bold text-white">
            <span>单局卡片数量：</span>
            <select
              value={store.sessionLen}
              onChange={(e) => {
                const v = Number(e.target.value);
                if (v === 15 || v === 25 || v === 30) onChangeSessionLen(v);
              }}
              className="rounded-md border border-[#4d6485] bg-[#101722] px-2.5 py-1.5 text-xs font-bold text-white sm:text-sm"
            >
              <option value={15}>15 张（每日推荐 · 约 3 分钟）</option>
              <option value={25}>25 张（周末探索 · 约 5 分钟）</option>
              <option value={30}>30 张（加长挑战 · 约 7 分钟）</option>
            </select>
          </label>

          <div className="flex flex-wrap gap-2">
            <button
              type="button"
              onClick={handleCopyMarkdown}
              className="pixel-btn pixel-btn-diamond px-3.5 py-2 text-xs"
            >
              📋 复制 Markdown 报告
            </button>
            <button
              type="button"
              onClick={handleDownloadMarkdown}
              className="pixel-btn pixel-btn-slate px-3.5 py-2 text-xs"
            >
              ⬇️ 下载报告 .md
            </button>
          </div>
        </div>

        <div className="flex flex-wrap items-center justify-between gap-2 border-t border-white/10 pt-3">
          <div className="flex flex-wrap gap-2">
            <button
              type="button"
              onClick={handleExportJson}
              className="pixel-btn pixel-btn-green px-3.5 py-2 text-xs"
            >
              💾 导出 JSON 备份
            </button>
            <button
              type="button"
              onClick={() => fileInputRef.current?.click()}
              className="pixel-btn pixel-btn-wood px-3.5 py-2 text-xs"
            >
              📂 导入 JSON 恢复
            </button>
            <input
              ref={fileInputRef}
              type="file"
              accept="application/json,.json"
              className="hidden"
              onChange={handleFileChange}
            />
          </div>

          {!confirmReset ? (
            <button
              type="button"
              onClick={() => setConfirmReset(true)}
              className="pixel-btn pixel-btn-slate px-3.5 py-2 text-xs"
            >
              🗑️ 清空记录
            </button>
          ) : (
            <div className="flex items-center gap-2 rounded-lg border border-amber-400/50 bg-amber-950/50 px-3 py-1.5">
              <span className="text-xs font-bold text-amber-200">确认清空全部记录？</span>
              <button
                type="button"
                onClick={() => {
                  onResetAll();
                  setConfirmReset(false);
                }}
                className="pixel-btn pixel-btn-wood px-2.5 py-1 text-xs"
              >
                确定清空
              </button>
              <button
                type="button"
                onClick={() => setConfirmReset(false)}
                className="pixel-btn pixel-btn-slate px-2.5 py-1 text-xs"
              >
                取消
              </button>
            </div>
          )}
        </div>
      </div>
    </section>
  );
}
