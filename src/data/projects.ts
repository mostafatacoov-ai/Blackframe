import type { Locale } from '@/config/site';

/**
 * Portfolio projects shown in the "Selected work" section.
 *
 * To add a project:
 *  1. Put screenshots in /public/images/work/:
 *     - <slug>-cover.jpg   1440x900 desktop view (required)
 *     - <slug>-long.jpg    1440px-wide full-page capture (optional, scrolls on hover)
 *     - <slug>-mobile.jpg  390x844 @2x phone view (required)
 *  2. Add an entry below. Order here is the display order.
 */

export type ProjectCategory = 'corporate' | 'ecommerce' | 'platform';
export type ProjectMarket = 'sa' | 'eg';

export interface Project {
  slug: string;
  name: string;
  url: string;
  displayUrl: string;
  category: ProjectCategory;
  market: ProjectMarket;
  stack: string[];
  images: {
    cover: string;
    long?: string;
    mobile: string;
  };
  content: Record<
    Locale,
    {
      industry: string;
      summary: string;
      highlights: string[];
    }
  >;
}

const img = (slug: string, withLong = true) => ({
  cover: `/images/work/${slug}-cover.jpg`,
  long: withLong ? `/images/work/${slug}-long.jpg` : undefined,
  mobile: `/images/work/${slug}-mobile.jpg`,
});

export const projects: Project[] = [
  {
    slug: 'takamol',
    name: 'Takamol Advanced',
    url: 'https://takamoladvanced.sa/',
    displayUrl: 'takamoladvanced.sa',
    category: 'corporate',
    market: 'sa',
    stack: ['Next.js', 'React'],
    images: img('takamol'),
    content: {
      en: {
        industry: 'Real estate consulting',
        summary:
          'A corporate platform for a Saudi real estate consultancy: services, digital products, a knowledge center and an interactive land-to-vision scene.',
        highlights: ['Interactive project scene', 'Knowledge center', 'Arabic & English'],
      },
      ar: {
        industry: 'الاستشارات العقارية',
        summary:
          'منصة مؤسسية لشركة استشارات عقارية سعودية تعرض الخدمات والمنتجات الرقمية ومركز المعرفة، مع مشهد تفاعلي يأخذ الزائر من الأرض إلى تصوّر المشروع.',
        highlights: ['مشهد تفاعلي للمشروع', 'مركز معرفة', 'عربي وإنجليزي'],
      },
    },
  },
  {
    slug: 'xfilepharma',
    name: 'Xfile Pharma',
    url: 'https://xfilepharma.com/',
    displayUrl: 'xfilepharma.com',
    category: 'ecommerce',
    market: 'eg',
    stack: ['Next.js', 'React'],
    images: img('xfilepharma'),
    content: {
      en: {
        industry: 'Supplements & cosmetics',
        summary:
          'A bilingual online store for an Egyptian supplements and cosmetics brand, with a product catalogue, categories, cart, promo codes and a blog, all inside a distinctive dark-green brand experience.',
        highlights: ['Catalogue & cart', 'Promo codes', 'Blog'],
      },
      ar: {
        industry: 'المكملات الغذائية ومستحضرات العناية',
        summary:
          'متجر إلكتروني ثنائي اللغة لعلامة مصرية متخصصة في المكملات الغذائية ومستحضرات العناية، يضم كتالوج منتجات وأقسامًا وسلة شراء وأكواد خصم ومدونة بهوية بصرية خضراء مميزة.',
        highlights: ['كتالوج وسلة شراء', 'أكواد خصم', 'مدونة'],
      },
    },
  },
  {
    slug: 'magica',
    name: 'Magica Zone',
    url: 'https://magica-group.com/',
    displayUrl: 'magica-group.com',
    category: 'platform',
    market: 'eg',
    stack: ['Next.js', 'React'],
    images: img('magica'),
    content: {
      en: {
        industry: 'Youth education & events',
        summary:
          'A bilingual platform for a Cairo youth leadership academy that presents programs, camps and events, with a parent & student portal, event booking and WhatsApp chat.',
        highlights: ['Parent & student portal', 'Event booking', 'Built-in radio player'],
      },
      ar: {
        industry: 'تعليم الشباب والفعاليات',
        summary:
          'منصة ثنائية اللغة لأكاديمية قيادة للشباب في القاهرة تعرض البرامج والمعسكرات والفعاليات، مع بوابة لأولياء الأمور والطلاب وحجز للفعاليات ومحادثة واتساب.',
        highlights: ['بوابة أولياء الأمور والطلاب', 'حجز الفعاليات', 'مشغّل راديو مدمج'],
      },
    },
  },
  {
    slug: 'thekitchen',
    name: 'The Kitchen Company',
    url: 'https://thekitchen-company.com/',
    displayUrl: 'thekitchen-company.com',
    category: 'corporate',
    market: 'eg',
    stack: ['Next.js', 'React'],
    images: img('thekitchen'),
    content: {
      en: {
        industry: 'Luxury kitchens',
        summary:
          'A premium showcase for a kitchen design and manufacturing company that presents modern and neo-classic collections, past projects and the brand story, and invites visitors to request a quote.',
        highlights: ['Style collections', 'Quote requests', 'Arabic & English'],
      },
      ar: {
        industry: 'المطابخ الفاخرة',
        summary:
          'موقع عرض فاخر لشركة تصميم وتصنيع مطابخ يقدّم طرازات المودرن والنيو كلاسيك وسابقة الأعمال وقصة العلامة، مع مسار واضح لطلب عرض سعر.',
        highlights: ['طرازات المطابخ', 'طلب عرض سعر', 'عربي وإنجليزي'],
      },
    },
  },
  {
    slug: 'ductfoam',
    name: 'DuctFoam',
    url: 'https://ductfoam.sa/',
    displayUrl: 'ductfoam.sa',
    category: 'corporate',
    market: 'sa',
    stack: ['React', 'Vite'],
    images: img('ductfoam'),
    content: {
      en: {
        industry: 'HVAC engineering',
        summary:
          'An Arabic-first corporate website for a Riyadh HVAC contractor that presents duct, ventilation and maintenance services, sectors and past projects behind a bold, animated hero.',
        highlights: ['Services & sectors', 'Projects showcase', 'Arabic & English'],
      },
      ar: {
        industry: 'هندسة التكييف والتهوية',
        summary:
          'موقع مؤسسي عربي أولًا لشركة تكييف في الرياض، يعرض خدمات الدكت والتهوية والصيانة والقطاعات وسابقة الأعمال بواجهة رئيسية متحركة وجريئة.',
        highlights: ['الخدمات والقطاعات', 'معرض الأعمال', 'عربي وإنجليزي'],
      },
    },
  },
  {
    slug: 'rehova',
    name: 'Rehova',
    url: 'https://rehovawear.com/preview',
    displayUrl: 'rehovawear.com',
    category: 'ecommerce',
    market: 'eg',
    stack: ['React', 'Vite'],
    images: img('rehova', false),
    content: {
      en: {
        industry: 'Streetwear fashion',
        summary:
          'A custom online store for a premium streetwear label with collections, promotions, gift cards and a "customize your own" product experience, in both light and dark modes.',
        highlights: ['Product customizer', 'Gift cards', 'Light & dark mode'],
      },
      ar: {
        industry: 'أزياء الشارع',
        summary:
          'متجر إلكتروني مخصص لعلامة أزياء شارع فاخرة يضم المجموعات والعروض وبطاقات الهدايا وتجربة «صمّم قطعتك» مع وضعين فاتح وداكن.',
        highlights: ['تخصيص المنتجات', 'بطاقات الهدايا', 'وضع فاتح وداكن'],
      },
    },
  },
  {
    slug: 'karimsamy',
    name: 'Karim Samy',
    url: 'https://karimsamy.com/',
    displayUrl: 'karimsamy.com',
    category: 'corporate',
    market: 'eg',
    stack: ['HTML', 'CSS', 'WebGL'],
    images: img('karimsamy', false),
    content: {
      en: {
        industry: 'Filmmaking & VFX',
        summary:
          'A bilingual personal site for a Cairo filmmaker and VFX director: an interactive 3D name visitors can print, turn and light, a 1:72 scale 3D printing story, and 27 years of work from 1999 to today.',
        highlights: ['Interactive 3D name', '1:72 scale printing', 'Arabic & English'],
      },
      ar: {
        industry: 'الإخراج والمؤثرات البصرية',
        summary:
          'موقع شخصي ثنائي اللغة لمخرج ومشرف مؤثرات بصرية في القاهرة: اسم ثلاثي الأبعاد تفاعلي يطبعّه الزائر ويدوّره ويغيّر إضاءته، وحكاية الطباعة بمقياس 1:72، و27 عامًا من العمل من 1999 حتى اليوم.',
        highlights: ['اسم ثلاثي الأبعاد تفاعلي', 'طباعة بمقياس 1:72', 'عربي وإنجليزي'],
      },
    },
  },
];
