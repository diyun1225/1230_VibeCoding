import {useEffect, useMemo, useRef, useState} from 'react';
import {X} from 'lucide-react';
import type {WishItem} from '../data/wishes';

export interface FlyingWishAnim {
  key: number;
  startX: number;
  startY: number;
  wishId: string;
}

interface FloatingWishesLayerProps {
  wishes: readonly WishItem[];
  activeWishId: string | null;
  highlightedWishId: string | null;
  flyingWish: FlyingWishAnim | null;
  onSelectWish: (wishId: string) => void;
  onCloseWish: () => void;
  onFlyingComplete: () => void;
}

interface StarMotionConfig {
  /** Normalized initial position across entire viewport (0..1) */
  initX: number;
  initY: number;
  /** Slow drift speed in pixels per second (diagonal, varied directions) */
  vx: number;
  vy: number;
  /** Gentle perpendicular sinusoidal curve amplitude (px) & frequency (rad/s) */
  swayAmp: number;
  swayFreq: number;
  phase: number;
  /** Visual star size in px */
  size: number;
  /** Base translucent opacity so text underneath stays effortless to read */
  baseOpacity: number;
  twinkleSec: number;
  twinkleDelay: number;
}

const DESKTOP_CONFIGS: readonly StarMotionConfig[] = [
  {initX: 0.14, initY: 0.18, vx: 9.5, vy: 5.2, swayAmp: 14, swayFreq: 0.34, phase: 0.4, size: 17, baseOpacity: 0.62, twinkleSec: 5.6, twinkleDelay: -1.2},
  {initX: 0.42, initY: 0.27, vx: -7.2, vy: 6.4, swayAmp: 18, swayFreq: 0.28, phase: 1.7, size: 15, baseOpacity: 0.48, twinkleSec: 6.9, twinkleDelay: -3.4},
  {initX: 0.72, initY: 0.14, vx: -8.6, vy: -4.8, swayAmp: 12, swayFreq: 0.41, phase: 2.9, size: 18, baseOpacity: 0.56, twinkleSec: 4.9, twinkleDelay: -0.6},
  {initX: 0.88, initY: 0.44, vx: -6.4, vy: 7.8, swayAmp: 16, swayFreq: 0.31, phase: 4.1, size: 14, baseOpacity: 0.64, twinkleSec: 7.3, twinkleDelay: -4.2},
  {initX: 0.58, initY: 0.56, vx: 8.1, vy: -6.2, swayAmp: 20, swayFreq: 0.26, phase: 5.2, size: 19, baseOpacity: 0.45, twinkleSec: 5.8, twinkleDelay: -2.1},
  {initX: 0.27, initY: 0.68, vx: 6.8, vy: -7.5, swayAmp: 15, swayFreq: 0.37, phase: 0.9, size: 13, baseOpacity: 0.52, twinkleSec: 6.3, twinkleDelay: -5.0},
  {initX: 0.08, initY: 0.82, vx: 10.2, vy: -5.4, swayAmp: 13, swayFreq: 0.33, phase: 3.5, size: 16, baseOpacity: 0.6, twinkleSec: 5.2, twinkleDelay: -1.9},
  {initX: 0.79, initY: 0.84, vx: -9.1, vy: -6.9, swayAmp: 17, swayFreq: 0.29, phase: 2.2, size: 15, baseOpacity: 0.54, twinkleSec: 6.7, twinkleDelay: -2.8},
];

const MOBILE_CONFIGS: readonly StarMotionConfig[] = [
  {initX: 0.16, initY: 0.2, vx: 6.4, vy: 4.2, swayAmp: 11, swayFreq: 0.35, phase: 0.6, size: 15, baseOpacity: 0.55, twinkleSec: 5.8, twinkleDelay: -1.5},
  {initX: 0.74, initY: 0.32, vx: -5.8, vy: 4.8, swayAmp: 12, swayFreq: 0.3, phase: 2.1, size: 14, baseOpacity: 0.48, twinkleSec: 6.6, twinkleDelay: -3.1},
  {initX: 0.36, initY: 0.58, vx: 5.2, vy: -4.6, swayAmp: 10, swayFreq: 0.38, phase: 3.8, size: 13, baseOpacity: 0.46, twinkleSec: 5.4, twinkleDelay: -0.9},
  {initX: 0.82, initY: 0.74, vx: -6.1, vy: -3.9, swayAmp: 12, swayFreq: 0.32, phase: 5.0, size: 15, baseOpacity: 0.52, twinkleSec: 6.9, twinkleDelay: -2.4},
  {initX: 0.22, initY: 0.86, vx: 5.5, vy: -4.4, swayAmp: 9, swayFreq: 0.4, phase: 1.4, size: 13, baseOpacity: 0.5, twinkleSec: 6.1, twinkleDelay: -4.0},
];

interface LiveStarState {
  x: number;
  y: number;
  t: number;
}

const WRAP_PAD = 34;

function ChampagneStarIcon({size, isHighlighted}: {size: number; isHighlighted: boolean}) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="none"
      aria-hidden="true"
      className={`block transition-transform duration-300 ${isHighlighted ? 'scale-125' : ''}`}
    >
      <path
        d="M12 1.8L14.2 9.4L21.8 11.8L14.2 14.2L12 21.8L9.8 14.2L2.2 11.8L9.8 9.4L12 1.8Z"
        fill="currentColor"
      />
      <circle cx="12" cy="11.8" r="2.2" fill="#fffaf0" opacity="0.86" />
    </svg>
  );
}

export function FloatingWishesLayer({
  wishes,
  activeWishId,
  highlightedWishId,
  flyingWish,
  onSelectWish,
  onCloseWish,
  onFlyingComplete,
}: FloatingWishesLayerProps) {
  const [viewport, setViewport] = useState<{w: number; h: number}>(() => ({
    w: typeof window !== 'undefined' ? window.innerWidth : 1280,
    h: typeof window !== 'undefined' ? window.innerHeight : 800,
  }));
  const [hoveredWishId, setHoveredWishId] = useState<string | null>(null);
  const [slotAssignments, setSlotAssignments] = useState<string[]>([]);

  const rotateCursorRef = useRef(0);
  const slotCursorRef = useRef(0);
  const flyingElRef = useRef<HTMLDivElement | null>(null);
  const starWrapperRefs = useRef<Array<HTMLDivElement | null>>([]);
  const liveStatesRef = useRef<LiveStarState[]>([]);
  const pausedIdsRef = useRef<{active: string | null; hovered: string | null}>({
    active: null,
    hovered: null,
  });
  const slotAssignmentsRef = useRef<string[]>([]);

  // Keep refs fresh for the requestAnimationFrame loop without restarting it on hover
  pausedIdsRef.current = {active: activeWishId, hovered: hoveredWishId};
  slotAssignmentsRef.current = slotAssignments;

  useEffect(() => {
    const onResize = () => {
      setViewport({w: window.innerWidth, h: window.innerHeight});
    };
    window.addEventListener('resize', onResize, {passive: true});
    return () => window.removeEventListener('resize', onResize);
  }, []);

  const isDesktop = viewport.w >= 768;
  const configs = isDesktop ? DESKTOP_CONFIGS : MOBILE_CONFIGS;
  const maxVisible = configs.length;

  // Initialize / resize live physics coordinates across the entire viewport
  useEffect(() => {
    const nextStates: LiveStarState[] = configs.map((cfg, idx) => {
      const prev = liveStatesRef.current[idx];
      if (prev) {
        return {
          x: Math.min(viewport.w + WRAP_PAD, Math.max(-WRAP_PAD, prev.x)),
          y: Math.min(viewport.h + WRAP_PAD, Math.max(-WRAP_PAD, prev.y)),
          t: prev.t,
        };
      }
      return {
        x: cfg.initX * viewport.w,
        y: cfg.initY * viewport.h,
        t: cfg.phase,
      };
    });
    liveStatesRef.current = nextStates;

    // Immediately position DOM nodes for initial paint & prefers-reduced-motion
    nextStates.forEach((st, idx) => {
      const el = starWrapperRefs.current[idx];
      if (!el) return;
      el.style.transform = `translate3d(${st.x.toFixed(1)}px, ${st.y.toFixed(1)}px, 0) translate(-50%, -50%)`;
    });
  }, [configs, viewport.w, viewport.h]);

  // Keep visible slot assignments synced with wishes pool
  useEffect(() => {
    if (wishes.length === 0) {
      setSlotAssignments([]);
      return;
    }
    const validIds = new Set(wishes.map((w) => w.id));

    setSlotAssignments((prev) => {
      const kept = prev.filter((id) => validIds.has(id)).slice(0, maxVisible);
      const next = [...kept];

      const priorityId =
        highlightedWishId && validIds.has(highlightedWishId) ? highlightedWishId : null;
      if (priorityId && !next.includes(priorityId)) {
        if (next.length < maxVisible) {
          next.push(priorityId);
        } else {
          const replaceIdx = next.findIndex((id) => id !== activeWishId && id !== hoveredWishId);
          next[replaceIdx >= 0 ? replaceIdx : 0] = priorityId;
        }
      }

      for (const wish of wishes) {
        if (next.length >= maxVisible) break;
        if (!next.includes(wish.id)) {
          next.push(wish.id);
        }
      }
      return next;
    });
  }, [wishes, maxVisible, highlightedWishId, activeWishId, hoveredWishId]);

  // Gently rotate one idle star every 9s so all wishes take turns floating across the viewport
  useEffect(() => {
    if (wishes.length <= maxVisible) return;
    const interval = window.setInterval(() => {
      setSlotAssignments((prev) => {
        if (prev.length === 0) return prev;
        const pool = wishes.filter((w) => !prev.includes(w.id));
        if (pool.length === 0) return prev;

        let chosenSlot = -1;
        for (let attempt = 0; attempt < prev.length; attempt += 1) {
          const idx = (slotCursorRef.current + attempt) % prev.length;
          const id = prev[idx];
          if (id !== activeWishId && id !== hoveredWishId && id !== highlightedWishId) {
            chosenSlot = idx;
            slotCursorRef.current = (idx + 1) % prev.length;
            break;
          }
        }
        if (chosenSlot < 0) return prev;

        const nextWish = pool[rotateCursorRef.current % pool.length];
        rotateCursorRef.current = (rotateCursorRef.current + 1) % pool.length;

        const updated = [...prev];
        updated[chosenSlot] = nextWish.id;
        return updated;
      });
    }, 9000);
    return () => window.clearInterval(interval);
  }, [wishes, maxVisible, activeWishId, hoveredWishId, highlightedWishId]);

  // Continuous free-floating viewport animation with diagonal drift, gentle curves & seamless wrap-around
  useEffect(() => {
    const prefersReducedMotion =
      typeof window !== 'undefined' &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (prefersReducedMotion) return;

    let rafId = 0;
    let lastTime = performance.now();

    const tick = (now: number) => {
      // Clamp dt to prevent giant jumps when switching browser tabs
      const dt = Math.min(0.06, Math.max(0, (now - lastTime) / 1000));
      lastTime = now;

      const vw = window.innerWidth;
      const vh = window.innerHeight;
      const paused = pausedIdsRef.current;
      const currentIds = slotAssignmentsRef.current;

      for (let i = 0; i < configs.length; i += 1) {
        const cfg = configs[i];
        const st = liveStatesRef.current[i];
        const el = starWrapperRefs.current[i];
        if (!st || !el) continue;

        const wishId = currentIds[i];
        const isPaused = wishId !== undefined && (wishId === paused.active || wishId === paused.hovered);

        if (!isPaused) {
          st.x += cfg.vx * dt;
          st.y += cfg.vy * dt;
          st.t += dt;

          // Seamless wrap-around across all 4 viewport edges
          if (st.x < -WRAP_PAD) st.x = vw + WRAP_PAD;
          else if (st.x > vw + WRAP_PAD) st.x = -WRAP_PAD;

          if (st.y < -WRAP_PAD) st.y = vh + WRAP_PAD;
          else if (st.y > vh + WRAP_PAD) st.y = -WRAP_PAD;
        }

        // Gentle perpendicular curve offset
        const speedLen = Math.hypot(cfg.vx, cfg.vy) || 1;
        const nx = -cfg.vy / speedLen;
        const ny = cfg.vx / speedLen;
        const sway = Math.sin(st.t * cfg.swayFreq) * cfg.swayAmp;

        const renderX = st.x + nx * sway;
        const renderY = st.y + ny * sway;

        el.style.transform = `translate3d(${renderX.toFixed(1)}px, ${renderY.toFixed(1)}px, 0) translate(-50%, -50%)`;
      }

      rafId = window.requestAnimationFrame(tick);
    };

    rafId = window.requestAnimationFrame(tick);
    return () => window.cancelAnimationFrame(rafId);
  }, [configs]);

  // Escape closes open wish card
  useEffect(() => {
    if (!activeWishId) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onCloseWish();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [activeWishId, onCloseWish]);

  // Flying golden star from the submit button toward its assigned viewport star position
  useEffect(() => {
    if (!flyingWish) return;

    const prefersReducedMotion =
      typeof window !== 'undefined' &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (prefersReducedMotion) {
      onFlyingComplete();
      return;
    }

    const slotIdx = Math.max(0, slotAssignments.indexOf(flyingWish.wishId));
    const st = liveStatesRef.current[slotIdx % configs.length];
    const endX = st ? st.x : window.innerWidth * 0.5;
    const endY = st ? st.y : window.innerHeight * 0.3;
    const el = flyingElRef.current;
    if (!el || typeof el.animate !== 'function') {
      const t = window.setTimeout(onFlyingComplete, 700);
      return () => window.clearTimeout(t);
    }

    const midX = (flyingWish.startX + endX) / 2;
    const midY = Math.min(flyingWish.startY, endY) - 88;

    const anim = el.animate(
      [
        {transform: `translate(${flyingWish.startX}px, ${flyingWish.startY}px) scale(0.9)`, opacity: 1},
        {transform: `translate(${midX}px, ${midY}px) scale(1.35)`, opacity: 0.96},
        {transform: `translate(${endX}px, ${endY}px) scale(1)`, opacity: 0.85},
      ],
      {
        duration: 1050,
        easing: 'cubic-bezier(0.22, 1, 0.36, 1)',
        fill: 'forwards',
      },
    );

    anim.onfinish = () => onFlyingComplete();
    return () => {
      anim.cancel();
    };
  }, [flyingWish, slotAssignments, configs.length, onFlyingComplete]);

  const wishMap = useMemo(() => new Map(wishes.map((w) => [w.id, w])), [wishes]);
  const activeWish = activeWishId ? wishMap.get(activeWishId) ?? null : null;

  return (
    <div
      className="fixed inset-0 pointer-events-none overflow-hidden z-30"
      aria-label="漂浮願望星星"
    >
      {/* Full-viewport free-floating wish stars */}
      {slotAssignments.map((wishId, slotIndex) => {
        const wish = wishMap.get(wishId);
        const cfg = configs[slotIndex];
        if (!wish || !cfg) return null;

        const isActive = wish.id === activeWishId;
        const isHovered = wish.id === hoveredWishId;
        const isHighlighted = wish.id === highlightedWishId;
        const isLit = isActive || isHovered || isHighlighted;

        const st = liveStatesRef.current[slotIndex];
        const initTx = st ? st.x : cfg.initX * viewport.w;
        const initTy = st ? st.y : cfg.initY * viewport.h;

        return (
          <div
            key={slotIndex}
            ref={(node) => {
              starWrapperRefs.current[slotIndex] = node;
            }}
            style={{
              left: 0,
              top: 0,
              transform: `translate3d(${initTx.toFixed(1)}px, ${initTy.toFixed(1)}px, 0) translate(-50%, -50%)`,
              willChange: 'transform',
            }}
            className="absolute"
          >
            <button
              type="button"
              onClick={() => onSelectWish(wish.id)}
              onMouseEnter={() => setHoveredWishId(wish.id)}
              onMouseLeave={() => setHoveredWishId((prev) => (prev === wish.id ? null : prev))}
              onFocus={() => setHoveredWishId(wish.id)}
              onBlur={() => setHoveredWishId((prev) => (prev === wish.id ? null : prev))}
              aria-label={`查看願望 Wish No. ${wish.number}`}
              aria-expanded={isActive}
              style={{
                opacity: isLit ? 1 : cfg.baseOpacity,
                animationDuration: `${cfg.twinkleSec}s`,
                animationDelay: `${cfg.twinkleDelay}s`,
                animationPlayState: isLit ? 'paused' : 'running',
              }}
              className={`pointer-events-auto wish-star-btn wish-twinkle inline-flex items-center justify-center w-8 h-8 rounded-full cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#b89b5e] dark:focus-visible:outline-[#d8c28b] ${
                isLit ? 'wish-star-highlighted' : ''
              }`}
            >
              <ChampagneStarIcon size={cfg.size} isHighlighted={isLit} />
            </button>
          </div>
        );
      })}

      {/* Flying star shown briefly when a new wish is sent into the sky */}
      {flyingWish && (
        <div
          ref={flyingElRef}
          className="fixed left-0 top-0 -ml-3 -mt-3 pointer-events-none wish-star-btn wish-star-highlighted"
          aria-hidden="true"
        >
          <ChampagneStarIcon size={22} isHighlighted />
        </div>
      )}

      {/* Compact journal-style Wish Card constrained strictly inside the visible viewport */}
      {activeWish && (
        <div
          role="dialog"
          aria-modal="false"
          aria-labelledby="wish-card-heading"
          className="pointer-events-auto fixed bottom-5 left-1/2 -translate-x-1/2 sm:left-auto sm:translate-x-0 sm:right-6 z-40 w-[calc(100vw-2rem)] max-w-[330px] max-h-[calc(100vh-2.5rem)] overflow-y-auto bg-sheet/98 dark:bg-dark-sheet/98 border border-black/75 dark:border-dark-ink/70 paper-sheet-shadow px-5 py-4 animate-slip-reveal"
        >
          <div className="flex items-start justify-between gap-3 pb-2.5 border-b border-journal-rule-light dark:border-dark-rule-light">
            <div className="min-w-0">
              <p className="font-ui text-[9.5px] uppercase tracking-[0.2em] text-[#9b8048] dark:text-[#d4bd83]">
                Unfulfilled Wish
              </p>
              <h3
                id="wish-card-heading"
                className="text-[15.5px] font-bold text-black dark:text-dark-ink leading-tight mt-0.5 tabular-nums"
              >
                Wish No. {activeWish.number}
              </h3>
            </div>
            <button
              type="button"
              onClick={onCloseWish}
              aria-label="關閉願望卡片"
              className="shrink-0 inline-flex items-center justify-center w-7 h-7 text-journal-muted dark:text-dark-muted hover:text-black dark:hover:text-dark-ink transition-colors cursor-pointer"
            >
              <X className="w-3.5 h-3.5" />
            </button>
          </div>

          <p className="mt-3 text-[15px] leading-[1.75] text-black dark:text-dark-ink break-words">
            {activeWish.text}
          </p>

          <dl className="mt-3.5 pt-2.5 border-t border-journal-rule-light dark:border-dark-rule-light space-y-1 text-[11.5px] font-ui text-journal-muted dark:text-dark-muted">
            <div className="flex items-center justify-between gap-2">
              <dt>Date</dt>
              <dd className="tabular-nums text-journal-ink dark:text-dark-ink">
                {activeWish.createdAt}
              </dd>
            </div>
            <div className="flex items-start justify-between gap-2">
              <dt className="shrink-0">Status</dt>
              <dd className="text-right text-journal-ink dark:text-dark-ink">
                {activeWish.status}
              </dd>
            </div>
            <div className="flex items-center justify-between gap-2 pt-0.5">
              <dt>Source</dt>
              <dd
                className={
                  activeWish.isDefault
                    ? 'text-journal-muted dark:text-dark-muted'
                    : 'text-[#8c7036] dark:text-[#d8c28b] font-medium'
                }
              >
                {activeWish.isDefault ? '預設示範資料' : '本機瀏覽器願望'}
              </dd>
            </div>
          </dl>
        </div>
      )}
    </div>
  );
}
