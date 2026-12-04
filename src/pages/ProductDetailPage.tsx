import React, { useEffect, useMemo, useState } from 'react';
import { ArrowLeft, Heart, MessageCircle, Mic, Minus, Plus, ShoppingBag, Truck, ZoomIn, X } from 'lucide-react';
import { useStore } from '../context/StoreContext';
import { apiFetch } from '../lib/localApi';
import { ProductCard } from '../components/ProductCard';
import { ResilientImage } from '../components/ResilientImage';
import { getLocalizedCategoryText, getLocalizedProductText } from '../i18n';
import type { Product } from '../types';

export function ProductDetailPage({ slug }: { slug: string }) {
  const { products: allProducts, navigate, addToCart, toggleWishlist, isWishlisted, settings, lang, t, openWhatsappNotice } =
    useStore();

  const cachedMatch = useMemo(
    () => allProducts.find((p) => p.slug === slug) || null,
    [allProducts, slug]
  );

  const cachedRelated = useMemo(() => {
    if (!cachedMatch) return [];
    return allProducts
      .filter((p) => p.id !== cachedMatch.id && (p.category_id === cachedMatch.category_id || p.is_best_seller))
      .sort((a, b) => {
        const sameCatA = a.category_id === cachedMatch.category_id ? 0 : 1;
        const sameCatB = b.category_id === cachedMatch.category_id ? 0 : 1;
        if (sameCatA !== sameCatB) return sameCatA - sameCatB;
        return (b.sales_count || 0) - (a.sales_count || 0);
      })
      .slice(0, 3);
  }, [allProducts, cachedMatch]);

  const [fetchedProduct, setFetchedProduct] = useState<Product | null>(null);
  const [fetchedRelated, setFetchedRelated] = useState<Product[]>([]);
  const [loading, setLoading] = useState(!cachedMatch);
  const [notFound, setNotFound] = useState(false);

  const [activeImage, setActiveImage] = useState('');
  const [zoomOpen, setZoomOpen] = useState(false);
  const [quantity, setQuantity] = useState(1);
  const [selectedVariantIdx, setSelectedVariantIdx] = useState(0);

  const product = cachedMatch || fetchedProduct;
  const related = cachedMatch ? cachedRelated : fetchedRelated;

  useEffect(() => {
    if (cachedMatch) {
      setActiveImage(cachedMatch.main_image || cachedMatch.images?.[0]?.image_url || '');
      setQuantity(1);
      setSelectedVariantIdx(0);
      setLoading(false);
      setNotFound(false);
      return;
    }

    let active = true;
    const load = async () => {
      setLoading(true);
      setNotFound(false);
      try {
        const res = await apiFetch(`/api/store/products/${encodeURIComponent(slug)}`);
        if (!res.ok) {
          if (active) setNotFound(true);
          return;
        }
        const data = await res.json();
        if (active) {
          setFetchedProduct(data.product);
          setFetchedRelated(data.related || []);
          setActiveImage(data.product.main_image || data.product.images?.[0]?.image_url || '');
          setQuantity(1);
          setSelectedVariantIdx(0);
        }
      } catch {
        if (active) setNotFound(true);
      } finally {
        if (active) setLoading(false);
      }
    };
    load();
    return () => {
      active = false;
    };
  }, [slug, cachedMatch]);

  useEffect(() => {
    if (!zoomOpen) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setZoomOpen(false);
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [zoomOpen]);

  if (loading) {
    return (
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 animate-pulse grid lg:grid-cols-12 gap-8">
        <div className="lg:col-span-7 aspect-square sm:aspect-[5/4] bg-zinc-100 rounded-2xl" />
        <div className="lg:col-span-5 space-y-4">
          <div className="h-4 w-1/3 bg-zinc-200 rounded" />
          <div className="h-8 w-3/4 bg-zinc-200 rounded" />
          <div className="h-6 w-1/4 bg-zinc-200 rounded" />
          <div className="h-32 w-full bg-zinc-100 rounded-xl" />
        </div>
      </div>
    );
  }

  if (notFound || !product) {
    return (
      <div className="max-w-3xl mx-auto px-4 py-20 text-center">
        <h1 className="font-display text-2xl font-bold text-zinc-950">{t('productNotFound')}</h1>
        <p className="text-sm text-zinc-500 mt-2">{t('productNotFoundSub')}</p>
        <button
          type="button"
          onClick={() => navigate('/shop')}
          className="mt-6 min-h-[44px] px-6 py-2.5 rounded-xl bg-zinc-950 text-white text-sm font-semibold cursor-pointer"
        >
          {t('backToCatalog')}
        </button>
      </div>
    );
  }

  const localizedProduct = getLocalizedProductText(product, lang);
  const localizedCatName = product.category_name
    ? getLocalizedCategoryText(product.category_slug || '', product.category_name, '', lang).name
    : t('collectibleFallback');

  const gallery = product.images.length > 0 ? product.images.map((im) => im.image_url) : [product.main_image].filter(Boolean);
  const localizedVariants = localizedProduct.variants || [];
  const selectedVariant = localizedVariants[selectedVariantIdx];
  const variantDelta = selectedVariant ? selectedVariant.price_delta : 0;
  const hasDiscount = product.sale_price !== null && product.sale_price < product.regular_price;
  const basePrice = hasDiscount ? product.sale_price! : product.regular_price;
  const finalPrice = basePrice + variantDelta;
  const regularWithDelta = product.regular_price + variantDelta;
  const discountPct = hasDiscount
    ? Math.round(((product.regular_price - product.sale_price!) / product.regular_price) * 100)
    : 0;

  const wishlisted = isWishlisted(product.id);
  const whatsappNumber = (settings?.payment.whatsappNumber || '201554941515').replace(/\D/g, '');
  const inquiryMessage =
    lang === 'ar'
      ? `مرحبًا 13PlayX، أرغب في الاستفسار عن المنتج:\nالمنتج: ${localizedProduct.name}\nالكود: ${product.sku}\nالسعر: ${finalPrice.toLocaleString()} ${t('currency')}`
      : `Hello 13PlayX! I have a question about:\nProduct: ${localizedProduct.name}\nSKU: ${product.sku}\nPrice: ${finalPrice.toLocaleString()} ${t('currency')}`;
  const whatsappInquiry = `https://wa.me/${whatsappNumber}?text=${encodeURIComponent(inquiryMessage)}`;

  const handleBuyNow = () => {
    addToCart(localizedProduct, quantity, selectedVariant?.option_value, variantDelta, {
      silentNotification: true,
    });
    navigate('/checkout');
  };

  const deliveryWindowText =
    lang === 'en' ? t('deliveryEstimateDefault') : settings?.shipping.deliveryEstimate || t('deliveryEstimateDefault');

  const spaLink = (to: string) => (e: React.MouseEvent<HTMLAnchorElement>) => {
    if (e.metaKey || e.ctrlKey || e.shiftKey || e.altKey || e.button !== 0) return;
    e.preventDefault();
    navigate(to);
  };

  // Only list concise non-empty specification rows
  const specRows: Array<{ label: string; value: string }> = [];
  if (localizedProduct.dimensions) specRows.push({ label: t('dimensionsLabel'), value: localizedProduct.dimensions });
  if (localizedProduct.materials) specRows.push({ label: t('materialsLabel'), value: localizedProduct.materials });
  for (const sp of localizedProduct.specifications || []) {
    if (sp.label && sp.value) specRows.push(sp);
  }
  if (localizedProduct.care_info) specRows.push({ label: t('careLabel'), value: localizedProduct.care_info });

  const overviewText =
    localizedProduct.full_description && localizedProduct.full_description !== localizedProduct.short_description
      ? localizedProduct.full_description
      : '';

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6 sm:py-10 pb-24 lg:pb-12">
      {/* Breadcrumb */}
      <nav aria-label="Breadcrumb" className="flex items-center gap-2 text-xs text-zinc-500 mb-5">
        <a href="/shop" onClick={spaLink('/shop')} className="inline-flex items-center gap-1.5 hover:text-zinc-950 py-1">
          <ArrowLeft className="w-3.5 h-3.5 rtl:rotate-180" />
          <span>{t('catalogCrumb')}</span>
        </a>
        <span aria-hidden="true">/</span>
        {product.category_name && (
          <>
            <a
              href={`/shop?category=${encodeURIComponent(product.category_slug || '')}`}
              onClick={spaLink(`/shop?category=${encodeURIComponent(product.category_slug || '')}`)}
              className="hover:text-zinc-950 py-1 shrink-0"
            >
              {localizedCatName}
            </a>
            <span aria-hidden="true">/</span>
          </>
        )}
        <span className="text-zinc-900 font-semibold truncate">{localizedProduct.name}</span>
      </nav>

      {/* Main Split: Gallery + Concise Purchase Panel */}
      <div className="grid lg:grid-cols-12 gap-6 lg:gap-12 items-start">
        {/* Left Gallery */}
        <div className="lg:col-span-7 space-y-3 lg:sticky lg:top-24">
          <div className="relative aspect-square sm:aspect-[5/4] rounded-2xl bg-[#edf0f4] border border-zinc-200/90 overflow-hidden group">
            <button
              type="button"
              onClick={() => setZoomOpen(true)}
              aria-label="Zoom image"
              className="w-full h-full block cursor-zoom-in p-3 sm:p-5"
            >
              <ResilientImage
                src={activeImage}
                alt={`${localizedProduct.name} — ${localizedCatName} (${product.sku})`}
                loading="eager"
                fetchPriority="high"
                decoding="sync"
                className="w-full h-full object-contain transition-transform duration-300 group-hover:scale-[1.03]"
              />
            </button>
            <button
              type="button"
              onClick={() => setZoomOpen(true)}
              aria-label="Zoom image"
              className="absolute bottom-3 end-3 w-10 h-10 rounded-xl bg-white/95 border border-zinc-200 flex items-center justify-center text-zinc-800 shadow-sm hover:bg-white cursor-pointer"
            >
              <ZoomIn className="w-4 h-4" />
            </button>
          </div>

          {gallery.length > 1 && (
            <div className="flex items-center gap-2.5 overflow-x-auto no-scrollbar pb-1">
              {gallery.map((imgUrl, idx) => (
                <button
                  key={idx}
                  type="button"
                  onClick={() => setActiveImage(imgUrl)}
                  className={`w-20 sm:w-24 aspect-square shrink-0 rounded-xl overflow-hidden border-2 transition-studio cursor-pointer bg-[#edf0f4] p-1 ${
                    activeImage === imgUrl ? 'border-zinc-950 ring-2 ring-zinc-950/15' : 'border-transparent hover:border-zinc-300'
                  }`}
                >
                  <ResilientImage src={imgUrl} alt={`${localizedProduct.name} ${idx + 1}`} className="w-full h-full object-contain" />
                </button>
              ))}
            </div>
          )}
        </div>

        {/* Right Purchase Panel (Concise & Scannable) */}
        <div className="lg:col-span-5 space-y-5 lg:sticky lg:top-24">
          <div className="space-y-2 border-b border-zinc-200 pb-5">
            <div className="flex flex-wrap items-center gap-2 text-xs text-zinc-500">
              <span className="font-medium">{localizedCatName}</span>
              <span aria-hidden="true" className="text-zinc-300">·</span>
              <span className="font-mono">{product.sku}</span>
            </div>

            <h1 className="font-display text-2xl sm:text-3xl font-extrabold text-zinc-950 tracking-tight text-balance">
              {localizedProduct.name}
            </h1>

            {localizedProduct.short_description && (
              <p className="text-sm text-zinc-600 leading-relaxed">{localizedProduct.short_description}</p>
            )}

            <div className="pt-2 flex items-baseline gap-3 tabular-nums">
              <span className="font-display text-2xl sm:text-3xl font-extrabold text-zinc-950">
                {finalPrice.toLocaleString()} {t('currency')}
              </span>
              {hasDiscount && (
                <>
                  <span className="text-base text-zinc-400 line-through">
                    {regularWithDelta.toLocaleString()} {t('currency')}
                  </span>
                  <span className="text-xs font-bold text-emerald-700">
                    {t('savePct')} {discountPct}%
                  </span>
                </>
              )}
            </div>

            <div className="text-xs font-semibold tabular-nums">
              {product.stock_quantity > product.low_stock_threshold ? (
                <span className="text-emerald-700">
                  {t('inStockCount')} ({product.stock_quantity})
                </span>
              ) : product.stock_quantity > 0 ? (
                <span className="text-amber-700">
                  {t('lowStockLeft')} {product.stock_quantity}
                </span>
              ) : (
                <span className="text-red-600">{t('statusOutOfStock')}</span>
              )}
            </div>
          </div>

          {/* Variants */}
          {localizedVariants.length > 0 && (
            <div className="space-y-2">
              <label className="block text-xs font-semibold text-zinc-700">
                {localizedVariants[0].name}: <span className="text-zinc-950 font-bold">{selectedVariant?.option_value}</span>
              </label>
              <div className="flex flex-wrap gap-2">
                {localizedVariants.map((v, idx) => (
                  <button
                    key={idx}
                    type="button"
                    onClick={() => setSelectedVariantIdx(idx)}
                    className={`min-h-[40px] px-3.5 py-2 rounded-xl text-xs font-semibold border transition-studio cursor-pointer ${
                      selectedVariantIdx === idx
                        ? 'bg-zinc-950 text-white border-zinc-950'
                        : 'bg-white text-zinc-800 border-zinc-300 hover:border-zinc-950'
                    }`}
                  >
                    {v.option_value}
                    {v.price_delta !== 0 && ` (${v.price_delta > 0 ? '+' : ''}${v.price_delta} ${t('currency')})`}
                  </button>
                ))}
              </div>
            </div>
          )}

          {/* Quantity & Actions */}
          <div className="space-y-2.5">
            <div className="flex items-center gap-2.5">
              <div className="inline-flex items-center border border-zinc-300 rounded-xl h-12 overflow-hidden bg-white">
                <button
                  type="button"
                  onClick={() => setQuantity((q) => Math.max(1, q - 1))}
                  aria-label="Decrease quantity"
                  className="w-10 h-full flex items-center justify-center text-zinc-700 hover:bg-zinc-100 cursor-pointer"
                >
                  <Minus className="w-4 h-4" />
                </button>
                <span className="w-9 text-center text-sm font-bold tabular-nums">{quantity}</span>
                <button
                  type="button"
                  onClick={() => setQuantity((q) => Math.min(Math.max(1, product.stock_quantity), q + 1))}
                  disabled={quantity >= product.stock_quantity}
                  aria-label="Increase quantity"
                  className="w-10 h-full flex items-center justify-center text-zinc-700 hover:bg-zinc-100 disabled:opacity-40 cursor-pointer"
                >
                  <Plus className="w-4 h-4" />
                </button>
              </div>

              <button
                type="button"
                disabled={product.stock_quantity <= 0}
                onClick={() => addToCart(localizedProduct, quantity, selectedVariant?.option_value, variantDelta)}
                className="flex-1 h-12 px-5 rounded-xl bg-zinc-950 text-white font-display font-bold text-sm hover:bg-zinc-800 active:scale-[0.99] disabled:opacity-40 cursor-pointer inline-flex items-center justify-center gap-2 transition-studio"
              >
                <ShoppingBag className="w-4 h-4 shrink-0" />
                <span>{product.stock_quantity > 0 ? t('addToCart') : t('statusOutOfStock')}</span>
              </button>

              <button
                type="button"
                onClick={() => toggleWishlist(product.id)}
                aria-label={t('navWishlist')}
                className={`w-12 h-12 rounded-xl border flex items-center justify-center transition-studio cursor-pointer shrink-0 ${
                  wishlisted
                    ? 'bg-zinc-950 border-zinc-950 text-white'
                    : 'bg-white border-zinc-300 text-zinc-700 hover:border-zinc-950'
                }`}
              >
                <Heart className={`w-5 h-5 ${wishlisted ? 'fill-current' : ''}`} />
              </button>
            </div>

            <button
              type="button"
              disabled={product.stock_quantity <= 0}
              onClick={handleBuyNow}
              className="w-full h-12 px-6 rounded-xl font-display font-bold text-sm text-zinc-950 disabled:opacity-40 cursor-pointer transition-studio hover:brightness-105 active:scale-[0.99]"
              style={{ backgroundColor: 'var(--brand-accent)' }}
            >
              {t('buyNow')}
            </button>

            <button
              type="button"
              onClick={() =>
                openWhatsappNotice({
                  url: whatsappInquiry,
                  totalAmount: finalPrice * quantity,
                  productName: localizedProduct.name,
                })
              }
              className="w-full min-h-[42px] px-4 rounded-xl border border-zinc-300 bg-white text-xs font-semibold text-zinc-800 hover:bg-zinc-50 hover:border-zinc-400 flex items-center justify-center gap-2 transition-colors cursor-pointer"
            >
              <MessageCircle className="w-4 h-4 shrink-0" />
              <span>{t('askWhatsapp')}</span>
            </button>
          </div>

          {/* Compact Trust Strip */}
          <div className="pt-2 space-y-2 text-xs text-zinc-600 border-t border-zinc-100">
            <div className="flex items-center gap-2">
              <Mic className="w-3.5 h-3.5 text-zinc-950 shrink-0" />
              <span>{t('customOrderHint')}</span>
            </div>
            <div className="flex items-center gap-2">
              <Truck className="w-3.5 h-3.5 text-zinc-950 shrink-0" />
              <span>{deliveryWindowText}</span>
            </div>
          </div>
        </div>
      </div>

      {/* Concise Editorial Overview + Specs (Only rendered when populated) */}
      {(overviewText || specRows.length > 0) && (
        <div className="mt-12 border-t border-zinc-200 pt-8 grid lg:grid-cols-12 gap-8 items-start">
          {overviewText && (
            <div className={`${specRows.length > 0 ? 'lg:col-span-6' : 'lg:col-span-8'} space-y-3`}>
              <h2 className="font-display text-lg font-extrabold text-zinc-950">{t('tabDescription')}</h2>
              <p className="text-sm sm:text-[15px] text-zinc-700 leading-relaxed whitespace-pre-line">
                {overviewText}
              </p>
            </div>
          )}

          {specRows.length > 0 && (
            <div className={overviewText ? 'lg:col-span-6' : 'lg:col-span-8'}>
              <h2 className="font-display text-lg font-extrabold text-zinc-950 mb-3">{t('tabSpecs')}</h2>
              <div className="divide-y divide-zinc-200 border border-zinc-200 rounded-2xl overflow-hidden text-xs sm:text-sm">
                {specRows.map((row, idx) => (
                  <div key={idx} className={`grid grid-cols-3 p-3.5 ${idx % 2 === 0 ? 'bg-white' : 'bg-zinc-50/70'}`}>
                    <span className="font-semibold text-zinc-600">{row.label}</span>
                    <span className="col-span-2 text-zinc-950 tabular-nums">{row.value}</span>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
      )}

      {/* Related Products */}
      {related.length > 0 && (
        <div className="mt-12 pt-8 border-t border-zinc-200">
          <h2 className="font-display text-xl sm:text-2xl font-extrabold text-zinc-950 mb-5">{t('youMayAlsoLike')}</h2>
          <div className="grid grid-cols-2 lg:grid-cols-3 gap-3.5 sm:gap-5">
            {related.map((rel) => (
              <ProductCard key={rel.id} product={rel} />
            ))}
          </div>
        </div>
      )}

      {/* Mobile Thumb-Zone Sticky Purchase Bar (< 10% viewport height) */}
      <div className="lg:hidden fixed inset-x-0 bottom-0 z-30 bg-white/95 backdrop-blur-md border-t border-zinc-200 px-4 py-2.5 shadow-[0_-8px_24px_rgba(9,9,11,0.08)]">
        <div className="max-w-7xl mx-auto flex items-center justify-between gap-3">
          <div className="min-w-0 tabular-nums">
            <p className="text-[11px] text-zinc-500 truncate">{localizedProduct.name}</p>
            <p className="font-display text-base font-extrabold text-zinc-950">
              {finalPrice.toLocaleString()} {t('currency')}
            </p>
          </div>
          <button
            type="button"
            disabled={product.stock_quantity <= 0}
            onClick={() => addToCart(localizedProduct, quantity, selectedVariant?.option_value, variantDelta)}
            className="min-h-[44px] px-5 rounded-xl font-display font-bold text-xs text-zinc-950 inline-flex items-center justify-center gap-2 shrink-0 cursor-pointer disabled:opacity-45"
            style={{ backgroundColor: 'var(--brand-accent)' }}
          >
            <ShoppingBag className="w-4 h-4 shrink-0" />
            <span>{product.stock_quantity > 0 ? t('addToCart') : t('statusOutOfStock')}</span>
          </button>
        </div>
      </div>

      {/* Fullscreen Zoom Modal */}
      {zoomOpen && (
        <div
          className="fixed inset-0 z-50 bg-black/92 backdrop-blur-xs flex items-center justify-center p-4"
          onClick={() => setZoomOpen(false)}
        >
          <button
            type="button"
            onClick={() => setZoomOpen(false)}
            aria-label="Close"
            className="absolute top-4 end-4 w-11 h-11 rounded-xl bg-white/15 text-white hover:bg-white/25 flex items-center justify-center cursor-pointer"
          >
            <X className="w-6 h-6" />
          </button>
          <img
            src={activeImage}
            alt={localizedProduct.name}
            className="max-w-full max-h-[88vh] rounded-2xl object-contain"
            onClick={(e) => e.stopPropagation()}
          />
        </div>
      )}
    </div>
  );
}
