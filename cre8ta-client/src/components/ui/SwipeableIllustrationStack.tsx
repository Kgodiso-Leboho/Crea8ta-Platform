import { useCallback, useEffect, useRef, useState } from 'react';
import { ArrowLeft, ArrowRight, MoveHorizontal } from 'lucide-react';

export interface StackedIllustrationCard {
  id: string;
  indexLabel: string;
  timeLabel: string;
  title: string;
  subtitle: string;
  handle: string;
  format: string;
  metric: string;
  description: string;
  image: string;
  alt: string;
}

interface SwipeableIllustrationStackProps {
  cards: StackedIllustrationCard[];
  onExploreMarketplace: () => void;
}

export function SwipeableIllustrationStack({
  cards,
  onExploreMarketplace,
}: SwipeableIllustrationStackProps) {
  const [activeIndex, setActiveIndex] = useState(0);
  const [dragX, setDragX] = useState(0);
  const [isDragging, setIsDragging] = useState(false);
  const [exitingDir, setExitingDir] = useState<'left' | 'right' | null>(null);
  const [isCompactViewport, setIsCompactViewport] = useState(false);

  const startXRef = useRef<number | null>(null);
  const pointerIdRef = useRef<number | null>(null);
  const didDragRef = useRef(false);
  const swipeTimerRef = useRef<number | null>(null);

  const total = cards.length;
  const activeCard = cards[activeIndex];

  useEffect(() => {
    const mq = window.matchMedia('(max-width: 639px)');
    const syncViewport = () => setIsCompactViewport(mq.matches);
    syncViewport();
    mq.addEventListener('change', syncViewport);
    return () => {
      mq.removeEventListener('change', syncViewport);
      if (swipeTimerRef.current !== null) {
        window.clearTimeout(swipeTimerRef.current);
      }
    };
  }, []);

  const triggerSwipe = useCallback(
    (direction: 'left' | 'right', targetIndex?: number) => {
      if (exitingDir !== null || total <= 1) return;
      setExitingDir(direction);
      setIsDragging(false);

      swipeTimerRef.current = window.setTimeout(() => {
        setActiveIndex((prev) => {
          if (typeof targetIndex === 'number') return targetIndex;
          return direction === 'left' ? (prev + 1) % total : (prev - 1 + total) % total;
        });
        setExitingDir(null);
        setDragX(0);
      }, 280);
    },
    [exitingDir, total]
  );

  const handleJumpTo = (idx: number) => {
    if (idx === activeIndex || exitingDir !== null) return;
    const forwardDist = (idx - activeIndex + total) % total;
    const backwardDist = (activeIndex - idx + total) % total;
    triggerSwipe(forwardDist <= backwardDist ? 'left' : 'right', idx);
  };

  const handlePointerDown = (e: React.PointerEvent<HTMLDivElement>) => {
    if (exitingDir !== null) return;
    startXRef.current = e.clientX;
    pointerIdRef.current = e.pointerId;
    didDragRef.current = false;
    setIsDragging(true);
    e.currentTarget.setPointerCapture(e.pointerId);
  };

  const handlePointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    if (!isDragging || startXRef.current === null) return;
    const delta = e.clientX - startXRef.current;
    if (Math.abs(delta) > 8) {
      didDragRef.current = true;
    }
    setDragX(delta);
  };

  const finishDrag = (e: React.PointerEvent<HTMLDivElement>) => {
    if (!isDragging) return;
    if (pointerIdRef.current !== null && e.currentTarget.hasPointerCapture(pointerIdRef.current)) {
      e.currentTarget.releasePointerCapture(pointerIdRef.current);
    }
    startXRef.current = null;
    pointerIdRef.current = null;
    setIsDragging(false);

    if (dragX <= -64) {
      triggerSwipe('left');
    } else if (dragX >= 64) {
      triggerSwipe('right');
    } else if (!didDragRef.current) {
      triggerSwipe('left');
    } else {
      setDragX(0);
    }
  };

  const dragProgress = Math.min(Math.abs(dragX) / 140, 1);
  const stackOffsetScale = isCompactViewport ? 0.55 : 1;
  const exitDistance = isCompactViewport ? 320 : 440;

  return (
    <div className="grid items-center gap-8 sm:gap-10 lg:grid-cols-12 lg:gap-14">
      {/* Left Narrative + Interactive Card Index (Below Deck on Mobile) */}
      <div className="order-2 lg:order-1 lg:col-span-5">
        <p className="font-mono text-xs font-semibold text-[#EA580C] tabular-nums">
          {activeCard.indexLabel} / 0{total} · {activeCard.timeLabel}
        </p>
        <h2 className="mt-2 font-display text-2xl font-extrabold tracking-tight text-[#0C0D10] sm:mt-2.5 sm:text-3xl lg:text-4xl">
          {activeCard.title}
        </h2>
        <p className="mt-3 text-sm leading-relaxed text-[#525866] sm:mt-3.5 sm:text-base">
          {activeCard.description}
        </p>

        <div className="mt-3.5 flex flex-wrap items-center gap-x-2.5 gap-y-1 text-xs text-[#525866] sm:mt-4 sm:gap-x-3">
          <span className="font-semibold text-[#0C0D10]">{activeCard.handle}</span>
          <span aria-hidden="true">·</span>
          <span>{activeCard.format}</span>
          <span aria-hidden="true">·</span>
          <span className="font-mono font-semibold text-[#EA580C] tabular-nums">
            {activeCard.metric}
          </span>
        </div>

        {/* Clickable Story Index */}
        <div className="mt-6 divide-y divide-neutral-200 border-y border-neutral-200 sm:mt-7">
          {cards.map((card, idx) => {
            const isActive = idx === activeIndex;
            return (
              <button
                key={card.id}
                type="button"
                onClick={() => handleJumpTo(idx)}
                className={`flex w-full cursor-pointer items-center justify-between gap-3 py-2.5 text-left transition-colors duration-150 sm:gap-4 sm:py-3 ${
                  isActive ? 'text-[#0C0D10]' : 'text-[#525866] hover:text-[#0C0D10]'
                }`}
              >
                <div className="flex min-w-0 items-center gap-2.5 sm:gap-3">
                  <span
                    className={`font-mono text-xs font-semibold tabular-nums ${
                      isActive ? 'text-[#EA580C]' : 'text-[#525866]'
                    }`}
                  >
                    {card.indexLabel}
                  </span>
                  <span
                    className={`truncate text-xs sm:text-sm ${
                      isActive ? 'font-semibold' : 'font-medium'
                    }`}
                  >
                    {card.subtitle}
                  </span>
                </div>
                <span className="shrink-0 font-mono text-[11px] text-[#525866] tabular-nums">
                  {card.timeLabel}
                </span>
              </button>
            );
          })}
        </div>

        {/* Swipe Controls + Marketplace Action */}
        <div className="mt-6 flex flex-wrap items-center justify-between gap-3 sm:mt-7 sm:gap-4">
          <div className="flex items-center gap-2.5">
            <button
              type="button"
              onClick={() => triggerSwipe('right')}
              aria-label="Swipe to previous illustration"
              className="inline-flex h-10 w-10 cursor-pointer items-center justify-center rounded-full border border-neutral-300 bg-white text-[#0C0D10] transition-colors duration-150 hover:border-[#0C0D10] hover:bg-[#0C0D10] hover:text-white sm:h-11 sm:w-11"
            >
              <ArrowLeft className="h-4 w-4" />
            </button>
            <button
              type="button"
              onClick={() => triggerSwipe('left')}
              aria-label="Swipe to next illustration"
              className="inline-flex h-10 cursor-pointer items-center gap-2 whitespace-nowrap shrink-0 rounded-full bg-[#0C0D10] px-4 text-xs font-semibold text-white transition-colors duration-150 hover:bg-[#EA580C] sm:h-11 sm:px-5"
            >
              Swipe Next
              <ArrowRight className="h-3.5 w-3.5" />
            </button>
          </div>

          <button
            type="button"
            onClick={onExploreMarketplace}
            className="cursor-pointer whitespace-nowrap shrink-0 text-xs font-semibold text-[#525866] underline decoration-neutral-300 underline-offset-4 transition-colors hover:text-[#0C0D10] hover:decoration-[#EA580C]"
          >
            Browse live briefs
          </button>
        </div>
      </div>

      {/* Right Interactive Stacked Illustration Deck (First on Mobile) */}
      <div className="order-1 flex flex-col items-center px-5 sm:px-0 lg:order-2 lg:col-span-7">
        <div
          role="region"
          aria-roledescription="carousel"
          aria-label="Swipeable creator illustrations stack"
          tabIndex={0}
          onKeyDown={(e) => {
            if (e.key === 'ArrowRight') triggerSwipe('left');
            if (e.key === 'ArrowLeft') triggerSwipe('right');
          }}
          className="relative mx-auto aspect-[3/4] w-full max-w-[270px] select-none outline-none sm:aspect-auto sm:h-[540px] sm:max-w-[390px]"
        >
          {cards.map((card, index) => {
            const stackPos = (index - activeIndex + total) % total;
            const isFront = stackPos === 0;
            const zIndex = total - stackPos;

            let transform = `translate3d(0px, ${Math.round(26 * stackOffsetScale)}px, 0) scale(0.84) rotate(-1deg)`;
            let opacity = 0.4;
            let transition =
              'transform 380ms cubic-bezier(0.16, 1, 0.3, 1), opacity 300ms ease-out';

            if (isFront) {
              if (exitingDir === 'left') {
                transform = `translate3d(-${exitDistance}px, 24px, 0) rotate(-16deg) scale(0.94)`;
                opacity = 0;
                transition =
                  'transform 280ms cubic-bezier(0.22, 1, 0.36, 1), opacity 240ms ease-out';
              } else if (exitingDir === 'right') {
                transform = `translate3d(${exitDistance}px, 24px, 0) rotate(16deg) scale(0.94)`;
                opacity = 0;
                transition =
                  'transform 280ms cubic-bezier(0.22, 1, 0.36, 1), opacity 240ms ease-out';
              } else if (isDragging) {
                const rot = dragX * 0.045;
                const yLift = Math.abs(dragX) * 0.04;
                transform = `translate3d(${dragX}px, ${yLift}px, 0) rotate(${rot}deg) scale(1)`;
                opacity = 1;
                transition = 'none';
              } else {
                transform = 'translate3d(0px, 0px, 0) rotate(0deg) scale(1)';
                opacity = 1;
              }
            } else if (stackPos === 1) {
              const p = exitingDir !== null ? 1 : dragProgress;
              const x = 22 * stackOffsetScale * (1 - p);
              const y = 12 * stackOffsetScale * (1 - p);
              const rot = (isCompactViewport ? 3.2 : 4.2) * (1 - p);
              const scale = 0.94 + 0.06 * p;
              transform = `translate3d(${x}px, ${y}px, 0) rotate(${rot}deg) scale(${scale})`;
              opacity = 0.96 + 0.04 * p;
              transition = isDragging
                ? 'none'
                : 'transform 380ms cubic-bezier(0.16, 1, 0.3, 1), opacity 300ms ease-out';
            } else if (stackPos === 2) {
              const p = exitingDir !== null ? 1 : dragProgress;
              const x = (-20 + 42 * p * 0.35) * stackOffsetScale;
              const y = (22 - 10 * p) * stackOffsetScale;
              const rot = isCompactViewport ? -2.8 + 1.3 * p : -3.8 + 1.8 * p;
              const scale = 0.89 + 0.05 * p;
              transform = `translate3d(${x}px, ${y}px, 0) rotate(${rot}deg) scale(${scale})`;
              opacity = 0.88 + 0.08 * p;
              transition = isDragging
                ? 'none'
                : 'transform 380ms cubic-bezier(0.16, 1, 0.3, 1), opacity 300ms ease-out';
            } else if (stackPos === 3) {
              transform = `translate3d(${Math.round(12 * stackOffsetScale)}px, ${Math.round(
                24 * stackOffsetScale
              )}px, 0) rotate(2deg) scale(0.85)`;
              opacity = 0.72;
            }

            return (
              <div
                key={card.id}
                onPointerDown={isFront ? handlePointerDown : undefined}
                onPointerMove={isFront ? handlePointerMove : undefined}
                onPointerUp={isFront ? finishDrag : undefined}
                onPointerCancel={isFront ? finishDrag : undefined}
                onClick={!isFront && stackPos === 1 ? () => triggerSwipe('left') : undefined}
                style={{
                  zIndex,
                  transform,
                  opacity,
                  transition,
                  touchAction: isFront ? 'pan-y' : 'auto',
                }}
                className={`absolute inset-0 flex flex-col overflow-hidden rounded-2xl border border-neutral-200 bg-[#F7F7F8] shadow-[0_18px_40px_-20px_rgba(12,13,16,0.22)] will-change-transform sm:rounded-3xl ${
                  isFront
                    ? isDragging
                      ? 'cursor-grabbing'
                      : 'cursor-grab'
                    : stackPos === 1
                    ? 'cursor-pointer'
                    : 'pointer-events-none'
                }`}
              >
                {/* Illustration Artwork */}
                <div className="relative min-h-0 flex-1 overflow-hidden bg-[#F7F7F8]">
                  <img
                    src={card.image}
                    alt={card.alt}
                    draggable={false}
                    referrerPolicy="no-referrer"
                    loading={stackPos <= 1 ? 'eager' : 'lazy'}
                    decoding="async"
                    className="h-full w-full object-cover object-center"
                  />
                </div>

                {/* Clean Card Caption Bar Below Artwork */}
                <div className="flex items-center justify-between gap-2.5 border-t border-neutral-200 bg-white px-3.5 py-2.5 sm:gap-3 sm:px-5 sm:py-3.5">
                  <div className="min-w-0">
                    <p className="truncate text-xs font-bold text-[#0C0D10] sm:text-sm">
                      {card.subtitle}
                    </p>
                    <p className="truncate text-[11px] text-[#525866] sm:text-xs">
                      {card.handle} · {card.format}
                    </p>
                  </div>
                  <span className="shrink-0 font-mono text-[11px] font-semibold text-[#EA580C] tabular-nums sm:text-xs">
                    {card.indexLabel}/0{total}
                  </span>
                </div>
              </div>
            );
          })}
        </div>

        {/* Subtle Swipe Cue Below Deck */}
        <div className="mt-7 flex items-center justify-center gap-1.5 text-center text-[11px] text-[#525866] sm:mt-10 sm:gap-2 sm:text-xs">
          <MoveHorizontal className="h-3.5 w-3.5 shrink-0 text-[#EA580C]" />
          <span>Swipe left or right, or tap card to browse the stack</span>
        </div>
      </div>
    </div>
  );
}
