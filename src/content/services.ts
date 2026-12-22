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
  {
    id: 'webapps',
    slug: 'web-app-development',
    updated: '2026-12-22',
    cover: 'home',
    copy: {
      en: {
        crumb: 'Web apps and platforms',
        meta: {
          title: 'Web App and Platform Development in Egypt & Saudi Arabia | Black Frame',
          description:
            'Custom web apps and platforms: customer portals, dashboards, booking systems and admin panels, built in Arabic and English for companies in Egypt and Saudi Arabia.',
        },
        eyebrow: 'Web apps and platforms',
        title: 'A platform built around the process you actually run',
        intro:
          'Most companies do not need software. They need the spreadsheet, the WhatsApp group and the phone calls to become one place where the work is written down, with roles, permissions and a record of what happened.',
        sections: [
          {
            title: 'Start with the process, not the screens',
            text: 'Before a single screen is designed, we write down how the work happens now: who receives what, who approves it, what the exceptions are, and where it gets stuck. A platform that copies a bad process only makes the bad process faster.',
            items: [
              'The current steps, the people and the hand-offs, written down and agreed.',
              'The exceptions, because they are usually where the real work is.',
              'What stays outside the system, so nobody expects magic.',
            ],
          },
          {
            title: 'Portals for customers and members',
            text: 'A portal is a promise that someone can check their own status without calling you. It only works if the information behind it is accurate and the sign-in is simple, so we start with the two screens people open most and make those excellent.',
            items: [
              'Sign-in that does not require a support call.',
              'The two or three things people actually come for, first.',
              'Clear empty states, because a new account is always empty.',
            ],
          },
          {
            title: 'Dashboards your team will use',
            text: 'A dashboard nobody opens is a report nobody reads. We build the screens around the decisions your team makes each morning, with the numbers they need and the actions that follow, not every number the database can produce.',
            items: [
              'One screen per job: what needs attention today.',
              'Actions next to the data, not in another section.',
              'Roles and permissions, so people see only their work.',
            ],
          },
          {
            title: 'Bookings and workflows',
            text: 'Bookings, approvals and requests are where custom software earns its cost: the rules are specific to your business, and no off-the-shelf tool matches them exactly. We build the flow, then test it with the people who will use it every day.',
            items: [
              'Availability, capacity and the rules that decide who gets what.',
              'Notifications by email, SMS or WhatsApp, where they belong.',
              'A record of every change, for the day someone asks who approved it.',
            ],
          },
          {
            title: 'Built to be maintained',
            text: 'Software is a relationship, not a delivery. We hand over the code, the database and the documentation in your name, and we keep the parts that will change (content, prices, users) editable without a developer.',
            items: [
              'Your code, your database, your accounts.',
              'Backups and updates planned from the first week.',
              'A version you can run and test before it reaches your users.',
            ],
          },
        ],
        fit: {
          title: 'Does this need custom software?',
          text: 'Sometimes the honest answer is a spreadsheet and a better process. Custom software earns its cost when the process is real, repeated and expensive to get wrong.',
          yes_title: 'Build it when',
          yes: [
            'The same process happens every week and several people touch it.',
            'People call or message to ask for a status they could look up.',
            'A mistake costs money, time or a customer.',
            'You already pay for tools that do not talk to each other.',
          ],
          no_title: 'Look elsewhere when',
          no: [
            'You need one form and an inbox: a website with a good form is enough.',
            'You are selling products: that is a store, not a platform.',
            'The process changes every month, because software will slow you down.',
          ],
          note: 'We will say so when a spreadsheet and a clear process are the cheaper answer, and we have done that before.',
        },
        faq_title: 'Questions about web apps and platforms',
        faq: [
          {
            q: 'How long does a platform take?',
            a: 'It runs in stages rather than one delivery: the process written down, then the first usable version, then the parts that follow. The first version is usually weeks, not months, and it is chosen so the team can start using it early.',
          },
          {
            q: 'Can it connect to the systems we already use?',
            a: 'Usually yes: an ERP, an accounting package, a CRM, a payment provider or a WhatsApp number. What decides it is whether that system offers an interface to connect to, and we check that before quoting.',
          },
          {
            q: 'Who owns the code?',
            a: 'You do. The code, the database and the accounts are handed over in your name, so another developer can continue the work if you ever want one to.',
          },
        ],
      },
      ar: {
        crumb: 'تطبيقات ومنصات الويب',
        meta: {
          title: 'تطوير تطبيقات ومنصات الويب في مصر والسعودية | بلاك فريم',
          description:
            'تطبيقات ومنصات ويب مخصصة: بوابات للعملاء ولوحات تحكم وأنظمة حجز ولوحات إدارة، بالعربية والإنجليزية، لشركات في مصر والسعودية.',
        },
        eyebrow: 'تطبيقات ومنصات الويب',
        title: 'منصة مبنية على العملية التي تديرها فعلًا',
        intro:
          'معظم الشركات لا تحتاج برمجيات، بل تحتاج أن يتحول ملف الإكسل ومجموعة واتساب والمكالمات إلى مكان واحد يُكتب فيه العمل، بأدوار وصلاحيات وسجل لما حدث.',
        sections: [
          {
            title: 'ابدأ بالعملية لا بالشاشات',
            text: 'قبل أن تُصمم شاشة واحدة نكتب كيف يجري العمل الآن: من يستلم ماذا، ومن يعتمد، وما الاستثناءات، وأين يتعطل. والمنصة التي تنسخ عملية سيئة تجعل السيئ أسرع فقط.',
            items: [
              'الخطوات الحالية والأشخاص والتسليمات بينهم، مكتوبة ومتفق عليها.',
              'الاستثناءات، لأنها غالبًا موضع العمل الحقيقي.',
              'ما يبقى خارج النظام، حتى لا يتوقع أحد سحرًا.',
            ],
          },
          {
            title: 'بوابات للعملاء والأعضاء',
            text: 'البوابة وعد بأن أحدًا يستطيع معرفة حالته دون أن يتصل بك. وهي لا تعمل إلا إن كانت المعلومة خلفها دقيقة والدخول بسيطًا، لذا نبدأ بأكثر شاشتين يفتحهما الناس ونجعلهما ممتازتين.',
            items: [
              'دخول لا يحتاج مكالمة دعم.',
              'الشيئان أو الثلاثة التي يأتي الناس من أجلها، أولًا.',
              'حالات فارغة واضحة، لأن الحساب الجديد فارغ دائمًا.',
            ],
          },
          {
            title: 'لوحات تحكم يستخدمها فريقك',
            text: 'اللوحة التي لا يفتحها أحد تقرير لا يقرأه أحد. نبني الشاشات حول القرارات التي يتخذها فريقك كل صباح، بالأرقام التي يحتاجها والإجراءات التي تتبعها، لا بكل رقم تستطيع قاعدة البيانات إنتاجه.',
            items: [
              'شاشة لكل مهمة: ما يحتاج انتباهًا اليوم.',
              'الإجراءات بجانب البيانات لا في قسم آخر.',
              'أدوار وصلاحيات، ليرى كل واحد عمله وحده.',
            ],
          },
          {
            title: 'الحجوزات وسير العمل',
            text: 'الحجوزات والاعتمادات والطلبات هي حيث تستحق البرمجة المخصصة تكلفتها: القواعد خاصة بعملك، ولا أداة جاهزة تطابقها تمامًا. نبني المسار ثم نختبره مع من سيستخدمه كل يوم.',
            items: [
              'الإتاحة والطاقة والقواعد التي تحدد من يحصل على ماذا.',
              'إشعارات بالبريد أو الرسائل أو واتساب، حيث يجب أن تكون.',
              'سجل بكل تغيير، لليوم الذي يسأل فيه أحد من اعتمد.',
            ],
          },
          {
            title: 'مبني ليُصان',
            text: 'البرمجيات علاقة لا تسليم. نسلّم الكود وقاعدة البيانات والتوثيق باسمك، ونبقي ما سيتغير (المحتوى والأسعار والمستخدمون) قابلًا للتعديل دون مطوّر.',
            items: [
              'كودك وقاعدة بياناتك وحساباتك.',
              'نسخ احتياطي وتحديثات مخططة من الأسبوع الأول.',
              'نسخة تستطيع تشغيلها واختبارها قبل أن تصل إلى مستخدميك.',
            ],
          },
        ],
        fit: {
          title: 'هل يحتاج هذا إلى برمجة مخصصة؟',
          text: 'أحيانًا تكون الإجابة الصادقة ملف إكسل وعملية أفضل. والبرمجة المخصصة تستحق تكلفتها حين تكون العملية حقيقية ومتكررة ومكلفة الخطأ.',
          yes_title: 'ابنِها عندما',
          yes: [
            'تتكرر العملية نفسها كل أسبوع ويتعامل معها عدة أشخاص.',
            'يتصل الناس أو يراسلون لسؤال عن حالة يستطيعون رؤيتها بأنفسهم.',
            'الخطأ يكلف مالًا أو وقتًا أو عميلًا.',
            'تدفع بالفعل لأدوات لا تتحدث مع بعضها.',
          ],
          no_title: 'ابحث عن غيرها عندما',
          no: [
            'تحتاج نموذجًا واحدًا وبريدًا: موقع بنموذج جيد يكفي.',
            'تبيع منتجات: هذا متجر لا منصة.',
            'العملية تتغير كل شهر، فالبرمجيات ستبطئك.',
          ],
          note: 'سنقولها حين يكون ملف الإكسل وعملية واضحة هما الحل الأرخص، وقد فعلناها من قبل.',
        },
        faq_title: 'أسئلة عن تطبيقات ومنصات الويب',
        faq: [
          {
            q: 'كم تستغرق المنصة؟',
            a: 'تسير على مراحل لا تسليم واحد: العملية مكتوبة، ثم أول نسخة قابلة للاستخدام، ثم ما يتبعها. والنسخة الأولى عادة أسابيع لا أشهر، وتُختار بحيث يبدأ الفريق استخدامها مبكرًا.',
          },
          {
            q: 'هل تتصل بالأنظمة التي نستخدمها؟',
            a: 'غالبًا نعم: نظام إدارة موارد أو برنامج محاسبة أو إدارة عملاء أو مزود دفع أو رقم واتساب. والذي يحسم الأمر هو وجود واجهة ربط في ذلك النظام، ونفحصها قبل التسعير.',
          },
          {
            q: 'من يملك الكود؟',
            a: 'أنت. الكود وقاعدة البيانات والحسابات تُسلّم باسمك، ليتمكن مطوّر آخر من المتابعة إن أردت ذلك يومًا.',
          },
        ],
      },
    },
  },
  {
    id: 'mobile',
    slug: 'mobile-app-development',
    updated: '2026-12-22',
    cover: 'home',
    copy: {
      en: {
        crumb: 'Mobile apps',
        meta: {
          title: 'Mobile App Development in Egypt & Saudi Arabia | Black Frame',
          description:
            'iOS and Android apps built with React Native: from the first working version to App Store and Google Play, in Arabic and English, for companies in Egypt and Saudi Arabia.',
        },
        eyebrow: 'Mobile applications',
        title: 'An app people keep, not an app people download once',
        intro:
          'Most apps are deleted in the first week, and usually for a simple reason: they were built because a company wanted an app, not because anyone needed one on a phone. The apps that stay do something a website cannot.',
        sections: [
          {
            title: 'One code base, two stores',
            text: 'We build with React Native, which gives an iOS app and an Android app from one code base, with the same behaviour and the same fixes arriving on both at once. Native code comes in only where a specific feature demands it.',
            items: [
              'iOS and Android from one code base, tested on real devices.',
              'One team, one release cycle, one set of bugs.',
              'Native modules only where the platform requires them.',
            ],
          },
          {
            title: 'What makes it worth installing',
            text: 'The app should do something that is genuinely better on a phone: send a notification that matters, work with the camera, work offline, or use the location. If none of that is true, a well-built mobile website is the better answer and we will say so.',
            items: [
              'Notifications that arrive at the right moment, not every hour.',
              'The camera, the scanner or the location, used for a real task.',
              'Offline behaviour that makes sense when the signal drops.',
            ],
          },
          {
            title: 'Arabic and English on a phone',
            text: 'Arabic on a phone is not a smaller version of Arabic on a desktop. Right-to-left layout, Arabic numerals where the market uses them, and a font size that stays readable at the default system setting, all have to be designed rather than inherited.',
            items: [
              'A right-to-left layout that survives every screen, including forms and lists.',
              'Numbers, dates and currency formatted for the country.',
              'Text that does not clip when the phone is set to a larger font.',
            ],
          },
          {
            title: 'Getting into the stores',
            text: 'App Store and Google Play both review apps before they are published, and both reject them for reasons that are easier to avoid than to fix: missing privacy details, a broken sign-in, screenshots that do not match the app. We prepare the listing with you and handle the submission.',
            items: [
              'Developer accounts in your name, not ours.',
              'Privacy details and screenshots that match what the app actually does.',
              'A first release small enough to pass review quickly.',
            ],
          },
          {
            title: 'What it costs to keep',
            text: 'An app is a running product: the operating systems change every year, the store rules change, and the backend behind the app needs the same care as any other server. We plan the updates and the backend as part of the project, not as a surprise later.',
            items: [
              'A backend and an admin to run the content and the users.',
              'Updates for the new iOS and Android releases each year.',
              'Monitoring, so a crash is seen before the reviews mention it.',
            ],
          },
        ],
        fit: {
          title: 'Does this need an app?',
          text: 'An app is the most expensive way to put information on a phone. It is worth it when the phone itself is part of the job.',
          yes_title: 'An app earns its place when',
          yes: [
            'People use it several times a week, not once a year.',
            'It needs notifications, the camera, the location or offline work.',
            'The experience has to be faster than a mobile website can be.',
            'You are building something customers keep on their home screen.',
          ],
          no_title: 'A mobile website is better when',
          no: [
            'People will visit once or twice, from a search or a link.',
            'The content changes often and must be current for everyone.',
            'You need it live in weeks and the budget is for one build.',
          ],
          note: 'We build both, so we have no reason to push you towards the more expensive one.',
        },
        faq_title: 'Questions about mobile apps',
        faq: [
          {
            q: 'Do you build for both iOS and Android?',
            a: 'Yes, from one code base with React Native, tested on real devices. That keeps the two versions in step and makes each fix arrive on both at once.',
          },
          {
            q: 'Who owns the store accounts?',
            a: 'You do. The Apple and Google developer accounts are opened in your company name, so the app belongs to you and can be transferred or continued by another team.',
          },
          {
            q: 'How long does an app take?',
            a: 'Longer than a website: there is a backend, two stores to review, and real devices to test on. The first version is scoped small on purpose, so it can reach the stores and real users before the rest is built.',
          },
        ],
      },
      ar: {
        crumb: 'تطبيقات الجوال',
        meta: {
          title: 'تطوير تطبيقات الجوال في مصر والسعودية | بلاك فريم',
          description:
            'تطبيقات iOS وAndroid مبنية بـReact Native: من أول نسخة تعمل حتى النشر على App Store وGoogle Play، بالعربية والإنجليزية، لشركات في مصر والسعودية.',
        },
        eyebrow: 'تطبيقات الجوال',
        title: 'تطبيق يبقى على الجوال، لا تطبيق يُحمَّل مرة واحدة',
        intro:
          'معظم التطبيقات تُحذف في الأسبوع الأول، والسبب عادة بسيط: بُنيت لأن شركة أرادت تطبيقًا، لا لأن أحدًا احتاج شيئًا على الجوال. والتطبيقات التي تبقى تفعل شيئًا لا يستطيعه موقع.',
        sections: [
          {
            title: 'قاعدة كود واحدة، ومتجران',
            text: 'نبني بـReact Native، فينتج تطبيق iOS وتطبيق Android من قاعدة كود واحدة، بالسلوك نفسه، وتصل الإصلاحات إلى الاثنين معًا. ولا نستخدم كودًا أصليًا إلا حيث تفرضه ميزة محددة.',
            items: [
              'iOS وAndroid من قاعدة كود واحدة، مختبرة على أجهزة حقيقية.',
              'فريق واحد ودورة إصدار واحدة ومجموعة أخطاء واحدة.',
              'وحدات أصلية فقط حيث تشترطها المنصة.',
            ],
          },
          {
            title: 'ما يجعله يستحق التحميل',
            text: 'التطبيق يجب أن يفعل شيئًا أفضل على الجوال فعلًا: إشعارًا مهمًا، أو عملًا بالكاميرا، أو عملًا دون إنترنت، أو استخدام الموقع. وإن لم يكن شيء من ذلك صحيحًا فالموقع المحمول الجيد هو الجواب الأفضل، وسنقوله.',
            items: [
              'إشعارات تصل في اللحظة المناسبة، لا كل ساعة.',
              'الكاميرا أو الماسح أو الموقع، في مهمة حقيقية.',
              'سلوك واضح عند انقطاع الشبكة.',
            ],
          },
          {
            title: 'العربية والإنجليزية على الجوال',
            text: 'العربية على الجوال ليست نسخة أصغر من العربية على الحاسوب. التوزيع من اليمين إلى اليسار، والأرقام العربية حيث يستخدمها السوق، وحجم خط يبقى مقروءًا عند إعداد النظام الأكبر، كلها تُصمم ولا تُورَّث.',
            items: [
              'توزيع من اليمين إلى اليسار يصمد في كل شاشة، بما فيها النماذج والقوائم.',
              'أرقام وتواريخ وعملة منسقة للبلد.',
              'نص لا يُقطع حين يُضبط الجوال على خط أكبر.',
            ],
          },
          {
            title: 'الدخول إلى المتاجر',
            text: 'App Store وGoogle Play يراجعان التطبيق قبل نشره، ويرفضانه لأسباب تجنبها أسهل من إصلاحها: بيانات خصوصية ناقصة، أو دخول معطل، أو صور لا تطابق التطبيق. نجهز صفحة المتجر معك ونتولى التقديم.',
            items: [
              'حسابات المطوّر باسمك لا باسمنا.',
              'بيانات خصوصية وصور تطابق ما يفعله التطبيق.',
              'إصدار أول صغير بما يكفي ليعبر المراجعة سريعًا.',
            ],
          },
          {
            title: 'تكلفة الاستمرار',
            text: 'التطبيق منتج يعمل: أنظمة التشغيل تتغير كل سنة، وقواعد المتاجر تتغير، والخادم خلف التطبيق يحتاج العناية نفسها التي يحتاجها أي خادم. نخطط التحديثات والخادم داخل المشروع لا كمفاجأة لاحقة.',
            items: [
              'خادم ولوحة تحكم لإدارة المحتوى والمستخدمين.',
              'تحديثات لإصدارات iOS وAndroid الجديدة كل عام.',
              'مراقبة، ليُرى العطل قبل أن تذكره التقييمات.',
            ],
          },
        ],
        fit: {
          title: 'هل يحتاج هذا إلى تطبيق؟',
          text: 'التطبيق أغلى طريقة لوضع معلومة على جوال. ويستحق ذلك حين يكون الجوال نفسه جزءًا من العمل.',
          yes_title: 'التطبيق يستحق مكانه عندما',
          yes: [
            'يستخدمه الناس عدة مرات في الأسبوع لا مرة في السنة.',
            'يحتاج إشعارات أو كاميرا أو موقعًا أو عملًا دون إنترنت.',
            'التجربة يجب أن تكون أسرع مما يستطيعه موقع محمول.',
            'تبني شيئًا يبقيه العميل على شاشته الرئيسية.',
          ],
          no_title: 'الموقع المحمول أفضل عندما',
          no: [
            'سيزوره الناس مرة أو مرتين، من بحث أو رابط.',
            'المحتوى يتغير كثيرًا ويجب أن يكون حديثًا للجميع.',
            'تحتاجه في الأسابيع القادمة والميزانية لبناء واحد.',
          ],
          note: 'نبني الاثنين، فليس لدينا سبب لدفعك نحو الأغلى.',
        },
        faq_title: 'أسئلة عن تطبيقات الجوال',
        faq: [
          {
            q: 'هل تبنون لـiOS وAndroid معًا؟',
            a: 'نعم، من قاعدة كود واحدة بـReact Native، مختبرة على أجهزة حقيقية. وهذا يبقي النسختين متوازيتين ويوصل كل إصلاح إلى الاثنتين معًا.',
          },
          {
            q: 'من يملك حسابات المتاجر؟',
            a: 'أنت. حسابات المطوّر في Apple وGoogle تُفتح باسم شركتك، فيكون التطبيق لك ويمكن نقله أو متابعته بفريق آخر.',
          },
          {
            q: 'كم يستغرق بناء التطبيق؟',
            a: 'أطول من الموقع: هناك خادم، ومتجران للمراجعة، وأجهزة حقيقية للاختبار. والنسخة الأولى تُحدد صغيرة بقصد، لتصل إلى المتاجر وإلى مستخدمين حقيقيين قبل بناء الباقي.',
          },
        ],
      },
    },
  },
];

export const servicePage = (id: ServiceId) => servicePages.find((page) => page.id === id);

export const servicePageBySlug = (slug: string) => servicePages.find((page) => page.slug === slug);
