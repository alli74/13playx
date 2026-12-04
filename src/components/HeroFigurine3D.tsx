import React, { useCallback, useEffect, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import {
  ArrowRight,
  Maximize2,
  Pause,
  Play,
  RotateCcw,
  X,
  ZoomIn,
  ZoomOut,
} from 'lucide-react';

export interface HeroFigurine3DProps {
  imageSrc: string;
  alt: string;
  ariaLabel?: string;
  lang?: 'ar' | 'en';
  onActivate?: () => void;
}

type ModalPresetId = 'full' | 'right' | 'left' | 'face' | 'details' | 'base';

interface ModalPreset {
  id: ModalPresetId;
  labelAr: string;
  labelEn: string;
  scale: number;
  tx: number; // percent shift before scale (positive moves image right)
  ty: number; // percent shift before scale (positive moves image down)
  rotY: number; // degrees
  rotX: number; // degrees
}

const MODAL_PRESETS: ModalPreset[] = [
  { id: 'full', labelAr: 'كامل', labelEn: 'Full', scale: 1, tx: 0, ty: 0, rotY: 0, rotX: 0 },
  { id: 'right', labelAr: 'يمين', labelEn: 'Right', scale: 1.06, tx: 0, ty: 0, rotY: 16, rotX: 2 },
  { id: 'left', labelAr: 'يسار', labelEn: 'Left', scale: 1.06, tx: 0, ty: 0, rotY: -16, rotX: 2 },
  { id: 'face', labelAr: 'الوجه', labelEn: 'Face', scale: 2.35, tx: 1, ty: 32, rotY: 0, rotX: 0 },
  { id: 'details', labelAr: 'التطريز', labelEn: 'Details', scale: 2.15, tx: 2, ty: 6, rotY: 0, rotX: 0 },
  { id: 'base', labelAr: 'السماعة', labelEn: 'Speaker', scale: 2.3, tx: 0, ty: -36, rotY: 0, rotX: 0 },
];

const TICK_ANGLES = Array.from({ length: 36 }, (_, i) => i * 10);

/**
 * Precision 3D metallic obsidian collector's turntable plinth positioned flush
 * directly beneath the figurine's authentic honey-oak speaker base.
 */
function CollectorTurntableBase({ spinning }: { spinning: boolean }) {
  return (
    <div
      className="pointer-events-none select-none absolute left-[49.6%] bottom-[4.4%] w-[80%] aspect-square z-0"
      aria-hidden="true"
      style={{
        transform: 'translate(-50%, 50%) scaleY(0.25) translateZ(0px)',
      }}
    >
      {/* Diffused floor contact shadow & subtle brand accent aura */}
      <div
        className="absolute inset-[-22%] rounded-full"
        style={{
          background:
            'radial-gradient(circle, rgba(0,0,0,0.92) 32%, rgba(168,240,0,0.16) 58%, rgba(0,0,0,0) 76%)',
        }}
      />

      {/* Lower beveled dark metallic cylinder skirt for physical plinth thickness */}
      <div
        className="absolute inset-[3%] rounded-full"
        style={{
          transform: 'translateY(11%)',
          background: 'linear-gradient(180deg, #1f1f26 0%, #09090c 100%)',
          boxShadow:
            '0 22px 44px rgba(0,0,0,0.95), inset 0 -4px 10px rgba(255,255,255,0.06)',
        }}
      />

      {/* Machined obsidian upper turntable deck */}
      <div
        className="absolute inset-[4%] rounded-full"
        style={{
          background:
            'radial-gradient(circle at 46% 36%, #2a2a32 0%, #15151a 52%, #0a0a0d 100%)',
          boxShadow:
            'inset 0 4px 14px rgba(255,255,255,0.14), inset 0 -6px 18px rgba(0,0,0,0.92), 0 0 0 2.5px rgba(168,240,0,0.68), 0 0 26px rgba(168,240,0,0.24)',
        }}
      />

      {/* Inner brushed ring hairline */}
      <div className="absolute inset-[13%] rounded-full border-2 border-white/10" />

      {/* Continuously rotating 36-degree studio compass ticks along elliptical perspective */}
      <svg
        viewBox="0 0 200 200"
        className={`absolute inset-[-1%] w-[102%] h-[102%] ${spinning ? 'hero-turntable-spin' : ''}`}
      >
        {TICK_ANGLES.map((deg) => {
          const major = deg % 30 === 0;
          return (
            <line
              key={deg}
              x1="100"
              y1={major ? '2' : '5'}
              x2="100"
              y2={major ? '12' : '10'}
              stroke={major ? '#a8f000' : 'rgba(168,240,0,0.48)'}
              strokeWidth={major ? '2.4' : '1.4'}
              strokeLinecap="round"
              transform={`rotate(${deg} 100 100)`}
            />
          );
        })}
      </svg>

      {/* Deep ambient-occlusion shadow directly beneath the honey-oak speaker rubber ring */}
      <div
        className="absolute inset-[15%] rounded-full"
        style={{
          background:
            'radial-gradient(circle, rgba(0,0,0,0.96) 52%, rgba(0,0,0,0.58) 76%, rgba(0,0,0,0) 100%)',
        }}
      />
    </div>
  );
}

export default function HeroFigurine3D({
  imageSrc,
  alt,
  ariaLabel,
  lang = 'ar',
  onActivate,
}: HeroFigurine3DProps) {
  const isAr = lang === 'ar';

  // Hero stage interactive refs (direct DOM mutation inside rAF for silky 60fps with zero React re-renders)
  const stageAreaRef = useRef<HTMLDivElement | null>(null);
  const rigRef = useRef<HTMLDivElement | null>(null);
  const sheenRef = useRef<HTMLDivElement | null>(null);
  const figImgRef = useRef<HTMLImageElement | null>(null);

  const [autoMotion, setAutoMotion] = useState(true);
  const autoMotionRef = useRef(true);
  useEffect(() => {
    autoMotionRef.current = autoMotion;
  }, [autoMotion]);

  const pointerStateRef = useRef({
    active: false,
    dragging: false,
    startX: 0,
    startY: 0,
    baseRotY: 0,
    baseRotX: 0,
    targetRotY: 0,
    targetRotX: 0,
    currentRotY: -4,
    currentRotX: 1.5,
  });

  // Fullscreen HD Studio Inspector modal state
  const [modalOpen, setModalOpen] = useState(false);
  const [activePreset, setActivePreset] = useState<ModalPresetId | null>('full');
  const [view, setView] = useState({ scale: 1, tx: 0, ty: 0, rotY: 0, rotX: 0 });
  const [modalDragging, setModalDragging] = useState(false);
  const modalDragRef = useRef({
    active: false,
    pointerId: -1,
    startX: 0,
    startY: 0,
    startTx: 0,
    startTy: 0,
    startRotY: 0,
    startRotX: 0,
  });
  const modalBoxRef = useRef<HTMLDivElement | null>(null);

  // Smooth spring-damped 3D motion loop for the hero showcase
  useEffect(() => {
    const reducedMotion =
      typeof window !== 'undefined' &&
      window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;

    let rafId = 0;
    let lastTime = performance.now();
    let visible = true;

    const area = stageAreaRef.current;
    const io = area
      ? new IntersectionObserver(
          (entries) => {
            visible = entries[0]?.isIntersecting ?? true;
          },
          { threshold: 0.02 }
        )
      : null;
    if (area && io) io.observe(area);

    const tick = (now: number) => {
      const dt = Math.min((now - lastTime) / 1000, 0.05);
      lastTime = now;

      if (visible && !document.hidden && !modalOpen) {
        const st = pointerStateRef.current;
        if (!st.active && !st.dragging) {
          if (autoMotionRef.current && !reducedMotion) {
            const t = now * 0.00072;
            st.targetRotY = Math.sin(t) * 10.5;
            st.targetRotX = Math.cos(t * 0.85) * 2.4 + 1.2;
          } else {
            st.targetRotY = 0;
            st.targetRotX = 0;
          }
        }

        const ease = 1 - Math.exp(-dt * (st.dragging ? 16 : 6.5));
        st.currentRotY += (st.targetRotY - st.currentRotY) * ease;
        st.currentRotX += (st.targetRotX - st.currentRotX) * ease;

        const rig = rigRef.current;
        if (rig) {
          rig.style.transform = `rotateX(${st.currentRotX.toFixed(2)}deg) rotateY(${st.currentRotY.toFixed(2)}deg)`;
        }

        // Physical cast shadow shifts smoothly opposite to 3D tilt angle
        const imgEl = figImgRef.current;
        if (imgEl) {
          const sx = (-st.currentRotY * 0.85).toFixed(1);
          const sy = (18 + st.currentRotX * 0.7).toFixed(1);
          imgEl.style.filter = `drop-shadow(${sx}px ${sy}px 22px rgba(0, 0, 0, 0.82)) drop-shadow(0 -2px 10px rgba(255, 238, 212, 0.14)) contrast(1.015) saturate(1.025)`;
        }

        // Delicate silhouette-masked satin studio sheen (ultra-low opacity, never burns out whites)
        const sheen = sheenRef.current;
        if (sheen) {
          const pos = (50 + st.currentRotY * 2.4).toFixed(1);
          const opacity = Math.min(
            0.12,
            0.03 + (Math.abs(st.currentRotY) / 20) * 0.08
          ).toFixed(3);
          sheen.style.background = `linear-gradient(${108 + st.currentRotY * 1.1}deg, transparent ${Math.max(0, Number(pos) - 24)}%, rgba(255,248,232,0.55) ${pos}%, transparent ${Math.min(100, Number(pos) + 24)}%)`;
          sheen.style.opacity = opacity;
        }
      }

      rafId = window.requestAnimationFrame(tick);
    };

    rafId = window.requestAnimationFrame(tick);
    return () => {
      window.cancelAnimationFrame(rafId);
      io?.disconnect();
    };
  }, [modalOpen]);

  const handleHeroPointerMove = useCallback((e: React.PointerEvent<HTMLDivElement>) => {
    const area = stageAreaRef.current;
    if (!area) return;
    const st = pointerStateRef.current;

    if (st.dragging) {
      const dx = e.clientX - st.startX;
      const dy = e.clientY - st.startY;
      st.targetRotY = Math.max(-20, Math.min(20, st.baseRotY + dx * 0.22));
      st.targetRotX = Math.max(-9, Math.min(9, st.baseRotX - dy * 0.14));
      return;
    }

    if (e.pointerType === 'mouse') {
      const rect = area.getBoundingClientRect();
      const nx = ((e.clientX - rect.left) / Math.max(rect.width, 1) - 0.5) * 2;
      const ny = ((e.clientY - rect.top) / Math.max(rect.height, 1) - 0.5) * 2;
      st.active = true;
      st.targetRotY = Math.max(-16, Math.min(16, nx * 16));
      st.targetRotX = Math.max(-7, Math.min(7, -ny * 7));
    }
  }, []);

  const handleHeroPointerDown = useCallback((e: React.PointerEvent<HTMLDivElement>) => {
    const st = pointerStateRef.current;
    st.dragging = true;
    st.active = true;
    st.startX = e.clientX;
    st.startY = e.clientY;
    st.baseRotY = st.currentRotY;
    st.baseRotX = st.currentRotX;
    e.currentTarget.setPointerCapture?.(e.pointerId);
  }, []);

  const handleHeroPointerUp = useCallback((e: React.PointerEvent<HTMLDivElement>) => {
    const st = pointerStateRef.current;
    st.dragging = false;
    if (e.pointerType !== 'mouse') {
      st.active = false;
    }
  }, []);

  const handleHeroPointerLeave = useCallback(() => {
    const st = pointerStateRef.current;
    st.dragging = false;
    st.active = false;
  }, []);

  // Modal actions
  const openModal = useCallback(() => {
    setActivePreset('full');
    setView({ scale: 1, tx: 0, ty: 0, rotY: 0, rotX: 0 });
    setModalOpen(true);
  }, []);

  const closeModal = useCallback(() => {
    setModalOpen(false);
    setModalDragging(false);
    modalDragRef.current.active = false;
  }, []);

  const applyPreset = useCallback((preset: ModalPreset) => {
    setActivePreset(preset.id);
    setView({
      scale: preset.scale,
      tx: preset.tx,
      ty: preset.ty,
      rotY: preset.rotY,
      rotX: preset.rotX,
    });
  }, []);

  const adjustZoom = useCallback((delta: number) => {
    setActivePreset(null);
    setView((prev) => {
      const nextScale = Math.max(1, Math.min(2.8, Number((prev.scale + delta).toFixed(2))));
      if (nextScale <= 1.02) {
        return { scale: 1, tx: 0, ty: 0, rotY: prev.rotY, rotX: prev.rotX };
      }
      const maxPan = ((nextScale - 1) / nextScale) * 48;
      return {
        ...prev,
        scale: nextScale,
        tx: Math.max(-maxPan, Math.min(maxPan, prev.tx)),
        ty: Math.max(-maxPan, Math.min(maxPan, prev.ty)),
      };
    });
  }, []);

  const handleModalWheel = useCallback(
    (e: React.WheelEvent<HTMLDivElement>) => {
      e.preventDefault();
      adjustZoom(e.deltaY < 0 ? 0.24 : -0.24);
    },
    [adjustZoom]
  );

  const handleModalPointerDown = useCallback(
    (e: React.PointerEvent<HTMLDivElement>) => {
      modalDragRef.current = {
        active: true,
        pointerId: e.pointerId,
        startX: e.clientX,
        startY: e.clientY,
        startTx: view.tx,
        startTy: view.ty,
        startRotY: view.rotY,
        startRotX: view.rotX,
      };
      setModalDragging(true);
      e.currentTarget.setPointerCapture?.(e.pointerId);
    },
    [view.tx, view.ty, view.rotY, view.rotX]
  );

  const handleModalPointerMove = useCallback((e: React.PointerEvent<HTMLDivElement>) => {
    const drag = modalDragRef.current;
    if (!drag.active) return;
    const dx = e.clientX - drag.startX;
    const dy = e.clientY - drag.startY;
    setActivePreset(null);

    setView((prev) => {
      if (prev.scale > 1.15) {
        const box = modalBoxRef.current?.getBoundingClientRect();
        const refW = box ? Math.max(box.width * 0.45, 220) : 320;
        const refH = box ? Math.max(box.height * 0.82, 340) : 480;
        const maxPanX = ((prev.scale - 1) / prev.scale) * 52;
        const maxPanY = ((prev.scale - 1) / prev.scale) * 56;
        return {
          ...prev,
          tx: Math.max(-maxPanX, Math.min(maxPanX, drag.startTx + (dx / (refW * prev.scale)) * 100)),
          ty: Math.max(-maxPanY, Math.min(maxPanY, drag.startTy + (dy / (refH * prev.scale)) * 100)),
        };
      }
      return {
        ...prev,
        rotY: Math.max(-22, Math.min(22, drag.startRotY + dx * 0.14)),
        rotX: Math.max(-10, Math.min(10, drag.startRotX - dy * 0.1)),
      };
    });
  }, []);

  const handleModalPointerUp = useCallback(() => {
    modalDragRef.current.active = false;
    setModalDragging(false);
  }, []);

  useEffect(() => {
    if (!modalOpen) return;
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') closeModal();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => {
      document.body.style.overflow = prevOverflow;
      window.removeEventListener('keydown', onKeyDown);
    };
  }, [modalOpen, closeModal]);

  return (
    <div className="w-full h-full flex flex-col items-center">
      {/* Unobstructed Interactive 3D Collector Stage */}
      <div
        ref={stageAreaRef}
        role="group"
        aria-label={ariaLabel || alt}
        onPointerMove={handleHeroPointerMove}
        onPointerDown={handleHeroPointerDown}
        onPointerUp={handleHeroPointerUp}
        onPointerCancel={handleHeroPointerUp}
        onPointerLeave={handleHeroPointerLeave}
        onDoubleClick={openModal}
        className="relative w-full flex-1 min-h-0 flex items-center justify-center select-none cursor-grab active:cursor-grabbing pb-3 sm:pb-4"
        style={{
          perspective: '1100px',
          touchAction: 'pan-y',
        }}
      >
        {/* Soft calibrated studio rim backdrop behind dark hair (never alters PNG pixels!) */}
        <div
          className="pointer-events-none absolute inset-x-[6%] top-[4%] bottom-[12%] rounded-full"
          aria-hidden="true"
          style={{
            background:
              'radial-gradient(ellipse 68% 58% at 48% 26%, rgba(255, 240, 218, 0.16) 0%, rgba(255, 240, 218, 0.05) 44%, rgba(9, 9, 11, 0) 76%), radial-gradient(ellipse 72% 42% at 50% 82%, rgba(168, 240, 0, 0.11) 0%, rgba(9, 9, 11, 0) 74%)',
          }}
        />

        {/* 3D Spring-Tilted Rig preserving native 2:3 aspect ratio of the 1024x1536 PNG */}
        <div
          ref={rigRef}
          className="relative h-full max-w-full aspect-[2/3] flex items-end justify-center will-change-transform"
          style={{
            transformStyle: 'preserve-3d',
          }}
        >
          {/* Real grounded obsidian metallic collector's turntable underneath her oak base */}
          <CollectorTurntableBase spinning={autoMotion && !modalOpen} />

          {/* 100% Untouched, Full-Resolution, Razor-Sharp Original Figurine PNG */}
          <div
            className="relative z-10 w-full h-full"
            style={{
              transform: 'translateZ(18px)',
              transformStyle: 'preserve-3d',
            }}
          >
            <img
              ref={figImgRef}
              src={imageSrc}
              alt={alt}
              draggable={false}
              decoding="async"
              fetchPriority="high"
              className="w-full h-full object-contain block pointer-events-none select-none"
              style={{
                filter:
                  'drop-shadow(0 18px 22px rgba(0, 0, 0, 0.82)) drop-shadow(0 -2px 10px rgba(255, 238, 212, 0.14)) contrast(1.015) saturate(1.025)',
              }}
            />

            {/* Silhouette-masked micro satin sheen overlay (soft-light, never clips whites) */}
            <div
              ref={sheenRef}
              aria-hidden="true"
              className="pointer-events-none absolute inset-0"
              style={{
                opacity: 0.04,
                mixBlendMode: 'soft-light',
                WebkitMaskImage: `url("${imageSrc}")`,
                maskImage: `url("${imageSrc}")`,
                WebkitMaskRepeat: 'no-repeat',
                maskRepeat: 'no-repeat',
                WebkitMaskPosition: 'center',
                maskPosition: 'center',
                WebkitMaskSize: 'contain',
                maskSize: 'contain',
              }}
            />
          </div>
        </div>
      </div>

      {/* Minimal clean controls BELOW the figurine (never overlaps artwork) */}
      <div
        dir={isAr ? 'rtl' : 'ltr'}
        className="mt-1 flex items-center justify-center gap-1.5 shrink-0"
      >
        <button
          type="button"
          onClick={() => setAutoMotion((m) => !m)}
          aria-pressed={autoMotion}
          aria-label={
            autoMotion
              ? isAr
                ? 'إيقاف الحركة التلقائية'
                : 'Pause 3D motion'
              : isAr
                ? 'تشغيل الحركة التلقائية'
                : 'Play 3D motion'
          }
          className="inline-flex items-center justify-center gap-1 h-7 sm:h-8 px-2 sm:px-2.5 rounded-lg bg-zinc-900 border border-white/12 text-[10px] sm:text-[11px] font-medium text-zinc-200 hover:bg-zinc-800 hover:border-white/25 hover:text-white transition-colors cursor-pointer whitespace-nowrap"
        >
          {autoMotion ? (
            <Pause className="w-3 h-3 text-[#a8f000] shrink-0" />
          ) : (
            <Play className="w-3 h-3 text-zinc-400 shrink-0" />
          )}
          <span className="font-mono">3D</span>
        </button>

        <button
          type="button"
          onClick={openModal}
          aria-label={isAr ? 'تكبير ومعاينة تفاصيل المجسم' : 'Open fullscreen HD figurine inspector'}
          className="inline-flex items-center justify-center gap-1 h-7 sm:h-8 px-2.5 sm:px-3 rounded-lg bg-zinc-900 border border-white/12 text-[10px] sm:text-[11px] font-semibold text-white hover:bg-zinc-800 hover:border-[#a8f000]/60 transition-colors cursor-pointer whitespace-nowrap"
        >
          <Maximize2 className="w-3 h-3 text-[#a8f000] shrink-0" />
          <span>{isAr ? 'معاينة HD' : 'Inspect HD'}</span>
        </button>
      </div>

      {/* Fullscreen HD Studio Inspector Modal */}
      {modalOpen &&
        typeof document !== 'undefined' &&
        createPortal(
          <div
            role="dialog"
            aria-modal="true"
            aria-label={isAr ? 'معاينة تفاصيل المجسم بدقة عالية' : 'HD Figurine Studio Inspector'}
            className="fixed inset-0 z-[100] bg-zinc-950 text-white flex flex-col"
          >
            {/* Clean dark studio lighting backdrop */}
            <div
              className="pointer-events-none absolute inset-0"
              aria-hidden="true"
              style={{
                background:
                  'radial-gradient(ellipse 46% 52% at 50% 42%, rgba(255, 240, 218, 0.13) 0%, rgba(168, 240, 0, 0.05) 42%, rgba(9, 9, 11, 0) 76%)',
              }}
            />

            {/* Header bar */}
            <div
              dir={isAr ? 'rtl' : 'ltr'}
              className="relative z-10 flex items-center justify-between gap-4 px-4 sm:px-6 h-14 sm:h-16 border-b border-white/10 shrink-0"
            >
              <div className="min-w-0">
                <p className="font-display text-sm sm:text-base font-bold text-white truncate">
                  {isAr ? 'معاينة المجسم بدقة استوديو' : '13PlayX Studio Inspector'}
                </p>
                <p className="text-[11px] text-zinc-400 truncate">
                  {isAr
                    ? 'اسحب للإمالة أو التحريك · قرّب لمشاهدة تفاصيل الوجه والتطريز والسماعة'
                    : 'Drag to tilt or pan · Zoom in to inspect face, embroidery & speaker details'}
                </p>
              </div>

              <div className="flex items-center gap-2 shrink-0">
                {onActivate && (
                  <button
                    type="button"
                    onClick={() => {
                      closeModal();
                      onActivate();
                    }}
                    className="hidden sm:inline-flex items-center gap-1.5 h-9 px-4 rounded-xl font-display font-bold text-xs text-zinc-950 transition-transform hover:brightness-105 active:scale-[0.98] cursor-pointer whitespace-nowrap"
                    style={{ backgroundColor: 'var(--brand-accent, #a8f000)' }}
                  >
                    <span>{isAr ? 'تسوّق الآن' : 'Shop Now'}</span>
                    <ArrowRight className="w-3.5 h-3.5 rtl:rotate-180" />
                  </button>
                )}
                <button
                  type="button"
                  onClick={closeModal}
                  aria-label={isAr ? 'إغلاق المعاينة' : 'Close inspector'}
                  className="w-9 h-9 rounded-xl bg-zinc-900 border border-white/15 hover:bg-zinc-800 hover:border-white/30 flex items-center justify-center text-white transition-colors cursor-pointer"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>
            </div>

            {/* Full unobstructed high-resolution stage */}
            <div
              ref={modalBoxRef}
              onWheel={handleModalWheel}
              onPointerDown={handleModalPointerDown}
              onPointerMove={handleModalPointerMove}
              onPointerUp={handleModalPointerUp}
              onPointerCancel={handleModalPointerUp}
              onDoubleClick={() =>
                view.scale > 1.2
                  ? applyPreset(MODAL_PRESETS[0])
                  : applyPreset(MODAL_PRESETS[3])
              }
              className="relative flex-1 min-h-0 w-full overflow-hidden flex items-center justify-center p-6 sm:p-10 select-none cursor-grab active:cursor-grabbing"
              style={{ perspective: '1300px', touchAction: 'none' }}
            >
              <div
                className="relative h-full max-h-[82vh] max-w-full aspect-[2/3] flex items-end justify-center will-change-transform"
                style={{
                  transformStyle: 'preserve-3d',
                  transform: `scale(${view.scale}) translate(${view.tx}%, ${view.ty}%) rotateX(${view.rotX}deg) rotateY(${view.rotY}deg)`,
                  transition: modalDragging
                    ? 'none'
                    : 'transform 420ms cubic-bezier(0.22, 1, 0.36, 1)',
                }}
              >
                <CollectorTurntableBase spinning={view.scale <= 1.15} />

                <img
                  src={imageSrc}
                  alt={alt}
                  draggable={false}
                  className="relative z-10 w-full h-full object-contain block pointer-events-none select-none"
                  style={{
                    transform: 'translateZ(20px)',
                    filter: `drop-shadow(${(-view.rotY * 0.9).toFixed(1)}px 24px 32px rgba(0, 0, 0, 0.88)) drop-shadow(0 -2px 14px rgba(255, 238, 212, 0.16))`,
                  }}
                />
              </div>
            </div>

            {/* Clean bottom control dock */}
            <div
              dir={isAr ? 'rtl' : 'ltr'}
              className="relative z-10 px-3 sm:px-6 py-3 sm:py-4 border-t border-white/10 bg-zinc-950 shrink-0"
            >
              <div className="max-w-4xl mx-auto flex flex-wrap items-center justify-center gap-2">
                <div className="inline-flex items-center gap-1 p-1 rounded-xl bg-zinc-900 border border-white/10 overflow-x-auto max-w-full">
                  {MODAL_PRESETS.map((preset) => {
                    const isActive = activePreset === preset.id;
                    return (
                      <button
                        key={preset.id}
                        type="button"
                        onClick={() => applyPreset(preset)}
                        className={`h-8 sm:h-9 px-3 sm:px-3.5 rounded-lg text-xs font-semibold transition-colors cursor-pointer whitespace-nowrap shrink-0 ${
                          isActive
                            ? 'bg-[#a8f000] text-zinc-950 font-bold'
                            : 'text-zinc-300 hover:text-white hover:bg-zinc-800'
                        }`}
                      >
                        {isAr ? preset.labelAr : preset.labelEn}
                      </button>
                    );
                  })}
                </div>

                <div className="inline-flex items-center gap-1 p-1 rounded-xl bg-zinc-900 border border-white/10">
                  <button
                    type="button"
                    onClick={() => adjustZoom(0.35)}
                    aria-label={isAr ? 'تكبير' : 'Zoom in'}
                    className="w-8 h-8 sm:w-9 sm:h-9 rounded-lg text-zinc-300 hover:text-white hover:bg-zinc-800 flex items-center justify-center transition-colors cursor-pointer"
                  >
                    <ZoomIn className="w-4 h-4" />
                  </button>

                  <span className="px-1.5 text-[11px] font-mono tabular-nums text-zinc-400 select-none">
                    {Math.round(view.scale * 100)}%
                  </span>

                  <button
                    type="button"
                    onClick={() => adjustZoom(-0.35)}
                    aria-label={isAr ? 'تصغير' : 'Zoom out'}
                    className="w-8 h-8 sm:w-9 sm:h-9 rounded-lg text-zinc-300 hover:text-white hover:bg-zinc-800 flex items-center justify-center transition-colors cursor-pointer"
                  >
                    <ZoomOut className="w-4 h-4" />
                  </button>

                  <button
                    type="button"
                    onClick={() => applyPreset(MODAL_PRESETS[0])}
                    aria-label={isAr ? 'إعادة الضبط' : 'Reset view'}
                    className="w-8 h-8 sm:w-9 sm:h-9 rounded-lg text-zinc-300 hover:text-white hover:bg-zinc-800 flex items-center justify-center transition-colors cursor-pointer"
                  >
                    <RotateCcw className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>
            </div>
          </div>,
          document.body
        )}
    </div>
  );
}
