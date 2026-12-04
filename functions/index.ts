import { DEFAULT_STORE_SETTINGS, ensureDatabaseInitialized } from './lib/db';
import { getStoreSettings } from './lib/helpers';
import {
  buildOrganizationAndWebSiteJsonLd,
  renderSeoHtml,
  resolveSiteOrigin,
} from './lib/seo';
import type { Env } from './lib/types';

export const onRequestGet: PagesFunction<Env> = async ({ request, env, next }) => {
  const url = new URL(request.url);
  const origin = resolveSiteOrigin(url, env);
  const langParam = url.searchParams.get('lang') === 'ar' ? 'ar' : 'en';

  let settings = DEFAULT_STORE_SETTINGS;
  if (env.DB) {
    try {
      await ensureDatabaseInitialized(env.DB);
      settings = await getStoreSettings(env.DB);
    } catch {
      settings = DEFAULT_STORE_SETTINGS;
    }
  }

  const isAr = langParam === 'ar';
  const title = isAr
    ? settings.seo.metaTitle || '13PlayX | متجر المجسمات وتصميمات الألعاب'
    : '13PlayX | Gaming Collectibles & Designer Figures';
  const description = isAr
    ? settings.seo.metaDescription || DEFAULT_STORE_SETTINGS.seo.metaDescription
    : 'Shop articulated mecha figures, cyber beasts, and precision-molded designer collectibles crafted by 13PlayX Studio with nationwide Egypt delivery.';

  const canonicalUrl = `${origin}/`;
  const [orgSchema, siteSchema] = buildOrganizationAndWebSiteJsonLd(origin, settings);

  const webPageSchema = {
    '@context': 'https://schema.org',
    '@type': 'WebPage',
    '@id': `${canonicalUrl}#webpage`,
    url: canonicalUrl,
    name: title,
    description,
    isPartOf: { '@id': `${origin}/#website` },
    about: { '@id': `${origin}/#organization` },
    inLanguage: isAr ? 'ar' : 'en',
  };

  return renderSeoHtml(
    request,
    env,
    {
      title,
      description,
      canonicalUrl,
      ogType: 'website',
      ogImage: settings.seo.ogImage || '/src/assets/images/hero_collectibles_showcase_1795778960306.jpg',
      lang: langParam,
      hreflangs: [
        { hreflang: 'en', href: `${origin}/?lang=en` },
        { hreflang: 'ar', href: `${origin}/?lang=ar` },
        { hreflang: 'x-default', href: `${origin}/` },
      ],
      jsonLd: [orgSchema, siteSchema, webPageSchema],
    },
    next
  );
};
