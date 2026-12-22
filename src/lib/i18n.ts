// Tiny i18n helpers — no framework, just enough for EN ↔ AR.
//
// Locale is "en" by default; pages under /ar are "ar". The root layout reads
// the x-pathname header (set by middleware.ts) to pick lang/dir.

export type Locale = "en" | "ar";

export const LOCALES: Locale[] = ["en", "ar"];

export const localeFromPath = (pathname: string): Locale =>
  pathname.startsWith("/ar/") || pathname === "/ar" ? "ar" : "en";

export const isRtl = (locale: Locale) => locale === "ar";

// Build a path in the target locale from a "logical" path (always EN-shaped).
export const localizedPath = (path: string, locale: Locale) => {
  const clean = path.startsWith("/") ? path : `/${path}`;
  return locale === "ar" ? `/ar${clean}` : clean;
};

// Given the current pathname, return the equivalent path in the other locale.
// "/developers/foo" ↔ "/ar/developers/foo", "/" ↔ "/ar".
export function switchLocaleHref(pathname: string, target: Locale): string {
  // Strip locale prefix and query/hash off if any
  const [pathOnly, query = ""] = pathname.split("?");
  const stripped =
    pathOnly === "/ar"
      ? "/"
      : pathOnly.startsWith("/ar/")
        ? pathOnly.slice(3)
        : pathOnly;
  const withLocale = target === "ar"
    ? stripped === "/"
      ? "/ar"
      : `/ar${stripped}`
    : stripped;
  return query ? `${withLocale}?${query}` : withLocale;
}

// UI string dictionary — keep small and grow as we add bilingual pages.
type Strings = Record<string, { en: string; ar: string }>;
const S: Strings = {
  "nav.developers": { en: "Developers", ar: "المطورون" },
  "nav.properties": { en: "Properties", ar: "العقارات" },
  "nav.areas": { en: "Areas", ar: "المناطق" },
  "nav.compounds": { en: "Compounds", ar: "الكمبوندات" },
  "nav.newLaunches": { en: "New Launches", ar: "إطلاقات جديدة" },
  "nav.explore": { en: "Explore", ar: "استكشف" },
  "nav.projects": { en: "Projects", ar: "المشاريع" },
  "nav.map": { en: "Map", ar: "الخريطة" },

  "foot.updatedLabel": { en: "Live inventory", ar: "إنفنتوري حي" },
  "foot.cta1": { en: "Found one you like?", ar: "لقيت حاجة عجبتك؟" },
  "foot.cta2": { en: "We call you back.", ar: "هنكلمك إحنا." },
  "foot.call": { en: "Call us", ar: "كلمنا" },
  "foot.whatsapp": { en: "WhatsApp", ar: "واتساب" },
  "foot.about": {
    en: "Egypt’s property marketplace. Primary homes from trusted developers, with live prices.",
    ar: "سوق العقارات في مصر. وحدات من مطورين موثوقين بأسعار محدثة.",
  },
  "foot.browse": { en: "Browse", ar: "تصفح" },
  "foot.topAreas": { en: "Top areas", ar: "أهم المناطق" },
  "foot.topDevs": { en: "Top developers", ar: "أهم المطورين" },
  "foot.rights": {
    en: "Prices and availability come from our live inventory.",
    ar: "الأسعار والمتاح من الإنفنتوري بتاعنا.",
  },
  "foot.facebook": { en: "Facebook", ar: "فيسبوك" },

  "areas.heading": { en: "Areas", ar: "المناطق" },
  "areas.sub.tpl": { en: "{n} areas across Egypt with live units", ar: "{n} منطقة في مصر فيها وحدات متاحة" },
  "devs.rest": { en: "All developers", ar: "كل المطورين" },

  "proj.back": { en: "Projects", ar: "المشاريع" },
  "proj.from": { en: "Starting from", ar: "تبدأ من" },
  "proj.whatsapp": { en: "WhatsApp us", ar: "واتساب" },
  "proj.call": { en: "Call now", ar: "اتصل دلوقتي" },
  "proj.liveUnits": { en: "live units", ar: "وحدة متاحة" },
  "proj.priceRange": { en: "Price range", ar: "الأسعار" },
  "proj.types": { en: "Unit types", ar: "أنواع الوحدات" },
  "proj.area.tpl": { en: "{r} m²", ar: "{r} م²" },
  "proj.allDev.tpl": { en: "All projects by {d}", ar: "كل مشاريع {d}" },
  "proj.unitsTitle.tpl": { en: "{n} available units", ar: "{n} وحدة متاحة" },
  "proj.all": { en: "All", ar: "الكل" },
  "proj.none": { en: "No units listed in this project right now", ar: "مفيش وحدات متاحة في المشروع ده دلوقتي" },
  "proj.prev": { en: "Previous", ar: "السابق" },
  "proj.next": { en: "Next", ar: "التالي" },
  "proj.page.tpl": { en: "Page {a} of {b}", ar: "صفحة {a} من {b}" },
  "proj.showing.tpl": { en: "Showing {a}–{b} of {n}", ar: "عرض {a}–{b} من {n}" },
  "proj.phases": { en: "Phases", ar: "المراحل" },
  "proj.phasesSub.tpl": { en: "{n} phases with units available now", ar: "{n} مرحلة فيها وحدات متاحة دلوقتي" },
  "proj.noPhase": { en: "No phase named", ar: "من غير مرحلة" },
  "proj.allPhases": { en: "All phases", ar: "كل المراحل" },
  "unit.developer": { en: "Developer", ar: "المطور" },
  "unit.project": { en: "Project", ar: "المشروع" },
  "unit.phase": { en: "Phase", ar: "المرحلة" },
  "unit.unit": { en: "This unit", ar: "الوحدة دي" },
  "unit.where": { en: "Where this unit sits", ar: "الوحدة دي تبع إيه" },
  "unit.price": { en: "Price", ar: "السعر" },
  "unit.down": { en: "Down payment", ar: "المقدم" },
  "unit.monthly": { en: "Monthly", ar: "القسط الشهري" },
  "unit.plan": { en: "Plan", ar: "خطة السداد" },
  "unit.years.tpl": { en: "{y} years", ar: "{y} سنين" },
  "unit.pct.tpl": { en: "{p}% of the price", ar: "{p}% من السعر" },
  "unit.details": { en: "Unit details", ar: "تفاصيل الوحدة" },
  "unit.type": { en: "Type", ar: "النوع" },
  "unit.beds": { en: "Bedrooms", ar: "غرف النوم" },
  "unit.baths": { en: "Bathrooms", ar: "الحمامات" },
  "unit.area": { en: "Area", ar: "المساحة" },
  "unit.finishing": { en: "Finishing", ar: "التشطيب" },
  "unit.ready": { en: "Delivery", ar: "التسليم" },
  "unit.overview": { en: "Overview", ar: "نظرة عامة" },
  "unit.devProjects.tpl": { en: "{n} projects", ar: "{n} مشروع" },
  "unit.projUnits.tpl": { en: "{n} live units", ar: "{n} وحدة متاحة" },
  "unit.phaseUnits.tpl": { en: "{n} live units in this phase", ar: "{n} وحدة متاحة في المرحلة دي" },
  "unit.moreProject.tpl": { en: "More in {p}", ar: "وحدات تانية في {p}" },
  "unit.moreArea.tpl": { en: "More in {a}", ar: "وحدات تانية في {a}" },
  "unit.seeAll": { en: "See all", ar: "شوف الكل" },

  "home.searchPh": { en: "Project, developer or area", ar: "مشروع، مطور أو منطقة" },
  "home.allAreas": { en: "All areas", ar: "كل المناطق" },
  "home.allTypes": { en: "Any type", ar: "أي نوع" },
  "home.search": { en: "Search", ar: "بحث" },
  "home.launchLabel": { en: "New launches", ar: "إطلاقات جديدة" },
  "home.launchTitle": { en: "Just opened for booking", ar: "لسه فاتحة حجز" },
  "home.launchSub": {
    en: "Projects in their first release, before they reach the full inventory.",
    ar: "مشاريع في أول طرح ليها، قبل ما تنزل الإنفنتوري كله.",
  },
  "home.launchCta": { en: "See new launches", ar: "شوف الإطلاقات" },
  "home.mapLabel": { en: "On the map", ar: "على الخريطة" },
  "home.mapTitle.tpl": { en: "{n} projects on the map", ar: "{n} مشروع على الخريطة" },
  "home.mapSub": {
    en: "Start from a location and see every project around it.",
    ar: "ابدأ من مكان وشوف كل المشاريع اللي حواليه.",
  },
  "home.mapCta": { en: "Open the map", ar: "افتح الخريطة" },
  "home.invLabel": { en: "The inventory, right now", ar: "الإنفنتوري دلوقتي" },
  "home.lastUpdated": { en: "Last updated", ar: "آخر تحديث" },
  "home.today": { en: "today", ar: "النهارده" },
  "home.yesterday": { en: "yesterday", ar: "امبارح" },
  "home.daysAgo.tpl": { en: "{n} days ago", ar: "من {n} يوم" },
  "home.unitsLine": { en: "live units you can buy today", ar: "وحدة متاحة للبيع النهارده" },
  "home.unitsSub": {
    en: "Each one with its price, down payment and plan.",
    ar: "كل وحدة بسعرها ومقدمها وخطة سدادها.",
  },
  "home.projects": { en: "projects", ar: "مشروع" },
  "home.developers": { en: "developers", ar: "مطور" },
  "home.areas": { en: "areas", ar: "منطقة" },
  "home.projectsSub": { en: "With units on sale now", ar: "فيها وحدات متاحة" },
  "home.developersSub": { en: "With live units", ar: "عندهم وحدات متاحة" },
  "home.areasSub": { en: "Cities and coasts", ar: "مدن وسواحل" },
  "home.latest": { en: "Featured units", ar: "وحدات مميزة" },
  "home.allUnits.tpl": { en: "All {n} units", ar: "كل الـ {n} وحدة" },
  "home.downYears.tpl": { en: "{p}% down · {y} yrs", ar: "مقدم {p}% · {y} سنين" },
  "home.where": { en: "Where the units are", ar: "الوحدات فين" },
  "home.allAreasLink.tpl": { en: "All {n} areas", ar: "كل الـ {n} منطقة" },
  "home.most": { en: "Most units", ar: "أكتر وحدات" },
  "home.liveUnits.tpl": { en: "{n} live units", ar: "{n} وحدة متاحة" },
  "home.byType": { en: "By type", ar: "حسب النوع" },
  "home.seeUnits": { en: "See live units", ar: "شوف الوحدات" },
  "home.topProjects": { en: "Top projects", ar: "أهم المشاريع" },
  "home.allProjects.tpl": { en: "All {n} projects", ar: "كل الـ {n} مشروع" },
  "home.by.tpl": { en: "By {d}", ar: "من {d}" },
  "home.from.tpl": { en: "From {p}", ar: "تبدأ من {p}" },
  "home.topDevs": { en: "Top developers", ar: "أهم المطورين" },
  "home.allDevs.tpl": { en: "All {n} developers", ar: "كل الـ {n} مطور" },
  "home.rank.tpl": { en: "No. {n} by live units", ar: "رقم {n} في عدد الوحدات" },
  "home.devProjects.tpl": { en: "{n} projects", ar: "{n} مشروع" },
  "mp.hint": { en: "Tap a dot to see what is available there.", ar: "دوس على نقطة عشان تشوف المتاح فيها." },
  "mp.none": { en: "Nothing available here now", ar: "مفيش متاح هنا دلوقتي" },
  "mp.buildings.tpl": { en: "{n} buildings", ar: "{n} عمارة" },
  "mp.seeUnits": { en: "See the units", ar: "شوف الوحدات" },
  "mp.zoomIn": { en: "Zoom in", ar: "تكبير" },
  "mp.zoomOut": { en: "Zoom out", ar: "تصغير" },
  "mp.reset": { en: "Reset", ar: "رجوع" },
  "mp.close": { en: "Close", ar: "إغلاق" },
  "mp.edit.title": { en: "Placing dots", ar: "وضع النقط" },
  "mp.edit.click": { en: "Click the plan where the dot should sit, then tick what it covers.", ar: "دوس على مكان النقطة في الصورة، وبعدين علّم على اللي بتغطيه." },
  "mp.edit.label": { en: "Name shown on the dot", ar: "الاسم اللي يظهر على النقطة" },
  "mp.edit.add": { en: "Add dot", ar: "أضف النقطة" },
  "mp.edit.cancel": { en: "Cancel", ar: "إلغاء" },
  "mp.edit.remove": { en: "Remove", ar: "شيل" },
  "mp.edit.save": { en: "Save dots", ar: "احفظ النقط" },
  "mp.edit.saved": { en: "Saved", ar: "اتحفظ" },
  "mp.edit.failed": { en: "Could not save", ar: "ما اتحفظش" },
  "mp.edit.used": { en: "on a dot", ar: "على نقطة" },
  "mp.edit.other": { en: "No building number", ar: "من غير رقم عمارة" },
  "home.seeProjects": { en: "See projects", ar: "شوف المشاريع" },

  "dev.label": { en: "Real Estate Developer", ar: "مطور عقاري" },
  "dev.establishedShort": { en: "Est.", ar: "تأسست" },
  "dev.projects": { en: "Projects", ar: "المشاريع" },
  "dev.homesAvailable": { en: "Homes Available", ar: "وحدات متاحة" },
  "dev.areas": { en: "Areas", ar: "المناطق" },
  "dev.startingFrom": { en: "Starting From", ar: "تبدأ من" },

  "compound.video": { en: "Project Video", ar: "فيديو المشروع" },

  "lead.exclusive": { en: "Exclusive", ar: "حصرياً" },
  "lead.newLaunches": { en: "New Launches", ar: "إطلاقات جديدة" },
  "lead.priceListTitle": {
    en: "Price List & Offers",
    ar: "قائمة الأسعار والعروض",
  },
  "lead.priceListSub": {
    en: "Latest prices, payment plans and availability — sent to you directly.",
    ar: "أحدث الأسعار وخطط السداد والوحدات المتاحة — مباشرةً إليك.",
  },
  "lead.beFirstTitle": {
    en: "Be First to Know",
    ar: "كن أول من يعلم",
  },
  "lead.beFirstSub": {
    en: "Register your interest and we'll alert you the moment new units are released.",
    ar: "سجّل اهتمامك وسنخبرك فور إطلاق وحدات جديدة.",
  },
  "lead.namePlaceholder": { en: "Your name", ar: "اسمك" },
  "lead.phonePlaceholder": { en: "Phone number", ar: "رقم الهاتف" },
  "lead.ctaPriceList": {
    en: "Get the Price List",
    ar: "احصل على قائمة الأسعار",
  },
  "lead.ctaRegister": {
    en: "Register My Interest",
    ar: "سجّل اهتمامي",
  },
  "lead.privacyNote": {
    en: "No spam — just deals. Lead capture activates with the database.",
    ar: "بدون رسائل مزعجة — صفقات فقط. يتم تفعيل التواصل عند ربط قاعدة البيانات.",
  },

  "section.projectsBy": { en: "Projects by", ar: "مشاريع" },
  "section.availableHomes": { en: "Available Homes", ar: "الوحدات المتاحة" },
  "section.seeAll": { en: "See all", ar: "عرض الكل" },
  "section.whereBuilds": { en: "Where", ar: "أين تبني" },
  "section.whereBuilds.suffix": { en: "Builds", ar: "" },
  "section.noUnits": {
    en: "No primary units currently listed for",
    ar: "لا توجد وحدات أولية مدرجة حالياً لـ",
  },
  "section.registerHint": {
    en: "Register your interest above and our team will reach out as soon as inventory becomes available.",
    ar: "سجّل اهتمامك أعلاه وسيتواصل معك فريقنا فور توفر وحدات جديدة.",
  },
  "section.faqLabel": { en: "Questions & Answers", ar: "أسئلة وأجوبة" },
  "section.faqHeading": { en: "FAQ", ar: "الأسئلة الشائعة" },

  // Developer page v2 (high-conversion)
  "dev.waCta": { en: "Get prices on WhatsApp", ar: "اعرف الأسعار على واتساب" },
  "dev.callCta": { en: "Call now", ar: "اتصل الآن" },
  "dev.browseByType": { en: "Browse by type", ar: "تصفّح حسب النوع" },
  "dev.units": { en: "units", ar: "وحدة" },
  "dev.from": { en: "From", ar: "من" },
  "dev.perMonth": { en: "/mo", ar: "/شهر" },
  "dev.down": { en: "down", ar: "مقدم" },
  "dev.beds": { en: "beds", ar: "غرف" },
  "dev.delivery": { en: "Delivery", ar: "الاستلام" },
  "dev.readyNow": { en: "Ready now", ar: "استلام فوري" },
  "dev.seeAllType": { en: "See all", ar: "عرض الكل" },
  "dev.replyFast": {
    en: "We reply on WhatsApp within ~5 min · verified official pricing.",
    ar: "نرد على واتساب خلال ٥ دقائق · أسعار رسمية موثّقة.",
  },
  "dev.pricesUpdated": {
    en: "Prices are indicative and subject to change.",
    ar: "الأسعار استرشادية وقابلة للتغيير.",
  },
  "dev.buildingSince": { en: "Building since", ar: "خبرة منذ" },
  "dev.formTitle": { en: "Get the full price list", ar: "احصل على قائمة الأسعار كاملة" },
  "dev.formSub": {
    en: "Prices, payment plans and availability — sent to you directly.",
    ar: "الأسعار وخطط السداد والوحدات المتاحة — مباشرةً إليك.",
  },
  "dev.formSubmit": { en: "Send me the prices", ar: "أرسل لي الأسعار" },
  "dev.formSending": { en: "Sending…", ar: "جارٍ الإرسال…" },
  "dev.formDone": { en: "Got it — we'll message you shortly.", ar: "تم — سنراسلك قريباً." },
  "dev.orChat": { en: "or chat on WhatsApp now", ar: "أو تواصل على واتساب الآن" },
  // Developer explorer (drill-down + AI + live)
  "dev.waAgent": { en: "WhatsApp developer agent", ar: "واتساب مع مستشار المطوّر" },
  "dev.callAgent": { en: "Call developer agent", ar: "اتصل بمستشار المطوّر" },
  "dev.liveNow": { en: "Live now", ar: "متاح الآن" },
  "dev.tooMany": { en: "Too many options?", ar: "خيارات كثيرة؟" },
  "dev.tooManySub": {
    en: "Tell our AI advisor your budget and needs — get matched in seconds.",
    ar: "أخبر مستشارنا الذكي بميزانيتك واحتياجك — واحصل على الأنسب في ثوانٍ.",
  },
  "dev.chatAi": { en: "Chat with AI to find your home", ar: "تحدّث مع الذكاء الاصطناعي" },
  "dev.chooseType": { en: "Choose a property type", ar: "اختر نوع الوحدة" },
  "dev.chooseBeds": { en: "Choose bedrooms", ar: "اختر عدد الغرف" },
  "dev.chooseArea": { en: "Choose an area", ar: "اختر المنطقة" },
  "dev.studio": { en: "Studio", ar: "استوديو" },
  "dev.bed": { en: "Bed", ar: "غرفة" },
  "dev.bedsPlus": { en: "+", ar: "+" },
  "dev.allTypes": { en: "All types", ar: "كل الأنواع" },
  "dev.back": { en: "Back", ar: "رجوع" },
  "dev.viewUnits": { en: "View units", ar: "عرض الوحدات" },
  "dev.askAboutSel": { en: "WhatsApp about this", ar: "واتساب عن هذا" },

  "cta.interestedIn": { en: "Interested in", ar: "مهتم بـ" },
  "cta.browseAll": {
    en: "Browse every available home or request a callback from our team.",
    ar: "تصفح كل الوحدات المتاحة أو اطلب اتصالاً من فريقنا.",
  },
  "cta.callbackPosted": {
    en: "Request a callback and we'll keep you posted on every new launch.",
    ar: "اطلب اتصالاً وسنبقيك على اطلاع بكل إطلاق جديد.",
  },
  "cta.viewAll": { en: "View All Homes", ar: "عرض كل الوحدات" },
  "cta.explore": { en: "Explore Developers", ar: "تصفح المطورين" },

  "index.title.dev": {
    en: "Real Estate Developers in Egypt — DealFinder",
    ar: "مطورو العقارات في مصر — DealFinder",
  },
  "index.heading.dev": { en: "Developers", ar: "المطورون" },
  "index.subtitle.dev.tpl": {
    en: "{a} developers · {b} with available homes",
    ar: "{a} مطور · {b} لديهم وحدات متاحة",
  },
  "index.cardAvailable.tpl": {
    en: "{n} homes available",
    ar: "{n} وحدة متاحة",
  },
  "index.cardEmpty": {
    en: "View developer profile",
    ar: "عرض ملف المطور",
  },

  // /design — Nawy-style project explorer (cards, map, project panel)
  "design.search": { en: "Project or location", ar: "مشروع أو منطقة" },
  "design.allAreas": { en: "All areas", ar: "كل المناطق" },
  "design.allTypes": { en: "Unit type", ar: "نوع الوحدة" },
  "design.anyPrice": { en: "Price", ar: "السعر" },
  "design.upTo.tpl": { en: "Up to {v}", ar: "حتى {v}" },
  "design.cards": { en: "Cards", ar: "كروت" },
  "design.map": { en: "Map", ar: "خريطة" },
  "design.count.tpl": {
    en: "{p} projects · {u} units",
    ar: "{p} مشروع · {u} وحدة",
  },
  "design.by.tpl": { en: "By {d}", ar: "من {d}" },
  "design.units.tpl": { en: "{n} units", ar: "{n} وحدة" },
  "design.primaryUnits.tpl": {
    en: "{n} primary units",
    ar: "{n} وحدة أولية",
  },
  "design.ready.tpl": { en: "Ready {y}", ar: "استلام {y}" },
  "design.down.tpl": { en: "From {p}% down", ar: "مقدم من {p}%" },
  "design.years.tpl": { en: "Up to {y} yrs", ar: "حتى {y} سنة" },
  "design.more.tpl": { en: "+{n}", ar: "+{n}" },
  "design.showMore": { en: "Show more", ar: "عرض المزيد" },
  "design.noResults": {
    en: "No projects match these filters.",
    ar: "مفيش مشاريع بالفلاتر دي.",
  },
  "design.tabUnits": { en: "Available units", ar: "الوحدات المتاحة" },
  "design.tabPlans": { en: "Payment plans", ar: "أنظمة السداد" },
  "design.beds.tpl": { en: "{r} beds", ar: "{r} غرف" },
  "design.plan.tpl": {
    en: "{d}% down, {y} years",
    ar: "مقدم {d}%، {y} سنين",
  },
  "design.planUnits.tpl": { en: "{n} units", ar: "{n} وحدة" },
  "design.noPlans": {
    en: "No payment plans in our data for this project yet.",
    ar: "مفيش أنظمة سداد في الداتا بتاعتنا للمشروع ده لسه.",
  },
  "design.close": { en: "Close", ar: "إغلاق" },
  "design.pre.a": { en: "Close", ar: "اقفل" },
  "design.pre.b": { en: "the deal.", ar: "الصفقة." },
  "design.pre.c": { en: "Open the door.", ar: "وافتح الباب." },
  "design.live": { en: "Live inventory", ar: "متاح دلوقتي" },
  "design.heroTitle.tpl": {
    en: "{u} live units in {p} projects",
    ar: "{u} وحدة متاحة في {p} مشروع",
  },
  "design.heroSub": {
    en: "Every primary project in Egypt, straight from our inventory.",
    ar: "كل المشاريع الأولية في مصر، من الإنفنتوري بتاعنا مباشرة.",
  },
  "design.openPage": { en: "Project page", ar: "صفحة المشروع" },
  "design.nav.projects": { en: "Projects", ar: "المشاريع" },
  "design.nav.developers": { en: "Developers", ar: "المطورين" },
  "design.updated.tpl": { en: "Updated {d}", ar: "آخر تحديث {d}" },
  "design.tabFacts": { en: "Details", ar: "التفاصيل" },
  "design.tabMasterplan": { en: "Masterplan", ar: "الماستر بلان" },
  "design.openFull": { en: "Open full size", ar: "افتح بالحجم الكامل" },
  "design.f.location": { en: "Location", ar: "المكان" },
  "design.f.delivery": { en: "Delivery", ar: "الاستلام" },
  "design.f.sizes": { en: "Unit sizes", ar: "مساحات الوحدات" },
  "design.f.ppm": { en: "Price per m²", ar: "سعر المتر" },
  "design.f.finishing": { en: "Finishing", ar: "التشطيب" },
  "design.f.down": { en: "Down payment", ar: "المقدم" },
  "design.f.years": { en: "Instalments", ar: "التقسيط" },
  "design.f.plans": { en: "Payment plans", ar: "أنظمة السداد" },
  "design.f.buildings": { en: "Buildings", ar: "المباني" },
  "design.f.floors": { en: "Floors", ar: "الأدوار" },
  "design.f.gardens": { en: "Units with a garden", ar: "وحدات بحديقة" },
  "design.f.maint": { en: "Maintenance", ar: "الصيانة" },
  "design.f.updated": { en: "Last update", ar: "آخر تحديث" },
  "design.fromDown.tpl": { en: "From {p}%", ar: "من {p}%" },
  "design.upToYears.tpl": { en: "Up to {y} years", ar: "حتى {y} سنة" },
  "design.downYears.tpl": { en: "{p}% down · {y} yrs", ar: "مقدم {p}% · {y} سنة" },
  "design.baths.tpl": { en: "{r} baths", ar: "{r} حمام" },
  "design.fin.finished": { en: "Finished", ar: "متشطب" },
  "design.fin.not_finished": { en: "Core and shell", ar: "بدون تشطيب" },
  "design.fin.semi_finished": { en: "Semi finished", ar: "نص تشطيب" },
  "design.fin.furnished": { en: "Furnished", ar: "مفروش" },
  "design.fin.flexi_finished": { en: "Flexi finished", ar: "تشطيب اختياري" },
  "design.mapHint": {
    en: "Click a project on the map to open it.",
    ar: "دوس على أي مشروع على الخريطة عشان تفتحه.",
  },
};

export function t(key: keyof typeof S | string, locale: Locale): string {
  const entry = S[key as keyof typeof S];
  if (!entry) return key;
  return entry[locale] ?? entry.en;
}

export function tpl(
  key: keyof typeof S | string,
  locale: Locale,
  vars: Record<string, string | number>
): string {
  let s = t(key, locale);
  for (const [k, v] of Object.entries(vars)) s = s.replaceAll(`{${k}}`, String(v));
  return s;
}
