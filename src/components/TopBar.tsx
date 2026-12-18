import { PixelCompassBlock } from './PixelArtwork';

interface TopBarProps {
  muted: boolean;
  onToggleMute: () => void;
  onOpenCamp: () => void;
  onOpenParentGate: () => void;
}

export function TopBar({
  muted,
  onToggleMute,
  onOpenCamp,
  onOpenParentGate,
}: TopBarProps) {
  return (
    <header className="pixel-panel mb-4 flex items-center justify-between gap-3 px-3.5 py-2.5 sm:px-5">
      <div className="flex items-center gap-3 min-w-0">
        <PixelCompassBlock size={40} />
        <div className="min-w-0">
          <div className="title-stroke truncate text-lg font-black tracking-wide text-white sm:text-xl">
            方块炫卡图鉴
          </div>
          <div className="truncate text-xs font-medium text-[#a9bdd4]">
            Scott&apos;s Block Atlas · 零压力探索模式
          </div>
        </div>
      </div>

      <div className="flex shrink-0 items-center gap-2">
        <button
          type="button"
          onClick={onToggleMute}
          className={`pixel-btn px-3 py-2 text-xs sm:text-sm ${
            muted ? 'pixel-btn-slate' : 'pixel-btn-green'
          }`}
          title="开关音效"
        >
          <span>{muted ? '🔇' : '🔊'}</span>
          <span className="hidden sm:inline">{muted ? '静音' : '音效开'}</span>
        </button>

        <button
          type="button"
          onClick={onOpenCamp}
          className="pixel-btn pixel-btn-wood px-3 py-2 text-xs sm:text-sm"
        >
          <span>📖</span>
          <span>图鉴</span>
        </button>

        <button
          type="button"
          onClick={onOpenParentGate}
          className="pixel-btn pixel-btn-slate px-2.5 py-2 text-xs opacity-70 hover:opacity-100"
          title="家长洞察面板"
          aria-label="家长洞察面板"
        >
          ⚙️
        </button>
      </div>
    </header>
  );
}
