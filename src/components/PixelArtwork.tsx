import type { ReactElement } from 'react';
import type { WordEntry } from '../types/atlas';

/** 左上角草方块 + 像素指南针 Logo */
export function PixelCompassBlock({ size = 40 }: { size?: number }) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 32 32"
      className="shrink-0 drop-shadow-[0_3px_0_#0c121c]"
      shapeRendering="crispEdges"
      aria-hidden="true"
    >
      {/* 外框 */}
      <rect x="2" y="2" width="28" height="28" rx="4" fill="#0c121c" />
      {/* 草方块顶部 */}
      <rect x="4" y="4" width="24" height="10" fill="#58b947" />
      <rect x="4" y="4" width="24" height="3" fill="#7be05e" />
      <rect x="6" y="12" width="4" height="3" fill="#58b947" />
      <rect x="14" y="12" width="5" height="4" fill="#58b947" />
      <rect x="22" y="12" width="4" height="3" fill="#58b947" />
      {/* 泥土下半部分 */}
      <rect x="4" y="14" width="24" height="14" fill="#8b5a2b" />
      <rect x="7" y="17" width="3" height="3" fill="#6b4222" />
      <rect x="19" y="19" width="4" height="3" fill="#6b4222" />
      <rect x="12" y="22" width="3" height="3" fill="#a87143" />
      {/* 右下角指南针徽章 */}
      <rect x="16" y="16" width="13" height="13" rx="2" fill="#0c121c" />
      <rect x="17" y="17" width="11" height="11" rx="2" fill="#f6c43c" />
      <rect x="19" y="19" width="7" height="7" fill="#bdfaf4" />
      <rect x="22" y="20" width="2" height="2" fill="#e85d5d" />
      <rect x="21" y="22" width="2" height="2" fill="#1d8f86" />
      <rect x="20" y="23" width="2" height="2" fill="#1d8f86" />
    </svg>
  );
}

/** 听音召唤模式插画：像素耳机 + 发光声波 + 音符 + A/B/C 方块 */
export function PixelListeningArt() {
  return (
    <svg
      viewBox="0 0 180 130"
      className="h-32 w-44 sm:h-36 sm:w-48 drop-shadow-[0_6px_12px_rgba(0,0,0,0.35)]"
      shapeRendering="crispEdges"
      aria-hidden="true"
    >
      {/* 漂浮 A 方块 */}
      <g>
        <rect x="18" y="16" width="22" height="22" rx="3" fill="#0c121c" />
        <rect x="20" y="18" width="18" height="18" rx="2" fill="#e56353" />
        <text x="29" y="32" textAnchor="middle" fill="#fff" fontSize="13" fontWeight="900">
          A
        </text>
      </g>
      {/* 漂浮 B 方块 */}
      <g>
        <rect x="12" y="84" width="22" height="22" rx="3" fill="#0c121c" />
        <rect x="14" y="86" width="18" height="18" rx="2" fill="#f6c43c" />
        <text x="23" y="100" textAnchor="middle" fill="#241700" fontSize="13" fontWeight="900">
          B
        </text>
      </g>
      {/* 漂浮 C 方块 */}
      <g>
        <rect x="144" y="82" width="22" height="22" rx="3" fill="#0c121c" />
        <rect x="146" y="84" width="18" height="18" rx="2" fill="#4ce0d2" />
        <text x="155" y="98" textAnchor="middle" fill="#082a2c" fontSize="13" fontWeight="900">
          C
        </text>
      </g>
      {/* 彩色音符 */}
      <g fill="#ffd14d">
        <rect x="134" y="16" width="12" height="4" />
        <rect x="134" y="20" width="3" height="12" />
        <rect x="143" y="20" width="3" height="10" />
        <rect x="130" y="29" width="6" height="5" />
        <rect x="140" y="27" width="6" height="5" />
      </g>
      <g fill="#b37feb">
        <rect x="158" y="42" width="3" height="12" />
        <rect x="158" y="40" width="8" height="4" />
        <rect x="154" y="51" width="6" height="5" />
      </g>
      <g fill="#7be05e">
        <rect x="16" y="54" width="3" height="11" />
        <rect x="16" y="52" width="7" height="4" />
        <rect x="12" y="62" width="6" height="5" />
      </g>

      {/* 像素头戴式耳机 */}
      {/* 头梁外框 */}
      <rect x="54" y="18" width="72" height="8" fill="#0c121c" />
      <rect x="48" y="24" width="84" height="8" fill="#0c121c" />
      <rect x="44" y="32" width="12" height="34" fill="#0c121c" />
      <rect x="124" y="32" width="12" height="34" fill="#0c121c" />
      {/* 头梁内色 */}
      <rect x="56" y="20" width="68" height="6" fill="#4ce0d2" />
      <rect x="50" y="26" width="80" height="6" fill="#2e8fa3" />
      <rect x="47" y="32" width="7" height="30" fill="#2e8fa3" />
      <rect x="126" y="32" width="7" height="30" fill="#2e8fa3" />
      {/* 左耳罩 */}
      <rect x="38" y="56" width="24" height="44" rx="4" fill="#0c121c" />
      <rect x="41" y="59" width="12" height="38" fill="#4ce0d2" />
      <rect x="53" y="62" width="7" height="32" fill="#20455e" />
      <rect x="43" y="65" width="4" height="22" fill="#a8fff6" />
      {/* 右耳罩 */}
      <rect x="118" y="56" width="24" height="44" rx="4" fill="#0c121c" />
      <rect x="127" y="59" width="12" height="38" fill="#4ce0d2" />
      <rect x="120" y="62" width="7" height="32" fill="#20455e" />
      <rect x="133" y="65" width="4" height="22" fill="#a8fff6" />

      {/* 中央发光声波 */}
      <rect x="70" y="70" width="5" height="16" fill="#7cfef0" />
      <rect x="79" y="60" width="5" height="36" fill="#ffffff" />
      <rect x="88" y="52" width="5" height="52" fill="#7cfef0" />
      <rect x="97" y="62" width="5" height="32" fill="#ffffff" />
      <rect x="106" y="72" width="5" height="12" fill="#7cfef0" />
    </svg>
  );
}

/** 剧情语境修补模式插画：像素冒险地图 + 发光句块 + 魔法羽毛笔 */
export function PixelContextArt() {
  return (
    <svg
      viewBox="0 0 180 130"
      className="h-32 w-44 sm:h-36 sm:w-48 drop-shadow-[0_6px_12px_rgba(0,0,0,0.35)]"
      shapeRendering="crispEdges"
      aria-hidden="true"
    >
      {/* 漂浮星光 */}
      <rect x="20" y="20" width="5" height="5" fill="#7be05e" />
      <rect x="152" y="18" width="6" height="6" fill="#ffd14d" />
      <rect x="156" y="88" width="5" height="5" fill="#4ce0d2" />
      <rect x="16" y="92" width="5" height="5" fill="#a8ffcf" />

      {/* 像素折叠冒险地图底板 */}
      <rect x="34" y="22" width="112" height="74" rx="4" fill="#0c121c" />
      <rect x="38" y="26" width="34" height="66" fill="#ebd2a0" />
      <rect x="72" y="28" width="36" height="64" fill="#dfc083" />
      <rect x="108" y="26" width="34" height="66" fill="#ebd2a0" />

      {/* 地图上的绿草地、小河与虚线路线 */}
      <rect x="44" y="34" width="22" height="16" fill="#58b947" />
      <rect x="114" y="64" width="20" height="16" fill="#58b947" />
      <rect x="74" y="34" width="8" height="50" fill="#4ce0d2" opacity="0.7" />
      <rect x="52" y="58" width="8" height="4" fill="#c94a38" />
      <rect x="66" y="54" width="8" height="4" fill="#c94a38" />
      <rect x="86" y="50" width="8" height="4" fill="#c94a38" />
      <rect x="100" y="46" width="8" height="4" fill="#c94a38" />

      {/* 右上角宝箱X标记 */}
      <rect x="118" y="36" width="4" height="4" fill="#c94a38" />
      <rect x="126" y="36" width="4" height="4" fill="#c94a38" />
      <rect x="122" y="40" width="4" height="4" fill="#c94a38" />
      <rect x="118" y="44" width="4" height="4" fill="#c94a38" />
      <rect x="126" y="44" width="4" height="4" fill="#c94a38" />

      {/* 底部发光语境修补槽 */}
      <rect x="28" y="96" width="124" height="24" rx="5" fill="#0c121c" />
      <rect x="31" y="99" width="118" height="18" rx="3" fill="#123828" />
      <text x="53" y="112" textAnchor="middle" fill="#d7f7e4" fontSize="10" fontWeight="800">
        The fox
      </text>
      <rect x="77" y="102" width="28" height="12" rx="2" fill="#4ce0d2" />
      <text x="91" y="111" textAnchor="middle" fill="#062928" fontSize="9" fontWeight="900">
        ____
      </text>
      <text x="126" y="112" textAnchor="middle" fill="#d7f7e4" fontSize="10" fontWeight="800">
        fast.
      </text>
    </svg>
  );
}

/** 底部炫卡堆叠像素小徽章 */
export function PixelCardStackIcon() {
  return (
    <svg width="36" height="32" viewBox="0 0 36 32" shapeRendering="crispEdges" aria-hidden="true">
      <rect x="2" y="6" width="16" height="22" rx="2" fill="#0c121c" />
      <rect x="4" y="8" width="12" height="18" fill="#4ce0d2" />
      <rect x="10" y="3" width="16" height="22" rx="2" fill="#0c121c" />
      <rect x="12" y="5" width="12" height="18" fill="#b37feb" />
      <rect x="18" y="6" width="16" height="22" rx="2" fill="#0c121c" />
      <rect x="20" y="8" width="12" height="18" fill="#f6c43c" />
      <rect x="24" y="13" width="4" height="6" fill="#ffffff" />
    </svg>
  );
}

/** 精选代表词的高精像素 SVG 贴图（若词包有自定义 imageUrl 优先展示 imageUrl） */
function renderFeaturedPixelSvg(id: string, sizeClass: string): ReactElement | null {
  switch (id) {
    case 'diamond':
      return (
        <svg viewBox="0 0 32 32" className={sizeClass} shapeRendering="crispEdges">
          <rect x="10" y="4" width="12" height="2" fill="#0c121c" />
          <rect x="6" y="6" width="20" height="4" fill="#13847f" />
          <rect x="4" y="10" width="24" height="8" fill="#4ce0d2" />
          <rect x="6" y="18" width="20" height="4" fill="#25b8af" />
          <rect x="10" y="22" width="12" height="4" fill="#13847f" />
          <rect x="10" y="7" width="10" height="3" fill="#bffef8" />
          <rect x="8" y="10" width="6" height="6" fill="#e6fffc" />
          <rect x="16" y="12" width="6" height="6" fill="#7cfef0" />
        </svg>
      );
    case 'wolf':
      return (
        <svg viewBox="0 0 32 32" className={sizeClass} shapeRendering="crispEdges">
          {/* 耳朵 */}
          <rect x="6" y="4" width="5" height="6" fill="#5e6b7c" />
          <rect x="21" y="4" width="5" height="6" fill="#5e6b7c" />
          {/* 头部 */}
          <rect x="6" y="8" width="20" height="16" fill="#8b9bb0" />
          <rect x="8" y="10" width="16" height="12" fill="#cfd8e3" />
          {/* 眼睛 */}
          <rect x="10" y="13" width="3" height="3" fill="#0c121c" />
          <rect x="19" y="13" width="3" height="3" fill="#0c121c" />
          <rect x="10" y="13" width="1" height="1" fill="#ffffff" />
          <rect x="19" y="13" width="1" height="1" fill="#ffffff" />
          {/* 鼻吻与红项圈 */}
          <rect x="12" y="17" width="8" height="6" fill="#eef3f8" />
          <rect x="14" y="18" width="4" height="2" fill="#1b2230" />
          <rect x="9" y="24" width="14" height="3" fill="#e04f4f" />
        </svg>
      );
    case 'obsidian':
      return (
        <svg viewBox="0 0 32 32" className={sizeClass} shapeRendering="crispEdges">
          <rect x="4" y="4" width="24" height="24" fill="#120b24" />
          <rect x="6" y="6" width="20" height="20" fill="#251845" />
          <rect x="8" y="8" width="5" height="5" fill="#4f338c" />
          <rect x="18" y="10" width="6" height="4" fill="#3a236b" />
          <rect x="10" y="18" width="5" height="5" fill="#7444b5" />
          <rect x="19" y="19" width="4" height="4" fill="#170f2e" />
        </svg>
      );
    case 'portal':
      return (
        <svg viewBox="0 0 32 32" className={sizeClass} shapeRendering="crispEdges">
          <rect x="5" y="3" width="22" height="26" fill="#1b1033" />
          <rect x="9" y="7" width="14" height="18" fill="#8b42f5" />
          <rect x="11" y="9" width="10" height="14" fill="#c77dff" />
          <rect x="13" y="12" width="6" height="8" fill="#f3d5ff" />
        </svg>
      );
    case 'furnace':
      return (
        <svg viewBox="0 0 32 32" className={sizeClass} shapeRendering="crispEdges">
          <rect x="4" y="4" width="24" height="24" fill="#5e646e" />
          <rect x="6" y="6" width="20" height="8" fill="#7c8490" />
          <rect x="9" y="9" width="14" height="4" fill="#23272e" />
          <rect x="9" y="17" width="14" height="9" fill="#23272e" />
          <rect x="11" y="20" width="10" height="6" fill="#ff7b1c" />
          <rect x="13" y="22" width="6" height="4" fill="#ffd14d" />
        </svg>
      );
    default:
      return null;
  }
}

interface WordVisualProps {
  word: WordEntry;
  size?: 'sm' | 'md' | 'lg';
}

export function WordVisual({ word, size = 'md' }: WordVisualProps) {
  const imgSizeClass =
    size === 'lg' ? 'w-20 h-20 sm:w-24 sm:h-24' : size === 'sm' ? 'w-7 h-7' : 'w-14 h-14';
  const emojiSizeClass =
    size === 'lg'
      ? 'text-6xl sm:text-7xl'
      : size === 'sm'
        ? 'text-2xl leading-none'
        : 'text-4xl sm:text-5xl leading-none';

  if (word.imageUrl) {
    return (
      <img
        src={word.imageUrl}
        alt={word.word}
        className={`${imgSizeClass} object-contain [image-rendering:pixelated] drop-shadow-[0_4px_6px_rgba(0,0,0,0.4)]`}
      />
    );
  }

  const featured = renderFeaturedPixelSvg(word.id, imgSizeClass);
  if (featured) {
    return (
      <div className="flex items-center justify-center drop-shadow-[0_4px_6px_rgba(0,0,0,0.38)]">
        {featured}
      </div>
    );
  }

  return (
    <span
      className={`${emojiSizeClass} inline-flex items-center justify-center drop-shadow-[0_3px_4px_rgba(0,0,0,0.35)]`}
      role="img"
      aria-label={word.zh}
    >
      {word.icon}
    </span>
  );
}
