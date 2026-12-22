import type { Locale } from '@/config/site';

/**
 * The service pages. Each one is a page of its own, in both languages, written for the searches
 * people actually type (see the keyword evidence in the audit) and linking to the work and the form.
 *
 * To add one: write both copies, pick a slug that never changes, and add it to `servicePages`.
 * The sitemap, llms.txt and the Markdown twins read this list.
 */

export type ServiceId = 'websites' | 'ecommerce' | 'webapps' | 'mobile' | 'uiux' | 'support';

export interface ServiceSection {
  title: string;
  text: string;
  items?: string[];
}

export interface ServicePageCopy {
  crumb: string;
  meta: { title: string; description: string };
  eyebrow: string;
  title: string;
  intro: string;
  sections: ServiceSection[];
  fit: {
    title: string;
    text: string;
    yes_title: string;
    yes: string[];
    no_title: string;
    no: string[];
    note: string;
  };
  faq_title: string;
  faq: { q: string; a: string }[];
}

export interface ServicePage {
  id: ServiceId;
  /** What comes after the language in the address. */
  slug: string;
  updated: string;
  /** Share image already used by the site. */
  cover: 'home' | 'offer' | 'printing';
  copy: Record<Locale, ServicePageCopy>;
}

export const servicePages: ServicePage[] = [
  {
    id: 'websites',
    slug: 'website-design',
    updated: '2026-12-22',
    cover: 'home',
    copy: {
      en: {
        crumb: 'Corporate websites',
        meta: {
          title: 'Website Design for Companies in Egypt & Saudi Arabia | Black Frame',
          description:
            'Corporate websites designed and built in Cairo for companies in Egypt and Saudi Arabia: bilingual Arabic and English, fast on phones, structured for search engines, and built to be updated.',
        },
        eyebrow: 'Corporate and business websites',
        title: 'A company website that answers the question before it is asked',
        intro:
          'A company website has one job before anything else: when someone checks you, it should confirm that you are real, current and worth a call. After that it has to make the next step obvious, on a phone, in the language the reader prefers.',
        sections: [
          {
            title: 'What the site has to do',
            text: 'Most corporate sites are judged in under a minute, on a phone, next to two competitors. That minute has four questions in it, and the site should answer all four before the visitor scrolls.',
            items: [
              'What you do, in one screen, without jargon.',
              'Who you have done it for, with work that is still online.',
              'How to reach you, in one tap, without a form that asks for everything.',
              'Whether you are current: a date, a project, a page that was not written three years ago.',
            ],
          },
          {
            title: 'Arabic and English, designed twice',
            text: 'Arabic is not a translation layer over an English layout. It is a second layout that runs right to left, with its own typeface, line height and line lengths. We plan both from the first wireframe, so neither language looks like the afterthought.',
            items: [
              'A right-to-left layout, not a mirrored CSS trick.',
              'Arabic titles and descriptions written for Arabic searches.',
              'Mixed Arabic and Latin text that keeps its direction inside a sentence.',
            ],
          },
          {
            title: 'Built to be found',
            text: 'A site nobody finds is a brochure in a drawer. Every page gets its own title, description and structured data, and the whole site gets a sitemap, a robots file, and a plain Markdown version of each page for the AI assistants that now answer questions about companies.',
            items: [
              'One clear topic per page, named for what people search.',
              'Structured data: Organization, WebPage, BreadcrumbList and FAQPage where it is honest.',
              'Fast on a phone on mobile data, because that is where the visit happens.',
            ],
          },
          {
            title: 'Built to be changed',
            text: 'A website is not finished on launch day. Services change, projects finish, people join. We structure the pages so a new page or a new section is a change, not a redesign, and we hand over the domain, the hosting and the code in your name.',
            items: [
              'Pages that can be added without touching the design.',
              'Your domain, your hosting and your code, on handover.',
              'Support after launch, if you want it.',
            ],
          },
        ],
        fit: {
          title: 'Is a custom corporate site right for you?',
          text: 'A template gets you online cheaply. A designed site earns its cost when the website is doing sales work, not just existing.',
          yes_title: 'It pays off when',
          yes: [
            'You sell to companies, and they check you before they call.',
            'You need Arabic and English, both done properly.',
            'Your services are not obvious from a logo and a paragraph.',
            'You will add projects, pages or a second language over time.',
          ],
          no_title: 'A smaller option fits better when',
          no: [
            'You need a few pages online this week: the 24-hour website covers that.',
            'You are testing an idea and the copy will change next month.',
            'You only need a landing page for one campaign.',
          ],
          note: 'Tell us what the site has to do and we will say which of the two fits, even when the answer is the smaller one.',
        },
        faq_title: 'Questions about company websites',
        faq: [
          {
            q: 'How long does a corporate website take?',
            a: 'It depends on the number of pages and, more often, on the content. The build is usually the shorter part: photographs, texts and approvals decide the timeline. We agree the page list and the dates before we start.',
          },
          {
            q: 'Who writes the content?',
            a: 'You can send it, or we can write it with you from a short brief. What matters is that it is written for the reader and for the search, not translated from a brochure.',
          },
          {
            q: 'Can the site grow into an online store later?',
            a: 'Yes, and we plan for it: the catalogue and the checkout are a separate build, but the design, the structure and the hosting can carry it. We would rather plan that on day one than rebuild in a year.',
          },
        ],
      },
      ar: {
        crumb: 'مواقع الشركات',
        meta: {
          title: 'تصميم مواقع الشركات في مصر والسعودية | بلاك فريم',
          description:
            'مواقع شركات نصممها ونبنيها في القاهرة لشركات في مصر والسعودية: عربي وإنجليزي، سريعة على الجوال، ومهيأة لمحركات البحث، وقابلة للتحديث.',
        },
        eyebrow: 'مواقع الشركات والأعمال',
        title: 'موقع شركة يجيب عن السؤال قبل أن يُطرح',
        intro:
          'لموقع الشركة مهمة واحدة قبل أي شيء: حين يتحقق أحد من شركتك، يجب أن يؤكد أنها قائمة وحديثة وتستحق مكالمة. وبعد ذلك أن يجعل الخطوة التالية واضحة، على الجوال، باللغة التي يفضلها القارئ.',
        sections: [
          {
            title: 'ما يجب أن يفعله الموقع',
            text: 'معظم مواقع الشركات يُحكم عليها في أقل من دقيقة، على الجوال، بجانب منافسين اثنين. وتلك الدقيقة فيها أربعة أسئلة، والموقع يجب أن يجيبها كلها قبل أن يمرّر الزائر.',
            items: [
              'ماذا تفعل، في شاشة واحدة، بلا مصطلحات.',
              'لمن نفّذت، بأعمال ما زالت على الإنترنت.',
              'كيف أصلك، بلمسة واحدة، دون نموذج يسأل عن كل شيء.',
              'هل أنت حديث: تاريخ، أو مشروع، أو صفحة لم تُكتب قبل ثلاث سنوات.',
            ],
          },
          {
            title: 'عربي وإنجليزي، بتصميمين',
            text: 'العربية ليست طبقة ترجمة فوق تصميم إنجليزي، بل تصميم ثانٍ يسير من اليمين إلى اليسار بخطه وارتفاع سطره وأطوال أسطره. نخطط اللغتين من أول مخطط، فلا تبدو إحداهما ملحقة في آخر العمل.',
            items: [
              'توزيع من اليمين إلى اليسار، لا حيلة عكس في CSS.',
              'عناوين وأوصاف عربية مكتوبة للبحث العربي.',
              'نص مختلط عربي ولاتيني يحفظ اتجاهه داخل الجملة.',
            ],
          },
          {
            title: 'مبني ليُوجد',
            text: 'الموقع الذي لا يجده أحد كتيّب في درج. كل صفحة لها عنوانها ووصفها وبياناتها المنظمة، وللموقع كله خريطة وملف robots ونسخة Markdown من كل صفحة لمساعدات الذكاء الاصطناعي التي تجيب اليوم عن أسئلة الشركات.',
            items: [
              'موضوع واحد واضح لكل صفحة، وباسم ما يبحث عنه الناس.',
              'بيانات منظمة: Organization وWebPage وBreadcrumbList وFAQPage حيث تصدق.',
              'سريع على جوال بشبكة بيانات، فهناك تحدث الزيارة.',
            ],
          },
          {
            title: 'مبني ليُعدَّل',
            text: 'الموقع لا ينتهي يوم الإطلاق. الخدمات تتغير والمشاريع تنتهي والناس ينضمون. نبني الصفحات بحيث تكون الصفحة الجديدة أو القسم الجديد تعديلًا لا إعادة تصميم، ونسلّم النطاق والاستضافة والكود باسمك.',
            items: [
              'صفحات تُضاف دون المساس بالتصميم.',
              'نطاقك واستضافتك وكودك عند التسليم.',
              'دعم بعد الإطلاق إن أردته.',
            ],
          },
        ],
        fit: {
          title: 'هل الموقع المخصص مناسب لك؟',
          text: 'القالب يوصلك إلى الإنترنت بتكلفة أقل. والموقع المصمم يستحق تكلفته حين يقوم بعمل بيعي لا مجرد وجود.',
          yes_title: 'يستحق التكلفة عندما',
          yes: [
            'تبيع لشركات، وهي تتحقق منك قبل أن تتصل.',
            'تحتاج العربية والإنجليزية، كلتيهما بشكل صحيح.',
            'خدماتك لا تتضح من شعار وفقرة.',
            'ستضيف مشاريع أو صفحات أو لغة ثانية مع الوقت.',
          ],
          no_title: 'الخيار الأصغر أنسب عندما',
          no: [
            'تحتاج بضع صفحات على الإنترنت هذا الأسبوع: عرض الـ24 ساعة يغطي ذلك.',
            'تختبر فكرة والنصوص ستتغير الشهر القادم.',
            'تحتاج صفحة هبوط لحملة واحدة فقط.',
          ],
          note: 'أخبرنا بما يجب أن يفعله الموقع وسنقول أي الخيارين يناسبك، حتى إن كانت الإجابة هي الأصغر.',
        },
        faq_title: 'أسئلة عن مواقع الشركات',
        faq: [
          {
            q: 'كم يستغرق موقع الشركة؟',
            a: 'يعتمد على عدد الصفحات، وأكثر منه على المحتوى. البناء عادة الجزء الأقصر: الصور والنصوص والموافقات تحدد المدة. نتفق على قائمة الصفحات والتواريخ قبل البدء.',
          },
          {
            q: 'من يكتب المحتوى؟',
            a: 'يمكنك إرساله، أو نكتبه معك من فكرة قصيرة. المهم أن يكون مكتوبًا للقارئ وللبحث، لا مترجمًا عن بروشور.',
          },
          {
            q: 'هل يمكن أن يتحول الموقع إلى متجر لاحقًا؟',
            a: 'نعم، ونخطط لذلك: الكتالوج وإتمام الطلب بناء منفصل، لكن التصميم والبنية والاستضافة تحمله. ونفضّل تخطيط ذلك من اليوم الأول على إعادة البناء بعد سنة.',
          },
        ],
      },
    },
  },
  {
    id: 'ecommerce',
    slug: 'ecommerce-website',
    updated: '2026-12-22',
    cover: 'home',
    copy: {
      en: {
        crumb: 'Online stores',
        meta: {
          title: 'Online Store Development in Egypt & Saudi Arabia | Black Frame',
          description:
            'Online stores built to sell: catalogue, cart, checkout, payment and shipping integrations, promotions and coupons, in Arabic and English, for companies in Egypt and Saudi Arabia.',
        },
        eyebrow: 'E-commerce stores',
        title: 'An online store built around how you actually sell',
        intro:
          'A store is not a catalogue with a cart bolted on. It is a checkout that survives a slow connection, prices that behave the way your business prices, and an admin your team can run without calling us every week.',
        sections: [
          {
            title: 'The catalogue, as your customers see it',
            text: 'Categories, filters and search that work when there are hundreds of products, and that still work when a product has sizes, colours or measurements. Each product page carries what a buyer needs before adding to the cart, and the photographs are yours, at full size.',
            items: [
              'Categories, filters and search that scale past a few dozen products.',
              'Variants, sizes and stock that stay in step with what you actually have.',
              'Product pages written for the search someone types, not only for the brand.',
            ],
          },
          {
            title: 'A checkout that survives',
            text: 'Most carts are abandoned at the step that asks for an account. The checkout should be short, work without registering, keep the cart when the connection drops, and show the delivery cost before the last screen, not after.',
            items: [
              'Guest checkout, with an account offered after the order.',
              'Delivery cost and time visible before payment.',
              'Cart and form state that survive a refresh on a phone.',
            ],
          },
          {
            title: 'Payments and shipping that fit the market',
            text: 'In Egypt and Saudi Arabia the payment methods customers expect are specific, and the shipping rules change by city and by weight. We connect the gateways and the carriers you already use, and we test a real order end to end before launch.',
            items: [
              'Card and wallet payments through a gateway approved for your country.',
              'Cash on delivery, if that is what your customers use.',
              'Shipping rates and zones that match what the carrier charges you.',
            ],
          },
          {
            title: 'Arabic first, English when it earns its place',
            text: 'The store is designed in Arabic first when that is the market, with an English version for the customers who need it. Currency, dates, addresses and phone formats follow the country, not the developer machine.',
            items: [
              'A right-to-left catalogue, cart and checkout.',
              'Prices, currency and tax shown the way the market expects.',
              'An English version that is a real second design, not a machine translation.',
            ],
          },
          {
            title: 'After launch: orders, stock and reporting',
            text: 'The store has to be run by your team. We set up the admin around the way orders actually arrive, and we show you where to look for stock, refunds and the numbers that tell you what is selling.',
            items: [
              'An admin organised around orders, not around database tables.',
              'Stock and price changes your team can make without a developer.',
              'A simple view of what sold, what did not, and what to reorder.',
            ],
          },
        ],
        fit: {
          title: 'Is a custom store right for you?',
          text: 'A hosted platform is the right answer for many stores. A custom build earns its cost when the catalogue or the operation does not fit the platform.',
          yes_title: 'A custom store pays off when',
          yes: [
            'Prices depend on the buyer: wholesale tiers, contracts, or quotations.',
            'The catalogue is unusual: configurable products, measurements, made-to-order items.',
            'The store has to talk to an ERP, several branches, or a production system.',
            'Arabic has to be first, in the catalogue and in the checkout.',
          ],
          no_title: 'A hosted platform fits better when',
          no: [
            'You sell simple products at one price each, to consumers.',
            'You want to open in weeks and run everything from a standard admin.',
            'The features you need are already available as apps you are happy to rent.',
          ],
          note: 'We build custom stores and we will tell you when a platform is the cheaper answer. There is a longer comparison in our article on Salla, Shopify and custom stores.',
        },
        faq_title: 'Questions about online stores',
        faq: [
          {
            q: 'Which payment gateways can you connect?',
            a: 'The ones approved for your country and your business, including card and wallet payments and cash on delivery where it is used. We confirm the gateway before the build starts, because approval is the part that takes time.',
          },
          {
            q: 'Can the store handle Arabic and English?',
            a: 'Yes, and both are designed, not translated. The catalogue, the cart and the checkout all run right to left in Arabic, with prices and addresses formatted for the market.',
          },
          {
            q: 'How long does a store take?',
            a: 'Longer than a website, because the catalogue, the payments and the shipping all have to be tested with real orders. The timeline follows the number of products and how ready their data and photographs are.',
          },
        ],
      },
      ar: {
        crumb: 'المتاجر الإلكترونية',
        meta: {
          title: 'برمجة المتاجر الإلكترونية في مصر والسعودية | بلاك فريم',
          description:
            'متاجر إلكترونية مبنية للبيع: كتالوج وسلة وإتمام طلب وربط بوابات الدفع والشحن، وعروض وكوبونات، بالعربية والإنجليزية، لشركات في مصر والسعودية.',
        },
        eyebrow: 'المتاجر الإلكترونية',
        title: 'متجر إلكتروني مبني على طريقة بيعك أنت',
        intro:
          'المتجر ليس كتالوجًا أُلحقت به سلة. المتجر إتمام طلب يصمد على اتصال بطيء، وأسعار تتصرف كما يتصرف عملك، ولوحة تحكم يديرها فريقك دون أن يتصل بنا كل أسبوع.',
        sections: [
          {
            title: 'الكتالوج كما يراه عميلك',
            text: 'أقسام وفلاتر وبحث تعمل حين تكون المنتجات بالمئات، وتظل تعمل حين يكون للمنتج مقاسات أو ألوان أو أبعاد. وكل صفحة منتج تحمل ما يحتاجه المشتري قبل الإضافة إلى السلة، والصور صورك بالحجم الكامل.',
            items: [
              'أقسام وفلاتر وبحث تتسع لأكثر من عشرات المنتجات.',
              'خيارات ومقاسات ومخزون يواكب ما لديك فعلًا.',
              'صفحات منتج مكتوبة لما يكتبه الناس في البحث، لا للعلامة وحدها.',
            ],
          },
          {
            title: 'إتمام طلب يصمد',
            text: 'معظم السلات تُهجر عند الخطوة التي تطلب إنشاء حساب. وإتمام الطلب يجب أن يكون قصيرًا، ويعمل دون تسجيل، ويحفظ السلة إن انقطع الاتصال، ويعرض تكلفة التوصيل قبل الشاشة الأخيرة لا بعدها.',
            items: [
              'شراء دون حساب، مع عرض إنشاء حساب بعد الطلب.',
              'تكلفة التوصيل ومدته ظاهرة قبل الدفع.',
              'حفظ السلة والنموذج بعد تحديث الصفحة على الجوال.',
            ],
          },
          {
            title: 'دفع وشحن يناسبان السوق',
            text: 'في مصر والسعودية وسائل الدفع التي يتوقعها العميل محددة، وقواعد الشحن تتغير بالمدينة والوزن. نربط البوابات والشركات التي تتعامل معها بالفعل، ونختبر طلبًا حقيقيًا من أوله إلى آخره قبل الإطلاق.',
            items: [
              'دفع بالبطاقة والمحفظة عبر بوابة معتمدة في بلدك.',
              'الدفع عند الاستلام، إن كان هذا ما يستخدمه عملاؤك.',
              'أسعار ومناطق شحن تطابق ما تحصله شركة الشحن منك.',
            ],
          },
          {
            title: 'العربية أولًا، والإنجليزية إن استحقت',
            text: 'يُصمم المتجر بالعربية أولًا حين يكون ذلك هو السوق، مع نسخة إنجليزية لمن يحتاجها. والعملة والتواريخ والعناوين وصيغ الهاتف تتبع البلد لا حاسوب المطوّر.',
            items: [
              'كتالوج وسلة وإتمام طلب من اليمين إلى اليسار.',
              'أسعار وعملة وضريبة بالشكل الذي يتوقعه السوق.',
              'نسخة إنجليزية تصميم ثانٍ حقيقي، لا ترجمة آلية.',
            ],
          },
          {
            title: 'بعد الإطلاق: الطلبات والمخزون والأرقام',
            text: 'المتجر يجب أن يديره فريقك. نبني لوحة التحكم حول طريقة وصول الطلبات فعلًا، ونريك أين تنظر للمخزون والمرتجعات والأرقام التي تخبرك بما يُباع.',
            items: [
              'لوحة تحكم منظمة حول الطلبات لا حول جداول البيانات.',
              'تغيير المخزون والسعر يستطيع فريقك فعله دون مطوّر.',
              'رؤية بسيطة لما بيع وما لم يُبع وما يجب إعادة طلبه.',
            ],
          },
        ],
        fit: {
          title: 'هل المتجر المخصص مناسب لك؟',
          text: 'المنصة الجاهزة هي الجواب الصحيح لكثير من المتاجر. والبناء المخصص يستحق تكلفته حين لا يناسب الكتالوج أو العملية ما تقدمه المنصة.',
          yes_title: 'المتجر المخصص يستحق عندما',
          yes: [
            'الأسعار تعتمد على المشتري: شرائح جملة أو عقود أو عروض سعر.',
            'الكتالوج غير معتاد: منتجات قابلة للتشكيل أو مقاسات أو تصنيع حسب الطلب.',
            'المتجر يجب أن يتحدث مع نظام إدارة موارد أو عدة فروع أو نظام إنتاج.',
            'العربية يجب أن تكون أولًا في الكتالوج وإتمام الطلب.',
          ],
          no_title: 'المنصة الجاهزة أنسب عندما',
          no: [
            'تبيع منتجات بسيطة بسعر واحد لأفراد.',
            'تريد الافتتاح في أسابيع وإدارة كل شيء من لوحة قياسية.',
            'المزايا التي تحتاجها متوفرة كتطبيقات تقبل استئجارها.',
          ],
          note: 'نبني متاجر مخصصة وسنقول لك حين تكون المنصة أرخص. وهناك مقارنة أطول في مقالتنا عن سلة وشوبيفاي والمتجر المخصص.',
        },
        faq_title: 'أسئلة عن المتاجر الإلكترونية',
        faq: [
          {
            q: 'أي بوابات دفع يمكنكم ربطها؟',
            a: 'المعتمدة في بلدك ونشاطك، بما فيها الدفع بالبطاقة والمحفظة والدفع عند الاستلام حيث يُستخدم. نؤكد البوابة قبل بدء البناء، فالاعتماد هو الجزء الذي يستغرق وقتًا.',
          },
          {
            q: 'هل يدعم المتجر العربية والإنجليزية؟',
            a: 'نعم، وكلتاهما مصممة لا مترجمة. الكتالوج والسلة وإتمام الطلب تسير من اليمين إلى اليسار بالعربية، والأسعار والعناوين منسقة للسوق.',
          },
          {
            q: 'كم يستغرق بناء المتجر؟',
            a: 'أطول من الموقع، لأن الكتالوج والدفع والشحن كلها تُختبر بطلبات حقيقية. والمدة تتبع عدد المنتجات ومدى جاهزية بياناتها وصورها.',
          },
        ],
      },
    },
  },
];

export const servicePage = (id: ServiceId) => servicePages.find((page) => page.id === id);

export const servicePageBySlug = (slug: string) => servicePages.find((page) => page.slug === slug);
