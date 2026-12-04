import React, { Suspense, lazy, useState } from 'react';
import { ArrowRight, Check } from 'lucide-react';
import { useStore } from '../context/StoreContext';
import { apiFetch } from '../lib/localApi';
import { ProductCard } from '../components/ProductCard';
import { ResilientImage } from '../components/ResilientImage';
import { getLocalizedCategoryText, getLocalizedSectionText } from '../i18n';
import type { HomepageSection } from '../types';

const HeroFigurine3D = lazy(() => import('../components/HeroFigurine3D'));

export function HomePage() {
  const { homepageSections, categories, products, navigate, showToast, lang, t } = useStore();
  const [newsletterEmail, setNewsletterEmail] = useState('');
  const [subscribing, setSubscribing] = useState(false);
  const [subscribed, setSubscribed] = useState(false);

  const spaLink = (to: string) => (e: React.MouseEvent<HTMLAnchorElement>) => {
    if (e.metaKey || e.ctrlKey || e.shiftKey || e.altKey || e.button !== 0) return;
    e.preventDefault();
    navigate(to);
  };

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

  // Deduplicate product grid sections when catalog size is compact so the same items never repeat 3x down the homepage
  const seenGridSignatures = new Set<string>();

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
        const primaryLabel = String(content.primaryCtaLabel || t('shopAll'));
        const primaryLink = String(content.primaryCtaLink || '/shop');
        const secondaryLabel = String(content.secondaryCtaLabel || t('viewAllCatalog'));
        const secondaryLink = String(content.secondaryCtaLink || '/shop?sort=best_selling');
        const kicker = String(content.kicker || '13PlayX Studio');

        const heroCaption =
          lang === 'ar'
            ? 'مجسمات مصممة خصيصاً بقاعدة صوتية مدمجة'
            : 'Custom Sculpted Figures · Integrated Audio Base';

        return (
          <section key={sec.id} className="relative bg-zinc-950 text-white overflow-hidden border-b border-white/10">
            <div className="absolute inset-0 bg-studio-grid-dark pointer-events-none" aria-hidden="true" />
            <div
              className="absolute inset-0 pointer-events-none"
              aria-hidden="true"
              style={{
                background:
                  'radial-gradient(ellipse 52% 60% at 82% 35%, rgba(168, 240, 0, 0.14), transparent 68%), radial-gradient(ellipse 46% 45% at 15% 88%, rgba(255, 255, 255, 0.04), transparent 60%)',
              }}
            />

            <div className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-6 pb-9 sm:pt-12 sm:pb-14 lg:py-16 z-10">
              {/* Always side-by-side (dir=ltr) so the 3D figurine sits at the top-right beside the text on mobile, tablet, and desktop */}
              <div dir="ltr" className="grid grid-cols-12 items-center gap-3 sm:gap-6 lg:gap-10">
                {/* Brand Copy Column (Left side beside the figurine) */}
                <div
                  dir={lang === 'ar' ? 'rtl' : 'ltr'}
                  className="col-span-7 space-y-2.5 sm:space-y-5 min-w-0"
                >
                  <div className="inline-flex items-center gap-2 text-[10px] sm:text-[11px] font-mono tracking-widest uppercase text-zinc-400">
                    <span className="w-4 sm:w-5 h-px shrink-0" style={{ backgroundColor: 'var(--brand-accent)' }} />
                    <span className="truncate">{kicker}</span>
                  </div>

                  <h1 className="font-display text-[clamp(1.25rem,4.5vw,3.65rem)] font-extrabold tracking-tight leading-[1.15] text-balance text-white max-w-2xl">
                    {localized.title}
                  </h1>

                  {localized.subtitle && (
                    <p className="text-xs sm:text-base text-zinc-400 leading-relaxed max-w-xl">
                      {localized.subtitle}
                    </p>
                  )}

                  {/* Tablet & Desktop CTA Row */}
                  <div className="hidden sm:flex flex-wrap items-center gap-3 pt-1">
                    <a
                      href={primaryLink}
                      onClick={spaLink(primaryLink)}
                      className="inline-flex items-center justify-center gap-2 min-h-[46px] px-6 sm:px-7 py-3 rounded-xl font-display font-bold text-sm text-zinc-950 transition-studio hover:-translate-y-0.5 hover:brightness-105 active:scale-[0.99] whitespace-nowrap shrink-0 focus-visible:outline-white"
                      style={{ backgroundColor: 'var(--brand-accent)' }}
                    >
                      <span>{primaryLabel}</span>
                      <ArrowRight className="w-4 h-4 rtl:rotate-180 shrink-0" />
                    </a>
                    <a
                      href={secondaryLink}
                      onClick={spaLink(secondaryLink)}
                      className="inline-flex items-center justify-center gap-2 min-h-[46px] px-5 sm:px-6 py-3 rounded-xl border border-white/15 bg-white/[0.03] text-sm font-semibold text-white hover:bg-white/[0.08] hover:border-white/30 transition-studio whitespace-nowrap shrink-0 focus-visible:outline-white"
                    >
                      <span>{secondaryLabel}</span>
                    </a>
                  </div>
                </div>

                {/* Top-Right 3D Figurine Studio Stage (Always anchored top-right beside copy) */}
                <div className="col-span-5 flex flex-col items-end justify-center">
                  <div className="relative w-full max-w-[155px] sm:max-w-[280px] lg:max-w-[400px] h-[205px] sm:h-[310px] lg:h-[440px] flex items-center justify-center">
                    {/* Subtle Obsidian Studio Rim Contrast behind the WebGL Canvas */}
                    <div
                      className="absolute inset-x-1 sm:inset-x-4 top-2 sm:top-4 bottom-4 sm:bottom-8 rounded-full pointer-events-none"
                      aria-hidden="true"
                      style={{
                        background:
                          'radial-gradient(circle at 50% 48%, rgba(168,240,0,0.08) 0%, rgba(255,255,255,0.04) 42%, rgba(9,9,11,0) 74%)',
                        filter: 'blur(20px)',
                      }}
                    />

                    <Suspense
                      fallback={
                        <div className="w-full h-full flex items-center justify-center">
                          <img
                            src="/assets/aistudio/Glamorous_Arab_Performer_Figurine_on_Speaker_Base_e5280e51.png"
                            alt={
                              lang === 'ar'
                                ? 'مجسم 13PlayX المصمم خصيصاً على قاعدة صوتية خشبية'
                                : '13PlayX Custom Sculpted Collectible Figurine on Integrated Speaker Base'
                            }
                            decoding="async"
                            fetchPriority="high"
                            className="hero-3d-float max-h-[94%] w-auto object-contain"
                            style={{
                              filter:
                                'drop-shadow(0 24px 24px rgba(0, 0, 0, 0.85)) drop-shadow(0 0 20px rgba(168, 240, 0, 0.14))',
                            }}
                          />
                        </div>
                      }
                    >
                      <HeroFigurine3D
                        imageSrc="/assets/aistudio/Glamorous_Arab_Performer_Figurine_on_Speaker_Base_e5280e51.png"
                        alt={
                          lang === 'ar'
                            ? 'مجسم 13PlayX المصمم خصيصاً على قاعدة صوتية خشبية'
                            : '13PlayX Custom Sculpted Collectible Figurine on Integrated Speaker Base'
                        }
                        ariaLabel={heroCaption}
                        onActivate={() => navigate('/shop')}
                      />
                    </Suspense>
                  </div>

                  <p
                    dir={lang === 'ar' ? 'rtl' : 'ltr'}
                    className="hidden sm:block mt-1 w-full max-w-[280px] lg:max-w-[400px] text-xs font-medium text-zinc-400 text-center"
                  >
                    {heroCaption}
                  </p>
                </div>
              </div>

              {/* Mobile Full-Width CTA Row directly below the side-by-side Hero Split */}
              <div
                dir={lang === 'ar' ? 'rtl' : 'ltr'}
                className="flex sm:hidden flex-wrap items-center gap-2.5 mt-5"
              >
                <a
                  href={primaryLink}
                  onClick={spaLink(primaryLink)}
                  className="flex-1 min-w-[140px] inline-flex items-center justify-center gap-2 min-h-[44px] px-4 py-2.5 rounded-xl font-display font-bold text-xs text-zinc-950 transition-studio hover:brightness-105 active:scale-[0.99] whitespace-nowrap focus-visible:outline-white"
                  style={{ backgroundColor: 'var(--brand-accent)' }}
                >
                  <span>{primaryLabel}</span>
                  <ArrowRight className="w-3.5 h-3.5 rtl:rotate-180 shrink-0" />
                </a>
                <a
                  href={secondaryLink}
                  onClick={spaLink(secondaryLink)}
                  className="flex-1 min-w-[140px] inline-flex items-center justify-center gap-2 min-h-[44px] px-4 py-2.5 rounded-xl border border-white/15 bg-white/[0.03] text-xs font-semibold text-white hover:bg-white/[0.08] transition-studio whitespace-nowrap focus-visible:outline-white"
                >
                  <span>{secondaryLabel}</span>
                </a>
              </div>

              {/* Clean Architectural Footer Strip inside Hero: Stats + Instant Collection Links */}
              <div className="mt-8 sm:mt-11 pt-5 border-t border-white/10 flex flex-col sm:flex-row sm:items-center justify-between gap-5">
                <div className="grid grid-cols-3 gap-6 sm:gap-10 tabular-nums">
                  <div>
                    <p className="font-display text-xl sm:text-2xl font-extrabold text-white">{products.length}</p>
                    <p className="text-[11px] sm:text-xs text-zinc-400 mt-0.5">{t('catalogTitle')}</p>
                  </div>
                  <div>
                    <p className="font-display text-xl sm:text-2xl font-extrabold text-white">{categories.length}</p>
                    <p className="text-[11px] sm:text-xs text-zinc-400 mt-0.5">{t('navCategories')}</p>
                  </div>
                  <div>
                    <p className="font-display text-xl sm:text-2xl font-extrabold" style={{ color: 'var(--brand-accent)' }}>
                      50%
                    </p>
                    <p className="text-[11px] sm:text-xs text-zinc-400 mt-0.5">
                      {lang === 'ar' ? 'ديبوزيت بدء التنفيذ' : 'Custom Deposit'}
                    </p>
                  </div>
                </div>

                {categories.length > 0 && (
                  <div className="flex items-center gap-2 overflow-x-auto no-scrollbar pb-1 sm:pb-0">
                    {categories.slice(0, 4).map((cat) => {
                      const localizedCat = getLocalizedCategoryText(cat.slug, cat.name, cat.description, lang);
                      const catHref = `/shop?category=${encodeURIComponent(cat.slug)}`;
                      return (
                        <a
                          key={cat.id}
                          href={catHref}
                          onClick={spaLink(catHref)}
                          className="min-h-[36px] px-3.5 py-1.5 rounded-lg bg-white/[0.04] hover:bg-white/[0.1] border border-white/10 text-xs font-medium text-zinc-300 hover:text-white whitespace-nowrap shrink-0 transition-colors inline-flex items-center"
                        >
                          {localizedCat.name}
                        </a>
                      );
                    })}
                  </div>
                )}
              </div>
            </div>
          </section>
        );
      }

      case 'categories': {
        if (categories.length === 0) return null;
        return (
          <section key={sec.id} className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 sm:py-14">
            <div className="flex items-end justify-between gap-4 mb-6 pb-3.5 border-b border-zinc-200/80">
              <div>
                <h2 className="font-display text-xl sm:text-2xl font-extrabold text-zinc-950 tracking-tight text-balance">
                  {localized.title}
                </h2>
                {localized.subtitle && (
                  <p className="hidden sm:block text-sm text-zinc-500 mt-1 max-w-xl">{localized.subtitle}</p>
                )}
              </div>
              <a
                href="/shop"
                onClick={spaLink('/shop')}
                className="inline-flex items-center gap-1.5 text-xs sm:text-sm font-semibold text-zinc-950 hover:underline underline-offset-4 whitespace-nowrap shrink-0 py-1"
              >
                <span>{t('viewAllCatalog')}</span>
                <ArrowRight className="w-4 h-4 rtl:rotate-180" />
              </a>
            </div>

            <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-5">
              {categories.map((cat) => {
                const localizedCat = getLocalizedCategoryText(cat.slug, cat.name, cat.description, lang);
                const catHref = `/shop?category=${encodeURIComponent(cat.slug)}`;
                return (
                  <a
                    key={cat.id}
                    href={catHref}
                    onClick={spaLink(catHref)}
                    className="group text-start bg-zinc-50/70 hover:bg-white border border-zinc-200/90 hover:border-zinc-300 rounded-2xl overflow-hidden transition-studio hover:-translate-y-0.5 hover:shadow-[0_12px_24px_-12px_rgba(9,9,11,0.14)] flex flex-col"
                  >
                    <div className="aspect-[4/3] bg-zinc-100 overflow-hidden w-full">
                      <ResilientImage
                        src={cat.image_url}
                        alt={`${localizedCat.name} — 13PlayX`}
                        className="w-full h-full object-cover transition-transform duration-300 group-hover:scale-[1.04]"
                      />
                    </div>
                    <div className="p-3 sm:p-4 flex items-center justify-between gap-2">
                      <h3 className="font-display text-sm sm:text-base font-bold text-zinc-950 truncate">
                        {localizedCat.name}
                      </h3>
                      {typeof cat.product_count === 'number' && (
                        <span className="text-xs font-mono text-zinc-400 tabular-nums shrink-0">{cat.product_count}</span>
                      )}
                    </div>
                  </a>
                );
              })}
            </div>
          </section>
        );
      }

      case 'new_arrivals': {
        const items = products.filter((p) => p.is_new_arrival).slice(0, Number(content.maxItems || 4));
        if (items.length === 0) return null;
        const sig = items.map((i) => i.id).sort().join(',');
        seenGridSignatures.add(sig);

        return (
          <section key={sec.id} className="bg-zinc-50/60 border-t border-zinc-200/70">
            <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 sm:py-14">
              <div className="flex items-end justify-between gap-4 mb-6 pb-3.5 border-b border-zinc-200/70">
                <div>
                  <h2 className="font-display text-xl sm:text-2xl font-extrabold text-zinc-950 tracking-tight text-balance">
                    {localized.title}
                  </h2>
                  {localized.subtitle && (
                    <p className="hidden sm:block text-sm text-zinc-500 mt-1 max-w-xl">{localized.subtitle}</p>
                  )}
                </div>
                <a
                  href="/shop?isNew=true"
                  onClick={spaLink('/shop?isNew=true')}
                  className="inline-flex items-center gap-1.5 text-xs sm:text-sm font-semibold text-zinc-950 hover:underline underline-offset-4 whitespace-nowrap shrink-0 py-1"
                >
                  <span>{t('shopNew')}</span>
                  <ArrowRight className="w-4 h-4 rtl:rotate-180" />
                </a>
              </div>
              <div className={`grid grid-cols-2 ${items.length <= 3 ? 'lg:grid-cols-3' : 'lg:grid-cols-4'} gap-3 sm:gap-5`}>
                {items.map((p) => (
                  <ProductCard key={p.id} product={p} />
                ))}
              </div>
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
          <section key={sec.id} className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 sm:py-12">
            <div className="relative rounded-2xl bg-zinc-950 text-white overflow-hidden border border-white/10 grid lg:grid-cols-12 items-stretch shadow-[0_20px_44px_-22px_rgba(9,9,11,0.45)]">
              <div className="absolute inset-0 bg-studio-grid-dark pointer-events-none" aria-hidden="true" />
              <div className="relative lg:col-span-7 p-6 sm:p-10 lg:p-12 flex flex-col justify-center space-y-4 z-10">
                {badgeText && <span className="text-xs font-mono tracking-wider uppercase text-zinc-400">{badgeText}</span>}
                <h2 className="font-display text-2xl sm:text-3xl font-extrabold tracking-tight text-balance leading-[1.15]">
                  {localized.title}
                </h2>
                {localized.subtitle && (
                  <p className="text-sm text-zinc-300 leading-relaxed max-w-lg">{localized.subtitle}</p>
                )}
                <div className="pt-1">
                  <a
                    href={ctaLink}
                    onClick={spaLink(ctaLink)}
                    className="inline-flex items-center gap-2 min-h-[44px] px-6 py-2.5 rounded-xl font-display font-bold text-sm text-zinc-950 transition-studio hover:brightness-105 active:scale-[0.99] focus-visible:outline-white"
                    style={{ backgroundColor: 'var(--brand-accent)' }}
                  >
                    <span>{ctaLabel}</span>
                    <ArrowRight className="w-4 h-4 rtl:rotate-180" />
                  </a>
                </div>
              </div>
              <div className="relative lg:col-span-5 min-h-[200px] sm:min-h-[240px] lg:min-h-[300px] bg-zinc-900">
                <ResilientImage src={bannerImg} alt={`${localized.title} — 13PlayX`} className="w-full h-full object-cover" />
                <div
                  className="absolute inset-0 bg-gradient-to-t from-zinc-950/40 via-transparent to-transparent pointer-events-none"
                  aria-hidden="true"
                />
              </div>
            </div>
          </section>
        );
      }

      case 'best_sellers': {
        const items = products.filter((p) => p.is_best_seller).slice(0, Number(content.maxItems || 4));
        if (items.length === 0) return null;
        const sig = items.map((i) => i.id).sort().join(',');
        if (seenGridSignatures.has(sig)) return null;
        seenGridSignatures.add(sig);

        return (
          <section key={sec.id} className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 sm:py-14">
            <div className="flex items-end justify-between gap-4 mb-6 pb-3.5 border-b border-zinc-200/80">
              <div>
                <h2 className="font-display text-xl sm:text-2xl font-extrabold text-zinc-950 tracking-tight text-balance">
                  {localized.title}
                </h2>
                {localized.subtitle && (
                  <p className="hidden sm:block text-sm text-zinc-500 mt-1 max-w-xl">{localized.subtitle}</p>
                )}
              </div>
              <a
                href="/shop?isBestSeller=true"
                onClick={spaLink('/shop?isBestSeller=true')}
                className="inline-flex items-center gap-1.5 text-xs sm:text-sm font-semibold text-zinc-950 hover:underline underline-offset-4 whitespace-nowrap shrink-0 py-1"
              >
                <span>{t('viewBestSellers')}</span>
                <ArrowRight className="w-4 h-4 rtl:rotate-180" />
              </a>
            </div>
            <div className={`grid grid-cols-2 ${items.length <= 3 ? 'lg:grid-cols-3' : 'lg:grid-cols-4'} gap-3 sm:gap-5`}>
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
        const sig = items.map((i) => i.id).sort().join(',');
        if (seenGridSignatures.has(sig)) return null;
        seenGridSignatures.add(sig);

        return (
          <section key={sec.id} className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 sm:py-14 border-t border-zinc-200/70">
            <div className="flex items-end justify-between gap-4 mb-6 pb-3.5 border-b border-zinc-200/80">
              <div>
                <h2 className="font-display text-xl sm:text-2xl font-extrabold text-zinc-950 tracking-tight text-balance">
                  {localized.title}
                </h2>
                {localized.subtitle && (
                  <p className="hidden sm:block text-sm text-zinc-500 mt-1 max-w-xl">{localized.subtitle}</p>
                )}
              </div>
              <a
                href="/shop"
                onClick={spaLink('/shop')}
                className="inline-flex items-center gap-1.5 text-xs sm:text-sm font-semibold text-zinc-950 hover:underline underline-offset-4 whitespace-nowrap shrink-0 py-1"
              >
                <span>{t('shopAll')}</span>
                <ArrowRight className="w-4 h-4 rtl:rotate-180" />
              </a>
            </div>
            <div className={`grid grid-cols-2 ${items.length <= 3 ? 'lg:grid-cols-3' : 'lg:grid-cols-4'} gap-3 sm:gap-5`}>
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
          <section key={sec.id} className="relative bg-zinc-50 border-y border-zinc-200/90 py-10 sm:py-14 overflow-hidden">
            <div className="absolute inset-0 bg-studio-grid-light pointer-events-none" aria-hidden="true" />
            <div className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 z-10">
              <div className="max-w-xl mb-7 sm:mb-9">
                <h2 className="font-display text-xl sm:text-2xl font-extrabold text-zinc-950 tracking-tight text-balance">
                  {localized.title}
                </h2>
              </div>
              <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-5">
                {features.map((f, idx) => (
                  <div
                    key={idx}
                    className="bg-white p-4 sm:p-6 rounded-2xl border border-zinc-200/90 hover:border-zinc-300 transition-studio space-y-2"
                  >
                    <span className="text-[11px] font-mono font-bold text-zinc-400 tabular-nums block">
                      {String(idx + 1).padStart(2, '0')}
                    </span>
                    <h3 className="font-display text-sm sm:text-base font-bold text-zinc-950 leading-snug">{f.title}</h3>
                    <p className="text-xs sm:text-sm text-zinc-600 leading-relaxed line-clamp-3">{f.description}</p>
                  </div>
                ))}
              </div>
            </div>
          </section>
        );
      }

      case 'newsletter': {
        return (
          <section key={sec.id} className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 sm:py-14">
            <div className="relative rounded-2xl bg-zinc-950 text-white p-6 sm:p-10 flex flex-col lg:flex-row lg:items-center justify-between gap-6 overflow-hidden border border-white/10">
              <div className="absolute inset-0 bg-studio-grid-dark pointer-events-none" aria-hidden="true" />
              <div className="relative max-w-lg space-y-1.5 z-10">
                <h2 className="font-display text-xl sm:text-2xl font-extrabold tracking-tight text-balance">
                  {localized.title}
                </h2>
                {localized.subtitle && (
                  <p className="text-xs sm:text-sm text-zinc-400 leading-relaxed">{localized.subtitle}</p>
                )}
              </div>
              <form onSubmit={handleNewsletter} className="relative flex flex-col sm:flex-row gap-2.5 w-full lg:max-w-md z-10">
                <input
                  type="email"
                  required
                  value={newsletterEmail}
                  onChange={(e) => setNewsletterEmail(e.target.value)}
                  placeholder={String(content.placeholder || t('emailPlaceholder'))}
                  className="flex-1 min-h-[46px] px-4 rounded-xl bg-zinc-900 border border-zinc-700 text-sm text-white placeholder:text-zinc-500 focus:outline-none focus:border-white focus-visible:outline-white"
                />
                <button
                  type="submit"
                  disabled={subscribing}
                  className="min-h-[46px] px-6 rounded-xl font-display font-bold text-sm text-zinc-950 whitespace-nowrap shrink-0 cursor-pointer disabled:opacity-60 inline-flex items-center justify-center gap-2 transition-studio hover:brightness-105 active:scale-[0.99] focus-visible:outline-white"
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

  return <div>{homepageSections.map(renderSection)}</div>;
}
