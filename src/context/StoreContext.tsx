import React, { createContext, useCallback, useContext, useEffect, useState } from 'react';
import { TRANSLATIONS, type Lang, type TranslationKey } from '../i18n';
import { apiFetch } from '../lib/localApi';
import type {
  AdminRole,
  CartItem,
  Category,
  CmsPage,
  HomepageSection,
  Product,
  StoreSettings,
} from '../types';
import { CustomOrderNoticeModal, type CustomOrderNoticeState } from '../components/CustomOrderNoticeModal';

export interface AdminUserSession {
  id: number;
  email: string;
  name: string;
  role: AdminRole;
}

export interface ToastMessage {
  id: string;
  type: 'success' | 'error' | 'info';
  text: string;
}

interface StoreContextValue {
  lang: Lang;
  setLang: (lang: Lang) => void;
  toggleLang: () => void;
  t: (key: TranslationKey) => string;

  settings: StoreSettings | null;
  categories: Category[];
  homepageSections: HomepageSection[];
  products: Product[];
  cmsPages: Array<Pick<CmsPage, 'slug' | 'title' | 'subtitle'>>;
  loading: boolean;
  error: string | null;
  refreshStore: () => Promise<void>;

  // SPA Router
  route: string;
  navigate: (to: string) => void;

  // Cart
  cart: CartItem[];
  cartCount: number;
  cartSubtotal: number;
  cartDrawerOpen: boolean;
  setCartDrawerOpen: (open: boolean) => void;
  addToCart: (product: Product, quantity?: number, variantLabel?: string, variantDelta?: number) => void;
  updateCartQuantity: (productId: number, variantLabel: string | undefined, quantity: number) => void;
  removeFromCart: (productId: number, variantLabel?: string) => void;
  clearCart: () => void;

  // Wishlist
  wishlist: number[];
  toggleWishlist: (productId: number) => void;
  isWishlisted: (productId: number) => boolean;

  // Toasts
  showToast: (text: string, type?: ToastMessage['type']) => void;

  // Custom Order & 50% Deposit Pre-Contact Modal
  openWhatsappNotice: (options: CustomOrderNoticeState) => void;

  // Admin Auth (kept strictly in React memory)
  adminToken: string | null;
  adminUser: AdminUserSession | null;
  setAdminSession: (token: string, user: AdminUserSession) => void;
  logoutAdmin: () => void;
}

const StoreContext = createContext<StoreContextValue | null>(null);

const CART_STORAGE_KEY = '13playx_cart_v1';
const WISHLIST_STORAGE_KEY = '13playx_wishlist_v1';
const LANG_STORAGE_KEY = '13playx_lang_v2';

function readStoredLang(): Lang {
  try {
    const raw = localStorage.getItem(LANG_STORAGE_KEY);
    return raw === 'ar' ? 'ar' : 'en';
  } catch {
    return 'en';
  }
}

function readStoredCart(): CartItem[] {
  try {
    const raw = localStorage.getItem(CART_STORAGE_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

function readStoredWishlist(): number[] {
  try {
    const raw = localStorage.getItem(WISHLIST_STORAGE_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed.map(Number).filter(Boolean) : [];
  } catch {
    return [];
  }
}

export function StoreProvider({ children }: { children: React.ReactNode }) {
  const [lang, setLangState] = useState<Lang>(readStoredLang);
  const [settings, setSettings] = useState<StoreSettings | null>(null);
  const [categories, setCategories] = useState<Category[]>([]);
  const [homepageSections, setHomepageSections] = useState<HomepageSection[]>([]);
  const [products, setProducts] = useState<Product[]>([]);
  const [cmsPages, setCmsPages] = useState<Array<Pick<CmsPage, 'slug' | 'title' | 'subtitle'>>>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const [route, setRoute] = useState<string>(() => window.location.pathname + window.location.search);
  const [cart, setCart] = useState<CartItem[]>(readStoredCart);
  const [cartDrawerOpen, setCartDrawerOpen] = useState(false);
  const [wishlist, setWishlist] = useState<number[]>(readStoredWishlist);
  const [toasts, setToasts] = useState<ToastMessage[]>([]);
  const [whatsappNotice, setWhatsappNotice] = useState<CustomOrderNoticeState | null>(null);

  // Admin session strictly in React memory
  const [adminToken, setAdminToken] = useState<string | null>(null);
  const [adminUser, setAdminUser] = useState<AdminUserSession | null>(null);

  const setLang = useCallback((nextLang: Lang) => {
    setLangState(nextLang);
    try {
      localStorage.setItem(LANG_STORAGE_KEY, nextLang);
    } catch {
      // ignore storage errors
    }
  }, []);

  const toggleLang = useCallback(() => {
    setLang(lang === 'ar' ? 'en' : 'ar');
  }, [lang, setLang]);

  const t = useCallback(
    (key: TranslationKey): string => {
      return TRANSLATIONS[lang][key];
    },
    [lang]
  );

  useEffect(() => {
    document.documentElement.lang = lang;
    document.documentElement.dir = lang === 'ar' ? 'rtl' : 'ltr';
    const defaultArTitles = ['13PlayX | متجر المجسمات وتصميمات الألعاب', '13PlayX | متجر تصميمات الألعاب والمجسمات'];
    const customTitle = settings?.seo?.metaTitle?.trim();
    if (customTitle && (lang === 'ar' || !defaultArTitles.includes(customTitle))) {
      document.title = customTitle;
    } else if (lang === 'en') {
      document.title = '13PlayX | Gaming Collectibles & Designer Figures';
    } else {
      document.title = '13PlayX | متجر المجسمات وتصميمات الألعاب';
    }
    const metaDesc = document.querySelector('meta[name="description"]');
    if (metaDesc && settings?.seo?.metaDescription) {
      metaDesc.setAttribute('content', settings.seo.metaDescription);
    }
  }, [lang, settings]);

  const showToast = useCallback((text: string, type: ToastMessage['type'] = 'success') => {
    const id = `${Date.now()}-${Math.random().toString(36).slice(2, 6)}`;
    setToasts((prev) => [...prev, { id, type, text }]);
    setTimeout(() => {
      setToasts((prev) => prev.filter((item) => item.id !== id));
    }, 3400);
  }, []);

  const refreshStore = useCallback(async () => {
    try {
      setError(null);
      const res = await apiFetch('/api/store/bootstrap');
      if (!res.ok) throw new Error('Failed to load storefront data.');
      const data = await res.json();
      setSettings(data.settings);
      setCategories(data.categories || []);
      setHomepageSections(data.homepageSections || []);
      setProducts(data.products || []);
      setCmsPages(data.cmsPages || []);

      if (data.settings?.appearance?.accentColor) {
        document.documentElement.style.setProperty('--brand-accent', data.settings.appearance.accentColor);
      }
      const defaultArTitles = ['13PlayX | متجر المجسمات وتصميمات الألعاب', '13PlayX | متجر تصميمات الألعاب والمجسمات'];
      const customTitle = data.settings?.seo?.metaTitle?.trim();
      if (customTitle && (document.documentElement.lang === 'ar' || !defaultArTitles.includes(customTitle))) {
        document.title = customTitle;
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to connect to store server.');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    refreshStore();
  }, [refreshStore]);

  useEffect(() => {
    const onPopState = () => {
      setRoute(window.location.pathname + window.location.search);
    };
    window.addEventListener('popstate', onPopState);
    return () => window.removeEventListener('popstate', onPopState);
  }, []);

  const navigate = useCallback((to: string) => {
    if (to === window.location.pathname + window.location.search) {
      window.scrollTo({ top: 0, behavior: 'smooth' });
      return;
    }
    window.history.pushState({}, '', to);
    setRoute(to);
    window.scrollTo({ top: 0, behavior: 'instant' as ScrollBehavior });
  }, []);

  useEffect(() => {
    try {
      localStorage.setItem(CART_STORAGE_KEY, JSON.stringify(cart));
    } catch {
      // ignore storage quota errors
    }
  }, [cart]);

  useEffect(() => {
    try {
      localStorage.setItem(WISHLIST_STORAGE_KEY, JSON.stringify(wishlist));
    } catch {
      // ignore storage quota errors
    }
  }, [wishlist]);

  const addToCart = useCallback(
    (product: Product, quantity = 1, variantLabel?: string, variantDelta = 0) => {
      if (product.stock_quantity <= 0) {
        showToast(t('outOfStockError'), 'error');
        return;
      }
      const baseUnitPrice = (product.sale_price ?? product.regular_price) + variantDelta;
      setCart((prev) => {
        const idx = prev.findIndex(
          (i) => i.productId === product.id && (i.variantLabel || '') === (variantLabel || '')
        );
        if (idx >= 0) {
          const updated = [...prev];
          const nextQty = Math.min(product.stock_quantity, updated[idx].quantity + quantity);
          updated[idx] = { ...updated[idx], quantity: nextQty, unitPrice: baseUnitPrice, maxStock: product.stock_quantity };
          return updated;
        }
        return [
          ...prev,
          {
            productId: product.id,
            slug: product.slug,
            name: product.name,
            sku: product.sku,
            image: product.main_image,
            unitPrice: baseUnitPrice,
            regularPrice: product.regular_price + variantDelta,
            variantLabel,
            quantity: Math.min(product.stock_quantity, quantity),
            maxStock: product.stock_quantity,
          },
        ];
      });
      setCartDrawerOpen(true);
      showToast(`${t('addedToCartPrefix')} ${product.name} ${t('addedToCartSuffix')}`);
    },
    [showToast, t]
  );

  const updateCartQuantity = useCallback((productId: number, variantLabel: string | undefined, quantity: number) => {
    setCart((prev) =>
      prev
        .map((item) => {
          if (item.productId === productId && (item.variantLabel || '') === (variantLabel || '')) {
            if (quantity <= 0) return null;
            return { ...item, quantity: Math.min(item.maxStock, quantity) };
          }
          return item;
        })
        .filter(Boolean) as CartItem[]
    );
  }, []);

  const removeFromCart = useCallback((productId: number, variantLabel?: string) => {
    setCart((prev) =>
      prev.filter((item) => !(item.productId === productId && (item.variantLabel || '') === (variantLabel || '')))
    );
  }, []);

  const clearCart = useCallback(() => {
    setCart([]);
  }, []);

  const toggleWishlist = useCallback(
    (productId: number) => {
      setWishlist((prev) => {
        const exists = prev.includes(productId);
        if (exists) {
          showToast(t('removedFromWishlist'), 'info');
          return prev.filter((id) => id !== productId);
        }
        showToast(t('savedToWishlist'));
        return [...prev, productId];
      });
    },
    [showToast, t]
  );

  const isWishlisted = useCallback((productId: number) => wishlist.includes(productId), [wishlist]);

  const setAdminSession = useCallback((token: string, user: AdminUserSession) => {
    setAdminToken(token);
    setAdminUser(user);
  }, []);

  const logoutAdmin = useCallback(() => {
    setAdminToken(null);
    setAdminUser(null);
  }, []);

  const openWhatsappNotice = useCallback((options: CustomOrderNoticeState) => {
    setWhatsappNotice(options);
  }, []);

  const cartCount = cart.reduce((sum, i) => sum + i.quantity, 0);
  const cartSubtotal = cart.reduce((sum, i) => sum + i.unitPrice * i.quantity, 0);

  return (
    <StoreContext.Provider
      value={{
        lang,
        setLang,
        toggleLang,
        t,
        settings,
        categories,
        homepageSections,
        products,
        cmsPages,
        loading,
        error,
        refreshStore,
        route,
        navigate,
        cart,
        cartCount,
        cartSubtotal,
        cartDrawerOpen,
        setCartDrawerOpen,
        addToCart,
        updateCartQuantity,
        removeFromCart,
        clearCart,
        wishlist,
        toggleWishlist,
        isWishlisted,
        showToast,
        openWhatsappNotice,
        adminToken,
        adminUser,
        setAdminSession,
        logoutAdmin,
      }}
    >
      {children}
      <CustomOrderNoticeModal notice={whatsappNotice} lang={lang} onClose={() => setWhatsappNotice(null)} />
      {/* Non-intrusive Toast Stack */}
      <div className="fixed bottom-4 end-4 z-[90] flex flex-col gap-2 pointer-events-none max-w-sm w-full px-4 sm:px-0">
        {toasts.map((toast) => (
          <div
            key={toast.id}
            role="status"
            className={`pointer-events-auto px-4 py-3 rounded-lg border text-sm font-medium shadow-lg transition-all duration-200 ${
              toast.type === 'error'
                ? 'bg-red-950 text-red-50 border-red-800'
                : toast.type === 'info'
                ? 'bg-zinc-900 text-zinc-100 border-zinc-700'
                : 'bg-zinc-950 text-white border-zinc-800'
            }`}
          >
            <div className="flex items-center justify-between gap-3">
              <span>{toast.text}</span>
              <span
                className="w-2 h-2 rounded-full shrink-0"
                style={{
                  backgroundColor:
                    toast.type === 'error' ? '#EF4444' : toast.type === 'info' ? '#A1A1AA' : 'var(--brand-accent)',
                }}
              />
            </div>
          </div>
        ))}
      </div>
    </StoreContext.Provider>
  );
}

export function useStore() {
  const ctx = useContext(StoreContext);
  if (!ctx) throw new Error('useStore must be used inside StoreProvider');
  return ctx;
}
