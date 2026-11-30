export type SiteThemePresetId =
  | 'heritage'
  | 'desert-royal'
  | 'oasis-emerald'
  | 'najdi-slate'
  | 'custom';

export type SiteButtonRadius = 'sharp' | 'rounded' | 'pill';

export type AnnouncementTargetPage =
  | 'listings'
  | 'pricing'
  | 'add'
  | 'occasions'
  | 'contact'
  | 'commission'
  | 'breeds';

export type AnnouncementTone = 'dark-gold' | 'primary' | 'warm-cream';

export type EditablePageBannerKey =
  | 'listings'
  | 'breeds'
  | 'breeders'
  | 'services'
  | 'how-it-works'
  | 'occasions'
  | 'guides'
  | 'pricing'
  | 'commission'
  | 'about'
  | 'contact'
  | 'help';

export interface HeroSlideCustomization {
  id: string;
  badgeAr: string;
  titleAr: string;
  accentAr: string;
  descriptionAr: string;
}

export interface PageBannerCustomization {
  eyebrowAr: string;
  titleAr: string;
  titleAccentAr: string;
  subHeadlineAr: string;
}

export interface SiteCustomizationConfig {
  updatedAt: string;
  theme: {
    preset: SiteThemePresetId;
    primaryColor: string;
    accentColor: string;
    canvasColor: string;
    surfaceColor: string;
    buttonRadius: SiteButtonRadius;
  };
  announcementBar: {
    enabled: boolean;
    textAr: string;
    ctaLabelAr: string;
    ctaTarget: AnnouncementTargetPage;
    tone: AnnouncementTone;
  };
  hero: {
    slides: HeroSlideCustomization[];
    primaryCtaAr: string;
    secondaryCtaAr: string;
    showSideVisuals: boolean;
    overlayOpacity: number;
  };
  sections: {
    categories: {
      eyebrowAr: string;
      titleAr: string;
      subtitleAr: string;
    };
    latestListings: {
      eyebrowAr: string;
      titleAr: string;
      subtitleAr: string;
    };
    boostSpotlight: {
      eyebrowAr: string;
      titleAr: string;
      descriptionAr: string;
      ctaLabelAr: string;
    };
    dualAction: {
      buyerTitleAr: string;
      buyerDescAr: string;
      buyerCtaAr: string;
      sellerTitleAr: string;
      sellerDescAr: string;
      sellerCtaAr: string;
    };
    packages: {
      eyebrowAr: string;
      titleAr: string;
      subtitleAr: string;
    };
    faq: {
      eyebrowAr: string;
      titleAr: string;
      subtitleAr: string;
    };
    quickContact: {
      eyebrowAr: string;
      titleAr: string;
      descriptionAr: string;
      primaryBtnAr: string;
      secondaryBtnAr: string;
    };
  };
  pageBanners: Record<EditablePageBannerKey, PageBannerCustomization>;
  brand: {
    nameAr: string;
    taglineAr: string;
    contactPhone: string;
    contactWhatsapp: string;
    contactEmail: string;
    supportHoursAr: string;
    aboutHeaderTitleAr: string;
    aboutHeaderSubtitleAr: string;
    aboutMeetTitleAr: string;
    aboutCtaTitleAr: string;
    footerDescriptionAr: string;
    footerCopyrightAr: string;
  };
  visibility: {
    showCategoriesSection: boolean;
    showLatestListingsSection: boolean;
    showActivityTicker: boolean;
    showHowItWorksSection: boolean;
    showPriceIndexSection: boolean;
    showBoostSpotlight: boolean;
    showDualAction: boolean;
    showPackagesSection: boolean;
    showFaqSection: boolean;
    showQuickContactSection: boolean;
  };
}

export interface SiteThemePresetMeta {
  id: Exclude<SiteThemePresetId, 'custom'>;
  nameAr: string;
  descAr: string;
  primaryColor: string;
  accentColor: string;
  canvasColor: string;
  surfaceColor: string;
}

export const SITE_THEME_PRESETS: SiteThemePresetMeta[] = [
  {
    id: 'heritage',
    nameAr: 'التراثي الدافئ (الافتراضي)',
    descAr: 'بني قهوة عربية مع ذهبي صحراوي وخلفية رملية هادئة',
    primaryColor: '#3D2E20',
    accentColor: '#C79A54',
    canvasColor: '#FFFFFF',
    surfaceColor: '#F7F4EE',
  },
  {
    id: 'desert-royal',
    nameAr: 'الذهبي الملكي',
    descAr: 'إسبريسو غامق مع لمسات ذهبية ساطعة وبياض نقي',
    primaryColor: '#291D12',
    accentColor: '#D4A03E',
    canvasColor: '#FFFFFF',
    surfaceColor: '#FAF5EB',
  },
  {
    id: 'oasis-emerald',
    nameAr: 'الواحة السعودية',
    descAr: 'أخضر نخيل رصين مع ذهبي ترابي وبطاقات دافئة',
    primaryColor: '#1E4631',
    accentColor: '#C59B4F',
    canvasColor: '#FFFFFF',
    surfaceColor: '#F4F6F1',
  },
  {
    id: 'najdi-slate',
    nameAr: 'النجدي الحديث',
    descAr: 'رمادي فحمي داكن مع نحاسي أنيق وتباين عالٍ',
    primaryColor: '#23272E',
    accentColor: '#C28B4E',
    canvasColor: '#FFFFFF',
    surfaceColor: '#F5F4F1',
  },
];

export const EDITABLE_PAGE_BANNER_LABELS: Record<EditablePageBannerKey, string> = {
  listings: 'دليل إعلانات المواشي',
  breeds: 'مؤشر الأسعار الموسمي',
  breeders: 'المربون الموثقون',
  services: 'خدمات مِرباح والأدوات',
  'how-it-works': 'كيف يعمل مِرباح',
  occasions: 'إعلانات المناسبات والعقيقة',
  guides: 'مقالات وأدلة المربين',
  pricing: 'صفحة امتيازاتنا والباقات',
  commission: 'صفحة عمولة الموقع (1%)',
  about: 'صفحة عن مِرباح',
  contact: 'صفحة تواصل معنا',
  help: 'مركز المساعدة والأسئلة',
};

export function createDefaultSiteCustomization(nowIso = new Date().toISOString()): SiteCustomizationConfig {
  return {
    updatedAt: nowIso,
    theme: {
      preset: 'heritage',
      primaryColor: '#3D2E20',
      accentColor: '#C79A54',
      canvasColor: '#FFFFFF',
      surfaceColor: '#F7F4EE',
      buttonRadius: 'rounded',
    },
    announcementBar: {
      enabled: false,
      textAr: 'إطلاق موسمي: انشر أول إعلانين لك مجاناً واستفد من التمييز الأسبوعي في مِرباح',
      ctaLabelAr: 'استكشف الباقات',
      ctaTarget: 'pricing',
      tone: 'dark-gold',
    },
    hero: {
      slides: [
        {
          id: 'marketplace',
          badgeAr: 'وجهتك الرقمية للمواشي والسلالات الأصيلة في السعودية',
          titleAr: 'سوق المواشي السعودية',
          accentAr: 'أصالة السلالات وسهولة الاختيار',
          descriptionAr:
            'اكتشف أفضل المواشي والسلالات الأصيلة، وتواصل مباشرة مع المربين وأصحاب المواشي في جميع مناطق المملكة.',
        },
        {
          id: 'breeds',
          badgeAr: 'سلالات موثوقة من مربين معتمدين',
          titleAr: 'اكتشف السلالات الأصيلة',
          accentAr: 'نعيمي · نجدي · حري وأكثر',
          descriptionAr:
            'تصفح إعلانات السلالات السعودية بوضوح في المواصفات، وقارن العروض مباشرة قبل التواصل مع المربي.',
        },
        {
          id: 'sellers',
          badgeAr: 'عرض مباشر من المربي إلى المشتري',
          titleAr: 'مواشيك تستحق أفضل عرض',
          accentAr: 'أضف إعلانك وابدأ البيع بثقة',
          descriptionAr:
            'انشر إعلانك بمواصفات واضحة وتواصل مع مشترين جادين في أنحاء المملكة بدون وسطاء.',
        },
      ],
      primaryCtaAr: 'أضف إعلانك',
      secondaryCtaAr: 'تصفح الإعلانات',
      showSideVisuals: true,
      overlayOpacity: 25,
    },
    sections: {
      categories: {
        eyebrowAr: 'تصفح الفئات والمواشي السعودية',
        titleAr: 'سلالات وأنواع الحلال في مكان واحد',
        subtitleAr: 'اختر الفئة أو السلالة للوصول الفوري إلى العروض النشطة في جميع مناطق المملكة.',
      },
      latestListings: {
        eyebrowAr: 'معرض الإعلانات',
        titleAr: 'أحدث إعلانات المواشي',
        subtitleAr: 'صفّح، قارن، وافتح الإعلان الذي يناسبك.',
      },
      boostSpotlight: {
        eyebrowAr: 'باقات التمييز',
        titleAr: 'فعّل التمييز، واجعل إعلانك في الصدارة.',
        descriptionAr:
          'اضمن ظهور إعلاناتك في أعلى نتائج البحث وبطاقات الواجهة الرئيسية لتصل إلى أكبر عدد من المشترين الجادين.',
        ctaLabelAr: 'باقات التمييز والأرصدة',
      },
      dualAction: {
        buyerTitleAr: 'تبحث عن ذبيحة أو قطيع بسلالة مضمونة؟',
        buyerDescAr: 'استعرض العروض حسب المنطقة والسلالة والعمر وتواصل مع المربي مباشرة بدون وسطاء.',
        buyerCtaAr: 'تصفح الإعلانات الآن',
        sellerTitleAr: 'هل لديك حلال ترغب ببيعه بأفضل سعر؟',
        sellerDescAr: 'أنشئ إعلانك بالصور والمواصفات في دقائق واجعل آلاف المشترين يصلون إليك.',
        sellerCtaAr: 'أضف إعلانك مجاناً',
      },
      packages: {
        eyebrowAr: 'امتيازاتنا وباقات العضوية',
        titleAr: 'اختر الباقة الأنسب لحجم مراحك.',
        subtitleAr: 'خطط واضحة للأفراد والمربين المحترفين وأصحاب المراحات التجارية.',
      },
      faq: {
        eyebrowAr: 'الأسئلة الشائعة',
        titleAr: 'إجابات سريعة قبل أن تبدأ.',
        subtitleAr: 'كل ما تحتاج معرفته حول النشر، التوثيق، والعمولة.',
      },
      quickContact: {
        eyebrowAr: 'تواصل مباشر وخدمات مساندة',
        titleAr: 'هل لديك استفسار أو ترغب بعرض حلالك؟',
        descriptionAr:
          'تواصل معنا مباشرة أو أضف إعلانك خلال دقائق، مع وصول فوري لدليل الأسعار والخدمات المساندة.',
        primaryBtnAr: 'تواصل معنا',
        secondaryBtnAr: 'أضف إعلانك الآن',
      },
    },
    pageBanners: {
      listings: {
        eyebrowAr: 'سوق المواشي الموثوق في المملكة',
        titleAr: 'دليل إعلانات المواشي',
        titleAccentAr: 'المتاح الآن',
        subHeadlineAr:
          'تصفّح إعلانات المربين مع تصفية فورية حسب السلالة والمنطقة والسعر وحالة التحصين والتوفر.',
      },
      breeds: {
        eyebrowAr: 'المرصد اليومي والموسمي لأسعار السوق السعودي',
        titleAr: 'مؤشر الأسعار',
        titleAccentAr: 'الموسمي',
        subHeadlineAr:
          'تابع متوسطات أسعار الأغنام والماعز والإبل والأبقار والأعلاف يومياً وعلى مدار العام في جميع مناطق المملكة مع تنبيهات الأسعار.',
      },
      breeders: {
        eyebrowAr: 'مراحات ومربون معتمدون ومفحوصون',
        titleAr: 'المربون الموثقون',
        titleAccentAr: 'في المملكة',
        subHeadlineAr:
          'نخبة من المربين وأصحاب المراحات المعتمدة في المملكة بعد التحقق من بياناتهم، مع تقييمات المشترين السابقين.',
      },
      services: {
        eyebrowAr: 'منظومة الخدمات والأدوات المساندة',
        titleAr: 'خدمات مِرباح',
        titleAccentAr: 'للمشترين والمربين',
        subHeadlineAr:
          'من حاسبات الأوزان والولائم والنقل والأعلاف إلى طلبات النقل المجهّز والفحص البيطري في جميع مناطق المملكة.',
      },
      'how-it-works': {
        eyebrowAr: 'دليل الاستخدام الواضح والآمن',
        titleAr: 'كيف يعمل',
        titleAccentAr: 'مِرباح؟',
        subHeadlineAr:
          'رحلة منظمة وواضحة من البحث وحتى الاستلام سواء كنت مشترياً تبحث عن ذبيحة أو مربياً يعرض إنتاجه مباشرة.',
      },
      occasions: {
        eyebrowAr: 'إعلانات المناسبات والمواسم',
        titleAr: 'إعلانات ومواسم',
        titleAccentAr: 'المناسبات والعقيقة',
        subHeadlineAr:
          'تصفح إعلانات الذبائح المهيأة للعقيقة والأضاحي والولائم مباشرة من المربين الموثقين مع مقارنة الأسعار والأوزان.',
      },
      guides: {
        eyebrowAr: 'المعرفة والإرشاد العملي',
        titleAr: 'مقالات وأدلة',
        titleAccentAr: 'المربين والمشترين',
        subHeadlineAr:
          'أدلة عملية للفحص البيطري، تغذية القطيع، اختيار الأضاحي والولائم، وإدارة المراح باحترافية في بيئة المملكة.',
      },
      pricing: {
        eyebrowAr: 'خطط مرنة للأفراد والمربين المحترفين',
        titleAr: 'الباقات',
        titleAccentAr: 'والأسعار',
        subHeadlineAr:
          'ابدأ بنشر إعلاناتك مجاناً أو فعّل باقات الإعلان المميز والتاجر لتصدر البحث وتضاعف وصولك.',
      },
      commission: {
        eyebrowAr: 'نظام السداد الشفاف بعد إتمام البيع',
        titleAr: 'عمولة الموقع (1%)',
        titleAccentAr: 'وحاسبة السداد',
        subHeadlineAr:
          'احسب عمولة المنصة بدقة بعد إتمام البيعة عن طريق الموقع، وراجع بيانات الآيبان أو أرفق إيصال الحوالة.',
      },
      about: {
        eyebrowAr: 'هوية سعودية وتنظيم رقمي موثوق',
        titleAr: 'عن مِرباح',
        titleAccentAr: 'ومعاييرنا في المملكة',
        subHeadlineAr:
          'منصة سعودية متخصصة تربط المربين بالمشترين بشفافية عالية وبيانات منظمة وأسعار واضحة بالريال السعودي.',
      },
      contact: {
        eyebrowAr: 'مركز خدمة العملاء والدعم المباشر',
        titleAr: 'تواصل معنا',
        titleAccentAr: 'وفريق المساندة',
        subHeadlineAr:
          'أرسل استفسارك أو بلاغك أو مقترحك مباشرة إلى فريق مِرباح مع رقم متابعة مرجعي فوري.',
      },
      help: {
        eyebrowAr: 'مركز المساعدة السريع',
        titleAr: 'مركز المساعدة',
        titleAccentAr: 'والأسئلة الشائعة',
        subHeadlineAr:
          'إجابات مباشرة حول النشر، توثيق المربين، التواصل المباشر، المعاينة الآمنة، وسداد العمولة.',
      },
    },
    brand: {
      nameAr: 'مِرباح',
      taglineAr: 'سوق المواشي السعودية',
      contactPhone: '+966 56 441 9966',
      contactWhatsapp: '+966 56 441 9966',
      contactEmail: 'kkfjahdali@icloud.com',
      supportHoursAr: 'السبت – الخميس · 8 صباحاً – 10 مساءً',
      aboutHeaderTitleAr: 'من نحن',
      aboutHeaderSubtitleAr:
        'نجمع الباحثين عن الحلال مع المربين والبائعين في منصة سعودية واحدة؛ لنسهّل استعراض الخيارات ومقارنة المواصفات والتواصل المباشر.',
      aboutMeetTitleAr: 'تعرّف على مِرباح',
      aboutCtaTitleAr: 'احجز مكانك في مِرباح.',
      footerDescriptionAr:
        'سوق رقمي سعودي متخصص لتجارة الأغنام والإبل والماعز والأبقار وخدمات المربين مباشرة في جميع مناطق المملكة.',
      footerCopyrightAr: '© 2026 مِرباح — سوق المواشي السعودية. جميع الحقوق محفوظة.',
    },
    visibility: {
      showCategoriesSection: true,
      showLatestListingsSection: true,
      showActivityTicker: true,
      showHowItWorksSection: true,
      showPriceIndexSection: true,
      showBoostSpotlight: true,
      showDualAction: true,
      showPackagesSection: true,
      showFaqSection: true,
      showQuickContactSection: true,
    },
  };
}

export function cloneSiteCustomization(cfg: SiteCustomizationConfig): SiteCustomizationConfig {
  return JSON.parse(JSON.stringify(cfg)) as SiteCustomizationConfig;
}

export function mergeSiteCustomization(
  raw: Partial<SiteCustomizationConfig> | null | undefined
): SiteCustomizationConfig {
  const def = createDefaultSiteCustomization();
  if (!raw || typeof raw !== 'object') return def;

  const mergedSlides =
    Array.isArray(raw.hero?.slides) && raw.hero.slides.length > 0
      ? def.hero.slides.map((defSlide, idx) => {
          const incoming = raw.hero?.slides?.[idx];
          if (!incoming || typeof incoming !== 'object') return defSlide;
          return {
            id: defSlide.id,
            badgeAr: typeof incoming.badgeAr === 'string' && incoming.badgeAr.trim() ? incoming.badgeAr : defSlide.badgeAr,
            titleAr: typeof incoming.titleAr === 'string' && incoming.titleAr.trim() ? incoming.titleAr : defSlide.titleAr,
            accentAr: typeof incoming.accentAr === 'string' ? incoming.accentAr : defSlide.accentAr,
            descriptionAr:
              typeof incoming.descriptionAr === 'string' && incoming.descriptionAr.trim()
                ? incoming.descriptionAr
                : defSlide.descriptionAr,
          };
        })
      : def.hero.slides;

  const mergedPageBanners = { ...def.pageBanners };
  if (raw.pageBanners && typeof raw.pageBanners === 'object') {
    (Object.keys(def.pageBanners) as EditablePageBannerKey[]).forEach((key) => {
      const inc = raw.pageBanners?.[key];
      if (inc && typeof inc === 'object') {
        mergedPageBanners[key] = {
          eyebrowAr: typeof inc.eyebrowAr === 'string' && inc.eyebrowAr.trim() ? inc.eyebrowAr : def.pageBanners[key].eyebrowAr,
          titleAr: typeof inc.titleAr === 'string' && inc.titleAr.trim() ? inc.titleAr : def.pageBanners[key].titleAr,
          titleAccentAr:
            typeof inc.titleAccentAr === 'string' ? inc.titleAccentAr : def.pageBanners[key].titleAccentAr,
          subHeadlineAr:
            typeof inc.subHeadlineAr === 'string' && inc.subHeadlineAr.trim()
              ? inc.subHeadlineAr
              : def.pageBanners[key].subHeadlineAr,
        };
      }
    });
  }

  return {
    updatedAt: typeof raw.updatedAt === 'string' ? raw.updatedAt : def.updatedAt,
    theme: {
      ...def.theme,
      ...(raw.theme && typeof raw.theme === 'object' ? raw.theme : {}),
    },
    announcementBar: {
      ...def.announcementBar,
      ...(raw.announcementBar && typeof raw.announcementBar === 'object' ? raw.announcementBar : {}),
    },
    hero: {
      ...def.hero,
      ...(raw.hero && typeof raw.hero === 'object' ? raw.hero : {}),
      slides: mergedSlides,
    },
    sections: {
      categories: { ...def.sections.categories, ...(raw.sections?.categories || {}) },
      latestListings: { ...def.sections.latestListings, ...(raw.sections?.latestListings || {}) },
      boostSpotlight: { ...def.sections.boostSpotlight, ...(raw.sections?.boostSpotlight || {}) },
      dualAction: { ...def.sections.dualAction, ...(raw.sections?.dualAction || {}) },
      packages: { ...def.sections.packages, ...(raw.sections?.packages || {}) },
      faq: { ...def.sections.faq, ...(raw.sections?.faq || {}) },
      quickContact: { ...def.sections.quickContact, ...(raw.sections?.quickContact || {}) },
    },
    pageBanners: mergedPageBanners,
    brand: {
      ...def.brand,
      ...(raw.brand && typeof raw.brand === 'object' ? raw.brand : {}),
    },
    visibility: {
      ...def.visibility,
      ...(raw.visibility && typeof raw.visibility === 'object' ? raw.visibility : {}),
    },
  };
}
