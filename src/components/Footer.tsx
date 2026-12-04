import React from 'react';
import { MessageCircle } from 'lucide-react';
import { useStore } from '../context/StoreContext';
import { getLocalizedCategoryText } from '../i18n';

export function Footer() {
  const { settings, categories, navigate, lang, t, openWhatsappNotice } = useStore();
  const general = settings?.general;
  const whatsappClean = (general?.whatsapp || '201554941515').replace(/\D/g, '');

  const footerDesc =
    lang === 'en'
      ? t('footerDescDefault')
      : general?.description || t('footerDescDefault');

  const spaLink = (to: string) => (e: React.MouseEvent<HTMLAnchorElement>) => {
    if (e.metaKey || e.ctrlKey || e.shiftKey || e.altKey || e.button !== 0) return;
    e.preventDefault();
    navigate(to);
  };

  return (
    <footer className="relative bg-zinc-950 text-zinc-300 border-t border-white/10 overflow-hidden">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-14 lg:py-16 relative z-10">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-10 lg:gap-12">
          {/* Brand */}
          <div className="space-y-4">
            <a
              href="/"
              onClick={spaLink('/')}
              className="inline-flex items-center gap-2.5 focus-visible:outline-white rounded-lg py-0.5"
            >
              <img
                src={general?.logoUrl || '/assets/aistudio/image_f3d125c1.png'}
                alt={`${general?.storeName || '13PlayX'} logo`}
                width={36}
                height={36}
                className="w-9 h-9 rounded-xl object-cover bg-black ring-1 ring-white/15"
              />
              <span className="font-display text-xl font-extrabold text-white tracking-tight">
                {general?.storeName || '13PlayX'}
              </span>
            </a>
            <p className="text-sm text-zinc-400 leading-relaxed max-w-xs">{footerDesc}</p>
            <button
              type="button"
              onClick={() => openWhatsappNotice({ url: `https://wa.me/${whatsappClean}` })}
              className="inline-flex items-center gap-2 min-h-[42px] px-4 py-2.5 rounded-xl text-xs font-bold text-zinc-950 transition-studio hover:brightness-105 active:scale-[0.98] cursor-pointer focus-visible:outline-white"
              style={{ backgroundColor: 'var(--brand-accent)' }}
            >
              <MessageCircle className="w-4 h-4 shrink-0" />
              <span className="tabular-nums">
                {t('footerWhatsappBtn')} ({general?.phone || '01554941515'})
              </span>
            </button>
          </div>

          {/* Collections */}
          <nav aria-label={t('footerCollections')}>
            <h2 className="font-display text-sm font-bold text-white mb-4">{t('footerCollections')}</h2>
            <ul className="space-y-2.5 text-sm">
              <li>
                <a
                  href="/shop"
                  onClick={spaLink('/shop')}
                  className="hover:text-white hover:underline underline-offset-4 transition-colors py-0.5 inline-block"
                >
                  {t('shopAll')}
                </a>
              </li>
              {categories.slice(0, 5).map((cat) => {
                const localizedCat = getLocalizedCategoryText(cat.slug, cat.name, cat.description, lang);
                const catUrl = `/shop?category=${encodeURIComponent(cat.slug)}`;
                return (
                  <li key={cat.id}>
                    <a
                      href={catUrl}
                      onClick={spaLink(catUrl)}
                      className="hover:text-white hover:underline underline-offset-4 transition-colors py-0.5 inline-block"
                    >
                      {localizedCat.name}
                    </a>
                  </li>
                );
              })}
            </ul>
          </nav>

          {/* Customer Care */}
          <nav aria-label={t('footerCare')}>
            <h2 className="font-display text-sm font-bold text-white mb-4">{t('footerCare')}</h2>
            <ul className="space-y-2.5 text-sm">
              <li>
                <a
                  href="/track-order"
                  rel="nofollow"
                  onClick={spaLink('/track-order')}
                  className="hover:text-white hover:underline underline-offset-4 transition-colors py-0.5 inline-block"
                >
                  {t('footerTrack')}
                </a>
              </li>
              <li>
                <a
                  href="/page/shipping-policy"
                  onClick={spaLink('/page/shipping-policy')}
                  className="hover:text-white hover:underline underline-offset-4 transition-colors py-0.5 inline-block"
                >
                  {t('footerShipping')}
                </a>
              </li>
              <li>
                <a
                  href="/page/return-policy"
                  onClick={spaLink('/page/return-policy')}
                  className="hover:text-white hover:underline underline-offset-4 transition-colors py-0.5 inline-block"
                >
                  {t('footerReturns')}
                </a>
              </li>
              <li>
                <a
                  href="/page/contact-us"
                  onClick={spaLink('/page/contact-us')}
                  className="hover:text-white hover:underline underline-offset-4 transition-colors py-0.5 inline-block"
                >
                  {t('footerContact')}
                </a>
              </li>
            </ul>
          </nav>

          {/* Brand & Legal */}
          <nav aria-label={t('footerAboutTitle')}>
            <h2 className="font-display text-sm font-bold text-white mb-4">{t('footerAboutTitle')}</h2>
            <ul className="space-y-2.5 text-sm">
              <li>
                <a
                  href="/page/about-us"
                  onClick={spaLink('/page/about-us')}
                  className="hover:text-white hover:underline underline-offset-4 transition-colors py-0.5 inline-block"
                >
                  {t('footerAbout')}
                </a>
              </li>
              <li>
                <a
                  href="/page/privacy-policy"
                  onClick={spaLink('/page/privacy-policy')}
                  className="hover:text-white hover:underline underline-offset-4 transition-colors py-0.5 inline-block"
                >
                  {t('footerPrivacy')}
                </a>
              </li>
              <li>
                <a
                  href="/page/terms-conditions"
                  onClick={spaLink('/page/terms-conditions')}
                  className="hover:text-white hover:underline underline-offset-4 transition-colors py-0.5 inline-block"
                >
                  {t('footerTerms')}
                </a>
              </li>
            </ul>
          </nav>
        </div>

        <div className="mt-12 pt-6 border-t border-white/10 flex flex-col sm:flex-row items-center justify-between gap-4 text-xs text-zinc-400">
          <p>
            © {new Date().getFullYear()} {general?.storeName || '13PlayX'}. {t('allRights')}
          </p>
          <div className="flex items-center gap-6">
            {general?.instagram && (
              <a
                href={general.instagram}
                target="_blank"
                rel="noopener noreferrer"
                className="hover:text-white transition-colors"
              >
                Instagram
              </a>
            )}
            {general?.facebook && (
              <a
                href={general.facebook}
                target="_blank"
                rel="noopener noreferrer"
                className="hover:text-white transition-colors"
              >
                Facebook
              </a>
            )}
            {general?.tiktok && (
              <a
                href={general.tiktok}
                target="_blank"
                rel="noopener noreferrer"
                className="hover:text-white transition-colors"
              >
                TikTok
              </a>
            )}
          </div>
        </div>
      </div>
    </footer>
  );
}
