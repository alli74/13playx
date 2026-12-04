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
    const onScroll = () => setScrolled(window.scrollY > 10);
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

  const spaLink = (to: string) => (e: React.MouseEvent<HTMLAnchorElement>) => {
    if (e.metaKey || e.ctrlKey || e.shiftKey || e.altKey || e.button !== 0) return;
    e.preventDefault();
    navigate(to);
  };

  return (
    <>
      <header
        className={`sticky top-0 z-40 transition-studio ${
          scrolled
            ? 'bg-zinc-950/95 backdrop-blur-xl border-b border-white/10 shadow-[0_8px_30px_rgba(0,0,0,0.28)]'
            : 'bg-zinc-950 border-b border-white/[0.08]'
        }`}
      >
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-14 sm:h-16 flex items-center justify-between gap-4">
          {/* Left: Brand Wordmark */}
          <div className="flex items-center gap-2.5 shrink-0">
            <button
              type="button"
              onClick={() => setMobileOpen(true)}
              aria-label="Menu"
              className="lg:hidden -ms-2 w-10 h-10 rounded-lg flex items-center justify-center text-zinc-300 hover:text-white hover:bg-white/[0.08] transition-colors cursor-pointer focus-visible:outline-white"
            >
              <Menu className="w-5 h-5" />
            </button>

            <a
              href="/"
              onClick={spaLink('/')}
              className="flex items-center gap-2.5 whitespace-nowrap shrink-0 group focus-visible:outline-white rounded-lg py-1"
            >
              <img
                src={logoUrl}
                alt={`${storeName} logo`}
                width={32}
                height={32}
                className="w-8 h-8 rounded-lg object-cover bg-zinc-900 ring-1 ring-white/15 group-hover:ring-white/35 transition-studio shrink-0"
              />
              <span className="font-display text-base sm:text-lg font-extrabold tracking-tight text-white">
                {storeName}
              </span>
            </a>
          </div>

          {/* Center: Clean Editorial Single-Line Navigation */}
          <nav
            className="hidden lg:flex items-center gap-7 xl:gap-8 text-[13.5px] font-medium"
            aria-label="Main navigation"
          >
            {navLinks.map((link) => {
              const active = route === link.to;
              const isNoFollow = link.to === '/track-order';
              return (
                <a
                  key={link.to}
                  href={link.to}
                  rel={isNoFollow ? 'nofollow' : undefined}
                  onClick={spaLink(link.to)}
                  className={`relative whitespace-nowrap shrink-0 h-16 inline-flex items-center transition-colors focus-visible:outline-white ${
                    active ? 'text-white font-semibold' : 'text-zinc-400 hover:text-white'
                  }`}
                >
                  <span>{link.label}</span>
                  <span
                    aria-hidden="true"
                    className={`absolute inset-x-0 bottom-0 h-[2px] rounded-full transition-transform duration-200 origin-center ${
                      active ? 'scale-x-100' : 'scale-x-0'
                    }`}
                    style={{ backgroundColor: 'var(--brand-accent)' }}
                  />
                </a>
              );
            })}
          </nav>

          {/* Right: Spacious Separated Utility Controls + Cart CTA */}
          <div className="flex items-center gap-1 sm:gap-2 shrink-0">
            <button
              type="button"
              onClick={() => setSearchOpen((v) => !v)}
              aria-label={t('searchBtn')}
              className="h-9 px-2.5 sm:px-3 rounded-lg inline-flex items-center gap-2 text-xs font-medium text-zinc-300 hover:text-white hover:bg-white/[0.08] transition-colors cursor-pointer whitespace-nowrap shrink-0 focus-visible:outline-white"
            >
              <Search className="w-4 h-4 shrink-0" />
              <span className="hidden md:inline">{t('searchBtn')}</span>
              <kbd className="hidden xl:inline-flex items-center px-1.5 py-0.5 rounded bg-white/[0.07] text-[10px] font-mono text-zinc-400 leading-none">
                ⌘K
              </kbd>
            </button>

            <a
              href="/wishlist"
              rel="nofollow"
              onClick={spaLink('/wishlist')}
              aria-label={t('navWishlist')}
              title={t('navWishlist')}
              className={`hidden sm:inline-flex relative w-9 h-9 rounded-lg items-center justify-center transition-colors shrink-0 focus-visible:outline-white ${
                route === '/wishlist'
                  ? 'text-white bg-white/[0.12]'
                  : 'text-zinc-300 hover:text-white hover:bg-white/[0.08]'
              }`}
            >
              <Heart className="w-4 h-4" />
              {wishlist.length > 0 && (
                <span
                  className="absolute top-1 end-1 min-w-[15px] h-[15px] px-1 rounded-full text-zinc-950 text-[9px] font-extrabold flex items-center justify-center tabular-nums leading-none"
                  style={{ backgroundColor: 'var(--brand-accent)' }}
                >
                  {wishlist.length}
                </span>
              )}
            </a>

            <button
              type="button"
              onClick={toggleLang}
              aria-label={t('langSwitchAria')}
              title={t('langSwitchAria')}
              className="hidden sm:inline-flex h-9 px-2.5 rounded-lg items-center text-xs font-bold tracking-wide text-zinc-300 hover:text-white hover:bg-white/[0.08] transition-colors whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-white"
            >
              {t('langSwitchBtn')}
            </button>

            {adminToken && (
              <button
                type="button"
                onClick={() => navigate('/admin')}
                aria-label={t('navAdmin')}
                title={t('navAdmin')}
                className="hidden md:inline-flex h-9 px-2.5 rounded-lg items-center gap-1.5 text-xs font-semibold text-zinc-300 hover:text-white hover:bg-white/[0.08] transition-colors whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-white"
              >
                <LayoutDashboard className="w-3.5 h-3.5 shrink-0" />
                <span>{t('navAdmin')}</span>
              </button>
            )}

            <button
              type="button"
              onClick={() => setCartDrawerOpen(true)}
              aria-label={t('cart')}
              className="ms-1 h-9 px-3 sm:px-3.5 rounded-lg font-display font-bold text-xs text-zinc-950 inline-flex items-center gap-2 transition-studio hover:brightness-105 active:scale-[0.98] whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-white"
              style={{ backgroundColor: 'var(--brand-accent)' }}
            >
              <ShoppingBag className="w-4 h-4 shrink-0" />
              <span className="hidden sm:inline">{t('cart')}</span>
              <span className="min-w-[18px] h-[18px] px-1 rounded bg-zinc-950 text-white text-[10px] font-bold tabular-nums inline-flex items-center justify-center">
                {cartCount}
              </span>
            </button>
          </div>
        </div>
      </header>

      {/* Smart Live Search Overlay */}
      <SearchOverlay open={searchOpen} onClose={() => setSearchOpen(false)} />

      {/* Mobile Navigation Drawer */}
      {mobileOpen && (
        <div className="fixed inset-0 z-[110] lg:hidden flex">
          <div className="fixed inset-0 bg-black/75 backdrop-blur-sm" onClick={() => setMobileOpen(false)} />
          <div className="relative w-80 max-w-[88vw] bg-zinc-950 text-white border-e border-white/10 h-full shadow-2xl flex flex-col p-4 overflow-y-auto">
            <div className="flex items-center justify-between pb-3.5 border-b border-white/10">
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
                <span className="font-display text-base font-extrabold text-white">{storeName}</span>
              </button>
              <button
                type="button"
                onClick={() => setMobileOpen(false)}
                aria-label="Close"
                className="w-10 h-10 rounded-lg bg-white/[0.06] flex items-center justify-center text-zinc-300 hover:text-white cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {/* Quick Mobile Search + Wishlist/Lang Row */}
            <div className="pt-4 space-y-2.5">
              <button
                type="button"
                onClick={() => {
                  setMobileOpen(false);
                  setSearchOpen(true);
                }}
                className="w-full min-h-[44px] text-start px-3.5 rounded-xl bg-white/[0.06] border border-white/10 text-sm font-medium text-zinc-200 hover:text-white flex items-center gap-2.5 cursor-pointer"
              >
                <Search className="w-4 h-4 text-zinc-400 shrink-0" />
                <span className="truncate">{t('searchPlaceholder')}</span>
              </button>

              <div className="grid grid-cols-2 gap-2">
                <button
                  type="button"
                  onClick={() => {
                    navigate('/wishlist');
                    setMobileOpen(false);
                  }}
                  className="min-h-[44px] px-3 rounded-xl bg-white/[0.05] border border-white/10 text-xs font-semibold text-zinc-200 flex items-center justify-between cursor-pointer"
                >
                  <span className="flex items-center gap-2">
                    <Heart className="w-3.5 h-3.5 text-zinc-400" />
                    <span>{t('navWishlist')}</span>
                  </span>
                  <span className="font-mono text-zinc-400 tabular-nums">{wishlist.length}</span>
                </button>

                <button
                  type="button"
                  onClick={() => {
                    toggleLang();
                    setMobileOpen(false);
                  }}
                  className="min-h-[44px] px-3 rounded-xl bg-white/[0.05] border border-white/10 text-xs font-semibold text-zinc-200 flex items-center justify-center gap-2 cursor-pointer"
                >
                  <Globe className="w-3.5 h-3.5 text-zinc-400" />
                  <span>{lang === 'ar' ? 'English' : 'العربية'}</span>
                </button>
              </div>
            </div>

            <div className="py-4 space-y-1">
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
                    className={`w-full min-h-[46px] text-start px-3.5 rounded-xl text-sm font-medium flex items-center justify-between transition-colors cursor-pointer ${
                      active
                        ? 'bg-white/10 text-white font-semibold'
                        : 'text-zinc-300 hover:text-white hover:bg-white/[0.05]'
                    }`}
                  >
                    <span>{link.label}</span>
                  </button>
                );
              })}
            </div>

            {categories.length > 0 && (
              <div className="pt-4 border-t border-white/10 space-y-1">
                <p className="px-3.5 pb-1.5 text-[11px] font-semibold tracking-wide text-zinc-500">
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
                      className="w-full min-h-[44px] text-start px-3.5 rounded-xl text-sm text-zinc-300 hover:text-white hover:bg-white/[0.05] flex items-center justify-between cursor-pointer"
                    >
                      <span>{localizedCat.name}</span>
                      {typeof cat.product_count === 'number' && (
                        <span className="text-xs font-mono text-zinc-500 tabular-nums">{cat.product_count}</span>
                      )}
                    </button>
                  );
                })}
              </div>
            )}

            {adminToken && (
              <div className="mt-auto pt-4 border-t border-white/10">
                <button
                  type="button"
                  onClick={() => {
                    navigate('/admin');
                    setMobileOpen(false);
                  }}
                  className="w-full min-h-[46px] px-4 rounded-xl bg-white/[0.06] border border-white/10 text-sm font-semibold text-white hover:bg-white/[0.1] flex items-center justify-center gap-2 cursor-pointer"
                >
                  <LayoutDashboard className="w-4 h-4 text-zinc-400" />
                  <span>{t('navAdmin')}</span>
                </button>
              </div>
            )}
          </div>
        </div>
      )}
    </>
  );
}
