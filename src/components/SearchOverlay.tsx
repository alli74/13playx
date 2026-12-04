import React, { useEffect, useMemo, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import { ArrowUpRight, Clock, CornerDownLeft, FolderOpen, Search, ShoppingBag, Trash2, TrendingUp, X } from 'lucide-react';
import { useStore } from '../context/StoreContext';
import { ResilientImage } from './ResilientImage';
import { getLocalizedCategoryText, getLocalizedProductText } from '../i18n';
import {
  getHighlightSegments,
  getInlineCompletion,
  getKeywordSuggestions,
  getProductSuggestions,
} from '../utils/searchEngine';
import type { Product } from '../types';

const RECENT_SEARCHES_KEY = '13playx_recent_searches_v1';

function readRecentSearches(): string[] {
  try {
    const raw = localStorage.getItem(RECENT_SEARCHES_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed.filter((s): s is string => typeof s === 'string').slice(0, 6) : [];
  } catch {
    return [];
  }
}

export function saveRecentSearch(term: string) {
  const clean = term.trim();
  if (!clean) return;
  try {
    const existing = readRecentSearches().filter((item) => item.toLowerCase() !== clean.toLowerCase());
    localStorage.setItem(RECENT_SEARCHES_KEY, JSON.stringify([clean, ...existing].slice(0, 6)));
  } catch {
    // ignore storage errors
  }
}

export function HighlightText({ text, query }: { text: string; query: string }) {
  const segments = useMemo(() => getHighlightSegments(text, query), [text, query]);
  return (
    <>
      {segments.map((seg, idx) =>
        seg.highlight ? (
          <mark
            key={idx}
            className="bg-[#A8F000]/45 text-zinc-950 font-bold rounded-[3px] px-0.5"
          >
            {seg.text}
          </mark>
        ) : (
          <React.Fragment key={idx}>{seg.text}</React.Fragment>
        )
      )}
    </>
  );
}

export function SearchOverlay({
  open,
  onClose,
}: {
  open: boolean;
  onClose: () => void;
}) {
  const { products, categories, navigate, addToCart, lang, t } = useStore();
  const [query, setQuery] = useState('');
  const [recentSearches, setRecentSearches] = useState<string[]>(readRecentSearches);
  const [activeIndex, setActiveIndex] = useState(-1);
  const inputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (open) {
      setRecentSearches(readRecentSearches());
      setActiveIndex(-1);
      requestAnimationFrame(() => inputRef.current?.focus());
    }
  }, [open]);

  useEffect(() => {
    if (!open) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        e.preventDefault();
        onClose();
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [open, onClose]);

  const keywordSuggestions = useMemo(
    () => getKeywordSuggestions(query, products, categories, lang, 7),
    [query, products, categories, lang]
  );

  const productSuggestions = useMemo(
    () => getProductSuggestions(query, products, lang, 6),
    [query, products, lang]
  );

  const inlineCompletion = useMemo(
    () => getInlineCompletion(query, keywordSuggestions),
    [query, keywordSuggestions]
  );

  const totalNavigable = keywordSuggestions.length + productSuggestions.length;

  useEffect(() => {
    setActiveIndex(-1);
  }, [query]);

  if (!open) return null;

  const commitSearch = (term: string) => {
    const clean = term.trim();
    if (clean) {
      saveRecentSearch(clean);
      setRecentSearches(readRecentSearches());
    }
    onClose();
    navigate(clean ? `/shop?search=${encodeURIComponent(clean)}` : '/shop');
  };

  const openProduct = (product: Product) => {
    if (query.trim()) {
      saveRecentSearch(query.trim());
    }
    onClose();
    navigate(`/product/${product.slug}`);
  };

  const clearRecent = () => {
    try {
      localStorage.removeItem(RECENT_SEARCHES_KEY);
    } catch {
      // ignore
    }
    setRecentSearches([]);
  };

  const handleInputKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === 'Tab' && inlineCompletion) {
      e.preventDefault();
      setQuery(inlineCompletion);
      return;
    }
    if (e.key === 'ArrowDown') {
      e.preventDefault();
      if (totalNavigable > 0) {
        setActiveIndex((prev) => (prev + 1) % totalNavigable);
      }
      return;
    }
    if (e.key === 'ArrowUp') {
      e.preventDefault();
      if (totalNavigable > 0) {
        setActiveIndex((prev) => (prev <= 0 ? totalNavigable - 1 : prev - 1));
      }
      return;
    }
    if (e.key === 'Enter' && activeIndex >= 0) {
      e.preventDefault();
      if (activeIndex < keywordSuggestions.length) {
        commitSearch(keywordSuggestions[activeIndex].term);
      } else {
        const prod = productSuggestions[activeIndex - keywordSuggestions.length];
        if (prod) openProduct(prod);
      }
    }
  };

  const hasQuery = query.trim().length > 0;

  return createPortal(
    <div
      className="fixed inset-0 z-[120] bg-zinc-950/60 backdrop-blur-sm flex items-start justify-center pt-4 sm:pt-14 px-3 sm:px-6 overflow-y-auto"
      onClick={onClose}
      role="dialog"
      aria-modal="true"
      aria-label={t('searchBtn')}
    >
      <div
        className="w-full max-w-4xl rounded-2xl bg-white border border-zinc-200 shadow-2xl overflow-hidden mb-10"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Top Search Input Row */}
        <form
          onSubmit={(e) => {
            e.preventDefault();
            commitSearch(query);
          }}
          className="p-3 sm:p-4 border-b border-zinc-200 bg-white flex items-center gap-2.5"
        >
          <Search className="w-5 h-5 text-zinc-500 shrink-0 ms-1" />
          <div className="relative flex-1 flex items-center min-w-0">
            <input
              ref={inputRef}
              type="text"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              onKeyDown={handleInputKeyDown}
              placeholder={t('searchPlaceholder')}
              autoComplete="off"
              className="w-full h-11 px-2 text-base text-zinc-950 placeholder:text-zinc-400 bg-transparent focus:outline-none"
            />
            {inlineCompletion && inlineCompletion.toLowerCase() !== query.toLowerCase() && (
              <button
                type="button"
                onClick={() => setQuery(inlineCompletion)}
                className="hidden sm:inline-flex items-center gap-1.5 px-2.5 py-1 rounded-md bg-zinc-100 hover:bg-zinc-200 text-xs font-medium text-zinc-700 shrink-0 cursor-pointer"
                title={t('searchTabCompleteHint')}
              >
                <span className="truncate max-w-[140px]">{inlineCompletion}</span>
                <span className="text-[10px] font-mono text-zinc-500 border border-zinc-300 rounded px-1">Tab</span>
              </button>
            )}
          </div>

          {query && (
            <button
              type="button"
              onClick={() => {
                setQuery('');
                inputRef.current?.focus();
              }}
              aria-label="Clear search"
              className="w-9 h-9 rounded-lg flex items-center justify-center text-zinc-500 hover:text-zinc-950 hover:bg-zinc-100 cursor-pointer shrink-0"
            >
              <X className="w-4 h-4" />
            </button>
          )}

          <button
            type="submit"
            className="h-10 px-4 sm:px-5 rounded-xl font-display font-bold text-xs sm:text-sm text-zinc-950 shrink-0 cursor-pointer transition-opacity hover:opacity-90"
            style={{ backgroundColor: 'var(--brand-accent)' }}
          >
            {t('searchBtn')}
          </button>

          <button
            type="button"
            onClick={onClose}
            aria-label="Close search"
            className="w-10 h-10 rounded-xl border border-zinc-200 flex items-center justify-center text-zinc-500 hover:text-zinc-950 hover:bg-zinc-50 cursor-pointer shrink-0"
          >
            <X className="w-4 h-4" />
          </button>
        </form>

        {/* Main Results Body */}
        <div className="grid lg:grid-cols-12 divide-y lg:divide-y-0 lg:divide-x rtl:lg:divide-x-reverse divide-zinc-200 max-h-[72vh] overflow-y-auto">
          {/* Left Column: Letter / Keyword Suggestions + Recent & Collections */}
          <div className="lg:col-span-5 p-4 sm:p-5 bg-zinc-50/70 space-y-5">
            {/* Keyword & Letter Suggestions */}
            <div className="space-y-2.5">
              <div className="flex items-center justify-between">
                <p className="text-xs font-bold text-zinc-500 tracking-wide flex items-center gap-1.5">
                  <TrendingUp className="w-3.5 h-3.5 text-zinc-700" />
                  <span>{hasQuery ? t('searchSuggestionsTitle') : t('searchTrendingTitle')}</span>
                </p>
              </div>

              {keywordSuggestions.length > 0 ? (
                <div className="space-y-1">
                  {keywordSuggestions.map((item, idx) => {
                    const isFocused = activeIndex === idx;
                    return (
                      <div
                        key={item.term}
                        className={`flex items-center justify-between gap-2 rounded-xl px-2.5 py-2 transition-colors ${
                          isFocused ? 'bg-zinc-950 text-white' : 'hover:bg-white text-zinc-900'
                        }`}
                      >
                        <button
                          type="button"
                          onClick={() => commitSearch(item.term)}
                          className="flex-1 flex items-center gap-2.5 text-start min-w-0 cursor-pointer"
                        >
                          <Search
                            className={`w-3.5 h-3.5 shrink-0 ${
                              isFocused ? 'text-[#A8F000]' : 'text-zinc-400'
                            }`}
                          />
                          <div className="min-w-0 flex-1">
                            <p className="text-sm font-medium truncate">
                              {isFocused ? item.term : <HighlightText text={item.term} query={query} />}
                            </p>
                            {item.subtitle && (
                              <p
                                className={`text-[11px] truncate ${
                                  isFocused ? 'text-zinc-300' : 'text-zinc-500'
                                }`}
                              >
                                {item.subtitle}
                              </p>
                            )}
                          </div>
                        </button>

                        <div className="flex items-center gap-1.5 shrink-0">
                          <span
                            className={`text-[11px] tabular-nums font-semibold ${
                              isFocused ? 'text-zinc-300' : 'text-zinc-400'
                            }`}
                          >
                            {item.productCount}
                          </span>
                          <button
                            type="button"
                            onClick={() => {
                              setQuery(item.term);
                              inputRef.current?.focus();
                            }}
                            aria-label={`Fill ${item.term}`}
                            className={`w-7 h-7 rounded-lg flex items-center justify-center cursor-pointer ${
                              isFocused
                                ? 'text-white hover:bg-white/10'
                                : 'text-zinc-400 hover:text-zinc-900 hover:bg-zinc-100'
                            }`}
                          >
                            <ArrowUpRight className="w-3.5 h-3.5" />
                          </button>
                        </div>
                      </div>
                    );
                  })}
                </div>
              ) : (
                <p className="text-xs text-zinc-500 py-2">{t('searchNoResultsSub')}</p>
              )}
            </div>

            {/* Recent Searches (when empty or helpful) */}
            {!hasQuery && recentSearches.length > 0 && (
              <div className="pt-4 border-t border-zinc-200 space-y-2.5">
                <div className="flex items-center justify-between">
                  <p className="text-xs font-bold text-zinc-500 uppercase tracking-wider flex items-center gap-1.5">
                    <Clock className="w-3.5 h-3.5" />
                    <span>{t('searchRecentTitle')}</span>
                  </p>
                  <button
                    type="button"
                    onClick={clearRecent}
                    className="inline-flex items-center gap-1 text-[11px] font-semibold text-zinc-500 hover:text-red-600 cursor-pointer"
                  >
                    <Trash2 className="w-3 h-3" />
                    <span>{t('searchClearRecent')}</span>
                  </button>
                </div>
                <div className="flex flex-wrap gap-1.5">
                  {recentSearches.map((term) => (
                    <button
                      key={term}
                      type="button"
                      onClick={() => setQuery(term)}
                      className="px-3 py-1.5 rounded-lg bg-white border border-zinc-200 text-xs font-medium text-zinc-800 hover:border-zinc-950 cursor-pointer transition-colors"
                    >
                      {term}
                    </button>
                  ))}
                </div>
              </div>
            )}

            {/* Quick Collections */}
            {categories.length > 0 && (
              <div className="pt-4 border-t border-zinc-200 space-y-2.5">
                <p className="text-xs font-bold text-zinc-500 uppercase tracking-wider flex items-center gap-1.5">
                  <FolderOpen className="w-3.5 h-3.5" />
                  <span>{t('searchQuickCollections')}</span>
                </p>
                <div className="flex flex-wrap gap-1.5">
                  {categories.map((cat) => {
                    const localizedCat = getLocalizedCategoryText(cat.slug, cat.name, cat.description, lang);
                    return (
                      <button
                        key={cat.id}
                        type="button"
                        onClick={() => {
                          onClose();
                          navigate(`/shop?category=${encodeURIComponent(cat.slug)}`);
                        }}
                        className="px-3 py-1.5 rounded-lg bg-white border border-zinc-200 text-xs font-semibold text-zinc-800 hover:bg-zinc-950 hover:text-white hover:border-zinc-950 cursor-pointer transition-colors"
                      >
                        {localizedCat.name}
                      </button>
                    );
                  })}
                </div>
              </div>
            )}
          </div>

          {/* Right Column: Live Product Suggestions */}
          <div className="lg:col-span-7 p-4 sm:p-5 space-y-3 bg-white">
            <div className="flex items-center justify-between">
              <p className="text-xs font-bold text-zinc-500 uppercase tracking-wider">
                {t('searchProductsTitle')}
              </p>
              {hasQuery && productSuggestions.length > 0 && (
                <span className="text-xs font-semibold text-zinc-500 tabular-nums">
                  {productSuggestions.length} {t('searchMatchesCount')}
                </span>
              )}
            </div>

            {productSuggestions.length > 0 ? (
              <div className="space-y-2">
                {productSuggestions.map((product, pIdx) => {
                  const localized = getLocalizedProductText(product, lang);
                  const localizedCat = product.category_name
                    ? getLocalizedCategoryText(product.category_slug || '', product.category_name, '', lang).name
                    : t('collectibleFallback');
                  const hasDiscount = product.sale_price !== null && product.sale_price < product.regular_price;
                  const finalPrice = hasDiscount ? product.sale_price! : product.regular_price;
                  const navIdx = keywordSuggestions.length + pIdx;
                  const isFocused = activeIndex === navIdx;

                  return (
                    <div
                      key={product.id}
                      onClick={() => openProduct(product)}
                      className={`group p-2.5 rounded-xl border transition-all flex items-center gap-3.5 cursor-pointer ${
                        isFocused
                          ? 'border-zinc-950 bg-zinc-50 shadow-sm'
                          : 'border-zinc-200/80 hover:border-zinc-950 hover:bg-zinc-50/70'
                      }`}
                    >
                      <div className="w-16 h-16 rounded-lg bg-[#edf0f4] p-1 border border-zinc-200 overflow-hidden shrink-0">
                        <ResilientImage
                          src={product.main_image}
                          alt={localized.name}
                          className="w-full h-full object-contain group-hover:scale-105 transition-transform duration-200"
                        />
                      </div>

                      <div className="flex-1 min-w-0 space-y-1">
                        <p className="text-xs text-zinc-500 truncate">
                          {localizedCat} / <span className="font-mono">{product.sku}</span>
                        </p>
                        <h3 className="font-display text-sm font-bold text-zinc-950 truncate">
                          <HighlightText text={localized.name} query={query} />
                        </h3>
                        <div className="flex items-baseline gap-2 tabular-nums">
                          <span className="text-sm font-extrabold text-zinc-950">
                            {finalPrice.toLocaleString()} {t('currency')}
                          </span>
                          {hasDiscount && (
                            <span className="text-xs text-zinc-400 line-through">
                              {product.regular_price.toLocaleString()}
                            </span>
                          )}
                        </div>
                      </div>

                      <button
                        type="button"
                        disabled={product.stock_quantity <= 0}
                        onClick={(e) => {
                          e.stopPropagation();
                          addToCart(localized, 1);
                        }}
                        className="h-9 px-3 rounded-lg bg-zinc-950 text-white text-xs font-semibold hover:bg-zinc-800 disabled:opacity-40 inline-flex items-center gap-1.5 shrink-0 cursor-pointer"
                      >
                        <ShoppingBag className="w-3.5 h-3.5" />
                        <span className="hidden sm:inline">{t('searchQuickAdd')}</span>
                      </button>
                    </div>
                  );
                })}
              </div>
            ) : (
              <div className="py-10 px-4 text-center rounded-xl border border-dashed border-zinc-200 bg-zinc-50 space-y-2">
                <p className="font-display text-base font-bold text-zinc-950">{t('searchNoResultsTitle')}</p>
                <p className="text-xs text-zinc-500 max-w-sm mx-auto">{t('searchNoResultsSub')}</p>
              </div>
            )}
          </div>
        </div>

        {/* Footer Action Strip */}
        <div className="px-4 py-3 bg-zinc-50 border-t border-zinc-200 flex flex-wrap items-center justify-between gap-3 text-xs">
          <span className="text-zinc-500 inline-flex items-center gap-1.5">
            <CornerDownLeft className="w-3.5 h-3.5" />
            <span>{t('searchShortcutHint')}</span>
          </span>

          <button
            type="button"
            onClick={() => commitSearch(query)}
            className="font-display font-bold text-zinc-950 hover:underline inline-flex items-center gap-1 cursor-pointer"
          >
            <span>{t('searchViewAllResults')}</span>
            <ArrowUpRight className="w-3.5 h-3.5" />
          </button>
        </div>
      </div>
    </div>,
    document.body
  );
}
