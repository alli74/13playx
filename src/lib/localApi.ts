import type {
  ActivityLog,
  AdminRole,
  AdminUser,
  Category,
  CmsPage,
  Coupon,
  Customer,
  HomepageSection,
  InventoryLog,
  NotificationItem,
  Order,
  OrderItem,
  OrderStatus,
  OrderTrackingEvent,
  PaymentStatus,
  Product,
  ProductImage,
  ProductVariant,
  StoreSettings,
} from '../types';
import {
  CATALOG_SEED_VERSION,
  createInitialCategories,
  createInitialCmsPages,
  createInitialCoupons,
  createInitialHomepageSections,
  createInitialProducts,
  DEFAULT_STORE_SETTINGS,
} from './localStoreSeed';

const DB_STORAGE_KEY = '13playx_local_db_v1';
const PDF_IDB_NAME = '13playx_local_pdfs_v1';
const PDF_IDB_STORE = 'pdfs';

interface StoredUser extends AdminUser {
  password_hash: string;
}

interface StoredSession {
  token: string;
  userId: number;
  email: string;
  name: string;
  role: AdminRole;
  exp: number;
}

interface StoredOrder extends Order {
  idempotency_key?: string | null;
}

interface LocalDatabase {
  seedVersion?: number;
  nextIds: {
    user: number;
    category: number;
    product: number;
    productImage: number;
    productVariant: number;
    customer: number;
    order: number;
    orderItem: number;
    trackingEvent: number;
    coupon: number;
    inventoryLog: number;
    newsletter: number;
    notification: number;
    activityLog: number;
  };
  users: StoredUser[];
  sessions: Record<string, StoredSession>;
  settings: StoreSettings;
  categories: Category[];
  products: Product[];
  homepageSections: HomepageSection[];
  cmsPages: CmsPage[];
  coupons: Coupon[];
  customers: Customer[];
  orders: StoredOrder[];
  inventoryLogs: InventoryLog[];
  newsletter: Array<{ id: number; email: string; created_at: string }>;
  notifications: NotificationItem[];
  activityLogs: ActivityLog[];
}

const memoryPdfBlobs = new Map<string, Blob>();
let memoryDbFallback: LocalDatabase | null = null;

function nowIso(): string {
  return new Date().toISOString().replace('T', ' ').slice(0, 19);
}

function slugify(input: string): string {
  return (
    input
      .toLowerCase()
      .trim()
      .replace(/[^a-z0-9\u0600-\u06FF]+/g, '-')
      .replace(/^-+|-+$/g, '') || `item-${Date.now()}`
  );
}

// Synchronous deterministic hash (FNV-1a 256-bit style multi-round mixing) for local browser auth without Node crypto
function hashPassword(password: string, existingSalt?: string): string {
  const salt =
    existingSalt ||
    Array.from({ length: 16 }, () => Math.floor(Math.random() * 256).toString(16).padStart(2, '0')).join('');
  const input = `${salt}:${password}:13playx-local`;
  const h = [0x811c9dc5, 0x9e3779b9, 0x85ebca6b, 0xc2b2ae35, 0x27d4eb2f, 0x165667b1, 0xd3a2646c, 0xfd7046c5];
  for (let round = 0; round < 64; round++) {
    for (let i = 0; i < input.length; i++) {
      const ch = input.charCodeAt(i);
      const idx = (i + round) % h.length;
      h[idx] = Math.imul(h[idx] ^ (ch + round), 0x01000193) >>> 0;
      h[(idx + 1) % h.length] = (h[(idx + 1) % h.length] + ((h[idx] << 5) | (h[idx] >>> 27))) >>> 0;
    }
  }
  const digest = h.map((n) => n.toString(16).padStart(8, '0')).join('');
  return `${salt}:${digest}`;
}

function verifyPassword(password: string, storedHash: string): boolean {
  const parts = storedHash.split(':');
  if (parts.length !== 2) return false;
  return hashPassword(password, parts[0]) === storedHash;
}

function randomToken(): string {
  if (typeof crypto !== 'undefined' && typeof crypto.randomUUID === 'function') {
    return `${crypto.randomUUID()}.${crypto.randomUUID()}`;
  }
  return `${Date.now().toString(36)}-${Math.random().toString(36).slice(2)}-${Math.random().toString(36).slice(2)}`;
}

type Permission =
  | 'overview:read'
  | 'products:manage'
  | 'categories:manage'
  | 'orders:manage'
  | 'customers:read'
  | 'inventory:manage'
  | 'homepage:manage'
  | 'cms:manage'
  | 'coupons:manage'
  | 'settings:manage'
  | 'users:manage'
  | 'reports:read';

const ROLE_PERMISSIONS: Record<AdminRole, Permission[]> = {
  super_admin: [
    'overview:read',
    'products:manage',
    'categories:manage',
    'orders:manage',
    'customers:read',
    'inventory:manage',
    'homepage:manage',
    'cms:manage',
    'coupons:manage',
    'settings:manage',
    'users:manage',
    'reports:read',
  ],
  admin: [
    'overview:read',
    'products:manage',
    'categories:manage',
    'orders:manage',
    'customers:read',
    'inventory:manage',
    'homepage:manage',
    'cms:manage',
    'coupons:manage',
    'settings:manage',
    'reports:read',
  ],
  order_manager: ['overview:read', 'orders:manage', 'customers:read', 'reports:read'],
  product_manager: ['overview:read', 'products:manage', 'categories:manage', 'inventory:manage', 'homepage:manage'],
};

function createSeedDatabase(): LocalDatabase {
  const now = nowIso();
  return {
    seedVersion: CATALOG_SEED_VERSION,
    nextIds: {
      user: 1,
      category: 6,
      product: 13,
      productImage: 13,
      productVariant: 25,
      customer: 1,
      order: 1,
      orderItem: 1,
      trackingEvent: 1,
      coupon: 2,
      inventoryLog: 1,
      newsletter: 1,
      notification: 1,
      activityLog: 1,
    },
    users: [],
    sessions: {},
    settings: JSON.parse(JSON.stringify(DEFAULT_STORE_SETTINGS)) as StoreSettings,
    categories: createInitialCategories(now),
    products: createInitialProducts(now),
    homepageSections: createInitialHomepageSections(now),
    cmsPages: createInitialCmsPages(now),
    coupons: createInitialCoupons(now),
    customers: [],
    orders: [],
    inventoryLogs: [],
    newsletter: [],
    notifications: [],
    activityLogs: [],
  };
}

const LEGACY_DEMO_PRODUCT_SLUGS = new Set([
  'cyber-beast-mk-iv',
  'mecha-guardian-aegis-7',
  'pixel-monster-voxel-x',
]);

const LEGACY_DEMO_CATEGORY_SLUGS = new Set([
  'mecha-armor',
  'cyber-beasts',
  'designer-vinyl',
  'scale-vehicles',
]);

function migrateLegacyCatalogIfNeeded(db: LocalDatabase): boolean {
  const hasLegacyProducts = db.products.some((p) => LEGACY_DEMO_PRODUCT_SLUGS.has(p.slug));
  const hasLegacyCategories = db.categories.some((c) => LEGACY_DEMO_CATEGORY_SLUGS.has(c.slug));
  if ((db.seedVersion || 1) >= CATALOG_SEED_VERSION && !hasLegacyProducts && !hasLegacyCategories) {
    return false;
  }

  const now = nowIso();
  const freshCategories = createInitialCategories(now);
  const freshProducts = createInitialProducts(now);
  const freshSections = createInitialHomepageSections(now);
  const freshCms = createInitialCmsPages(now);

  // Preserve any custom non-legacy categories & products added by the store owner
  const freshCategorySlugs = new Set(freshCategories.map((c) => c.slug));
  const freshProductSlugs = new Set(freshProducts.map((p) => p.slug));
  const customCategories = db.categories.filter(
    (c) => !LEGACY_DEMO_CATEGORY_SLUGS.has(c.slug) && !freshCategorySlugs.has(c.slug)
  );
  const customProducts = db.products.filter(
    (p) => !LEGACY_DEMO_PRODUCT_SLUGS.has(p.slug) && !freshProductSlugs.has(p.slug)
  );

  const seedCatCount = freshCategories.length;
  const seedProdCount = freshProducts.length;
  const seedImgCount = freshProducts.reduce((sum, p) => sum + (p.images?.length || 0), 0);
  const seedVarCount = freshProducts.reduce((sum, p) => sum + (p.variants?.length || 0), 0);

  let nextCatId = Math.max(seedCatCount + 1, db.nextIds?.category || seedCatCount + 1);
  const remappedCustomCats = customCategories.map((c) =>
    c.id <= seedCatCount ? { ...c, id: nextCatId++ } : c
  );
  const catIdMap = new Map<number, number>();
  customCategories.forEach((orig, idx) => {
    catIdMap.set(orig.id, remappedCustomCats[idx].id);
  });

  let nextProdId = Math.max(seedProdCount + 1, db.nextIds?.product || seedProdCount + 1);
  let nextImgId = Math.max(seedImgCount + 1, db.nextIds?.productImage || seedImgCount + 1);
  let nextVarId = Math.max(seedVarCount + 1, db.nextIds?.productVariant || seedVarCount + 1);

  const remappedCustomProds = customProducts.map((p) => {
    const newId = p.id <= seedProdCount ? nextProdId++ : p.id;
    const newCatId = p.category_id && catIdMap.has(p.category_id) ? catIdMap.get(p.category_id)! : p.category_id;
    return {
      ...p,
      id: newId,
      category_id: newCatId && newCatId <= seedCatCount && !catIdMap.has(newCatId) ? 1 : newCatId,
      images: (p.images || []).map((img) => ({
        ...img,
        id: img.id !== undefined && img.id > seedImgCount ? img.id : nextImgId++,
        product_id: newId,
      })),
      variants: (p.variants || []).map((v) => ({
        ...v,
        id: v.id !== undefined && v.id > seedVarCount ? v.id : nextVarId++,
        product_id: newId,
      })),
    };
  });

  db.categories = [...freshCategories, ...remappedCustomCats];
  db.products = [...freshProducts, ...remappedCustomProds];
  db.homepageSections = freshSections;
  db.cmsPages = freshCms;
  db.coupons = (db.coupons || []).map((c) =>
    c.code === 'PLAY10' && c.min_order_amount === 900 ? { ...c, min_order_amount: 300 } : c
  );
  db.settings = {
    ...db.settings,
    general: {
      ...db.settings.general,
      tagline: DEFAULT_STORE_SETTINGS.general.tagline,
      description: DEFAULT_STORE_SETTINGS.general.description,
    },
    appearance: {
      ...db.settings.appearance,
      showDemoNotice: false,
    },
    seo: {
      ...db.settings.seo,
      metaTitle: DEFAULT_STORE_SETTINGS.seo.metaTitle,
      metaDescription: DEFAULT_STORE_SETTINGS.seo.metaDescription,
      ogImage: DEFAULT_STORE_SETTINGS.seo.ogImage,
    },
  };
  db.nextIds = {
    ...db.nextIds,
    category: Math.max(nextCatId, ...db.categories.map((c) => c.id + 1)),
    product: Math.max(nextProdId, ...db.products.map((p) => p.id + 1)),
    productImage: nextImgId,
    productVariant: nextVarId,
  };
  db.seedVersion = CATALOG_SEED_VERSION;
  return true;
}

function loadDb(): LocalDatabase {
  try {
    const raw = localStorage.getItem(DB_STORAGE_KEY);
    if (raw) {
      const parsed = JSON.parse(raw) as LocalDatabase;
      if (parsed && Array.isArray(parsed.products) && Array.isArray(parsed.categories)) {
        if (migrateLegacyCatalogIfNeeded(parsed)) {
          saveDb(parsed);
        } else {
          memoryDbFallback = parsed;
        }
        return parsed;
      }
    }
  } catch {
    if (memoryDbFallback) return memoryDbFallback;
  }
  const seeded = createSeedDatabase();
  saveDb(seeded);
  return seeded;
}

function saveDb(db: LocalDatabase): void {
  memoryDbFallback = db;
  try {
    localStorage.setItem(DB_STORAGE_KEY, JSON.stringify(db));
  } catch {
    // Quota exceeded or private mode — keep working from in-memory mirror
  }
}

async function savePdfBlob(orderNumber: string, blob: Blob): Promise<void> {
  const key = orderNumber.toUpperCase();
  memoryPdfBlobs.set(key, blob);
  if (typeof indexedDB === 'undefined') return;
  try {
    await new Promise<void>((resolve) => {
      const req = indexedDB.open(PDF_IDB_NAME, 1);
      req.onupgradeneeded = () => {
        if (!req.result.objectStoreNames.contains(PDF_IDB_STORE)) {
          req.result.createObjectStore(PDF_IDB_STORE);
        }
      };
      req.onsuccess = () => {
        const idb = req.result;
        const tx = idb.transaction(PDF_IDB_STORE, 'readwrite');
        tx.objectStore(PDF_IDB_STORE).put(blob, key);
        tx.oncomplete = () => {
          idb.close();
          resolve();
        };
        tx.onerror = () => {
          idb.close();
          resolve();
        };
      };
      req.onerror = () => resolve();
    });
  } catch {
    // non-fatal
  }
}

async function loadPdfBlob(orderNumber: string): Promise<Blob | null> {
  const key = orderNumber.toUpperCase();
  const mem = memoryPdfBlobs.get(key);
  if (mem) return mem;
  if (typeof indexedDB === 'undefined') return null;
  try {
    return await new Promise<Blob | null>((resolve) => {
      const req = indexedDB.open(PDF_IDB_NAME, 1);
      req.onupgradeneeded = () => {
        if (!req.result.objectStoreNames.contains(PDF_IDB_STORE)) {
          req.result.createObjectStore(PDF_IDB_STORE);
        }
      };
      req.onsuccess = () => {
        const idb = req.result;
        const tx = idb.transaction(PDF_IDB_STORE, 'readonly');
        const getReq = tx.objectStore(PDF_IDB_STORE).get(key);
        getReq.onsuccess = () => {
          const val = getReq.result instanceof Blob ? getReq.result : null;
          if (val) memoryPdfBlobs.set(key, val);
          idb.close();
          resolve(val);
        };
        getReq.onerror = () => {
          idb.close();
          resolve(null);
        };
      };
      req.onerror = () => resolve(null);
    });
  } catch {
    return null;
  }
}

async function deletePdfBlob(orderNumber: string): Promise<void> {
  const key = orderNumber.toUpperCase();
  memoryPdfBlobs.delete(key);
  if (typeof indexedDB === 'undefined') return;
  try {
    await new Promise<void>((resolve) => {
      const req = indexedDB.open(PDF_IDB_NAME, 1);
      req.onsuccess = () => {
        const idb = req.result;
        if (!idb.objectStoreNames.contains(PDF_IDB_STORE)) {
          idb.close();
          resolve();
          return;
        }
        const tx = idb.transaction(PDF_IDB_STORE, 'readwrite');
        tx.objectStore(PDF_IDB_STORE).delete(key);
        tx.oncomplete = () => {
          idb.close();
          resolve();
        };
        tx.onerror = () => {
          idb.close();
          resolve();
        };
      };
      req.onerror = () => resolve();
    });
  } catch {
    // non-fatal
  }
}

async function fileToCompactDataUrl(file: File): Promise<string> {
  const allowed = ['image/jpeg', 'image/png', 'image/webp'];
  if (!allowed.includes(file.type)) {
    throw new Error('Only JPG, PNG, and WEBP images are allowed');
  }
  if (file.size > 5 * 1024 * 1024) {
    throw new Error('Image exceeds 5MB limit.');
  }

  const rawDataUrl = await new Promise<string>((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(String(reader.result || ''));
    reader.onerror = () => reject(new Error('Failed to read image file.'));
    reader.readAsDataURL(file);
  });

  // Resize oversized camera/screenshot images so localStorage stays lightweight
  if (typeof Image === 'undefined' || typeof document === 'undefined') {
    return rawDataUrl;
  }

  try {
    const img = await new Promise<HTMLImageElement>((resolve, reject) => {
      const el = new Image();
      el.onload = () => resolve(el);
      el.onerror = () => reject(new Error('Image decode failed'));
      el.src = rawDataUrl;
    });
    const maxDim = 1280;
    if (img.width <= maxDim && img.height <= maxDim && rawDataUrl.length <= 450_000) {
      return rawDataUrl;
    }
    const scale = Math.min(1, maxDim / Math.max(img.width, img.height));
    const canvas = document.createElement('canvas');
    canvas.width = Math.max(1, Math.round(img.width * scale));
    canvas.height = Math.max(1, Math.round(img.height * scale));
    const ctx = canvas.getContext('2d');
    if (!ctx) return rawDataUrl;
    ctx.drawImage(img, 0, 0, canvas.width, canvas.height);
    const outType = file.type === 'image/png' ? 'image/png' : 'image/jpeg';
    return canvas.toDataURL(outType, 0.84);
  } catch {
    return rawDataUrl;
  }
}

function hydrateProduct(db: LocalDatabase, p: Product): Product {
  const cat = p.category_id ? db.categories.find((c) => c.id === p.category_id) : undefined;
  return {
    ...p,
    category_name: cat?.name,
    category_slug: cat?.slug,
    images: [...(p.images || [])].sort((a, b) => b.is_primary - a.is_primary || a.sort_order - b.sort_order || a.id - b.id),
    variants: [...(p.variants || [])],
    specifications: [...(p.specifications || [])],
    tags: [...(p.tags || [])],
  };
}

function hydrateOrder(o: StoredOrder): Order {
  const { idempotency_key: _ignored, ...rest } = o;
  return {
    ...rest,
    amount_due_now:
      Number(o.amount_due_now) > 0
        ? Number(o.amount_due_now)
        : o.payment_plan === 'full_100'
        ? Number(o.total_amount)
        : Math.round(Number(o.total_amount) * 0.5),
    items: [...(o.items || [])],
    tracking_events: [...(o.tracking_events || [])].sort(
      (a, b) => b.created_at.localeCompare(a.created_at) || b.id - a.id
    ),
  };
}

function getMergedSettings(db: LocalDatabase): StoreSettings {
  const s = db.settings || DEFAULT_STORE_SETTINGS;
  return {
    general: { ...DEFAULT_STORE_SETTINGS.general, ...(s.general || {}) },
    payment: { ...DEFAULT_STORE_SETTINGS.payment, ...(s.payment || {}) },
    shipping: {
      ...DEFAULT_STORE_SETTINGS.shipping,
      ...(s.shipping || {}),
      governorateRates: {
        ...DEFAULT_STORE_SETTINGS.shipping.governorateRates,
        ...(s.shipping?.governorateRates || {}),
      },
    },
    appearance: { ...DEFAULT_STORE_SETTINGS.appearance, ...(s.appearance || {}) },
    seo: { ...DEFAULT_STORE_SETTINGS.seo, ...(s.seo || {}) },
  };
}

function computeShippingCost(governorate: string, subtotalAfterDiscount: number, settings: StoreSettings): number {
  if (settings.shipping.freeShippingThreshold > 0 && subtotalAfterDiscount >= settings.shipping.freeShippingThreshold) {
    return 0;
  }
  const exact = settings.shipping.governorateRates[governorate];
  if (typeof exact === 'number' && !Number.isNaN(exact)) {
    return Math.max(0, exact);
  }
  return Math.max(0, settings.shipping.defaultCost);
}

function parseCouponBoundaryDate(raw: string, bound: 'start' | 'end'): number | null {
  const trimmed = raw.trim();
  if (!trimmed) return null;
  if (/^\d{4}-\d{2}-\d{2}$/.test(trimmed)) {
    const suffix = bound === 'start' ? 'T00:00:00.000' : 'T23:59:59.999';
    const ms = new Date(`${trimmed}${suffix}`).getTime();
    return Number.isNaN(ms) ? null : ms;
  }
  const ms = new Date(trimmed).getTime();
  return Number.isNaN(ms) ? null : ms;
}

function validateCouponForSubtotal(
  db: LocalDatabase,
  codeRaw: string,
  subtotal: number,
  productIds: number[],
  categoryIds: Array<number | null>
): { valid: boolean; coupon?: Coupon; discountAmount: number; error?: string } {
  const code = codeRaw.trim().toUpperCase();
  if (!code) return { valid: false, discountAmount: 0, error: 'Coupon code is required.' };
  const coupon = db.coupons.find((c) => c.code.toUpperCase() === code);
  if (!coupon) return { valid: false, discountAmount: 0, error: 'Coupon code not found.' };
  if (!coupon.is_active) return { valid: false, discountAmount: 0, error: 'This coupon is currently inactive.' };

  const now = Date.now();
  if (coupon.starts_at) {
    const startMs = parseCouponBoundaryDate(coupon.starts_at, 'start');
    if (startMs !== null && startMs > now) {
      return { valid: false, discountAmount: 0, error: 'This coupon has not started yet.' };
    }
  }
  if (coupon.expires_at) {
    const endMs = parseCouponBoundaryDate(coupon.expires_at, 'end');
    if (endMs !== null && endMs < now) {
      return { valid: false, discountAmount: 0, error: 'This coupon has expired.' };
    }
  }
  if (coupon.max_uses !== null && coupon.used_count >= coupon.max_uses) {
    return { valid: false, discountAmount: 0, error: 'This coupon has reached its usage limit.' };
  }
  if (subtotal < coupon.min_order_amount) {
    return {
      valid: false,
      discountAmount: 0,
      error: `Minimum order amount of ${coupon.min_order_amount.toLocaleString()} EGP required.`,
    };
  }
  if (coupon.product_id && !productIds.includes(coupon.product_id)) {
    return { valid: false, discountAmount: 0, error: 'Coupon is not valid for the selected products.' };
  }
  if (coupon.category_id && !categoryIds.includes(coupon.category_id)) {
    return { valid: false, discountAmount: 0, error: 'Coupon is not valid for this product category.' };
  }

  let discountAmount =
    coupon.discount_type === 'percentage'
      ? Math.round((subtotal * coupon.discount_value) / 100)
      : Math.round(coupon.discount_value);
  discountAmount = Math.max(0, Math.min(subtotal, discountAmount));
  return { valid: true, coupon, discountAmount };
}

function logActivity(
  db: LocalDatabase,
  userId: number | null | undefined,
  userName: string,
  action: string,
  entityType: string,
  entityId: string,
  details: string
): void {
  const validUserId = userId && db.users.some((u) => u.id === userId) ? userId : null;
  db.activityLogs.unshift({
    id: db.nextIds.activityLog++,
    user_id: validUserId,
    user_name: userName || 'System',
    action,
    entity_type: entityType,
    entity_id: entityId,
    details,
    created_at: nowIso(),
  });
  if (db.activityLogs.length > 200) db.activityLogs.length = 200;
}

function createNotification(db: LocalDatabase, type: string, title: string, message: string, link = ''): void {
  db.notifications.unshift({
    id: db.nextIds.notification++,
    type,
    title,
    message,
    link,
    is_read: 0,
    created_at: nowIso(),
  });
  if (db.notifications.length > 100) db.notifications.length = 100;
}

function jsonRes(data: unknown, status = 200): Response {
  return new Response(JSON.stringify(data), {
    status,
    headers: { 'Content-Type': 'application/json' },
  });
}

function requireAdminSession(
  db: LocalDatabase,
  headers: Headers,
  permission?: Permission
): { session: StoredSession } | { errorResponse: Response } {
  const auth = headers.get('Authorization') || headers.get('authorization') || '';
  if (!auth.startsWith('Bearer ')) {
    return { errorResponse: jsonRes({ error: 'Authentication required' }, 401) };
  }
  const token = auth.slice(7).trim();
  const session = db.sessions[token];
  if (!session || Date.now() > session.exp) {
    if (session) {
      delete db.sessions[token];
      saveDb(db);
    }
    return { errorResponse: jsonRes({ error: 'Invalid or expired session' }, 401) };
  }
  if (permission && !ROLE_PERMISSIONS[session.role]?.includes(permission)) {
    return { errorResponse: jsonRes({ error: 'Insufficient permissions for this action' }, 403) };
  }
  return { session };
}

async function readJsonBody(init?: RequestInit): Promise<Record<string, unknown>> {
  if (!init?.body) return {};
  if (typeof init.body === 'string') {
    try {
      return JSON.parse(init.body) as Record<string, unknown>;
    } catch {
      return {};
    }
  }
  return {};
}

function parseCouponInput(db: LocalDatabase, b: Record<string, unknown>, fallback?: Coupon) {
  const code = String(b.code ?? fallback?.code ?? '').trim().toUpperCase();
  if (!code) throw new Error('Coupon code is required.');
  const rawType = String(b.discount_type ?? fallback?.discount_type ?? 'percentage');
  const discountType: 'percentage' | 'fixed' = rawType === 'fixed' ? 'fixed' : 'percentage';
  const discountValue = Number(b.discount_value ?? fallback?.discount_value);
  if (!Number.isFinite(discountValue) || discountValue <= 0) {
    throw new Error('Discount value must be greater than 0.');
  }
  if (discountType === 'percentage' && discountValue > 100) {
    throw new Error('Percentage discount cannot exceed 100%.');
  }
  const minOrderAmount =
    b.min_order_amount !== undefined ? Number(b.min_order_amount) : Number(fallback?.min_order_amount ?? 0);
  if (!Number.isFinite(minOrderAmount) || minOrderAmount < 0) {
    throw new Error('Minimum order amount cannot be negative.');
  }
  let maxUses: number | null = null;
  const maxUsesRaw = b.max_uses !== undefined ? b.max_uses : fallback?.max_uses;
  if (maxUsesRaw !== null && maxUsesRaw !== undefined && maxUsesRaw !== '') {
    const parsedMax = Math.floor(Number(maxUsesRaw));
    if (!Number.isFinite(parsedMax) || parsedMax < 1) {
      throw new Error('Max uses must be at least 1 or left blank for unlimited.');
    }
    maxUses = parsedMax;
  }
  const startsAtRaw = b.starts_at !== undefined ? b.starts_at : fallback?.starts_at;
  const expiresAtRaw = b.expires_at !== undefined ? b.expires_at : fallback?.expires_at;
  const startsAt = startsAtRaw ? String(startsAtRaw).trim().slice(0, 10) : null;
  const expiresAt = expiresAtRaw ? String(expiresAtRaw).trim().slice(0, 10) : null;
  if (startsAt && expiresAt && expiresAt < startsAt) {
    throw new Error('End date cannot be earlier than start date.');
  }
  const catRaw = b.category_id !== undefined ? b.category_id : fallback?.category_id;
  const categoryId = catRaw ? Number(catRaw) : null;
  if (categoryId !== null && !db.categories.some((c) => c.id === categoryId)) {
    throw new Error('Selected category no longer exists.');
  }
  const prodRaw = b.product_id !== undefined ? b.product_id : fallback?.product_id;
  const productId = prodRaw ? Number(prodRaw) : null;
  if (productId !== null && !db.products.some((p) => p.id === productId)) {
    throw new Error('Selected product no longer exists.');
  }
  const activeRaw = b.is_active !== undefined ? b.is_active : fallback?.is_active ?? 1;
  const isActive = activeRaw === false || activeRaw === 0 || activeRaw === '0' ? 0 : 1;

  return {
    code,
    discountType,
    discountValue,
    minOrderAmount,
    maxUses,
    startsAt,
    expiresAt,
    categoryId,
    productId,
    isActive,
  };
}

const ALLOWED_ORDER_STATUSES: OrderStatus[] = [
  'new',
  'pending_payment',
  'payment_pending_verification',
  'paid',
  'processing',
  'ready_for_shipping',
  'shipped',
  'delivered',
  'cancelled',
  'refunded',
];

async function handleApiRequest(urlObj: URL, init?: RequestInit): Promise<Response> {
  const method = (init?.method || 'GET').toUpperCase();
  const pathname = urlObj.pathname;
  const headers = new Headers(init?.headers || {});
  const db = loadDb();

  // ==========================================
  // STOREFRONT PUBLIC API
  // ==========================================

  if (method === 'GET' && pathname === '/api/store/bootstrap') {
    const settings = getMergedSettings(db);
    const categories = db.categories
      .filter((c) => c.is_visible === 1)
      .sort((a, b) => a.sort_order - b.sort_order || a.id - b.id)
      .map((c) => ({
        ...c,
        product_count: db.products.filter((p) => p.category_id === c.id && p.status === 'published').length,
      }));
    const homepageSections = db.homepageSections
      .filter((s) => s.is_visible === 1)
      .sort((a, b) => a.sort_order - b.sort_order || a.id - b.id);
    const products = db.products
      .filter((p) => p.status === 'published')
      .sort((a, b) => b.created_at.localeCompare(a.created_at) || b.id - a.id)
      .map((p) => hydrateProduct(db, p));
    const cmsPages = db.cmsPages
      .map((p) => ({ slug: p.slug, title: p.title, subtitle: p.subtitle }))
      .sort((a, b) => a.slug.localeCompare(b.slug));
    return jsonRes({ settings, categories, homepageSections, products, cmsPages });
  }

  if (method === 'GET' && pathname === '/api/store/products') {
    const q = urlObj.searchParams;
    const category = q.get('category');
    const search = q.get('search')?.trim().toLowerCase() || '';
    const minPrice = q.get('minPrice');
    const maxPrice = q.get('maxPrice');
    const inStock = q.get('inStock');
    const isNew = q.get('isNew');
    const isBestSeller = q.get('isBestSeller');
    const onSale = q.get('onSale');
    const sort = q.get('sort') || 'newest';

    let list = db.products
      .filter((p) => p.status === 'published')
      .map((p) => hydrateProduct(db, p));

    if (category && category !== 'all') {
      list = list.filter((p) => p.category_slug === category);
    }
    if (search) {
      list = list.filter((p) => {
        const hay = [
          p.name,
          p.slug,
          p.sku,
          p.short_description,
          p.category_name || '',
          p.category_slug || '',
          ...(p.tags || []),
        ]
          .join(' ')
          .toLowerCase();
        return hay.includes(search);
      });
    }
    if (minPrice !== null && minPrice !== '' && !Number.isNaN(Number(minPrice))) {
      const min = Number(minPrice);
      list = list.filter((p) => (p.sale_price ?? p.regular_price) >= min);
    }
    if (maxPrice !== null && maxPrice !== '' && !Number.isNaN(Number(maxPrice))) {
      const max = Number(maxPrice);
      list = list.filter((p) => (p.sale_price ?? p.regular_price) <= max);
    }
    if (inStock === 'true') list = list.filter((p) => p.stock_quantity > 0);
    if (isNew === 'true') list = list.filter((p) => p.is_new_arrival === 1);
    if (isBestSeller === 'true') list = list.filter((p) => p.is_best_seller === 1);
    if (onSale === 'true') list = list.filter((p) => p.sale_price !== null && p.sale_price < p.regular_price);

    list.sort((a, b) => {
      const priceA = a.sale_price ?? a.regular_price;
      const priceB = b.sale_price ?? b.regular_price;
      switch (sort) {
        case 'oldest':
          return a.created_at.localeCompare(b.created_at) || a.id - b.id;
        case 'price_asc':
          return priceA - priceB;
        case 'price_desc':
          return priceB - priceA;
        case 'best_selling':
          return b.sales_count - a.sales_count || b.id - a.id;
        case 'popular':
          return b.views_count - a.views_count || b.sales_count - a.sales_count;
        default:
          return b.created_at.localeCompare(a.created_at) || b.id - a.id;
      }
    });

    return jsonRes(list);
  }

  if (method === 'GET' && pathname.startsWith('/api/store/products/')) {
    const slug = decodeURIComponent(pathname.slice('/api/store/products/'.length));
    const found = db.products.find((p) => p.slug === slug && p.status === 'published');
    if (!found) return jsonRes({ error: 'Product not found' }, 404);
    found.views_count = (found.views_count || 0) + 1;
    saveDb(db);
    const product = hydrateProduct(db, found);
    const related = db.products
      .filter(
        (p) =>
          p.status === 'published' &&
          p.id !== product.id &&
          (p.category_id === product.category_id || p.is_best_seller === 1)
      )
      .sort((a, b) => {
        const sameA = a.category_id === product.category_id ? 0 : 1;
        const sameB = b.category_id === product.category_id ? 0 : 1;
        return sameA - sameB || b.sales_count - a.sales_count;
      })
      .slice(0, 4)
      .map((p) => hydrateProduct(db, p));
    return jsonRes({ product, related });
  }

  if (method === 'GET' && pathname.startsWith('/api/store/pages/')) {
    const slug = decodeURIComponent(pathname.slice('/api/store/pages/'.length));
    const page = db.cmsPages.find((p) => p.slug === slug);
    if (!page) return jsonRes({ error: 'Page not found' }, 404);
    return jsonRes(page);
  }

  if (method === 'POST' && pathname === '/api/store/newsletter') {
    const b = await readJsonBody(init);
    const email = String(b.email || '').trim().toLowerCase();
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      return jsonRes({ error: 'Please enter a valid email address.' }, 400);
    }
    if (!db.newsletter.some((n) => n.email === email)) {
      db.newsletter.unshift({ id: db.nextIds.newsletter++, email, created_at: nowIso() });
      saveDb(db);
    }
    return jsonRes({ success: true, message: 'Subscribed to 13PlayX drop notifications.' });
  }

  if (method === 'POST' && pathname === '/api/store/coupons/validate') {
    const b = await readJsonBody(init);
    const code = String(b.code || '');
    const items = Array.isArray(b.items) ? (b.items as Array<Record<string, unknown>>) : [];
    if (items.length === 0) return jsonRes({ error: 'Cart is empty.' }, 400);

    let subtotal = 0;
    const productIds: number[] = [];
    const categoryIds: Array<number | null> = [];
    for (const item of items) {
      const prod = db.products.find((p) => p.id === Number(item.productId) && p.status === 'published');
      if (!prod) continue;
      const qty = Math.max(1, Math.floor(Number(item.quantity) || 1));
      let unitPrice = prod.sale_price ?? prod.regular_price;
      const variantLabel = item.variantLabel ? String(item.variantLabel).trim() : '';
      if (variantLabel) {
        const variant = prod.variants.find((v) => v.option_value === variantLabel);
        if (variant) unitPrice += Number(variant.price_delta);
      }
      subtotal += unitPrice * qty;
      productIds.push(prod.id);
      categoryIds.push(prod.category_id);
    }

    const result = validateCouponForSubtotal(db, code, subtotal, productIds, categoryIds);
    if (!result.valid) return jsonRes({ error: result.error }, 400);
    return jsonRes({
      valid: true,
      code: result.coupon?.code,
      discountType: result.coupon?.discount_type,
      discountValue: result.coupon?.discount_value,
      discountAmount: result.discountAmount,
    });
  }

  if (method === 'POST' && pathname === '/api/store/upload-proof') {
    if (!(init?.body instanceof FormData)) {
      return jsonRes({ error: 'No valid image uploaded (JPG, PNG, WEBP up to 5MB).' }, 400);
    }
    const file = init.body.get('file');
    if (!(file instanceof File)) {
      return jsonRes({ error: 'No valid image uploaded (JPG, PNG, WEBP up to 5MB).' }, 400);
    }
    try {
      const url = await fileToCompactDataUrl(file);
      return jsonRes({ url });
    } catch (err) {
      return jsonRes({ error: err instanceof Error ? err.message : 'Upload failed.' }, 400);
    }
  }

  if (method === 'POST' && pathname === '/api/store/orders') {
    try {
      const body = await readJsonBody(init);
      const customerName = String(body.customerName || '').trim();
      const phone = String(body.phone || '').trim();
      const whatsapp = String(body.whatsapp || phone).trim();
      const governorate = String(body.governorate || '').trim();
      const city = String(body.city || '').trim();
      const address = String(body.address || '').trim();
      const notes = String(body.notes || '').trim();
      const paymentMethod =
        body.paymentMethod === 'instapay' ? 'instapay' : body.paymentMethod === 'whatsapp' ? 'whatsapp' : null;
      const paymentPlan = body.paymentPlan === 'full_100' ? 'full_100' : 'deposit_50';
      const transactionRef = body.transactionRef ? String(body.transactionRef).trim() : null;
      const paymentProofUrl = body.paymentProofUrl ? String(body.paymentProofUrl).trim() : null;
      const couponCode = body.couponCode ? String(body.couponCode).trim().toUpperCase() : null;
      const idempotencyKey = body.idempotencyKey ? String(body.idempotencyKey).trim() : null;
      const itemsInput = Array.isArray(body.items) ? (body.items as Array<Record<string, unknown>>) : [];

      if (!customerName || !phone || !governorate || !city || !address || !paymentMethod) {
        return jsonRes({ error: 'Please complete all required customer and payment fields.' }, 400);
      }
      if (itemsInput.length === 0) {
        return jsonRes({ error: 'Your cart is empty.' }, 400);
      }
      if (paymentMethod === 'instapay' && !transactionRef && !paymentProofUrl) {
        return jsonRes(
          { error: 'Please enter the InstaPay transaction reference or upload transfer proof.' },
          400
        );
      }
      if (
        paymentProofUrl &&
        !paymentProofUrl.startsWith('/uploads/proofs/') &&
        !paymentProofUrl.startsWith('data:image/')
      ) {
        return jsonRes({ error: 'Invalid payment proof URL.' }, 400);
      }

      if (idempotencyKey) {
        const existing = db.orders.find((o) => o.idempotency_key === idempotencyKey);
        if (existing) {
          return jsonRes({ order: hydrateOrder(existing), duplicate: true });
        }
      }

      const settings = getMergedSettings(db);
      if (paymentMethod === 'instapay' && !settings.payment.instapayEnabled) {
        return jsonRes({ error: 'InstaPay payment is currently disabled.' }, 400);
      }
      if (paymentMethod === 'whatsapp' && !settings.payment.whatsappEnabled) {
        return jsonRes({ error: 'WhatsApp ordering is currently disabled.' }, 400);
      }

      let subtotal = 0;
      const resolvedItems: Array<{
        productId: number;
        name: string;
        sku: string;
        image: string;
        variantLabel: string;
        unitPrice: number;
        quantity: number;
        lineTotal: number;
        currentStock: number;
        categoryId: number | null;
      }> = [];

      for (const item of itemsInput) {
        const productId = Number(item.productId);
        const qty = Math.floor(Number(item.quantity));
        const variantLabel = item.variantLabel ? String(item.variantLabel).trim() : '';
        if (!productId || !Number.isFinite(qty) || qty < 1) {
          throw new Error('Invalid cart item quantity.');
        }
        const prod = db.products.find((p) => p.id === productId && p.status === 'published');
        if (!prod) {
          throw new Error('One or more products in your cart are no longer available.');
        }
        if (prod.stock_quantity < qty) {
          throw new Error(`Insufficient stock for "${prod.name}". Available: ${prod.stock_quantity}.`);
        }
        let unitPrice = prod.sale_price !== null && prod.sale_price !== undefined ? prod.sale_price : prod.regular_price;
        if (variantLabel) {
          const variant = prod.variants.find((v) => v.option_value === variantLabel);
          if (variant) unitPrice += Number(variant.price_delta);
        }
        const lineTotal = unitPrice * qty;
        subtotal += lineTotal;
        resolvedItems.push({
          productId,
          name: prod.name,
          sku: prod.sku,
          image: prod.main_image || '',
          variantLabel,
          unitPrice,
          quantity: qty,
          lineTotal,
          currentStock: prod.stock_quantity,
          categoryId: prod.category_id,
        });
      }

      let discountAmount = 0;
      let appliedCouponId: number | null = null;
      let appliedCouponCode: string | null = null;

      if (couponCode) {
        const couponRes = validateCouponForSubtotal(
          db,
          couponCode,
          subtotal,
          resolvedItems.map((i) => i.productId),
          resolvedItems.map((i) => i.categoryId)
        );
        if (!couponRes.valid) {
          throw new Error(couponRes.error || 'Invalid coupon.');
        }
        discountAmount = couponRes.discountAmount;
        appliedCouponId = couponRes.coupon?.id || null;
        appliedCouponCode = couponRes.coupon?.code || null;
      }

      const subtotalAfterDiscount = Math.max(0, subtotal - discountAmount);
      const shippingCost = computeShippingCost(governorate, subtotalAfterDiscount, settings);
      const totalAmount = subtotalAfterDiscount + shippingCost;
      const now = nowIso();

      let customer = db.customers.find((c) => c.phone === phone);
      if (customer) {
        customer.full_name = customerName;
        customer.whatsapp = whatsapp;
        customer.governorate = governorate;
        customer.city = city;
        customer.address = address;
        customer.orders_count += 1;
        customer.total_spent += totalAmount;
        customer.last_order_at = now;
      } else {
        customer = {
          id: db.nextIds.customer++,
          full_name: customerName,
          phone,
          whatsapp,
          governorate,
          city,
          address,
          orders_count: 1,
          total_spent: totalAmount,
          last_order_at: now,
          created_at: now,
        };
        db.customers.unshift(customer);
      }

      const orderNumber = `13PX-${new Date().getFullYear().toString().slice(-2)}${String(Date.now()).slice(-6)}`;
      const paymentStatus: PaymentStatus = paymentMethod === 'instapay' ? 'pending_verification' : 'pending';
      const orderStatus: OrderStatus = paymentMethod === 'instapay' ? 'payment_pending_verification' : 'new';
      const amountDueNow = paymentPlan === 'full_100' ? totalAmount : Math.round(totalAmount * 0.5);
      const orderId = db.nextIds.order++;

      const orderItems: OrderItem[] = [];
      for (const item of resolvedItems) {
        orderItems.push({
          id: db.nextIds.orderItem++,
          order_id: orderId,
          product_id: item.productId,
          product_name: item.name,
          product_sku: item.sku,
          product_image: item.image,
          variant_label: item.variantLabel,
          unit_price: item.unitPrice,
          quantity: item.quantity,
          line_total: item.lineTotal,
        });
        const prod = db.products.find((p) => p.id === item.productId);
        if (prod) {
          const prevStock = prod.stock_quantity;
          const newStock = prevStock - item.quantity;
          prod.stock_quantity = newStock;
          prod.sales_count += item.quantity;
          prod.updated_at = now;
          db.inventoryLogs.unshift({
            id: db.nextIds.inventoryLog++,
            product_id: item.productId,
            change_amount: -item.quantity,
            previous_stock: prevStock,
            new_stock: newStock,
            reason: 'Order Placed',
            reference_id: orderNumber,
            actor_id: null,
            created_at: now,
          });
          if (newStock <= 5) {
            createNotification(
              db,
              'low_stock',
              'Low Stock Alert',
              `${item.name} (${item.sku}) has ${newStock} unit(s) left.`,
              '/admin/inventory'
            );
          }
        }
      }

      if (appliedCouponId) {
        const coupon = db.coupons.find((c) => c.id === appliedCouponId);
        if (coupon) coupon.used_count += 1;
      }

      const trackingEvent: OrderTrackingEvent = {
        id: db.nextIds.trackingEvent++,
        order_id: orderId,
        status: orderStatus,
        note: '',
        actor_name: '13PlayX System',
        created_at: now,
      };

      const newOrder: StoredOrder = {
        id: orderId,
        order_number: orderNumber,
        customer_id: customer.id,
        customer_name: customerName,
        phone,
        whatsapp,
        governorate,
        city,
        address,
        notes,
        subtotal,
        discount_amount: discountAmount,
        coupon_code: appliedCouponCode,
        shipping_cost: shippingCost,
        total_amount: totalAmount,
        payment_method: paymentMethod,
        payment_plan: paymentPlan,
        amount_due_now: amountDueNow,
        payment_status: paymentStatus,
        order_status: orderStatus,
        transaction_ref: transactionRef,
        payment_proof_url: paymentProofUrl,
        internal_notes: '',
        shipping_carrier: '',
        tracking_code: '',
        tracking_note: '',
        pdf_report_url: '',
        stock_deducted: 1,
        idempotency_key: idempotencyKey,
        items: orderItems,
        tracking_events: [trackingEvent],
        created_at: now,
        updated_at: now,
      };
      db.orders.unshift(newOrder);

      const planText = paymentPlan === 'full_100' ? '100% Full Payment' : '50% Deposit';
      createNotification(
        db,
        'new_order',
        `New Order ${orderNumber}`,
        `${customerName} placed an order for ${totalAmount.toLocaleString()} EGP (${planText}) via ${paymentMethod.toUpperCase()}.`,
        '/admin/orders'
      );
      logActivity(
        db,
        null,
        customerName,
        'order_created',
        'order',
        orderNumber,
        `Total: ${totalAmount} EGP (${planText}, ${paymentMethod})`
      );
      saveDb(db);

      return jsonRes({ order: hydrateOrder(newOrder) }, 201);
    } catch (err) {
      return jsonRes({ error: err instanceof Error ? err.message : 'Unable to place order.' }, 400);
    }
  }

  const orderPdfPostMatch = pathname.match(/^\/api\/store\/orders\/([^/]+)\/pdf$/);
  if (method === 'POST' && orderPdfPostMatch) {
    if (!(init?.body instanceof FormData)) {
      return jsonRes({ error: 'Order number and verification key are required.' }, 400);
    }
    const orderNumber = decodeURIComponent(orderPdfPostMatch[1]).trim();
    const idempotencyKey = String(init.body.get('idempotencyKey') || '').trim();
    const file = init.body.get('file');
    if (!orderNumber || !idempotencyKey) {
      return jsonRes({ error: 'Order number and verification key are required.' }, 400);
    }
    const row = db.orders.find((o) => o.order_number.toUpperCase() === orderNumber.toUpperCase());
    if (!row || !row.idempotency_key || row.idempotency_key !== idempotencyKey) {
      return jsonRes({ error: 'Unauthorized report upload.' }, 403);
    }
    if (!(file instanceof Blob) || file.size < 16) {
      return jsonRes({ error: 'Missing PDF file payload.' }, 400);
    }
    await savePdfBlob(row.order_number, file);
    const pdfReportUrl = `/api/admin/orders/${row.id}/pdf`;
    row.pdf_report_url = pdfReportUrl;
    row.updated_at = nowIso();
    saveDb(db);
    return jsonRes({ pdf_report_url: pdfReportUrl });
  }

  if (method === 'GET' && pathname.startsWith('/api/store/orders/track/')) {
    const orderNumber = decodeURIComponent(pathname.slice('/api/store/orders/track/'.length)).trim();
    const phone = (urlObj.searchParams.get('phone') || '').trim();
    if (!orderNumber || !phone) {
      return jsonRes({ error: 'Order number and phone number are required.' }, 400);
    }
    const row = db.orders.find(
      (o) => o.order_number.toUpperCase() === orderNumber.toUpperCase() && o.phone === phone
    );
    if (!row) {
      return jsonRes({ error: 'No matching order found. Verify your order number and phone.' }, 404);
    }
    return jsonRes({ ...hydrateOrder(row), internal_notes: '' });
  }

  // ==========================================
  // ADMIN AUTHENTICATION & SETUP
  // ==========================================

  if (method === 'GET' && pathname === '/api/admin/auth/status') {
    return jsonRes({
      needsSetup: db.users.length === 0,
      envPasscodeConfigured: false,
    });
  }

  if (method === 'POST' && pathname === '/api/admin/auth/setup') {
    if (db.users.length > 0) {
      return jsonRes({ error: 'Admin account already initialized.' }, 403);
    }
    const b = await readJsonBody(init);
    const name = String(b.name || 'Ahmed').trim();
    const email = String(b.email || '').trim().toLowerCase();
    const password = String(b.password || '');
    if (!email || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      return jsonRes({ error: 'Please provide a valid admin email.' }, 400);
    }
    if (password.length < 6) {
      return jsonRes({ error: 'Password must be at least 6 characters.' }, 400);
    }
    const now = nowIso();
    const id = db.nextIds.user++;
    const userRecord: StoredUser = {
      id,
      email,
      name: name || 'Super Admin',
      password_hash: hashPassword(password),
      role: 'super_admin',
      is_active: 1,
      created_at: now,
      last_login_at: now,
    };
    db.users.push(userRecord);
    const token = randomToken();
    db.sessions[token] = {
      token,
      userId: id,
      email: userRecord.email,
      name: userRecord.name,
      role: userRecord.role,
      exp: Date.now() + 1000 * 60 * 60 * 24 * 7,
    };
    logActivity(db, id, userRecord.name, 'admin_bootstrap', 'user', String(id), 'Initial Super Admin claimed');
    saveDb(db);
    return jsonRes(
      {
        token,
        user: { id, email: userRecord.email, name: userRecord.name, role: userRecord.role },
      },
      201
    );
  }

  if (method === 'POST' && pathname === '/api/admin/auth/login') {
    const b = await readJsonBody(init);
    const email = String(b.email || '').trim().toLowerCase();
    const password = String(b.password || '');
    const userRow = db.users.find((u) => u.email.toLowerCase() === email);
    if (!userRow || !verifyPassword(password, userRow.password_hash)) {
      return jsonRes({ error: 'Invalid email or password.' }, 401);
    }
    if (!userRow.is_active) {
      return jsonRes({ error: 'This staff account has been disabled.' }, 403);
    }
    userRow.last_login_at = nowIso();
    const token = randomToken();
    db.sessions[token] = {
      token,
      userId: userRow.id,
      email: userRow.email,
      name: userRow.name,
      role: userRow.role,
      exp: Date.now() + 1000 * 60 * 60 * 24 * 7,
    };
    logActivity(db, userRow.id, userRow.name, 'admin_login', 'user', String(userRow.id), 'Signed in to Admin Dashboard');
    saveDb(db);
    return jsonRes({
      token,
      user: { id: userRow.id, email: userRow.email, name: userRow.name, role: userRow.role },
    });
  }

  if (method === 'GET' && pathname === '/api/admin/auth/me') {
    const auth = requireAdminSession(db, headers);
    if ('errorResponse' in auth) return auth.errorResponse;
    return jsonRes({
      user: {
        id: auth.session.userId,
        email: auth.session.email,
        name: auth.session.name,
        role: auth.session.role,
      },
    });
  }

  // ==========================================
  // ADMIN OVERVIEW & NOTIFICATIONS
  // ==========================================

  if (method === 'GET' && pathname === '/api/admin/overview') {
    const auth = requireAdminSession(db, headers, 'overview:read');
    if ('errorResponse' in auth) return auth.errorResponse;

    const totalOrders = db.orders.length;
    let totalSales = 0;
    let paidRevenue = 0;
    let newOrders = 0;
    let processingOrders = 0;
    let completedOrders = 0;
    let cancelledOrders = 0;

    const fourteenDaysAgo = new Date(Date.now() - 14 * 86400_000).toISOString().slice(0, 10);
    const dayMap = new Map<string, { day: string; orders: number; revenue: number }>();

    for (const o of db.orders) {
      if (!['cancelled', 'refunded'].includes(o.order_status)) totalSales += o.total_amount;
      if (o.payment_status === 'paid') paidRevenue += o.total_amount;
      if (['new', 'pending_payment', 'payment_pending_verification'].includes(o.order_status)) newOrders++;
      else if (['paid', 'processing', 'ready_for_shipping', 'shipped'].includes(o.order_status)) processingOrders++;
      else if (o.order_status === 'delivered') completedOrders++;
      else if (['cancelled', 'refunded'].includes(o.order_status)) cancelledOrders++;

      const day = o.created_at.slice(0, 10);
      if (day >= fourteenDaysAgo) {
        const entry = dayMap.get(day) || { day, orders: 0, revenue: 0 };
        entry.orders += 1;
        if (!['cancelled', 'refunded'].includes(o.order_status)) entry.revenue += o.total_amount;
        dayMap.set(day, entry);
      }
    }

    const totalProducts = db.products.length;
    const outOfStockProducts = db.products.filter((p) => p.stock_quantity <= 0).length;
    const lowStockProducts = db.products.filter(
      (p) => p.stock_quantity > 0 && p.stock_quantity <= p.low_stock_threshold
    ).length;

    const chartSeries = Array.from(dayMap.values()).sort((a, b) => a.day.localeCompare(b.day));
    const recentOrders = [...db.orders]
      .sort((a, b) => b.created_at.localeCompare(a.created_at) || b.id - a.id)
      .slice(0, 6)
      .map(hydrateOrder);

    const bestSellingProducts = [...db.products]
      .sort((a, b) => b.sales_count - a.sales_count || a.id - b.id)
      .slice(0, 5)
      .map((p) => ({
        id: p.id,
        name: p.name,
        sku: p.sku,
        main_image: p.main_image,
        regular_price: p.regular_price,
        sale_price: p.sale_price,
        stock_quantity: p.stock_quantity,
        sales_count: p.sales_count,
      }));

    const lowStockAlerts = [...db.products]
      .filter((p) => p.stock_quantity <= p.low_stock_threshold)
      .sort((a, b) => a.stock_quantity - b.stock_quantity)
      .slice(0, 6)
      .map((p) => ({
        id: p.id,
        name: p.name,
        sku: p.sku,
        stock_quantity: p.stock_quantity,
        low_stock_threshold: p.low_stock_threshold,
        main_image: p.main_image,
      }));

    return jsonRes({
      kpis: {
        totalSales,
        paidRevenue,
        totalOrders,
        newOrders,
        processingOrders,
        completedOrders,
        cancelledOrders,
        totalProducts,
        outOfStockProducts,
        lowStockProducts,
        totalCustomers: db.customers.length,
      },
      chartSeries,
      recentOrders,
      bestSellingProducts,
      lowStockAlerts,
      recentActivities: db.activityLogs.slice(0, 10),
      notifications: db.notifications.slice(0, 15),
    });
  }

  if (method === 'POST' && pathname === '/api/admin/notifications/read') {
    const auth = requireAdminSession(db, headers);
    if ('errorResponse' in auth) return auth.errorResponse;
    db.notifications.forEach((n) => {
      n.is_read = 1;
    });
    saveDb(db);
    return jsonRes({ success: true });
  }

  // ==========================================
  // ADMIN IMAGE UPLOAD
  // ==========================================

  if (method === 'POST' && pathname === '/api/admin/upload') {
    const auth = requireAdminSession(db, headers);
    if ('errorResponse' in auth) return auth.errorResponse;
    if (!(init?.body instanceof FormData)) {
      return jsonRes({ error: 'No valid image uploaded (JPG, PNG, WEBP up to 5MB).' }, 400);
    }
    const file = init.body.get('file');
    if (!(file instanceof File)) {
      return jsonRes({ error: 'No valid image uploaded (JPG, PNG, WEBP up to 5MB).' }, 400);
    }
    try {
      const url = await fileToCompactDataUrl(file);
      return jsonRes({ url });
    } catch (err) {
      return jsonRes({ error: err instanceof Error ? err.message : 'Upload failed.' }, 400);
    }
  }

  // ==========================================
  // ADMIN PRODUCTS MANAGEMENT
  // ==========================================

  if (method === 'GET' && pathname === '/api/admin/products') {
    const auth = requireAdminSession(db, headers, 'products:manage');
    if ('errorResponse' in auth) return auth.errorResponse;
    const search = urlObj.searchParams.get('search')?.trim().toLowerCase() || '';
    const categoryId = urlObj.searchParams.get('categoryId');
    const status = urlObj.searchParams.get('status');

    let list = db.products.map((p) => hydrateProduct(db, p));
    if (search) {
      list = list.filter((p) => p.name.toLowerCase().includes(search) || p.sku.toLowerCase().includes(search));
    }
    if (categoryId && categoryId !== 'all') {
      list = list.filter((p) => p.category_id === Number(categoryId));
    }
    if (status && status !== 'all') {
      list = list.filter((p) => p.status === status);
    }
    list.sort((a, b) => b.updated_at.localeCompare(a.updated_at) || b.id - a.id);
    return jsonRes(list);
  }

  if (method === 'POST' && pathname === '/api/admin/products/bulk') {
    const auth = requireAdminSession(db, headers, 'products:manage');
    if ('errorResponse' in auth) return auth.errorResponse;
    const b = await readJsonBody(init);
    const ids = Array.isArray(b.ids) ? b.ids.map(Number).filter(Boolean) : [];
    const action = String(b.action || '');
    if (ids.length === 0) return jsonRes({ error: 'No products selected.' }, 400);

    const now = nowIso();
    if (action === 'publish') {
      db.products.forEach((p) => {
        if (ids.includes(p.id)) {
          p.status = 'published';
          p.updated_at = now;
        }
      });
    } else if (action === 'hide') {
      db.products.forEach((p) => {
        if (ids.includes(p.id)) {
          p.status = 'hidden';
          p.updated_at = now;
        }
      });
    } else if (action === 'approve_live') {
      db.products.forEach((p) => {
        if (ids.includes(p.id)) {
          p.is_demo = 0;
          p.status = 'published';
          p.updated_at = now;
        }
      });
    } else if (action === 'delete') {
      db.products = db.products.filter((p) => !ids.includes(p.id));
    } else {
      return jsonRes({ error: 'Invalid bulk action.' }, 400);
    }

    logActivity(
      db,
      auth.session.userId,
      auth.session.name,
      `bulk_${action}`,
      'product',
      ids.join(','),
      `${ids.length} products`
    );
    saveDb(db);
    return jsonRes({ success: true });
  }

  if (method === 'POST' && pathname === '/api/admin/products') {
    const auth = requireAdminSession(db, headers, 'products:manage');
    if ('errorResponse' in auth) return auth.errorResponse;
    const b = await readJsonBody(init);
    const name = String(b.name || '').trim();
    const sku = String(b.sku || '').trim();
    if (!name || !sku) return jsonRes({ error: 'Product name and SKU are required.' }, 400);
    if (db.products.some((p) => p.sku.toLowerCase() === sku.toLowerCase())) {
      return jsonRes({ error: 'A product with this SKU already exists.' }, 400);
    }
    const baseSlug = slugify(String(b.slug || name));
    const slug = db.products.some((p) => p.slug === baseSlug)
      ? `${baseSlug}-${Date.now().toString().slice(-4)}`
      : baseSlug;
    const regularPrice = Number(b.regular_price);
    const salePrice =
      b.sale_price !== null && b.sale_price !== '' && b.sale_price !== undefined ? Number(b.sale_price) : null;
    if (Number.isNaN(regularPrice) || regularPrice < 0) {
      return jsonRes({ error: 'Valid regular price is required.' }, 400);
    }

    const imagesInput: string[] = Array.isArray(b.images) ? (b.images as string[]).filter(Boolean) : [];
    const mainImage = String(b.main_image || imagesInput[0] || '');
    const allImages = mainImage ? [mainImage, ...imagesInput.filter((u) => u !== mainImage)] : imagesInput;

    const productId = db.nextIds.product++;
    const now = nowIso();
    const images: ProductImage[] = allImages.map((url, idx) => ({
      id: db.nextIds.productImage++,
      product_id: productId,
      image_url: url,
      sort_order: idx,
      is_primary: idx === 0 ? 1 : 0,
    }));
    const variants: ProductVariant[] = Array.isArray(b.variants)
      ? (b.variants as Array<Record<string, unknown>>)
          .filter((v) => v.option_value)
          .map((v) => ({
            id: db.nextIds.productVariant++,
            product_id: productId,
            name: String(v.name || 'Option'),
            option_value: String(v.option_value),
            price_delta: Number(v.price_delta) || 0,
            stock_quantity: Math.max(0, Math.floor(Number(v.stock_quantity) || 0)),
            sku_suffix: String(v.sku_suffix || ''),
          }))
      : [];

    const created: Product = {
      id: productId,
      name,
      slug,
      sku,
      category_id: b.category_id ? Number(b.category_id) : null,
      short_description: String(b.short_description || ''),
      full_description: String(b.full_description || ''),
      regular_price: regularPrice,
      sale_price: salePrice,
      stock_quantity: Math.max(0, Math.floor(Number(b.stock_quantity) || 0)),
      low_stock_threshold: Math.max(0, Math.floor(Number(b.low_stock_threshold) || 5)),
      status: ['published', 'draft', 'hidden'].includes(String(b.status))
        ? (String(b.status) as Product['status'])
        : 'published',
      is_featured: b.is_featured ? 1 : 0,
      is_new_arrival: b.is_new_arrival ? 1 : 0,
      is_best_seller: b.is_best_seller ? 1 : 0,
      is_demo: b.is_demo ? 1 : 0,
      main_image: mainImage,
      images,
      variants,
      specifications: Array.isArray(b.specifications) ? (b.specifications as Product['specifications']) : [],
      dimensions: String(b.dimensions || ''),
      materials: String(b.materials || ''),
      care_info: String(b.care_info || ''),
      tags: Array.isArray(b.tags) ? (b.tags as string[]) : [],
      sales_count: 0,
      views_count: 0,
      created_at: now,
      updated_at: now,
    };
    db.products.unshift(created);
    logActivity(db, auth.session.userId, auth.session.name, 'product_created', 'product', String(productId), `${name} (${sku})`);
    saveDb(db);
    return jsonRes(hydrateProduct(db, created), 201);
  }

  const dupProductMatch = pathname.match(/^\/api\/admin\/products\/(\d+)\/duplicate$/);
  if (method === 'POST' && dupProductMatch) {
    const auth = requireAdminSession(db, headers, 'products:manage');
    if ('errorResponse' in auth) return auth.errorResponse;
    const id = Number(dupProductMatch[1]);
    const existing = db.products.find((p) => p.id === id);
    if (!existing) return jsonRes({ error: 'Product not found.' }, 404);

    const newId = db.nextIds.product++;
    const now = nowIso();
    const copy: Product = {
      ...existing,
      id: newId,
      name: `${existing.name} (Copy)`,
      slug: `${existing.slug}-copy-${Date.now().toString().slice(-4)}`,
      sku: `${existing.sku}-C${Date.now().toString().slice(-3)}`,
      status: 'draft',
      is_demo: 0,
      sales_count: 0,
      views_count: 0,
      images: existing.images.map((im) => ({
        ...im,
        id: db.nextIds.productImage++,
        product_id: newId,
      })),
      variants: existing.variants.map((v) => ({
        ...v,
        id: db.nextIds.productVariant++,
        product_id: newId,
      })),
      specifications: [...existing.specifications],
      tags: [...existing.tags],
      created_at: now,
      updated_at: now,
    };
    db.products.unshift(copy);
    logActivity(db, auth.session.userId, auth.session.name, 'product_duplicated', 'product', String(newId), `Duplicated from #${id}`);
    saveDb(db);
    return jsonRes(hydrateProduct(db, copy), 201);
  }

  const productIdMatch = pathname.match(/^\/api\/admin\/products\/(\d+)$/);
  if (productIdMatch) {
    const auth = requireAdminSession(db, headers, 'products:manage');
    if ('errorResponse' in auth) return auth.errorResponse;
    const id = Number(productIdMatch[1]);

    if (method === 'PUT') {
      const existing = db.products.find((p) => p.id === id);
      if (!existing) return jsonRes({ error: 'Product not found.' }, 404);
      const b = await readJsonBody(init);
      const name = String(b.name ?? existing.name).trim();
      const sku = String(b.sku ?? existing.sku).trim();
      const slug = slugify(String(b.slug ?? existing.slug));
      if (db.products.some((p) => p.id !== id && p.sku.toLowerCase() === sku.toLowerCase())) {
        return jsonRes({ error: 'A product with this SKU already exists.' }, 400);
      }
      if (db.products.some((p) => p.id !== id && p.slug === slug)) {
        return jsonRes({ error: 'A product with this slug already exists.' }, 400);
      }

      const regularPrice = Number(b.regular_price ?? existing.regular_price);
      const salePrice =
        b.sale_price !== null && b.sale_price !== '' && b.sale_price !== undefined ? Number(b.sale_price) : null;
      const stockQty = Math.max(0, Math.floor(Number(b.stock_quantity ?? existing.stock_quantity)));
      const prevStock = existing.stock_quantity;
      const mainImage = String(b.main_image ?? existing.main_image);
      const imagesInput: string[] | null = Array.isArray(b.images) ? (b.images as string[]).filter(Boolean) : null;
      const now = nowIso();

      existing.name = name;
      existing.slug = slug;
      existing.sku = sku;
      existing.category_id =
        b.category_id !== undefined ? (b.category_id ? Number(b.category_id) : null) : existing.category_id;
      existing.short_description = String(b.short_description ?? existing.short_description);
      existing.full_description = String(b.full_description ?? existing.full_description);
      existing.regular_price = regularPrice;
      existing.sale_price = salePrice;
      existing.stock_quantity = stockQty;
      existing.low_stock_threshold = Math.max(
        0,
        Math.floor(Number(b.low_stock_threshold ?? existing.low_stock_threshold))
      );
      existing.status = ['published', 'draft', 'hidden'].includes(String(b.status))
        ? (String(b.status) as Product['status'])
        : existing.status;
      existing.is_featured = b.is_featured !== undefined ? (b.is_featured ? 1 : 0) : existing.is_featured;
      existing.is_new_arrival = b.is_new_arrival !== undefined ? (b.is_new_arrival ? 1 : 0) : existing.is_new_arrival;
      existing.is_best_seller = b.is_best_seller !== undefined ? (b.is_best_seller ? 1 : 0) : existing.is_best_seller;
      existing.is_demo = b.is_demo !== undefined ? (b.is_demo ? 1 : 0) : existing.is_demo;
      existing.main_image = mainImage;
      if (b.specifications !== undefined) existing.specifications = b.specifications as Product['specifications'];
      existing.dimensions = String(b.dimensions ?? existing.dimensions);
      existing.materials = String(b.materials ?? existing.materials);
      existing.care_info = String(b.care_info ?? existing.care_info);
      if (b.tags !== undefined) existing.tags = b.tags as string[];
      existing.updated_at = now;

      if (imagesInput) {
        const allImages = mainImage ? [mainImage, ...imagesInput.filter((u) => u !== mainImage)] : imagesInput;
        existing.images = allImages.map((url, idx) => ({
          id: db.nextIds.productImage++,
          product_id: id,
          image_url: url,
          sort_order: idx,
          is_primary: idx === 0 ? 1 : 0,
        }));
      }

      if (Array.isArray(b.variants)) {
        existing.variants = (b.variants as Array<Record<string, unknown>>)
          .filter((v) => v.option_value)
          .map((v) => ({
            id: db.nextIds.productVariant++,
            product_id: id,
            name: String(v.name || 'Option'),
            option_value: String(v.option_value),
            price_delta: Number(v.price_delta) || 0,
            stock_quantity: Math.max(0, Math.floor(Number(v.stock_quantity) || 0)),
            sku_suffix: String(v.sku_suffix || ''),
          }));
      }

      if (stockQty !== prevStock) {
        db.inventoryLogs.unshift({
          id: db.nextIds.inventoryLog++,
          product_id: id,
          change_amount: stockQty - prevStock,
          previous_stock: prevStock,
          new_stock: stockQty,
          reason: 'Product Edited',
          reference_id: '',
          actor_id: auth.session.userId,
          created_at: now,
        });
      }

      logActivity(db, auth.session.userId, auth.session.name, 'product_updated', 'product', String(id), `${name} (${sku})`);
      saveDb(db);
      return jsonRes(hydrateProduct(db, existing));
    }

    if (method === 'DELETE') {
      const existing = db.products.find((p) => p.id === id);
      if (!existing) return jsonRes({ error: 'Product not found.' }, 404);
      db.products = db.products.filter((p) => p.id !== id);
      logActivity(
        db,
        auth.session.userId,
        auth.session.name,
        'product_deleted',
        'product',
        String(id),
        `${existing.name} (${existing.sku})`
      );
      saveDb(db);
      return jsonRes({ success: true });
    }
  }

  // ==========================================
  // ADMIN CATEGORIES MANAGEMENT
  // ==========================================

  if (method === 'GET' && pathname === '/api/admin/categories') {
    const auth = requireAdminSession(db, headers);
    if ('errorResponse' in auth) return auth.errorResponse;
    const rows = [...db.categories]
      .sort((a, b) => a.sort_order - b.sort_order || a.id - b.id)
      .map((c) => ({
        ...c,
        product_count: db.products.filter((p) => p.category_id === c.id).length,
      }));
    return jsonRes(rows);
  }

  if (method === 'POST' && pathname === '/api/admin/categories') {
    const auth = requireAdminSession(db, headers, 'categories:manage');
    if ('errorResponse' in auth) return auth.errorResponse;
    const b = await readJsonBody(init);
    const name = String(b.name || '').trim();
    if (!name) return jsonRes({ error: 'Category name is required.' }, 400);
    const baseSlug = slugify(String(b.slug || name));
    const slug = db.categories.some((c) => c.slug === baseSlug)
      ? `${baseSlug}-${Date.now().toString().slice(-4)}`
      : baseSlug;
    const isVisible = b.is_visible === false || b.is_visible === 0 || b.is_visible === '0' ? 0 : 1;
    const created: Category = {
      id: db.nextIds.category++,
      name,
      slug,
      description: String(b.description || ''),
      image_url: String(b.image_url || ''),
      sort_order: Number.isFinite(Number(b.sort_order)) ? Number(b.sort_order) : 0,
      is_visible: isVisible,
      created_at: nowIso(),
    };
    db.categories.push(created);
    logActivity(db, auth.session.userId, auth.session.name, 'category_created', 'category', String(created.id), name);
    saveDb(db);
    return jsonRes(created, 201);
  }

  const categoryIdMatch = pathname.match(/^\/api\/admin\/categories\/(\d+)$/);
  if (categoryIdMatch) {
    const auth = requireAdminSession(db, headers, 'categories:manage');
    if ('errorResponse' in auth) return auth.errorResponse;
    const id = Number(categoryIdMatch[1]);
    const existing = db.categories.find((c) => c.id === id);

    if (method === 'PUT') {
      if (!existing) return jsonRes({ error: 'Category not found.' }, 404);
      const b = await readJsonBody(init);
      const name = String(b.name ?? existing.name).trim();
      if (!name) return jsonRes({ error: 'Category name is required.' }, 400);
      const slug = slugify(String(b.slug ?? existing.slug));
      if (db.categories.some((c) => c.slug === slug && c.id !== id)) {
        return jsonRes({ error: 'Another category already uses this URL slug.' }, 400);
      }
      const isVisible =
        b.is_visible !== undefined
          ? b.is_visible === false || b.is_visible === 0 || b.is_visible === '0'
            ? 0
            : 1
          : existing.is_visible;

      existing.name = name;
      existing.slug = slug;
      existing.description = String(b.description ?? existing.description);
      existing.image_url = String(b.image_url ?? existing.image_url);
      existing.sort_order = Number.isFinite(Number(b.sort_order ?? existing.sort_order))
        ? Number(b.sort_order ?? existing.sort_order)
        : existing.sort_order;
      existing.is_visible = isVisible;
      logActivity(db, auth.session.userId, auth.session.name, 'category_updated', 'category', String(id), name);
      saveDb(db);
      return jsonRes(existing);
    }

    if (method === 'DELETE') {
      if (!existing) return jsonRes({ error: 'Category not found.' }, 404);
      db.categories = db.categories.filter((c) => c.id !== id);
      db.products.forEach((p) => {
        if (p.category_id === id) p.category_id = null;
      });
      logActivity(db, auth.session.userId, auth.session.name, 'category_deleted', 'category', String(id), existing.name);
      saveDb(db);
      return jsonRes({ success: true });
    }
  }

  // ==========================================
  // ADMIN ORDERS MANAGEMENT
  // ==========================================

  if (method === 'GET' && pathname === '/api/admin/orders') {
    const auth = requireAdminSession(db, headers, 'orders:manage');
    if ('errorResponse' in auth) return auth.errorResponse;
    const q = urlObj.searchParams;
    const search = q.get('search')?.trim().toLowerCase() || '';
    const status = q.get('status');
    const paymentMethod = q.get('paymentMethod');
    const dateFrom = q.get('dateFrom');
    const dateTo = q.get('dateTo');

    let list = [...db.orders];
    if (search) {
      list = list.filter(
        (o) =>
          o.order_number.toLowerCase().includes(search) ||
          o.customer_name.toLowerCase().includes(search) ||
          o.phone.toLowerCase().includes(search)
      );
    }
    if (status === 'incomplete') {
      list = list.filter(
        (o) =>
          ['new', 'pending_payment', 'payment_pending_verification', 'cancelled', 'refunded'].includes(o.order_status) ||
          ['pending', 'pending_verification', 'rejected', 'refunded'].includes(o.payment_status)
      );
    } else if (status && status !== 'all') {
      list = list.filter((o) => o.order_status === status);
    }
    if (paymentMethod && paymentMethod !== 'all') {
      list = list.filter((o) => o.payment_method === paymentMethod);
    }
    if (dateFrom) list = list.filter((o) => o.created_at.slice(0, 10) >= dateFrom);
    if (dateTo) list = list.filter((o) => o.created_at.slice(0, 10) <= dateTo);

    list.sort((a, b) => b.created_at.localeCompare(a.created_at) || b.id - a.id);
    return jsonRes(list.map(hydrateOrder));
  }

  const orderPdfGetMatch = pathname.match(/^\/api\/admin\/orders\/(\d+)\/pdf$/);
  if (method === 'GET' && orderPdfGetMatch) {
    const auth = requireAdminSession(db, headers, 'orders:manage');
    if ('errorResponse' in auth) return auth.errorResponse;
    const id = Number(orderPdfGetMatch[1]);
    const row = db.orders.find((o) => o.id === id);
    if (!row) return jsonRes({ error: 'Order not found.' }, 404);
    const blob = await loadPdfBlob(row.order_number);
    if (!blob) return jsonRes({ error: 'Stored PDF report not found for this order.' }, 404);
    return new Response(blob, {
      status: 200,
      headers: {
        'Content-Type': 'application/pdf',
        'Content-Disposition': `attachment; filename="13PlayX-Order-${row.order_number}.pdf"`,
      },
    });
  }

  const orderIdMatch = pathname.match(/^\/api\/admin\/orders\/(\d+)$/);
  if (orderIdMatch) {
    const id = Number(orderIdMatch[1]);

    if (method === 'PUT') {
      const auth = requireAdminSession(db, headers, 'orders:manage');
      if ('errorResponse' in auth) return auth.errorResponse;
      const existing = db.orders.find((o) => o.id === id);
      if (!existing) return jsonRes({ error: 'Order not found.' }, 404);

      const b = await readJsonBody(init);
      const rawStatus = String(b.order_status ?? existing.order_status) as OrderStatus;
      if (!ALLOWED_ORDER_STATUSES.includes(rawStatus)) {
        return jsonRes({ error: 'Invalid order status.' }, 400);
      }

      let finalOrderStatus = rawStatus;
      let finalPaymentStatus = String(b.payment_status ?? existing.payment_status) as PaymentStatus;
      const internalNotes = String(b.internal_notes ?? existing.internal_notes ?? '');
      const shippingCarrier = String(b.shipping_carrier ?? existing.shipping_carrier ?? '').trim();
      const trackingCode = String(b.tracking_code ?? existing.tracking_code ?? '').trim();
      const trackingNote = String(b.tracking_note ?? existing.tracking_note ?? '').trim();
      const paymentAction = b.paymentAction as 'approve' | 'reject' | undefined;
      const now = nowIso();

      if (paymentAction === 'approve') {
        finalPaymentStatus = 'paid';
        if (['new', 'pending_payment', 'payment_pending_verification'].includes(finalOrderStatus)) {
          finalOrderStatus = 'paid';
        }
      } else if (paymentAction === 'reject') {
        finalPaymentStatus = 'rejected';
        finalOrderStatus = 'pending_payment';
      }

      if (['cancelled', 'refunded'].includes(finalOrderStatus) && existing.stock_deducted === 1) {
        for (const item of existing.items || []) {
          if (item.product_id) {
            const prod = db.products.find((p) => p.id === item.product_id);
            if (prod) {
              const prevStock = prod.stock_quantity;
              const newStock = prevStock + item.quantity;
              prod.stock_quantity = newStock;
              prod.sales_count = Math.max(0, prod.sales_count - item.quantity);
              prod.updated_at = now;
              db.inventoryLogs.unshift({
                id: db.nextIds.inventoryLog++,
                product_id: prod.id,
                change_amount: item.quantity,
                previous_stock: prevStock,
                new_stock: newStock,
                reason: `Order ${finalOrderStatus}`,
                reference_id: existing.order_number,
                actor_id: auth.session.userId,
                created_at: now,
              });
            }
          }
        }
        existing.stock_deducted = 0;
      }

      const statusChanged = finalOrderStatus !== existing.order_status;
      const noteChanged = trackingNote !== (existing.tracking_note || '');
      const carrierChanged =
        shippingCarrier !== (existing.shipping_carrier || '') || trackingCode !== (existing.tracking_code || '');

      existing.order_status = finalOrderStatus;
      existing.payment_status = finalPaymentStatus;
      existing.internal_notes = internalNotes;
      existing.shipping_carrier = shippingCarrier;
      existing.tracking_code = trackingCode;
      existing.tracking_note = trackingNote;
      existing.updated_at = now;

      if (statusChanged || noteChanged || carrierChanged) {
        const autoParts: string[] = [];
        if (shippingCarrier) autoParts.push(shippingCarrier);
        if (trackingCode) autoParts.push(`#${trackingCode}`);
        const eventNote = trackingNote || autoParts.join(' / ');
        existing.tracking_events = existing.tracking_events || [];
        existing.tracking_events.unshift({
          id: db.nextIds.trackingEvent++,
          order_id: existing.id,
          status: finalOrderStatus,
          note: eventNote,
          actor_name: auth.session.name,
          created_at: now,
        });
      }

      logActivity(
        db,
        auth.session.userId,
        auth.session.name,
        paymentAction ? `payment_${paymentAction}` : 'order_updated',
        'order',
        existing.order_number,
        `Status: ${finalOrderStatus}, Payment: ${finalPaymentStatus}${trackingCode ? `, Tracking: ${trackingCode}` : ''}`
      );
      saveDb(db);
      return jsonRes(hydrateOrder(existing));
    }

    if (method === 'DELETE') {
      const auth = requireAdminSession(db, headers);
      if ('errorResponse' in auth) return auth.errorResponse;
      if (auth.session.role !== 'super_admin') {
        return jsonRes(
          { error: 'Only the store owner (Super Admin) can delete incomplete or test orders.' },
          403
        );
      }
      const existing = db.orders.find((o) => o.id === id);
      if (!existing) return jsonRes({ error: 'Order not found.' }, 404);
      const b = await readJsonBody(init);
      const confirmTestOrder = b.confirmTestOrder === true || urlObj.searchParams.get('test') === '1';
      const isIncomplete =
        ['new', 'pending_payment', 'payment_pending_verification', 'cancelled', 'refunded'].includes(
          existing.order_status
        ) || ['pending', 'pending_verification', 'rejected', 'refunded'].includes(existing.payment_status);

      if (!isIncomplete && !confirmTestOrder) {
        return jsonRes(
          { error: 'This order appears completed. Confirm it is a test order to delete it.' },
          400
        );
      }

      const now = nowIso();
      if (existing.stock_deducted === 1) {
        for (const item of existing.items || []) {
          if (item.product_id) {
            const prod = db.products.find((p) => p.id === item.product_id);
            if (prod) {
              const prevStock = prod.stock_quantity;
              const newStock = prevStock + item.quantity;
              prod.stock_quantity = newStock;
              prod.sales_count = Math.max(0, prod.sales_count - item.quantity);
              prod.updated_at = now;
              db.inventoryLogs.unshift({
                id: db.nextIds.inventoryLog++,
                product_id: prod.id,
                change_amount: item.quantity,
                previous_stock: prevStock,
                new_stock: newStock,
                reason: 'Deleted Incomplete/Test Order',
                reference_id: existing.order_number,
                actor_id: auth.session.userId,
                created_at: now,
              });
            }
          }
        }
      }
      if (existing.coupon_code) {
        const coupon = db.coupons.find((c) => c.code === existing.coupon_code);
        if (coupon) coupon.used_count = Math.max(0, coupon.used_count - 1);
      }
      if (existing.customer_id) {
        const customer = db.customers.find((c) => c.id === existing.customer_id);
        if (customer) {
          customer.orders_count = Math.max(0, customer.orders_count - 1);
          customer.total_spent = Math.max(0, customer.total_spent - existing.total_amount);
        }
      }

      const orderNumber = existing.order_number;
      db.orders = db.orders.filter((o) => o.id !== id);
      logActivity(
        db,
        auth.session.userId,
        auth.session.name,
        'order_deleted',
        'order',
        orderNumber,
        isIncomplete ? `Deleted incomplete order (${existing.order_status})` : 'Deleted test order by Super Admin'
      );
      saveDb(db);
      await deletePdfBlob(orderNumber);
      return jsonRes({ success: true, deletedOrderNumber: orderNumber });
    }
  }

  // ==========================================
  // ADMIN CUSTOMERS
  // ==========================================

  if (method === 'GET' && pathname === '/api/admin/customers') {
    const auth = requireAdminSession(db, headers, 'customers:read');
    if ('errorResponse' in auth) return auth.errorResponse;
    const search = (urlObj.searchParams.get('search') || '').trim().toLowerCase();
    let list = [...db.customers];
    if (search) {
      list = list.filter(
        (c) =>
          c.full_name.toLowerCase().includes(search) ||
          c.phone.toLowerCase().includes(search) ||
          c.whatsapp.toLowerCase().includes(search)
      );
    }
    list.sort((a, b) => (b.last_order_at || '').localeCompare(a.last_order_at || '') || b.id - a.id);
    return jsonRes(list);
  }

  const customerIdMatch = pathname.match(/^\/api\/admin\/customers\/(\d+)$/);
  if (method === 'GET' && customerIdMatch) {
    const auth = requireAdminSession(db, headers, 'customers:read');
    if ('errorResponse' in auth) return auth.errorResponse;
    const id = Number(customerIdMatch[1]);
    const customer = db.customers.find((c) => c.id === id);
    if (!customer) return jsonRes({ error: 'Customer not found.' }, 404);
    const orders = db.orders
      .filter((o) => o.customer_id === id)
      .sort((a, b) => b.created_at.localeCompare(a.created_at))
      .map(hydrateOrder);
    return jsonRes({ ...customer, orders });
  }

  // ==========================================
  // ADMIN INVENTORY
  // ==========================================

  if (method === 'GET' && pathname === '/api/admin/inventory') {
    const auth = requireAdminSession(db, headers, 'inventory:manage');
    if ('errorResponse' in auth) return auth.errorResponse;
    const products = [...db.products]
      .sort((a, b) => a.stock_quantity - b.stock_quantity || a.id - b.id)
      .map((p) => {
        const cat = p.category_id ? db.categories.find((c) => c.id === p.category_id) : undefined;
        return {
          id: p.id,
          name: p.name,
          sku: p.sku,
          main_image: p.main_image,
          stock_quantity: p.stock_quantity,
          low_stock_threshold: p.low_stock_threshold,
          status: p.status,
          category_name: cat?.name || '',
        };
      });
    const logs = db.inventoryLogs.slice(0, 50).map((l) => {
      const prod = db.products.find((p) => p.id === l.product_id);
      const actor = l.actor_id ? db.users.find((u) => u.id === l.actor_id) : undefined;
      return {
        ...l,
        product_name: prod?.name,
        product_sku: prod?.sku,
        actor_name: actor?.name,
      };
    });
    return jsonRes({ products, logs });
  }

  if (method === 'POST' && pathname === '/api/admin/inventory/adjust') {
    const auth = requireAdminSession(db, headers, 'inventory:manage');
    if ('errorResponse' in auth) return auth.errorResponse;
    const b = await readJsonBody(init);
    const productId = Number(b.productId);
    const rawStock = Number(b.newStock);
    const reason = String(b.reason || 'Manual Adjustment').trim() || 'Manual Adjustment';
    const hasThreshold = b.lowStockThreshold !== undefined && b.lowStockThreshold !== '';
    const rawThreshold = hasThreshold ? Number(b.lowStockThreshold) : null;

    if (!Number.isInteger(productId) || productId <= 0) return jsonRes({ error: 'Valid product ID is required.' }, 400);
    if (!Number.isFinite(rawStock) || rawStock < 0) return jsonRes({ error: 'Stock quantity must be zero or greater.' }, 400);
    if (rawThreshold !== null && (!Number.isFinite(rawThreshold) || rawThreshold < 0)) {
      return jsonRes({ error: 'Low stock threshold must be zero or greater.' }, 400);
    }

    const prod = db.products.find((p) => p.id === productId);
    if (!prod) return jsonRes({ error: 'Product not found.' }, 404);

    const newStock = Math.max(0, Math.floor(rawStock));
    const prevStock = prod.stock_quantity;
    const nextThreshold = rawThreshold !== null ? Math.floor(rawThreshold) : prod.low_stock_threshold;
    const now = nowIso();

    prod.stock_quantity = newStock;
    prod.low_stock_threshold = nextThreshold;
    prod.updated_at = now;

    if (newStock !== prevStock) {
      db.inventoryLogs.unshift({
        id: db.nextIds.inventoryLog++,
        product_id: productId,
        change_amount: newStock - prevStock,
        previous_stock: prevStock,
        new_stock: newStock,
        reason,
        reference_id: '',
        actor_id: auth.session.userId,
        created_at: now,
      });
    }
    logActivity(
      db,
      auth.session.userId,
      auth.session.name,
      'inventory_adjusted',
      'product',
      String(productId),
      `${prod.sku}: ${prevStock} -> ${newStock} (Alert: ${nextThreshold})`
    );
    saveDb(db);
    return jsonRes({ success: true, newStock, lowStockThreshold: nextThreshold });
  }

  // ==========================================
  // ADMIN HOMEPAGE BUILDER & CMS
  // ==========================================

  if (method === 'GET' && pathname === '/api/admin/homepage') {
    const auth = requireAdminSession(db, headers, 'homepage:manage');
    if ('errorResponse' in auth) return auth.errorResponse;
    return jsonRes([...db.homepageSections].sort((a, b) => a.sort_order - b.sort_order || a.id - b.id));
  }

  if (method === 'PUT' && pathname === '/api/admin/homepage') {
    const auth = requireAdminSession(db, headers, 'homepage:manage');
    if ('errorResponse' in auth) return auth.errorResponse;
    const b = await readJsonBody(init);
    const sections = Array.isArray(b.sections) ? (b.sections as Array<Record<string, unknown>>) : [];
    const now = nowIso();
    sections.forEach((sec, index) => {
      const target = db.homepageSections.find((s) => s.section_key === String(sec.section_key));
      if (target) {
        target.title = String(sec.title || '');
        target.subtitle = String(sec.subtitle || '');
        target.content = (sec.content as Record<string, unknown>) || {};
        target.sort_order = Number(sec.sort_order ?? index + 1);
        target.is_visible = sec.is_visible ? 1 : 0;
        target.updated_at = now;
      }
    });
    logActivity(db, auth.session.userId, auth.session.name, 'homepage_updated', 'homepage', 'layout', 'Updated homepage sections');
    saveDb(db);
    return jsonRes([...db.homepageSections].sort((a, b) => a.sort_order - b.sort_order || a.id - b.id));
  }

  if (method === 'GET' && pathname === '/api/admin/cms') {
    const auth = requireAdminSession(db, headers, 'cms:manage');
    if ('errorResponse' in auth) return auth.errorResponse;
    return jsonRes([...db.cmsPages].sort((a, b) => a.slug.localeCompare(b.slug)));
  }

  if (method === 'PUT' && pathname.startsWith('/api/admin/cms/')) {
    const auth = requireAdminSession(db, headers, 'cms:manage');
    if ('errorResponse' in auth) return auth.errorResponse;
    const slug = slugify(decodeURIComponent(pathname.slice('/api/admin/cms/'.length)));
    const b = await readJsonBody(init);
    const title = String(b.title || '').trim();
    if (!title) return jsonRes({ error: 'Page title is required.' }, 400);
    const subtitle = String(b.subtitle || '').trim();
    const body_markdown = String(b.body_markdown || '');
    const hero_image_url = String(b.hero_image_url || '');
    const now = nowIso();
    let page = db.cmsPages.find((p) => p.slug === slug);
    if (page) {
      page.title = title;
      page.subtitle = subtitle;
      page.body_markdown = body_markdown;
      page.hero_image_url = hero_image_url;
      page.updated_at = now;
    } else {
      page = { slug, title, subtitle, body_markdown, hero_image_url, updated_at: now };
      db.cmsPages.push(page);
    }
    logActivity(db, auth.session.userId, auth.session.name, 'cms_updated', 'cms_page', slug, title);
    saveDb(db);
    return jsonRes(page);
  }

  // ==========================================
  // ADMIN COUPONS
  // ==========================================

  if (method === 'GET' && pathname === '/api/admin/coupons') {
    const auth = requireAdminSession(db, headers, 'coupons:manage');
    if ('errorResponse' in auth) return auth.errorResponse;
    return jsonRes([...db.coupons].sort((a, b) => b.created_at.localeCompare(a.created_at) || b.id - a.id));
  }

  if (method === 'POST' && pathname === '/api/admin/coupons') {
    const auth = requireAdminSession(db, headers, 'coupons:manage');
    if ('errorResponse' in auth) return auth.errorResponse;
    try {
      const b = await readJsonBody(init);
      const parsed = parseCouponInput(db, b);
      if (db.coupons.some((c) => c.code.toUpperCase() === parsed.code)) {
        return jsonRes({ error: `Coupon code "${parsed.code}" already exists.` }, 400);
      }
      const created: Coupon = {
        id: db.nextIds.coupon++,
        code: parsed.code,
        discount_type: parsed.discountType,
        discount_value: parsed.discountValue,
        min_order_amount: parsed.minOrderAmount,
        max_uses: parsed.maxUses,
        used_count: 0,
        starts_at: parsed.startsAt,
        expires_at: parsed.expiresAt,
        category_id: parsed.categoryId,
        product_id: parsed.productId,
        is_active: parsed.isActive,
        created_at: nowIso(),
      };
      db.coupons.unshift(created);
      logActivity(
        db,
        auth.session.userId,
        auth.session.name,
        'coupon_created',
        'coupon',
        parsed.code,
        `${parsed.discountValue} (${parsed.discountType})`
      );
      saveDb(db);
      return jsonRes(created, 201);
    } catch (err) {
      return jsonRes({ error: err instanceof Error ? err.message : 'Failed to create coupon.' }, 400);
    }
  }

  const couponIdMatch = pathname.match(/^\/api\/admin\/coupons\/(\d+)$/);
  if (couponIdMatch) {
    const auth = requireAdminSession(db, headers, 'coupons:manage');
    if ('errorResponse' in auth) return auth.errorResponse;
    const id = Number(couponIdMatch[1]);
    const existing = db.coupons.find((c) => c.id === id);

    if (method === 'PUT') {
      if (!existing) return jsonRes({ error: 'Coupon not found.' }, 404);
      try {
        const b = await readJsonBody(init);
        const parsed = parseCouponInput(db, b, existing);
        if (db.coupons.some((c) => c.code.toUpperCase() === parsed.code && c.id !== id)) {
          return jsonRes({ error: `Another coupon already uses code "${parsed.code}".` }, 400);
        }
        existing.code = parsed.code;
        existing.discount_type = parsed.discountType;
        existing.discount_value = parsed.discountValue;
        existing.min_order_amount = parsed.minOrderAmount;
        existing.max_uses = parsed.maxUses;
        existing.starts_at = parsed.startsAt;
        existing.expires_at = parsed.expiresAt;
        existing.category_id = parsed.categoryId;
        existing.product_id = parsed.productId;
        existing.is_active = parsed.isActive;
        logActivity(db, auth.session.userId, auth.session.name, 'coupon_updated', 'coupon', String(id), parsed.code);
        saveDb(db);
        return jsonRes(existing);
      } catch (err) {
        return jsonRes({ error: err instanceof Error ? err.message : 'Failed to update coupon.' }, 400);
      }
    }

    if (method === 'DELETE') {
      if (!existing) return jsonRes({ error: 'Coupon not found.' }, 404);
      db.coupons = db.coupons.filter((c) => c.id !== id);
      logActivity(db, auth.session.userId, auth.session.name, 'coupon_deleted', 'coupon', String(id), existing.code);
      saveDb(db);
      return jsonRes({ success: true });
    }
  }

  // ==========================================
  // ADMIN SETTINGS & NEWSLETTER
  // ==========================================

  if (method === 'GET' && pathname === '/api/admin/settings') {
    const auth = requireAdminSession(db, headers, 'settings:manage');
    if ('errorResponse' in auth) return auth.errorResponse;
    return jsonRes(getMergedSettings(db));
  }

  if (method === 'PUT' && pathname === '/api/admin/settings') {
    const auth = requireAdminSession(db, headers, 'settings:manage');
    if ('errorResponse' in auth) return auth.errorResponse;
    const current = getMergedSettings(db);
    const incoming = (await readJsonBody(init)) as Partial<StoreSettings>;
    const rawPayment = { ...current.payment, ...(incoming.payment || {}) };
    if (rawPayment.instapayLink && !/^https?:\/\//i.test(rawPayment.instapayLink.trim())) {
      return jsonRes({ error: 'InstaPay payment link must start with https:// or http://' }, 400);
    }
    if (
      rawPayment.instapayQrUrl &&
      !/^(https?:\/\/|\/uploads\/|\/assets\/|data:image\/)/i.test(rawPayment.instapayQrUrl.trim())
    ) {
      return jsonRes({ error: 'Invalid InstaPay QR image path or URL.' }, 400);
    }
    const merged: StoreSettings = {
      general: { ...current.general, ...(incoming.general || {}) },
      payment: rawPayment,
      shipping: {
        ...current.shipping,
        ...(incoming.shipping || {}),
        governorateRates: incoming.shipping?.governorateRates || current.shipping.governorateRates,
      },
      appearance: { ...current.appearance, ...(incoming.appearance || {}) },
      seo: { ...current.seo, ...(incoming.seo || {}) },
    };
    db.settings = merged;
    logActivity(db, auth.session.userId, auth.session.name, 'settings_updated', 'settings', 'store_settings', 'Updated store settings');
    saveDb(db);
    return jsonRes(merged);
  }

  if (method === 'GET' && pathname === '/api/admin/newsletter') {
    const auth = requireAdminSession(db, headers, 'settings:manage');
    if ('errorResponse' in auth) return auth.errorResponse;
    return jsonRes(db.newsletter);
  }

  const newsletterIdMatch = pathname.match(/^\/api\/admin\/newsletter\/(\d+)$/);
  if (method === 'DELETE' && newsletterIdMatch) {
    const auth = requireAdminSession(db, headers, 'settings:manage');
    if ('errorResponse' in auth) return auth.errorResponse;
    const id = Number(newsletterIdMatch[1]);
    db.newsletter = db.newsletter.filter((n) => n.id !== id);
    saveDb(db);
    return jsonRes({ success: true });
  }

  // ==========================================
  // ADMIN USERS & ROLES
  // ==========================================

  if (method === 'GET' && pathname === '/api/admin/users') {
    const auth = requireAdminSession(db, headers, 'users:manage');
    if ('errorResponse' in auth) return auth.errorResponse;
    return jsonRes(
      db.users.map(({ password_hash: _ph, ...u }) => u).sort((a, b) => a.id - b.id)
    );
  }

  if (method === 'POST' && pathname === '/api/admin/users') {
    const auth = requireAdminSession(db, headers, 'users:manage');
    if ('errorResponse' in auth) return auth.errorResponse;
    const b = await readJsonBody(init);
    const email = String(b.email || '').trim().toLowerCase();
    const name = String(b.name || '').trim();
    const password = String(b.password || '');
    const role = String(b.role || 'admin') as AdminRole;

    if (!email || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email) || !name || password.length < 6) {
      return jsonRes({ error: 'Name, valid email, and password (6+ chars) are required.' }, 400);
    }
    if (!['super_admin', 'admin', 'order_manager', 'product_manager'].includes(role)) {
      return jsonRes({ error: 'Invalid role selected.' }, 400);
    }
    if (db.users.some((u) => u.email.toLowerCase() === email)) {
      return jsonRes({ error: 'A staff account with this email already exists.' }, 400);
    }
    const created: StoredUser = {
      id: db.nextIds.user++,
      email,
      name,
      password_hash: hashPassword(password),
      role,
      is_active: 1,
      created_at: nowIso(),
      last_login_at: null,
    };
    db.users.push(created);
    logActivity(db, auth.session.userId, auth.session.name, 'staff_created', 'user', String(created.id), `${email} (${role})`);
    saveDb(db);
    const { password_hash: _ph, ...safeUser } = created;
    return jsonRes(safeUser, 201);
  }

  const userIdMatch = pathname.match(/^\/api\/admin\/users\/(\d+)$/);
  if (userIdMatch) {
    const auth = requireAdminSession(db, headers, 'users:manage');
    if ('errorResponse' in auth) return auth.errorResponse;
    const id = Number(userIdMatch[1]);
    const existing = db.users.find((u) => u.id === id);

    if (method === 'PUT') {
      if (!existing) return jsonRes({ error: 'User not found.' }, 404);
      const b = await readJsonBody(init);
      const role = String(b.role ?? existing.role) as AdminRole;
      if (!['super_admin', 'admin', 'order_manager', 'product_manager'].includes(role)) {
        return jsonRes({ error: 'Invalid role selected.' }, 400);
      }
      const isActive =
        b.is_active !== undefined ? (b.is_active === false || b.is_active === 0 || b.is_active === '0' ? 0 : 1) : existing.is_active;
      const name = String(b.name ?? existing.name).trim();
      if (!name) return jsonRes({ error: 'Staff name is required.' }, 400);

      if (existing.role === 'super_admin' && (role !== 'super_admin' || isActive === 0)) {
        const otherSuper = db.users.filter((u) => u.role === 'super_admin' && u.is_active === 1 && u.id !== id).length;
        if (otherSuper === 0) {
          return jsonRes({ error: 'At least one active Super Admin account must remain.' }, 400);
        }
      }
      const newPassword = b.password ? String(b.password) : '';
      if (newPassword) {
        if (newPassword.length < 6) return jsonRes({ error: 'Password must be at least 6 characters.' }, 400);
        existing.password_hash = hashPassword(newPassword);
      }
      existing.name = name;
      existing.role = role;
      existing.is_active = isActive;
      logActivity(db, auth.session.userId, auth.session.name, 'staff_updated', 'user', String(id), `${name} (${role})`);
      saveDb(db);
      const { password_hash: _ph, ...safeUser } = existing;
      return jsonRes(safeUser);
    }

    if (method === 'DELETE') {
      if (auth.session.userId === id) {
        return jsonRes({ error: 'You cannot delete your own active session account.' }, 400);
      }
      if (!existing) return jsonRes({ error: 'User not found.' }, 404);
      if (existing.role === 'super_admin') {
        const otherSuper = db.users.filter((u) => u.role === 'super_admin' && u.is_active === 1 && u.id !== id).length;
        if (otherSuper === 0) {
          return jsonRes({ error: 'Cannot delete the only active Super Admin account.' }, 400);
        }
      }
      db.users = db.users.filter((u) => u.id !== id);
      logActivity(db, auth.session.userId, auth.session.name, 'staff_deleted', 'user', String(id), existing.email);
      saveDb(db);
      return jsonRes({ success: true });
    }
  }

  // ==========================================
  // ADMIN REPORTS
  // ==========================================

  if (method === 'GET' && pathname === '/api/admin/reports') {
    const auth = requireAdminSession(db, headers, 'reports:read');
    if ('errorResponse' in auth) return auth.errorResponse;
    const from = urlObj.searchParams.get('from') || '2000-01-01';
    const to = urlObj.searchParams.get('to') || '2099-12-31';

    const filteredOrders = db.orders.filter((o) => {
      const d = o.created_at.slice(0, 10);
      return d >= from && d <= to;
    });

    const salesDayMap = new Map<
      string,
      {
        date: string;
        orders_count: number;
        gross_subtotal: number;
        total_discounts: number;
        total_shipping: number;
        net_revenue: number;
      }
    >();
    const statusMap = new Map<string, { order_status: string; count: number; amount: number }>();
    const paymentMap = new Map<
      string,
      { payment_method: string; payment_status: string; count: number; amount: number }
    >();
    const topProductsMap = new Map<
      string,
      { product_name: string; product_sku: string; units_sold: number; revenue: number }
    >();

    for (const o of filteredOrders) {
      const date = o.created_at.slice(0, 10);
      const sd = salesDayMap.get(date) || {
        date,
        orders_count: 0,
        gross_subtotal: 0,
        total_discounts: 0,
        total_shipping: 0,
        net_revenue: 0,
      };
      sd.orders_count += 1;
      sd.gross_subtotal += o.subtotal;
      sd.total_discounts += o.discount_amount;
      sd.total_shipping += o.shipping_cost;
      if (!['cancelled', 'refunded'].includes(o.order_status)) sd.net_revenue += o.total_amount;
      salesDayMap.set(date, sd);

      const st = statusMap.get(o.order_status) || { order_status: o.order_status, count: 0, amount: 0 };
      st.count += 1;
      st.amount += o.total_amount;
      statusMap.set(o.order_status, st);

      const pKey = `${o.payment_method}::${o.payment_status}`;
      const pm = paymentMap.get(pKey) || {
        payment_method: o.payment_method,
        payment_status: o.payment_status,
        count: 0,
        amount: 0,
      };
      pm.count += 1;
      pm.amount += o.total_amount;
      paymentMap.set(pKey, pm);

      if (!['cancelled', 'refunded'].includes(o.order_status)) {
        for (const item of o.items || []) {
          const key = `${item.product_sku}::${item.product_name}`;
          const tp = topProductsMap.get(key) || {
            product_name: item.product_name,
            product_sku: item.product_sku,
            units_sold: 0,
            revenue: 0,
          };
          tp.units_sold += item.quantity;
          tp.revenue += item.line_total;
          topProductsMap.set(key, tp);
        }
      }
    }

    const salesByDay = Array.from(salesDayMap.values()).sort((a, b) => b.date.localeCompare(a.date));
    const ordersSummary = Array.from(statusMap.values());
    const paymentMethods = Array.from(paymentMap.values());
    const topProducts = Array.from(topProductsMap.values())
      .sort((a, b) => b.units_sold - a.units_sold)
      .slice(0, 20);
    const customersReport = [...db.customers]
      .sort((a, b) => b.total_spent - a.total_spent)
      .slice(0, 50)
      .map((c) => ({
        full_name: c.full_name,
        phone: c.phone,
        governorate: c.governorate,
        orders_count: c.orders_count,
        total_spent: c.total_spent,
        last_order_at: c.last_order_at,
      }));
    const inventoryReport = [...db.products]
      .sort((a, b) => a.stock_quantity - b.stock_quantity)
      .map((p) => {
        const cat = p.category_id ? db.categories.find((c) => c.id === p.category_id) : undefined;
        return {
          name: p.name,
          sku: p.sku,
          category_name: cat?.name || '',
          stock_quantity: p.stock_quantity,
          low_stock_threshold: p.low_stock_threshold,
          regular_price: p.regular_price,
          sale_price: p.sale_price,
          status: p.status,
        };
      });

    return jsonRes({
      salesByDay,
      ordersSummary,
      paymentMethods,
      topProducts,
      customersReport,
      inventoryReport,
    });
  }

  return jsonRes({ error: `API route not found: ${method} ${pathname}` }, 404);
}

let backendModePromise: Promise<'cloudflare' | 'local'> | null = null;

async function detectBackendMode(): Promise<'cloudflare' | 'local'> {
  if (typeof window === 'undefined') return 'local';
  if (!backendModePromise) {
    backendModePromise = (async () => {
      try {
        const res = await fetch('/api/health', { cache: 'no-store' });
        const runtime = res.headers.get('X-13PlayX-Runtime');
        if (runtime === 'cloudflare-pages-d1' || runtime === 'cloudflare-pages-missing-db') {
          return 'cloudflare';
        }
        return 'local';
      } catch {
        return 'local';
      }
    })();
  }
  return backendModePromise;
}

export async function apiFetch(input: string, init?: RequestInit): Promise<Response> {
  const origin = typeof window !== 'undefined' ? window.location.origin : 'http://localhost';
  const urlObj = new URL(input, origin);
  if (urlObj.pathname.startsWith('/api/')) {
    const mode = await detectBackendMode();
    if (mode === 'cloudflare') {
      return fetch(input, init);
    }
    return handleApiRequest(urlObj, init);
  }
  return fetch(input, init);
}
