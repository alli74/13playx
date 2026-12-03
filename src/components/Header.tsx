import React, { useEffect, useState } from 'react';
import { Globe, Heart, LayoutDashboard, Menu, Search, ShoppingBag, X } from 'lucide-react';
import { useStore } from '../context/StoreContext';
import { getLocalizedCategoryText } from '../i18n';
import { SearchOverlay } from './SearchOverlay';

export function Header() {
  const { settings, categories, route, navigate, cartCount, setCartDrawerOpen, wishlist, adminToken, lang, toggleLang, t } =
    useStore();
  const [mobileOpen, setMobileOpen] = useState(false);
  const [searchOpen, setSearchOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);

  const storeName = settings?.general.storeName || '13PlayX';
  const logoUrl = settings?.general.logoUrl || '/assets/aistudio/image_f3d125c1.png';

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 12);
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault();
        setSearchOpen((prev) => !prev);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, []);

  const navLinks = [
    { label: t('navHome'), to: '/' },
    { label: t('navShop'), to: '/shop' },
    { label: t('navNewArrivals'), to: '/shop?isNew=true' },
    { label: t('navTrackOrder'), to: '/track-order' },
    { label: t('navAbout'), to: '/page/about-us' },
  ];

  const mobileLinks = [
    { label: t('navHome'), to: '/' },
    { label: t('navShop'), to: '/shop' },
    { label: t('navNewArrivals'), to: '/shop?isNew=true' },
    { label: t('navBestSellers'), to: '/shop?isBestSeller=true' },
    { label: t('navTrackOrder'), to: '/track-order' },
    { label: t('navAbout'), to: '/page/about-us' },
  ];

  return (
    <>
      <header
        className={`sticky top-0 z-40 transition-all duration-200 ${
          scrolled
            ? 'bg-zinc-950/92 backdrop-blur-xl border-b border-white/10 shadow-[0_12px_32px_rgba(0,0,0,0.35)]'
            : 'bg-zinc-950 border-b border-white/[0.06]'
        }`}
      >
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between gap-4 lg:gap-8">
          {/* Zone 1: Brand Lockup */}
          <button
            type="button"
            onClick={() => navigate('/')}
            className="flex items-center gap-2.5 whitespace-nowrap shrink-0 cursor-pointer group focus:outline-none"
          >
            <img
              src={logoUrl}
              alt={storeName}
              className="w-9 h-9 rounded-xl object-cover bg-zinc-900 ring-1 ring-white/15 group-hover:ring-white/30 transition-all shrink-0"
            />
            <span className="font-display text-lg sm:text-xl font-extrabold tracking-tight text-white">
              {storeName}
            </span>
          </button>

          {/* Zone 2: Clean Single-Line Navigation */}
          <nav
            className="hidden lg:flex items-center gap-6 xl:gap-7 text-[13.5px] font-medium"
            aria-label="Main navigation"
          >
            {navLinks.map((link) => {
              const active = route === link.to;
              return (
                <button
                  key={link.to}
                  type="button"
                  onClick={() => navigate(link.to)}
                  className={`relative whitespace-nowrap shrink-0 h-16 inline-flex items-center transition-colors cursor-pointer ${
                    active ? 'text-white font-semibold' : 'text-zinc-400 hover:text-white'
                  }`}
                >
                  <span>{link.label}</span>
                  {active && (
                    <span
                      aria-hidden="true"
                      className="absolute inset-x-0 bottom-0 h-[2px] rounded-full"
                      style={{ backgroundColor: 'var(--brand-accent)' }}
                    />
                  )}
                </button>
              );
            })}
          </nav>

          {/* Zone 3: Cohesive Utility Rail + Primary Cart Action */}
          <div className="flex items-center gap-2 sm:gap-2.5 shrink-0">
            <div className="flex items-center h-10 rounded-xl bg-white/[0.04] border border-white/10 divide-x divide-white/10 rtl:divide-x-reverse overflow-hidden">
              <button
                type="button"
                onClick={() => setSearchOpen((v) => !v)}
                aria-label={t('searchBtn')}
                className="h-full px-3 inline-flex items-center gap-2 text-xs font-medium text-zinc-300 hover:text-white hover:bg-white/[0.07] transition-colors cursor-pointer whitespace-nowrap shrink-0"
              >
                <Search className="w-4 h-4 shrink-0" />
                <span className="hidden md:inline">{t('searchBtn')}</span>
                <kbd className="hidden xl:inline-flex items-center px-1.5 py-0.5 rounded bg-white/[0.06] border border-white/10 text-[10px] font-mono text-zinc-400 leading-none">
                  ⌘K
                </kbd>
              </button>

              <button
                type="button"
                onClick={() => navigate('/wishlist')}
                aria-label={t('navWishlist')}
                title={t('navWishlist')}
                className={`relative h-full w-10 inline-flex items-center justify-center transition-colors cursor-pointer shrink-0 ${
                  route === '/wishlist'
                    ? 'text-white bg-white/[0.08]'
                    : 'text-zinc-300 hover:text-white hover:bg-white/[0.07]'
                }`}
              >
                <Heart className="w-4 h-4" />
                {wishlist.length > 0 && (
                  <span
                    className="absolute top-1.5 end-1.5 min-w-[16px] h-4 px-1 rounded-full text-zinc-950 text-[10px] font-bold flex items-center justify-center tabular-nums leading-none"
                    style={{ backgroundColor: 'var(--brand-accent)' }}
                  >
                    {wishlist.length}
                  </span>
                )}
              </button>

              <button
                type="button"
                onClick={toggleLang}
                aria-label={t('langSwitchAria')}
                title={t('langSwitchAria')}
                className="h-full px-2.5 sm:px-3 inline-flex items-center gap-1.5 text-xs font-semibold text-zinc-300 hover:text-white hover:bg-white/[0.07] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
              >
                <Globe className="w-3.5 h-3.5 text-zinc-400 shrink-0" />
                <span>{t('langSwitchBtn')}</span>
              </button>

              {adminToken && (
                <button
                  type="button"
                  onClick={() => navigate('/admin')}
                  aria-label={t('navAdmin')}
                  title={t('navAdmin')}
                  className="hidden sm:inline-flex h-full px-3 items-center gap-1.5 text-xs font-semibold text-zinc-200 hover:text-white hover:bg-white/[0.07] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                >
                  <LayoutDashboard className="w-3.5 h-3.5 shrink-0" />
                  <span>{t('navAdmin')}</span>
                </button>
              )}
            </div>

            <button
              type="button"
              onClick={() => setCartDrawerOpen(true)}
              aria-label={t('cart')}
              className="h-10 px-3 sm:px-3.5 rounded-xl font-display font-bold text-xs text-zinc-950 inline-flex items-center gap-2 transition-all hover:brightness-105 active:scale-[0.98] whitespace-nowrap shrink-0 cursor-pointer"
              style={{ backgroundColor: 'var(--brand-accent)' }}
            >
              <ShoppingBag className="w-4 h-4 shrink-0" />
              <span className="hidden sm:inline">{t('cart')}</span>
              <span className="min-w-[20px] h-5 px-1.5 rounded-md bg-zinc-950 text-white text-[11px] font-bold tabular-nums inline-flex items-center justify-center">
                {cartCount}
              </span>
            </button>

            <button
              type="button"
              onClick={() => setMobileOpen(true)}
              aria-label="Menu"
              className="lg:hidden w-10 h-10 rounded-xl bg-white/[0.04] border border-white/10 flex items-center justify-center text-zinc-200 hover:text-white hover:bg-white/[0.08] transition-colors cursor-pointer shrink-0"
            >
              <Menu className="w-5 h-5" />
            </button>
          </div>
        </div>
      </header>

      {/* Smart Live Search Overlay */}
      <SearchOverlay open={searchOpen} onClose={() => setSearchOpen(false)} />

      {/* Mobile Navigation Drawer */}
      {mobileOpen && (
        <div className="fixed inset-0 z-[110] lg:hidden flex">
          <div className="fixed inset-0 bg-black/70 backdrop-blur-sm" onClick={() => setMobileOpen(false)} />
          <div className="relative w-80 max-w-[85vw] bg-zinc-950 text-white border-e border-white/10 h-full shadow-2xl flex flex-col p-5 overflow-y-auto">
            <div className="flex items-center justify-between pb-4 border-b border-white/10">
              <button
                type="button"
                onClick={() => {
                  navigate('/');
                  setMobileOpen(false);
                }}
                className="flex items-center gap-2.5 whitespace-nowrap shrink-0 cursor-pointer"
              >
                <img
                  src={logoUrl}
                  alt={storeName}
                  className="w-8 h-8 rounded-lg bg-zinc-900 ring-1 ring-white/15 object-cover"
                />
                <span className="font-display text-lg font-extrabold text-white">{storeName}</span>
              </button>
              <button
                type="button"
                onClick={() => setMobileOpen(false)}
                aria-label="Close"
                className="w-10 h-10 rounded-xl bg-white/[0.04] border border-white/10 flex items-center justify-center text-zinc-300 hover:text-white hover:bg-white/[0.08] cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="pt-4 pb-2">
              <button
                type="button"
                onClick={() => {
                  setMobileOpen(false);
                  setSearchOpen(true);
                }}
                className="w-full min-h-[44px] text-start px-3.5 rounded-xl bg-white/[0.05] border border-white/10 text-sm font-medium text-zinc-200 hover:text-white hover:bg-white/[0.08] flex items-center gap-2.5 cursor-pointer"
              >
                <Search className="w-4 h-4 text-zinc-400 shrink-0" />
                <span>{t('searchPlaceholder')}</span>
              </button>
            </div>

            <div className="py-3 space-y-1">
              {mobileLinks.map((link) => {
                const active = route === link.to;
                return (
                  <button
                    key={link.to}
                    type="button"
                    onClick={() => {
                      navigate(link.to);
                      setMobileOpen(false);
                    }}
                    className={`w-full min-h-[44px] text-start px-3.5 rounded-xl text-sm font-medium flex items-center justify-between transition-colors cursor-pointer ${
                      active
                        ? 'bg-white/10 text-white font-semibold'
                        : 'text-zinc-300 hover:text-white hover:bg-white/[0.05]'
                    }`}
                  >
                    <span>{link.label}</span>
                    {active && (
                      <span
                        className="w-1.5 h-1.5 rounded-full shrink-0"
                        style={{ backgroundColor: 'var(--brand-accent)' }}
                      />
                    )}
                  </button>
                );
              })}

              <button
                type="button"
                onClick={() => {
                  navigate('/wishlist');
                  setMobileOpen(false);
                }}
                className={`w-full min-h-[44px] text-start px-3.5 rounded-xl text-sm font-medium flex items-center justify-between transition-colors cursor-pointer ${
                  route === '/wishlist'
                    ? 'bg-white/10 text-white font-semibold'
                    : 'text-zinc-300 hover:text-white hover:bg-white/[0.05]'
                }`}
              >
                <span>{t('navWishlist')}</span>
                <span className="text-xs font-mono tabular-nums text-zinc-400">{wishlist.length}</span>
              </button>
            </div>

            {categories.length > 0 && (
              <div className="pt-4 border-t border-white/10 space-y-1">
                <p className="px-3.5 pb-1.5 text-[11px] font-semibold uppercase tracking-wider text-zinc-500">
                  {t('navCategories')}
                </p>
                {categories.map((cat) => {
                  const localizedCat = getLocalizedCategoryText(cat.slug, cat.name, cat.description, lang);
                  return (
                    <button
                      key={cat.id}
                      type="button"
                      onClick={() => {
                        navigate(`/shop?category=${encodeURIComponent(cat.slug)}`);
                        setMobileOpen(false);
                      }}
                      className="w-full min-h-[40px] text-start px-3.5 rounded-xl text-sm text-zinc-300 hover:text-white hover:bg-white/[0.05] cursor-pointer"
                    >
                      {localizedCat.name}
                    </button>
                  );
                })}
              </div>
            )}

            <div className="mt-auto pt-5 border-t border-white/10 space-y-2">
              <button
                type="button"
                onClick={() => {
                  toggleLang();
                  setMobileOpen(false);
                }}
                className="w-full min-h-[44px] px-4 rounded-xl bg-white/[0.05] border border-white/10 text-sm font-semibold text-white hover:bg-white/[0.09] flex items-center justify-center gap-2 cursor-pointer"
              >
                <Globe className="w-4 h-4 text-zinc-400" />
                <span>{lang === 'ar' ? 'English' : 'العربية'}</span>
              </button>

              {adminToken && (
                <button
                  type="button"
                  onClick={() => {
                    navigate('/admin');
                    setMobileOpen(false);
                  }}
                  className="w-full min-h-[44px] px-4 rounded-xl bg-white/[0.05] border border-white/10 text-sm font-semibold text-white hover:bg-white/[0.09] flex items-center justify-center gap-2 cursor-pointer"
                >
                  <LayoutDashboard className="w-4 h-4 text-zinc-400" />
                  <span>{t('navAdmin')}</span>
                </button>
              )}
            </div>
          </div>
        </div>
      )}
    </>
  );
}
