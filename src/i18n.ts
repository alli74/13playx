export type Lang = 'ar' | 'en';

export const GOVERNORATE_LABELS: Record<string, { ar: string; en: string }> = {
  Cairo: { ar: 'القاهرة', en: 'Cairo' },
  Giza: { ar: 'الجيزة', en: 'Giza' },
  Alexandria: { ar: 'الإسكندرية', en: 'Alexandria' },
  Qalyubia: { ar: 'القليوبية', en: 'Qalyubia' },
  Sharqia: { ar: 'الشرقية', en: 'Sharqia' },
  Dakahlia: { ar: 'الدقهلية', en: 'Dakahlia' },
  Gharbia: { ar: 'الغربية', en: 'Gharbia' },
  Monufia: { ar: 'المنوفية', en: 'Monufia' },
  Beheira: { ar: 'البحيرة', en: 'Beheira' },
  'Port Said': { ar: 'بورسعيد', en: 'Port Said' },
  Suez: { ar: 'السويس', en: 'Suez' },
  Ismailia: { ar: 'الإسماعيلية', en: 'Ismailia' },
  Fayoum: { ar: 'الفيوم', en: 'Fayoum' },
  'Beni Suef': { ar: 'بني سويف', en: 'Beni Suef' },
  Minya: { ar: 'المنيا', en: 'Minya' },
  Assiut: { ar: 'أسيوط', en: 'Assiut' },
  Sohag: { ar: 'سوهاج', en: 'Sohag' },
  Qena: { ar: 'قنا', en: 'Qena' },
  Luxor: { ar: 'الأقصر', en: 'Luxor' },
  Aswan: { ar: 'أسوان', en: 'Aswan' },
  'Red Sea': { ar: 'البحر الأحمر', en: 'Red Sea' },
  'South Sinai': { ar: 'جنوب سيناء', en: 'South Sinai' },
  Matrouh: { ar: 'مطروح', en: 'Matrouh' },
};

export function getGovernorateLabel(key: string, lang: Lang): string {
  return GOVERNORATE_LABELS[key]?.[lang] || key;
}

const ORDER_STATUS_LABELS: Record<string, { ar: string; en: string }> = {
  new: { ar: 'طلب جديد', en: 'New Order' },
  pending_payment: { ar: 'بانتظار الدفع', en: 'Pending Payment' },
  payment_pending_verification: { ar: 'بانتظار مراجعة التحويل', en: 'Payment Pending Verification' },
  paid: { ar: 'تم تأكيد الدفع', en: 'Payment Confirmed' },
  processing: { ar: 'تحت التجهيز', en: 'Under Preparation' },
  ready_for_shipping: { ar: 'تم التجهيز', en: 'Prepared & Ready' },
  shipped: { ar: 'وصل لشركة الشحن', en: 'With Shipping Company' },
  delivered: { ar: 'تم التوصيل', en: 'Delivered' },
  cancelled: { ar: 'ملغي', en: 'Cancelled' },
  refunded: { ar: 'مسترجع', en: 'Refunded' },
};

const PAYMENT_STATUS_LABELS: Record<string, { ar: string; en: string }> = {
  pending: { ar: 'معلق', en: 'Pending' },
  pending_verification: { ar: 'بانتظار المراجعة', en: 'Pending Verification' },
  paid: { ar: 'تم التأكيد', en: 'Paid' },
  rejected: { ar: 'مرفوض', en: 'Rejected' },
  refunded: { ar: 'مسترجع', en: 'Refunded' },
};

export function getOrderStatusLabel(status: string, lang: Lang): string {
  return ORDER_STATUS_LABELS[status]?.[lang] || status.replace(/_/g, ' ');
}

export function getPaymentStatusLabel(status: string, lang: Lang): string {
  return PAYMENT_STATUS_LABELS[status]?.[lang] || status.replace(/_/g, ' ');
}

export const TRANSLATIONS = {
  ar: {
    langSwitchBtn: 'EN',
    langSwitchAria: 'التبديل إلى اللغة الإنجليزية',
    currency: 'ج.م',
    unableToLoadStore: 'تعذر تحميل بيانات المتجر',
    retry: 'إعادة المحاولة',
    navHome: 'الرئيسية',
    navShop: 'المنتجات',
    navNewArrivals: 'وصل حديثًا',
    navBestSellers: 'الأكثر مبيعًا',
    navAbout: 'من نحن',
    navTrackOrder: 'تتبع الطلب',
    navWishlist: 'المفضلة',
    navCategories: 'الأقسام',
    navAdmin: 'الإدارة',
    cart: 'السلة',
    searchPlaceholder: 'ابحث عن مجسم أو منتج أو كود...',
    searchBtn: 'بحث',
    demoNotice: 'المنتجات المعروضة حاليًا هي نماذج أولية ويمكن تعديلها أو حذفها بالكامل من لوحة التحكم.',
    viewAllCatalog: 'تصفح كل المنتجات',
    explore: 'استكشف',
    shopNew: 'أحدث الإصدارات',
    viewBestSellers: 'عرض الأكثر مبيعًا',
    shopAll: 'كل المنتجات',
    subscribeBtn: 'اشترك',
    subscribing: 'جاري الاشتراك...',
    joined: 'تم الاشتراك',
    newsletterSuccess: 'تم تسجيل بريدك الإلكتروني في قائمة الإصدارات الجديدة.',
    newsletterFail: 'تعذر إتمام الاشتراك حاليًا.',
    emailPlaceholder: 'اكتب بريدك الإلكتروني',
    add: 'أضف للسلة',
    soldOut: 'نفذت الكمية',
    savePct: 'خصم',
    statusOutOfStock: 'غير متوفر',
    statusLimited: 'كمية محدودة',
    statusBestSeller: 'الأكثر مبيعًا',
    statusNewArrival: 'جديد',
    statusDemo: 'نموذج تجريبي',
    collectibleFallback: 'مجسم',
    addedToCartTitle: 'تمت الإضافة إلى السلة',
    viewCartBtn: 'عرض السلة',
    addedToCartPrefix: 'تمت إضافة',
    addedToCartSuffix: 'إلى السلة.',
    outOfStockError: 'هذا المنتج غير متوفر حاليًا.',
    removedFromWishlist: 'تمت الإزالة من المفضلة.',
    savedToWishlist: 'تم الحفظ في المفضلة.',
    catalogTitle: 'كل المنتجات',
    catalogCrumb: 'المنتجات',
    showingResults: 'عرض',
    editionsSingular: 'منتج',
    editionsPlural: 'منتجات',
    filters: 'تصفية',
    filterCatalog: 'تصفية المنتجات',
    searchCatalogLabel: 'بحث في المتجر',
    searchInputPlaceholder: 'الاسم أو الكود...',
    categoryLabel: 'التصنيف',
    allCollections: 'كل التصنيفات',
    priceRangeLabel: 'نطاق السعر (ج.م)',
    minPrice: 'من',
    maxPrice: 'إلى',
    highlightsLabel: 'حالة المنتج',
    inStockOnly: 'المتوفر فقط',
    newArrivalsFilter: 'وصل حديثًا',
    bestSellersFilter: 'الأكثر مبيعًا',
    onSaleFilter: 'عروض وخصومات',
    resetFilters: 'إعادة ضبط الفلاتر',
    sortNewest: 'الترتيب: الأحدث',
    sortOldest: 'الترتيب: الأقدم',
    sortPriceAsc: 'السعر: من الأقل للأعلى',
    sortPriceDesc: 'السعر: من الأعلى للأقل',
    sortBestSelling: 'الأكثر مبيعًا',
    sortPopular: 'الأكثر مشاهدة',
    noProductsFound: 'لا توجد منتجات مطابقة لبحثك',
    noProductsSub: 'جرب تغيير الفلاتر أو مسح البحث لعرض باقي المنتجات.',
    productNotFound: 'المنتج غير موجود',
    productNotFoundSub: 'قد يكون هذا المنتج مخفيًا أو تم حذفه من المتجر.',
    backToCatalog: 'العودة للمنتجات',
    inStockCount: 'متوفر في المخزون',
    availableUnit: 'قطعة',
    lowStockLeft: 'كمية محدودة المتبقي:',
    addToCart: 'إضافة إلى السلة',
    buyNow: 'اشتري الآن',
    askWhatsapp: 'استفسر عبر واتساب',
    deliveryEstimateDefault: 'توصيل خلال 2–4 أيام عمل',
    deliveryWindowLabel: 'مدة التوصيل:',
    trustVerification: 'دفع آمن عبر إنستاباي أو تأكيد مباشر عبر واتساب',
    tabDescription: 'التفاصيل',
    tabSpecs: 'المواصفات',
    tabShipping: 'الشحن والاسترجاع',
    tagsLabel: 'الوسوم:',
    dimensionsLabel: 'الأبعاد',
    materialsLabel: 'الخامات',
    careLabel: 'طريقة العناية',
    freeShippingLabel: 'الشحن المجاني:',
    freeShippingRulePrefix: 'الطلبات التي تتجاوز',
    freeShippingRuleSuffix: 'تحصل على شحن مجاني تلقائيًا لجميع المحافظات.',
    collectorProtectionLabel: 'ضمان الاستلام:',
    collectorProtectionText: 'يتم تغليف كل مجسم بعناية لحمايته أثناء الشحن. في حال وجود أي تلف عند الاستلام تواصل معنا عبر واتساب خلال 48 ساعة.',
    youMayAlsoLike: 'منتجات قد تعجبك',
    shoppingCartTitle: 'سلة المشتريات',
    cartEmptyTitle: 'سلة المشتريات فارغة',
    cartEmptySub: 'أضف المجسمات والتصميمات التي تعجبك لتبدأ طلبك.',
    browseCatalogBtn: 'تصفح المنتجات',
    freeShippingUnlocked: 'طلبك مؤهل للشحن المجاني.',
    addMoreForFreePrefix: 'أضف منتجات بقيمة',
    addMoreForFreeSuffix: 'للحصول على شحن مجاني.',
    subtotalLabel: 'المجموع الفرعي',
    shippingNoteAtCheckout: 'يتم حساب تكلفة الشحن حسب المحافظة وتطبيق الكوبونات في صفحة الدفع.',
    proceedCheckout: 'إتمام الطلب',
    eachLabel: 'للقطعة',
    checkoutTitle: 'إتمام الطلب',
    checkoutSub: 'خطوة واحدة سريعة بدون الحاجة لإنشاء حساب.',
    step1Title: '1. بيانات العميل والعنوان',
    fullNameLabel: 'الاسم بالكامل *',
    fullNamePlaceholder: 'مثال: عمر خالد',
    phoneLabel: 'رقم الهاتف *',
    whatsappLabel: 'رقم الواتساب',
    whatsappPlaceholder: 'نفس رقم الهاتف إذا تُرك فارغًا',
    governorateLabel: 'المحافظة *',
    cityLabel: 'المدينة أو المنطقة *',
    cityPlaceholder: 'مثال: مدينة نصر / التجمع',
    addressLabel: 'العنوان بالتفصيل *',
    addressPlaceholder: 'الشارع، رقم العمارة، الدور، الشقة',
    notesLabel: 'ملاحظات إضافية (اختياري)',
    notesPlaceholder: 'أوقات التوصيل المفضلة أو علامة مميزة',
    step2Title: '2. طريقة الدفع',
    instapayTitle: 'تحويل إنستاباي (InstaPay)',
    instapaySub: 'حوّل المبلغ وارفع صورة الإيصال للمراجعة',
    whatsappOrderTitle: 'الطلب عبر واتساب',
    whatsappOrderSub: 'إرسال تفاصيل الطلب مباشرة على واتساب',
    transferExactAmount: 'المبلغ المطلوب تحويله عبر إنستاباي',
    accountHolderLabel: 'اسم صاحب الحساب',
    instapayNumberLabel: 'رقم الهاتف المسجل على إنستاباي',
    copyNumber: 'نسخ الرقم',
    copied: 'تم النسخ',
    numberCopiedToast: 'تم نسخ رقم إنستاباي.',
    copyManuallyToast: 'انسخ الرقم يدويًا:',
    instapayInstruction: 'يرجى تحويل المبلغ الإجمالي الموضح أعلاه إلى الحساب المذكور، ثم إدخال رقم العملية أو رفع صورة التحويل. سيتم تسجيل الطلب بحالة بانتظار تأكيد الدفع حتى تتم المراجعة.',
    transactionRefLabel: 'رقم العملية أو المرجع',
    uploadProofLabel: 'رفع صورة إثبات التحويل',
    chooseImage: 'اختر صورة',
    uploading: 'جاري الرفع...',
    proofUploaded: 'تم رفع الإثبات',
    proofUploadedToast: 'تم رفع صورة التحويل بنجاح.',
    proofAttached: 'تم إرفاق صورة التحويل',
    removeBtn: 'حذف',
    whatsappMethodTitle: 'تأكيد الطلب مباشرة عبر واتساب',
    whatsappMethodDesc: 'عند إتمام الطلب يتم حفظ رقم طلبك في النظام وفتح محادثة واتساب برسالة جاهزة تحتوي على بياناتك والمنتجات والإجمالي.',
    enterInstapayRefError: 'يرجى إدخال رقم عملية إنستاباي أو رفع صورة التحويل.',
    whatsappOpenHint: 'تم حفظ الطلب، اضغط على زر واتساب لإرسال التفاصيل.',
    orderSummaryTitle: 'ملخص الطلب',
    qtyShort: 'الكمية',
    discountCouponLabel: 'كود الخصم',
    couponPlaceholder: 'أدخل الكود مثل PLAY10',
    applyCoupon: 'تطبيق',
    appliedCouponText: 'الكود المطبق:',
    couponAppliedToast: 'تم تطبيق الكوبون',
    productsSubtotal: 'إجمالي المنتجات',
    couponDiscount: 'قيمة الخصم',
    shippingLabel: 'الشحن',
    freeLabel: 'مجاني',
    totalAmountLabel: 'الإجمالي المطلوب',
    submitInstapayOrder: 'إرسال الطلب للمراجعة',
    submitWhatsappOrder: 'تأكيد الطلب وفتح واتساب',
    processingOrder: 'جاري تسجيل الطلب...',
    serverVerifiedNote: 'يتم التحقق من الأسعار والمخزون تلقائيًا عند تسجيل الطلب',
    orderRefPrefix: 'رقم الطلب:',
    orderPendingTitle: 'تم استلام طلبك وبانتظار مراجعة التحويل',
    orderRecordedTitle: 'تم تسجيل طلبك بنجاح',
    orderPendingDesc: 'شكرًا لك! سيقوم فريقنا بمراجعة صورة التحويل ورقم العملية يدويًا لتأكيد الدفع وتجهيز الشحنة.',
    orderRecordedDesc: 'تم حفظ طلبك بنجاح. يمكنك متابعة الطلب أو إرسال التفاصيل عبر واتساب من الزر بالأسفل.',
    customerLabel: 'العميل',
    deliveryAddressLabel: 'عنوان التوصيل',
    paymentMethodLabel: 'طريقة الدفع',
    orderStatusLabel: 'حالة الطلب',
    itemsOrderedTitle: 'المنتجات المطلوبة',
    followUpWhatsapp: 'متابعة الطلب عبر واتساب',
    continueShopping: 'متابعة التسوق',
    trackTitle: 'تتبع طلبك',
    trackSub: 'أدخل رقم الطلب ورقم الهاتف المستخدم عند الشراء.',
    orderIdPlaceholder: 'رقم الطلب مثل 13PX-26123456',
    phonePlaceholder: 'رقم الهاتف',
    checkStatusBtn: 'عرض حالة الطلب',
    checkingStatus: 'جاري البحث...',
    statusPrefix: 'الحالة:',
    totalShortLabel: 'الإجمالي',
    paymentPrefix: 'الدفع:',
    destinationPrefix: 'العنوان:',
    wishlistTitle: 'قائمة المفضلة',
    savedItemsCount: 'منتج محفوظ',
    wishlistEmptyTitle: 'قائمة المفضلة فارغة',
    wishlistEmptySub: 'اضغط على أيقونة القلب في أي منتج لحفظه هنا والرجوع إليه لاحقًا.',
    pageNotFound: 'الصفحة غير موجودة',
    backHome: 'العودة للرئيسية',
    footerCollections: 'الأقسام',
    footerCare: 'خدمة العملاء',
    footerAboutTitle: 'عن 13PlayX',
    footerTrack: 'تتبع الطلب',
    footerShipping: 'الشحن والتوصيل',
    footerReturns: 'الاستبدال والاسترجاع',
    footerContact: 'تواصل معنا',
    footerAbout: 'من نحن',
    footerPrivacy: 'سياسة الخصوصية',
    footerTerms: 'الشروط والأحكام',
    footerWhatsappBtn: 'تواصل عبر واتساب',
    footerDescDefault: 'متجر 13PlayX لتصميم وبيع المجسمات والمنتجات البلاستيكية بتفاصيل دقيقة وجودة عالية.',
    allRights: 'جميع الحقوق محفوظة.',
    // Admin translations
    adminTitle: 'إدارة 13PlayX',
    adminSub: 'لوحة التحكم',
    adminSignOut: 'تسجيل الخروج',
    adminViewStore: 'عرض المتجر',
    adminOverview: 'نظرة عامة',
    adminOrders: 'الطلبات',
    adminTracking: 'تتبع الطلبات',
    adminProducts: 'المنتجات',
    adminCategories: 'التصنيفات',
    adminInventory: 'المخزون',
    adminCustomers: 'العملاء',
    adminCoupons: 'العروض والكوبونات',
    adminHomepage: 'تعديل الرئيسية',
    adminCms: 'صفحات المحتوى',
    adminReports: 'التقارير والتصدير',
    adminSettings: 'إعدادات المتجر',
    adminUsers: 'المستخدمون والصلاحيات',
    adminNotifications: 'الإشعارات',
    adminMarkAllRead: 'تحديد الكل كمقروء',
    adminNoNotifications: 'لا توجد إشعارات جديدة.',
    adminSecurityCheck: 'جاري التحقق من حالة الأمان...',
    adminFirstSetupNotice: 'إعداد الأمان لأول مرة: قم بإنشاء حساب المدير العام الرئيسي لمتجر 13PlayX.',
    adminNameLabel: 'اسم المسؤول',
    adminEmailLabel: 'البريد الإلكتروني',
    adminPasswordLabel: 'كلمة المرور (6 أحرف على الأقل)',
    adminPasscodeLabel: 'كلمة المرور أو رمز الدخول',
    adminClaimBtn: 'إنشاء حساب المدير العام',
    adminClaimingBtn: 'جاري إنشاء الحساب...',
    adminEnvPasscodeHint: 'سجل الدخول ببريد الإدارة وكلمة المرور أو برمز الدخول المخصص للخادم.',
    adminSignInBtn: 'دخول لوحة التحكم',
    adminSigningInBtn: 'جاري تسجيل الدخول...',
    adminBackStore: 'العودة إلى متجر 13PlayX',
    trackStepConfirmed: 'استلام الطلب',
    trackStepProcessing: 'تحت التجهيز',
    trackStepPrepared: 'تم التجهيز',
    trackStepShipped: 'وصل لشركة الشحن',
    trackStepDelivered: 'تم التوصيل',
    trackCarrierLabel: 'شركة الشحن',
    trackWaybillLabel: 'رقم البوليصة / التتبع',
    trackUpdateNoteLabel: 'ملاحظة التتبع',
    trackTimelineTitle: 'سجل مراحل الطلب',
    trackOrderDateLabel: 'تاريخ الطلب',
    trackCopyCode: 'نسخ الكود',
    trackCodeCopied: 'تم نسخ رقم التتبع.',
    trackNeedHelp: 'هل لديك استفسار عن الشحنة؟',
    trackThisOrderBtn: 'تتبع حالة الطلب',
    customOrderHint: 'تجهيز خاص بإضافة صوتك، مع ديبوزيت 50% لبدء التنفيذ.',
    customNoticeKicker: 'قطعة تُصنع خصيصًا لك',
    customNoticeTitle: 'ملاحظة قبل المتابعة',
    customNoticeBody: 'تُجهز كل قطعة خصيصًا لك مع إضافة صوتك الخاص. يتطلب بدء التنفيذ تأكيد ديبوزيت 50% فقط والباقي عند الاستلام.',
    customNoticePoint1Title: 'تنفيذ خاص حسب طلبك',
    customNoticePoint1Desc: 'تجهيز فردي وتفاصيل مخصصة لك.',
    customNoticePoint2Title: 'إضافة صوتك الخاص',
    customNoticePoint2Desc: 'دمج تسجيلك الصوتي بجودة نقية.',
    customNoticePoint3Title: 'ديبوزيت 50% لبدء التنفيذ',
    customNoticePoint3Desc: '50% للتأكيد والباقي عند التسليم.',
    customNoticeDepositLabel: 'المقدم لبدء الطلب (50%)',
    customNoticeRemainingLabel: 'المتبقي عند الاستلام (50%)',
    customNoticeTotalLabel: 'إجمالي الطلب',
    customNoticeContinueWa: 'فهمت، المتابعة إلى واتساب',
    customNoticeConfirmOrder: 'تأكيد الأوردر الآن',
    customNoticeBack: 'رجوع',
    checkoutDepositTitle: 'صناعة خاصة بصوتك وديبوزيت 50%',
    checkoutDepositSub: 'يبدأ التنفيذ فور تأكيد ديبوزيت 50%.',
    instapayDepositOption: 'المقدم المطلوب لبدء التنفيذ (50%)',
    instapayFullTotalOption: 'أو إجمالي الطلب بالكامل',
    instapayDepositHint: 'يمكنك تحويل قيمة الديبوزيت (50%) أو المبلغ كاملًا عبر إنستاباي لبدء تنفيذ طلبك الخاص.',
    whatsappReadyToSendBtn: 'إرسال الطلب الآن عبر واتساب',
    searchSuggestionsTitle: 'اقتراحات الكلمات والحروف',
    searchProductsTitle: 'المنتجات المقترحة',
    searchTrendingTitle: 'عمليات بحث رائجة',
    searchRecentTitle: 'بحثت عنه مؤخرًا',
    searchClearRecent: 'مسح السجل',
    searchQuickCollections: 'أقسام سريعة',
    searchViewAllResults: 'عرض كل النتائج في المتجر',
    searchNoResultsTitle: 'لم نجد نتائج مطابقة تمامًا',
    searchNoResultsSub: 'جرب كتابة حروف أخرى أو اختر من الاقتراحات الجاهزة.',
    searchMatchesCount: 'نتائج مطابقة',
    searchShortcutHint: 'اضغط Enter لعرض الكل أو Esc للإغلاق',
    searchTabCompleteHint: 'Tab للإكمال',
    searchQuickAdd: 'أضف',
    reportModalTitle: 'تقرير تفاصيل الطلب والباركود (PDF)',
    reportBtnLabel: 'تقرير PDF وباركود',
    reportDownloadPdf: 'تحميل ملف PDF',
    reportGeneratingPdf: 'جاري تجهيز PDF...',
    reportPrintBtn: 'طباعة مباشرة',
    reportSendStoreWa: 'تصدير PDF وإرسال لواتساب المتجر',
    reportSendCustomerWa: 'تصدير PDF وإرسال لواتساب العميل',
    reportQrHint: 'امسح الكود لعرض كل تفاصيل الطلب والتتبع',
    reportBarcodeHint: 'باركود رقم الطلب',
    reportOfficialLabel: 'تقرير تفاصيل الطلب الرسمي',
    reportCustomerSection: 'بيانات العميل والتوصيل',
    reportOrderSection: 'بيانات الطلب والشحن',
    reportItemsSection: 'تفاصيل المنتجات المطلوبة',
    reportItemCol: 'المنتج والمواصفة',
    reportPriceCol: 'سعر الوحدة',
    reportQtyCol: 'الكمية',
    reportTotalCol: 'الإجمالي',
    reportSignatureStudio: 'تأكيد التجهيز والمراجعة',
    reportSignatureCourier: 'توقيع الاستلام / الشحن',
    reportPdfReadyToast: 'تم تحميل تقرير الطلب PDF بنجاح.',
    copyOrderNumber: 'نسخ رقم الطلب',
    orderNumberCopied: 'تم نسخ رقم الطلب بنجاح.',
    pdfArrivedBadge: 'وصل ملف PDF',
    paymentPlanTitle: 'اختر خطة الدفع المناسبة لك',
    paymentPlanDepositTitle: 'دفع ديبوزيت 50%',
    paymentPlanDepositSub: 'لبدء التنفيذ بصوتك والباقي عند الاستلام',
    paymentPlanFullTitle: 'دفع المبلغ كاملًا (100%)',
    paymentPlanFullSub: 'سداد المبلغ كاملًا الآن بدون متبقي عند الاستلام',
    amountDueNowLabel: 'المطلوب دفعه الآن',
    remainingOnDeliveryZero: 'لا يوجد (مدفوع بالكامل)',
    instapayFullHint: 'قم بتحويل المبلغ كاملًا عبر إنستاباي لبدء تنفيذ طلبك مباشرة بدون أي متبقي عند الاستلام.',
    checkoutPaymentPlanNote: 'يمكنك اختيار دفع ديبوزيت 50% لبدء التنفيذ أو دفع المبلغ كاملًا الآن.',
    deleteOrderBtn: 'حذف',
    deleteOrderConfirmTitle: 'حذف الطلب نهائيًا (للمالك فقط)',
    deleteIncompleteDesc: 'سيتم حذف هذا الطلب غير المكتمل نهائيًا من النظام وإعادة الكميات للمخزون.',
    deleteCompletedTestDesc: 'هذا الطلب حالته مكتملة. إذا كنت أنشأته للتجربة فقط، أكد أدناه لحذفه نهائيًا.',
    confirmIsTestOrderLabel: 'أؤكد أنني أنشأت هذا الطلب كتجربة وأريد حذفه نهائيًا',
    confirmDeleteAction: 'نعم، احذف نهائيًا',
    orderDeletedToast: 'تم حذف الطلب نهائيًا وإرجاع المخزون.',
    filterIncompleteOrders: 'غير مكتملة / بانتظار التأكيد',
    instapayScanOrOpen: 'تحويل سريع بالباركود أو الرابط المباشر',
    instapayHandleLabel: 'عنوان الدفع (IPA)',
    instapayOpenLinkBtn: 'اضغط للدفع مباشرة عبر InstaPay',
    instapayCopyHandleBtn: 'نسخ العنوان',
    instapayHandleCopiedToast: 'تم نسخ عنوان إنستاباي.',
    instapayQrHint: 'امسح الكود من تطبيق InstaPay أو اضغط على زر الدفع المباشر للتحويل فورًا.',
  },
  en: {
    langSwitchBtn: 'عربي',
    langSwitchAria: 'Switch to Arabic',
    currency: 'EGP',
    unableToLoadStore: 'Unable to load storefront',
    retry: 'Retry',
    navHome: 'Home',
    navShop: 'Shop',
    navNewArrivals: 'New Arrivals',
    navBestSellers: 'Best Sellers',
    navAbout: 'About',
    navTrackOrder: 'Track Order',
    navWishlist: 'Wishlist',
    navCategories: 'Categories',
    navAdmin: 'Admin',
    cart: 'Cart',
    searchPlaceholder: 'Search figures, models, SKUs...',
    searchBtn: 'Search',
    demoNotice: 'Items labeled Demo Preview are sample catalog items and can be edited or removed anytime from the Admin Dashboard.',
    viewAllCatalog: 'View All Catalog',
    explore: 'Explore',
    shopNew: 'Shop New',
    viewBestSellers: 'View Best Sellers',
    shopAll: 'Shop All',
    subscribeBtn: 'Subscribe',
    subscribing: 'Joining...',
    joined: 'Joined',
    newsletterSuccess: 'Subscribed to 13PlayX drop notifications.',
    newsletterFail: 'Subscription failed.',
    emailPlaceholder: 'Enter your email address',
    add: 'Add',
    soldOut: 'Sold Out',
    savePct: 'Save',
    statusOutOfStock: 'Out of Stock',
    statusLimited: 'Limited Stock',
    statusBestSeller: 'Best Seller',
    statusNewArrival: 'New Arrival',
    statusDemo: 'Demo Preview',
    collectibleFallback: 'Collectible',
    addedToCartTitle: 'Added to cart',
    viewCartBtn: 'View Cart',
    addedToCartPrefix: 'Added',
    addedToCartSuffix: 'to cart.',
    outOfStockError: 'This item is currently out of stock.',
    removedFromWishlist: 'Removed from wishlist.',
    savedToWishlist: 'Saved to wishlist.',
    catalogTitle: 'Collector Catalog',
    catalogCrumb: 'Catalog',
    showingResults: 'Showing',
    editionsSingular: 'edition',
    editionsPlural: 'editions',
    filters: 'Filters',
    filterCatalog: 'Filter Catalog',
    searchCatalogLabel: 'Search Catalog',
    searchInputPlaceholder: 'Name, SKU, tag...',
    categoryLabel: 'Category',
    allCollections: 'All Collections',
    priceRangeLabel: 'Price Range (EGP)',
    minPrice: 'Min',
    maxPrice: 'Max',
    highlightsLabel: 'Collection Highlights',
    inStockOnly: 'In Stock Only',
    newArrivalsFilter: 'New Arrivals',
    bestSellersFilter: 'Best Sellers',
    onSaleFilter: 'On Sale / Discounted',
    resetFilters: 'Reset All Filters',
    sortNewest: 'Sort: Newest',
    sortOldest: 'Sort: Oldest',
    sortPriceAsc: 'Price: Low to High',
    sortPriceDesc: 'Price: High to Low',
    sortBestSelling: 'Best Selling',
    sortPopular: 'Most Popular',
    noProductsFound: 'No matching collectibles found',
    noProductsSub: 'Try clearing one of your active price, category, or availability filters.',
    productNotFound: 'Product not found',
    productNotFoundSub: 'This collectible may have been hidden or removed from the catalog.',
    backToCatalog: 'Back to Catalog',
    inStockCount: 'In Stock',
    availableUnit: 'available',
    lowStockLeft: 'Low Stock, remaining:',
    addToCart: 'Add to Cart',
    buyNow: 'Buy Now',
    askWhatsapp: 'Ask on WhatsApp',
    deliveryEstimateDefault: '2–4 business days across Egypt',
    deliveryWindowLabel: 'Delivery:',
    trustVerification: 'InstaPay verification or direct WhatsApp support',
    tabDescription: 'Overview',
    tabSpecs: 'Specs',
    tabShipping: 'Shipping & Returns',
    tagsLabel: 'Tags:',
    dimensionsLabel: 'Dimensions',
    materialsLabel: 'Materials',
    careLabel: 'Care Instructions',
    freeShippingLabel: 'Free Shipping:',
    freeShippingRulePrefix: 'Orders over',
    freeShippingRuleSuffix: 'qualify automatically for free nationwide shipping.',
    collectorProtectionLabel: 'Collector Protection:',
    collectorProtectionText: 'Every figure is packed in protective foam inserts. Report any transit damage within 48 hours via WhatsApp for replacement.',
    youMayAlsoLike: 'You May Also Like',
    shoppingCartTitle: 'Shopping Cart',
    cartEmptyTitle: 'Your cart is empty',
    cartEmptySub: 'Explore precision-molded figures and collectibles to start building your display.',
    browseCatalogBtn: 'Browse Catalog',
    freeShippingUnlocked: 'Your order qualifies for Free Shipping across Egypt.',
    addMoreForFreePrefix: 'Add',
    addMoreForFreeSuffix: 'more for free shipping.',
    subtotalLabel: 'Subtotal',
    shippingNoteAtCheckout: 'Shipping fee by governorate and discount codes calculated at checkout.',
    proceedCheckout: 'Proceed to Checkout',
    eachLabel: 'each',
    checkoutTitle: 'Checkout',
    checkoutSub: 'Fast guest checkout, no account required.',
    step1Title: '1. Shipping & Contact Information',
    fullNameLabel: 'Full Name *',
    fullNamePlaceholder: 'e.g. Omar Khaled',
    phoneLabel: 'Phone Number *',
    whatsappLabel: 'WhatsApp Number',
    whatsappPlaceholder: 'Same as phone if empty',
    governorateLabel: 'Governorate *',
    cityLabel: 'City / Area *',
    cityPlaceholder: 'e.g. New Cairo / Nasr City',
    addressLabel: 'Detailed Street Address *',
    addressPlaceholder: 'Street, building number, floor, apartment',
    notesLabel: 'Additional Notes (Optional)',
    notesPlaceholder: 'Delivery timing preference or landmark',
    step2Title: '2. Payment Method',
    instapayTitle: 'InstaPay Transfer',
    instapaySub: 'Transfer and upload proof for verification',
    whatsappOrderTitle: 'WhatsApp Order',
    whatsappOrderSub: 'Complete and confirm directly on WhatsApp',
    transferExactAmount: 'Transfer Exact Amount via InstaPay',
    accountHolderLabel: 'Account Holder Name',
    instapayNumberLabel: 'InstaPay Registered Phone Number',
    copyNumber: 'Copy Number',
    copied: 'Copied',
    numberCopiedToast: 'InstaPay number copied.',
    copyManuallyToast: 'Copy manually:',
    instapayInstruction: 'Please transfer the exact total shown above to the InstaPay account listed. Your order will be recorded as Payment Pending Verification until our team confirms receipt.',
    transactionRefLabel: 'Transaction Reference / Number',
    uploadProofLabel: 'Upload Transfer Proof Screenshot',
    chooseImage: 'Choose Image',
    uploading: 'Uploading...',
    proofUploaded: 'Proof Uploaded',
    proofUploadedToast: 'Transfer proof uploaded.',
    proofAttached: 'Transfer receipt attached',
    removeBtn: 'Remove',
    whatsappMethodTitle: 'Direct WhatsApp Order Confirmation',
    whatsappMethodDesc: 'Submitting this order saves your unique Order ID in our system and opens WhatsApp with a pre-filled summary of your items, address, and total.',
    enterInstapayRefError: 'Please enter your InstaPay transaction reference or upload the transfer screenshot.',
    whatsappOpenHint: 'Order saved! Click the WhatsApp button on confirmation page to send details.',
    orderSummaryTitle: 'Order Summary',
    qtyShort: 'Qty',
    discountCouponLabel: 'Discount Coupon',
    couponPlaceholder: 'Enter code (e.g. PLAY10)',
    applyCoupon: 'Apply',
    appliedCouponText: 'Applied:',
    couponAppliedToast: 'Coupon applied',
    productsSubtotal: 'Products Subtotal',
    couponDiscount: 'Coupon Discount',
    shippingLabel: 'Shipping',
    freeLabel: 'Free',
    totalAmountLabel: 'Total Amount',
    submitInstapayOrder: 'Submit Order for Verification',
    submitWhatsappOrder: 'Place Order & Open WhatsApp',
    processingOrder: 'Processing Order...',
    serverVerifiedNote: 'Prices and stock verified in real time on server',
    orderRefPrefix: 'Order Reference:',
    orderPendingTitle: 'Order Received, Payment Pending Verification',
    orderRecordedTitle: 'Order Recorded Successfully',
    orderPendingDesc: 'Thank you! Our team will manually verify your InstaPay transfer against your reference or screenshot before dispatching your shipment.',
    orderRecordedDesc: 'Your order is saved. Use the WhatsApp button below if the chat window did not open automatically.',
    customerLabel: 'Customer',
    deliveryAddressLabel: 'Delivery Address',
    paymentMethodLabel: 'Payment Method',
    orderStatusLabel: 'Order Status',
    itemsOrderedTitle: 'Items Ordered',
    followUpWhatsapp: 'Follow Up on WhatsApp',
    continueShopping: 'Continue Shopping',
    trackTitle: 'Track Your Order',
    trackSub: 'Enter your 13PlayX order number and checkout phone number.',
    orderIdPlaceholder: 'Order ID (e.g. 13PX-26123456)',
    phonePlaceholder: 'Phone Number',
    checkStatusBtn: 'Check Order Status',
    checkingStatus: 'Checking Status...',
    statusPrefix: 'Status:',
    totalShortLabel: 'Total',
    paymentPrefix: 'Payment:',
    destinationPrefix: 'Destination:',
    wishlistTitle: 'Saved Wishlist',
    savedItemsCount: 'saved item(s)',
    wishlistEmptyTitle: 'Your wishlist is empty',
    wishlistEmptySub: 'Tap the heart icon on any collectible to bookmark it here.',
    pageNotFound: 'Page not found',
    backHome: 'Back Home',
    footerCollections: 'Collections',
    footerCare: 'Customer Care',
    footerAboutTitle: '13PlayX Studio',
    footerTrack: 'Track Your Order',
    footerShipping: 'Shipping & Delivery',
    footerReturns: 'Returns & Exchanges',
    footerContact: 'Contact Support',
    footerAbout: 'About Us',
    footerPrivacy: 'Privacy Policy',
    footerTerms: 'Terms & Conditions',
    footerWhatsappBtn: 'WhatsApp Support',
    footerDescDefault: 'Trending Egyptian comedy figurines on wooden audio bases and 3D collectible hero keychains.',
    allRights: 'All rights reserved.',
    adminTitle: '13PlayX Admin',
    adminSub: 'Admin Console',
    adminSignOut: 'Sign Out',
    adminViewStore: 'View Live Store',
    adminOverview: 'Overview',
    adminOrders: 'Orders',
    adminTracking: 'Order Tracking',
    adminProducts: 'Products',
    adminCategories: 'Categories',
    adminInventory: 'Inventory',
    adminCustomers: 'Customers',
    adminCoupons: 'Discounts',
    adminHomepage: 'Homepage Builder',
    adminCms: 'CMS Pages',
    adminReports: 'Reports & CSV',
    adminSettings: 'Store Settings',
    adminUsers: 'Users & Roles',
    adminNotifications: 'Notifications',
    adminMarkAllRead: 'Mark all read',
    adminNoNotifications: 'No notifications yet.',
    adminSecurityCheck: 'Checking security status...',
    adminFirstSetupNotice: 'First-run security setup: claim the initial Super Admin account for your 13PlayX store.',
    adminNameLabel: 'Admin Name',
    adminEmailLabel: 'Admin Email',
    adminPasswordLabel: 'Choose Password (min 6 chars)',
    adminPasscodeLabel: 'Password / Passcode',
    adminClaimBtn: 'Claim Admin Account',
    adminClaimingBtn: 'Creating Super Admin...',
    adminEnvPasscodeHint: 'Sign in with your staff email and password, or enter the configured server passcode.',
    adminSignInBtn: 'Sign In to Dashboard',
    adminSigningInBtn: 'Signing In...',
    adminBackStore: 'Return to 13PlayX Storefront',
    trackStepConfirmed: 'Order Confirmed',
    trackStepProcessing: 'Under Preparation',
    trackStepPrepared: 'Prepared & Ready',
    trackStepShipped: 'With Shipping Company',
    trackStepDelivered: 'Delivered',
    trackCarrierLabel: 'Shipping Company',
    trackWaybillLabel: 'Tracking / Waybill Code',
    trackUpdateNoteLabel: 'Tracking Update',
    trackTimelineTitle: 'Fulfillment Timeline',
    trackOrderDateLabel: 'Order Date',
    trackCopyCode: 'Copy Code',
    trackCodeCopied: 'Tracking code copied.',
    trackNeedHelp: 'Questions about your shipment?',
    trackThisOrderBtn: 'Track Order Status',
    customOrderHint: 'Custom-crafted with your voice recording. 50% deposit starts production.',
    customNoticeKicker: 'Custom-Crafted For You',
    customNoticeTitle: 'Before We Connect',
    customNoticeBody: 'Each piece is custom-made with your personal voice recording. A 50% deposit starts production immediately, with the remaining 50% on delivery.',
    customNoticePoint1Title: 'Made To Order',
    customNoticePoint1Desc: 'Prepared individually for your order.',
    customNoticePoint2Title: 'Personal Voice Integrated',
    customNoticePoint2Desc: 'Clean custom audio embedded inside.',
    customNoticePoint3Title: '50% Deposit Starts Crafting',
    customNoticePoint3Desc: '50% upfront, 50% upon delivery.',
    customNoticeDepositLabel: '50% Deposit Now',
    customNoticeRemainingLabel: 'Remaining on Delivery',
    customNoticeTotalLabel: 'Order Total',
    customNoticeContinueWa: 'Continue to WhatsApp',
    customNoticeConfirmOrder: 'Confirm Order',
    customNoticeBack: 'Back',
    checkoutDepositTitle: 'Custom Voice & 50% Deposit',
    checkoutDepositSub: 'Production starts once the 50% deposit is confirmed.',
    instapayDepositOption: '50% Deposit to Start Production',
    instapayFullTotalOption: 'Or Full Order Total',
    instapayDepositHint: 'You may transfer the 50% deposit or the full amount via InstaPay to begin your custom order.',
    whatsappReadyToSendBtn: 'Send Order on WhatsApp Now',
    searchSuggestionsTitle: 'Keyword & Letter Suggestions',
    searchProductsTitle: 'Matching Products',
    searchTrendingTitle: 'Popular Searches',
    searchRecentTitle: 'Recent Searches',
    searchClearRecent: 'Clear History',
    searchQuickCollections: 'Quick Collections',
    searchViewAllResults: 'View all results in catalog',
    searchNoResultsTitle: 'No exact matches found',
    searchNoResultsSub: 'Try another letter or pick one of the suggested catalog terms.',
    searchMatchesCount: 'matching products',
    searchShortcutHint: 'Press Enter for all results or Esc to close',
    searchTabCompleteHint: 'Tab to complete',
    searchQuickAdd: 'Add',
    reportModalTitle: 'Order PDF Report & Barcode',
    reportBtnLabel: 'PDF Report & Barcode',
    reportDownloadPdf: 'Download PDF',
    reportGeneratingPdf: 'Generating PDF...',
    reportPrintBtn: 'Print Report',
    reportSendStoreWa: 'Export PDF to Store WhatsApp',
    reportSendCustomerWa: 'Export PDF to Customer WhatsApp',
    reportQrHint: 'Scan QR for full order & tracking details',
    reportBarcodeHint: 'Order Reference Barcode',
    reportOfficialLabel: 'Official Order Report',
    reportCustomerSection: 'Customer & Delivery Details',
    reportOrderSection: 'Order, Payment & Fulfillment',
    reportItemsSection: 'Itemized Order Breakdown',
    reportItemCol: 'Product & Option',
    reportPriceCol: 'Unit Price',
    reportQtyCol: 'Qty',
    reportTotalCol: 'Line Total',
    reportSignatureStudio: 'Studio Preparation Check',
    reportSignatureCourier: 'Courier / Handover Signature',
    reportPdfReadyToast: 'Order PDF downloaded.',
    copyOrderNumber: 'Copy Order #',
    orderNumberCopied: 'Order number copied.',
    pdfArrivedBadge: 'PDF Arrived',
    paymentPlanTitle: 'Choose Payment Plan',
    paymentPlanDepositTitle: 'Pay 50% Deposit',
    paymentPlanDepositSub: 'Starts custom production, pay rest on delivery',
    paymentPlanFullTitle: 'Pay Full Amount (100%)',
    paymentPlanFullSub: 'Settle full total now, nothing due on delivery',
    amountDueNowLabel: 'Amount Due Now',
    remainingOnDeliveryZero: '0 (Paid in Full)',
    instapayFullHint: 'Please transfer the full order total via InstaPay to begin crafting immediately with nothing due on delivery.',
    checkoutPaymentPlanNote: 'You can pay a 50% deposit to start crafting or pay the full 100% amount upfront.',
    deleteOrderBtn: 'Delete',
    deleteOrderConfirmTitle: 'Permanent Order Deletion (Owner Only)',
    deleteIncompleteDesc: 'This incomplete order will be permanently deleted and its reserved stock restored.',
    deleteCompletedTestDesc: 'This order is completed. If you created it as a test order, confirm below to delete it permanently.',
    confirmIsTestOrderLabel: 'I confirm this is a test order and want to delete it permanently',
    confirmDeleteAction: 'Yes, Delete Permanently',
    orderDeletedToast: 'Order deleted permanently and stock restored.',
    filterIncompleteOrders: 'Incomplete / Pending',
    instapayScanOrOpen: 'Fast Transfer via QR Code or Direct Link',
    instapayHandleLabel: 'InstaPay Address (IPA)',
    instapayOpenLinkBtn: 'Pay Directly via InstaPay Link',
    instapayCopyHandleBtn: 'Copy Address',
    instapayHandleCopiedToast: 'InstaPay address copied.',
    instapayQrHint: 'Scan this QR code in InstaPay or tap Pay Directly to open the payment link.',
  },
} as const;

export type TranslationKey = keyof typeof TRANSLATIONS.ar;

const SEEDED_EN_SECTIONS: Record<
  string,
  {
    title: string;
    subtitle: string;
    kicker?: string;
    primaryCtaLabel?: string;
    secondaryCtaLabel?: string;
    ctaLabel?: string;
    badgeText?: string;
    placeholder?: string;
    buttonLabel?: string;
    items?: Array<{ title: string; description: string }>;
  }
> = {
  hero: {
    title: 'Trending Egyptian Comedy Figures That Speak',
    subtitle: 'Hand-painted viral Egyptian comedy figurines standing on warm wooden speaker bases — ready with laughs or your own voice.',
    kicker: '13PlayX Studio · Egyptian Editions',
    primaryCtaLabel: 'Shop Figures',
    secondaryCtaLabel: 'Best Sellers',
  },
  categories: {
    title: 'Shop by Collection',
    subtitle: 'Explore Egyptian comedy figurines and 3D superhero keychains.',
  },
  new_arrivals: {
    title: 'New Arrivals',
    subtitle: 'Latest trending Egyptian comedy figurines in the store.',
  },
  promo_banner: {
    title: 'Add Your Own Voice or Favorite Catchphrase',
    subtitle: 'Use code PLAY10 at checkout for 10% off your first order across Egypt.',
    ctaLabel: 'Browse Offers',
    badgeText: 'Custom Voice Base',
  },
  keychains_collection: {
    title: '3D Hero Keychains',
    subtitle: 'Batman, Spider-Man, Iron Man, Deadpool & Hulk in durable 3D PVC with metal rings.',
  },
  best_sellers: {
    title: 'Best Sellers',
    subtitle: 'Most popular Egyptian comedy gifts & 3D keychains right now.',
  },
  featured_products: {
    title: 'Featured Editions',
    subtitle: 'Signature 13PlayX characters with integrated wooden audio bases.',
  },
  why_13playx: {
    title: 'Why 13PlayX',
    subtitle: 'Every figurine and speaker base is checked before packing and shipping.',
    items: [
      { title: 'Viral Egyptian Icons', description: 'Hilarious caricature detailing and hand-painted studio finishes.' },
      { title: 'Wooden Audio Base', description: 'Built-in clear speaker with comedy lines or your own voice recording.' },
      { title: 'Gift-Safe Packaging', description: 'Foam-protected boxes shipped safely across all of Egypt.' },
      { title: 'Fast Direct Ordering', description: '50% deposit via InstaPay or quick confirmation on WhatsApp.' },
    ],
  },
  newsletter: {
    title: 'Join the New Drops List',
    subtitle: 'Be first to know when new characters and 3D keychains arrive.',
    placeholder: 'Enter your email address',
    buttonLabel: 'Subscribe',
  },
};

const SEEDED_EN_CATEGORIES: Record<string, { name: string; description: string }> = {
  'comedy-icons': { name: 'Comedy Icons', description: 'Caricature figurines of beloved Egyptian street & cafe personalities.' },
  'egyptian-home': { name: 'Egyptian Home', description: 'Funniest Egyptian family & neighbor characters with audio bases.' },
  'viral-trends': { name: 'Viral Trends', description: 'Figurines inspired by trending Egyptian social media comedy.' },
  'shaabi-tarab': { name: 'Shaabi & Tarab', description: 'Festive wedding & tarab stage stars on wooden speaker bases.' },
  keychains: { name: 'Keychains', description: 'Premium 3D superhero keychains with metal rings & silicone straps.' },
};

const SEEDED_EN_PRODUCTS: Record<
  string,
  {
    name: string;
    short_description: string;
    full_description: string;
    dimensions: string;
    materials: string;
    care_info: string;
    specifications?: Array<{ label: string; value: string }>;
    tags?: string[];
    variantMap?: Record<string, { name: string; option_value: string }>;
  }
> = {
  'el-meallem-sultan': {
    name: 'El-Meallem Sultan',
    short_description: 'Classic Egyptian cafe boss holding mint tea on a wooden speaker base.',
    full_description:
      'El-Meallem Sultan in his embroidered burgundy vest with his curly mustache and hot mint tea glass, cast in hand-painted resin atop a warm wooden speaker base ready for comedy lines or your custom voice.',
    dimensions: '18 × 10 cm',
    materials: 'Hand-painted resin & natural wood base',
    care_info: 'Wipe gently with a soft dry cloth.',
    specifications: [
      { label: 'Height', value: '18 cm incl. base' },
      { label: 'Base', value: 'Oak wood w/ speaker & button' },
    ],
    tags: ['El-Meallem Sultan', 'Comedy', 'Mint Tea', 'Gift', 'Trending'],
    variantMap: {
      '-STD': { name: 'Audio', option_value: 'Preloaded comedy lines' },
      '-VOC': { name: 'Audio', option_value: 'Custom voice recording' },
    },
  },
  'tante-ensherah': {
    name: 'Tante Ensherah',
    short_description: 'Iconic Egyptian coffee cup & sunglasses reaction on wooden audio base.',
    full_description:
      'Tante Ensherah in her embroidered teal kaftan with lowered shades and Arabic coffee cup on a built-in wooden speaker base.',
    dimensions: '19 × 10 cm',
    materials: 'Hand-painted resin & natural wood base',
    care_info: 'Dust gently with a soft brush or dry cloth.',
    specifications: [
      { label: 'Height', value: '19 cm incl. base' },
      { label: 'Base', value: 'Natural wood w/ built-in speaker' },
    ],
    tags: ['Tante Ensherah', 'Comedy', 'Egyptian Home', 'Coffee', 'Viral'],
    variantMap: {
      '-STD': { name: 'Audio', option_value: 'Preloaded comedy lines' },
      '-VOC': { name: 'Audio', option_value: 'Custom voice recording' },
    },
  },
  'el-osta-reda': {
    name: 'El-Osta Reda',
    short_description: 'Cap, aviator shades, prayer beads & the classic Cairo hand gesture.',
    full_description:
      'El-Osta Reda in aviator shades, trucker cap, and amber beads strikes Cairo’s most iconic storytelling pose atop a rechargeable wooden audio base.',
    dimensions: '19 × 10 cm',
    materials: 'Durable resin & wooden audio base',
    care_info: 'Keep away from water and direct heat.',
    specifications: [
      { label: 'Height', value: '19 cm incl. base' },
      { label: 'Base', value: 'USB-C rechargeable wood speaker' },
    ],
    tags: ['El-Osta Reda', 'Trending', 'Comedy', 'Cairo'],
    variantMap: {
      '-STD': { name: 'Audio', option_value: 'Preloaded comedy lines' },
      '-VOC': { name: 'Audio', option_value: 'Custom voice recording' },
    },
  },
  'kimo-trend': {
    name: 'Kimo Trend',
    short_description: 'Viral creator in black & lime hoodie with mini ring-light phone.',
    full_description:
      'Kimo Trend rocks 13PlayX electric lime streetwear, neck headphones, and a tiny phone ring light. Made for gaming setups and desks with ready viral audio or your own voice clip.',
    dimensions: '19.5 × 10 cm',
    materials: 'Matte-finished resin & natural wood base',
    care_info: 'Wipe with a dry lint-free cloth.',
    specifications: [
      { label: 'Height', value: '19.5 cm incl. base' },
      { label: 'Base', value: 'Natural wood w/ built-in speaker' },
    ],
    tags: ['Kimo Trend', 'TikTok', 'Creator', 'Gaming', 'Comedy'],
    variantMap: {
      '-STD': { name: 'Audio', option_value: 'Preloaded trend sounds' },
      '-VOC': { name: 'Audio', option_value: 'Custom voice recording' },
    },
  },
  'sett-el-kol': {
    name: 'El-Hagga Soad',
    short_description: 'Classic Egyptian mom pose with the iconic red slipper & apron.',
    full_description:
      'El-Hagga Soad — the ultimate laugh-out-loud Egyptian gift! Detailed floral house dress, reading glasses, and raised red slipper mounted on a wooden speaker base for her famous catchphrases or your message.',
    dimensions: '19 × 10 cm',
    materials: 'Hand-painted resin & natural wood base',
    care_info: 'Wipe gently with a soft dry cloth.',
    specifications: [
      { label: 'Height', value: '19 cm incl. base' },
      { label: 'Base', value: 'Oak wood w/ brass-ring button' },
    ],
    tags: ['El-Hagga Soad', 'Egyptian Mom', 'Slipper', 'Egyptian Home'],
    variantMap: {
      '-STD': { name: 'Audio', option_value: 'Egyptian home comedy lines' },
      '-VOC': { name: 'Audio', option_value: 'Custom voice recording' },
    },
  },
  'el-nigm-el-shaabi': {
    name: 'Hamada Abou El-Dahab',
    short_description: 'Shaabi wedding star in sequined gold blazer with golden mic.',
    full_description:
      'Hamada Abou El-Dahab brings over-the-top Egyptian wedding energy in a glittering gold blazer, pharaonic chain, and golden microphone on a crisp wooden audio base.',
    dimensions: '20 × 10.5 cm',
    materials: 'Metallic-accented resin & natural wood base',
    care_info: 'Brush gently dry to protect metallic finish.',
    specifications: [
      { label: 'Height', value: '20 cm incl. base' },
      { label: 'Base', value: 'Natural wood w/ built-in speaker' },
    ],
    tags: ['Hamada Abou El-Dahab', 'Shaabi', 'Wedding', 'Comedy', 'Mic'],
    variantMap: {
      '-STD': { name: 'Audio', option_value: 'Festive comedy clips' },
      '-VOC': { name: 'Audio', option_value: 'Custom voice recording' },
    },
  },
  'tarab-star-edition': {
    name: 'Negmet El-Tarab',
    short_description: 'Signature 13PlayX pearl kaftan edition on an oak audio base.',
    full_description:
      'Our flagship 13PlayX studio edition featuring intricate champagne beadwork, golden jewelry, and a warm honey-oak audio cylinder base ready for custom voice messages.',
    dimensions: '22 × 11 cm',
    materials: 'Satin-finish resin & honey-oak wood base',
    care_info: 'Wipe gently with a soft dry cloth.',
    specifications: [
      { label: 'Height', value: '22 cm incl. base' },
      { label: 'Base', value: 'Honey-oak w/ speaker & button' },
    ],
    tags: ['Negmet El-Tarab', 'Signature', 'Audio Base', 'Luxury Gift'],
    variantMap: {
      '-STD': { name: 'Audio', option_value: 'Preloaded studio audio' },
      '-VOC': { name: 'Audio', option_value: 'Custom voice recording' },
    },
  },
  'batman-3d-keychain': {
    name: 'Batman 3D Keychain',
    short_description: 'Matte black 3D Batman keychain with bat charm & silicone strap.',
    full_description:
      'Sculpted 3D matte-black Batman collectible keychain with golden utility belt, durable gunmetal split keyring, and tear-resistant silicone wrist strap — ideal for car keys and backpacks.',
    dimensions: '6.5 × 4.5 cm',
    materials: '3D soft PVC & anti-rust coated metal',
    care_info: 'Wipe gently with a damp cloth.',
    specifications: [
      { label: 'Size', value: '6.5 cm (figure)' },
      { label: 'Material', value: '3D PVC & metal keyring' },
    ],
    tags: ['Keychain', 'Batman', 'Superheroes', 'Gift', 'Keys'],
    variantMap: {
      '-RING': { name: 'Edition', option_value: 'Metal keyring only' },
      '-STRAP': { name: 'Edition', option_value: 'With silicone strap & clasp' },
    },
  },
  'spiderman-3d-keychain': {
    name: 'Spider-Man 3D Keychain',
    short_description: 'Web-shooting 3D Spider-Man keychain with embossed red strap.',
    full_description:
      'Vibrant glossy red-and-blue Spider-Man 3D keychain featuring raised web detailing, black metal carabiner clasp, and matching patterned silicone wrist strap.',
    dimensions: '6.5 × 5 cm',
    materials: '3D soft PVC & black metal clasp',
    care_info: 'Wipe gently with a damp cloth.',
    specifications: [
      { label: 'Size', value: '6.5 cm (figure)' },
      { label: 'Material', value: '3D PVC & metal keyring' },
    ],
    tags: ['Keychain', 'Spider-Man', 'Superheroes', 'Gift', 'Keys'],
    variantMap: {
      '-RING': { name: 'Edition', option_value: 'Metal keyring only' },
      '-STRAP': { name: 'Edition', option_value: 'With silicone strap & clasp' },
    },
  },
  'ironman-3d-keychain': {
    name: 'Iron Man 3D Keychain',
    short_description: 'Metallic crimson & gold 3D Iron Man keychain with gold clasp.',
    full_description:
      'Rich metallic red-and-gold Iron Man 3D keychain with chest arc reactor detailing, satin gold swivel clasp, and crimson silicone wrist strap.',
    dimensions: '6.5 × 4 cm',
    materials: 'Metallic-finish PVC & gold-plated metal',
    care_info: 'Wipe dry with a soft cloth to preserve shine.',
    specifications: [
      { label: 'Size', value: '6.5 cm (figure)' },
      { label: 'Material', value: 'Metallic PVC & gold hardware' },
    ],
    tags: ['Keychain', 'Iron Man', 'Marvel', 'Superheroes', 'Keys'],
    variantMap: {
      '-RING': { name: 'Edition', option_value: 'Metal keyring only' },
      '-STRAP': { name: 'Edition', option_value: 'With silicone strap & clasp' },
    },
  },
  'deadpool-3d-keychain': {
    name: 'Deadpool 3D Keychain',
    short_description: 'Cheeky winking 3D Deadpool keychain with twin katanas & braided strap.',
    full_description:
      'Expressive winking Deadpool 3D keychain in matte red and black with crossed mini katanas, gunmetal clasp, and durable red-and-black braided wrist cord.',
    dimensions: '6.5 × 4.5 cm',
    materials: '3D soft PVC & rust-resistant metal',
    care_info: 'Wipe gently with a dry or lightly damp cloth.',
    specifications: [
      { label: 'Size', value: '6.5 cm (figure)' },
      { label: 'Material', value: 'Matte PVC & braided strap' },
    ],
    tags: ['Keychain', 'Deadpool', 'Comedy', 'Superheroes', 'Keys'],
    variantMap: {
      '-RING': { name: 'Edition', option_value: 'Metal keyring only' },
      '-STRAP': { name: 'Edition', option_value: 'With braided strap & clasp' },
    },
  },
  'hulk-3d-keychain': {
    name: 'Hulk 3D Keychain',
    short_description: 'Power-flex 3D Hulk keychain with dark metal clasp & green strap.',
    full_description:
      'Bold sculpted emerald-green Hulk 3D keychain flexing oversized fists, paired with a sturdy gunmetal clasp and deep-green silicone wrist strap.',
    dimensions: '6.5 × 5.5 cm',
    materials: '3D soft PVC & gunmetal clasp',
    care_info: 'Wipe gently with a damp cloth.',
    specifications: [
      { label: 'Size', value: '6.5 cm (figure)' },
      { label: 'Material', value: '3D PVC & metal keyring' },
    ],
    tags: ['Keychain', 'Hulk', 'Superheroes', 'Gift', 'Keys'],
    variantMap: {
      '-RING': { name: 'Edition', option_value: 'Metal keyring only' },
      '-STRAP': { name: 'Edition', option_value: 'With silicone strap & clasp' },
    },
  },
};

const SEEDED_EN_CMS: Record<string, { title: string; subtitle: string; body_markdown: string }> = {
  'about-us': {
    title: 'About 13PlayX',
    subtitle: 'Hand-painted Egyptian comedy audio figurines & 3D collectible keychains.',
    body_markdown: `13PlayX crafts unique gifts and collectible figurines full of Egyptian humor and studio-grade finishing.\n\nEach character is carefully sculpted, painted, and mounted on a natural wooden speaker base ready for comedy catchphrases or your own personal voice recording, alongside our lineup of durable 3D superhero keychains.\n\nEvery piece is inspected before foam-protected shipping across all Egyptian governorates.`,
  },
  'contact-us': {
    title: 'Contact & Support',
    subtitle: 'Direct customer support via WhatsApp, phone, and email.',
    body_markdown: `Need dimensions, custom voice details, or help with an active order?\n\nWhatsApp & Phone: 01554941515\nEmail: support@13playx.com\nSupport Hours: Saturday to Thursday, 10:00 AM to 8:00 PM (Cairo Time)\n\nPlease share your Order Number when messaging us so we can help you right away.`,
  },
  'privacy-policy': {
    title: 'Privacy Policy',
    subtitle: 'How 13PlayX handles your contact and order details.',
    body_markdown: `13PlayX collects only the details needed to prepare, verify, and deliver your order, including your name, phone number, WhatsApp contact, delivery address, and optional transfer proof.\n\nWe never sell or share customer data with third parties. Uploaded InstaPay screenshots are reviewed only by authorized order staff.`,
  },
  'terms-conditions': {
    title: 'Terms & Conditions',
    subtitle: 'Clear rules for orders, payment verification, and product listings.',
    body_markdown: `All prices on 13PlayX are shown in Egyptian Pounds (EGP). Custom voice production starts once a 50% deposit or full transfer is confirmed via InstaPay.\n\nStock levels update automatically with every confirmed order.`,
  },
  'shipping-policy': {
    title: 'Shipping Policy',
    subtitle: 'Foam-protected delivery across all Egyptian governorates.',
    body_markdown: `Orders ship within 24 to 48 business hours after payment confirmation or WhatsApp verification.\n\nEstimated delivery is 2 to 4 business days for Cairo, Giza, Alexandria, and Delta governorates, and 3 to 5 business days for Upper Egypt and Red Sea areas. Orders over 4,000 EGP receive Free Shipping automatically.`,
  },
  'return-policy': {
    title: 'Return & Exchange Policy',
    subtitle: 'Straightforward replacement for damaged parcels.',
    body_markdown: `Please inspect your outer package upon delivery. If a figure arrives damaged or with an audio issue, message us on WhatsApp (01554941515) within 48 hours with clear photos for a fast replacement.\n\nReturned items must remain unused and inside their original packaging.`,
  },
};

const SEEDED_AR_SECTIONS: Record<
  string,
  {
    title: string;
    subtitle: string;
    kicker?: string;
    primaryCtaLabel?: string;
    secondaryCtaLabel?: string;
    ctaLabel?: string;
    badgeText?: string;
    placeholder?: string;
    buttonLabel?: string;
    items?: Array<{ title: string; description: string }>;
  }
> = {
  hero: {
    title: 'مجسمات مصرية تريند تتكلم بصوتك',
    subtitle: 'تشكيلة كوميدية فاخرة من أشهر الشخصيات المصرية التريند على قاعدة خشبية بسماعة مدمجة — هدية مختلفة تخطف الأنظار.',
    kicker: '13PlayX Studio · إصدارات مصرية',
    primaryCtaLabel: 'تسوق المجسمات',
    secondaryCtaLabel: 'الأكثر مبيعًا',
  },
  categories: {
    title: 'تسوق حسب القسم',
    subtitle: 'اختر من مجسمات الشخصيات المصرية أو ميداليات الأبطال الثلاثية الأبعاد.',
  },
  new_arrivals: {
    title: 'وصل حديثًا',
    subtitle: 'أحدث الشخصيات المصرية الكوميدية في المتجر.',
  },
  promo_banner: {
    title: 'أضف صوتك أو إفيهك المفضل على أي مجسم',
    subtitle: 'استخدم كود PLAY10 عند إتمام الطلب للحصول على خصم 10% على أول طلب داخل مصر.',
    ctaLabel: 'تصفح العروض',
    badgeText: 'تجهيز خاص بالصوت',
  },
  keychains_collection: {
    title: 'ميداليات الأبطال 3D',
    subtitle: 'باتمان، سبايدر مان، آيرون مان، ديدبول وهالك بخامة متينة وحلقة معدنية.',
  },
  best_sellers: {
    title: 'الأكثر مبيعًا',
    subtitle: 'المجسمات والميداليات الأكثر طلبًا وهدايا التريند حاليًا.',
  },
  featured_products: {
    title: 'إصدارات مختارة',
    subtitle: 'أبرز شخصيات استوديو 13PlayX بقاعدة صوتية خشبية.',
  },
  why_13playx: {
    title: 'لماذا تختار 13PlayX',
    subtitle: 'نراجع كل مجسم وصوته بدقة قبل التغليف والشحن.',
    items: [
      { title: 'شخصيات مصرية تريند', description: 'تفاصيل كاريكاتير كوميدية وتلوين يدوي دقيق يخطف الضحكة.' },
      { title: 'قاعدة خشبية بالصوت', description: 'سماعة مدمجة نقية بإفيهات جاهزة أو بتسجيلك الصوتي الخاص.' },
      { title: 'تغليف هدايا آمن', description: 'علب محمية بفوم داخلي تصل بأمان لكل محافظات مصر.' },
      { title: 'طلب مباشر وسهل', description: 'ديبوزيت 50% عبر إنستاباي أو تأكيد سريع عبر واتساب.' },
    ],
  },
  newsletter: {
    title: 'اشترك في تنبيهات الإصدارات الجديدة',
    subtitle: 'اعرف أول ما تنزل شخصيات وميداليات جديدة في المتجر.',
    placeholder: 'اكتب بريدك الإلكتروني',
    buttonLabel: 'اشترك',
  },
};

const SEEDED_AR_CATEGORIES: Record<string, { name: string; description: string }> = {
  'comedy-icons': {
    name: 'نجوم الكوميديا',
    description: 'مجسمات كاريكاتير كوميدية لأشهر شخصيات الشارع والقهوة المصرية.',
  },
  'egyptian-home': {
    name: 'البيت المصري',
    description: 'أظرف شخصيات البيت المصري والجيران بلمسة ضحك وقاعدة صوتية.',
  },
  'viral-trends': {
    name: 'تريندات السوشيال',
    description: 'مجسمات مستوحاة من أشهر تريندات ومقالب السوشيال ميديا.',
  },
  'shaabi-tarab': {
    name: 'الطرب والفرح الشعبي',
    description: 'نجوم الطرب والأفراح الشعبية بقاعدة سماعة خشبية مدمجة.',
  },
  keychains: {
    name: 'ميداليات',
    description: 'ميداليات 3D فاخرة لأشهر الأبطال الخارقين بحلقة معدنية وستراب سيليكون.',
  },
};

const SEEDED_AR_PRODUCTS: Record<
  string,
  {
    name: string;
    short_description: string;
    full_description: string;
    dimensions: string;
    materials: string;
    care_info: string;
    specifications?: Array<{ label: string; value: string }>;
    tags?: string[];
    variantMap?: Record<string, { name: string; option_value: string }>;
  }
> = {
  'el-meallem-sultan': {
    name: 'المعلم سلطان',
    short_description: 'مجسم القهوة البلدي بكوباية الشاي بالنعناع على قاعدة خشبية بسماعة.',
    full_description:
      'المعلم سلطان بالصديري النبيتي المطرز وشنبه العريض وكوباية الشاي بالنعناع. مصبوب من ريزن عالي الجودة ومدهون يدويًا فوق قاعدة خشبية صوتية بإفيهات جاهزة أو بتسجيلك الصوتي الخاص.',
    dimensions: '18 × 10 سم',
    materials: 'ريزن مدهون يدويًا وقاعدة خشب طبيعي',
    care_info: 'يُمسح بقطعة قماش جافة ناعمة.',
    specifications: [
      { label: 'الارتفاع', value: '18 سم مع القاعدة' },
      { label: 'القاعدة', value: 'خشب زان بسماعة وزرار تشغيل' },
    ],
    tags: ['المعلم سلطان', 'كوميدي', 'شاي بالنعناع', 'هدية', 'تريند'],
    variantMap: {
      '-STD': { name: 'الصوت', option_value: 'إفيهات كوميدية جاهزة' },
      '-VOC': { name: 'الصوت', option_value: 'إضافة صوتك الخاص' },
    },
  },
  'tante-ensherah': {
    name: 'طنط إنشراح',
    short_description: 'أشهر رد فعل مصري بالنظارة وفنجان القهوة على قاعدة صوتية خشبية.',
    full_description:
      'طنط إنشراح بالقفطان الفيروزي المطرز والنظارة وفنجان القهوة وضحكة الدهشة الشهيرة. هدية مضمونة الضحك للمكتب أو البيت مع إمكانية تسجيل صوتك على القاعدة الخشبية.',
    dimensions: '19 × 10 سم',
    materials: 'ريزن مدهون يدويًا وقاعدة خشب طبيعي',
    care_info: 'يُنظف بفرشاة ناعمة أو قماش جاف.',
    specifications: [
      { label: 'الارتفاع', value: '19 سم مع القاعدة' },
      { label: 'القاعدة', value: 'خشب طبيعي بسماعة مدمجة' },
    ],
    tags: ['طنط إنشراح', 'كوميدي', 'البيت المصري', 'قهوة', 'تريند'],
    variantMap: {
      '-STD': { name: 'الصوت', option_value: 'إفيهات كوميدية جاهزة' },
      '-VOC': { name: 'الصوت', option_value: 'إضافة صوتك الخاص' },
    },
  },
  'el-osta-reda': {
    name: 'الأسطى رضا',
    short_description: 'بالكاب ونظارة الأفياتور والسبحة وحركة الإيد المصرية الشهيرة.',
    full_description:
      'الأسطى رضا بالكاب ونظارة الأفياتور والسبحة وحركة «اصبر بس أفهمك» اللي كل مصر عارفاها. هدية تحفة لأصحابك وللمكتب بجودة تلوين استوديو وقاعدة صوتية قابلة للشحن.',
    dimensions: '19 × 10 سم',
    materials: 'ريزن متين وقاعدة خشبية بسماعة',
    care_info: 'يُحفظ بعيدًا عن الماء والحرارة المباشرة.',
    specifications: [
      { label: 'الارتفاع', value: '19 سم مع القاعدة' },
      { label: 'القاعدة', value: 'سماعة خشبية شحن USB-C' },
    ],
    tags: ['الأسطى رضا', 'تريند', 'كوميدي', 'شارع مصري'],
    variantMap: {
      '-STD': { name: 'الصوت', option_value: 'إفيهات كوميدية جاهزة' },
      '-VOC': { name: 'الصوت', option_value: 'إضافة صوتك الخاص' },
    },
  },
  'kimo-trend': {
    name: 'كيمو تريند',
    short_description: 'صانع المحتوى بالهودي الأسود والليموني والموبايل مع رينج لايت.',
    full_description:
      'كيمو تريند بهودي 13PlayX الأسود والليموني، السماعة حول الرقبة والموبايل بالرينج لايت. مثالي لمكاتب الجيمينج والستريمرز مع إمكانية إضافة صوتك أو تريندك المفضل.',
    dimensions: '19.5 × 10 سم',
    materials: 'ريزن تشطيب مطفي وقاعدة خشب طبيعي',
    care_info: 'يُمسح بقطعة قماش جافة خالية من الوبر.',
    specifications: [
      { label: 'الارتفاع', value: '19.5 سم مع القاعدة' },
      { label: 'القاعدة', value: 'خشب طبيعي بسماعة مدمجة' },
    ],
    tags: ['كيمو تريند', 'تيك توك', 'سوشيال ميديا', 'جيمينج', 'كوميدي'],
    variantMap: {
      '-STD': { name: 'الصوت', option_value: 'إفيهات تريند جاهزة' },
      '-VOC': { name: 'الصوت', option_value: 'إضافة صوتك الخاص' },
    },
  },
  'sett-el-kol': {
    name: 'الحاجة سعاد',
    short_description: 'ست الكل في أشهر لقطة بالشبشب الأحمر والمريلة على قاعدة صوتية.',
    full_description:
      'الحاجة سعاد — أحلى هدية كوميدية لعيد الأم أو لإخواتك وصحابك! تفاصيل المريلة المطرزة والنظارة والشبشب الأحمر الشهير فوق قاعدة خشبية صوتية تسجّل عليها رسالتك أو أشهر جُملها.',
    dimensions: '19 × 10 سم',
    materials: 'ريزن مدهون يدويًا وقاعدة خشب طبيعي',
    care_info: 'يُمسح بقطعة قماش جافة ناعمة.',
    specifications: [
      { label: 'الارتفاع', value: '19 سم مع القاعدة' },
      { label: 'القاعدة', value: 'خشب زان بزرار نحاسي وسماعة' },
    ],
    tags: ['الحاجة سعاد', 'ست الكل', 'ماما', 'الشبشب', 'البيت المصري'],
    variantMap: {
      '-STD': { name: 'الصوت', option_value: 'إفيهات البيت المصري' },
      '-VOC': { name: 'الصوت', option_value: 'إضافة صوتك الخاص' },
    },
  },
  'el-nigm-el-shaabi': {
    name: 'حمادة أبو الدهب',
    short_description: 'نجم الفرح الشعبي بالبدلة الذهبي اللامعة والمايك على قاعدة صوتية.',
    full_description:
      'حمادة أبو الدهب نجم الأفراح الشعبية بجاكيت الترتر الذهبي والمايك والسلسلة الفرعونية ووقفة المسرح. مزوّد بقاعدة خشبية بسماعة عالية النقاء لأشهر الإفيهات أو صوتك الخاص.',
    dimensions: '20 × 10.5 سم',
    materials: 'ريزن بلمسة ذهبية معدنية وقاعدة خشب طبيعي',
    care_info: 'يُنظف بفرشاة جافة للحفاظ على لمعة الذهبي.',
    specifications: [
      { label: 'الارتفاع', value: '20 سم مع القاعدة' },
      { label: 'القاعدة', value: 'خشب طبيعي بسماعة مدمجة' },
    ],
    tags: ['حمادة أبو الدهب', 'فرح شعبي', 'تريند', 'كوميدي', 'مايك'],
    variantMap: {
      '-STD': { name: 'الصوت', option_value: 'إفيهات وأجواء فرح' },
      '-VOC': { name: 'الصوت', option_value: 'إضافة صوتك الخاص' },
    },
  },
  'tarab-star-edition': {
    name: 'نجمة الطرب',
    short_description: 'إصدار الاستوديو الخاص بالقفطان الأبيض المطرز وقاعدة صوتية خشبية.',
    full_description:
      'الإصدار الرئيسي من استوديو 13PlayX بتفاصيل القفطان الأبيض والتطريز الذهبي والإكسسوارات والابتسامة اللامعة، يقف على قاعدة خشبية بسماعة مدمجة تتيح إضافة رسالتك الصوتية الخاصة.',
    dimensions: '22 × 11 سم',
    materials: 'ريزن ساتان فاخر وقاعدة خشب طبيعي',
    care_info: 'يُمسح بقطعة قماش جافة ناعمة.',
    specifications: [
      { label: 'الارتفاع', value: '22 سم مع القاعدة' },
      { label: 'القاعدة', value: 'خشب بلوط بسماعة وزرار تشغيل' },
    ],
    tags: ['نجمة الطرب', 'إصدار خاص', 'قاعدة صوتية', 'هدية فاخرة'],
    variantMap: {
      '-STD': { name: 'الصوت', option_value: 'إصدار الصوت الجاهز' },
      '-VOC': { name: 'الصوت', option_value: 'إضافة صوتك الخاص' },
    },
  },
  'batman-3d-keychain': {
    name: 'ميدالية باتمان 3D',
    short_description: 'ميدالية باتمان مجسمة أسود مطفي مع ستراب سيليكون وشعار الخفاش.',
    full_description:
      'ميدالية باتمان ثلاثية الأبعاد بتفاصيل البدلة السوداء المطفية والحزام الذهبي وحلقة معدن متينة مع ستراب سيليكون مقاوم للقطع — مثالية لمفاتيح السيارة والشنط.',
    dimensions: '6.5 × 4.5 سم',
    materials: 'PVC ثلاثي الأبعاد + معدن مطلي غير قابل للصدأ',
    care_info: 'تُمسح بقطعة قماش مبللة بلطف.',
    specifications: [
      { label: 'المقاس', value: '6.5 سم (المجسم)' },
      { label: 'الخامة', value: 'سيليكون PVC وحلقة معدن' },
    ],
    tags: ['ميدالية', 'باتمان', 'أبطال خارقين', 'هدية', 'مفاتيح'],
    variantMap: {
      '-RING': { name: 'الإصدار', option_value: 'حلقة معدنية فقط' },
      '-STRAP': { name: 'الإصدار', option_value: 'مع ستراب سيليكون وجنش' },
    },
  },
  'spiderman-3d-keychain': {
    name: 'ميدالية سبايدر مان 3D',
    short_description: 'ميدالية سبايدر مان بوضعية إطلاق الشبكة وستراب أحمر منقوش.',
    full_description:
      'ميدالية سبايدر مان مجسمة بألوان أحمر وأزرق لامعة وتفاصيل شبكة بارزة مع جنش معدني أسود وستراب سيليكون أحمر أنيق للمفاتيح وحقائب الظهر.',
    dimensions: '6.5 × 5 سم',
    materials: 'PVC ثلاثي الأبعاد + جنش معدن أسود',
    care_info: 'تُمسح بقطعة قماش مبللة بلطف.',
    specifications: [
      { label: 'المقاس', value: '6.5 سم (المجسم)' },
      { label: 'الخامة', value: 'سيليكون PVC وحلقة معدن' },
    ],
    tags: ['ميدالية', 'سبايدر مان', 'أبطال خارقين', 'هدية', 'مفاتيح'],
    variantMap: {
      '-RING': { name: 'الإصدار', option_value: 'حلقة معدنية فقط' },
      '-STRAP': { name: 'الإصدار', option_value: 'مع ستراب سيليكون وجنش' },
    },
  },
  'ironman-3d-keychain': {
    name: 'ميدالية آيرون مان 3D',
    short_description: 'ميدالية آيرون مان بلمعة معدنية أحمر وذهبي مع حلقة وجنش ذهبي.',
    full_description:
      'ميدالية آيرون مان ثلاثية الأبعاد بتشطيب ميتاليك أحمر وذهبي فاخر وتفاصيل مفاعل الصدر، مزوّدة بحلقة وجنش بلون ذهبي مطفي وستراب سيليكون نبيتي.',
    dimensions: '6.5 × 4 سم',
    materials: 'PVC بلمسة معدنية + معدن مطلي ذهبي',
    care_info: 'تُمسح بقطعة قماش جافة للحفاظ على اللمعة.',
    specifications: [
      { label: 'المقاس', value: '6.5 سم (المجسم)' },
      { label: 'الخامة', value: 'ريزن PVC ميتاليك + معدن ذهبي' },
    ],
    tags: ['ميدالية', 'آيرون مان', 'مارفل', 'أبطال خارقين', 'مفاتيح'],
    variantMap: {
      '-RING': { name: 'الإصدار', option_value: 'حلقة معدنية فقط' },
      '-STRAP': { name: 'الإصدار', option_value: 'مع ستراب سيليكون وجنش' },
    },
  },
  'deadpool-3d-keychain': {
    name: 'ميدالية ديدبول 3D',
    short_description: 'ميدالية ديدبول الكوميدية بالسيفين وحبل مضفّر أحمر وأسود.',
    full_description:
      'ميدالية ديدبول المجسمة بالغمزة الكوميدية والسيوف المتقاطعة على الظهر مع جنش معدن داكن وستراب مضفّر متين بلونين أحمر وأسود.',
    dimensions: '6.5 × 4.5 سم',
    materials: 'PVC ثلاثي الأبعاد + معدن مضاد للصدأ',
    care_info: 'تُمسح بقطعة قماش جافة أو مبللة خفيفًا.',
    specifications: [
      { label: 'المقاس', value: '6.5 سم (المجسم)' },
      { label: 'الخامة', value: 'PVC مطفي + ستراب مضفّر' },
    ],
    tags: ['ميدالية', 'ديدبول', 'كوميدي', 'أبطال خارقين', 'مفاتيح'],
    variantMap: {
      '-RING': { name: 'الإصدار', option_value: 'حلقة معدنية فقط' },
      '-STRAP': { name: 'الإصدار', option_value: 'مع ستراب مضفّر وجنش' },
    },
  },
  'hulk-3d-keychain': {
    name: 'ميدالية هالك 3D',
    short_description: 'ميدالية هالك المجسمة بوقفة القوة مع جنش معدن وستراب أخضر.',
    full_description:
      'ميدالية هالك ثلاثية الأبعاد بتفاصيل العضلات والألوان الزاهية مع حلقة وجنش معدن متين وستراب سيليكون أخضر غامق — هدية شبابية مميزة ومناسبة لمفاتيح العربية والشنط.',
    dimensions: '6.5 × 5.5 سم',
    materials: 'PVC ثلاثي الأبعاد + جنش معدن داكن',
    care_info: 'تُمسح بقطعة قماش مبللة بلطف.',
    specifications: [
      { label: 'المقاس', value: '6.5 سم (المجسم)' },
      { label: 'الخامة', value: 'سيليكون PVC وحلقة معدن' },
    ],
    tags: ['ميدالية', 'هالك', 'أبطال خارقين', 'هدية', 'مفاتيح'],
    variantMap: {
      '-RING': { name: 'الإصدار', option_value: 'حلقة معدنية فقط' },
      '-STRAP': { name: 'الإصدار', option_value: 'مع ستراب سيليكون وجنش' },
    },
  },
};

const SEEDED_AR_CMS: Record<string, { title: string; subtitle: string; body_markdown: string }> = {
  'about-us': {
    title: 'عن 13PlayX',
    subtitle: 'مجسمات شخصيات مصرية كوميدية بالصوت وميداليات 3D فاخرة.',
    body_markdown: `بدأت فكرة 13PlayX لتقديم هدايا ومجسمات مختلفة بروح مصرية خفيفة الدم وجودة استوديو عالية.\n\nكل مجسم يُصب ويُلوّن بعناية ويقف على قاعدة خشبية طبيعية مزوّدة بسماعة مدمجة يمكنك تشغيل إفيهات كوميدية عليها أو إضافة تسجيلك الصوتي الخاص، كما نوفر تشكيلة مميزة من الميداليات ثلاثية الأبعاد لأشهر الأبطال.\n\nنراجع كل قطعة قبل التغليف والشحن لضمان وصولها كهدية مثالية لجميع محافظات مصر.`,
  },
  'contact-us': {
    title: 'تواصل معنا',
    subtitle: 'دعم مباشر عبر واتساب والهاتف والبريد الإلكتروني.',
    body_markdown: `هل لديك استفسار عن المقاسات أو إضافة صوتك الخاص أو حالة طلبك؟\n\nواتساب وهاتف: 01554941515\nالبريد الإلكتروني: support@13playx.com\nساعات العمل: من السبت إلى الخميس، من 10 صباحًا حتى 8 مساءً بتوقيت القاهرة.\n\nيرجى تجهيز رقم الطلب عند التواصل معنا حتى نتمكن من مساعدتك بأسرع وقت.`,
  },
  'privacy-policy': {
    title: 'سياسة الخصوصية',
    subtitle: 'كيف نحافظ على سرية بياناتك ومعلومات طلباتك في 13PlayX.',
    body_markdown: `نجمع في 13PlayX البيانات الضرورية فقط لتجهيز وتأكيد وتوصيل طلبك، مثل الاسم ورقم الهاتف وعنوان الشحن وصورة التحويل الاختيارية.\n\nلا نشارك أو نبيع بيانات العملاء لأي جهة خارجية، ويتم مراجعة صور تحويلات إنستاباي من قبل فريق الطلبات المختص فقط.`,
  },
  'terms-conditions': {
    title: 'الشروط والأحكام',
    subtitle: 'القواعد المنظمة للطلبات وتأكيد الدفع والأسعار.',
    body_markdown: `جميع الأسعار في متجر 13PlayX معروضة بالجنيه المصري. يبدأ تجهيز المجسمات المخصصة بالصوت بعد تأكيد ديبوزيت 50% أو كامل المبلغ عبر إنستاباي.\n\nيتم تحديث المخزون تلقائيًا مع كل طلب مؤكد.`,
  },
  'shipping-policy': {
    title: 'سياسة الشحن والتوصيل',
    subtitle: 'شحن سريع وتغليف محمي لجميع محافظات مصر.',
    body_markdown: `يتم تجهيز وشحن الطلبات خلال 24 إلى 48 ساعة عمل بعد تأكيد التحويل أو مراجعة الطلب عبر واتساب.\n\nتتراوح مدة التوصيل بين 2 و4 أيام عمل للقاهرة والجيزة والإسكندرية والدلتا، ومن 3 إلى 5 أيام عمل لمحافظات الصعيد والبحر الأحمر. الطلبات التي تتجاوز 4,000 ج.م تحصل على شحن مجاني تلقائيًا.`,
  },
  'return-policy': {
    title: 'سياسة الاستبدال والاسترجاع',
    subtitle: 'فحص سهل واستبدال سريع في حال وجود أي تلف أثناء الشحن.',
    body_markdown: `يرجى فحص الطرد عند الاستلام. في حال وصول أي مجسم بتلف ناتج عن الشحن أو مشكلة في الصوت، تواصل معنا عبر واتساب (01554941515) خلال 48 ساعة مع صور واضحة ليتم استبدال القطعة فورًا.\n\nيشترط للاسترجاع أن يكون المنتج غير مستخدم وفي عبوته الأصلية.`,
  },
};

export function getLocalizedSectionText(
  key: string,
  dbTitle: string,
  dbSubtitle: string,
  dbContent: Record<string, unknown>,
  lang: Lang
) {
  if (lang === 'en' && SEEDED_EN_SECTIONS[key]) {
    const en = SEEDED_EN_SECTIONS[key];
    const ar = SEEDED_AR_SECTIONS[key];
    const nextContent: Record<string, unknown> = { ...dbContent };
    const stringFields = ['kicker', 'primaryCtaLabel', 'secondaryCtaLabel', 'ctaLabel', 'badgeText', 'placeholder', 'buttonLabel'] as const;
    for (const field of stringFields) {
      if (en[field] !== undefined && ar && dbContent[field] === ar[field]) {
        nextContent[field] = en[field];
      }
    }
    if (en.items && ar?.items && JSON.stringify(dbContent.items) === JSON.stringify(ar.items)) {
      nextContent.items = en.items;
    }
    return {
      title: ar && dbTitle === ar.title ? en.title : dbTitle,
      subtitle: ar && dbSubtitle === ar.subtitle ? en.subtitle : dbSubtitle,
      content: nextContent,
    };
  }
  return { title: dbTitle, subtitle: dbSubtitle, content: dbContent };
}

export function getLocalizedCategoryText(slug: string, dbName: string, dbDesc: string, lang: Lang) {
  if (lang === 'en' && SEEDED_EN_CATEGORIES[slug]) {
    const en = SEEDED_EN_CATEGORIES[slug];
    const ar = SEEDED_AR_CATEGORIES[slug];
    return {
      name: ar && dbName === ar.name ? en.name : dbName,
      description: ar && dbDesc === ar.description ? en.description : dbDesc,
    };
  }
  return { name: dbName, description: dbDesc };
}

export function getLocalizedProductText<
  T extends {
    slug: string;
    name: string;
    short_description: string;
    full_description: string;
    dimensions: string;
    materials: string;
    care_info: string;
    specifications?: Array<{ label: string; value: string }>;
    tags?: string[];
    variants?: Array<{
      id?: number;
      product_id?: number;
      name: string;
      option_value: string;
      price_delta: number;
      stock_quantity: number;
      sku_suffix: string;
    }>;
  },
>(product: T, lang: Lang): T {
  if (lang === 'en' && SEEDED_EN_PRODUCTS[product.slug]) {
    const en = SEEDED_EN_PRODUCTS[product.slug];
    const ar = SEEDED_AR_PRODUCTS[product.slug];
    const localizedVariants =
      en.variantMap && product.variants
        ? product.variants.map((v) => {
            const enVar = en.variantMap?.[v.sku_suffix];
            const arVar = ar?.variantMap?.[v.sku_suffix];
            if (!enVar || !arVar) return v;
            return {
              ...v,
              name: v.name === arVar.name ? enVar.name : v.name,
              option_value: v.option_value === arVar.option_value ? enVar.option_value : v.option_value,
            };
          })
        : product.variants;

    return {
      ...product,
      name: ar && product.name === ar.name ? en.name : product.name,
      short_description: ar && product.short_description === ar.short_description ? en.short_description : product.short_description,
      full_description: ar && product.full_description === ar.full_description ? en.full_description : product.full_description,
      dimensions: ar && product.dimensions === ar.dimensions ? en.dimensions : product.dimensions,
      materials: ar && product.materials === ar.materials ? en.materials : product.materials,
      care_info: ar && product.care_info === ar.care_info ? en.care_info : product.care_info,
      specifications:
        en.specifications && ar?.specifications && JSON.stringify(product.specifications) === JSON.stringify(ar.specifications)
          ? en.specifications
          : product.specifications,
      tags:
        en.tags && ar?.tags && JSON.stringify(product.tags) === JSON.stringify(ar.tags)
          ? en.tags
          : product.tags,
      variants: localizedVariants,
    };
  }
  return product;
}

export function getLocalizedCmsPage<T extends { slug: string; title: string; subtitle: string; body_markdown: string }>(
  page: T,
  lang: Lang
): T {
  if (lang === 'en' && SEEDED_EN_CMS[page.slug]) {
    const en = SEEDED_EN_CMS[page.slug];
    const ar = SEEDED_AR_CMS[page.slug];
    return {
      ...page,
      title: ar && page.title === ar.title ? en.title : page.title,
      subtitle: ar && page.subtitle === ar.subtitle ? en.subtitle : page.subtitle,
      body_markdown: ar && page.body_markdown === ar.body_markdown ? en.body_markdown : page.body_markdown,
    };
  }
  return page;
}
