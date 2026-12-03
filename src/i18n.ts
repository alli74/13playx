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
    askWhatsapp: 'استفسر عن المنتج عبر واتساب',
    deliveryEstimateDefault: 'من 2 إلى 4 أيام عمل لجميع المحافظات',
    deliveryWindowLabel: 'مدة التوصيل:',
    trustVerification: 'دفع آمن عبر إنستاباي مع مراجعة الإيصال أو الطلب المباشر عبر واتساب',
    tabDescription: 'وصف المنتج',
    tabSpecs: 'المواصفات والعناية',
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
    customOrderHint: 'يُجهز خصيصًا لك بإضافة صوتك الخاص، مع دفع ديبوزيت 50% لتأكيد وبدء التنفيذ.',
    customNoticeKicker: 'قطعة تُصنع خصيصًا لك',
    customNoticeTitle: 'ملاحظة لطيفة قبل التواصل',
    customNoticeBody: 'كل منتج في 13PlayX يتم تجهيزه وتنفيذه خصيصًا من أجلك، كما نقوم بإضافة صوتك الخاص ليخرج بشكل فريد يعبر عنك. ولأن القطعة تُصنع حسب طلبك، يُرجى تأكيد الأوردر بدفع مقدم (ديبوزيت) 50% حتى نتمكن من البدء في تنفيذه فورًا.',
    customNoticePoint1Title: 'تنفيذ خاص حسب طلبك',
    customNoticePoint1Desc: 'تُجهز كل قطعة بعناية خاصة وتفاصيل مخصصة لك وحدك.',
    customNoticePoint2Title: 'إضافة صوتك الخاص',
    customNoticePoint2Desc: 'ندمج تسجيلك الصوتي الخاص داخل التصميم بجودة نقية.',
    customNoticePoint3Title: 'ديبوزيت 50% لبدء التنفيذ',
    customNoticePoint3Desc: 'يُدفع 50% عند تأكيد الطلب، والباقي عند الجاهزية والتسليم.',
    customNoticeDepositLabel: 'المقدم المطلوب لبدء الأوردر (50%)',
    customNoticeRemainingLabel: 'المتبقي عند الاستلام (50%)',
    customNoticeTotalLabel: 'إجمالي قيمة الطلب',
    customNoticeContinueWa: 'فهمت، المتابعة إلى واتساب',
    customNoticeConfirmOrder: 'فهمت، تأكيد الأوردر الآن',
    customNoticeBack: 'رجوع',
    checkoutDepositTitle: 'صناعة خاصة بصوتك وديبوزيت 50%',
    checkoutDepositSub: 'تُنفذ القطعة خصيصًا لك مع إضافة صوتك الخاص، ويبدأ التنفيذ بتأكيد ديبوزيت 50%.',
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
    askWhatsapp: 'Ask About This Figure on WhatsApp',
    deliveryEstimateDefault: '2 to 4 Business Days across Egypt',
    deliveryWindowLabel: 'Delivery Window:',
    trustVerification: 'InstaPay transfer verification and direct WhatsApp order support',
    tabDescription: 'Product Description',
    tabSpecs: 'Specifications & Care',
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
    footerDescDefault: 'Precision-molded articulated gaming figures, mecha collectibles, and studio-grade designer polymer toys.',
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
    customOrderHint: 'Custom-crafted for you with your personal voice recording. A 50% deposit confirms production.',
    customNoticeKicker: 'Custom-Crafted For You',
    customNoticeTitle: 'A Quick Note Before We Connect',
    customNoticeBody: 'Every 13PlayX piece is crafted especially for you, complete with your own custom voice recording added inside to make it truly personal. Because each order is made specifically to order, a 50% deposit is kindly required so we can begin crafting your piece right away.',
    customNoticePoint1Title: 'Made Especially For You',
    customNoticePoint1Desc: 'Each creation is prepared individually to match your order.',
    customNoticePoint2Title: 'Your Personal Voice Added',
    customNoticePoint2Desc: 'We integrate your custom voice recording cleanly into the piece.',
    customNoticePoint3Title: '50% Deposit to Begin Production',
    customNoticePoint3Desc: '50% confirms production, and the remaining 50% is due on delivery.',
    customNoticeDepositLabel: '50% Deposit to Start Order',
    customNoticeRemainingLabel: 'Remaining Upon Delivery (50%)',
    customNoticeTotalLabel: 'Order Total',
    customNoticeContinueWa: 'Understood, Continue to WhatsApp',
    customNoticeConfirmOrder: 'Understood, Confirm Order',
    customNoticeBack: 'Go Back',
    checkoutDepositTitle: 'Custom Voice & 50% Deposit',
    checkoutDepositSub: 'Crafted specifically for you with your custom voice. Production starts once the 50% deposit is confirmed.',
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
    title: 'Precision Collectibles Built for Display',
    subtitle: 'Articulated mecha figures, cyber creatures, and designer polymer toys crafted by 13PlayX Studio.',
    kicker: '13PlayX Collector Series',
    primaryCtaLabel: 'Shop Now',
    secondaryCtaLabel: 'Explore Products',
  },
  categories: {
    title: 'Shop by Collection',
    subtitle: 'Explore molded polymer lines across mecha armor, cyber beasts, and designer vinyl.',
  },
  new_arrivals: {
    title: 'New Arrivals',
    subtitle: 'Freshly released figures and limited batch drops.',
  },
  promo_banner: {
    title: 'Studio Molded, Collector Approved',
    subtitle: 'Use code PLAY10 at checkout for 10% off your first order across Egypt.',
    ctaLabel: 'Browse Catalog',
    badgeText: 'Limited Studio Drop',
  },
  best_sellers: {
    title: 'Best Sellers',
    subtitle: 'Most popular 13PlayX figures among collectors right now.',
  },
  featured_products: {
    title: 'Featured Editions',
    subtitle: 'Selected flagship figures from the 13PlayX studio line.',
  },
  why_13playx: {
    title: 'Why 13PlayX',
    subtitle: 'Every piece goes through careful inspection before packing and shipping.',
    items: [
      { title: 'Original Designs', description: 'Distinct silhouettes with sharp detailing and balanced proportions.' },
      { title: 'Durable Polymer', description: 'High-density ABS and solid joints built to hold poses securely.' },
      { title: 'Safe Packaging', description: 'Foam-protected boxes shipped across all Egyptian governorates.' },
      { title: 'Direct Support', description: 'Fast WhatsApp assistance and verified InstaPay checkout.' },
    ],
  },
  newsletter: {
    title: 'Join the Drop List',
    subtitle: 'Get notified first when new limited batches open for order.',
    placeholder: 'Enter your email address',
    buttonLabel: 'Subscribe',
  },
};

const SEEDED_EN_CATEGORIES: Record<string, { name: string; description: string }> = {
  'mecha-armor': { name: 'Mecha & Armor', description: 'Multi-jointed 1/12 scale armored figures with tactical accessories.' },
  'cyber-beasts': { name: 'Cyber Beasts', description: 'Articulated robotic creatures molded in high-density ABS.' },
  'designer-vinyl': { name: 'Designer Vinyl', description: 'Geometric art toys with matte and satin studio finishes.' },
  'scale-vehicles': { name: 'Scale Vehicles', description: 'Precision-molded display scale car models.' },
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
  'cyber-beast-mk-iv': {
    name: 'Cyber Beast MK-IV',
    short_description: 'Articulated obsidian cyber panther figure with electric lime accents.',
    full_description:
      'Built for dynamic display posing, Cyber Beast MK-IV combines matte black ABS armor with precision joints and a weighted display base.',
    dimensions: '24 cm (L) x 13 cm (H) x 8 cm (W)',
    materials: 'High-impact ABS polymer and POM joints',
    care_info: 'Dust gently with a dry microfiber cloth. Keep away from direct heat.',
    specifications: [
      { label: 'Scale', value: '1/10 Collector Scale' },
      { label: 'Articulation', value: '28 Joint Points' },
      { label: 'Edition', value: 'First Batch Preview' },
      { label: 'Finish', value: 'Matte Obsidian & Lime' },
    ],
    tags: ['Cyber Beast', 'Articulated', 'Obsidian', 'Limited'],
    variantMap: {
      '-STD': { name: 'Edition', option_value: 'Standard Obsidian' },
      '-PLX': { name: 'Edition', option_value: 'Display Plinth Bundle' },
    },
  },
  'mecha-guardian-aegis-7': {
    name: 'Mecha Guardian Aegis-7',
    short_description: 'Heavy armored 1/12 mecha unit with detachable shield and rifle.',
    full_description:
      'Mecha Guardian Aegis-7 pairs pearl-white armor plating with gunmetal joints and modular weapon mounts for flexible shelf posing.',
    dimensions: '19.5 cm (H) x 11 cm (W)',
    materials: 'Molded ABS plastic and alloy hip pins',
    care_info: 'Warm stiff joints gently in cold weather before posing.',
    specifications: [
      { label: 'Scale', value: '1/12 Tactical Frame' },
      { label: 'Articulation', value: '34 Joint Points' },
      { label: 'Accessories', value: 'Shield, Rifle, 4 Hand Sets' },
      { label: 'Weight', value: '420g' },
    ],
    tags: ['Mecha', 'Armored', 'Tactical', '1/12 Scale'],
    variantMap: {
      '-PW': { name: 'Finish', option_value: 'Pearl White / Gunmetal' },
    },
  },
  'pixel-monster-voxel-x': {
    name: 'Pixel Monster Voxel-X',
    short_description: 'Dual-tone lime and charcoal geometric designer vinyl art figure.',
    full_description:
      'Inspired by voxel block geometry, Pixel Monster Voxel-X contrasts electric lime against matte charcoal on a solid display base.',
    dimensions: '16 cm (H) x 14 cm (W) x 10 cm (D)',
    materials: 'Heavy-wall vinyl with matte finish',
    care_info: 'Wipe with a dry lint-free cloth only.',
    specifications: [
      { label: 'Series', value: '13PlayX Studio Art Toy' },
      { label: 'Articulation', value: 'Swivel Shoulders & Neck' },
      { label: 'Base', value: 'Weighted Stone Pedestal' },
      { label: 'Colorway', value: 'Volt Lime / Charcoal' },
    ],
    tags: ['Designer Toy', 'Voxel', 'Lime', 'Art Figure'],
    variantMap: {
      '-VC': { name: 'Colorway', option_value: 'Volt / Charcoal Split' },
    },
  },
};

const SEEDED_EN_CMS: Record<string, { title: string; subtitle: string; body_markdown: string }> = {
  'about-us': {
    title: 'About 13PlayX',
    subtitle: 'Collectibles and polymer figures crafted for gaming desks and display shelves.',
    body_markdown: `13PlayX started with a clear focus: crafting tactile gaming collectibles and molded polymer figures with reliable joints and clean surface finishes.\n\nEvery model is tested on our workbench for articulation clearance and balance before small-batch release.\n\nWhether you collect 1/12 armored mecha or designer vinyl sculptures, 13PlayX delivers clean shelf presence built to last.`,
  },
  'contact-us': {
    title: 'Contact & Support',
    subtitle: 'Direct customer support via WhatsApp, phone, and email.',
    body_markdown: `Need dimensions, display advice, or help with an active order?\n\nWhatsApp & Phone: 01554941515\nEmail: support@13playx.com\nSupport Hours: Saturday to Thursday, 10:00 AM to 8:00 PM (Cairo Time)\n\nPlease share your Order Number when messaging us so we can help you right away.`,
  },
  'privacy-policy': {
    title: 'Privacy Policy',
    subtitle: 'How 13PlayX handles your contact and order details.',
    body_markdown: `13PlayX collects only the details needed to prepare, verify, and deliver your order, including your name, phone number, WhatsApp contact, delivery address, and optional transfer proof.\n\nWe never sell or share customer data with third parties. Uploaded InstaPay screenshots are reviewed only by authorized order staff.`,
  },
  'terms-conditions': {
    title: 'Terms & Conditions',
    subtitle: 'Clear rules for orders, payment verification, and product listings.',
    body_markdown: `All prices on 13PlayX are shown in Egyptian Pounds (EGP). Orders placed with InstaPay stay in Payment Pending Verification status until receipt is confirmed.\n\nItems marked as Demo Preview represent sample catalog previews managed by store administration. Stock levels update automatically with every confirmed order.`,
  },
  'shipping-policy': {
    title: 'Shipping Policy',
    subtitle: 'Foam-protected delivery across all Egyptian governorates.',
    body_markdown: `Orders ship within 24 to 48 business hours after payment confirmation or WhatsApp verification.\n\nEstimated delivery is 2 to 4 business days for Cairo, Giza, Alexandria, and Delta governorates, and 3 to 5 business days for Upper Egypt and Red Sea areas. Orders over 4,000 EGP receive Free Shipping automatically.`,
  },
  'return-policy': {
    title: 'Return & Exchange Policy',
    subtitle: 'Straightforward replacement for damaged parcels.',
    body_markdown: `Please inspect your outer package upon delivery. If a figure arrives damaged or missing an accessory, message us on WhatsApp (01554941515) within 48 hours with clear photos for a replacement or refund.\n\nReturned items must remain unused and inside their original packaging.`,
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
    title: 'مجسمات مصممة لتدوم وتخطف الأنظار',
    subtitle: 'تشكيلة منتقاة من مجسمات الميكا المتحركة والوحوش السيبرانية والتصميمات البلاستيكية المصنوعة بعناية داخل استوديو 13PlayX.',
    kicker: 'إصدارات 13PlayX الخاصة',
    primaryCtaLabel: 'تسوق الآن',
    secondaryCtaLabel: 'استكشف المنتجات',
  },
  categories: {
    title: 'تسوق حسب القسم',
    subtitle: 'اختر من بين خطوط إنتاج متنوعة تشمل الميكا، الوحوش السيبرانية، والفينيل الفني.',
  },
  new_arrivals: {
    title: 'وصل حديثًا',
    subtitle: 'أحدث الإصدارات والنماذج المضافة إلى المتجر.',
  },
  promo_banner: {
    title: 'تصميم دقيق وجودة تليق بمقتنياتك',
    subtitle: 'استخدم كود PLAY10 عند إتمام الطلب للحصول على خصم 10% على أول طلب داخل مصر.',
    ctaLabel: 'تصفح العروض',
    badgeText: 'إصدار محدود',
  },
  best_sellers: {
    title: 'الأكثر مبيعًا',
    subtitle: 'المجسمات الأكثر طلبًا بين العملاء وهواة الاقتناء.',
  },
  featured_products: {
    title: 'إصدارات مختارة',
    subtitle: 'أبرز القطع المميزة من تصميم وتنفيذ فريق 13PlayX.',
  },
  why_13playx: {
    title: 'لماذا تختار 13PlayX',
    subtitle: 'نراجع كل مجسم بدقة قبل التغليف والشحن لضمان أفضل تجربة استلام.',
    items: [
      { title: 'تصميمات أصلية', description: 'مجسمات بتفاصيل حادة وتناسق واضح تضيف لمسة قوية لمكتبك.' },
      { title: 'خامات متينة', description: 'بلاستيك ABS عالي الكثافة مع مفاصل قوية تحافظ على ثبات الوضعية.' },
      { title: 'تغليف آمن للشحن', description: 'علب محمية بفوم داخلي تصل بأمان إلى جميع محافظات مصر.' },
      { title: 'دعم وطلب مباشر', description: 'تواصل فوري عبر واتساب ودفع سهل عبر إنستاباي مع مراجعة سريعة.' },
    ],
  },
  newsletter: {
    title: 'اشترك في تنبيهات الإصدارات',
    subtitle: 'كن أول من يعرف عند توفر دفعات جديدة وإصدارات محدودة في المتجر.',
    placeholder: 'اكتب بريدك الإلكتروني',
    buttonLabel: 'اشترك',
  },
};

const SEEDED_AR_CATEGORIES: Record<string, { name: string; description: string }> = {
  'mecha-armor': {
    name: 'ميكا ودروع',
    description: 'مجسمات ميكا بمقياس 1/12 ومفاصل متعددة للحركة مع أسلحة وإكسسوارات قابلة للتبديل.',
  },
  'cyber-beasts': {
    name: 'وحوش سيبرانية',
    description: 'مجسمات كائنات روبوتية متحركة مصنوعة من خامات ABS المتينة ومفاصل ثابتة.',
  },
  'designer-vinyl': {
    name: 'فينيل فني',
    description: 'تصميمات فوكسل ومجسمات فنية محدودة بتشطيب مطفي أنيق يناسب مكاتب الألعاب.',
  },
  'scale-vehicles': {
    name: 'سيارات ونماذج',
    description: 'نماذج سيارات رياضية ومجسمات عرض مصبوبة بتفاصيل دقيقة لهواة التجميع.',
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
  'cyber-beast-mk-iv': {
    name: 'وحش سيبراني Cyber Beast MK-IV',
    short_description: 'مجسم فهد سيبراني باللون الأسود المطفي مع تفاصيل ليموني و28 نقطة حركة.',
    full_description:
      'تم تصميم Cyber Beast MK-IV ليعطيك حرية كاملة في تغيير وضعيات العرض على مكتبك أو رف المقتنيات. يجمع بين ألواح ABS باللون الأسود المطفي ومفاصل قوية تحافظ على ثبات الوضعية، مع ذيل مرن وقاعدة عرض سداسية متزنة.',
    dimensions: 'الطول 24 سم × الارتفاع 13 سم × العرض 8 سم',
    materials: 'بلاستيك ABS عالي التحمل ومفاصل POM ثابتة',
    care_info: 'يُنظف بفرشاة ناعمة أو قطعة قماش جافة، ويُحفظ بعيدًا عن أشعة الشمس المباشرة.',
    specifications: [
      { label: 'المقياس', value: '1/10 للمقتنيات' },
      { label: 'نقاط الحركة', value: '28 مفصل متحرك' },
      { label: 'الإصدار', value: 'الدفعة التجريبية الأولى' },
      { label: 'التشطيب', value: 'أسود مطفي مع ليموني' },
    ],
    tags: ['وحش سيبراني', 'متحرك', 'أسود مطفي', 'إصدار محدود'],
    variantMap: {
      '-STD': { name: 'الإصدار', option_value: 'النسخة الأساسية (أسود مطفي)' },
      '-PLX': { name: 'الإصدار', option_value: 'نسخة مع قاعدة عرض إضافية' },
    },
  },
  'mecha-guardian-aegis-7': {
    name: 'الحارس الآلي Mecha Guardian Aegis-7',
    short_description: 'مجسم ميكا مدرع بمقياس 1/12 مزود بدرع حماية وبندقية قابلة للفك والتركيب.',
    full_description:
      'يجمع Mecha Guardian Aegis-7 بين الدروع البيضاء اللامعة والهيكل المعدني الداكن مع 34 نقطة حركة كاملة. يأتي مع درع وبندقية و4 أطقم يد قابلة للتبديل لتنفيذ مختلف وضعيات الأكشن بسهولة.',
    dimensions: 'الارتفاع 19.5 سم × العرض 11 سم',
    materials: 'بلاستيك ABS محقون مع محاور معدنية في المفاصل الرئيسية',
    care_info: 'في الأجواء الباردة يُفضل تحريك المفاصل برفق قبل تغيير الوضعية.',
    specifications: [
      { label: 'المقياس', value: '1/12 هيكل تكتيكي' },
      { label: 'نقاط الحركة', value: '34 نقطة حركة' },
      { label: 'الملحقات', value: 'درع وبندقية و4 أطقم يد' },
      { label: 'الوزن', value: '420 جم' },
    ],
    tags: ['ميكا', 'مدرع', 'تكتيكي', '1/12'],
    variantMap: {
      '-PW': { name: 'اللون', option_value: 'أبيض لؤلؤي / رمادي داكن' },
    },
  },
  'pixel-monster-voxel-x': {
    name: 'مجسم الفوكسل Pixel Monster Voxel-X',
    short_description: 'مجسم فني هندسي بلونين ليموني وفحمي مع قاعدة عرض متزنة.',
    full_description:
      'تصميم مستوحى من أشكال الفوكسل الكلاسيكية بلمسة عصرية حادة، يجمع بين اللون الليموني المميز لهوية 13PlayX والرمادي الداكن المطفي، مع قاعدة ثقيلة تحافظ على ثبات المجسم على المكتب.',
    dimensions: 'الارتفاع 16 سم × العرض 14 سم × العمق 10 سم',
    materials: 'فينيل سميك عالي الجودة بطبقة حماية مطفية',
    care_info: 'يُمسح بقطعة قماش جافة خالية من الوبر فقط دون استخدام الكحول.',
    specifications: [
      { label: 'السلسلة', value: 'مجسمات 13PlayX الفنية' },
      { label: 'الحركة', value: 'أكتاف ورقبة دوارة' },
      { label: 'القاعدة', value: 'قاعدة حجرية متزنة' },
      { label: 'الألوان', value: 'ليموني وفحمي مطفي' },
    ],
    tags: ['مجسم فني', 'فوكسل', 'ليموني', 'ديكور مكتب'],
    variantMap: {
      '-VC': { name: 'الألوان', option_value: 'ليموني / فحمي' },
    },
  },
};

const SEEDED_AR_CMS: Record<string, { title: string; subtitle: string; body_markdown: string }> = {
  'about-us': {
    title: 'عن 13PlayX',
    subtitle: 'مجسمات وتصميمات بلاستيكية مصنوعة بعناية لهواة الألعاب والعرض المكتبي.',
    body_markdown: `بدأت فكرة 13PlayX بهدف واضح وهو تقديم مجسمات ألعاب وقطع بلاستيكية متقنة تجمع بين قوة الخامة ونظافة التفاصيل وثبات المفاصل.\n\nكل نموذج يمر بمرحلة اختبار ومراجعة دقيقة لحركة المفاصل وتوازن القطع قبل تجهيزه للطلب.\n\nسواء كنت تبحث عن مجسمات ميكا بمقياس 1/12 أو مجسمات فوكسل لمكتب الألعاب، ستجد في 13PlayX قطعًا تمنح مساحتك طابعًا خاصًا.`,
  },
  'contact-us': {
    title: 'تواصل معنا',
    subtitle: 'دعم مباشر عبر واتساب والهاتف والبريد الإلكتروني.',
    body_markdown: `هل لديك استفسار عن المقاسات أو حالة طلبك أو التوافر؟\n\nواتساب وهاتف: 01554941515\nالبريد الإلكتروني: support@13playx.com\nساعات العمل: من السبت إلى الخميس، من 10 صباحًا حتى 8 مساءً بتوقيت القاهرة.\n\nيرجى تجهيز رقم الطلب عند التواصل معنا حتى نتمكن من مساعدتك بأسرع وقت.`,
  },
  'privacy-policy': {
    title: 'سياسة الخصوصية',
    subtitle: 'كيف نحافظ على سرية بياناتك ومعلومات طلباتك في 13PlayX.',
    body_markdown: `نجمع في 13PlayX البيانات الضرورية فقط لتجهيز وتأكيد وتوصيل طلبك، مثل الاسم ورقم الهاتف وعنوان الشحن وصورة التحويل الاختيارية.\n\nلا نشارك أو نبيع بيانات العملاء لأي جهة خارجية، ويتم مراجعة صور تحويلات إنستاباي من قبل فريق الطلبات المختص فقط.`,
  },
  'terms-conditions': {
    title: 'الشروط والأحكام',
    subtitle: 'القواعد المنظمة للطلبات وتأكيد الدفع والأسعار.',
    body_markdown: `جميع الأسعار في متجر 13PlayX معروضة بالجنيه المصري. الطلبات المسجلة عبر إنستاباي تبقى في حالة انتظار تأكيد الدفع حتى تتم مطابقة التحويل من قبل الفريق.\n\nالمنتجات التي تحمل شارة نموذج تجريبي هي عينات أولية قابلة للتعديل من لوحة التحكم، ويتم تحديث المخزون تلقائيًا مع كل طلب مؤكد.`,
  },
  'shipping-policy': {
    title: 'سياسة الشحن والتوصيل',
    subtitle: 'شحن سريع وتغليف محمي لجميع محافظات مصر.',
    body_markdown: `يتم تجهيز وشحن الطلبات خلال 24 إلى 48 ساعة عمل بعد تأكيد التحويل أو مراجعة الطلب عبر واتساب.\n\nتتراوح مدة التوصيل بين 2 و4 أيام عمل للقاهرة والجيزة والإسكندرية والدلتا، ومن 3 إلى 5 أيام عمل لمحافظات الصعيد والبحر الأحمر. الطلبات التي تتجاوز 4,000 ج.م تحصل على شحن مجاني تلقائيًا.`,
  },
  'return-policy': {
    title: 'سياسة الاستبدال والاسترجاع',
    subtitle: 'فحص سهل واستبدال سريع في حال وجود أي تلف أثناء الشحن.',
    body_markdown: `يرجى فحص الطرد عند الاستلام. في حال وصول أي مجسم بتلف ناتج عن الشحن أو نقص في الملحقات، تواصل معنا عبر واتساب (01554941515) خلال 48 ساعة مع صور واضحة ليتم استبدال القطعة أو رد المبلغ فورًا.\n\nيشترط للاسترجاع أن يكون المنتج غير مستخدم وفي عبوته الأصلية.`,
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
