// What the bot says. Each answer: one direct sentence, at most one block, one button, up to two follow-ups.
import { LINKS, CONTACT } from "./knowledge.js";

export const LANGS = ["en", "ur", "ar"];

/* ---------- Interface text ---------- */

export const UI = {
  en: {
    hello: "Want to earn on TikTok LIVE?", ask: "I'm BOSS AI. I'll help you join BOSS LIVE AGENCY. It's free.", placeholder: "Ask a question", send: "Send",
    brand: "I'm a brand", newChat: "New chat", widget: "Site widget", chat: "Full chat",
    source: "Source", apply: "Apply on TikTok", form: "Open contact form", copy: "Copy summary", copied: "Copied", copyFail: "Select and copy the text above",
    privacy: "AI assistant. Questions it has no written answer for may go to an AI provider.", thinking: "Thinking",
    withBoss: "With BOSS", solo: "Solo", yes: "Yes", no: "No", next: "Next", stop: "Cancel", stopped: "No problem, stopped. What else can I help with?",
    country: "Country", countryHint: "e.g. Dubai or Germany", countryMiss: "I don't recognise that place. Try the country name.",
    ai: "AI answer. Please confirm important details with the team.",
  },
  ur: {
    hello: "TikTok LIVE se kamana hai?", ask: "Main BOSS AI hun. BOSS LIVE AGENCY join karne mein madad karunga. Ye free hai.", placeholder: "Apna sawal likhein", send: "Bhejein",
    brand: "Mera brand hai", newChat: "Nayi chat", widget: "Site widget", chat: "Full chat",
    source: "Source", apply: "TikTok par apply karein", form: "Contact form kholein", copy: "Summary copy karein", copied: "Copy ho gaya", copyFail: "Upar wala text select kar ke copy karein",
    privacy: "AI assistant. Jin sawalon ka likha hua jawab nahi, wo AI provider ko ja sakte hain.", thinking: "Soch raha hun",
    withBoss: "BOSS ke sath", solo: "Akele", yes: "Haan", no: "Nahi", next: "Aage", stop: "Cancel", stopped: "Theek hai, rok diya. Aur kya madad karun?",
    country: "Mulk", countryHint: "maslan Dubai ya Germany", countryMiss: "Ye jagah samajh nahi aayi. Mulk ka naam likhein.",
    ai: "AI ka jawab hai. Zaroori baatein team se confirm kar lein.",
  },
  ar: {
    hello: "هل تريد الربح من بث تيك توك؟", ask: "أنا BOSS AI. أساعدك على الانضمام إلى BOSS LIVE AGENCY مجانًا.", placeholder: "اكتب سؤالك", send: "إرسال",
    brand: "لدي علامة تجارية", newChat: "محادثة جديدة", widget: "عرض الموقع", chat: "المحادثة الكاملة",
    source: "المصدر", apply: "قدّم عبر تيك توك", form: "افتح نموذج التواصل", copy: "نسخ الملخص", copied: "تم النسخ", copyFail: "حدد النص أعلاه وانسخه",
    privacy: "مساعد ذكاء اصطناعي. قد تُرسل الأسئلة التي لا إجابة مكتوبة لها إلى مزود ذكاء اصطناعي.", thinking: "أفكّر",
    withBoss: "مع BOSS", solo: "بمفردك", yes: "نعم", no: "لا", next: "التالي", stop: "إلغاء", stopped: "حسنًا، توقفنا. كيف أساعدك أيضًا؟",
    country: "البلد", countryHint: "مثل دبي أو ألمانيا", countryMiss: "لم أتعرف على هذا المكان. جرّب اسم البلد.",
    ai: "إجابة من الذكاء الاصطناعي. يُرجى تأكيد التفاصيل المهمة مع الفريق.",
  },
};

/* ---------- Buttons ---------- */

const btn = (en, ur, ar, target) => ({ label: { en, ur, ar }, ...target });
const APPLY = btn("Check if I'm ready", "Meri eligibility check karein", "تحقق من جاهزيتي", { action: "check" });
const FIND = btn("Find my apply link", "Mera apply link", "رابط التقديم لبلدي", { action: "find" });
const BRIEF = btn("Start a brand enquiry", "Brand enquiry shuru karein", "ابدأ طلب علامة تجارية", { action: "brief" });
const PLAN = btn("Plan my LIVE", "Meri LIVE plan karein", "خطط لبثّي", { action: "plan" });
const FORM = btn("Open contact form", "Contact form kholein", "افتح نموذج التواصل", { href: LINKS.contact });
const WHATSAPP = btn("WhatsApp channel", "WhatsApp channel", "قناة واتساب", { href: LINKS.whatsapp });
const page = (href, en, ur, ar) => btn(en, ur, ar, { href });

/* ---------- Answers ----------
   q: how the topic reads as a follow-up button. rows: [label, value]. steps: numbered list. */

export const ANSWERS = {
  greeting: {
    lead: { en: "Hi! Are you thinking of joining us as a LIVE creator?", ur: "Salam! Kya aap LIVE creator ke tor par join karna chahte hain?", ar: "أهلًا بك! هل تفكر في الانضمام إلينا كصانع بث مباشر؟" },
    cta: APPLY, next: ["compare", "earnings"],
  },
  thanks: { lead: { en: "You're welcome.", ur: "Khushi hui madad kar ke.", ar: "على الرحب والسعة." } },
  bye: { lead: { en: "Take care. I'm here whenever you need me.", ur: "Allah hafiz. Jab zaroorat ho, main yahin hun.", ar: "مع السلامة. أنا هنا متى احتجتني." } },
  no: { lead: { en: "No problem. What would you like to know?", ur: "Koi baat nahi. Aap kya jaan'na chahte hain?", ar: "لا مشكلة. ماذا تود أن تعرف؟" }, next: ["join", "contact"] },

  identity: {
    lead: {
      en: "I'm BOSS AI, the agency's virtual assistant. I'm not a person, and I'm not Boss Naveed.",
      ur: "Main BOSS AI hun, agency ka virtual assistant. Main insaan nahi hun, aur Boss Naveed bhi nahi.",
      ar: "أنا BOSS AI، المساعد الافتراضي للوكالة. لست شخصًا حقيقيًا ولست بوس نويد.",
    },
    next: ["overview", "leader"],
  },
  overview: {
    q: { en: "What does the agency do?", ur: "Agency kya karti hai?", ar: "ماذا تقدم الوكالة؟" },
    lead: { en: "We're a TikTok LIVE creator agency. We help you grow and earn from going LIVE.", ur: "Hum TikTok LIVE creator agency hain. LIVE se grow karne aur kamane mein madad karte hain.", ar: "نحن وكالة لصنّاع البث المباشر على تيك توك، نساعدك على النمو والربح من بثّك." },
    rows: {
      en: [["Coaching", "1-on-1, beginners welcome"], ["Competitions", "Tournaments and creator leagues"], ["Support", "24/7, with help on TikTok's rules"], ["For brands", "Ads, ad accounts and fulfillment"]],
      ur: [["Coaching", "1-on-1, naye log bhi"], ["Muqable", "Tournaments aur creator leagues"], ["Support", "24/7, TikTok rules mein madad"], ["Brands ke liye", "Ads, ad accounts aur fulfillment"]],
      ar: [["التدريب", "فردي، ويرحب بالمبتدئين"], ["المنافسات", "بطولات ودوريات لصنّاع المحتوى"], ["الدعم", "على مدار الساعة مع إرشادات تيك توك"], ["للعلامات التجارية", "إعلانات وحسابات إعلانية وتنفيذ طلبات"]],
    },
    cta: APPLY, next: ["join", "earnings"], source: "live",
  },
  leader: {
    q: { en: "Who runs it?", ur: "Isay kaun chalata hai?", ar: "من يدير الوكالة؟" },
    lead: { en: "Boss Naveed leads BOSS LIVE AGENCY.", ur: "BOSS LIVE AGENCY ko Boss Naveed lead karte hain.", ar: "يقود بوس نويد وكالة BOSS LIVE AGENCY." },
    person: {
      name: "Boss Naveed",
      note: { en: "Working across the UK, Europe, USA, UAE and Pakistan", ur: "UK, Europe, USA, UAE aur Pakistan mein kaam", ar: "يعمل في بريطانيا وأوروبا وأمريكا والإمارات وباكستان" },
    },
    cta: page(LINKS.about, "About Boss Naveed", "Boss Naveed ke bare mein", "عن بوس نويد"), next: ["trust", "contact"], source: "about",
  },
  trust: {
    q: { en: "Is it legit?", ur: "Kya ye asli hai?", ar: "هل الوكالة موثوقة؟" },
    lead: {
      en: "Yes, it names its registered companies publicly, so you can check them yourself.",
      ur: "Ji, agency apni registered companies ke naam khule aam deti hai, aap khud check kar sakte hain.",
      ar: "نعم، تعلن الوكالة أسماء شركاتها المسجلة، ويمكنك التحقق منها بنفسك.",
    },
    rows: {
      en: [["UK company", CONTACT.ukCompany], ["US company", CONTACT.usCompany], ["Joining fee", "None for creators"], ["Your account", "Stays yours"]],
      ur: [["UK company", CONTACT.ukCompany], ["US company", CONTACT.usCompany], ["Joining fee", "Creators ke liye koi nahi"], ["Aap ka account", "Aap ka hi rehta hai"]],
      ar: [["الشركة البريطانية", CONTACT.ukCompany], ["الشركة الأمريكية", CONTACT.usCompany], ["رسوم الانضمام", "لا رسوم على صنّاع المحتوى"], ["حسابك", "يبقى ملكًا لك"]],
    },
    cta: page("https://find-and-update.company-information.service.gov.uk/company/14695678", "Check Companies House", "Companies House par dekhein", "تحقق من السجل البريطاني"),
    next: ["commission", "leaving"], source: "terms",
  },

  creator: {
    q: { en: "I'm a creator", ur: "Main creator hun", ar: "أنا صانع محتوى" },
    lead: {
      en: "Good to have you. Joining is free, and you get coaching and support for your LIVEs.",
      ur: "Khush aamdeed! Join karna free hai, aur aap ko LIVE ke liye coaching aur support milti hai.",
      ar: "أهلًا بك. الانضمام مجاني، وتحصل على تدريب ودعم لبثّك المباشر.",
    },
    cta: APPLY, next: ["compare", "coaching"], source: "live",
  },
  join: {
    q: { en: "How do I join?", ur: "Join kaise karun?", ar: "كيف أنضم؟" },
    lead: { en: "You apply through the TikTok link for your country. It's free.", ur: "Apne mulk ke TikTok link se apply karein. Ye free hai.", ar: "تقدّم عبر رابط تيك توك الخاص ببلدك، وهو مجاني." },
    steps: {
      en: ["Tell me your country", "Open the apply link in TikTok", "The team takes it from there"],
      ur: ["Mujhe apna mulk batayein", "Apply link TikTok mein kholein", "Aage team aap ko guide karegi"],
      ar: ["أخبرني ببلدك", "افتح رابط التقديم في تيك توك", "يتولى الفريق الخطوات التالية"],
    },
    cta: FIND, next: ["requirements", "compare"], source: "regions",
  },
  requirements: {
    q: { en: "What are the requirements?", ur: "Sharait kya hain?", ar: "ما هي الشروط؟" },
    lead: { en: "You need to be 18 or older with an active TikTok account.", ur: "Aap ki umar 18+ ho aur TikTok account active ho.", ar: "يجب أن يكون عمرك 18 عامًا أو أكثر ولديك حساب تيك توك نشط." },
    rows: {
      en: [["Age", "18+ to receive gifts"], ["Accounts", "One per creator"], ["Experience", "Not needed"], ["Followers", "20k on one page, no minimum in the FAQ"]],
      ur: [["Umar", "Gifts lene ke liye 18+"], ["Accounts", "Har creator ka ek"], ["Tajurba", "Zaroori nahi"], ["Followers", "Ek page par 20k, FAQ mein koi had nahi"]],
      ar: [["العمر", "18+ لاستلام الهدايا"], ["الحسابات", "حساب واحد لكل صانع محتوى"], ["الخبرة", "غير مطلوبة"], ["المتابعون", "20 ألفًا في صفحة، ولا حد أدنى في الأسئلة الشائعة"]],
    },
    note: { en: "Ask the team which follower rule applies in your region.", ur: "Followers ki shart apne region ke liye team se confirm karein.", ar: "اسأل الفريق عن شرط المتابعين في منطقتك." },
    cta: APPLY, next: ["join", "signed"], source: "faqs",
  },
  accounts: {
    lead: { en: "No, each creator can register only one TikTok account.", ur: "Nahi, har creator sirf ek TikTok account register kar sakta hai.", ar: "لا، يمكن لكل صانع محتوى تسجيل حساب تيك توك واحد فقط." },
    cta: APPLY, next: ["requirements"], source: "faqs",
  },
  signed: {
    q: { en: "I'm with another agency", ur: "Main dusri agency mein hun", ar: "أنا مع وكالة أخرى" },
    lead: {
      en: "Mention it when you apply. The application form asks if another LIVE network already manages you.",
      ur: "Apply karte waqt zaroor batayein. Form mein poocha jata hai ke koi aur LIVE network aap ko manage karta hai ya nahi.",
      ar: "اذكر ذلك عند التقديم، فالنموذج يسأل إن كانت شبكة بث أخرى تديرك حاليًا.",
    },
    note: { en: "The site doesn't explain how switching works, so ask the team first.", ur: "Site par switch karne ka tareeqa nahi likha, is liye pehle team se poochein.", ar: "لا يوضح الموقع آلية الانتقال، لذا اسأل الفريق أولًا." },
    cta: FORM, next: ["requirements"], source: "contact",
  },
  cost: {
    q: { en: "Is it free?", ur: "Kya ye free hai?", ar: "هل الانضمام مجاني؟" },
    lead: { en: "Joining is free for creators.", ur: "Creators ke liye join karna bilkul free hai.", ar: "الانضمام مجاني لصنّاع المحتوى." },
    rows: {
      en: [["Joining", "Free"], ["Brand deals", "Agency keeps 10–50%"], ["LIVE gifts", "No rate published, so ask"]],
      ur: [["Joining", "Free"], ["Brand deals", "Agency 10–50% rakhti hai"], ["LIVE gifts", "Rate site par nahi, team se poochein"]],
      ar: [["الانضمام", "مجاني"], ["صفقات العلامات", "تحتفظ الوكالة بنسبة 10–50%"], ["هدايا البث", "النسبة غير منشورة، اسأل الفريق"]],
    },
    cta: APPLY, next: ["commission", "earnings"], source: "faqs",
  },
  earnings: {
    q: { en: "How do I earn?", ur: "Kamai kaise hoti hai?", ar: "كيف أربح؟" },
    lead: { en: "Viewers send you gifts while you're LIVE, and those turn into money.", ur: "Viewers LIVE mein gifts bhejte hain, aur wo paise ban jate hain.", ar: "يرسل لك المشاهدون هدايا أثناء البث، وتتحول إلى أموال." },
    steps: {
      en: ["A viewer sends a gift", "TikTok turns it into Diamonds in your account", "You withdraw Diamonds as money"],
      ur: ["Viewer gift bhejta hai", "TikTok usay aap ke account mein Diamonds bana deta hai", "Aap Diamonds ko paison mein withdraw karte hain"],
      ar: ["يرسل المشاهد هدية", "يحوّلها تيك توك إلى ماسات في حسابك", "تسحب الماسات كأموال"],
    },
    note: { en: "TikTok sets the rate, and nobody can promise an amount. Brand deals can add more.", ur: "Rate TikTok tay karta hai, raqam ki guarantee koi nahi de sakta. Brand deals se aur kamai ho sakti hai.", ar: "تيك توك يحدد السعر، ولا أحد يضمن مبلغًا. وقد تضيف صفقات العلامات دخلًا آخر." },
    cta: APPLY, next: ["commission", "payout"], source: "gifts",
  },
  commission: {
    q: { en: "What's the commission?", ur: "Commission kitna hai?", ar: "كم تبلغ العمولة؟" },
    lead: { en: "The agency keeps 10% to 50% of brand deals it arranges for you.", ur: "Agency jo brand deals dilati hai, un ka 10% se 50% rakhti hai.", ar: "تحتفظ الوكالة بنسبة 10% إلى 50% من صفقات العلامات التي ترتبها لك." },
    note: { en: "It doesn't publish a rate for LIVE gifts. Get that in writing before you sign.", ur: "LIVE gifts ka rate site par nahi hai. Sign karne se pehle likhit mein lein.", ar: "نسبة هدايا البث غير منشورة. احصل عليها كتابيًا قبل التوقيع." },
    cta: page(LINKS.terms, "Read the terms", "Terms parhein", "اقرأ الشروط"), next: ["payout", "leaving"], source: "terms",
  },
  payout: {
    q: { en: "When do I get paid?", ur: "Payment kab milti hai?", ar: "متى أستلم أرباحي؟" },
    lead: { en: "Brand deal money is paid within 30 days of the agency receiving it.", ur: "Brand deal ki payment agency ko milne ke 30 din ke andar aap ko milti hai.", ar: "تُدفع أرباح صفقات العلامات خلال 30 يومًا من استلام الوكالة للمبلغ." },
    rows: {
      en: [["Statements", "Monthly"], ["Disputes", "Raise within 14 days"], ["Tax", "You handle your own"]],
      ur: [["Statement", "Har mahine"], ["Aitraz", "14 din ke andar"], ["Tax", "Aap ki apni zimmedari"]],
      ar: [["كشف الحساب", "شهريًا"], ["الاعتراضات", "خلال 14 يومًا"], ["الضرائب", "مسؤوليتك الشخصية"]],
    },
    next: ["commission", "leaving"], source: "terms",
  },
  leaving: {
    q: { en: "Can I leave anytime?", ur: "Kya main chor sakta hun?", ar: "هل يمكنني المغادرة؟" },
    lead: { en: "Yes, with 30 days' written notice. Your TikTok account stays yours.", ur: "Ji haan, 30 din ke likhit notice par. TikTok account aap ka hi rehta hai.", ar: "نعم، بإشعار كتابي قبل 30 يومًا، ويبقى حسابك على تيك توك ملكًا لك." },
    note: { en: "That's the agency's term. TikTok has its own release step, so ask the team how long it takes.", ur: "Ye agency ki shart hai. TikTok ka apna release process bhi hai, team se poochein kitna waqt lagta hai.", ar: "هذا شرط الوكالة. لدى تيك توك إجراء خاص للانفصال، فاسأل الفريق عن مدته." },
    next: ["commission", "signed"], source: "terms",
  },
  compare: {
    q: { en: "What do I get?", ur: "Mujhe kya milega?", ar: "ماذا سأحصل عليه؟" },
    lead: { en: "You can earn from gifts either way. The agency adds the support around it.", ur: "Gifts se kamai dono tarah hoti hai. Agency us ke sath support deti hai.", ar: "يمكنك الربح من الهدايا في الحالتين، لكن الوكالة تضيف الدعم." },
    table: true, cta: APPLY, next: ["events", "stories"], source: "live",
  },
  coaching: {
    q: { en: "How will you help me grow?", ur: "Grow karne mein kaise madad milegi?", ar: "كيف تساعدونني على النمو؟" },
    lead: { en: "You get a 1-on-1 coach who gives you a clear plan and honest feedback.", ur: "Aap ko 1-on-1 coach milta hai jo saaf plan aur feedback deta hai.", ar: "تحصل على مدرب خاص يمنحك خطة واضحة وملاحظات صريحة." },
    rows: {
      en: [["Content", "Ideas for your LIVEs"], ["Audience", "Keeping viewers engaged"], ["Experience", "None needed"]],
      ur: [["Content", "LIVE ke ideas"], ["Audience", "Viewers ko jore rakhna"], ["Tajurba", "Zaroori nahi"]],
      ar: [["المحتوى", "أفكار لبثّك"], ["الجمهور", "الحفاظ على تفاعل المشاهدين"], ["الخبرة", "غير مطلوبة"]],
    },
    cta: PLAN, next: ["events", "earnings"], source: "faqs",
  },
  events: {
    q: { en: "What competitions are there?", ur: "Kaun se muqable hote hain?", ar: "ما المنافسات المتاحة؟" },
    lead: { en: "Our creators face each other in LIVE matches, round by round, up to a final.", ur: "Hamare creators LIVE matches mein muqabla karte hain, round by round, final tak.", ar: "يتنافس صنّاع المحتوى لدينا في مباريات بث مباشر، جولة بعد جولة حتى النهائي." },
    rows: {
      en: [["Live Star Tournament", "64 creators, knockout rounds"], ["Elite Creator League", "April 2026, won by jutti.910"], ["Boss Cricket League", "For local cricketers worldwide"]],
      ur: [["Live Star Tournament", "64 creators, knockout rounds"], ["Elite Creator League", "April 2026, winner jutti.910"], ["Boss Cricket League", "Duniya bhar ke local cricketers"]],
      ar: [["Live Star Tournament", "64 صانع محتوى بنظام خروج المغلوب"], ["Elite Creator League", "أبريل 2026، الفائز jutti.910"], ["Boss Cricket League", "للاعبي الكريكيت المحليين حول العالم"]],
    },
    note: { en: "I don't have a date for the next one, so ask the team.", ur: "Agle tournament ki date mere paas nahi, team se poochein.", ar: "ليس لدي موعد البطولة القادمة، فاسأل الفريق." },
    cta: page(LINKS.events, "See the tournament", "Tournament dekhein", "شاهد البطولة"), next: ["join", "coaching"], source: "events",
  },
  schedule: {
    q: { en: "How often must I stream?", ur: "Kitni baar LIVE aana hoga?", ar: "كم مرة يجب أن أبث؟" },
    lead: { en: "The site doesn't set fixed hours. It asks for consistency.", ur: "Site par koi fixed ghante nahi likhe. Bas mustaqil rehna zaroori hai.", ar: "لا يحدد الموقع ساعات ثابتة، لكنه يطلب الاستمرارية." },
    note: { en: "Ask the team if your region has a minimum before you sign.", ur: "Sign karne se pehle team se poochein ke aap ke region mein koi minimum hai ya nahi.", ar: "اسأل الفريق قبل التوقيع إن كان هناك حد أدنى في منطقتك." },
    cta: APPLY, next: ["coaching", "requirements"], source: "faqs",
  },
  safety: {
    lead: { en: "The team guides you on TikTok's rules so you avoid violations.", ur: "Team aap ko TikTok ke rules samjhati hai taake violation na ho.", ar: "يرشدك الفريق إلى قواعد تيك توك لتتجنب المخالفات." },
    note: { en: "Bans are TikTok's decision. If you have one now, contact the team directly.", ur: "Ban ka faisla TikTok ka hota hai. Agar abhi ban hai to team se rabta karein.", ar: "قرار الحظر يعود إلى تيك توك. إن كان حسابك محظورًا الآن فتواصل مع الفريق مباشرة." },
    cta: FORM, next: ["support"], source: "faqs",
  },
  regions: {
    q: { en: "Which countries?", ur: "Kaun se mulk?", ar: "ما الدول المتاحة؟" },
    lead: { en: "The agency lists 26 regions, and 18 have a direct TikTok apply link.", ur: "Agency ke 26 regions hain, jin mein se 18 ka direct TikTok link hai.", ar: "تغطي الوكالة 26 منطقة، منها 18 لها رابط تقديم مباشر على تيك توك." },
    cta: FIND, next: ["join", "requirements"], source: "regions",
  },

  brand: {
    q: { en: "I'm a brand", ur: "Mera brand hai", ar: "لدي علامة تجارية" },
    lead: { en: "Great. Here's what the agency can take on for you.", ur: "Bohat khoob. Agency aap ke liye ye kar sakti hai.", ar: "رائع. إليك ما يمكن للوكالة أن تقدمه لك." },
    rows: {
      en: [["Ad accounts", "No fee, no spend limit"], ["Ads and marketing", "TikTok ads, web, SEO, social"], ["Fulfillment", "Storage, packing, shipping"]],
      ur: [["Ad accounts", "Koi fee nahi, spend limit nahi"], ["Ads aur marketing", "TikTok ads, web, SEO, social"], ["Fulfillment", "Storage, packing, shipping"]],
      ar: [["الحسابات الإعلانية", "بلا رسوم وبلا حد للإنفاق"], ["الإعلانات والتسويق", "إعلانات تيك توك، مواقع، SEO، تواصل"], ["تنفيذ الطلبات", "تخزين وتغليف وشحن"]],
    },
    cta: BRIEF, next: ["adaccount", "fulfillment"], source: "home",
  },
  adaccount: {
    q: { en: "How do ad accounts work?", ur: "Ad account kaise kaam karta hai?", ar: "كيف تعمل الحسابات الإعلانية؟" },
    lead: { en: "You get a TikTok agency ad account with no account fee. You only fund your ads.", ur: "Aap ko TikTok agency ad account bina fee ke milta hai. Sirf ads ka kharcha aap ka.", ar: "تحصل على حساب إعلاني للوكالة على تيك توك دون رسوم، وتدفع تكلفة إعلاناتك فقط." },
    rows: {
      en: [["Markets", "55+, including US, UK, EU, CA"], ["Spend limit", "None"], ["Top-up", "Wise, Payoneer, bank transfer"]],
      ur: [["Markets", "55+, US, UK, EU, CA samet"], ["Spend limit", "Koi nahi"], ["Top-up", "Wise, Payoneer, bank transfer"]],
      ar: [["الأسواق", "أكثر من 55، منها أمريكا وبريطانيا وأوروبا وكندا"], ["حد الإنفاق", "لا يوجد"], ["الشحن", "Wise أو Payoneer أو تحويل بنكي"]],
    },
    note: { en: "If TikTok closes the account over a policy violation, the funds in it are frozen.", ur: "Agar TikTok policy violation par account band kare to us mein paise freeze ho jate hain.", ar: "إذا أغلق تيك توك الحساب بسبب مخالفة، تُجمّد الأموال الموجودة فيه." },
    cta: BRIEF, next: ["adpay", "adfrozen"], source: "adAccount",
  },
  adpay: {
    q: { en: "How do I top up?", ur: "Top-up kaise karun?", ar: "كيف أشحن الحساب؟" },
    lead: { en: "Top up by Wise, Payoneer or bank transfer.", ur: "Wise, Payoneer ya bank transfer se top-up karein.", ar: "اشحن عبر Wise أو Payoneer أو التحويل البنكي." },
    note: { en: "Instant top-up is paid in PKR at the agency's rate. Ask for the rate first.", ur: "Instant top-up PKR mein agency ke rate par hota hai. Pehle rate pooch lein.", ar: "الشحن الفوري يُدفع بالروبية الباكستانية وبسعر الوكالة. اسأل عن السعر أولًا." },
    cta: BRIEF, next: ["adfrozen", "adaccount"], source: "adAccount",
  },
  adfrozen: {
    q: { en: "What if it's suspended?", ur: "Agar suspend ho jaye?", ar: "ماذا لو عُلّق الحساب؟" },
    lead: { en: "If TikTok closes an ad account for breaking its policies, the funds in it are frozen.", ur: "Agar TikTok policy todne par ad account band kare to us ke paise freeze ho jate hain.", ar: "إذا أغلق تيك توك حسابًا إعلانيًا لمخالفة سياساته، تُجمّد الأموال الموجودة فيه." },
    note: { en: "Have your ads checked before launch, and top up in smaller amounts.", ur: "Launch se pehle ads check karwa lein, aur thora thora top-up karein.", ar: "راجع إعلاناتك قبل إطلاقها، واشحن بمبالغ صغيرة." },
    cta: FORM, next: ["adpay", "contact"], source: "adAccount",
  },
  marketing: {
    q: { en: "Do you run ads too?", ur: "Kya aap ads bhi chalate hain?", ar: "هل تديرون الإعلانات؟" },
    lead: { en: "Yes, the agency runs TikTok ads and wider digital marketing.", ur: "Ji, agency TikTok ads aur digital marketing dono karti hai.", ar: "نعم، تدير الوكالة إعلانات تيك توك والتسويق الرقمي." },
    rows: {
      en: [["Ads", "TikTok campaigns, paid media"], ["Creative", "Strategy, social media"], ["Web", "Websites, SEO, CRM"]],
      ur: [["Ads", "TikTok campaigns, paid media"], ["Creative", "Strategy, social media"], ["Web", "Websites, SEO, CRM"]],
      ar: [["الإعلانات", "حملات تيك توك وإعلانات مدفوعة"], ["المحتوى", "استراتيجية وتواصل اجتماعي"], ["الويب", "مواقع وSEO وCRM"]],
    },
    cta: BRIEF, next: ["adaccount", "fulfillment"], source: "ads",
  },
  fulfillment: {
    q: { en: "What about fulfillment?", ur: "Fulfillment kya hai?", ar: "ماذا عن تنفيذ الطلبات؟" },
    lead: { en: "Send your stock in, and the team stores, packs and ships your orders.", ur: "Apna maal bhejein, team store, pack aur ship karti hai.", ar: "أرسل بضاعتك، ويتولى الفريق التخزين والتغليف والشحن." },
    note: { en: "Prices aren't published. They'll ask for your monthly shipments.", ur: "Prices site par nahi hain. Team aap se mahana shipments poochegi.", ar: "الأسعار غير منشورة، وسيسألك الفريق عن عدد الشحنات الشهرية." },
    cta: BRIEF, next: ["adaccount", "marketing"], source: "fulfillment",
  },
  growth: {
    lead: { en: "The site sells follower and view packages of 10,000, 50,000 and 100,000.", ur: "Site par 10,000, 50,000 aur 100,000 ke followers aur views packages hain.", ar: "يبيع الموقع باقات متابعين ومشاهدات: 10,000 و50,000 و100,000." },
    note: { en: "Bought followers rarely watch LIVEs or send gifts, and TikTok may remove them.", ur: "Kharide hue followers aksar LIVE nahi dekhte, aur TikTok unhein hata sakta hai.", ar: "المتابعون المشترون نادرًا ما يشاهدون البث، وقد يحذفهم تيك توك." },
    cta: page(LINKS.followers, "See packages", "Packages dekhein", "عرض الباقات"), next: ["coaching"], source: "followers",
  },

  support: {
    q: { en: "How fast is support?", ur: "Support kitni jaldi milti hai?", ar: "ما سرعة الدعم؟" },
    lead: { en: "Support is open 24/7, and WhatsApp replies usually take under 2 hours.", ur: "Support 24/7 hai, aur WhatsApp par jawab aam taur par 2 ghante se pehle aata hai.", ar: "الدعم متاح على مدار الساعة، والرد عبر واتساب عادةً خلال أقل من ساعتين." },
    cta: WHATSAPP, next: ["contact"], source: "faqs",
  },
  contact: {
    q: { en: "How do I contact you?", ur: "Rabta kaise karun?", ar: "كيف أتواصل معكم؟" },
    lead: { en: "The contact form is the best place to start.", ur: "Contact form sab se asaan tareeqa hai.", ar: "نموذج التواصل هو أفضل بداية." },
    rows: {
      en: [["Email", CONTACT.email], ["Phone", CONTACT.phone], ["US office", CONTACT.us], ["UK office", CONTACT.uk]],
      ur: [["Email", CONTACT.email], ["Phone", CONTACT.phone], ["US office", CONTACT.us], ["UK office", CONTACT.uk]],
      ar: [["البريد", CONTACT.email], ["الهاتف", CONTACT.phone], ["مكتب أمريكا", CONTACT.us], ["مكتب بريطانيا", CONTACT.uk]],
    },
    cta: FORM, next: ["support"], source: "contact",
  },
  careers: {
    lead: { en: "Yes, there are open roles, and they're fully remote.", ur: "Ji, jobs khuli hain, aur sab remote hain.", ar: "نعم، توجد وظائف شاغرة، وجميعها عن بُعد." },
    rows: {
      en: [["Content", "Video editor, writer, creator"], ["LIVE", "Host and presenter, star host manager"], ["Technical", "TikTok technical manager"]],
      ur: [["Content", "Video editor, writer, creator"], ["LIVE", "Host aur presenter, star host manager"], ["Technical", "TikTok technical manager"]],
      ar: [["المحتوى", "محرر فيديو، كاتب، صانع محتوى"], ["البث", "مقدم بث، مدير مضيفين"], ["التقنية", "مدير تقني لتيك توك"]],
    },
    cta: page(LINKS.careers, "See open roles", "Jobs dekhein", "عرض الوظائف"), next: ["contact"], source: "careers",
  },
  stories: {
    q: { en: "What do creators say?", ur: "Creators kya kehte hain?", ar: "ماذا يقول صنّاع المحتوى؟" },
    lead: { en: "Creators mostly mention quick support and a clear plan.", ur: "Creators zyada tar jaldi support aur saaf plan ki baat karte hain.", ar: "يذكر صنّاع المحتوى غالبًا سرعة الدعم ووضوح الخطة." },
    quote: { text: "Their guidance is clear and easy to follow, and the support team is always there when needed.", by: "Shakeel Mehar804" },
    cta: page(LINKS.stories, "Read success stories", "Success stories parhein", "اقرأ قصص النجاح"), next: ["compare", "trust"], source: "stories",
  },
  unknown: {
    lead: { en: "I don't have a reliable answer for that. The team can help you directly.", ur: "Is ka pakka jawab mere paas nahi. Team aap ki madad kar sakti hai.", ar: "ليست لدي إجابة موثوقة عن ذلك. يمكن للفريق مساعدتك مباشرة." },
    cta: FORM, next: ["join", "compare"],
  },
};

/* ---------- Answers that depend on what the person said ---------- */

const same = (text) => ({ en: text, ur: text, ar: text });

export function placeAnswer({ display, region }) {
  if (region && region.url) {
    return {
      lead: { en: `${display} has a direct apply link.`, ur: `${display} ka direct apply link mojood hai.`, ar: `يتوفر رابط تقديم مباشر: ${display}.` },
      rows: { en: [["Region", region.name], ["Cost", "Free"]], ur: [["Region", region.name], ["Fee", "Free"]], ar: [["المنطقة", region.name], ["التكلفة", "مجاني"]] },
      cta: { label: { en: UI.en.apply, ur: UI.ur.apply, ar: UI.ar.apply }, href: region.url },
      next: ["requirements", "compare"], source: "regions",
    };
  }
  if (region) {
    return {
      lead: { en: `${display} is covered, but has no direct link yet. Apply through the contact form.`, ur: `${display} shamil hai, lekin direct link abhi nahi. Contact form se apply karein.`, ar: `${display}: المنطقة مشمولة لكن لا يوجد رابط مباشر بعد. قدّم عبر نموذج التواصل.` },
      cta: FORM, next: ["requirements", "compare"], source: "regions",
    };
  }
  const pk = display === "Pakistan";
  return {
    lead: {
      en: pk ? "The agency works in Pakistan, but it isn't on the published regions list. Ask through the contact form." : `${display} isn't on the published regions list. Ask the team through the contact form.`,
      ur: pk ? "Agency Pakistan mein kaam karti hai, lekin regions list mein Pakistan nahi hai. Contact form se poochein." : `${display} regions list mein nahi hai. Contact form se team se poochein.`,
      ar: pk ? "تعمل الوكالة في باكستان، لكنها ليست ضمن قائمة المناطق المنشورة. اسأل عبر نموذج التواصل." : `${display}: غير موجودة في قائمة المناطق المنشورة. اسأل الفريق عبر نموذج التواصل.`,
    },
    cta: FORM, next: ["requirements", "regions"], source: "regions",
  };
}

export function ageAnswer(age) {
  if (age >= 18) {
    return { lead: { en: `At ${age}, you meet the age requirement.`, ur: `${age} saal par aap umar ki shart poori karte hain.`, ar: `عمرك ${age}، وهو يستوفي شرط العمر.` }, cta: APPLY, next: ["requirements", "join"], source: "terms" };
  }
  if (age >= 16) {
    return {
      lead: { en: `Not yet in most countries. The minimum is 18.`, ur: "Zyada tar mulkon mein abhi nahi. Kam az kam umar 18 hai.", ar: "ليس بعد في معظم الدول، فالحد الأدنى هو 18 عامًا." },
      note: { en: "The agency's US terms accept 16+ with a parent's signed consent, but TikTok only lets you receive gifts from 18.", ur: "US terms mein 16+ walidain ke signed consent se ho sakta hai, lekin TikTok gifts 18 saal se hi deta hai.", ar: "تقبل شروط الوكالة في أمريكا عمر 16+ بموافقة موقّعة من ولي الأمر، لكن تيك توك لا يتيح استلام الهدايا قبل 18 عامًا." },
      next: ["requirements"], source: "terms",
    };
  }
  return { lead: { en: "Sorry, you're too young to join. The minimum age is 18.", ur: "Maazrat, abhi aap join nahi kar sakte. Kam az kam umar 18 hai.", ar: "عذرًا، لا يمكنك الانضمام الآن. الحد الأدنى للعمر هو 18 عامًا." }, source: "terms" };
}

export function followerAnswer(count) {
  const n = count.toLocaleString("en-US");
  const enough = count >= 20000;
  return {
    lead: enough
      ? { en: `${n} followers clears the 20,000 the site mentions.`, ur: `${n} followers site ki 20,000 wali shart poori karte hain.`, ar: `عدد متابعيك ${n}، وهو يتجاوز 20,000 المذكورة في الموقع.` }
      : { en: `You may still get in with ${n}. The site gives two different rules.`, ur: `${n} par bhi mauqa ho sakta hai. Site par do alag baatein likhi hain.`, ar: `قد تُقبل مع ${n} متابع، فالموقع يذكر قاعدتين مختلفتين.` },
    note: enough ? undefined : { en: "One page asks for 20,000, while the FAQ sets no minimum. Ask the team.", ur: "Ek page 20,000 kehta hai, FAQ mein koi had nahi. Team se poochein.", ar: "صفحة تطلب 20,000 متابع، بينما لا تحدد الأسئلة الشائعة حدًا أدنى. اسأل الفريق." },
    cta: enough ? APPLY : FORM, next: ["requirements", "join"], source: "live",
  };
}

/* ---------- Guided forms (kept in the browser, never sent anywhere) ---------- */

const opt = (id, en, ur, ar) => ({ id, label: { en, ur, ar } });
const YESNO = [opt("yes", "Yes", "Haan", "نعم"), opt("no", "No", "Nahi", "لا")];

export const FORMS = {
  find: [{ id: "place", type: "place", q: { en: "Which country are you in?", ur: "Aap kis mulk mein hain?", ar: "في أي بلد أنت؟" } }],
  check: [
    { id: "age", q: { en: "How old are you?", ur: "Aap ki umar kitni hai?", ar: "كم عمرك؟" }, options: [opt("18", "18 or older", "18 ya zyada", "18 أو أكثر"), opt("16", "16 or 17", "16 ya 17", "16 أو 17"), opt("0", "Under 16", "16 se kam", "أقل من 16")] },
    { id: "followers", q: { en: "How many followers do you have?", ur: "Aap ke kitne followers hain?", ar: "كم عدد متابعيك؟" }, options: [opt("high", "20,000 or more", "20,000 ya zyada", "20,000 أو أكثر"), opt("low", "Under 20,000", "20,000 se kam", "أقل من 20,000")] },
    { id: "signed", q: { en: "Does another LIVE agency manage you?", ur: "Kya koi aur LIVE agency aap ko manage karti hai?", ar: "هل تديرك وكالة بث أخرى؟" }, options: YESNO },
    { id: "place", type: "place", q: { en: "Which country are you in?", ur: "Aap kis mulk mein hain?", ar: "في أي بلد أنت؟" } },
  ],
  plan: [
    { id: "kind", q: { en: "What do you do on LIVE?", ur: "Aap LIVE par kya karte hain?", ar: "ماذا تقدم في بثّك؟" }, options: [opt("talk", "Chat and hang out", "Gup shup", "دردشة"), opt("talent", "Music or talent", "Music ya talent", "موسيقى أو موهبة"), opt("game", "Gaming", "Gaming", "ألعاب"), opt("teach", "Teach something", "Kuch sikhana", "تعليم")] },
    { id: "level", q: { en: "How often do you go LIVE now?", ur: "Abhi kitni baar LIVE aate hain?", ar: "كم مرة تبث الآن؟" }, options: [opt("new", "Never yet", "Abhi tak nahi", "لم أبدأ بعد"), opt("some", "Sometimes", "Kabhi kabhi", "أحيانًا"), opt("often", "Most days", "Taqreeban roz", "معظم الأيام")] },
  ],
  brief: [
    { id: "service", q: { en: "What do you need?", ur: "Aap ko kya chahiye?", ar: "ماذا تحتاج؟" }, options: [opt("ad", "Ad account", "Ad account", "حساب إعلاني"), opt("ads", "Ads or marketing", "Ads ya marketing", "إعلانات أو تسويق"), opt("ship", "Fulfillment", "Fulfillment", "تنفيذ الطلبات")] },
    { id: "market", type: "text", q: { en: "Which market are you selling to?", ur: "Aap kis market mein bechte hain?", ar: "ما السوق الذي تستهدفه؟" } },
    { id: "budget", q: { en: "What's your monthly budget?", ur: "Aap ka mahana budget kitna hai?", ar: "ما ميزانيتك الشهرية؟" }, options: [opt("s", "Under $1,000", "$1,000 se kam", "أقل من 1,000$"), opt("m", "$1,000 to $10,000", "$1,000 se $10,000", "من 1,000$ إلى 10,000$"), opt("l", "Over $10,000", "$10,000 se zyada", "أكثر من 10,000$"), opt("u", "Not sure", "Pata nahi", "لست متأكدًا")] },
  ],
};

export function checkResult({ age, followers, signed, place }) {
  if (age === "0") return ageAnswer(15);
  const region = place.region;
  const us = region && region.code === "US+";
  if (age === "16" && !us) return ageAnswer(17);

  const rows = { en: [], ur: [], ar: [] };
  const add = (en, ur, ar) => { rows.en.push(en); rows.ur.push(ur); rows.ar.push(ar); };
  if (age === "16") add(["Age", "Parental consent needed, and no gifts until 18"], ["Umar", "Walidain ki ijazat chahiye, gifts 18 se pehle nahi"], ["العمر", "تلزم موافقة ولي الأمر، ولا هدايا قبل 18 عامًا"]);
  else add(["Age", "Fine"], ["Umar", "Theek hai"], ["العمر", "مناسب"]);
  if (followers === "high") add(["Followers", "Fine"], ["Followers", "Theek hain"], ["المتابعون", "مناسب"]);
  else add(["Followers", "Confirm with the team"], ["Followers", "Team se confirm karein"], ["المتابعون", "أكّد مع الفريق"]);
  if (signed === "yes") add(["Other agency", "Tell the team first"], ["Dusri agency", "Pehle team ko batayein"], ["وكالة أخرى", "أخبر الفريق أولًا"]);
  else add(["Other agency", "None"], ["Dusri agency", "Koi nahi"], ["وكالة أخرى", "لا يوجد"]);
  add(["Country", place.display], ["Mulk", place.display], ["البلد", place.display]);

  const clear = age === "18" && followers === "high" && signed === "no";
  const direct = clear && region && region.url;
  return {
    lead: clear
      ? { en: "You look ready to apply.", ur: "Aap apply karne ke liye tayyar lagte hain.", ar: "يبدو أنك جاهز للتقديم." }
      : { en: "You can apply, but sort this out with the team first.", ur: "Aap apply kar sakte hain, bas pehle team se ye baat kar lein.", ar: "يمكنك التقديم، لكن راجع هذه النقاط مع الفريق أولًا." },
    rows,
    note: { en: "The agency makes the final decision.", ur: "Aakhri faisla agency ka hota hai.", ar: "القرار النهائي للوكالة." },
    cta: direct ? { label: { en: UI.en.apply, ur: UI.ur.apply, ar: UI.ar.apply }, href: region.url } : FORM,
    next: ["earnings", "commission"], source: "regions",
  };
}

export function planResult({ kind, level }) {
  const open = {
    talk: ["Open with one easy question everyone can answer", "Aik aasan sawal se shuru karein", "ابدأ بسؤال سهل يجيب عنه الجميع"],
    talent: ["Perform in the first minute, then take requests", "Pehle minute mein perform karein, phir farmaish lein", "قدّم فقرتك في الدقيقة الأولى ثم خذ الطلبات"],
    game: ["Say your goal for the session as you start", "Shuru mein aaj ka goal batayein", "أعلن هدف الجلسة عند البداية"],
    teach: ["Promise one thing people will learn today", "Batayein aaj log kya seekhenge", "حدد شيئًا واحدًا سيتعلمه الجمهور اليوم"],
  }[kind];
  const pace = {
    new: ["Start with 3 LIVEs a week at the same time, 30 minutes each", "Hafte mein 3 LIVE, aik hi waqt par, 30 minute", "ابدأ بثلاث مرات أسبوعيًا في الوقت نفسه، 30 دقيقة لكل بث"],
    some: ["Pick 4 fixed days and keep the same start time", "4 din fix karein aur waqt aik hi rakhein", "اختر 4 أيام ثابتة ووقت بداية واحدًا"],
    often: ["Keep your days, and test a longer LIVE once a week", "Din wahi rakhein, hafte mein aik lamba LIVE try karein", "حافظ على أيامك وجرّب بثًا أطول مرة أسبوعيًا"],
  }[level];
  const rest = [
    ["Greet people by name and thank every gift", "Logon ka naam lein aur har gift par shukriya kahein", "رحّب بالمتابعين بأسمائهم واشكر كل هدية"],
    ["End by saying when you're LIVE next", "Aakhir mein agle LIVE ka waqt batayein", "اختم بموعد بثّك القادم"],
  ];
  const all = [pace, open, ...rest];
  return {
    lead: { en: "Here's a simple plan for your next week.", ur: "Agle hafte ka seedha sa plan ye hai.", ar: "إليك خطة بسيطة لأسبوعك القادم." },
    steps: { en: all.map((s) => s[0]), ur: all.map((s) => s[1]), ar: all.map((s) => s[2]) },
    note: { en: "General tips from me. An agency coach would tailor this to you.", ur: "Ye meri aam tips hain. Agency coach isay aap ke hisab se banayega.", ar: "هذه نصائح عامة مني، ويخصصها لك مدرب الوكالة." },
    cta: APPLY, next: ["events", "join"],
  };
}

export function briefResult({ service, market, budget }) {
  const label = (step, id) => FORMS.brief.find((s) => s.id === step).options.find((o) => o.id === id).label;
  const s = label("service", service);
  const b = label("budget", budget);
  return {
    lead: { en: "Here's your enquiry. Copy it, then paste it into the contact form.", ur: "Ye aap ki enquiry hai. Copy karein aur contact form mein paste karein.", ar: "هذا طلبك. انسخه ثم الصقه في نموذج التواصل." },
    rows: { en: [["Need", s.en], ["Market", market], ["Budget", b.en]], ur: [["Zaroorat", s.ur], ["Market", market], ["Budget", b.ur]], ar: [["الخدمة", s.ar], ["السوق", market], ["الميزانية", b.ar]] },
    copy: same(`Brand enquiry for BOSS LIVE AGENCY\nNeed: ${s.en}\nMarket: ${market}\nMonthly budget: ${b.en}`),
    cta: FORM, source: "contact",
    next: service === "ad" ? ["adpay", "adfrozen"] : ["support"],
  };
}

/** Turns the engine's reading into an answer, and updates the conversation memory. */
export function respond(reading, ctx) {
  let { topic } = reading;
  if (reading.place) ctx.place = reading.place;

  if (topic === "yes" || topic === "more") {
    const last = ANSWERS[ctx.topic];
    if (topic === "yes" && last?.cta?.action) return { form: last.cta.action };
    topic = last?.next?.[0] || "overview";
  }
  if (topic === "check") return { form: "check" };
  if (topic === "brief" || topic === "plan") return { form: topic };

  if (["creator", "join", "requirements", "earnings", "compare", "coaching", "schedule", "events", "plan", "age", "followercount"].includes(topic)) ctx.role = "creator";
  if (["brand", "adaccount", "adpay", "adfrozen", "marketing", "fulfillment"].includes(topic)) ctx.role = "brand";
  ctx.topic = topic;

  if (topic === "place") return { answer: placeAnswer(reading.place) };
  if (topic === "age") return { answer: ageAnswer(reading.age) };
  if (topic === "followercount") return { answer: followerAnswer(reading.followers) };
  if (topic === "join" && ctx.place) return { answer: placeAnswer(ctx.place) };
  if (topic === "unknown") return { unknown: true, answer: ANSWERS.unknown };
  return { answer: ANSWERS[topic] };
}
