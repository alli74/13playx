import type { StoreSettings } from './types';

export const DEFAULT_STORE_SETTINGS: StoreSettings = {
  general: {
    storeName: '13PlayX',
    logoUrl: '/assets/aistudio/image_f3d125c1.png',
    tagline: 'مجسمات وتصميمات ألعاب بجودة استوديو',
    description:
      'متجر 13PlayX لتصميم وتنفيذ المجسمات والمنتجات البلاستيكية وعالم الألعاب بتفاصيل متقنة وإصدارات مميزة لهواة الاقتناء.',
    email: 'support@13playx.com',
    phone: '01554941515',
    whatsapp: '201554941515',
    instagram: 'https://instagram.com',
    facebook: 'https://facebook.com',
    tiktok: 'https://tiktok.com',
  },
  payment: {
    instapayEnabled: true,
    instapayNumber: '01554941515',
    instapayAccountName: 'أحمد',
    instapayHandle: 'alii27.9@instapay',
    instapayLink: 'https://ipn.eg/S/alii27.9/instapay/2xMzRS',
    instapayQrUrl: '/assets/aistudio/photo_2026-11-29_12-15-59_3f97bcb6.jpg',
    whatsappEnabled: true,
    whatsappNumber: '201554941515',
  },
  shipping: {
    defaultCost: 75,
    freeShippingThreshold: 4000,
    deliveryEstimate: 'من 2 إلى 4 أيام عمل لجميع المحافظات',
    governorateRates: {
      Cairo: 65,
      Giza: 65,
      Alexandria: 75,
      Qalyubia: 75,
      Sharqia: 85,
      Dakahlia: 85,
      Gharbia: 85,
      Monufia: 85,
      Beheira: 90,
      'Port Said': 90,
      Suez: 90,
      Ismailia: 90,
      Fayoum: 95,
      'Beni Suef': 95,
      Minya: 105,
      Assiut: 110,
      Sohag: 115,
      Qena: 120,
      Luxor: 125,
      Aswan: 130,
      'Red Sea': 135,
      'South Sinai': 140,
      Matrouh: 135,
    },
  },
  appearance: {
    accentColor: '#A8F000',
    defaultTheme: 'light',
    displayFont: 'Cairo',
    bodyFont: 'Cairo',
    showDemoNotice: true,
  },
  seo: {
    metaTitle: '13PlayX | متجر المجسمات وتصميمات الألعاب',
    metaDescription:
      'تسوق مجسمات الألعاب المتحركة ونماذج الميكا والمنتجات البلاستيكية المصممة في استوديو 13PlayX مع توصيل لجميع محافظات مصر.',
    ogImage: '/src/assets/images/hero_collectibles_showcase_1795778960306.jpg',
  },
};

let initPromise: Promise<void> | null = null;

export async function ensureDatabaseInitialized(db: D1Database): Promise<void> {
  if (!initPromise) {
    initPromise = runSchemaAndSeed(db).catch((err) => {
      initPromise = null;
      throw err;
    });
  }
  await initPromise;
}

async function runSchemaAndSeed(db: D1Database): Promise<void> {
  // Fast check: if media_chunks and store_settings already exist and settings are seeded, skip DDL
  try {
    const existingCheck = await db
      .prepare("SELECT name FROM sqlite_master WHERE type = 'table' AND name IN ('store_settings', 'media_chunks')")
      .all<{ name: string }>();
    if ((existingCheck.results?.length || 0) === 2) {
      const hasSettings = await db
        .prepare("SELECT key FROM store_settings WHERE key = 'store_settings'")
        .first<{ key: string }>();
      if (hasSettings) {
        return;
      }
    }
  } catch {
    // Proceed to full schema initialization
  }

  await db.batch([
    db.prepare(`
      CREATE TABLE IF NOT EXISTS users (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        email TEXT NOT NULL UNIQUE,
        name TEXT NOT NULL,
        password_hash TEXT NOT NULL,
        role TEXT NOT NULL DEFAULT 'admin' CHECK (role IN ('super_admin', 'admin', 'order_manager', 'product_manager')),
        is_active INTEGER NOT NULL DEFAULT 1,
        created_at TEXT NOT NULL DEFAULT (datetime('now')),
        last_login_at TEXT
      )
    `),
    db.prepare(`
      CREATE TABLE IF NOT EXISTS categories (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        name TEXT NOT NULL,
        slug TEXT NOT NULL UNIQUE,
        description TEXT NOT NULL DEFAULT '',
        image_url TEXT NOT NULL DEFAULT '',
        sort_order INTEGER NOT NULL DEFAULT 0,
        is_visible INTEGER NOT NULL DEFAULT 1,
        created_at TEXT NOT NULL DEFAULT (datetime('now'))
      )
    `),
    db.prepare(`
      CREATE TABLE IF NOT EXISTS products (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        name TEXT NOT NULL,
        slug TEXT NOT NULL UNIQUE,
        sku TEXT NOT NULL UNIQUE,
        category_id INTEGER REFERENCES categories(id) ON DELETE SET NULL,
        short_description TEXT NOT NULL DEFAULT '',
        full_description TEXT NOT NULL DEFAULT '',
        regular_price REAL NOT NULL,
        sale_price REAL,
        stock_quantity INTEGER NOT NULL DEFAULT 0,
        low_stock_threshold INTEGER NOT NULL DEFAULT 5,
        status TEXT NOT NULL DEFAULT 'published' CHECK (status IN ('published', 'draft', 'hidden')),
        is_featured INTEGER NOT NULL DEFAULT 0,
        is_new_arrival INTEGER NOT NULL DEFAULT 0,
        is_best_seller INTEGER NOT NULL DEFAULT 0,
        is_demo INTEGER NOT NULL DEFAULT 0,
        main_image TEXT NOT NULL DEFAULT '',
        specifications_json TEXT NOT NULL DEFAULT '[]',
        dimensions TEXT NOT NULL DEFAULT '',
        materials TEXT NOT NULL DEFAULT '',
        care_info TEXT NOT NULL DEFAULT '',
        tags_json TEXT NOT NULL DEFAULT '[]',
        sales_count INTEGER NOT NULL DEFAULT 0,
        views_count INTEGER NOT NULL DEFAULT 0,
        created_at TEXT NOT NULL DEFAULT (datetime('now')),
        updated_at TEXT NOT NULL DEFAULT (datetime('now'))
      )
    `),
    db.prepare(`
      CREATE TABLE IF NOT EXISTS product_images (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        product_id INTEGER NOT NULL REFERENCES products(id) ON DELETE CASCADE,
        image_url TEXT NOT NULL,
        sort_order INTEGER NOT NULL DEFAULT 0,
        is_primary INTEGER NOT NULL DEFAULT 0
      )
    `),
    db.prepare(`
      CREATE TABLE IF NOT EXISTS product_variants (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        product_id INTEGER NOT NULL REFERENCES products(id) ON DELETE CASCADE,
        name TEXT NOT NULL,
        option_value TEXT NOT NULL,
        price_delta REAL NOT NULL DEFAULT 0,
        stock_quantity INTEGER NOT NULL DEFAULT 0,
        sku_suffix TEXT NOT NULL DEFAULT ''
      )
    `),
    db.prepare(`
      CREATE TABLE IF NOT EXISTS customers (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        full_name TEXT NOT NULL,
        phone TEXT NOT NULL UNIQUE,
        whatsapp TEXT NOT NULL DEFAULT '',
        governorate TEXT NOT NULL DEFAULT '',
        city TEXT NOT NULL DEFAULT '',
        address TEXT NOT NULL DEFAULT '',
        orders_count INTEGER NOT NULL DEFAULT 0,
        total_spent REAL NOT NULL DEFAULT 0,
        last_order_at TEXT,
        created_at TEXT NOT NULL DEFAULT (datetime('now'))
      )
    `),
    db.prepare(`
      CREATE TABLE IF NOT EXISTS orders (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        order_number TEXT NOT NULL UNIQUE,
        customer_id INTEGER REFERENCES customers(id) ON DELETE SET NULL,
        customer_name TEXT NOT NULL,
        phone TEXT NOT NULL,
        whatsapp TEXT NOT NULL DEFAULT '',
        governorate TEXT NOT NULL,
        city TEXT NOT NULL,
        address TEXT NOT NULL,
        notes TEXT NOT NULL DEFAULT '',
        subtotal REAL NOT NULL,
        discount_amount REAL NOT NULL DEFAULT 0,
        coupon_code TEXT,
        shipping_cost REAL NOT NULL DEFAULT 0,
        total_amount REAL NOT NULL,
        payment_method TEXT NOT NULL CHECK (payment_method IN ('instapay', 'whatsapp')),
        payment_plan TEXT NOT NULL DEFAULT 'deposit_50',
        amount_due_now REAL NOT NULL DEFAULT 0,
        payment_status TEXT NOT NULL DEFAULT 'pending' CHECK (payment_status IN ('pending', 'pending_verification', 'paid', 'rejected', 'refunded')),
        order_status TEXT NOT NULL DEFAULT 'new' CHECK (order_status IN ('new', 'pending_payment', 'payment_pending_verification', 'paid', 'processing', 'ready_for_shipping', 'shipped', 'delivered', 'cancelled', 'refunded')),
        transaction_ref TEXT,
        payment_proof_url TEXT,
        internal_notes TEXT NOT NULL DEFAULT '',
        shipping_carrier TEXT NOT NULL DEFAULT '',
        tracking_code TEXT NOT NULL DEFAULT '',
        tracking_note TEXT NOT NULL DEFAULT '',
        pdf_report_url TEXT NOT NULL DEFAULT '',
        stock_deducted INTEGER NOT NULL DEFAULT 0,
        idempotency_key TEXT UNIQUE,
        created_at TEXT NOT NULL DEFAULT (datetime('now')),
        updated_at TEXT NOT NULL DEFAULT (datetime('now'))
      )
    `),
    db.prepare(`
      CREATE TABLE IF NOT EXISTS order_tracking_events (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        order_id INTEGER NOT NULL REFERENCES orders(id) ON DELETE CASCADE,
        status TEXT NOT NULL,
        note TEXT NOT NULL DEFAULT '',
        actor_name TEXT NOT NULL DEFAULT '13PlayX Studio',
        created_at TEXT NOT NULL DEFAULT (datetime('now'))
      )
    `),
    db.prepare(`
      CREATE TABLE IF NOT EXISTS order_items (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        order_id INTEGER NOT NULL REFERENCES orders(id) ON DELETE CASCADE,
        product_id INTEGER REFERENCES products(id) ON DELETE SET NULL,
        product_name TEXT NOT NULL,
        product_sku TEXT NOT NULL,
        product_image TEXT NOT NULL DEFAULT '',
        variant_label TEXT NOT NULL DEFAULT '',
        unit_price REAL NOT NULL,
        quantity INTEGER NOT NULL,
        line_total REAL NOT NULL
      )
    `),
    db.prepare(`
      CREATE TABLE IF NOT EXISTS payments (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        order_id INTEGER NOT NULL REFERENCES orders(id) ON DELETE CASCADE,
        method TEXT NOT NULL,
        amount REAL NOT NULL,
        transaction_ref TEXT,
        proof_url TEXT,
        status TEXT NOT NULL DEFAULT 'pending',
        verified_by INTEGER REFERENCES users(id) ON DELETE SET NULL,
        verified_at TEXT,
        notes TEXT NOT NULL DEFAULT '',
        created_at TEXT NOT NULL DEFAULT (datetime('now'))
      )
    `),
    db.prepare(`
      CREATE TABLE IF NOT EXISTS coupons (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        code TEXT NOT NULL UNIQUE,
        discount_type TEXT NOT NULL CHECK (discount_type IN ('percentage', 'fixed')),
        discount_value REAL NOT NULL,
        min_order_amount REAL NOT NULL DEFAULT 0,
        max_uses INTEGER,
        used_count INTEGER NOT NULL DEFAULT 0,
        starts_at TEXT,
        expires_at TEXT,
        category_id INTEGER REFERENCES categories(id) ON DELETE SET NULL,
        product_id INTEGER REFERENCES products(id) ON DELETE SET NULL,
        is_active INTEGER NOT NULL DEFAULT 1,
        created_at TEXT NOT NULL DEFAULT (datetime('now'))
      )
    `),
    db.prepare(`
      CREATE TABLE IF NOT EXISTS inventory_logs (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        product_id INTEGER NOT NULL REFERENCES products(id) ON DELETE CASCADE,
        change_amount INTEGER NOT NULL,
        previous_stock INTEGER NOT NULL,
        new_stock INTEGER NOT NULL,
        reason TEXT NOT NULL,
        reference_id TEXT NOT NULL DEFAULT '',
        actor_id INTEGER REFERENCES users(id) ON DELETE SET NULL,
        created_at TEXT NOT NULL DEFAULT (datetime('now'))
      )
    `),
    db.prepare(`
      CREATE TABLE IF NOT EXISTS store_settings (
        key TEXT PRIMARY KEY,
        value_json TEXT NOT NULL,
        updated_at TEXT NOT NULL DEFAULT (datetime('now'))
      )
    `),
    db.prepare(`
      CREATE TABLE IF NOT EXISTS homepage_sections (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        section_key TEXT NOT NULL UNIQUE,
        title TEXT NOT NULL DEFAULT '',
        subtitle TEXT NOT NULL DEFAULT '',
        content_json TEXT NOT NULL DEFAULT '{}',
        sort_order INTEGER NOT NULL DEFAULT 0,
        is_visible INTEGER NOT NULL DEFAULT 1,
        updated_at TEXT NOT NULL DEFAULT (datetime('now'))
      )
    `),
    db.prepare(`
      CREATE TABLE IF NOT EXISTS cms_pages (
        slug TEXT PRIMARY KEY,
        title TEXT NOT NULL,
        subtitle TEXT NOT NULL DEFAULT '',
        body_markdown TEXT NOT NULL DEFAULT '',
        hero_image_url TEXT NOT NULL DEFAULT '',
        updated_at TEXT NOT NULL DEFAULT (datetime('now'))
      )
    `),
    db.prepare(`
      CREATE TABLE IF NOT EXISTS newsletter_subscribers (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        email TEXT NOT NULL UNIQUE,
        created_at TEXT NOT NULL DEFAULT (datetime('now'))
      )
    `),
    db.prepare(`
      CREATE TABLE IF NOT EXISTS notifications (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        type TEXT NOT NULL,
        title TEXT NOT NULL,
        message TEXT NOT NULL,
        link TEXT NOT NULL DEFAULT '',
        is_read INTEGER NOT NULL DEFAULT 0,
        created_at TEXT NOT NULL DEFAULT (datetime('now'))
      )
    `),
    db.prepare(`
      CREATE TABLE IF NOT EXISTS activity_logs (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        user_id INTEGER REFERENCES users(id) ON DELETE SET NULL,
        user_name TEXT NOT NULL DEFAULT 'System',
        action TEXT NOT NULL,
        entity_type TEXT NOT NULL,
        entity_id TEXT NOT NULL DEFAULT '',
        details TEXT NOT NULL DEFAULT '',
        created_at TEXT NOT NULL DEFAULT (datetime('now'))
      )
    `),
    db.prepare(`
      CREATE TABLE IF NOT EXISTS media_files (
        id TEXT PRIMARY KEY,
        folder TEXT NOT NULL,
        filename TEXT NOT NULL,
        content_type TEXT NOT NULL,
        size_bytes INTEGER NOT NULL,
        chunk_count INTEGER NOT NULL DEFAULT 1,
        created_at TEXT NOT NULL DEFAULT (datetime('now'))
      )
    `),
    db.prepare(`
      CREATE TABLE IF NOT EXISTS media_chunks (
        file_id TEXT NOT NULL REFERENCES media_files(id) ON DELETE CASCADE,
        chunk_index INTEGER NOT NULL,
        data_b64 TEXT NOT NULL,
        PRIMARY KEY (file_id, chunk_index)
      )
    `),
  ]);

  await seedIfEmpty(db);
}

async function seedIfEmpty(db: D1Database): Promise<void> {
  const settingsRow = await db.prepare('SELECT COUNT(*) as cnt FROM store_settings').first<{ cnt: number }>();
  if ((settingsRow?.cnt || 0) === 0) {
    await db
      .prepare('INSERT OR IGNORE INTO store_settings (key, value_json) VALUES (?, ?)')
      .bind('store_settings', JSON.stringify(DEFAULT_STORE_SETTINGS))
      .run();
  }

  const catRow = await db.prepare('SELECT COUNT(*) as cnt FROM categories').first<{ cnt: number }>();
  if ((catRow?.cnt || 0) === 0) {
    await db.batch([
      db
        .prepare('INSERT OR IGNORE INTO categories (name, slug, description, image_url, sort_order, is_visible) VALUES (?, ?, ?, ?, ?, ?)')
        .bind(
          'ميكا ودروع',
          'mecha-armor',
          'مجسمات ميكا بمقياس 1/12 ومفاصل متعددة للحركة مع أسلحة وإكسسوارات قابلة للتبديل.',
          '/src/assets/images/product_mecha_guardian_1795778960787.jpg',
          1,
          1
        ),
      db
        .prepare('INSERT OR IGNORE INTO categories (name, slug, description, image_url, sort_order, is_visible) VALUES (?, ?, ?, ?, ?, ?)')
        .bind(
          'وحوش سيبرانية',
          'cyber-beasts',
          'مجسمات كائنات روبوتية متحركة مصنوعة من خامات ABS المتينة ومفاصل ثابتة.',
          '/src/assets/images/product_cyber_beast_1795778958655.jpg',
          2,
          1
        ),
      db
        .prepare('INSERT OR IGNORE INTO categories (name, slug, description, image_url, sort_order, is_visible) VALUES (?, ?, ?, ?, ?, ?)')
        .bind(
          'فينيل فني',
          'designer-vinyl',
          'تصميمات فوكسل ومجسمات فنية محدودة بتشطيب مطفي أنيق يناسب مكاتب الألعاب.',
          '/src/assets/images/product_pixel_monster_1795778961258.jpg',
          3,
          1
        ),
      db
        .prepare('INSERT OR IGNORE INTO categories (name, slug, description, image_url, sort_order, is_visible) VALUES (?, ?, ?, ?, ?, ?)')
        .bind(
          'سيارات ونماذج',
          'scale-vehicles',
          'نماذج سيارات رياضية ومجسمات عرض مصبوبة بتفاصيل دقيقة لهواة التجميع.',
          '/src/assets/images/product_neon_racer_1795778961155.jpg',
          4,
          1
        ),
    ]);
  }

  const prodRow = await db.prepare('SELECT COUNT(*) as cnt FROM products').first<{ cnt: number }>();
  if ((prodRow?.cnt || 0) === 0) {
    const catsRes = await db.prepare('SELECT id, slug FROM categories').all<{ id: number; slug: string }>();
    const catMap = new Map((catsRes.results || []).map((c) => [c.slug, c.id]));

    const demoProducts = [
      {
        name: 'وحش سيبراني Cyber Beast MK-IV',
        slug: 'cyber-beast-mk-iv',
        sku: '13PX-CB01',
        categoryId: catMap.get('cyber-beasts') || null,
        shortDesc: 'مجسم فهد سيبراني باللون الأسود المطفي مع تفاصيل ليموني و28 نقطة حركة.',
        fullDesc:
          'تم تصميم Cyber Beast MK-IV ليعطيك حرية كاملة في تغيير وضعيات العرض على مكتبك أو رف المقتنيات. يجمع بين ألواح ABS باللون الأسود المطفي ومفاصل قوية تحافظ على ثبات الوضعية، مع ذيل مرن وقاعدة عرض سداسية متزنة.',
        regularPrice: 2450,
        salePrice: 1990,
        stock: 18,
        featured: 1,
        newArrival: 1,
        bestSeller: 1,
        mainImage: '/src/assets/images/product_cyber_beast_1795778958655.jpg',
        gallery: [
          '/src/assets/images/product_cyber_beast_1795778958655.jpg',
          '/src/assets/images/promo_workshop_banner_1795778963503.jpg',
        ],
        specs: [
          { label: 'المقياس', value: '1/10 للمقتنيات' },
          { label: 'نقاط الحركة', value: '28 مفصل متحرك' },
          { label: 'الإصدار', value: 'الدفعة التجريبية الأولى' },
          { label: 'التشطيب', value: 'أسود مطفي مع ليموني' },
        ],
        dimensions: 'الطول 24 سم × الارتفاع 13 سم × العرض 8 سم',
        materials: 'بلاستيك ABS عالي التحمل ومفاصل POM ثابتة',
        careInfo: 'يُنظف بفرشاة ناعمة أو قطعة قماش جافة، ويُحفظ بعيدًا عن أشعة الشمس المباشرة.',
        tags: ['وحش سيبراني', 'متحرك', 'أسود مطفي', 'إصدار محدود'],
        salesCount: 42,
        viewsCount: 310,
        variants: [
          { name: 'الإصدار', option_value: 'النسخة الأساسية (أسود مطفي)', price_delta: 0, stock_quantity: 12, sku_suffix: '-STD' },
          { name: 'الإصدار', option_value: 'نسخة مع قاعدة عرض إضافية', price_delta: 350, stock_quantity: 6, sku_suffix: '-PLX' },
        ],
      },
      {
        name: 'الحارس الآلي Mecha Guardian Aegis-7',
        slug: 'mecha-guardian-aegis-7',
        sku: '13PX-MG02',
        categoryId: catMap.get('mecha-armor') || null,
        shortDesc: 'مجسم ميكا مدرع بمقياس 1/12 مزود بدرع حماية وبندقية قابلة للفك والتركيب.',
        fullDesc:
          'يجمع Mecha Guardian Aegis-7 بين الدروع البيضاء اللامعة والهيكل المعدني الداكن مع 34 نقطة حركة كاملة. يأتي مع درع وبندقية و4 أطقم يد قابلة للتبديل لتنفيذ مختلف وضعيات الأكشن بسهولة.',
        regularPrice: 3200,
        salePrice: 2790,
        stock: 14,
        featured: 1,
        newArrival: 1,
        bestSeller: 1,
        mainImage: '/src/assets/images/product_mecha_guardian_1795778960787.jpg',
        gallery: [
          '/src/assets/images/product_mecha_guardian_1795778960787.jpg',
          '/src/assets/images/promo_workshop_banner_1795778963503.jpg',
        ],
        specs: [
          { label: 'المقياس', value: '1/12 هيكل تكتيكي' },
          { label: 'نقاط الحركة', value: '34 نقطة حركة' },
          { label: 'الملحقات', value: 'درع وبندقية و4 أطقم يد' },
          { label: 'الوزن', value: '420 جم' },
        ],
        dimensions: 'الارتفاع 19.5 سم × العرض 11 سم',
        materials: 'بلاستيك ABS محقون مع محاور معدنية في المفاصل الرئيسية',
        careInfo: 'في الأجواء الباردة يُفضل تحريك المفاصل برفق قبل تغيير الوضعية.',
        tags: ['ميكا', 'مدرع', 'تكتيكي', '1/12'],
        salesCount: 58,
        viewsCount: 495,
        variants: [
          { name: 'اللون', option_value: 'أبيض لؤلؤي / رمادي داكن', price_delta: 0, stock_quantity: 14, sku_suffix: '-PW' },
        ],
      },
      {
        name: 'مجسم الفوكسل Pixel Monster Voxel-X',
        slug: 'pixel-monster-voxel-x',
        sku: '13PX-PM04',
        categoryId: catMap.get('designer-vinyl') || null,
        shortDesc: 'مجسم فني هندسي بلونين ليموني وفحمي مع قاعدة عرض متزنة.',
        fullDesc:
          'تصميم مستوحى من أشكال الفوكسل الكلاسيكية بلمسة عصرية حادة، يجمع بين اللون الليموني المميز لهوية 13PlayX والرمادي الداكن المطفي، مع قاعدة ثقيلة تحافظ على ثبات المجسم على المكتب.',
        regularPrice: 1450,
        salePrice: 1250,
        stock: 25,
        featured: 1,
        newArrival: 1,
        bestSeller: 1,
        mainImage: '/src/assets/images/product_pixel_monster_1795778961258.jpg',
        gallery: [
          '/src/assets/images/product_pixel_monster_1795778961258.jpg',
          '/src/assets/images/promo_workshop_banner_1795778963503.jpg',
        ],
        specs: [
          { label: 'السلسلة', value: 'مجسمات 13PlayX الفنية' },
          { label: 'الحركة', value: 'أكتاف ورقبة دوارة' },
          { label: 'القاعدة', value: 'قاعدة حجرية متزنة' },
          { label: 'الألوان', value: 'ليموني وفحمي مطفي' },
        ],
        dimensions: 'الارتفاع 16 سم × العرض 14 سم × العمق 10 سم',
        materials: 'فينيل سميك عالي الجودة بطبقة حماية مطفية',
        careInfo: 'يُمسح بقطعة قماش جافة خالية من الوبر فقط دون استخدام الكحول.',
        tags: ['مجسم فني', 'فوكسل', 'ليموني', 'ديكور مكتب'],
        salesCount: 64,
        viewsCount: 520,
        variants: [
          { name: 'الألوان', option_value: 'ليموني / فحمي', price_delta: 0, stock_quantity: 25, sku_suffix: '-VC' },
        ],
      },
    ];

    for (const p of demoProducts) {
      const info = await db
        .prepare(`
          INSERT OR IGNORE INTO products (
            name, slug, sku, category_id, short_description, full_description,
            regular_price, sale_price, stock_quantity, low_stock_threshold, status,
            is_featured, is_new_arrival, is_best_seller, is_demo, main_image,
            specifications_json, dimensions, materials, care_info, tags_json, sales_count, views_count
          ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
        `)
        .bind(
          p.name,
          p.slug,
          p.sku,
          p.categoryId,
          p.shortDesc,
          p.fullDesc,
          p.regularPrice,
          p.salePrice,
          p.stock,
          5,
          'published',
          p.featured,
          p.newArrival,
          p.bestSeller,
          1,
          p.mainImage,
          JSON.stringify(p.specs),
          p.dimensions,
          p.materials,
          p.careInfo,
          JSON.stringify(p.tags),
          p.salesCount,
          p.viewsCount
        )
        .run();

      if (!info.meta.changes) continue;

      const productId = Number(info.meta.last_row_id);
      const subStmts: D1PreparedStatement[] = [];
      p.gallery.forEach((imgUrl, idx) => {
        subStmts.push(
          db
            .prepare('INSERT INTO product_images (product_id, image_url, sort_order, is_primary) VALUES (?, ?, ?, ?)')
            .bind(productId, imgUrl, idx, idx === 0 ? 1 : 0)
        );
      });
      p.variants.forEach((v) => {
        subStmts.push(
          db
            .prepare(
              'INSERT INTO product_variants (product_id, name, option_value, price_delta, stock_quantity, sku_suffix) VALUES (?, ?, ?, ?, ?, ?)'
            )
            .bind(productId, v.name, v.option_value, v.price_delta, v.stock_quantity, v.sku_suffix)
        );
      });
      if (subStmts.length > 0) {
        await db.batch(subStmts);
      }
    }
  }

  const secRow = await db.prepare('SELECT COUNT(*) as cnt FROM homepage_sections').first<{ cnt: number }>();
  if ((secRow?.cnt || 0) === 0) {
    await db.batch([
      db
        .prepare('INSERT OR IGNORE INTO homepage_sections (section_key, title, subtitle, content_json, sort_order, is_visible) VALUES (?, ?, ?, ?, ?, ?)')
        .bind(
          'hero',
          'مجسمات مصممة لتدوم وتخطف الأنظار',
          'تشكيلة منتقاة من مجسمات الميكا المتحركة والوحوش السيبرانية والتصميمات البلاستيكية المصنوعة بعناية داخل استوديو 13PlayX.',
          JSON.stringify({
            imageUrl: '/src/assets/images/hero_collectibles_showcase_1795778960306.jpg',
            primaryCtaLabel: 'تسوق الآن',
            primaryCtaLink: '/shop',
            secondaryCtaLabel: 'استكشف المنتجات',
            secondaryCtaLink: '/shop?sort=best_selling',
            kicker: 'إصدارات 13PlayX الخاصة',
          }),
          1,
          1
        ),
      db
        .prepare('INSERT OR IGNORE INTO homepage_sections (section_key, title, subtitle, content_json, sort_order, is_visible) VALUES (?, ?, ?, ?, ?, ?)')
        .bind(
          'categories',
          'تسوق حسب القسم',
          'اختر من بين خطوط إنتاج متنوعة تشمل الميكا، الوحوش السيبرانية، والفينيل الفني.',
          JSON.stringify({ maxItems: 4 }),
          2,
          1
        ),
      db
        .prepare('INSERT OR IGNORE INTO homepage_sections (section_key, title, subtitle, content_json, sort_order, is_visible) VALUES (?, ?, ?, ?, ?, ?)')
        .bind('new_arrivals', 'وصل حديثًا', 'أحدث الإصدارات والنماذج المضافة إلى المتجر.', JSON.stringify({ maxItems: 4 }), 3, 1),
      db
        .prepare('INSERT OR IGNORE INTO homepage_sections (section_key, title, subtitle, content_json, sort_order, is_visible) VALUES (?, ?, ?, ?, ?, ?)')
        .bind(
          'promo_banner',
          'تصميم دقيق وجودة تليق بمقتنياتك',
          'استخدم كود PLAY10 عند إتمام الطلب للحصول على خصم 10% على أول طلب داخل مصر.',
          JSON.stringify({
            imageUrl: '/src/assets/images/promo_workshop_banner_1795778963503.jpg',
            ctaLabel: 'تصفح العروض',
            ctaLink: '/shop?onSale=true',
            badgeText: 'إصدار محدود',
          }),
          4,
          1
        ),
      db
        .prepare('INSERT OR IGNORE INTO homepage_sections (section_key, title, subtitle, content_json, sort_order, is_visible) VALUES (?, ?, ?, ?, ?, ?)')
        .bind('best_sellers', 'الأكثر مبيعًا', 'المجسمات الأكثر طلبًا بين العملاء وهواة الاقتناء.', JSON.stringify({ maxItems: 4 }), 5, 1),
      db
        .prepare('INSERT OR IGNORE INTO homepage_sections (section_key, title, subtitle, content_json, sort_order, is_visible) VALUES (?, ?, ?, ?, ?, ?)')
        .bind('featured_products', 'إصدارات مختارة', 'أبرز القطع المميزة من تصميم وتنفيذ فريق 13PlayX.', JSON.stringify({ maxItems: 4 }), 6, 1),
      db
        .prepare('INSERT OR IGNORE INTO homepage_sections (section_key, title, subtitle, content_json, sort_order, is_visible) VALUES (?, ?, ?, ?, ?, ?)')
        .bind(
          'why_13playx',
          'لماذا تختار 13PlayX',
          'نراجع كل مجسم بدقة قبل التغليف والشحن لضمان أفضل تجربة استلام.',
          JSON.stringify({
            items: [
              { title: 'تصميمات أصلية', description: 'مجسمات بتفاصيل حادة وتناسق واضح تضيف لمسة قوية لمكتبك.' },
              { title: 'خامات متينة', description: 'بلاستيك ABS عالي الكثافة مع مفاصل قوية تحافظ على ثبات الوضعية.' },
              { title: 'تغليف آمن للشحن', description: 'علب محمية بفوم داخلي تصل بأمان إلى جميع محافظات مصر.' },
              { title: 'دعم وطلب مباشر', description: 'تواصل فوري عبر واتساب ودفع سهل عبر إنستاباي مع مراجعة سريعة.' },
            ],
          }),
          7,
          1
        ),
      db
        .prepare('INSERT OR IGNORE INTO homepage_sections (section_key, title, subtitle, content_json, sort_order, is_visible) VALUES (?, ?, ?, ?, ?, ?)')
        .bind(
          'newsletter',
          'اشترك في تنبيهات الإصدارات',
          'كن أول من يعرف عند توفر دفعات جديدة وإصدارات محدودة في المتجر.',
          JSON.stringify({ placeholder: 'اكتب بريدك الإلكتروني', buttonLabel: 'اشترك' }),
          8,
          1
        ),
    ]);
  }

  const cmsRow = await db.prepare('SELECT COUNT(*) as cnt FROM cms_pages').first<{ cnt: number }>();
  if ((cmsRow?.cnt || 0) === 0) {
    await db.batch([
      db
        .prepare('INSERT OR IGNORE INTO cms_pages (slug, title, subtitle, body_markdown, hero_image_url) VALUES (?, ?, ?, ?, ?)')
        .bind(
          'about-us',
          'عن 13PlayX',
          'مجسمات وتصميمات بلاستيكية مصنوعة بعناية لهواة الألعاب والعرض المكتبي.',
          `بدأت فكرة 13PlayX بهدف واضح وهو تقديم مجسمات ألعاب وقطع بلاستيكية متقنة تجمع بين قوة الخامة ونظافة التفاصيل وثبات المفاصل.\n\nكل نموذج يمر بمرحلة اختبار ومراجعة دقيقة لحركة المفاصل وتوازن القطع قبل تجهيزه للطلب.\n\nسواء كنت تبحث عن مجسمات ميكا بمقياس 1/12 أو مجسمات فوكسل لمكتب الألعاب، ستجد في 13PlayX قطعًا تمنح مساحتك طابعًا خاصًا.`,
          '/src/assets/images/promo_workshop_banner_1795778963503.jpg'
        ),
      db
        .prepare('INSERT OR IGNORE INTO cms_pages (slug, title, subtitle, body_markdown, hero_image_url) VALUES (?, ?, ?, ?, ?)')
        .bind(
          'contact-us',
          'تواصل معنا',
          'دعم مباشر عبر واتساب والهاتف والبريد الإلكتروني.',
          `هل لديك استفسار عن المقاسات أو حالة طلبك أو التوافر؟\n\nواتساب وهاتف: 01554941515\nالبريد الإلكتروني: support@13playx.com\nساعات العمل: من السبت إلى الخميس، من 10 صباحًا حتى 8 مساءً بتوقيت القاهرة.\n\nيرجى تجهيز رقم الطلب عند التواصل معنا حتى نتمكن من مساعدتك بأسرع وقت.`,
          ''
        ),
      db
        .prepare('INSERT OR IGNORE INTO cms_pages (slug, title, subtitle, body_markdown, hero_image_url) VALUES (?, ?, ?, ?, ?)')
        .bind(
          'privacy-policy',
          'سياسة الخصوصية',
          'كيف نحافظ على سرية بياناتك ومعلومات طلباتك في 13PlayX.',
          `نجمع في 13PlayX البيانات الضرورية فقط لتجهيز وتأكيد وتوصيل طلبك، مثل الاسم ورقم الهاتف وعنوان الشحن وصورة التحويل الاختيارية.\n\nلا نشارك أو نبيع بيانات العملاء لأي جهة خارجية، ويتم مراجعة صور تحويلات إنستاباي من قبل فريق الطلبات المختص فقط.`,
          ''
        ),
      db
        .prepare('INSERT OR IGNORE INTO cms_pages (slug, title, subtitle, body_markdown, hero_image_url) VALUES (?, ?, ?, ?, ?)')
        .bind(
          'terms-conditions',
          'الشروط والأحكام',
          'القواعد المنظمة للطلبات وتأكيد الدفع والأسعار.',
          `جميع الأسعار في متجر 13PlayX معروضة بالجنيه المصري. الطلبات المسجلة عبر إنستاباي تبقى في حالة انتظار تأكيد الدفع حتى تتم مطابقة التحويل من قبل الفريق.\n\nالمنتجات التي تحمل شارة نموذج تجريبي هي عينات أولية قابلة للتعديل من لوحة التحكم، ويتم تحديث المخزون تلقائيًا مع كل طلب مؤكد.`,
          ''
        ),
      db
        .prepare('INSERT OR IGNORE INTO cms_pages (slug, title, subtitle, body_markdown, hero_image_url) VALUES (?, ?, ?, ?, ?)')
        .bind(
          'shipping-policy',
          'سياسة الشحن والتوصيل',
          'شحن سريع وتغليف محمي لجميع محافظات مصر.',
          `يتم تجهيز وشحن الطلبات خلال 24 إلى 48 ساعة عمل بعد تأكيد التحويل أو مراجعة الطلب عبر واتساب.\n\nتتراوح مدة التوصيل بين 2 و4 أيام عمل للقاهرة والجيزة والإسكندرية والدلتا، ومن 3 إلى 5 أيام عمل لمحافظات الصعيد والبحر الأحمر. الطلبات التي تتجاوز 4,000 ج.م تحصل على شحن مجاني تلقائيًا.`,
          ''
        ),
      db
        .prepare('INSERT OR IGNORE INTO cms_pages (slug, title, subtitle, body_markdown, hero_image_url) VALUES (?, ?, ?, ?, ?)')
        .bind(
          'return-policy',
          'سياسة الاستبدال والاسترجاع',
          'فحص سهل واستبدال سريع في حال وجود أي تلف أثناء الشحن.',
          `يرجى فحص الطرد عند الاستلام. في حال وصول أي مجسم بتلف ناتج عن الشحن أو نقص في الملحقات، تواصل معنا عبر واتساب (01554941515) خلال 48 ساعة مع صور واضحة ليتم استبدال القطعة أو رد المبلغ فورًا.\n\nيشترط للاسترجاع أن يكون المنتج غير مستخدم وفي عبوته الأصلية.`,
          ''
        ),
    ]);
  }

  const couponRow = await db.prepare('SELECT COUNT(*) as cnt FROM coupons').first<{ cnt: number }>();
  if ((couponRow?.cnt || 0) === 0) {
    await db
      .prepare('INSERT OR IGNORE INTO coupons (code, discount_type, discount_value, min_order_amount, max_uses, is_active) VALUES (?, ?, ?, ?, ?, ?)')
      .bind('PLAY10', 'percentage', 10, 1000, 100, 1)
      .run();
  }
}
