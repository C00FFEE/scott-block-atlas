import { useState } from 'react';
import { CAMP_LEVELS, getCampProgress, type CampLevelDef } from '../data/campLevels';

interface CampBlueprintModalProps {
  open: boolean;
  campEnergy: number;
  onClose: () => void;
}

export function CampBlueprintModal({ open, campEnergy, onClose }: CampBlueprintModalProps) {
  const [failedLevels, setFailedLevels] = useState<Record<number, boolean>>({});
  const [previewTier, setPreviewTier] = useState<CampLevelDef | null>(null);

  if (!open) return null;

  const progress = getCampProgress(campEnergy);

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 p-3 backdrop-blur-xs sm:p-5"
      onClick={onClose}
    >
      <div
        onClick={(e) => e.stopPropagation()}
        className="pixel-panel flex max-h-[88dvh] w-full max-w-4xl flex-col overflow-hidden p-4 sm:p-6"
      >
        {/* 头部标题 */}
        <div className="flex items-center justify-between gap-3 border-b-2 border-[#121a28] pb-3">
          <div>
            <h3 className="title-stroke m-0 text-lg font-black text-[#ffd95a] sm:text-2xl">
              📐 方块营地 10 级建造蓝图
            </h3>
            <p className="mt-0.5 text-xs text-[#a9bdd4] sm:text-sm">
              当前能量 <strong className="text-[#4ce0d2]">{progress.energy}</strong> ·{' '}
              {progress.next
                ? `再攒 ${progress.tierSpan - progress.energyIntoTier} 能量解锁「Lv.${progress.next.level} ${progress.next.name}」`
                : `已满级！已点亮 ${progress.wonderStars} 颗奇观星徽`}
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="pixel-btn pixel-btn-wood px-3.5 py-1.5 text-sm"
            aria-label="关闭蓝图"
          >
            ✕
          </button>
        </div>

        {/* 16:9 实景大图画廊网格（外层独立滚动容器，防止 Grid 卡片被 Flex 压缩裁切） */}
        <div className="mt-4 min-h-0 flex-1 overflow-y-auto pr-1">
          <div className="grid grid-cols-1 gap-4 pb-2 sm:grid-cols-2">
          {CAMP_LEVELS.map((tier) => {
            const isCurrent = tier.level === progress.current.level;
            const isUnlocked = progress.energy >= tier.minEnergy;
            const hasImage = !failedLevels[tier.level];

            return (
              <div
                key={tier.level}
                onClick={() => {
                  if (hasImage && isUnlocked) setPreviewTier(tier);
                }}
                className={`group overflow-hidden rounded-2xl border-2 transition ${
                  hasImage && isUnlocked ? 'cursor-pointer' : ''
                } ${
                  isCurrent
                    ? 'border-[#ffd14d] bg-[#2a251a] shadow-[0_0_18px_rgba(255,209,77,0.28)]'
                    : isUnlocked
                      ? 'border-[#4ce0d2]/55 bg-[#182738] hover:border-[#4ce0d2]'
                      : 'border-[#253247] bg-[#121a28]/90'
                }`}
              >
                {/* 16:9 像素实景插画预览 */}
                <div className="relative aspect-video w-full overflow-hidden bg-[#0e192a]">
                  {hasImage ? (
                    <img
                      src={tier.imageUrl}
                      alt={`Lv.${tier.level} ${tier.name}`}
                      onError={() =>
                        setFailedLevels((prev) => ({ ...prev, [tier.level]: true }))
                      }
                      className={`h-full w-full object-cover transition duration-300 ${
                        isUnlocked
                          ? 'group-hover:scale-105'
                          : 'brightness-[0.38] saturate-50'
                      }`}
                    />
                  ) : (
                    <div
                      className={`flex h-full w-full flex-col items-center justify-center bg-gradient-to-br ${tier.accentGradient} p-4 text-center ${
                        isUnlocked ? '' : 'opacity-55'
                      }`}
                    >
                      <span className="text-4xl drop-shadow">{tier.icon}</span>
                      <span className="mt-1.5 text-xs font-extrabold text-white/80">
                        {isUnlocked ? '建造原画即将送达' : `解锁要求：${tier.minEnergy} 能量`}
                      </span>
                    </div>
                  )}

                  {/* 左上角等级标签 */}
                  <div className="absolute top-2.5 left-2.5 rounded-md border border-black/60 bg-[#0c121c]/80 px-2.5 py-0.5 text-xs font-black text-white">
                    {tier.icon} Lv.{tier.level}
                  </div>

                  {/* 右上角建造状态 */}
                  <div
                    className={`absolute top-2.5 right-2.5 rounded-full px-2.5 py-0.5 text-[11px] font-extrabold shadow ${
                      isCurrent
                        ? 'bg-[#ffd14d] text-[#241700]'
                        : isUnlocked
                          ? 'bg-[#58b947] text-white'
                          : 'border border-white/20 bg-[#0c121c]/85 text-[#cbd5e1]'
                    }`}
                  >
                    {isCurrent
                      ? '★ 当前基地'
                      : isUnlocked
                        ? '✓ 已建成'
                        : `🔒 ${tier.minEnergy} 能量`}
                  </div>

                  {hasImage && isUnlocked && (
                    <div className="pointer-events-none absolute right-2.5 bottom-2 rounded-full bg-black/65 px-2.5 py-0.5 text-[10px] font-bold text-[#9ffcf3] opacity-0 transition group-hover:opacity-100">
                      🔍 点击查看大图
                    </div>
                  )}
                </div>

                {/* 底部文字描述 */}
                <div className="p-3">
                  <div className="flex items-center justify-between gap-2">
                    <h4
                      className={`m-0 text-sm font-black sm:text-base ${
                        isUnlocked ? 'text-white' : 'text-[#8ea3be]'
                      }`}
                    >
                      {tier.name}
                    </h4>
                    <span className="text-[11px] font-bold text-[#a9bdd4]">
                      门槛 {tier.minEnergy}
                    </span>
                  </div>
                  <p className="mt-1 m-0 text-xs leading-relaxed text-[#a9bdd4]">
                    {tier.description}
                  </p>
                </div>
              </div>
            );
          })}
          </div>
        </div>
      </div>

      {/* 全屏放大欣赏已建成原画 */}
      {previewTier && (
        <div
          className="fixed inset-0 z-60 flex items-center justify-center bg-black/90 p-4"
          onClick={(e) => {
            e.stopPropagation();
            setPreviewTier(null);
          }}
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="pixel-panel w-full max-w-3xl overflow-hidden p-3 sm:p-4"
          >
            <img
              src={previewTier.imageUrl}
              alt={previewTier.name}
              className="aspect-video w-full rounded-xl object-cover"
            />
            <div className="mt-3 flex items-center justify-between gap-3">
              <div>
                <div className="text-base font-black text-[#ffd95a] sm:text-lg">
                  {previewTier.icon} Lv.{previewTier.level} {previewTier.name}
                </div>
                <div className="text-xs text-[#a9bdd4]">{previewTier.description}</div>
              </div>
              <button
                type="button"
                onClick={() => setPreviewTier(null)}
                className="pixel-btn pixel-btn-slate px-4 py-1.5 text-xs sm:text-sm"
              >
                关闭预览
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
