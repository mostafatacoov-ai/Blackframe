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
  /** Where the reader goes next. */
  cta: { title: string; text: string; label: string; page: 'offer' | 'printing' };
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
              'Projects. Not a gallery of pretty pictures: a list you can filter by sector (buildings, roads, mechanical, electrical), by city, and by contract size, each entry with a scope, a duration and the client type. Where the client allows it, the name; where they do not, "a government school in Qassim, 14 months".',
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
              'المشاريع. ليست معرض صور جميلة، بل قائمة تُفلتر بالقطاع (مبانٍ، طرق، ميكانيكا، كهرباء) وبالمدينة وبحجم العقد، ولكل مشروع نطاق ومدة ونوع عميل. باسم العميل إن سمح، وإن لم يسمح فبوصف مثل "مدرسة حكومية في القصيم، 14 شهرًا".',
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
];

export const postBySlug = (slug: string) => posts.find((post) => post.slug === slug);

/** Newest first. */
export const sortedPosts = [...posts].sort((a, b) => (a.date < b.date ? 1 : -1));
