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

  return (
    <footer className="bg-zinc-950 text-zinc-300 border-t border-zinc-800">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-14">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-10">
          {/* Brand */}
          <div className="space-y-4">
            <button
              type="button"
              onClick={() => navigate('/')}
              className="flex items-center gap-2.5 cursor-pointer"
            >
              <img
                src={general?.logoUrl || '/assets/aistudio/image_f3d125c1.png'}
                alt={general?.storeName || '13PlayX'}
                className="w-9 h-9 rounded-lg object-cover bg-black"
              />
              <span className="font-display text-xl font-extrabold text-white tracking-tight">
                {general?.storeName || '13PlayX'}
              </span>
            </button>
            <p className="text-sm text-zinc-400 leading-relaxed max-w-xs">{footerDesc}</p>
            <button
              type="button"
              onClick={() => openWhatsappNotice({ url: `https://wa.me/${whatsappClean}` })}
              className="inline-flex items-center gap-2 px-4 py-2 rounded-lg text-xs font-bold text-zinc-950 transition-opacity hover:opacity-90 cursor-pointer"
              style={{ backgroundColor: 'var(--brand-accent)' }}
            >
              <MessageCircle className="w-4 h-4" />
              <span>
                {t('footerWhatsappBtn')} ({general?.phone || '01554941515'})
              </span>
            </button>
          </div>

          {/* Collections */}
          <div>
            <h3 className="font-display text-sm font-bold text-white mb-4">{t('footerCollections')}</h3>
            <ul className="space-y-2.5 text-sm">
              <li>
                <button type="button" onClick={() => navigate('/shop')} className="hover:text-white cursor-pointer">
                  {t('shopAll')}
                </button>
              </li>
              {categories.slice(0, 5).map((cat) => {
                const localizedCat = getLocalizedCategoryText(cat.slug, cat.name, cat.description, lang);
                return (
                  <li key={cat.id}>
                    <button
                      type="button"
                      onClick={() => navigate(`/shop?category=${encodeURIComponent(cat.slug)}`)}
                      className="hover:text-white cursor-pointer"
                    >
                      {localizedCat.name}
                    </button>
                  </li>
                );
              })}
            </ul>
          </div>

          {/* Customer Care */}
          <div>
            <h3 className="font-display text-sm font-bold text-white mb-4">{t('footerCare')}</h3>
            <ul className="space-y-2.5 text-sm">
              <li>
                <button type="button" onClick={() => navigate('/track-order')} className="hover:text-white cursor-pointer">
                  {t('footerTrack')}
                </button>
              </li>
              <li>
                <button
                  type="button"
                  onClick={() => navigate('/page/shipping-policy')}
                  className="hover:text-white cursor-pointer"
                >
                  {t('footerShipping')}
                </button>
              </li>
              <li>
                <button
                  type="button"
                  onClick={() => navigate('/page/return-policy')}
                  className="hover:text-white cursor-pointer"
                >
                  {t('footerReturns')}
                </button>
              </li>
              <li>
                <button
                  type="button"
                  onClick={() => navigate('/page/contact-us')}
                  className="hover:text-white cursor-pointer"
                >
                  {t('footerContact')}
                </button>
              </li>
            </ul>
          </div>

          {/* Brand & Legal */}
          <div>
            <h3 className="font-display text-sm font-bold text-white mb-4">{t('footerAboutTitle')}</h3>
            <ul className="space-y-2.5 text-sm">
              <li>
                <button type="button" onClick={() => navigate('/page/about-us')} className="hover:text-white cursor-pointer">
                  {t('footerAbout')}
                </button>
              </li>
              <li>
                <button
                  type="button"
                  onClick={() => navigate('/page/privacy-policy')}
                  className="hover:text-white cursor-pointer"
                >
                  {t('footerPrivacy')}
                </button>
              </li>
              <li>
                <button
                  type="button"
                  onClick={() => navigate('/page/terms-conditions')}
                  className="hover:text-white cursor-pointer"
                >
                  {t('footerTerms')}
                </button>
              </li>
            </ul>
          </div>
        </div>

        <div className="mt-12 pt-6 border-t border-zinc-800/80 flex flex-col sm:flex-row items-center justify-between gap-4 text-xs text-zinc-500">
          <p>
            © {new Date().getFullYear()} {general?.storeName || '13PlayX'}. {t('allRights')}
          </p>
          <div className="flex items-center gap-5">
            {general?.instagram && (
              <a href={general.instagram} target="_blank" rel="noopener noreferrer" className="hover:text-zinc-300">
                Instagram
              </a>
            )}
            {general?.facebook && (
              <a href={general.facebook} target="_blank" rel="noopener noreferrer" className="hover:text-zinc-300">
                Facebook
              </a>
            )}
            {general?.tiktok && (
              <a href={general.tiktok} target="_blank" rel="noopener noreferrer" className="hover:text-zinc-300">
                TikTok
              </a>
            )}
          </div>
        </div>
      </div>
    </footer>
  );
}
