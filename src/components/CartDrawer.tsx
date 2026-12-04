import React from 'react';
import { Minus, Plus, ShoppingBag, Trash2, X } from 'lucide-react';
import { useStore } from '../context/StoreContext';
import { ResilientImage } from './ResilientImage';

export function CartDrawer() {
  const {
    cart,
    cartCount,
    cartSubtotal,
    cartDrawerOpen,
    setCartDrawerOpen,
    updateCartQuantity,
    removeFromCart,
    settings,
    navigate,
    t,
  } = useStore();

  if (!cartDrawerOpen) return null;

  const freeThreshold = settings?.shipping.freeShippingThreshold || 4000;
  const remainingForFree = Math.max(0, freeThreshold - cartSubtotal);

  return (
    <div className="fixed inset-0 z-50 flex justify-end">
      <div
        className="fixed inset-0 bg-black/50 backdrop-blur-[1px]"
        onClick={() => setCartDrawerOpen(false)}
      />

      <aside
        aria-label={t('shoppingCartTitle')}
        className="relative w-full max-w-md bg-white h-full shadow-2xl flex flex-col"
      >
        {/* Header */}
        <div className="px-6 py-4 border-b border-zinc-200 flex items-center justify-between">
          <div className="flex items-center gap-2.5">
            <ShoppingBag className="w-5 h-5 text-zinc-950" />
            <h2 className="font-display text-lg font-bold text-zinc-950">
              {t('shoppingCartTitle')}{' '}
              <span className="text-zinc-400 font-normal tabular-nums">({cartCount})</span>
            </h2>
          </div>
          <button
            type="button"
            onClick={() => setCartDrawerOpen(false)}
            aria-label="Close"
            className="w-10 h-10 rounded-xl flex items-center justify-center text-zinc-500 hover:text-zinc-950 hover:bg-zinc-100 transition-colors cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Free Shipping Meter */}
        {cart.length > 0 && freeThreshold > 0 && (
          <div className="px-6 py-3.5 bg-zinc-50 border-b border-zinc-200 text-xs">
            {remainingForFree === 0 ? (
              <p className="font-semibold text-emerald-700">{t('freeShippingUnlocked')}</p>
            ) : (
              <p className="text-zinc-600 tabular-nums">
                {t('addMoreForFreePrefix')}{' '}
                <strong className="text-zinc-950">
                  {remainingForFree.toLocaleString()} {t('currency')}
                </strong>{' '}
                {t('addMoreForFreeSuffix')}
              </p>
            )}
            <div className="mt-2 h-2 w-full bg-zinc-200 rounded-full overflow-hidden">
              <div
                className="h-full transition-all duration-300 rounded-full"
                style={{
                  width: `${Math.min(100, (cartSubtotal / freeThreshold) * 100)}%`,
                  backgroundColor: remainingForFree === 0 ? '#16a34a' : 'var(--brand-accent)',
                }}
              />
            </div>
          </div>
        )}

        {/* Items */}
        <div className="flex-1 overflow-y-auto px-6 py-4 divide-y divide-zinc-100">
          {cart.length === 0 ? (
            <div className="h-full flex flex-col items-center justify-center text-center py-12">
              <div className="w-14 h-14 rounded-2xl bg-zinc-100 border border-zinc-200 flex items-center justify-center text-zinc-500 mb-4">
                <ShoppingBag className="w-7 h-7" />
              </div>
              <h3 className="font-display text-lg font-bold text-zinc-950">{t('cartEmptyTitle')}</h3>
              <p className="text-sm text-zinc-500 mt-1.5 max-w-xs leading-relaxed">{t('cartEmptySub')}</p>
              <button
                type="button"
                onClick={() => {
                  setCartDrawerOpen(false);
                  navigate('/shop');
                }}
                className="mt-6 min-h-[42px] px-6 py-2.5 rounded-xl bg-zinc-950 text-white text-sm font-semibold hover:bg-zinc-800 transition-colors cursor-pointer"
              >
                {t('browseCatalogBtn')}
              </button>
            </div>
          ) : (
            cart.map((item) => (
              <div key={`${item.productId}-${item.variantLabel || 'default'}`} className="py-4 flex gap-4">
                <button
                  type="button"
                  onClick={() => {
                    setCartDrawerOpen(false);
                    navigate(`/product/${item.slug}`);
                  }}
                  className="w-20 h-20 rounded-xl bg-[#edf0f4] p-1 border border-zinc-200 overflow-hidden shrink-0 cursor-pointer"
                >
                  <ResilientImage src={item.image} alt={item.name} className="w-full h-full object-contain" />
                </button>

                <div className="flex-1 min-w-0 flex flex-col justify-between">
                  <div>
                    <div className="flex items-start justify-between gap-2">
                      <button
                        type="button"
                        onClick={() => {
                          setCartDrawerOpen(false);
                          navigate(`/product/${item.slug}`);
                        }}
                        className="text-sm font-bold text-zinc-950 text-start line-clamp-1 hover:underline cursor-pointer"
                      >
                        {item.name}
                      </button>
                      <button
                        type="button"
                        onClick={() => removeFromCart(item.productId, item.variantLabel)}
                        aria-label={`Remove ${item.name}`}
                        className="text-zinc-400 hover:text-red-600 p-1.5 rounded-lg hover:bg-red-50 transition-colors cursor-pointer"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                    {item.variantLabel && (
                      <p className="text-xs text-zinc-500 mt-0.5">{item.variantLabel}</p>
                    )}
                    <p className="text-xs font-mono text-zinc-400 mt-0.5">{item.sku}</p>
                  </div>

                  <div className="flex items-center justify-between mt-3">
                    <div className="inline-flex items-center border border-zinc-300 rounded-xl overflow-hidden">
                      <button
                        type="button"
                        onClick={() => updateCartQuantity(item.productId, item.variantLabel, item.quantity - 1)}
                        aria-label="Decrease"
                        className="w-9 h-9 flex items-center justify-center text-zinc-700 hover:bg-zinc-100 cursor-pointer"
                      >
                        <Minus className="w-3.5 h-3.5" />
                      </button>
                      <span className="w-9 text-center text-xs font-bold tabular-nums">
                        {item.quantity}
                      </span>
                      <button
                        type="button"
                        onClick={() => updateCartQuantity(item.productId, item.variantLabel, item.quantity + 1)}
                        disabled={item.quantity >= item.maxStock}
                        aria-label="Increase"
                        className="w-9 h-9 flex items-center justify-center text-zinc-700 hover:bg-zinc-100 disabled:opacity-40 cursor-pointer"
                      >
                        <Plus className="w-3.5 h-3.5" />
                      </button>
                    </div>

                    <div className="text-end tabular-nums">
                      <p className="text-sm font-bold text-zinc-950">
                        {(item.unitPrice * item.quantity).toLocaleString()} {t('currency')}
                      </p>
                      {item.quantity > 1 && (
                        <p className="text-[11px] text-zinc-400">
                          {item.unitPrice.toLocaleString()} {t('eachLabel')}
                        </p>
                      )}
                    </div>
                  </div>
                </div>
              </div>
            ))
          )}
        </div>

        {/* Footer */}
        {cart.length > 0 && (
          <div className="p-6 border-t border-zinc-200 bg-zinc-50 space-y-4">
            <div className="flex items-center justify-between text-sm">
              <span className="text-zinc-600">{t('subtotalLabel')}</span>
              <span className="font-display text-xl font-extrabold text-zinc-950 tabular-nums">
                {cartSubtotal.toLocaleString()} {t('currency')}
              </span>
            </div>
            <p className="text-xs text-zinc-500">{t('shippingNoteAtCheckout')}</p>
            <button
              type="button"
              onClick={() => {
                setCartDrawerOpen(false);
                navigate('/checkout');
              }}
              className="w-full min-h-[46px] py-3.5 px-6 rounded-xl font-display font-bold text-sm text-zinc-950 transition-studio hover:brightness-105 active:scale-[0.99] cursor-pointer"
              style={{ backgroundColor: 'var(--brand-accent)' }}
            >
              {t('proceedCheckout')}
            </button>
          </div>
        )}
      </aside>
    </div>
  );
}
