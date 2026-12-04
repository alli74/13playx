import React from 'react';
import { Heart, ShoppingBag } from 'lucide-react';
import type { Product } from '../types';
import { useStore } from '../context/StoreContext';
import { getLocalizedCategoryText, getLocalizedProductText } from '../i18n';
import { ResilientImage } from './ResilientImage';

export function ProductCard({ product }: { product: Product }) {
  const { navigate, addToCart, toggleWishlist, isWishlisted, settings, lang, t } = useStore();
  const localizedProduct = getLocalizedProductText(product, lang);
  const localizedCatName = product.category_name
    ? getLocalizedCategoryText(product.category_slug || '', product.category_name, '', lang).name
    : t('collectibleFallback');

  const wishlisted = isWishlisted(product.id);
  const hasDiscount = product.sale_price !== null && product.sale_price < product.regular_price;
  const activePrice = hasDiscount ? product.sale_price! : product.regular_price;
  const discountPct = hasDiscount
    ? Math.round(((product.regular_price - product.sale_price!) / product.regular_price) * 100)
    : 0;

  let statusLabel = '';
  if (product.stock_quantity <= 0) statusLabel = t('statusOutOfStock');
  else if (product.stock_quantity <= product.low_stock_threshold) statusLabel = t('statusLimited');
  else if (product.is_best_seller) statusLabel = t('statusBestSeller');
  else if (product.is_new_arrival) statusLabel = t('statusNewArrival');
  else if (product.is_demo && settings?.appearance.showDemoNotice !== false) statusLabel = t('statusDemo');

  const productHref = `/product/${encodeURIComponent(product.slug)}`;
  const handleProductNav = (e: React.MouseEvent<HTMLAnchorElement>) => {
    if (e.metaKey || e.ctrlKey || e.shiftKey || e.altKey || e.button !== 0) return;
    e.preventDefault();
    navigate(productHref);
  };

  return (
    <article className="group flex flex-col bg-white border border-zinc-200/90 rounded-2xl overflow-hidden transition-studio hover:-translate-y-0.5 hover:border-zinc-300 hover:shadow-[0_14px_28px_-14px_rgba(9,9,11,0.16)]">
      {/* Product Stage (1:1 studio framing so full figurine & wooden base stay uncropped) */}
      <div className="relative aspect-square bg-[#edf0f4] overflow-hidden">
        <a
          href={productHref}
          onClick={handleProductNav}
          className="w-full h-full block text-start focus-visible:outline-zinc-950 p-1.5"
          aria-label={localizedProduct.name}
        >
          <ResilientImage
            src={product.main_image}
            alt={`${localizedProduct.name} — ${localizedCatName}`}
            className="w-full h-full object-contain transition-transform duration-300 group-hover:scale-[1.04]"
          />
        </a>

        <button
          type="button"
          onClick={(e) => {
            e.stopPropagation();
            toggleWishlist(product.id);
          }}
          aria-label={t('navWishlist')}
          className={`absolute top-2.5 end-2.5 w-9 h-9 rounded-xl backdrop-blur-sm border flex items-center justify-center transition-studio cursor-pointer ${
            wishlisted
              ? 'bg-zinc-950 border-zinc-950 text-white'
              : 'bg-white/95 border-zinc-200/80 text-zinc-700 hover:text-zinc-950 hover:bg-white'
          }`}
        >
          <Heart className={`w-4 h-4 ${wishlisted ? 'fill-current' : ''}`} />
        </button>
      </div>

      {/* Card Content */}
      <div className="p-3 sm:p-4 flex flex-col flex-1 justify-between gap-3">
        <div className="space-y-1">
          <div className="flex items-center gap-1.5 text-[11px] sm:text-xs text-zinc-500 min-w-0">
            <span className="truncate font-medium">{localizedCatName}</span>
            {statusLabel && (
              <>
                <span aria-hidden="true" className="text-zinc-300 hidden sm:inline">·</span>
                <span
                  className={`hidden sm:inline font-semibold shrink-0 ${
                    product.stock_quantity <= 0
                      ? 'text-red-600'
                      : product.stock_quantity <= product.low_stock_threshold
                      ? 'text-amber-700'
                      : 'text-zinc-800'
                  }`}
                >
                  {statusLabel}
                </span>
              </>
            )}
          </div>

          <a href={productHref} onClick={handleProductNav} className="text-start block w-full">
            <h3 className="font-display text-sm sm:text-base font-bold text-zinc-950 leading-snug line-clamp-1 group-hover:underline decoration-zinc-400 underline-offset-4">
              {localizedProduct.name}
            </h3>
          </a>

          {localizedProduct.short_description && (
            <p className="hidden sm:line-clamp-1 text-xs text-zinc-500 leading-relaxed">
              {localizedProduct.short_description}
            </p>
          )}
        </div>

        <div className="pt-2.5 border-t border-zinc-100 flex items-center justify-between gap-2">
          <div className="flex flex-col min-w-0">
            <div className="flex items-baseline gap-1.5 tabular-nums">
              <span className="font-display text-sm sm:text-base font-extrabold text-zinc-950 whitespace-nowrap">
                {activePrice.toLocaleString()} {t('currency')}
              </span>
              {hasDiscount && (
                <span className="hidden sm:inline text-xs text-zinc-400 line-through whitespace-nowrap">
                  {product.regular_price.toLocaleString()}
                </span>
              )}
            </div>
            {hasDiscount ? (
              <span className="text-[10px] sm:text-[11px] font-semibold text-emerald-700 tabular-nums">
                {t('savePct')} {discountPct}%
              </span>
            ) : (
              <span className="text-[10px] sm:text-[11px] font-mono text-zinc-400 truncate">{product.sku}</span>
            )}
          </div>

          <button
            type="button"
            disabled={product.stock_quantity <= 0}
            onClick={() => addToCart(localizedProduct, 1)}
            aria-label={product.stock_quantity > 0 ? t('add') : t('soldOut')}
            className="inline-flex items-center justify-center gap-1.5 min-h-[38px] sm:min-h-[40px] px-2.5 sm:px-3.5 py-1.5 rounded-xl text-xs font-semibold transition-studio whitespace-nowrap shrink-0 cursor-pointer disabled:opacity-40 disabled:cursor-not-allowed bg-zinc-950 text-white hover:bg-zinc-800 active:scale-[0.98]"
          >
            <ShoppingBag className="w-3.5 h-3.5 shrink-0" />
            <span className="hidden sm:inline">{product.stock_quantity > 0 ? t('add') : t('soldOut')}</span>
          </button>
        </div>
      </div>
    </article>
  );
}
