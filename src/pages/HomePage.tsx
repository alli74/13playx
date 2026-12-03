import React, { useState } from 'react';
import { ArrowRight, Check } from 'lucide-react';
import { useStore } from '../context/StoreContext';
import { apiFetch } from '../lib/localApi';
import { ProductCard } from '../components/ProductCard';
import { ResilientImage } from '../components/ResilientImage';
import { getLocalizedCategoryText, getLocalizedSectionText } from '../i18n';
import type { HomepageSection } from '../types';

export function HomePage() {
  const { homepageSections, categories, products, navigate, showToast, settings, lang, t } = useStore();
  const [newsletterEmail, setNewsletterEmail] = useState('');
  const [subscribing, setSubscribing] = useState(false);
  const [subscribed, setSubscribed] = useState(false);

  const handleNewsletter = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newsletterEmail.trim()) return;
    setSubscribing(true);
    try {
      const res = await apiFetch('/api/store/newsletter', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email: newsletterEmail.trim() }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || t('newsletterFail'));
      setSubscribed(true);
      setNewsletterEmail('');
      showToast(t('newsletterSuccess'));
    } catch (err) {
      showToast(err instanceof Error ? err.message : t('newsletterFail'), 'error');
    } finally {
      setSubscribing(false);
    }
  };

  const renderSection = (sec: HomepageSection) => {
    const localized = getLocalizedSectionText(
      sec.section_key,
      sec.title,
      sec.subtitle,
      sec.content || {},
      lang
    );
    const content = localized.content || {};

    switch (sec.section_key) {
      case 'hero': {
        const heroImg = String(content.imageUrl || '/src/assets/images/hero_collectibles_showcase_1795778960306.jpg');
        const primaryLabel = String(content.primaryCtaLabel || t('shopAll'));
        const primaryLink = String(content.primaryCtaLink || '/shop');
        const secondaryLabel = String(content.secondaryCtaLabel || t('viewAllCatalog'));
        const secondaryLink = String(content.secondaryCtaLink || '/shop?sort=best_selling');
        const kicker = String(content.kicker || '13PlayX');

        return (
          <section key={sec.id} className="relative bg-zinc-950 text-white overflow-hidden">
            <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 lg:py-20 grid lg:grid-cols-12 gap-8 lg:gap-12 items-center">
              <div className="lg:col-span-6 space-y-6 z-10">
                <p className="text-xs font-semibold tracking-wide text-zinc-400">
                  {kicker}
                </p>
                <h1 className="font-display text-3xl sm:text-5xl lg:text-5xl font-extrabold tracking-tight leading-[1.18] text-balance">
                  {localized.title}
                </h1>
                <p className="text-base sm:text-lg text-zinc-300 leading-relaxed max-w-xl">
                  {localized.subtitle}
                </p>

                <div className="flex flex-wrap items-center gap-4 pt-2">
                  <button
                    type="button"
                    onClick={() => navigate(primaryLink)}
                    className="inline-flex items-center gap-2 px-6 py-3.5 rounded-lg font-display font-bold text-sm text-zinc-950 transition-transform hover:-translate-y-0.5 cursor-pointer whitespace-nowrap shrink-0"
                    style={{ backgroundColor: 'var(--brand-accent)' }}
                  >
                    <span>{primaryLabel}</span>
                    <ArrowRight className="w-4 h-4 rtl:rotate-180" />
                  </button>
                  <button
                    type="button"
                    onClick={() => navigate(secondaryLink)}
                    className="inline-flex items-center gap-2 px-6 py-3.5 rounded-lg border border-zinc-700 text-sm font-semibold text-white hover:bg-zinc-900 transition-colors cursor-pointer whitespace-nowrap shrink-0"
                  >
                    <span>{secondaryLabel}</span>
                  </button>
                </div>
              </div>

              <div className="lg:col-span-6">
                <div className="relative aspect-[16/10] lg:aspect-[4/3] rounded-2xl overflow-hidden border border-zinc-800 bg-zinc-900 shadow-2xl">
                  <ResilientImage
                    src={heroImg}
                    alt={localized.title}
                    className="w-full h-full object-cover"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-black/50 via-transparent to-transparent pointer-events-none" />
                </div>
              </div>
            </div>
          </section>
        );
      }

      case 'categories': {
        if (categories.length === 0) return null;
        return (
          <section key={sec.id} className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-14">
            <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-8">
              <div>
                <h2 className="font-display text-2xl sm:text-3xl font-bold text-zinc-950 tracking-tight">
                  {localized.title}
                </h2>
                {localized.subtitle && <p className="text-sm text-zinc-500 mt-1.5 max-w-2xl">{localized.subtitle}</p>}
              </div>
              <button
                type="button"
                onClick={() => navigate('/shop')}
                className="inline-flex items-center gap-1.5 text-sm font-semibold text-zinc-950 hover:underline whitespace-nowrap shrink-0 cursor-pointer"
              >
                <span>{t('viewAllCatalog')}</span>
                <ArrowRight className="w-4 h-4 rtl:rotate-180" />
              </button>
            </div>

            <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 sm:gap-6">
              {categories.map((cat) => {
                const localizedCat = getLocalizedCategoryText(cat.slug, cat.name, cat.description, lang);
                return (
                  <button
                    key={cat.id}
                    type="button"
                    onClick={() => navigate(`/shop?category=${encodeURIComponent(cat.slug)}`)}
                    className="group text-start bg-zinc-50 border border-zinc-200 rounded-xl overflow-hidden transition-all duration-200 hover:-translate-y-0.5 hover:shadow-md cursor-pointer flex flex-col"
                  >
                    <div className="aspect-[4/3] bg-zinc-100 overflow-hidden">
                      <ResilientImage
                        src={cat.image_url}
                        alt={localizedCat.name}
                        className="w-full h-full object-cover transition-transform duration-300 group-hover:scale-105"
                      />
                    </div>
                    <div className="p-4 flex-1 flex flex-col justify-between">
                      <div>
                        <div className="flex items-center justify-between gap-2">
                          <h3 className="font-display text-base font-bold text-zinc-950">{localizedCat.name}</h3>
                          {typeof cat.product_count === 'number' && (
                            <span className="text-xs text-zinc-400 tabular-nums">{cat.product_count}</span>
                          )}
                        </div>
                        {localizedCat.description && (
                          <p className="text-xs text-zinc-500 mt-1 line-clamp-2">{localizedCat.description}</p>
                        )}
                      </div>
                      <span className="inline-flex items-center gap-1 text-xs font-semibold text-zinc-950 mt-3 group-hover:underline">
                        {t('explore')} <ArrowRight className="w-3.5 h-3.5 rtl:rotate-180" />
                      </span>
                    </div>
                  </button>
                );
              })}
            </div>
          </section>
        );
      }

      case 'new_arrivals': {
        const items = products.filter((p) => p.is_new_arrival).slice(0, Number(content.maxItems || 4));
        if (items.length === 0) return null;
        return (
          <section key={sec.id} className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 border-t border-zinc-100">
            <div className="flex items-end justify-between gap-4 mb-8">
              <div>
                <h2 className="font-display text-2xl sm:text-3xl font-bold text-zinc-950 tracking-tight">
                  {localized.title}
                </h2>
                {localized.subtitle && <p className="text-sm text-zinc-500 mt-1">{localized.subtitle}</p>}
              </div>
              <button
                type="button"
                onClick={() => navigate('/shop?isNew=true')}
                className="inline-flex items-center gap-1.5 text-sm font-semibold text-zinc-950 hover:underline whitespace-nowrap shrink-0 cursor-pointer"
              >
                <span>{t('shopNew')}</span>
                <ArrowRight className="w-4 h-4 rtl:rotate-180" />
              </button>
            </div>
            <div className={`grid grid-cols-2 ${items.length <= 3 ? 'lg:grid-cols-3' : 'lg:grid-cols-4'} gap-4 sm:gap-6`}>
              {items.map((p) => (
                <ProductCard key={p.id} product={p} />
              ))}
            </div>
          </section>
        );
      }

      case 'promo_banner': {
        const bannerImg = String(content.imageUrl || '/src/assets/images/promo_workshop_banner_1795778963503.jpg');
        const ctaLabel = String(content.ctaLabel || t('browseCatalogBtn'));
        const ctaLink = String(content.ctaLink || '/shop?onSale=true');
        const badgeText = String(content.badgeText || '');

        return (
          <section key={sec.id} className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10">
            <div className="rounded-2xl bg-zinc-950 text-white overflow-hidden border border-zinc-800 grid lg:grid-cols-12 items-stretch">
              <div className="lg:col-span-6 p-8 sm:p-12 flex flex-col justify-center space-y-4">
                {badgeText && <span className="text-xs font-semibold text-zinc-400">{badgeText}</span>}
                <h2 className="font-display text-2xl sm:text-3xl font-extrabold tracking-tight text-balance">
                  {localized.title}
                </h2>
                <p className="text-sm sm:text-base text-zinc-300 leading-relaxed">{localized.subtitle}</p>
                <div className="pt-2">
                  <button
                    type="button"
                    onClick={() => navigate(ctaLink)}
                    className="inline-flex items-center gap-2 px-5 py-3 rounded-lg font-display font-bold text-sm text-zinc-950 cursor-pointer"
                    style={{ backgroundColor: 'var(--brand-accent)' }}
                  >
                    <span>{ctaLabel}</span>
                    <ArrowRight className="w-4 h-4 rtl:rotate-180" />
                  </button>
                </div>
              </div>
              <div className="lg:col-span-6 min-h-[240px] bg-zinc-900">
                <ResilientImage src={bannerImg} alt={localized.title} className="w-full h-full object-cover" />
              </div>
            </div>
          </section>
        );
      }

      case 'best_sellers': {
        const items = products.filter((p) => p.is_best_seller).slice(0, Number(content.maxItems || 4));
        if (items.length === 0) return null;
        return (
          <section key={sec.id} className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
            <div className="flex items-end justify-between gap-4 mb-8">
              <div>
                <h2 className="font-display text-2xl sm:text-3xl font-bold text-zinc-950 tracking-tight">
                  {localized.title}
                </h2>
                {localized.subtitle && <p className="text-sm text-zinc-500 mt-1">{localized.subtitle}</p>}
              </div>
              <button
                type="button"
                onClick={() => navigate('/shop?isBestSeller=true')}
                className="inline-flex items-center gap-1.5 text-sm font-semibold text-zinc-950 hover:underline whitespace-nowrap shrink-0 cursor-pointer"
              >
                <span>{t('viewBestSellers')}</span>
                <ArrowRight className="w-4 h-4 rtl:rotate-180" />
              </button>
            </div>
            <div className={`grid grid-cols-2 ${items.length <= 3 ? 'lg:grid-cols-3' : 'lg:grid-cols-4'} gap-4 sm:gap-6`}>
              {items.map((p) => (
                <ProductCard key={p.id} product={p} />
              ))}
            </div>
          </section>
        );
      }

      case 'featured_products': {
        const items = products.filter((p) => p.is_featured).slice(0, Number(content.maxItems || 4));
        if (items.length === 0) return null;
        return (
          <section key={sec.id} className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 border-t border-zinc-100">
            <div className="flex items-end justify-between gap-4 mb-8">
              <div>
                <h2 className="font-display text-2xl sm:text-3xl font-bold text-zinc-950 tracking-tight">
                  {localized.title}
                </h2>
                {localized.subtitle && <p className="text-sm text-zinc-500 mt-1">{localized.subtitle}</p>}
              </div>
              <button
                type="button"
                onClick={() => navigate('/shop')}
                className="inline-flex items-center gap-1.5 text-sm font-semibold text-zinc-950 hover:underline whitespace-nowrap shrink-0 cursor-pointer"
              >
                <span>{t('shopAll')}</span>
                <ArrowRight className="w-4 h-4 rtl:rotate-180" />
              </button>
            </div>
            <div className={`grid grid-cols-2 ${items.length <= 3 ? 'lg:grid-cols-3' : 'lg:grid-cols-4'} gap-4 sm:gap-6`}>
              {items.map((p) => (
                <ProductCard key={p.id} product={p} />
              ))}
            </div>
          </section>
        );
      }

      case 'why_13playx': {
        const features = Array.isArray(content.items)
          ? (content.items as Array<{ title: string; description: string }>)
          : [];
        if (features.length === 0) return null;
        return (
          <section key={sec.id} className="bg-zinc-50 border-y border-zinc-200 py-14">
            <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
              <div className="max-w-2xl mb-10">
                <h2 className="font-display text-2xl sm:text-3xl font-bold text-zinc-950 tracking-tight">
                  {localized.title}
                </h2>
                {localized.subtitle && <p className="text-sm text-zinc-600 mt-2">{localized.subtitle}</p>}
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
                {features.map((f, idx) => (
                  <div key={idx} className="bg-white p-6 rounded-xl border border-zinc-200 space-y-2">
                    <span className="text-xs font-mono font-semibold text-zinc-400">
                      {String(idx + 1).padStart(2, '0')}
                    </span>
                    <h3 className="font-display text-base font-bold text-zinc-950">{f.title}</h3>
                    <p className="text-sm text-zinc-600 leading-relaxed">{f.description}</p>
                  </div>
                ))}
              </div>
            </div>
          </section>
        );
      }

      case 'newsletter': {
        return (
          <section key={sec.id} className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-14">
            <div className="rounded-2xl bg-zinc-950 text-white p-8 sm:p-12 flex flex-col lg:flex-row lg:items-center justify-between gap-8">
              <div className="max-w-xl space-y-2">
                <h2 className="font-display text-2xl sm:text-3xl font-bold tracking-tight">{localized.title}</h2>
                <p className="text-sm text-zinc-300">{localized.subtitle}</p>
              </div>
              <form onSubmit={handleNewsletter} className="flex flex-col sm:flex-row gap-3 w-full lg:max-w-md">
                <input
                  type="email"
                  required
                  value={newsletterEmail}
                  onChange={(e) => setNewsletterEmail(e.target.value)}
                  placeholder={String(content.placeholder || t('emailPlaceholder'))}
                  className="flex-1 h-12 px-4 rounded-lg bg-zinc-900 border border-zinc-700 text-sm text-white placeholder:text-zinc-500 focus:outline-none focus:border-white"
                />
                <button
                  type="submit"
                  disabled={subscribing}
                  className="h-12 px-6 rounded-lg font-display font-bold text-sm text-zinc-950 whitespace-nowrap shrink-0 cursor-pointer disabled:opacity-60 inline-flex items-center justify-center gap-2"
                  style={{ backgroundColor: 'var(--brand-accent)' }}
                >
                  {subscribed ? (
                    <>
                      <Check className="w-4 h-4" />
                      <span>{t('joined')}</span>
                    </>
                  ) : (
                    <span>{subscribing ? t('subscribing') : String(content.buttonLabel || t('subscribeBtn'))}</span>
                  )}
                </button>
              </form>
            </div>
          </section>
        );
      }

      default:
        return null;
    }
  };

  const hasDemoItems = products.some((p) => p.is_demo);

  return (
    <div>
      {hasDemoItems && settings?.appearance.showDemoNotice !== false && (
        <div className="bg-zinc-100 border-b border-zinc-200 px-4 py-2 text-center text-xs text-zinc-600">
          {t('demoNotice')}
        </div>
      )}
      {homepageSections.map(renderSection)}
    </div>
  );
}
