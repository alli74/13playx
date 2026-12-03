import React, { useEffect, useMemo, useRef, useState } from 'react';
import { ArrowUpRight, Filter, Search, Sparkles, X } from 'lucide-react';
import { useStore } from '../context/StoreContext';
import { apiFetch } from '../lib/localApi';
import { ProductCard } from '../components/ProductCard';
import { ResilientImage } from '../components/ResilientImage';
import { HighlightText, saveRecentSearch } from '../components/SearchOverlay';
import { getLocalizedCategoryText, getLocalizedProductText } from '../i18n';
import { getKeywordSuggestions, getProductSuggestions, scoreProductMatch } from '../utils/searchEngine';
import type { Product } from '../types';

export function ShopPage() {
  const { categories, products: allProducts, route, navigate, lang, t } = useStore();

  const searchParams = new URLSearchParams(route.split('?')[1] || '');

  const [category, setCategory] = useState(searchParams.get('category') || 'all');
  const [search, setSearch] = useState(searchParams.get('search') || '');
  const [minPrice, setMinPrice] = useState('');
  const [maxPrice, setMaxPrice] = useState('');
  const [inStock, setInStock] = useState(false);
  const [isNew, setIsNew] = useState(searchParams.get('isNew') === 'true');
  const [isBestSeller, setIsBestSeller] = useState(searchParams.get('isBestSeller') === 'true');
  const [onSale, setOnSale] = useState(searchParams.get('onSale') === 'true');
  const [sort, setSort] = useState(searchParams.get('sort') || 'newest');

  const [serverItems, setServerItems] = useState<Product[]>([]);
  const [fetching, setFetching] = useState(true);
  const [mobileFiltersOpen, setMobileFiltersOpen] = useState(false);
  const [dropdownOpen, setDropdownOpen] = useState(false);
  const searchBoxRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const sp = new URLSearchParams(route.split('?')[1] || '');
    setCategory(sp.get('category') || 'all');
    setSearch(sp.get('search') || '');
    setIsNew(sp.get('isNew') === 'true');
    setIsBestSeller(sp.get('isBestSeller') === 'true');
    setOnSale(sp.get('onSale') === 'true');
    if (sp.get('sort')) setSort(sp.get('sort')!);
  }, [route]);

  useEffect(() => {
    const handleClickOutside = (e: MouseEvent) => {
      if (searchBoxRef.current && !searchBoxRef.current.contains(e.target as Node)) {
        setDropdownOpen(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  useEffect(() => {
    const controller = new AbortController();
    const load = async () => {
      setFetching(true);
      try {
        const qs = new URLSearchParams();
        if (category !== 'all') qs.set('category', category);
        if (minPrice) qs.set('minPrice', minPrice);
        if (maxPrice) qs.set('maxPrice', maxPrice);
        if (inStock) qs.set('inStock', 'true');
        if (isNew) qs.set('isNew', 'true');
        if (isBestSeller) qs.set('isBestSeller', 'true');
        if (onSale) qs.set('onSale', 'true');
        if (sort) qs.set('sort', sort);

        const res = await apiFetch(`/api/store/products?${qs.toString()}`, { signal: controller.signal });
        if (res.ok) {
          setServerItems(await res.json());
        }
      } catch {
        // ignore abort
      } finally {
        setFetching(false);
      }
    };
    load();
    return () => controller.abort();
  }, [category, minPrice, maxPrice, inStock, isNew, isBestSeller, onSale, sort]);

  const items = useMemo(() => {
    const q = search.trim();
    if (!q) return serverItems;
    return serverItems
      .map((p) => ({ product: p, score: scoreProductMatch(p, q, lang) }))
      .filter((entry) => entry.score > 0)
      .sort((a, b) => b.score - a.score)
      .map((entry) => entry.product);
  }, [serverItems, search, lang]);

  const sourceForSuggestions = allProducts.length > 0 ? allProducts : serverItems;

  const liveKeywords = useMemo(
    () => getKeywordSuggestions(search, sourceForSuggestions, categories, lang, 6),
    [search, sourceForSuggestions, categories, lang]
  );

  const liveProducts = useMemo(
    () => getProductSuggestions(search, sourceForSuggestions, lang, 4),
    [search, sourceForSuggestions, lang]
  );

  const resetFilters = () => {
    setCategory('all');
    setSearch('');
    setMinPrice('');
    setMaxPrice('');
    setInStock(false);
    setIsNew(false);
    setIsBestSeller(false);
    setOnSale(false);
    setSort('newest');
    setDropdownOpen(false);
    navigate('/shop');
  };

  const filterSidebar = (
    <div className="space-y-6">
      {/* Search */}
      <div>
        <label className="block text-xs font-semibold text-zinc-700 mb-2">{t('searchCatalogLabel')}</label>
        <div className="relative">
          <Search className="w-4 h-4 text-zinc-400 absolute start-3 top-1/2 -translate-y-1/2" />
          <input
            type="search"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder={t('searchInputPlaceholder')}
            className="w-full h-10 ps-9 pe-3 rounded-lg border border-zinc-300 text-sm focus:outline-none focus:border-zinc-950"
          />
        </div>
      </div>

      {/* Category */}
      <div>
        <h3 className="text-xs font-semibold text-zinc-700 mb-2.5">{t('categoryLabel')}</h3>
        <div className="space-y-1">
          <button
            type="button"
            onClick={() => setCategory('all')}
            className={`w-full text-start px-3 py-2 rounded-lg text-sm transition-colors cursor-pointer ${
              category === 'all' ? 'bg-zinc-950 text-white font-semibold' : 'text-zinc-700 hover:bg-zinc-100'
            }`}
          >
            {t('allCollections')}
          </button>
          {categories.map((cat) => {
            const localizedCat = getLocalizedCategoryText(cat.slug, cat.name, cat.description, lang);
            return (
              <button
                key={cat.id}
                type="button"
                onClick={() => setCategory(cat.slug)}
                className={`w-full text-start px-3 py-2 rounded-lg text-sm flex items-center justify-between transition-colors cursor-pointer ${
                  category === cat.slug ? 'bg-zinc-950 text-white font-semibold' : 'text-zinc-700 hover:bg-zinc-100'
                }`}
              >
                <span>{localizedCat.name}</span>
                {typeof cat.product_count === 'number' && (
                  <span className={`text-xs tabular-nums ${category === cat.slug ? 'text-zinc-300' : 'text-zinc-400'}`}>
                    {cat.product_count}
                  </span>
                )}
              </button>
            );
          })}
        </div>
      </div>

      {/* Price Range */}
      <div>
        <h3 className="text-xs font-semibold text-zinc-700 mb-2.5">{t('priceRangeLabel')}</h3>
        <div className="grid grid-cols-2 gap-2">
          <input
            type="number"
            min={0}
            value={minPrice}
            onChange={(e) => setMinPrice(e.target.value)}
            placeholder={t('minPrice')}
            className="h-9 px-3 rounded-lg border border-zinc-300 text-sm tabular-nums focus:outline-none focus:border-zinc-950"
          />
          <input
            type="number"
            min={0}
            value={maxPrice}
            onChange={(e) => setMaxPrice(e.target.value)}
            placeholder={t('maxPrice')}
            className="h-9 px-3 rounded-lg border border-zinc-300 text-sm tabular-nums focus:outline-none focus:border-zinc-950"
          />
        </div>
      </div>

      {/* Quick Filters */}
      <div>
        <h3 className="text-xs font-semibold text-zinc-700 mb-2.5">{t('highlightsLabel')}</h3>
        <div className="space-y-2 text-sm text-zinc-700">
          <label className="flex items-center gap-2.5 cursor-pointer">
            <input
              type="checkbox"
              checked={inStock}
              onChange={(e) => setInStock(e.target.checked)}
              className="w-4 h-4 rounded accent-zinc-950"
            />
            <span>{t('inStockOnly')}</span>
          </label>
          <label className="flex items-center gap-2.5 cursor-pointer">
            <input
              type="checkbox"
              checked={isNew}
              onChange={(e) => setIsNew(e.target.checked)}
              className="w-4 h-4 rounded accent-zinc-950"
            />
            <span>{t('newArrivalsFilter')}</span>
          </label>
          <label className="flex items-center gap-2.5 cursor-pointer">
            <input
              type="checkbox"
              checked={isBestSeller}
              onChange={(e) => setIsBestSeller(e.target.checked)}
              className="w-4 h-4 rounded accent-zinc-950"
            />
            <span>{t('bestSellersFilter')}</span>
          </label>
          <label className="flex items-center gap-2.5 cursor-pointer">
            <input
              type="checkbox"
              checked={onSale}
              onChange={(e) => setOnSale(e.target.checked)}
              className="w-4 h-4 rounded accent-zinc-950"
            />
            <span>{t('onSaleFilter')}</span>
          </label>
        </div>
      </div>

      <button
        type="button"
        onClick={resetFilters}
        className="w-full py-2.5 px-4 rounded-lg border border-zinc-300 text-xs font-semibold text-zinc-700 hover:bg-zinc-100 cursor-pointer"
      >
        {t('resetFilters')}
      </button>
    </div>
  );

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10">
      {/* Header Row */}
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 pb-6 border-b border-zinc-200">
        <div>
          <h1 className="font-display text-3xl sm:text-4xl font-extrabold text-zinc-950 tracking-tight">
            {t('catalogTitle')}
          </h1>
          <p className="text-sm text-zinc-500 mt-1 tabular-nums">
            {t('showingResults')} {items.length} {items.length === 1 ? t('editionsSingular') : t('editionsPlural')}
          </p>
        </div>

        <div className="flex items-center gap-3">
          <button
            type="button"
            onClick={() => setMobileFiltersOpen(true)}
            className="lg:hidden inline-flex items-center gap-2 h-10 px-4 rounded-lg border border-zinc-300 text-sm font-medium text-zinc-800 cursor-pointer"
          >
            <Filter className="w-4 h-4" />
            <span>{t('filters')}</span>
          </button>

          <select
            aria-label={t('sortNewest')}
            value={sort}
            onChange={(e) => setSort(e.target.value)}
            className="h-10 px-3.5 rounded-lg border border-zinc-300 bg-white text-sm font-medium text-zinc-800 focus:outline-none focus:border-zinc-950"
          >
            <option value="newest">{t('sortNewest')}</option>
            <option value="oldest">{t('sortOldest')}</option>
            <option value="price_asc">{t('sortPriceAsc')}</option>
            <option value="price_desc">{t('sortPriceDesc')}</option>
            <option value="best_selling">{t('sortBestSelling')}</option>
            <option value="popular">{t('sortPopular')}</option>
          </select>
        </div>
      </div>

      {/* Main Grid + Sidebar */}
      <div className="pt-8 grid lg:grid-cols-12 gap-8">
        <aside className="hidden lg:block lg:col-span-3">{filterSidebar}</aside>

        <div className="lg:col-span-9 space-y-6">
          {/* Interactive Live Search Bar with Letter & Product Suggestions */}
          <div ref={searchBoxRef} className="relative z-20">
            <div className="relative flex items-center">
              <Search className="w-4 h-4 text-zinc-400 absolute start-3.5 pointer-events-none" />
              <input
                type="text"
                value={search}
                onFocus={() => setDropdownOpen(true)}
                onChange={(e) => {
                  setSearch(e.target.value);
                  setDropdownOpen(true);
                }}
                onKeyDown={(e) => {
                  if (e.key === 'Escape') setDropdownOpen(false);
                  if (e.key === 'Enter' && search.trim()) {
                    saveRecentSearch(search.trim());
                    setDropdownOpen(false);
                  }
                }}
                placeholder={t('searchPlaceholder')}
                autoComplete="off"
                className="w-full h-12 ps-10 pe-10 rounded-xl bg-white border border-zinc-300 text-sm text-zinc-950 placeholder:text-zinc-400 focus:outline-none focus:border-zinc-950 shadow-xs"
              />
              {search && (
                <button
                  type="button"
                  onClick={() => {
                    setSearch('');
                    setDropdownOpen(true);
                  }}
                  aria-label="Clear search"
                  className="absolute end-2.5 w-7 h-7 rounded-lg flex items-center justify-center text-zinc-400 hover:text-zinc-900 hover:bg-zinc-100 cursor-pointer"
                >
                  <X className="w-4 h-4" />
                </button>
              )}
            </div>

            {/* Live Letter & Product Suggestions Dropdown */}
            {dropdownOpen && (
              <div className="absolute start-0 end-0 top-full mt-2 z-[35] rounded-2xl bg-white border border-zinc-200 shadow-2xl overflow-hidden grid md:grid-cols-12 divide-y md:divide-y-0 md:divide-x rtl:md:divide-x-reverse divide-zinc-200">
                {/* Keyword & Letter Suggestions */}
                <div className="md:col-span-5 p-3.5 bg-zinc-50/70 space-y-2">
                  <p className="text-[11px] font-bold text-zinc-500 uppercase tracking-wider flex items-center gap-1.5 px-1">
                    <Sparkles className="w-3 h-3 text-zinc-700" />
                    <span>{search.trim() ? t('searchSuggestionsTitle') : t('searchTrendingTitle')}</span>
                  </p>
                  {liveKeywords.length > 0 ? (
                    <div className="space-y-1">
                      {liveKeywords.map((kw) => (
                        <button
                          key={kw.term}
                          type="button"
                          onClick={() => {
                            setSearch(kw.term);
                            saveRecentSearch(kw.term);
                            setDropdownOpen(false);
                          }}
                          className="w-full flex items-center justify-between gap-2 px-2.5 py-2 rounded-lg text-start text-xs hover:bg-white text-zinc-900 transition-colors cursor-pointer"
                        >
                          <span className="flex items-center gap-2 min-w-0">
                            <Search className="w-3.5 h-3.5 text-zinc-400 shrink-0" />
                            <span className="truncate font-medium">
                              <HighlightText text={kw.term} query={search} />
                            </span>
                          </span>
                          <span className="inline-flex items-center gap-1 text-[11px] text-zinc-400 tabular-nums shrink-0">
                            <span>{kw.productCount}</span>
                            <ArrowUpRight className="w-3 h-3" />
                          </span>
                        </button>
                      ))}
                    </div>
                  ) : (
                    <p className="text-xs text-zinc-500 px-1 py-2">{t('searchNoResultsSub')}</p>
                  )}
                </div>

                {/* Live Product Suggestions */}
                <div className="md:col-span-7 p-3.5 bg-white space-y-2">
                  <p className="text-[11px] font-bold text-zinc-500 uppercase tracking-wider px-1">
                    {t('searchProductsTitle')}
                  </p>
                  {liveProducts.length > 0 ? (
                    <div className="space-y-1.5">
                      {liveProducts.map((p) => {
                        const localized = getLocalizedProductText(p, lang);
                        const hasDiscount = p.sale_price !== null && p.sale_price < p.regular_price;
                        const finalPrice = hasDiscount ? p.sale_price! : p.regular_price;
                        return (
                          <button
                            key={p.id}
                            type="button"
                            onClick={() => {
                              if (search.trim()) saveRecentSearch(search.trim());
                              setDropdownOpen(false);
                              navigate(`/product/${p.slug}`);
                            }}
                            className="w-full flex items-center gap-3 p-2 rounded-xl border border-transparent hover:border-zinc-200 hover:bg-zinc-50 text-start transition-colors cursor-pointer"
                          >
                            <div className="w-11 h-11 rounded-lg bg-zinc-100 overflow-hidden shrink-0">
                              <ResilientImage src={p.main_image} alt={localized.name} className="w-full h-full object-cover" />
                            </div>
                            <div className="flex-1 min-w-0">
                              <p className="text-xs font-bold text-zinc-950 truncate">
                                <HighlightText text={localized.name} query={search} />
                              </p>
                              <p className="text-[11px] font-mono text-zinc-400 truncate">{p.sku}</p>
                            </div>
                            <span className="text-xs font-extrabold text-zinc-950 tabular-nums shrink-0">
                              {finalPrice.toLocaleString()} {t('currency')}
                            </span>
                          </button>
                        );
                      })}
                    </div>
                  ) : (
                    <p className="text-xs text-zinc-500 px-1 py-4">{t('searchNoResultsTitle')}</p>
                  )}
                </div>
              </div>
            )}
          </div>

          {fetching ? (
            <div className="grid grid-cols-2 md:grid-cols-3 gap-4 sm:gap-6">
              {Array.from({ length: 3 }).map((_, i) => (
                <div key={i} className="rounded-xl border border-zinc-200 overflow-hidden animate-pulse">
                  <div className="aspect-[4/3] bg-zinc-100" />
                  <div className="p-4 space-y-2.5">
                    <div className="h-3 w-1/3 bg-zinc-200 rounded" />
                    <div className="h-4 w-3/4 bg-zinc-200 rounded" />
                    <div className="h-8 w-full bg-zinc-100 rounded mt-4" />
                  </div>
                </div>
              ))}
            </div>
          ) : items.length === 0 ? (
            <div className="py-16 text-center border border-zinc-200 rounded-2xl bg-zinc-50 px-6">
              <h2 className="font-display text-xl font-bold text-zinc-950">{t('noProductsFound')}</h2>
              <p className="text-sm text-zinc-500 mt-1 max-w-md mx-auto">{t('noProductsSub')}</p>
              <button
                type="button"
                onClick={resetFilters}
                className="mt-5 px-5 py-2.5 rounded-lg bg-zinc-950 text-white text-sm font-semibold hover:bg-zinc-800 cursor-pointer"
              >
                {t('resetFilters')}
              </button>
            </div>
          ) : (
            <div className="grid grid-cols-2 md:grid-cols-3 gap-4 sm:gap-6">
              {items.map((product) => (
                <ProductCard key={product.id} product={product} />
              ))}
            </div>
          )}
        </div>
      </div>

      {/* Mobile Filter Sheet */}
      {mobileFiltersOpen && (
        <div className="fixed inset-0 z-50 lg:hidden flex">
          <div className="fixed inset-0 bg-black/50" onClick={() => setMobileFiltersOpen(false)} />
          <div className="relative w-80 max-w-[85vw] bg-white h-full p-6 overflow-y-auto shadow-2xl">
            <div className="flex items-center justify-between pb-4 mb-5 border-b border-zinc-200">
              <h2 className="font-display text-lg font-bold">{t('filterCatalog')}</h2>
              <button
                type="button"
                onClick={() => setMobileFiltersOpen(false)}
                className="w-9 h-9 rounded-lg flex items-center justify-center text-zinc-600 hover:bg-zinc-100"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
            {filterSidebar}
          </div>
        </div>
      )}
    </div>
  );
}
