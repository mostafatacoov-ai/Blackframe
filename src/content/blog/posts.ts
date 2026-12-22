import type { Locale } from '@/config/site';

/**
 * The blog. Every article is written in both languages, not translated line by line,
 * and every article links back to the service page it belongs to.
 *
 * To add an article: write the two copies, give it a slug that never changes, and add it
 * to `posts`. The blog index, the sitemap, llms.txt and the Markdown twins all read this list.
 */

export type Block =
  | { type: 'p'; text: string }
  | { type: 'h2'; text: string }
  | { type: 'h3'; text: string }
  | { type: 'ul'; items: string[] }
  | { type: 'ol'; items: string[] }
  | { type: 'quote'; text: string };

export interface PostLink {
  label: string;
  /** A page id from src/config/pages.ts, or another post's slug. */
  page?: 'home' | 'printing' | 'offer' | 'privacy';
  post?: string;
}

export interface PostCopy {
  title: string;
  /** Meta description: what the article answers, in one sentence. */
  description: string;
  /** One line under the title on the index and at the top of the article. */
  excerpt: string;
  intro: string;
  blocks: Block[];
  faq: { q: string; a: string }[];
  /** Where the reader goes next. `anchor` scrolls to a section of that page, such as the contact form. */
  cta: { title: string; text: string; label: string; page: 'home' | 'offer' | 'printing'; anchor?: string };
  links: PostLink[];
}

export interface Post {
  slug: string;
  /** ISO date, first published. */
  date: string;
  updated: string;
  /** Reading time in minutes, rounded up. */
  minutes: number;
  category: 'pricing' | 'web' | 'ecommerce' | 'printing';
  /** Share image already used by the site, so no new artwork is needed. */
  cover: 'home' | 'offer' | 'printing';
  copy: Record<Locale, PostCopy>;
}

export const posts: Post[] = [
  {
    slug: 'website-cost-egypt-saudi-arabia',
    date: '2026-12-22',
    updated: '2026-12-22',
    minutes: 7,
    category: 'pricing',
    cover: 'offer',
    copy: {
      en: {
        title: 'What a website actually costs in Egypt and Saudi Arabia',
        description:
          'Why two quotes for the same website can differ five times over, what pushes the price up, and the five things a written quote should itemise before you pay a deposit.',
        excerpt:
          'Two quotes for the same five-page website can differ five times over, and the gap is usually scope, not greed. Here is what moves the number.',
        intro:
          'Ask five studios in Cairo or Riyadh to price the same website and you get five numbers that have almost nothing to do with each other. The difference is rarely greed. It is scope, and most quotes never say which scope they cover.',
        blocks: [
          { type: 'h2', text: 'The price follows the work, not the page count' },
          {
            type: 'p',
            text: 'A five-page website can cost less than one screen of a web app, because what you are buying is not the number of pages. It is the design decisions, the content, the integrations, and how much has to keep working after launch.',
          },
          {
            type: 'p',
            text: 'This is why a per-page price is a bad way to compare agencies. A page that shows a paragraph of text and a photo is a different job from a page that lists products with a cart, or a page that submits a request into a system nobody can see.',
          },
          { type: 'h2', text: 'What actually moves the number' },
          {
            type: 'ul',
            items: [
              'Design: a template adapted to your colours takes hours. A layout designed for your brand, tested on phones first, takes days.',
              'Two languages: Arabic is not a translation pass over an English layout. It is a second layout that runs right to left, with its own typeface, spacing and line lengths.',
              'Content: if you send the texts and photos, the price is lower than if someone has to write, edit and retouch them.',
              'Integrations: a payment gateway, a shipping provider, a CRM, a WhatsApp button that carries the form details, each one is work that has to be tested, not just switched on.',
              'The platform: a managed store and a custom build solve different problems. A store is faster to open and limited in what it can be shaped into. A custom build costs more up front and does exactly what the business needs.',
              'What happens after launch: hosting, monitoring, updates, backups and support are either in the price or they are not. Ask which.',
            ],
          },
          { type: 'h2', text: 'The 24-hour website is a different product, not a discount' },
          {
            type: 'p',
            text: 'A focused website of a few pages, designed, built and online within 24 hours of a confirmed brief and the content, is a fixed scope: one language, a few pages, a contact form and a WhatsApp button. It works because nothing in it is being invented while the clock runs.',
          },
          {
            type: 'p',
            text: 'Ask for an online store or a booking system inside those 24 hours and the answer will be no, from anyone who knows what they are doing. Those are larger projects with payments, stock and testing, and they are planned and quoted separately.',
          },
          { type: 'h2', text: 'What a written quote should itemise' },
          {
            type: 'ol',
            items: [
              'The pages and features, named one by one, so you can see what is included and what is not.',
              'The languages, and whether both are designed or one is a translation.',
              'Who prepares the content, and what happens to the timeline if it arrives late.',
              'The integrations, by name: which payment provider, which shipping company, which form destination.',
              'What is included after launch: how many months of hosting, updates and support, and what a change costs afterwards.',
            ],
          },
          { type: 'h2', text: 'How to compare two quotes fairly' },
          {
            type: 'ul',
            items: [
              'Put both quotes next to the same list of pages and features and mark what is missing from each.',
              'Ask both studios what they would remove to reach the lower price, and what that removal costs you later.',
              'Look at work they have shipped that is still online, on a phone, on a slow connection.',
              'Ask who answers when something breaks in the first month.',
            ],
          },
          {
            type: 'quote',
            text: 'A cheap quote is not wrong. A cheap quote with no scope in it is.',
          },
          { type: 'h2', text: 'Before you pay a deposit' },
          {
            type: 'p',
            text: 'Get the scope in writing, in the quote, not in a phone call. Get the timeline in writing too, and the date the 24 hours or the eight weeks actually start, because in most projects the clock starts when the content arrives, not when the contract is signed.',
          },
        ],
        faq: [
          {
            q: 'Why do you not publish a price list?',
            a: 'Because scope decides the price. A focused few-page website and a store with payments and shipping are not the same work, and a price list would either overcharge the first or bankrupt us on the second. You get the price with the brief, in writing, before any work starts.',
          },
          {
            q: 'Is hosting part of the price?',
            a: 'Treat hosting, the domain and the email as a separate yearly cost unless the quote says otherwise. Anywhere you go, ask for that number in writing next to the project price, because it is the line most often left out.',
          },
          {
            q: 'How long does a website take?',
            a: 'A focused few-page website fits in the 24-hour offer. A corporate website of six to ten pages usually takes a few weeks, and a store or a platform is measured in months, mostly because of content, products and testing.',
          },
        ],
        cta: {
          title: 'Want a price for your project?',
          text: 'Send the pages you need and what the site has to do. You get a written quote with the scope itemised, before any work starts.',
          label: 'Ask for a quote',
          page: 'offer',
        },
        links: [
          { label: 'The 24-hour website', page: 'offer' },
          { label: 'What a contracting company website needs in Saudi Arabia', post: 'contracting-company-website-saudi-arabia' },
        ],
      },
      ar: {
        title: 'كم تكلفة تصميم موقع إلكتروني في مصر والسعودية؟',
        description:
          'لماذا يختلف عرضان لسعر الموقع نفسه خمس مرات، وما الذي يرفع السعر فعلًا، والخمسة بنود التي يجب أن يفصّلها أي عرض سعر مكتوب قبل أن تدفع مقدمًا.',
        excerpt:
          'عرضان لسعر الموقع نفسه قد يختلفان خمس مرات، والفرق غالبًا في النطاق لا في الطمع. وهذا ما يحرّك الرقم فعلًا.',
        intro:
          'اطلب من خمسة استوديوهات في القاهرة أو الرياض تسعير الموقع نفسه، وستصلك خمسة أرقام لا علاقة بينها تقريبًا. الفرق نادرًا ما يكون طمعًا، بل نطاق عمل، ومعظم العروض لا تقول أي نطاق تغطيه.',
        blocks: [
          { type: 'h2', text: 'السعر يتبع العمل لا عدد الصفحات' },
          {
            type: 'p',
            text: 'موقع من خمس صفحات قد يكون أرخص من شاشة واحدة داخل تطبيق ويب، لأنك لا تشتري عدد الصفحات، بل قرارات التصميم والمحتوى والربط مع الأنظمة، ومقدار ما يجب أن يظل يعمل بعد الإطلاق.',
          },
          {
            type: 'p',
            text: 'ولهذا يكون سعر الصفحة الواحدة مقياسًا خادعًا للمقارنة. صفحة تعرض فقرة وصورة ليست كصفحة تعرض منتجات بسلة شراء، ولا كصفحة ترسل طلبًا إلى نظام لا يراه أحد.',
          },
          { type: 'h2', text: 'ما الذي يرفع الرقم فعلًا' },
          {
            type: 'ul',
            items: [
              'التصميم: قالب معدّل بألوانك يستغرق ساعات، أما تصميم مبني لهويتك ومختبر على الجوال أولًا فيستغرق أيامًا.',
              'اللغتان: العربية ليست ترجمة فوق تصميم إنجليزي، بل تصميم ثانٍ يسير من اليمين إلى اليسار بخطه ومسافاته وأطوال أسطره.',
              'المحتوى: إن أرسلت النصوص والصور بنفسك قلّ السعر، وإن كان على أحدهم كتابتها وتحريرها ومعالجة صورها ارتفع.',
              'الربط: بوابة دفع أو شركة شحن أو نظام إدارة عملاء أو زر واتساب ينقل تفاصيل النموذج، كل واحدة منها عمل يحتاج اختبارًا لا تشغيلًا فقط.',
              'المنصة: المتجر الجاهز والبناء المخصص يحلّان مشكلتين مختلفتين. المتجر أسرع في الافتتاح وأقل مرونة في التشكيل، والبناء المخصص أعلى تكلفة في البداية وأدق في تلبية ما يحتاجه العمل.',
              'ما بعد الإطلاق: الاستضافة والمراقبة والتحديثات والنسخ الاحتياطية والدعم، إما أن تكون داخل السعر أو خارجه، فاسأل أيّهما.',
            ],
          },
          { type: 'h2', text: 'الموقع في 24 ساعة منتج مختلف لا خصم' },
          {
            type: 'p',
            text: 'موقع تعريفي من بضع صفحات، يُصمم ويُبنى ويُنشر خلال 24 ساعة من تأكيد التفاصيل واستلام المحتوى، نطاقه ثابت: لغة واحدة، وبضع صفحات، ونموذج تواصل، وزر واتساب. وينجح لأنه لا شيء فيه يُخترع والساعة تدور.',
          },
          {
            type: 'p',
            text: 'اطلب متجرًا إلكترونيًا أو نظام حجز داخل هذه الـ24 ساعة، وستكون الإجابة لا من أي أحد يعرف ما يفعل. تلك مشاريع أكبر فيها دفع ومخزون واختبار، وتُخطط وتُسعّر على حدة.',
          },
          { type: 'h2', text: 'ما يجب أن يفصّله عرض السعر المكتوب' },
          {
            type: 'ol',
            items: [
              'الصفحات والمزايا، واحدة واحدة بالاسم، لترى ما هو داخل العرض وما هو خارجه.',
              'اللغات، وهل كلتاهما مصممة أم إحداهما ترجمة.',
              'من يجهّز المحتوى، وماذا يحدث للجدول الزمني إن تأخر.',
              'الربط بالأنظمة بالاسم: أي بوابة دفع، وأي شركة شحن، وإلى أين يذهب النموذج.',
              'ما هو مشمول بعد الإطلاق: كم شهرًا من الاستضافة والتحديثات والدعم، وكم تكلفة التعديل بعدها.',
            ],
          },
          { type: 'h2', text: 'كيف تقارن عرضين بعدل' },
          {
            type: 'ul',
            items: [
              'ضع العرضين أمام القائمة نفسها من الصفحات والمزايا، وعلّم ما ينقص كل واحد منهما.',
              'اسأل الاستوديوين ما سيزيلانه للوصول إلى السعر الأقل، وما ستخسره أنت بهذا الإزالة.',
              'افتح أعمالًا سلّموها وما زالت تعمل، على الجوال وعلى اتصال ضعيف.',
              'اسأل من يجيب إن تعطّل شيء في الشهر الأول.',
            ],
          },
          {
            type: 'quote',
            text: 'العرض الرخيص ليس خطأ. الخطأ هو عرض رخيص بلا نطاق عمل مكتوب.',
          },
          { type: 'h2', text: 'قبل أن تدفع مقدمًا' },
          {
            type: 'p',
            text: 'احصل على النطاق مكتوبًا داخل العرض لا في مكالمة، وعلى الجدول الزمني أيضًا، وعلى تاريخ بدء الـ24 ساعة أو الأسابيع الثمانية، لأن الساعة في معظم المشاريع تبدأ عند وصول المحتوى لا عند التوقيع.',
          },
        ],
        faq: [
          {
            q: 'لماذا لا تنشرون قائمة أسعار؟',
            a: 'لأن النطاق هو ما يحدد السعر. الموقع التعريفي من بضع صفحات والمتجر الذي فيه دفع وشحن ليسا العمل نفسه، وقائمة أسعار ثابتة إما تظلم الأول أو تظلمنا في الثاني. تحصل على السعر مع الاتفاق، مكتوبًا، قبل بدء أي عمل.',
          },
          {
            q: 'هل الاستضافة داخل السعر؟',
            a: 'اعتبر الاستضافة والنطاق والإيميل تكلفة سنوية منفصلة ما لم يقل العرض غير ذلك. واسأل أي جهة تتعامل معها عن هذا الرقم مكتوبًا بجانب سعر المشروع، فهو البند الأكثر تغيّبًا.',
          },
          {
            q: 'كم يستغرق تصميم الموقع؟',
            a: 'الموقع التعريفي من بضع صفحات يدخل في عرض الـ24 ساعة. وموقع شركة من ست إلى عشر صفحات يستغرق عادة أسابيع قليلة، أما المتجر أو المنصة فيُقاس بالأشهر، والسبب في الغالب المحتوى والمنتجات والاختبار.',
          },
        ],
        cta: {
          title: 'تريد سعرًا لمشروعك؟',
          text: 'أرسل الصفحات التي تحتاجها وما يجب أن يفعله الموقع، وسيصلك عرض سعر مكتوب بنطاق مفصّل قبل بدء أي عمل.',
          label: 'اطلب عرض سعر',
          page: 'offer',
        },
        links: [
          { label: 'الموقع في 24 ساعة', page: 'offer' },
          { label: 'موقع شركة مقاولات في السعودية: الصفحات التي تجيب المشاريع', post: 'contracting-company-website-saudi-arabia' },
        ],
      },
    },
  },
  {
    slug: 'contracting-company-website-saudi-arabia',
    date: '2026-12-22',
    updated: '2026-12-22',
    minutes: 8,
    category: 'web',
    cover: 'home',
    copy: {
      en: {
        title: 'A contracting company website in Saudi Arabia: the pages that win work',
        description:
          'What a Saudi contractor needs online so a project owner can check the company out in five minutes: projects, classification, equipment, safety and a request for quotation that actually arrives.',
        excerpt:
          'A project owner gives your website about five minutes before deciding whether to call. These are the pages that survive those five minutes.',
        intro:
          'In Saudi Arabia the first check on a contractor is no longer a phone call to a friend. It is your website, opened on a phone, next to two competitors. The reader is a project owner, a consultant, or someone in procurement who has to justify a shortlist, and they are looking for reasons to remove you, not to include you.',
        blocks: [
          { type: 'h2', text: 'What the reader is checking, in order' },
          {
            type: 'ul',
            items: [
              'Are you real: a commercial registration, a classification, an address, a phone that someone answers.',
              'Have you done this before: projects that look like theirs, with a scope they recognise.',
              'Can you carry it: equipment, crews, capacity, the size of the jobs you usually take.',
              'Will you be safe and compliant: safety policy, quality, the paperwork their procurement department needs.',
              'How do I reach you: one obvious way to ask for a quotation, without a form that asks for twenty fields.',
            ],
          },
          {
            type: 'p',
            text: 'A website that answers these five in order, on a phone, in under five minutes, does more for a contractor than any amount of stock photography of cranes at sunset.',
          },
          { type: 'h2', text: 'The six pages that do the work' },
          {
            type: 'ol',
            items: [
              'Projects. Not a gallery of pretty pictures: a list you can filter by sector (buildings, roads, mechanical, electrical), by city, and by contract size, each entry with a scope, a duration and the client type. Where the client allows it, the name; where they do not, "a government school, 14 months".',
              'The company. Founded, licensed, classified, the number of engineers and crews, the areas you cover. Facts with dates, not adjectives.',
              'Equipment and capacity. What you own, what you rent, how many teams can work at once. This is the page that separates a contractor from a broker, and almost nobody builds it.',
              'Safety and quality. The policy, the certifications, the incident record if it is good. Procurement departments search for this page by name.',
              'Clients and references. Logos, letters of appreciation, and a sentence about what was delivered.',
              'Request for quotation. A short form: project type, city, scope in a few lines, a phone number, and an upload for drawings. It has to arrive somewhere a human reads within a day, and it has to confirm to the sender that it arrived.',
            ],
          },
          { type: 'h2', text: 'Arabic first, English for the consultant' },
          {
            type: 'p',
            text: 'The project owner and the site team read Arabic. The consultant and the international client may read English. Both audiences are real, so both languages are real: not an Arabic site with an English page that says "coming soon".',
          },
          {
            type: 'p',
            text: 'That means two layouts, not one layout with translated text. Arabic runs right to left, its headings are shorter, its numbers and dates read differently, and a form built for English labels breaks when the label becomes a sentence.',
          },
          { type: 'h2', text: 'Photographs of your own sites, with permission' },
          {
            type: 'p',
            text: 'A photograph of your crew on your site, with the right permissions, beats any stock image, and it is the only proof that the work is yours. Ask the client before you publish, keep a record of the permission, and never show a site you did not build.',
          },
          { type: 'h2', text: 'The request form is the whole point' },
          {
            type: 'p',
            text: 'Every page above exists to make one action easy. If the form sends to an inbox nobody checks, or asks for a commercial registration number before it asks what the project is, it loses the enquiry and you never know it happened.',
          },
          {
            type: 'ul',
            items: [
              'Keep it to five fields plus the drawings.',
              'Send it to a shared inbox and to WhatsApp, so it is seen the same day.',
              'Show a confirmation page with the phone number, in case the email fails.',
              'Measure how many arrive each month. A form nobody counts is a form nobody fixes.',
            ],
          },
          { type: 'h2', text: 'What to fix this month, in order' },
          {
            type: 'ol',
            items: [
              'A Google Business Profile with the real address, the phone number and photographs of completed projects, because that is what shows up when someone searches your name.',
              'One page per sector you actually work in, in Arabic, with the projects in that sector.',
              'A projects index that loads in under three seconds on a phone on mobile data.',
              'A quotation form that reaches a person, tested by sending one yourself.',
            ],
          },
        ],
        faq: [
          {
            q: 'Do we need a separate page for every service?',
            a: 'Yes, for the sectors you actually work in and can show projects for. One page that lists everything ranks for nothing, and a project owner searching for a mechanical contractor does not want to read about your building work first.',
          },
          {
            q: 'Should the site be in Arabic only?',
            a: 'Arabic first, English second. Most project owners read Arabic, but consultants, international clients and some procurement portals work in English. Two real languages cost more than one, and less than losing the tender.',
          },
          {
            q: 'How long does a contractor website take?',
            a: 'The build itself is weeks, not months. What decides the timeline is the material: project photographs, permissions from clients, the classification documents and the texts. A site with ten real projects and clear facts beats a bigger site with placeholder text every time.',
          },
        ],
        cta: {
          title: 'Building a contractor website?',
          text: 'Tell us the sectors you work in and the projects you can show. We will tell you which pages are worth building first, and which you can leave for later.',
          label: 'Start your project',
          page: 'offer',
        },
        links: [
          { label: 'What a website actually costs in Egypt and Saudi Arabia', post: 'website-cost-egypt-saudi-arabia' },
          { label: 'Corporate and business websites', page: 'home' },
        ],
      },
      ar: {
        title: 'موقع شركة مقاولات في السعودية: الصفحات التي تجيب المشاريع',
        description:
          'ما يحتاجه موقع شركة مقاولات سعودية ليفحص صاحب المشروع الشركة في خمس دقائق: المشاريع، والتصنيف، والمعدات، والسلامة، وطلب عرض سعر يصل فعلًا.',
        excerpt:
          'صاحب المشروع يمنح موقعك نحو خمس دقائق قبل أن يقرر الاتصال. هذه هي الصفحات التي تصمد في تلك الدقائق.',
        intro:
          'أول ما يفعله صاحب المشروع في السعودية لم يبقَ مكالمة لصديق، بل موقعك، مفتوحًا على الجوال، بجانب منافسين اثنين. القارئ صاحب مشروع أو استشاري أو موظف مشتريات عليه أن يبرر قائمة قصيرة، وهو يبحث عن أسباب لاستبعادك لا لإضافتك.',
        blocks: [
          { type: 'h2', text: 'ما يفحصه القارئ، بالترتيب' },
          {
            type: 'ul',
            items: [
              'هل أنت قائم فعلًا: سجل تجاري، وتصنيف، وعنوان، ورقم يرد عليه أحد.',
              'هل نفّذت هذا قبلًا: مشاريع تشبه مشروعه بنطاق يفهمه.',
              'هل تستطيع حمله: معدات وفرق وطاقة، وحجم الأعمال التي تأخذها عادة.',
              'هل ستكون آمنًا ومطابقًا: سياسة سلامة وجودة والأوراق التي تحتاجها إدارة المشتريات.',
              'كيف أصلك: طريق واضح واحد لطلب عرض سعر، دون نموذج يسأل عشرين حقلًا.',
            ],
          },
          {
            type: 'p',
            text: 'الموقع الذي يجيب هذه الخمسة بالترتيب، على الجوال، في أقل من خمس دقائق، يفعل للمقاول أكثر مما تفعله أي مجموعة صور جاهزة لرافعات عند الغروب.',
          },
          { type: 'h2', text: 'الست صفحات التي تؤدي العمل' },
          {
            type: 'ol',
            items: [
              'المشاريع. ليست معرض صور جميلة، بل قائمة تُفلتر بالقطاع (مبانٍ، طرق، ميكانيكا، كهرباء) وبالمدينة وبحجم العقد، ولكل مشروع نطاق ومدة ونوع عميل. باسم العميل إن سمح، وإن لم يسمح فبوصف مثل "مدرسة حكومية، 14 شهرًا".',
              'الشركة. سنة التأسيس والترخيص والتصنيف، وعدد المهندسين والفرق، والمناطق التي تغطيها. حقائق بتواريخ لا صفات.',
              'المعدات والطاقة. ما تملكه وما تستأجره وكم فريقًا يستطيع العمل في الوقت نفسه. هذه الصفحة تفصل المقاول عن الوسيط، وقليل من يبنيها.',
              'السلامة والجودة. السياسة والشهادات وسجل الحوادث إن كان جيدًا. إدارات المشتريات تبحث عن هذه الصفحة بالاسم.',
              'العملاء والمراجع. شعارات وخطابات شكر وجملة عمّا سُلّم.',
              'طلب عرض سعر. نموذج قصير: نوع المشروع والمدينة والنطاق في أسطر ورقم هاتف ورفع للمخططات. ويجب أن يصل إلى إنسان يقرأه في اليوم نفسه، وأن يتأكد المرسل أنه وصل.',
            ],
          },
          { type: 'h2', text: 'العربية أولًا والإنجليزية للاستشاري' },
          {
            type: 'p',
            text: 'صاحب المشروع وفريق الموقع يقرآن بالعربية، والاستشاري والعميل الدولي قد يقرآن بالإنجليزية. الجمهوران حقيقيان، فاللغتان حقيقيتان: لا موقع عربي فيه صفحة إنجليزية تقول "قريبًا".',
          },
          {
            type: 'p',
            text: 'وهذا يعني تصميمين لا تصميمًا واحدًا بنص مترجم. العربية تسير من اليمين إلى اليسار، وعناوينها أقصر، وأرقامها وتواريخها تُقرأ على نحو مختلف، والنموذج المبني على حقول إنجليزية ينكسر حين يصبح الحقل جملة.',
          },
          { type: 'h2', text: 'صور من مواقعك أنت، بإذن' },
          {
            type: 'p',
            text: 'صورة لفرقك في موقعك، مع الإذن الصحيح، تتغلب على أي صورة جاهزة، وهي الدليل الوحيد على أن العمل لك. اطلب إذن العميل قبل النشر، واحفظ سجلًا للإذن، ولا تعرض موقعًا لم تبنه.',
          },
          { type: 'h2', text: 'نموذج الطلب هو الغاية' },
          {
            type: 'p',
            text: 'كل صفحة سبقته موجودة لتسهيل فعل واحد. فإن كان النموذج يرسل إلى بريد لا يقرأه أحد، أو يسأل عن رقم السجل التجاري قبل أن يسأل عن المشروع، فهو يخسر الطلب وأنت لا تعلم.',
          },
          {
            type: 'ul',
            items: [
              'اجعلها خمسة حقول ورفع المخططات.',
              'أرسلها إلى بريد مشترك وإلى واتساب، لتُرى في اليوم نفسه.',
              'اعرض صفحة تأكيد تحمل رقم الهاتف، إن فشل البريد.',
              'قِس عدد ما يصل كل شهر. نموذج لا يُعدّ نموذج لا يُصلح.',
            ],
          },
          { type: 'h2', text: 'ما تصلحه هذا الشهر، بالترتيب' },
          {
            type: 'ol',
            items: [
              'ملف نشاط على خرائط جوجل بالعنوان الحقيقي والهاتف وصور لمشاريع منجزة، لأنه ما يظهر حين يبحث أحد باسمك.',
              'صفحة لكل قطاع تعمل فيه فعلًا، بالعربية، ومعها مشاريع ذلك القطاع.',
              'فهرس مشاريع يُفتح في أقل من ثلاث ثوانٍ على جوال بشبكة بيانات.',
              'نموذج عرض سعر يصل إلى إنسان، مجرَّب بإرسال طلب بنفسك.',
            ],
          },
        ],
        faq: [
          {
            q: 'هل نحتاج صفحة مستقلة لكل خدمة؟',
            a: 'نعم، للقطاعات التي تعمل فيها فعلًا وتستطيع عرض مشاريع فيها. الصفحة التي تسرد كل شيء لا ترتّب على شيء، وصاحب المشروع الباحث عن مقاول أعمال ميكانيكية لا يريد أن يقرأ عن المباني أولًا.',
          },
          {
            q: 'هل يكون الموقع بالعربية فقط؟',
            a: 'العربية أولًا والإنجليزية ثانيًا. معظم أصحاب المشاريع يقرأون بالعربية، لكن الاستشاريين والعملاء الدوليين وبعض بوابات المشتريات تعمل بالإنجليزية. لغتان حقيقيتان تكلفان أكثر من واحدة، وأقل من خسارة المنافسة.',
          },
          {
            q: 'كم يستغرق بناء موقع مقاولات؟',
            a: 'البناء نفسه أسابيع لا أشهر. أما ما يحدد المدة فهو المادة: صور المشاريع وإذن العملاء ووثائق التصنيف والنصوص. وموقع فيه عشرة مشاريع حقيقية وحقائق واضحة يتغلب دائمًا على موقع أكبر بنصوص مؤقتة.',
          },
        ],
        cta: {
          title: 'تبني موقع شركة مقاولات؟',
          text: 'أخبرنا بالقطاعات التي تعمل فيها والمشاريع التي تستطيع عرضها، وسنقول لك أي الصفحات تستحق البناء أولًا وأيها يتأخر.',
          label: 'ابدأ مشروعك',
          page: 'offer',
        },
        links: [
          { label: 'كم تكلفة تصميم موقع إلكتروني في مصر والسعودية؟', post: 'website-cost-egypt-saudi-arabia' },
          { label: 'مواقع الشركات والأعمال', page: 'home' },
        ],
      },
    },
  },
  {
    slug: 'choose-web-design-company',
    date: '2026-12-22',
    updated: '2026-12-22',
    minutes: 6,
    category: 'web',
    cover: 'home',
    copy: {
      en: {
        title: 'How to choose a web design company in Egypt or Saudi Arabia',
        description:
          'The questions that separate a studio that still answers you in month six from one that disappears after the invoice: handover, content, money, support, and the red flags that have nothing to do with price.',
        excerpt:
          'Every studio says it is different. These are the questions that produce different answers, and the red flags worth walking away from.',
        intro:
          'Choosing a studio is not a beauty contest between portfolios. Most of what decides whether the project goes well is invisible on the sales call: who does the work, who owns what at the end, and who answers when something breaks.',
        blocks: [
          { type: 'h2', text: 'Ask for the work they shipped last year, then open it on a phone' },
          {
            type: 'p',
            text: 'Any studio can show a beautiful site from four years ago that nobody maintained. Ask what they shipped in the last twelve months, open two of those sites on a phone on mobile data, and look at how long they take and whether the contact form still works.',
          },
          { type: 'h2', text: 'Who actually does the work' },
          {
            type: 'p',
            text: 'A studio with a strong salesperson and three freelancers behind him is not the same as a team of four who all touch the project. Ask who designs, who codes, and who writes. If copywriting is not in the price, ask what the site will say on day one, because an empty page is not a design problem.',
          },
          { type: 'h2', text: 'What happens when the content arrives late' },
          {
            type: 'p',
            text: 'Almost every late website was late because of content, not code. A studio that plans for it will tell you what it needs from you, in what format and by when, and will say what happens to the timeline if it arrives a month later. A studio that does not mention it has not done this often enough to be honest about it.',
          },
          { type: 'h2', text: 'The handover question' },
          {
            type: 'p',
            text: 'Ask, before you sign, whose name the domain, the hosting, the email and the source code will be in. The answer should be yours. A site you cannot move, back up or hand to another developer is not an asset, it is a subscription with extra steps.',
          },
          { type: 'h2', text: 'The money questions' },
          {
            type: 'ul',
            items: [
              'What exactly is included, page by page and feature by feature?',
              'What costs extra later: a new page, a new language, a change to the form, a new payment method?',
              'What is the payment schedule, and what does each payment buy?',
              'Are hosting, the domain and the email inside the price, or a separate yearly cost?',
            ],
          },
          { type: 'h2', text: 'The after-launch question' },
          {
            type: 'p',
            text: 'Ask what happens in the first month, and in the first year. Who updates the software when a security fix comes out, who takes the backup, and how fast someone answers if the site goes down on a Friday. A studio that has an answer has done this before.',
          },
          { type: 'h2', text: 'Red flags that have nothing to do with price' },
          {
            type: 'ul',
            items: [
              'A guarantee of the first position on Google. Nobody can promise that, and anyone who does is either lying or about to do something that will hurt you.',
              'No written scope, only a phone call and an invoice.',
              'No timeline, or a timeline with no date on which the clock starts.',
              'A portfolio of sites that all look the same, because they are one template with different logos.',
              'The words we will do SEO later, on a site that is being built now.',
            ],
          },
          {
            type: 'quote',
            text: 'The cheapest way to lose money on a website is to pay twice: once for the first one, and once for the one that replaces it.',
          },
          { type: 'h2', text: 'A short checklist before you sign' },
          {
            type: 'ol',
            items: [
              'The scope in writing, with pages and features named.',
              'The date the clock starts, and what starts it.',
              'The domain, the hosting and the code in your name.',
              'A named person who answers during the build, and after it.',
              'One page built and shown to you before the rest, so you see the real thing early.',
            ],
          },
        ],
        faq: [
          {
            q: 'Should I choose the cheapest quote?',
            a: 'Choose the quote you can compare. Two quotes at different prices are not comparable until you put the same list of pages, languages and integrations in front of both and mark what each one leaves out.',
          },
          {
            q: 'Do I need a studio in my own city?',
            a: 'Not for the work itself: design, build and support run online in Arabic and English. A local studio helps if you want to sit in the same room, and it does not replace a written scope either way.',
          },
          {
            q: 'How do I know the site will be fast?',
            a: 'Ask for the last three sites they launched and open them on a phone on mobile data. Speed is measured on the finished thing, and a studio that cannot show you three recent live sites is telling you something.',
          },
        ],
        cta: {
          title: 'Want to see how we answer these questions?',
          text: 'Send the brief and we will come back with the scope, the timeline and the price in writing, including what is not included.',
          label: 'Start your project',
          page: 'home',
          anchor: 'contact',
        },
        links: [
          { label: 'What a website actually costs in Egypt and Saudi Arabia', post: 'website-cost-egypt-saudi-arabia' },
          { label: 'Our process, step by step', page: 'home' },
        ],
      },
      ar: {
        title: 'كيف تختار شركة تصميم مواقع في مصر أو السعودية؟',
        description:
          'الأسئلة التي تفصل استوديو يرد عليك بعد ستة أشهر عن آخر يختفي بعد الفاتورة: التسليم، والمحتوى، والمال، والدعم، وعلامات تحذير لا علاقة لها بالسعر.',
        excerpt:
          'كل استوديو يقول إنه مختلف. هذه هي الأسئلة التي تعطي إجابات مختلفة، والعلامات التي تستحق أن تنصرف عندها.',
        intro:
          'اختيار استوديو ليس مسابقة جمال بين معارض الأعمال. معظم ما يحدد نجاح المشروع غير مرئي في مكالمة البيع: من ينفذ العمل، ومن يملك ماذا في النهاية، ومن يجيب حين يتعطل شيء.',
        blocks: [
          { type: 'h2', text: 'اطلب أعمال السنة الماضية، وافتحها على الجوال' },
          {
            type: 'p',
            text: 'أي استوديو يعرض موقعًا جميلًا من أربع سنوات لم يصنه أحد. اسأل عمّا سلّموه في الاثني عشر شهرًا الأخيرة، وافتح موقعين منها على جوال بشبكة بيانات، وانظر كم تستغرق وما زال نموذج التواصل يعمل فيها.',
          },
          { type: 'h2', text: 'من ينفذ العمل فعلًا' },
          {
            type: 'p',
            text: 'استوديو له مندوب بيع قوي وثلاثة مستقلين خلفه ليس فريقًا من أربعة يعملون كلهم على المشروع. اسأل من يصمم ومن يبرمج ومن يكتب. وإن لم تكن الكتابة داخل السعر فاسأل ماذا سيقول الموقع في يومه الأول، فالصفحة الفارغة ليست مشكلة تصميم.',
          },
          { type: 'h2', text: 'ماذا يحدث حين يتأخر المحتوى' },
          {
            type: 'p',
            text: 'معظم المواقع المتأخرة تأخرت بسبب المحتوى لا الكود. الاستوديو الذي يخطط لذلك سيقول لك ماذا يحتاج منك وبأي صيغة وفي أي تاريخ، وسيقول ما يحدث للجدول إن وصل بعد شهر. أما الذي لا يذكر ذلك فلم يفعله مرات كافية ليكون صادقًا فيه.',
          },
          { type: 'h2', text: 'سؤال التسليم' },
          {
            type: 'p',
            text: 'اسأل قبل التوقيع باسم من سيكون النطاق والاستضافة والإيميل والكود المصدري. والإجابة الصحيحة أن يكون باسمك. فالموقع الذي لا تستطيع نقله أو نسخه احتياطيًا أو تسليمه لمطوّر آخر ليس أصلًا، بل اشتراك بخطوات إضافية.',
          },
          { type: 'h2', text: 'أسئلة المال' },
          {
            type: 'ul',
            items: [
              'ما المشمول بالتفصيل، صفحة صفحة وميزة ميزة؟',
              'ما الذي يُحسب إضافيًا لاحقًا: صفحة جديدة، لغة جديدة، تعديل في النموذج، وسيلة دفع جديدة؟',
              'ما جدول الدفع، وماذا يشتري كل دفعة؟',
              'هل الاستضافة والنطاق والإيميل داخل السعر أم تكلفة سنوية منفصلة؟',
            ],
          },
          { type: 'h2', text: 'سؤال ما بعد الإطلاق' },
          {
            type: 'p',
            text: 'اسأل عمّا يحدث في الشهر الأول والسنة الأولى. من يحدّث البرمجيات عند صدور إصلاح أمني، ومن يأخذ النسخة الاحتياطية، وبأي سرعة يرد أحد إن تعطل الموقع يوم جمعة. الاستوديو الذي لديه إجابة قد فعل هذا من قبل.',
          },
          { type: 'h2', text: 'علامات تحذير لا علاقة لها بالسعر' },
          {
            type: 'ul',
            items: [
              'وعد بالمركز الأول على جوجل. لا أحد يستطيع ضمانه، ومن يفعله إما يكذب أو سيفعل شيئًا يضرك.',
              'لا نطاق عمل مكتوب، فقط مكالمة وفاتورة.',
              'لا جدول زمني، أو جدول بلا تاريخ تبدأ منه الساعة.',
              'معرض أعمال كله متشابه، لأنه قالب واحد بشعارات مختلفة.',
              'جملة سنعمل على السيو لاحقًا، على موقع يُبنى الآن.',
            ],
          },
          {
            type: 'quote',
            text: 'أرخص طريقة لخسارة المال في موقع أن تدفع مرتين: مرة للأول، ومرة للذي يحل مكانه.',
          },
          { type: 'h2', text: 'قائمة قصيرة قبل التوقيع' },
          {
            type: 'ol',
            items: [
              'نطاق العمل مكتوبًا بأسماء الصفحات والمزايا.',
              'تاريخ بدء الساعة، وما الذي يبدأها.',
              'النطاق والاستضافة والكود باسمك.',
              'شخص بالاسم يجيب أثناء البناء وبعده.',
              'صفحة واحدة تُبنى وتُعرض عليك قبل الباقي، لترى الشيء الحقيقي مبكرًا.',
            ],
          },
        ],
        faq: [
          {
            q: 'هل أختار أقل عرض سعر؟',
            a: 'اختر العرض الذي تستطيع مقارنته. عرضان بسعرين مختلفين لا يُقارنان حتى تضع أمامهما القائمة نفسها من الصفحات واللغات والربط وتعلّم ما ينقص كل واحد منهما.',
          },
          {
            q: 'هل أحتاج استوديو في مدينتي؟',
            a: 'ليس للعمل نفسه: التصميم والبناء والدعم تجري عن بُعد بالعربية والإنجليزية. الاستوديو المحلي يفيد إن أردت الجلوس في الغرفة نفسها، وهو لا يعوّض نطاق عمل مكتوبًا في الحالتين.',
          },
          {
            q: 'كيف أعرف أن الموقع سيكون سريعًا؟',
            a: 'اطلب آخر ثلاثة مواقع أطلقوها وافتحها على جوال بشبكة بيانات. السرعة تُقاس على الشيء المنتهي، وأي استوديو لا يعرض ثلاثة مواقع حديثة تعمل يقول لك شيئًا ما.',
          },
        ],
        cta: {
          title: 'تريد أن ترى كيف نجيب هذه الأسئلة؟',
          text: 'أرسل التفاصيل، وسنعود إليك بنطاق العمل والجدول الزمني والسعر مكتوبًا، بما في ذلك ما هو غير مشمول.',
          label: 'ابدأ مشروعك',
          page: 'home',
          anchor: 'contact',
        },
        links: [
          { label: 'كم تكلفة تصميم موقع إلكتروني في مصر والسعودية؟', post: 'website-cost-egypt-saudi-arabia' },
          { label: 'منهجيتنا خطوة بخطوة', page: 'home' },
        ],
      },
    },
  },
  {
    slug: 'custom-store-or-salla-shopify',
    date: '2026-12-22',
    updated: '2026-12-22',
    minutes: 7,
    category: 'ecommerce',
    cover: 'offer',
    copy: {
      en: {
        title: 'A custom online store, Salla or Shopify: how to choose in Egypt and Saudi Arabia',
        description:
          'A hosted platform and a custom store solve different problems. What each one is good at, the costs that are not on the pricing page, and the one question that settles it.',
        excerpt:
          'The choice is not about which platform is better. It is about what your catalogue looks like and who has to use the back end every day.',
        intro:
          'Salla, Shopify and a custom store are not three prices for the same thing. They are three different products, and most of the arguments about them compare the monthly fee while ignoring the work the store has to do.',
        blocks: [
          { type: 'h2', text: 'What a hosted platform gives you' },
          {
            type: 'p',
            text: 'A hosted platform arrives with the hard parts already built: a checkout that works, payment gateways approved for your country, shipping integrations, tax settings, and an admin your team can learn in a day. You rent it monthly and you live inside its rules.',
          },
          { type: 'h2', text: 'What a custom store gives you' },
          {
            type: 'p',
            text: 'A custom store is built around your catalogue and your operation instead of the other way round. You own the code, the data and the speed, and nothing in the checkout is there because a platform decided it should be. You also own every bug and every upgrade.',
          },
          { type: 'h2', text: 'When the hosted platform is the right answer' },
          {
            type: 'ul',
            items: [
              'You sell straightforward products, one price each, to consumers.',
              'You want to open in weeks, not months, and you have no developer on the team.',
              'Your team will run the store themselves: products, offers, orders, shipping.',
              'You need the payment methods local customers expect, already integrated.',
            ],
          },
          { type: 'h2', text: 'When a custom build wins' },
          {
            type: 'ul',
            items: [
              'Your prices depend on who is buying: wholesale tiers, contracts, or quotations instead of a cart.',
              'Your catalogue is unusual: configurable products, measurements, made-to-order items, or hundreds of variants.',
              'The store has to talk to something else: an ERP, stock in several branches, a production system, a CRM.',
              'Arabic has to be first, not a translation layer over an English admin and an English checkout.',
              'You are building something the platform does not do, and every workaround costs an app and a monthly fee.',
            ],
          },
          { type: 'h2', text: 'The costs that are not on the pricing page' },
          {
            type: 'ul',
            items: [
              'The subscription, which grows with the plan you need rather than the sales you make.',
              'The apps: each feature the platform lacks is another monthly charge, and they add weight to the pages.',
              'The transaction fee, if the platform or the payment provider takes a cut of each order.',
              'The theme work: a premium theme plus the hours to make it look like your brand is real money.',
              'The exit: moving products, customers and order history somewhere else later.',
            ],
          },
          { type: 'h2', text: 'The question that settles it' },
          {
            type: 'p',
            text: 'Look at your catalogue and ask one thing: can a customer put the item in a cart and pay, without talking to anyone? If the answer is yes for almost every product, a hosted platform will serve you well. If the answer is no, or only sometimes, a platform will fight you every day, and the workarounds will cost more than the build.',
          },
          { type: 'h2', text: 'Before you commit, check who owns the data' },
          {
            type: 'p',
            text: 'Whichever way you go, make sure you can export products, customers and orders in a form you can use. A store you cannot leave is a decision you cannot revisit, and businesses change: a new market, a wholesale arm, a second language, a warehouse that needs its own stock.',
          },
          {
            type: 'quote',
            text: 'Choose the platform for the business you will have in two years, not only for the one you have this month.',
          },
          { type: 'h2', text: 'A way to decide in one week' },
          {
            type: 'ol',
            items: [
              'Write down how an order actually happens today, from the first message to the delivered box.',
              'Mark every step a hosted platform does out of the box, and every step it does not.',
              'Price the platform with the apps you would need, monthly, for a year.',
              'Ask a developer what the missing steps would cost to build once.',
              'Compare the two numbers, then ask which one you can still live with in two years.',
            ],
          },
        ],
        faq: [
          {
            q: 'Can we move from Salla or Shopify to a custom store later?',
            a: 'Yes, if you can export products, customers and orders. Check the export tools before you start, and keep the product photography and the descriptions in a form you own, because that is the part that is expensive to rebuild.',
          },
          {
            q: 'Do we need an app for everything?',
            a: 'Every app is a monthly cost and extra weight on every page. Each one should earn its place: if it does not change how many orders you get or how quickly you ship them, it is probably decoration.',
          },
          {
            q: 'Which one launches faster?',
            a: 'A hosted platform, because the checkout, the payments and the shipping are already built and tested. A custom store takes longer and does things the platform cannot, so the question is whether you actually need those things on day one.',
          },
        ],
        cta: {
          title: 'Not sure which one your store needs?',
          text: 'Send the catalogue and how orders work today. We will tell you plainly whether a platform covers it, or whether a custom build is the cheaper answer in the long run.',
          label: 'Talk to us about your store',
          page: 'home',
          anchor: 'contact',
        },
        links: [
          { label: 'What a website actually costs in Egypt and Saudi Arabia', post: 'website-cost-egypt-saudi-arabia' },
          { label: 'E-commerce stores we build', page: 'home' },
        ],
      },
      ar: {
        title: 'متجر إلكتروني مخصص أم سلة أو شوبيفاي؟ كيف تختار في مصر والسعودية',
        description:
          'المنصة الجاهزة والمتجر المخصص يحلّان مشكلتين مختلفتين: ما يبرع فيه كل واحد، والتكاليف التي لا تظهر في صفحة الأسعار، والسؤال الذي يحسم الاختيار.',
        excerpt:
          'الاختيار ليس أي منصة أفضل، بل شكل الكتالوج ومن سيستخدم لوحة التحكم كل يوم.',
        intro:
          'سلة وشوبيفاي والمتجر المخصص ليست ثلاثة أسعار للشيء نفسه، بل ثلاثة منتجات مختلفة، ومعظم النقاش حولها يقارن الاشتراك الشهري ويتجاهل العمل الذي يجب أن يؤديه المتجر.',
        blocks: [
          { type: 'h2', text: 'ما تمنحك إياه المنصة الجاهزة' },
          {
            type: 'p',
            text: 'المنصة الجاهزة تأتي بالجزء الصعب مبنيًا: إتمام طلب يعمل، وبوابات دفع معتمدة في بلدك، وربط مع شركات الشحن، وإعدادات ضريبة، ولوحة تحكم يتعلمها فريقك في يوم. تدفع اشتراكًا شهريًا وتعيش داخل قواعدها.',
          },
          { type: 'h2', text: 'ما يمنحك إياه المتجر المخصص' },
          {
            type: 'p',
            text: 'المتجر المخصص يُبنى حول كتالوجك وعمليتك لا العكس. تملك الكود والبيانات والسرعة، ولا شيء في إتمام الطلب موجود لأن منصة قررت أنه يجب أن يكون. وتملك أيضًا كل خطأ وكل تحديث.',
          },
          { type: 'h2', text: 'متى تكون المنصة الجاهزة هي الجواب' },
          {
            type: 'ul',
            items: [
              'تبيع منتجات مباشرة، لكل منها سعر واحد، لأفراد.',
              'تريد الافتتاح في أسابيع لا أشهر، وليس في فريقك مطوّر.',
              'فريقك سيدير المتجر بنفسه: المنتجات والعروض والطلبات والشحن.',
              'تحتاج وسائل الدفع التي يتوقعها العميل المحلي، مدمجة بالفعل.',
            ],
          },
          { type: 'h2', text: 'متى يتفوق البناء المخصص' },
          {
            type: 'ul',
            items: [
              'الأسعار تعتمد على من يشتري: شرائح جملة أو عقود أو عروض سعر بدلًا من سلة.',
              'الكتالوج غير معتاد: منتجات قابلة للتشكيل، أو مقاسات، أو تصنيع حسب الطلب، أو مئات الخيارات.',
              'المتجر يجب أن يتحدث مع نظام آخر: إدارة موارد أو مخزون في عدة فروع أو نظام إنتاج أو إدارة عملاء.',
              'العربية يجب أن تكون أولًا، لا طبقة ترجمة فوق لوحة تحكم إنجليزية وإتمام طلب إنجليزي.',
              'تبني شيئًا لا تفعله المنصة، وكل حل بديل يكلّف تطبيقًا واشتراكًا شهريًا.',
            ],
          },
          { type: 'h2', text: 'التكاليف التي لا تظهر في صفحة الأسعار' },
          {
            type: 'ul',
            items: [
              'الاشتراك، الذي يرتفع مع الخطة التي تحتاجها لا مع المبيعات التي تحققها.',
              'التطبيقات: كل ميزة تنقص المنصة تصبح اشتراكًا شهريًا آخر، وتضيف وزنًا على الصفحات.',
              'عمولة العملية، إن كانت المنصة أو مزود الدفع يأخذ نسبة من كل طلب.',
              'العمل على القالب: قالب مدفوع زائد ساعات لجعله يشبه هويتك مبلغ حقيقي.',
              'الخروج: نقل المنتجات والعملاء وسجل الطلبات إلى مكان آخر لاحقًا.',
            ],
          },
          { type: 'h2', text: 'السؤال الذي يحسم الأمر' },
          {
            type: 'p',
            text: 'انظر إلى كتالوجك واسأل سؤالًا واحدًا: هل يستطيع العميل أن يضع المنتج في السلة ويدفع دون أن يكلم أحدًا؟ إن كانت الإجابة نعم في معظم المنتجات فالمنصة الجاهزة ستخدمك جيدًا. وإن كانت لا، أو أحيانًا فقط، فالمنصة ستعاندك كل يوم، والحلول البديلة ستكلف أكثر من البناء.',
          },
          { type: 'h2', text: 'قبل أن تلتزم، تحقق من ملكية البيانات' },
          {
            type: 'p',
            text: 'أيًا كان اختيارك، تأكد أنك تستطيع تصدير المنتجات والعملاء والطلبات بصيغة تستخدمها. المتجر الذي لا تستطيع مغادرته قرار لا تستطيع مراجعته، والأعمال تتغير: سوق جديد، أو ذراع جملة، أو لغة ثانية، أو مستودع يحتاج مخزونه الخاص.',
          },
          {
            type: 'quote',
            text: 'اختر المنصة للعمل الذي سيكون لديك بعد سنتين، لا فقط للذي لديك هذا الشهر.',
          },
          { type: 'h2', text: 'طريقة للحسم في أسبوع' },
          {
            type: 'ol',
            items: [
              'اكتب كيف يحدث الطلب اليوم فعلًا، من أول رسالة حتى تسليم الشحنة.',
              'علّم كل خطوة تفعلها المنصة الجاهزة جاهزة، وكل خطوة لا تفعلها.',
              'احسب تكلفة المنصة مع التطبيقات التي ستحتاجها، شهريًا، لسنة.',
              'اسأل مطوّرًا كم تكلفة بناء الخطوات الناقصة مرة واحدة.',
              'قارن الرقمين، ثم اسأل أيهما تستطيع التعايش معه بعد سنتين.',
            ],
          },
        ],
        faq: [
          {
            q: 'هل يمكن الانتقال من سلة أو شوبيفاي إلى متجر مخصص لاحقًا؟',
            a: 'نعم، إن كنت تستطيع تصدير المنتجات والعملاء والطلبات. تحقق من أدوات التصدير قبل البدء، واحفظ صور المنتجات ووصفها بصيغة تملكها، فهذا هو الجزء المكلف في إعادة البناء.',
          },
          {
            q: 'هل نحتاج تطبيقًا لكل شيء؟',
            a: 'كل تطبيق تكلفة شهرية ووزن إضافي على كل صفحة. ولكل واحد أن يبرر مكانه: إن لم يغيّر عدد الطلبات التي تصلك أو سرعة شحنها، فهو غالبًا زينة.',
          },
          {
            q: 'أيّهما يفتتح أسرع؟',
            a: 'المنصة الجاهزة، لأن إتمام الطلب والدفع والشحن مبني ومختبر. المتجر المخصص يستغرق أكثر ويفعل ما لا تفعله المنصة، فالسؤال هو إن كنت تحتاج تلك الأشياء في اليوم الأول فعلًا.',
          },
        ],
        cta: {
          title: 'لست متأكدًا أيّهما يحتاجه متجرك؟',
          text: 'أرسل الكتالوج وكيف تجري الطلبات اليوم، وسنقول لك بصراحة إن كانت منصة تغطي الأمر، أم أن البناء المخصص أرخص على المدى الطويل.',
          label: 'تحدث إلينا عن متجرك',
          page: 'home',
          anchor: 'contact',
        },
        links: [
          { label: 'كم تكلفة تصميم موقع إلكتروني في مصر والسعودية؟', post: 'website-cost-egypt-saudi-arabia' },
          { label: 'المتاجر الإلكترونية التي نبنيها', page: 'home' },
        ],
      },
    },
  },
  {
    slug: 'arabic-english-website',
    date: '2026-12-22',
    updated: '2026-12-22',
    minutes: 6,
    category: 'web',
    cover: 'home',
    copy: {
      en: {
        title: 'An Arabic and English website: what actually breaks',
        description:
          'A second language is a second layout, not a translation pass. What breaks in practice when an English site is turned into a bilingual one, and how to test for it before launch.',
        excerpt:
          'Most bilingual sites fail in the same five places. None of them is the translation.',
        intro:
          'A bilingual site is not an English site with an Arabic switch. Arabic runs right to left, its letters join, its headings are shorter, and its numbers and dates read differently. When a site is translated rather than designed twice, the cracks show in the same places every time.',
        blocks: [
          { type: 'h2', text: '1. The layout is only mirrored on paper' },
          {
            type: 'p',
            text: 'Flipping the page is the easy part. The hard part is everything that assumed the left edge: the arrow in a button, the direction a progress bar fills, the side a dropdown opens to, the order of a breadcrumb, the way a card grows when the text is longer. Test with real Arabic content, not with the English text pasted in.',
          },
          { type: 'h2', text: '2. Mixed direction inside one sentence' },
          {
            type: 'p',
            text: 'Arabic sentences carry Latin brand names, file names, emails and version numbers. Without the right markup, a phone number or a product code jumps to the wrong end of the line, and a sentence that ends with a Latin word puts its full stop on the wrong side. Every piece of Latin text inside Arabic needs its own direction, and the punctuation has to follow the paragraph.',
          },
          { type: 'h2', text: '3. The type is wrong for the language' },
          {
            type: 'p',
            text: 'Latin display type does not set Arabic well: the weights are wrong, the line height is too tight, and letter spacing tears the joins between letters. Arabic needs its own typeface and its own line height, and often a slightly larger size to read as clearly as the English does.',
          },
          { type: 'h2', text: '4. The forms break first' },
          {
            type: 'ul',
            items: [
              'Placeholders that were written for a short English label overflow when the label becomes a sentence.',
              'Phone fields assume a country code and a format that your Arabic visitor does not use.',
              'Validation messages appear in the wrong language, or in both at once.',
              'Date pickers start the week on the wrong day for the market.',
            ],
          },
          { type: 'h2', text: '5. Search engines are told the wrong thing' },
          {
            type: 'p',
            text: 'Two versions of the same page need to point at each other: a canonical on each, and hreflang links for both languages plus a default. Without them, one language competes with the other and the search engine picks for you. The Arabic page also needs Arabic titles and descriptions written for Arabic searches, not translated from the English ones.',
          },
          { type: 'h2', text: 'How to test a bilingual site before launch' },
          {
            type: 'ol',
            items: [
              'Switch the language on every page, not just the home page, and check that you land on the same page.',
              'Read the Arabic version on a phone with the largest font size your browser allows.',
              'Fill the contact form in Arabic with a mixed Arabic and Latin message, and read what arrives by email.',
              'Open the site with a slow connection and watch which language flashes first.',
              'Check that the Arabic page has its own title, description and share image, not the English ones.',
            ],
          },
          {
            type: 'quote',
            text: 'Translation changes the words. A second layout changes the design, and only one of the two looks right on a phone.',
          },
        ],
        faq: [
          {
            q: 'Should the Arabic site be a separate website?',
            a: 'No. Two addresses on the same site, /ar and /en, with hreflang links between them, keep one brand, one code base and one set of updates. Separate websites double the work and drift apart within a year.',
          },
          {
            q: 'Can we launch in English and add Arabic later?',
            a: 'You can, if the design leaves room for it: a layout that expects longer strings, a type scale for Arabic, and content stored so that a second language is a field rather than a rebuild. Adding it later is cheaper than rebuilding, and more expensive than planning.',
          },
          {
            q: 'Who writes the Arabic content?',
            a: 'Someone who writes Arabic for the market you are selling to, working from the brief rather than from the English sentences. Arabic that reads like translated English is the most common giveaway on a bilingual site, and the fastest way to lose trust.',
          },
        ],
        cta: {
          title: 'Need a site that works in both languages?',
          text: 'Tell us which market comes first and what the site has to do there. We will plan the Arabic and the English together, not one after the other.',
          label: 'Start your project',
          page: 'home',
          anchor: 'contact',
        },
        links: [
          { label: 'How to choose a web design company in Egypt or Saudi Arabia', post: 'choose-web-design-company' },
          { label: 'Corporate and business websites', page: 'home' },
        ],
      },
      ar: {
        title: 'موقع بالعربي والإنجليزي: ما الذي ينكسر فعلًا',
        description:
          'اللغة الثانية تصميم ثانٍ لا ترجمة. ما ينكسر في الواقع حين يتحول موقع إنجليزي إلى موقع بلغتين، وكيف تختبره قبل الإطلاق.',
        excerpt:
          'معظم المواقع ثنائية اللغة تفشل في الأماكن الخمسة نفسها، ولا واحد منها هو الترجمة.',
        intro:
          'الموقع ثنائي اللغة ليس موقعًا إنجليزيًا بزر عربي. العربية تسير من اليمين إلى اليسار، وحروفها تتصل، وعناوينها أقصر، وأرقامها وتواريخها تُقرأ على نحو مختلف. وحين يُترجم الموقع بدل أن يُصمم مرتين، تظهر الشقوق في المواضع نفسها كل مرة.',
        blocks: [
          { type: 'h2', text: '١. التصميم يُعكس على الورق فقط' },
          {
            type: 'p',
            text: 'قلب الصفحة هو الجزء السهل. الصعب هو كل ما افترض الحافة اليسرى: سهم الزر، واتجاه امتلاء شريط التقدم، والجهة التي تُفتح منها القائمة، وترتيب مسار التنقل، وطريقة كبر البطاقة حين يطول النص. اختبر بمحتوى عربي حقيقي لا بنص إنجليزي ملصوق.',
          },
          { type: 'h2', text: '٢. الاتجاه المختلط داخل الجملة الواحدة' },
          {
            type: 'p',
            text: 'الجمل العربية تحمل أسماء علامات لاتينية وأسماء ملفات وبريدًا وأرقام إصدارات. وبدون ترميز صحيح يقفز رقم هاتف أو كود منتج إلى الطرف الخطأ من السطر، والجملة التي تنتهي بكلمة لاتينية تضع نقطتها في الجهة الخطأ. كل نص لاتيني داخل العربية يحتاج اتجاهه، وعلامات الترقيم تتبع الفقرة.',
          },
          { type: 'h2', text: '٣. الخط غير مناسب للغة' },
          {
            type: 'p',
            text: 'خطوط العناوين اللاتينية لا تضبط العربية: الأوزان خطأ، وارتفاع السطر ضيق، والتباعد بين الحروف يمزق اتصالها. العربية تحتاج خطها وارتفاع سطرها، وكثيرًا ما تحتاج حجمًا أكبر قليلًا لتُقرأ بوضوح كالإنجليزية.',
          },
          { type: 'h2', text: '٤. النماذج تنكسر أولًا' },
          {
            type: 'ul',
            items: [
              'النصوص الإرشادية المكتوبة لحقل إنجليزي قصير تفيض حين يصبح النص جملة.',
              'حقول الهاتف تفترض رمز دولة وصيغة لا يستخدمها زائرك العربي.',
              'رسائل التحقق تظهر باللغة الخطأ، أو باللغتين معًا.',
              'منتقي التاريخ يبدأ الأسبوع في يوم غير معتاد في السوق المستهدفة.',
            ],
          },
          { type: 'h2', text: '٥. محركات البحث تُخبر بالخطأ' },
          {
            type: 'p',
            text: 'نسختان من الصفحة نفسها يجب أن تشير كل واحدة إلى الأخرى: عنوان أساسي لكل منهما، وروابط hreflang للغتين مع نسخة افتراضية. بدونها تنافس لغة لغة، ويختار محرك البحث عنك. والصفحة العربية تحتاج عنوانًا ووصفًا مكتوبين للبحث العربي، لا مترجمين عن الإنجليزية.',
          },
          { type: 'h2', text: 'كيف تختبر موقعًا بلغتين قبل الإطلاق' },
          {
            type: 'ol',
            items: [
              'بدّل اللغة في كل صفحة لا في الرئيسية وحدها، وتأكد أنك تبقى في الصفحة نفسها.',
              'اقرأ النسخة العربية على جوال بأكبر حجم خط يسمح به المتصفح.',
              'املأ نموذج التواصل بالعربية برسالة مختلطة عربي ولاتيني، واقرأ ما يصل إلى البريد.',
              'افتح الموقع على اتصال بطيء وراقب أي لغة تظهر أولًا.',
              'تأكد أن الصفحة العربية لها عنوانها ووصفها وصورتها للمشاركة، لا نسخة الإنجليزية.',
            ],
          },
          {
            type: 'quote',
            text: 'الترجمة تغيّر الكلمات. أما التصميم الثاني فيغيّر الشكل، وواحد فقط منهما يبدو صحيحًا على الجوال.',
          },
        ],
        faq: [
          {
            q: 'هل يكون الموقع العربي موقعًا منفصلًا؟',
            a: 'لا. عنوانان على الموقع نفسه، ar/ و en/، مع روابط hreflang بينهما، يحفظان علامة واحدة وقاعدة كود واحدة ومجموعة تحديثات واحدة. المواقع المنفصلة تضاعف العمل وتتباعد خلال سنة.',
          },
          {
            q: 'هل يمكن الإطلاق بالإنجليزية وإضافة العربية لاحقًا؟',
            a: 'يمكن، إن ترك التصميم مجالًا لها: توزيع يتوقع نصوصًا أطول، وسلّم خطوط للعربية، ومحتوى مخزّن بحيث تكون اللغة الثانية حقلًا لا إعادة بناء. الإضافة لاحقًا أرخص من إعادة البناء، وأغلى من التخطيط.',
          },
          {
            q: 'من يكتب المحتوى العربي؟',
            a: 'من يكتب العربية للسوق الذي تبيع فيه، انطلاقًا من الفكرة لا من الجمل الإنجليزية. العربية التي تُقرأ كإنجليزية مترجمة هي أكثر ما يفضح المواقع ثنائية اللغة، وأسرع طريق لخسارة الثقة.',
          },
        ],
        cta: {
          title: 'تحتاج موقعًا يعمل باللغتين؟',
          text: 'أخبرنا أي سوق يأتي أولًا وما يجب أن يفعله الموقع فيه، وسنخطط العربي والإنجليزي معًا لا واحدًا بعد الآخر.',
          label: 'ابدأ مشروعك',
          page: 'home',
          anchor: 'contact',
        },
        links: [
          { label: 'كيف تختار شركة تصميم مواقع في مصر أو السعودية؟', post: 'choose-web-design-company' },
          { label: 'مواقع الشركات والأعمال', page: 'home' },
        ],
      },
    },
  },
  {
    slug: 'resin-3d-printing-when',
    date: '2026-12-22',
    updated: '2026-12-22',
    minutes: 6,
    category: 'printing',
    cover: 'printing',
    copy: {
      en: {
        title: 'Resin 3D printing: when it is the right choice, and when it is not',
        description:
          'What resin printing does better than anything else, the four cases where it is the wrong method, and how to prepare a file so the first print is the last one.',
        excerpt:
          'Resin is the wrong tool for a bracket and the right one for a model with fine text. Here is where the line is.',
        intro:
          'Resin printing hardens liquid resin with light, one thin layer at a time. That gives detail and surface quality that printing with plastic filament cannot reach, and it comes with limits that are worth knowing before you design something around them.',
        blocks: [
          { type: 'h2', text: 'Where resin is the right choice' },
          {
            type: 'ul',
            items: [
              'Fine detail: textures, engraving, small lettering, crisp edges.',
              'Smooth surfaces, with layer lines that are hard to see without close inspection.',
              'Models for showing, painting, or making a mould from.',
              'Shapes with curves, lattices or openings inside that no other method reaches cleanly.',
              'Small parts in quantity, printed together on one build plate.',
            ],
          },
          { type: 'h2', text: 'Where resin is the wrong choice' },
          {
            type: 'ul',
            items: [
              'The part carries load, bends, or takes knocks. Standard resins are brittle compared with engineering plastics.',
              'It will live in strong sunlight or heat, because resin degrades under UV and softens with temperature.',
              'It touches food or skin for long periods. Standard resins are not made for that, and food-safe or biocompatible resins are a different material and a different conversation.',
              'It is large. Height decides print time, and big parts often have to be split and joined, which changes the design.',
            ],
          },
          { type: 'h2', text: 'How the print actually happens' },
          {
            type: 'p',
            text: 'The model is sliced into thin layers. The printer cures one layer at a time, lifting the part out of the resin vat between layers. Supports hold the overhanging parts while they print, and they leave marks where they touch. After printing the part is washed in solvent and cured under UV light, which is what gives it its final strength.',
          },
          { type: 'h2', text: 'Preparing the file' },
          {
            type: 'ul',
            items: [
              'STL files carry no units. Export in millimetres, or write the real size in the message.',
              'Close the mesh: a solid without gaps or overlapping faces slices cleanly.',
              'Export at high resolution, or curved surfaces come out with flat facets.',
              'Say which face is seen and which dimensions have to fit, so the supports go somewhere else.',
            ],
          },
          { type: 'h2', text: 'What decides the price' },
          {
            type: 'p',
            text: 'Height, because print time follows it. The amount of resin, which follows volume and supports. How difficult the shape is to support and clean. And the quantity, because several copies on one plate cost less than several plates. That is why a quote needs the file, not a description.',
          },
          {
            type: 'quote',
            text: 'Send the file, not the description. A quote for a shape nobody has seen is a guess with a number on it.',
          },
        ],
        faq: [
          {
            q: 'Can you print a part that has to carry weight?',
            a: 'Usually not in resin. Standard resins are brittle, and a load-bearing part is better made in another material. Send the file anyway and we will say what it should be printed in, even when the answer is not us.',
          },
          {
            q: 'I only have a sketch. Is that enough?',
            a: 'Yes to start. A sketch, a photo or a description tells us what has to be modelled, and we come back with what it takes to turn it into a printable file before anything is printed.',
          },
          {
            q: 'How long does a print take?',
            a: 'It depends on the height of the part and the queue ahead of it, not on how wide it is. We give you a date with the quote, before anything starts.',
          },
        ],
        cta: {
          title: 'Have a file that needs printing?',
          text: 'Send the STL, OBJ, 3MF or STEP file, or a sketch. We check whether it can be printed and come back with a quote before anything is made.',
          label: 'See how the printing works',
          page: 'printing',
        },
        links: [
          { label: 'Resin 3D printing in Cairo', page: 'printing' },
          { label: 'A custom online store, Salla or Shopify', post: 'custom-store-or-salla-shopify' },
        ],
      },
      ar: {
        title: 'الطباعة ثلاثية الأبعاد بالريزن: متى تكون الخيار الصحيح ومتى لا تكون',
        description:
          'ما تتفوق فيه الطباعة بالريزن على غيرها، والحالات الأربع التي تكون فيها الطريقة الخطأ، وكيف تجهز الملف ليخرج أول طبع كما تريد.',
        excerpt:
          'الريزن أداة خطأ لقطعة تحمل وزنًا، وأداة صحيحة لمجسم فيه كتابة دقيقة. وهذا موضع الحد.',
        intro:
          'تصلّب الطباعة بالريزن الراتنج السائل بالضوء، طبقة رقيقة بعد أخرى. وهذا يمنح تفاصيل وجودة سطح لا تصل إليها الطباعة بخيوط البلاستيك، ومعه حدود تستحق أن تعرفها قبل أن تصمم شيئًا على أساسها.',
        blocks: [
          { type: 'h2', text: 'حيث يكون الريزن الخيار الصحيح' },
          {
            type: 'ul',
            items: [
              'التفاصيل الدقيقة: الملمس والنقش والكتابة الصغيرة والحواف الحادة.',
              'الأسطح الناعمة، بخطوط طبقات يصعب رؤيتها دون فحص قريب.',
              'المجسمات للعرض أو للطلاء أو لأخذ قالب منها.',
              'الأشكال ذات المنحنيات أو الشبكات أو الفتحات الداخلية التي لا تصل إليها طريقة أخرى بنظافة.',
              'القطع الصغيرة بكميات، تُطبع معًا على منصة واحدة.',
            ],
          },
          { type: 'h2', text: 'حيث يكون الريزن الخيار الخطأ' },
          {
            type: 'ul',
            items: [
              'القطعة تحمل وزنًا أو تنثني أو تتعرض للصدمات. راتنجات الريزن القياسية هشة مقارنة بالبلاستيك الهندسي.',
              'ستبقى في شمس قوية أو حرارة، فالريزن يتأثر بالأشعة فوق البنفسجية ويلين بالحرارة.',
              'تلامس الطعام أو الجلد لفترات طويلة. الراتنجات القياسية غير مخصصة لذلك، والراتنجات الآمنة غذائيًا أو الحيوية مادة أخرى ونقاش آخر.',
              'القطعة كبيرة. الارتفاع يحدد زمن الطباعة، والقطع الكبيرة غالبًا تُقسم وتُلصق، وهذا يغير التصميم.',
            ],
          },
          { type: 'h2', text: 'كيف تجري الطباعة فعلًا' },
          {
            type: 'p',
            text: 'يُقطّع المجسم إلى طبقات رقيقة، وتصلّب الطابعة طبقة كل مرة، وترفع القطعة من حوض الراتنج بين الطبقات. والدعامات تحمل الأجزاء البارزة أثناء الطباعة وتترك أثرًا حيث تلامس. بعد الطباعة تُغسل القطعة بمذيب ثم تُعالج تحت ضوء فوق بنفسجي، وهذا ما يمنحها قوتها النهائية.',
          },
          { type: 'h2', text: 'تجهيز الملف' },
          {
            type: 'ul',
            items: [
              'ملفات STL لا تحمل وحدات. صدّر بالمليمتر، أو اكتب المقاس الحقيقي في الرسالة.',
              'أغلق الشبكة: جسم صلب بلا فتحات أو أوجه متداخلة يُقطّع بنظافة.',
              'صدّر بدقة عالية، وإلا خرجت الأسطح المنحنية بأوجه مسطحة.',
              'قل أي وجه سيُراه وأي مقاسات يجب أن تضبط، لتذهب الدعامات إلى مكان آخر.',
            ],
          },
          { type: 'h2', text: 'ما يحدد السعر' },
          {
            type: 'p',
            text: 'الارتفاع، لأن زمن الطباعة يتبعه. وكمية الراتنج، وتتبع الحجم والدعامات. وصعوبة دعم الشكل وتنظيفه. والكمية، لأن عدة نسخ على منصة واحدة تكلف أقل من عدة منصات. ولهذا يحتاج عرض السعر ملفًا لا وصفًا.',
          },
          {
            type: 'quote',
            text: 'أرسل الملف لا الوصف. عرض السعر لشكل لم يره أحد تخمين عليه رقم.',
          },
        ],
        faq: [
          {
            q: 'هل تطبعون قطعة تحمل وزنًا؟',
            a: 'غالبًا لا بالريزن. الراتنجات القياسية هشة، والقطعة الحاملة للوزن أفضل بمادة أخرى. أرسل الملف على أي حال وسنقول بماذا تُطبع، حتى إن لم تكن الإجابة عندنا.',
          },
          {
            q: 'لدي رسم فقط. هل يكفي؟',
            a: 'نعم للبدء. الرسم أو الصورة أو الوصف يخبرنا بما يجب نمذجته، ونعود إليك بما يلزم لتحويله إلى ملف قابل للطباعة قبل أن يُطبع أي شيء.',
          },
          {
            q: 'كم تستغرق الطباعة؟',
            a: 'يعتمد على ارتفاع القطعة وعلى ما قبلها في الدور، لا على عرضها. نعطيك تاريخًا مع عرض السعر قبل أن يبدأ أي شيء.',
          },
        ],
        cta: {
          title: 'لديك ملف يحتاج طباعة؟',
          text: 'أرسل ملف STL أو OBJ أو 3MF أو STEP، أو رسمًا. نفحص قابلية الطباعة ونعود بعرض سعر قبل أن يُنفّذ شيء.',
          label: 'تعرّف على طريقة الطباعة',
          page: 'printing',
        },
        links: [
          { label: 'الطباعة ثلاثية الأبعاد بالريزن في القاهرة', page: 'printing' },
          { label: 'متجر إلكتروني مخصص أم سلة أو شوبيفاي؟', post: 'custom-store-or-salla-shopify' },
        ],
      },
    },
  },
  {
    slug: 'website-in-24-hours-what-fits',
    date: '2026-12-22',
    updated: '2026-12-22',
    minutes: 5,
    category: 'web',
    cover: 'offer',
    copy: {
      en: {
        title: 'What actually fits in a 24-hour website, and what does not',
        description:
          'A day is enough for a focused site of a few pages, and not enough for a store. What the 24 hours cover, what has to be ready before the clock starts, and how to use the day after.',
        excerpt:
          'The 24 hours are not a discount on a bigger project. They are a fixed scope that works because nothing in it is invented while the clock runs.',
        intro:
          'A website in a day sounds like marketing until you see what the day is actually spent on. It is a real scope, and it is narrow on purpose: a few pages, one language, a contact form and a WhatsApp button.',
        blocks: [
          { type: 'h2', text: 'What the day covers' },
          {
            type: 'ul',
            items: [
              'A focused site of a few pages: home, about, services, contact, and one more if it earns its place.',
              'A layout built for your brand, tested on a phone, a tablet and a desktop.',
              'Your texts and photos placed and checked, not invented.',
              'A working contact form and a WhatsApp button that arrives with the message.',
              'The site online, on your domain if you have one, or on a temporary link until you do.',
            ],
          },
          { type: 'h2', text: 'What it does not cover' },
          {
            type: 'ul',
            items: [
              'An online store: products, payments and shipping need setting up and testing, and that is its own project.',
              'A booking system, a portal or a dashboard.',
              'Two languages: a second layout is a second design, not a translation pass.',
              'Copywriting and photography, if you do not have them. The day needs the material to be ready.',
            ],
          },
          { type: 'h2', text: 'What has to be ready before the clock starts' },
          {
            type: 'ol',
            items: [
              'Your logo, in a vector file if it exists, or the largest image you have.',
              'The texts: who you are, what you offer, how to reach you. Short is fine, missing is not.',
              'The photos, at full size, not screenshots from a phone gallery.',
              'Your domain, if you have one, and where it is registered so it can be connected.',
              'One person who can answer questions during the day, because the decisions happen fast.',
            ],
          },
          { type: 'h2', text: 'Why the clock starts late, not early' },
          {
            type: 'p',
            text: 'The 24 hours start when the brief is confirmed and the content is in hand. Counting from the first message would mean the clock runs while everyone waits for a logo, and that is how a one-day website turns into a three-week one.',
          },
          { type: 'h2', text: 'The day after' },
          {
            type: 'p',
            text: 'A site that went live in a day still needs the basics that make it findable: a title and description written for what you actually sell, a sitemap, and a page or two of real content about your services rather than one paragraph. Those can follow in the week after, and they are what turns a launched site into one that gets found.',
          },
          {
            type: 'quote',
            text: 'One day buys you a site that exists. The week after buys you one that gets found.',
          },
        ],
        faq: [
          {
            q: 'Can the site grow after the 24 hours?',
            a: 'Yes. More pages, a second language or a store can be added later as a separate project. What you get in the day is a complete small site, not a half-built big one.',
          },
          {
            q: 'What if the content is not ready?',
            a: 'Send the request anyway. We tell you what is missing, and the clock starts once it arrives. Sending the brief early is how the day gets short.',
          },
          {
            q: 'Do we need a domain first?',
            a: 'No. The site can go online on a temporary link and move to your domain when you have it. If you already own one, have the login details ready so it can be connected during the day.',
          },
        ],
        cta: {
          title: 'Have the content ready?',
          text: 'Send the logo, the texts and the photos with the brief, and the 24 hours start when we confirm it with you.',
          label: 'Ask for your website',
          page: 'offer',
        },
        links: [
          { label: 'What a website actually costs in Egypt and Saudi Arabia', post: 'website-cost-egypt-saudi-arabia' },
          { label: 'The 24-hour website', page: 'offer' },
        ],
      },
      ar: {
        title: 'ما يدخل فعلًا في موقع الـ24 ساعة وما لا يدخل',
        description:
          'يوم واحد يكفي لموقع تعريفي من بضع صفحات، ولا يكفي لمتجر. ما تغطيه الـ24 ساعة، وما يجب أن يكون جاهزًا قبل بدء الساعة، وكيف تستفيد من اليوم التالي.',
        excerpt:
          'الـ24 ساعة ليست خصمًا على مشروع أكبر، بل نطاق ثابت ينجح لأن لا شيء فيه يُخترع والساعة تدور.',
        intro:
          'موقع في يوم واحد يبدو كلامًا تسويقيًا حتى ترى فيمَ يُصرف اليوم فعلًا. إنه نطاق حقيقي، وضيافته مقصودة: بضع صفحات، ولغة واحدة، ونموذج تواصل، وزر واتساب.',
        blocks: [
          { type: 'h2', text: 'ما يغطيه اليوم' },
          {
            type: 'ul',
            items: [
              'موقع تعريفي من بضع صفحات: الرئيسية ومن نحن والخدمات والتواصل، وصفحة أخرى إن استحقت مكانها.',
              'توزيع مبني لهويتك، مختبر على الجوال والجهاز اللوحي والكمبيوتر.',
              'نصوصك وصورك تُوضع وتُراجع، لا تُخترع.',
              'نموذج تواصل يعمل، وزر واتساب يصل ومعه الرسالة.',
              'الموقع على الإنترنت، على نطاقك إن كان لديك، أو على رابط مؤقت إلى أن يتوفر.',
            ],
          },
          { type: 'h2', text: 'ما لا يغطيه' },
          {
            type: 'ul',
            items: [
              'متجر إلكتروني: المنتجات والدفع والشحن تحتاج إعدادًا واختبارًا، وهي مشروع مستقل.',
              'نظام حجز أو بوابة عملاء أو لوحة تحكم.',
              'لغتان: التصميم الثاني تصميم ثانٍ، لا ترجمة.',
              'كتابة النصوص والتصوير، إن لم تكن جاهزة. اليوم يحتاج المادة جاهزة.',
            ],
          },
          { type: 'h2', text: 'ما يجب أن يكون جاهزًا قبل بدء الساعة' },
          {
            type: 'ol',
            items: [
              'الشعار، بصيغة متجهية إن وُجدت، أو بأكبر صورة لديك.',
              'النصوص: من أنت، وماذا تقدم، وكيف يصلك العميل. القصير مقبول، والناقص لا.',
              'الصور بالحجم الكامل، لا لقطات شاشة من معرض الهاتف.',
              'نطاقك إن كان لديك، ومكان تسجيله لتوصيله.',
              'شخص واحد يستطيع الإجابة أثناء اليوم، فالقرارات تحدث بسرعة.',
            ],
          },
          { type: 'h2', text: 'لماذا تبدأ الساعة متأخرة لا مبكرة' },
          {
            type: 'p',
            text: 'تبدأ الـ24 ساعة عند تأكيد التفاصيل واستلام المحتوى. أما احتسابها من أول رسالة فيعني أن الساعة تدور والجميع ينتظر الشعار، وهكذا يتحول موقع اليوم الواحد إلى ثلاثة أسابيع.',
          },
          { type: 'h2', text: 'اليوم التالي' },
          {
            type: 'p',
            text: 'الموقع الذي انطلق في يوم يحتاج بعد ذلك الأساسيات التي تجعله يُوجد: عنوان ووصف مكتوبان لما تبيعه فعلًا، وخريطة موقع، وصفحة أو صفحتان بمحتوى حقيقي عن خدماتك لا فقرة واحدة. هذا يمكن أن يأتي في الأسبوع التالي، وهو ما يحوّل موقعًا منشورًا إلى موقع يجده الناس.',
          },
          {
            type: 'quote',
            text: 'اليوم الواحد يشتري لك موقعًا موجودًا، والأسبوع الذي بعده يشتري لك موقعًا يجده الناس.',
          },
        ],
        faq: [
          {
            q: 'هل ينمو الموقع بعد الـ24 ساعة؟',
            a: 'نعم. صفحات أكثر أو لغة ثانية أو متجر تُضاف لاحقًا كمشروع مستقل. ما تحصل عليه في اليوم موقع صغير كامل، لا موقع كبير نصف مبني.',
          },
          {
            q: 'وإن لم يكن المحتوى جاهزًا؟',
            a: 'أرسل الطلب على أي حال. نقول لك ما ينقص، وتبدأ الساعة عند وصوله. وإرسال التفاصيل مبكرًا هو ما يجعل اليوم قصيرًا.',
          },
          {
            q: 'هل نحتاج نطاقًا أولًا؟',
            a: 'لا. يمكن أن ينطلق الموقع على رابط مؤقت وينتقل إلى نطاقك حين يتوفر. وإن كنت تملك نطاقًا فجهّز بيانات الدخول لتوصيله أثناء اليوم.',
          },
        ],
        cta: {
          title: 'المحتوى جاهز عندك؟',
          text: 'أرسل الشعار والنصوص والصور مع التفاصيل، وتبدأ الـ24 ساعة عند تأكيدها معك.',
          label: 'اطلب موقعك',
          page: 'offer',
        },
        links: [
          { label: 'كم تكلفة تصميم موقع إلكتروني في مصر والسعودية؟', post: 'website-cost-egypt-saudi-arabia' },
          { label: 'الموقع في 24 ساعة', page: 'offer' },
        ],
      },
    },
  },
];

export const postBySlug = (slug: string) => posts.find((post) => post.slug === slug);

/** Newest first. */
export const sortedPosts = [...posts].sort((a, b) => (a.date < b.date ? 1 : -1));
