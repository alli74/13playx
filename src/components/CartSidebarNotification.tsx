import React, { useEffect, useRef, useState } from 'react';
import { ArrowRight, CheckCircle2, ShoppingBag, X } from 'lucide-react';
import { useStore } from '../context/StoreContext';
import { ResilientImage } from './ResilientImage';

const AUTO_DISMISS_MS = 4600;

export function CartSidebarNotification() {
  const {
    cartNotification,
    dismissCartNotification,
    cartCount,
    cartSubtotal,
    cartDrawerOpen,
    setCartDrawerOpen,
    navigate,
    t,
  } = useStore();

  const [paused, setPaused] = useState(false);
  const remainingRef = useRef<number>(AUTO_DISMISS_MS);
  const startedAtRef = useRef<number>(0);

  // Reset timer whenever a new item notification arrives
  useEffect(() => {
    if (!cartNotification) return;
    remainingRef.current = AUTO_DISMISS_MS;
    startedAtRef.current = Date.now();
    setPaused(false);
  }, [cartNotification?.id]);

  // Dismiss automatically if the full CartDrawer opens
  useEffect(() => {
    if (cartDrawerOpen && cartNotification) {
      dismissCartNotification();
    }
  }, [cartDrawerOpen, cartNotification, dismissCartNotification]);

  // Auto-dismiss countdown that pauses cleanly on hover/focus
  useEffect(() => {
    if (!cartNotification || paused) return;
    startedAtRef.current = Date.now();
    const timer = window.setTimeout(() => {
      dismissCartNotification();
    }, Math.max(250, remainingRef.current));

    return () => {
      window.clearTimeout(timer);
      const elapsed = Date.now() - startedAtRef.current;
      remainingRef.current = Math.max(0, remainingRef.current - elapsed);
    };
  }, [cartNotification, paused, dismissCartNotification]);

  if (!cartNotification || cartDrawerOpen) return null;

  return (
    <aside
      key={cartNotification.id}
      role="status"
      aria-live="polite"
      aria-label={t('addedToCartTitle')}
      onMouseEnter={() => setPaused(true)}
      onMouseLeave={() => setPaused(false)}
      onFocus={() => setPaused(true)}
      onBlur={() => setPaused(false)}
      className="cart-sidebar-notify-card cart-sidebar-notify-enter fixed top-20 end-4 z-[130] w-[calc(100vw-2rem)] sm:w-[376px] rounded-2xl bg-zinc-950/95 backdrop-blur-xl text-white border border-white/15 shadow-[0_24px_48px_-16px_rgba(9,9,11,0.7)] overflow-hidden"
    >
      {/* Top Status Strip */}
      <div className="px-4 py-3 border-b border-white/10 flex items-center justify-between gap-3">
        <div className="flex items-center gap-2 min-w-0">
          <CheckCircle2 className="w-4 h-4 shrink-0" style={{ color: 'var(--brand-accent)' }} />
          <span className="font-display text-xs font-bold text-white truncate">
            {t('addedToCartTitle')}
          </span>
          <span aria-hidden="true" className="text-zinc-600">·</span>
          <span className="text-xs font-mono text-zinc-400 tabular-nums shrink-0">
            {cartCount} {cartCount === 1 ? t('editionsSingular') : t('editionsPlural')}
          </span>
        </div>

        <button
          type="button"
          onClick={dismissCartNotification}
          aria-label="Close"
          className="w-8 h-8 -me-1 rounded-lg flex items-center justify-center text-zinc-400 hover:text-white hover:bg-white/10 transition-colors cursor-pointer shrink-0 focus-visible:outline-white"
        >
          <X className="w-4 h-4" />
        </button>
      </div>

      {/* Product Preview Row */}
      <div className="p-4 flex items-center gap-3.5">
        <button
          type="button"
          onClick={() => {
            dismissCartNotification();
            navigate(`/product/${cartNotification.slug}`);
          }}
          className="w-16 h-16 rounded-xl bg-[#edf0f4] p-1 border border-white/15 overflow-hidden shrink-0 cursor-pointer focus-visible:outline-white"
        >
          <ResilientImage
            src={cartNotification.image}
            alt={cartNotification.name}
            className="w-full h-full object-contain"
          />
        </button>

        <div className="flex-1 min-w-0 space-y-1">
          <button
            type="button"
            onClick={() => {
              dismissCartNotification();
              navigate(`/product/${cartNotification.slug}`);
            }}
            className="text-start w-full cursor-pointer focus-visible:outline-white rounded"
          >
            <h3 className="font-display text-sm font-bold text-white line-clamp-1 hover:underline underline-offset-4">
              {cartNotification.name}
            </h3>
          </button>

          <p className="text-xs text-zinc-400 tabular-nums truncate">
            <span>{cartNotification.quantity} × {cartNotification.unitPrice.toLocaleString()} {t('currency')}</span>
            {cartNotification.variantLabel && (
              <>
                <span aria-hidden="true"> · </span>
                <span>{cartNotification.variantLabel}</span>
              </>
            )}
          </p>

          <p className="text-xs text-zinc-300 tabular-nums">
            <span className="text-zinc-500">{t('subtotalLabel')}: </span>
            <span className="font-display font-bold text-white">
              {cartSubtotal.toLocaleString()} {t('currency')}
            </span>
          </p>
        </div>
      </div>

      {/* Action Footer */}
      <div className="px-4 pb-4 grid grid-cols-2 gap-2.5">
        <button
          type="button"
          onClick={() => {
            dismissCartNotification();
            setCartDrawerOpen(true);
          }}
          className="min-h-[40px] px-3 rounded-xl border border-white/15 bg-white/[0.06] hover:bg-white/[0.12] text-xs font-semibold text-white inline-flex items-center justify-center gap-1.5 whitespace-nowrap transition-studio cursor-pointer focus-visible:outline-white"
        >
          <ShoppingBag className="w-3.5 h-3.5 shrink-0" />
          <span>{t('viewCartBtn')}</span>
        </button>

        <button
          type="button"
          onClick={() => {
            dismissCartNotification();
            navigate('/checkout');
          }}
          className="min-h-[40px] px-3 rounded-xl font-display font-bold text-xs text-zinc-950 inline-flex items-center justify-center gap-1.5 whitespace-nowrap transition-studio hover:brightness-105 active:scale-[0.98] cursor-pointer focus-visible:outline-white"
          style={{ backgroundColor: 'var(--brand-accent)' }}
        >
          <span>{t('proceedCheckout')}</span>
          <ArrowRight className="w-3.5 h-3.5 rtl:rotate-180 shrink-0" />
        </button>
      </div>

      {/* GPU-Composited Auto-Dismiss Progress Line */}
      <div className="h-[2px] w-full bg-white/10 overflow-hidden">
        <div
          className="cart-sidebar-progress-bar h-full w-full"
          style={{ backgroundColor: 'var(--brand-accent)' }}
        />
      </div>
    </aside>
  );
}
