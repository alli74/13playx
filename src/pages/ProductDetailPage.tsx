import React, { useEffect, useState } from 'react';
import { ArrowLeft, Heart, MessageCircle, Mic, Minus, Plus, ShieldCheck, ShoppingBag, Truck, ZoomIn, X } from 'lucide-react';
import { useStore } from '../context/StoreContext';
import { apiFetch } from '../lib/localApi';
import { ProductCard } from '../components/ProductCard';
import { ResilientImage } from '../components/ResilientImage';
import { getLocalizedCategoryText, getLocalizedProductText } from '../i18n';
import type { Product } from '../types';

export function ProductDetailPage({ slug }: { slug: string }) {
  const { navigate, addToCart, toggleWishlist, isWishlisted, settings, lang, t, openWhatsappNotice } = useStore();
  const [product, setProduct] = useState<Product | null>(null);
  const [related, setRelated] = useState<Product[]>([]);
  const [loading, setLoading] = useState(true);
  const [notFound, setNotFound] = useState(false);

  const [activeImage, setActiveImage] = useState('');
  const [zoomOpen, setZoomOpen] = useState(false);
  const [quantity, setQuantity] = useState(1);
  const [selectedVariantIdx, setSelectedVariantIdx] = useState(0);
  const [activeTab, setActiveTab] = useState<'description' | 'specs' | 'shipping'>('description');

  useEffect(() => {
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
          setProduct(data.product);
          setRelated(data.related || []);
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
  }, [slug]);

  if (loading) {
    return (
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 animate-pulse grid lg:grid-cols-12 gap-10">
        <div className="lg:col-span-7 aspect-[4/3] bg-zinc-100 rounded-2xl" />
        <div className="lg:col-span-5 space-y-4">
          <div className="h-4 w-1/3 bg-zinc-200 rounded" />
          <div className="h-8 w-3/4 bg-zinc-200 rounded" />
          <div className="h-6 w-1/4 bg-zinc-200 rounded" />
          <div className="h-32 w-full bg-zinc-100 rounded" />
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
          className="mt-6 px-5 py-2.5 rounded-lg bg-zinc-950 text-white text-sm font-semibold cursor-pointer"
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
    addToCart(localizedProduct, quantity, selectedVariant?.option_value, variantDelta);
    navigate('/checkout');
  };

  const deliveryWindowText =
    lang === 'en' ? t('deliveryEstimateDefault') : settings?.shipping.deliveryEstimate || t('deliveryEstimateDefault');

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 lg:py-12">
      {/* Breadcrumb */}
      <div className="flex items-center gap-2 text-xs text-zinc-500 mb-6">
        <button type="button" onClick={() => navigate('/shop')} className="inline-flex items-center gap-1 hover:text-zinc-950 cursor-pointer">
          <ArrowLeft className="w-3.5 h-3.5 rtl:rotate-180" />
          <span>{t('catalogCrumb')}</span>
        </button>
        <span>/</span>
        {product.category_name && (
          <>
            <button
              type="button"
              onClick={() => navigate(`/shop?category=${encodeURIComponent(product.category_slug || '')}`)}
              className="hover:text-zinc-950 cursor-pointer"
            >
              {localizedCatName}
            </button>
            <span>/</span>
          </>
        )}
        <span className="text-zinc-900 font-medium truncate">{localizedProduct.name}</span>
      </div>

      {/* Main Split: Sticky Gallery + Contiguous Purchase Module */}
      <div className="grid lg:grid-cols-12 gap-8 lg:gap-12 items-start">
        {/* Left Gallery */}
        <div className="lg:col-span-7 space-y-4 lg:sticky lg:top-24">
          <div className="relative aspect-[4/3] rounded-2xl bg-zinc-100 border border-zinc-200 overflow-hidden group">
            <ResilientImage
              src={activeImage}
              alt={localizedProduct.name}
              className="w-full h-full object-cover transition-transform duration-300 group-hover:scale-105 cursor-zoom-in"
            />
            <button
              type="button"
              onClick={() => setZoomOpen(true)}
              aria-label="Zoom image"
              className="absolute bottom-4 end-4 w-10 h-10 rounded-lg bg-white/95 border border-zinc-200 flex items-center justify-center text-zinc-800 shadow-sm hover:bg-white cursor-pointer"
            >
              <ZoomIn className="w-4 h-4" />
            </button>
          </div>

          {gallery.length > 1 && (
            <div className="grid grid-cols-4 sm:grid-cols-5 gap-3">
              {gallery.map((imgUrl, idx) => (
                <button
                  key={idx}
                  type="button"
                  onClick={() => setActiveImage(imgUrl)}
                  className={`aspect-[4/3] rounded-lg overflow-hidden border-2 transition-colors cursor-pointer bg-zinc-100 ${
                    activeImage === imgUrl ? 'border-zinc-950' : 'border-transparent hover:border-zinc-300'
                  }`}
                >
                  <ResilientImage src={imgUrl} alt={`${localizedProduct.name} ${idx + 1}`} className="w-full h-full object-cover" />
                </button>
              ))}
            </div>
          )}
        </div>

        {/* Right Purchase Module */}
        <div className="lg:col-span-5 space-y-6">
          <div className="space-y-2 border-b border-zinc-200 pb-5">
            <div className="flex flex-wrap items-center gap-2 text-xs text-zinc-500">
              <span>{localizedCatName}</span>
              <span>/</span>
              <span className="font-mono">{product.sku}</span>
              {product.is_demo === 1 && (
                <>
                  <span>/</span>
                  <span className="font-semibold text-zinc-800">{t('statusDemo')}</span>
                </>
              )}
            </div>

            <h1 className="font-display text-2xl sm:text-3xl font-extrabold text-zinc-950 tracking-tight">
              {localizedProduct.name}
            </h1>

            <p className="text-sm text-zinc-600 leading-relaxed">{localizedProduct.short_description}</p>

            <div className="pt-2 flex items-baseline gap-3 tabular-nums">
              <span className="font-display text-3xl font-extrabold text-zinc-950">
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

            <div className="pt-1 text-xs font-medium">
              {product.stock_quantity > product.low_stock_threshold ? (
                <span className="text-emerald-700">
                  {t('inStockCount')} ({product.stock_quantity} {t('availableUnit')})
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
            <div className="space-y-2.5">
              <label className="block text-xs font-semibold text-zinc-700">
                {localizedVariants[0].name}: <span className="text-zinc-950">{selectedVariant?.option_value}</span>
              </label>
              <div className="flex flex-wrap gap-2">
                {localizedVariants.map((v, idx) => (
                  <button
                    key={idx}
                    type="button"
                    onClick={() => setSelectedVariantIdx(idx)}
                    className={`px-3.5 py-2 rounded-lg text-xs font-semibold border transition-colors cursor-pointer ${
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
          <div className="space-y-3">
            <div className="flex items-center gap-3">
              <div className="inline-flex items-center border border-zinc-300 rounded-lg h-12">
                <button
                  type="button"
                  onClick={() => setQuantity((q) => Math.max(1, q - 1))}
                  aria-label="Decrease quantity"
                  className="w-11 h-full flex items-center justify-center text-zinc-700 hover:bg-zinc-100 cursor-pointer"
                >
                  <Minus className="w-4 h-4" />
                </button>
                <span className="w-10 text-center text-sm font-bold tabular-nums">{quantity}</span>
                <button
                  type="button"
                  onClick={() => setQuantity((q) => Math.min(Math.max(1, product.stock_quantity), q + 1))}
                  disabled={quantity >= product.stock_quantity}
                  aria-label="Increase quantity"
                  className="w-11 h-full flex items-center justify-center text-zinc-700 hover:bg-zinc-100 disabled:opacity-40 cursor-pointer"
                >
                  <Plus className="w-4 h-4" />
                </button>
              </div>

              <button
                type="button"
                disabled={product.stock_quantity <= 0}
                onClick={() => addToCart(localizedProduct, quantity, selectedVariant?.option_value, variantDelta)}
                className="flex-1 h-12 px-6 rounded-lg bg-zinc-950 text-white font-display font-bold text-sm hover:bg-zinc-800 disabled:opacity-40 cursor-pointer inline-flex items-center justify-center gap-2"
              >
                <ShoppingBag className="w-4 h-4" />
                <span>{product.stock_quantity > 0 ? t('addToCart') : t('statusOutOfStock')}</span>
              </button>

              <button
                type="button"
                onClick={() => toggleWishlist(product.id)}
                aria-label={t('navWishlist')}
                className="w-12 h-12 rounded-lg border border-zinc-300 flex items-center justify-center text-zinc-700 hover:border-zinc-950 cursor-pointer"
              >
                <Heart className={`w-5 h-5 ${wishlisted ? 'fill-zinc-950 text-zinc-950' : ''}`} />
              </button>
            </div>

            <button
              type="button"
              disabled={product.stock_quantity <= 0}
              onClick={handleBuyNow}
              className="w-full h-12 px-6 rounded-lg font-display font-bold text-sm text-zinc-950 disabled:opacity-40 cursor-pointer transition-opacity hover:opacity-95"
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
              className="w-full h-11 px-4 rounded-lg border border-zinc-300 text-xs font-semibold text-zinc-800 hover:bg-zinc-50 flex items-center justify-center gap-2 cursor-pointer"
            >
              <MessageCircle className="w-4 h-4" />
              <span>{t('askWhatsapp')}</span>
            </button>
          </div>

          {/* Quick Trust Metadata */}
          <div className="pt-4 border-t border-zinc-200 space-y-2.5 text-xs text-zinc-600">
            <div className="flex items-center gap-2.5">
              <Mic className="w-4 h-4 text-zinc-950 shrink-0" />
              <span>{t('customOrderHint')}</span>
            </div>
            <div className="flex items-center gap-2.5">
              <Truck className="w-4 h-4 text-zinc-950 shrink-0" />
              <span>{deliveryWindowText}</span>
            </div>
            <div className="flex items-center gap-2.5">
              <ShieldCheck className="w-4 h-4 text-zinc-950 shrink-0" />
              <span>{t('trustVerification')}</span>
            </div>
          </div>
        </div>
      </div>

      {/* Detailed Info Tabs */}
      <div className="mt-14 border-t border-zinc-200 pt-10">
        <div className="flex items-center gap-2 border-b border-zinc-200 mb-6 overflow-x-auto">
          {[
            { key: 'description', label: t('tabDescription') },
            { key: 'specs', label: t('tabSpecs') },
            { key: 'shipping', label: t('tabShipping') },
          ].map((tab) => (
            <button
              key={tab.key}
              type="button"
              onClick={() => setActiveTab(tab.key as typeof activeTab)}
              className={`px-4 py-3 text-sm font-semibold whitespace-nowrap border-b-2 transition-colors cursor-pointer ${
                activeTab === tab.key
                  ? 'border-zinc-950 text-zinc-950'
                  : 'border-transparent text-zinc-500 hover:text-zinc-900'
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>

        {activeTab === 'description' && (
          <div className="max-w-3xl space-y-4 text-sm sm:text-base text-zinc-700 leading-relaxed whitespace-pre-line">
            <p>{localizedProduct.full_description || localizedProduct.short_description}</p>
            {localizedProduct.tags && localizedProduct.tags.length > 0 && (
              <div className="pt-3 flex flex-wrap items-center gap-2 text-xs text-zinc-500">
                <span className="font-semibold text-zinc-700">{t('tagsLabel')}</span>
                {localizedProduct.tags.map((tag, i) => (
                  <span key={i} className="px-2 py-0.5 rounded bg-zinc-100 text-zinc-700">
                    {tag}
                  </span>
                ))}
              </div>
            )}
          </div>
        )}

        {activeTab === 'specs' && (
          <div className="max-w-3xl divide-y divide-zinc-200 border border-zinc-200 rounded-xl overflow-hidden text-sm">
            {localizedProduct.dimensions && (
              <div className="grid grid-cols-3 p-4 bg-white">
                <span className="font-semibold text-zinc-700">{t('dimensionsLabel')}</span>
                <span className="col-span-2 text-zinc-900">{localizedProduct.dimensions}</span>
              </div>
            )}
            {localizedProduct.materials && (
              <div className="grid grid-cols-3 p-4 bg-zinc-50">
                <span className="font-semibold text-zinc-700">{t('materialsLabel')}</span>
                <span className="col-span-2 text-zinc-900">{localizedProduct.materials}</span>
              </div>
            )}
            {(localizedProduct.specifications || []).map((spec, idx) => (
              <div key={idx} className={`grid grid-cols-3 p-4 ${idx % 2 === 0 ? 'bg-white' : 'bg-zinc-50'}`}>
                <span className="font-semibold text-zinc-700">{spec.label}</span>
                <span className="col-span-2 text-zinc-900">{spec.value}</span>
              </div>
            ))}
            {localizedProduct.care_info && (
              <div className="grid grid-cols-3 p-4 bg-white">
                <span className="font-semibold text-zinc-700">{t('careLabel')}</span>
                <span className="col-span-2 text-zinc-900">{localizedProduct.care_info}</span>
              </div>
            )}
          </div>
        )}

        {activeTab === 'shipping' && (
          <div className="max-w-3xl space-y-3 text-sm text-zinc-700 leading-relaxed">
            <p>
              <strong>{t('deliveryWindowLabel')}</strong> {deliveryWindowText}
            </p>
            <p>
              <strong>{t('freeShippingLabel')}</strong> {t('freeShippingRulePrefix')}{' '}
              {(settings?.shipping.freeShippingThreshold || 4000).toLocaleString()} {t('currency')}{' '}
              {t('freeShippingRuleSuffix')}
            </p>
            <p>
              <strong>{t('collectorProtectionLabel')}</strong> {t('collectorProtectionText')}
            </p>
          </div>
        )}
      </div>

      {/* Related Products */}
      {related.length > 0 && (
        <div className="mt-16 pt-10 border-t border-zinc-200">
          <h2 className="font-display text-2xl font-bold text-zinc-950 mb-6">{t('youMayAlsoLike')}</h2>
          <div className="grid grid-cols-2 lg:grid-cols-3 gap-4 sm:gap-6">
            {related.map((rel) => (
              <ProductCard key={rel.id} product={rel} />
            ))}
          </div>
        </div>
      )}

      {/* Fullscreen Zoom Modal */}
      {zoomOpen && (
        <div className="fixed inset-0 z-50 bg-black/90 flex items-center justify-center p-4" onClick={() => setZoomOpen(false)}>
          <button
            type="button"
            onClick={() => setZoomOpen(false)}
            aria-label="Close"
            className="absolute top-4 end-4 w-11 h-11 rounded-lg bg-white/10 text-white hover:bg-white/20 flex items-center justify-center cursor-pointer"
          >
            <X className="w-6 h-6" />
          </button>
          <img
            src={activeImage}
            alt={localizedProduct.name}
            className="max-w-full max-h-[88vh] rounded-xl object-contain"
            onClick={(e) => e.stopPropagation()}
          />
        </div>
      )}
    </div>
  );
}
