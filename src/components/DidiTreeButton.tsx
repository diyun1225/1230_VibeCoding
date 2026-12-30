import {SafeImage} from './SafeImage';

export type TreeDrawPhase = 'idle' | 'shaking' | 'paused' | 'spitting' | 'expanding';

interface DidiTreeButtonProps {
  logoSrc: string;
  drawPhase: TreeDrawPhase;
  onDrawFortune: () => void;
}

/**
 * Interactive DIDI-TREE masthead crest that wobbles, pauses, spits out a blank
 * cream-white fortune slip along a parabolic arc, and unfolds it before opening the modal.
 * Surrounding layout never shifts during the animation.
 */
export function DidiTreeButton({
  logoSrc,
  drawPhase,
  onDrawFortune,
}: DidiTreeButtonProps) {
  const isBusy = drawPhase !== 'idle';
  const showSlip = drawPhase === 'spitting' || drawPhase === 'expanding';

  const treeMotionClass =
    drawPhase === 'shaking'
      ? 'animate-tree-shake'
      : drawPhase === 'idle'
        ? 'animate-tree-nudge group-hover:animate-none'
        : '';

  return (
    <button
      type="button"
      onClick={onDrawFortune}
      disabled={isBusy}
      aria-label="預測學術命運"
      title="預測學術命運"
      className={`group relative flex flex-col items-center justify-between pt-0.5 rounded-xs overflow-visible focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-journal-blue dark:focus-visible:outline-dark-blue ${
        isBusy ? 'cursor-wait' : 'cursor-pointer'
      }`}
    >
      <div className="relative w-[68px] h-[68px] sm:w-[100px] sm:h-[100px] overflow-visible">
        <div
          className={`w-full h-full overflow-hidden transition-transform duration-150 ${
            isBusy ? '' : 'group-hover:scale-105'
          } ${treeMotionClass}`}
          style={{transformOrigin: 'center bottom'}}
        >
          <SafeImage
            src={logoSrc}
            alt="戴眼鏡看書的搞笑大樹徽章"
            fallbackTitle="TREE"
            className="w-full h-full object-contain mix-blend-multiply dark:mix-blend-screen dark:invert"
          />
        </div>

        {/* Blank cream-white fortune slip ejected from the tree's mouth (top: 59%, left: 50%) */}
        {showSlip && (
          <div
            aria-hidden="true"
            className="ny-fortune-slip pointer-events-none absolute left-[50%] top-[59%] z-40 w-[34px] h-[54px] sm:w-[44px] sm:h-[68px] bg-[#faf7f0] border border-[#1f2328] shadow-[0_3px_10px_rgba(0,0,0,0.22)] flex flex-col justify-between p-1.5 sm:p-2 animate-slip-spit-expand"
          >
            {/* Subtle folded-paper crease & blank academic margins — reveals zero fortune info */}
            <span className="block w-full border-t border-[#1f2328]/25" />
            <span className="block w-3/4 mx-auto border-t border-dashed border-[#1f2328]/20" />
            <span className="block w-full border-t border-[#1f2328]/25" />
          </div>
        )}
      </div>

      <span className="mt-1 text-[10px] sm:text-[13px] font-bold tracking-[0.14em] text-journal-orange dark:text-dark-orange whitespace-nowrap group-hover:underline">
        DIDI-TREE
      </span>
    </button>
  );
}
