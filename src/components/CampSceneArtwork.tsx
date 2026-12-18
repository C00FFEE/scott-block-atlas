import { useEffect, useState } from 'react';
import { CAMP_LEVELS } from '../data/campLevels';

interface CampSceneArtworkProps {
  level: number;
  wonderStars: number;
  isLitToday: boolean;
  levelName: string;
}

/**
 * 营地实景像素画布：
 * 优先渲染对应等级的 16-bit 像素全景插画（public/images/camp/lv{level}.jpg），
 * 若高阶图片尚未配齐则优雅回退至高清渐层星夜舞台，并与今日篝火状态联动显示暖光徽章。
 */
export function CampSceneArtwork({
  level,
  wonderStars,
  isLitToday,
  levelName,
}: CampSceneArtworkProps) {
  const tier = CAMP_LEVELS.find((t) => t.level === level) ?? CAMP_LEVELS[0];
  const [imgFailed, setImgFailed] = useState(false);

  useEffect(() => {
    setImgFailed(false);
  }, [tier.imageUrl]);

  return (
    <div className="relative h-full w-full overflow-hidden bg-[#0e192a]">
      {!imgFailed ? (
        <img
          src={tier.imageUrl}
          alt={`Lv.${level} ${levelName} 营地全景`}
          onError={() => setImgFailed(true)}
          className="h-full w-full object-cover object-center transition-transform duration-500 group-hover:scale-105"
        />
      ) : (
        <div
          className={`flex h-full w-full flex-col items-center justify-center bg-gradient-to-br ${tier.accentGradient} p-6 text-center`}
        >
          <div className="text-5xl drop-shadow-[0_6px_12px_rgba(0,0,0,0.45)]">{tier.icon}</div>
          <div className="title-stroke mt-2 text-base font-black text-[#ffd95a]">
            Lv.{tier.level} {tier.name}
          </div>
          <div className="mt-1 text-xs text-[#cfe0f5]">{tier.description}</div>
        </div>
      )}

      {/* 左侧渐变融合蒙层，消除硬切边 */}
      <div className="pointer-events-none absolute inset-0 hidden bg-gradient-to-r from-[#202c3e]/80 via-transparent to-transparent md:block" />
      <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-[#0c121c]/75 via-transparent to-transparent" />

      {/* 满级奇观星徽展示 */}
      {wonderStars > 0 && (
        <div className="pointer-events-none absolute top-2.5 right-2.5 rounded-full border border-[#ffd14d]/65 bg-[#0c121c]/80 px-2.5 py-0.5 text-[11px] font-black text-[#ffd95a] shadow">
          ✨ 奇观星徽 ×{wonderStars}
        </div>
      )}

      {/* 今日篝火状态小光晕徽标 + 蓝图入口提示 */}
      <div className="pointer-events-none absolute right-2.5 bottom-2.5 left-2.5 flex items-center justify-between gap-2">
        <span
          className={`inline-flex items-center gap-1 rounded-full border px-2.5 py-0.5 text-[11px] font-extrabold shadow ${
            isLitToday
              ? 'border-[#ffb703]/70 bg-[#5c2808]/85 text-[#ffe399]'
              : 'border-white/20 bg-[#0c121c]/80 text-[#cbd5e1]'
          }`}
        >
          <span>{isLitToday ? '🔥' : '🪵'}</span>
          <span>{isLitToday ? '篝火燃起' : '篝火待燃'}</span>
        </span>

        <span className="inline-flex items-center gap-1 rounded-full border border-white/25 bg-[#0c121c]/85 px-3 py-1 text-[11px] font-extrabold text-[#ffe27a] shadow">
          <span>📐</span>
          <span>查看建造蓝图</span>
        </span>
      </div>
    </div>
  );
}
