// Works out what a message is about. No page code in here, so it can be tested on its own.
import { REGIONS, UNLISTED } from "./knowledge.js";

/* ---------- Text ---------- */

export function norm(text) {
  return String(text || "")
    .toLowerCase()
    .normalize("NFKD")
    .replace(/[\p{M}\u0640'’‘`]/gu, "")
    .replace(/ı/g, "i")
    .replace(/ة/g, "ه")
    .replace(/ى/g, "ي")
    .replace(/[٠-٩]/g, (d) => "٠١٢٣٤٥٦٧٨٩".indexOf(d))
    .replace(/(\d)[,٬](?=\d{3})/g, "$1")
    .replace(/[^\p{L}\p{N}]+/gu, " ")
    .replace(/\btik tok\b/g, "tiktok")
    .replace(/تيك توك/g, "تيكتوك")
    .trim();
}

// One insert, delete, substitution or neighbouring swap apart.
export function isTypo(a, b) {
  if (Math.abs(a.length - b.length) > 1) return false;
  let i = 0;
  while (i < a.length && a[i] === b[i]) i++;
  const restA = a.slice(i);
  const restB = b.slice(i);
  return (
    restA.slice(1) === restB.slice(1) ||
    restA.slice(1) === restB ||
    restA === restB.slice(1) ||
    (restA[0] === restB[1] && restA[1] === restB[0] && restA.slice(2) === restB.slice(2))
  );
}

const isArabic = (word) => /[\u0600-\u06ff]/.test(word);

// "والعمولة", "بالعمولة" and "عمولة" should all match.
function forms(word) {
  if (!isArabic(word)) return [word];
  const out = [word];
  for (const prefix of ["وال", "بال", "فال", "كال", "لل", "ال", "و", "ب", "ل", "ف"]) {
    if (word.startsWith(prefix) && word.length - prefix.length >= 3) out.push(word.slice(prefix.length));
  }
  return out;
}

/* ---------- Topics ----------
   "phrase" scores 2 for one word and 3 for several. A trailing ! marks a decisive phrase (5),
   a trailing ? marks a weak hint (1) that is not enough on its own. */

const TOPICS = {
  greeting: "hi|hello|hey|salam|salaam|assalam|assalamualaikum|assalam o alaikum|aoa|good morning|good evening|good afternoon|kya haal hai|kaise ho|how are you|مرحبا|اهلا|السلام عليكم|هلا|صباح الخير|مساء الخير|كيف حالك",
  thanks: "thanks|thank you|thx|shukriya|shukria|jazakallah|meherbani|شكرا|شكرا لك|مشكور",
  bye: "bye|goodbye|see you|khuda hafiz|allah hafiz|مع السلامه|وداعا",
  identity: "are you a bot!|are you human!|are you real!|are you ai!|who are you!|what can you do!|are you naveed!|are you boss naveed!|is this naveed!|tum kaun ho!|aap kaun ho!|aap kaun hain!|kya aap naveed!|من انت!|هل انت روبوت!|هل انت نويد!",
  overview: "what do you do!|what does boss live!|what does the agency do!|what is boss live!|about the agency!|your services!|what services!|services?|overview|kya karte ho!|kya karte hain!|agency kya hai!|agency kya karti!|ماذا تفعلون!|ما هي خدماتكم!|خدماتكم!|من انتم!|ما هي الوكاله!|what is a tiktok live agency!|what is a live agency!|how does the agency work!|how does it work!",
  leader: "who runs!|who owns!|who leads!|in charge!|who is the boss!|who is the owner!|owner!|founder!|ceo!|naveed!|leader|malik!|kaun chalata!|malik kaun!|المالك!|المدير|المؤسس!|صاحب الوكاله!|نويد!|من يدير!",
  trust: "legit!|legitimate!|scam!|fraud!|fake|trust|trustworthy!|is it safe!|whats the catch!|the catch!|registered company!|is it real!|is this real!|asli hai!|farzi!|dhoka!|bharosa!|نصب!|احتيال!|موثوق!|موثوقه!|هل هي حقيقيه!|ثقه|steal!|steal my account!|hack!|password!|can i trust!",
  join: "join|apply|sign up|signup|register|get started|become a creator!|invitation code!|agency code!|apply link!|join karna|join karun|join karu|apply karna|kaise join!|shamil|انضم|الانضمام|انضمام|التقديم|اقدم|تسجيل|التسجيل|اشترك|رابط التقديم!|become a tiktok live host!|link bhej!|send link!|send me the link!|link chahiye!|الرابط!",
  requirements: "requirement!|requirements!|eligible!|eligibility!|qualify!|criteria!|minimum followers!|how many followers!|need followers!|followers?|experience|beginner|no experience!|how old!|age limit!|minimum age!|age?|sharait!|shart|kitne followers!|followers chahiye!|tajurba|umar|umar kitni!|الشروط!|شروط!|متطلبات!|المؤهلات!|كم متابع!|متابعين?|عدد المتابعين!|العمر|السن|خبره|new to tiktok|just started!|naya hun!|nayi hun!|مبتدئ!|مبتدئه!|خبره!",
  check: "check my eligibility!|am i eligible!|am i ready!|can i qualify!|do i qualify!|readiness check!|kya main eligible!|kya main join kar sakta!|kya main join kar sakti!|هل انا مؤهل!|هل يمكنني الانضمام!",
  accounts: "multiple accounts!|two accounts!|2 accounts!|second account!|more than one account!|one account!|do account!|dusra account!|حسابين!|اكثر من حساب!|حساب ثاني!|two phones!|two devices!|2 phones!",
  signed: "another agency!|other agency!|already signed!|different agency!|switch agency!|change agency!|current agency!|dusri agency!|pehle se agency!|agency change!|وكاله اخري!|وكاله ثانيه!",
  cost: "is it free!|free to join!|joining fee!|free|fee|fees|cost|how much does it cost!|price|pricing|charges|charge|muft!|fees kitni!|kitne paise lagte!|paise lagte!|مجاني!|مجانا!|رسوم|التكلفه|تكلفه|السعر|كم سعر|pay anything!|have to pay!|need to pay!|do i pay!|هل ادفع!|دفع رسوم!|hidden charge!|hidden fees!",
  earnings: "how much can i earn!|how much will i earn!|earn|diamond|withdraw|cash out!|how do gifts work!|earning|earnings|make money!|income|salary|gifts|gift|diamonds|coins|kamai!|kitna kama!|kama sakta!|kama sakti!|paise kamana!|paisa kamana!|tankhwah|اربح|الربح|ارباح|الارباح|كم اربح!|كم ساربح!|هدايا|الهدايا|راتب|دخل|guarantee!|guaranteed!|راتب!|راتب شهري!",
  commission: "commission!|percentage!|your cut!|what cut!|revenue share!|kitna percent!|hissa|agency kitna leti!|عموله!|العموله!|نسبه الوكاله!|نسبه|you take from!|do you take!|agency take!|take from my gifts!|keep from my gifts!|تاخذون!|كم تاخذون!",
  payout: "payout!|payouts!|when do i get paid!|get paid|paid|payment date!|withdraw my!|paise kab!|payment kab!|kab milenge!|متي استلم!|متي يتم الدفع!|موعد الدفع!|استلام الارباح!|money arrives!|money arrive!|receive my money!|how long until money!|get my money!|which bank!|paise kaise milenge!|paise kaise milte!|payment kaise milegi!|pay monthly!|paid monthly!|paid weekly!",
  leaving: "quit!|leave!|leaving!|cancel|cancel contract!|terminate!|contract!|notice period!|lose my account!|lock in|exclusive|exclusivity!|chor!|chhor!|chorna!|chhorna!|chor sakta!|chor sakti!|agency chor!|mera account!|مغادره!|المغادره!|اترك!|ترك الوكاله!|الغاء|عقد!|العقد!|agreement!|get out of!",
  compare: "solo!|on my own!|alone|compare!|comparison!|vs!|difference|why join!|why should i join!|why boss!|benefit!|benefits!|advantages!|perks!|what do i get!|akele!|faida!|fayda!|faide!|fayde!|kyun join!|kya milega!|فوائد!|الفوائد!|مميزات!|المميزات!|لماذا انضم!|بمفردي!|الفرق|مقارنه!|how are you different!|different from other!|better than other!|other agencies!|in it for me!",
  coaching: "coaching!|coach!|training!|train me|teach|learn|tips|grow|growth|more viewers!|viewers|improve|sikhao|sikhna!|grow kaise!|seekhna!|تدريب!|التدريب!|مدرب!|نصائح|تطوير|زياده المشاهدين!",
  events: "tournament!|tournaments!|competition!|competitions!|league!|battle!|battles!|match|matches|event|events!|cricket league!|live star!|elite creator!|muqabla!|muqable!|بطوله!|بطولات!|مسابقه!|مسابقات!|منافسات!|منافسه!|دوري!|فعاليات",
  plan: "plan my live!|live plan!|make me a plan!|what should i do on live!|live ideas!|content ideas!|first live!|live ka plan!|live par kya karun!|خطه للبث!|خطط لبثي!|افكار للبث!",
  schedule: "how often!|how many hours!|every day!|everyday!|daily!|what time do i have to!|have to stream!|schedule!|roz!|rozana!|kitne ghante!|كم ساعه!|كل يوم!|يوميا!|جدول البث!",
  safety: "banned!|ban|violation|violations|community guidelines!|guidelines!|account blocked!|suspended|warning|ban ho gaya!|block ho gaya!|حظر!|محظور!|انتهاك|مخالفه|ارشادات|closed?|band ho!|اغلق?|bans me!|get banned!",
  support: "support|support hours!|whatsapp!|working hours!|opening hours!|response time!|reply time!|24 7|help|madad|rabta kab|الدعم|دعم|واتساب!|واتس|ساعات العمل!|مساعده|open on sunday!|open on weekends!|are you open!|weekend!|وقت للرد!|وقت الرد!",
  contact: "contact!|contact you!|reach you!|email!|phone!|phone number!|call you!|address!|office!|where are you!|where is your!|located!|location|speak to someone!|talk to someone!|human|instagram!|social media accounts!|rabta!|raabta!|number do!|daftar!|kahan hai!|kahan hain!|تواصل!|التواصل!|اتواصل!|اتصل|رقم الهاتف!|بريد!|البريد!|ايميل!|عنوان!|العنوان!|مكتب!|اين انتم!|اين مقركم!|مقركم!|مكتبكم!|يقع مكتبكم!|speak to naveed!|talk to naveed!|meet naveed!|الحديث مع شخص!",
  regions: "which countries!|what countries!|which regions!|list of regions!|regions|countries|my country!|where do you operate!|kaun se mulk!|kin mulkon!|mulk|البلدان|الدول!|دول!|المناطق!|اي دول!|بلدي",
  adaccount: "ad account!|ads account!|ad accounts!|agency account!|agency ad!|advertiser|advertise!|advertising!|spend limit!|spending limit!|spend cap!|dropshipping!|ads chalana!|ad account chahiye!|حساب اعلاني!|حساب اعلانات!|حسابات اعلانيه!|اعلانات|اعلان|معلن",
  adpay: "top up!|topup!|wise!|payoneer!|bank transfer!|how do i pay!|how to pay!|payment method!|payment methods!|pkr!|pay karun!|payment kaise!|paise kaise bheju!|شحن!|شحن الحساب!|طرق الدفع!|كيف ادفع!|تحويل بنكي!|بايونير!",
  adfrozen: "frozen!|freeze!|refund!|refunds!|ad account suspended!|ads account suspended!|account suspended!|ad account banned!|ad account closed!|money back!|funds|paise wapas!|refund milega!|freeze ho!|استرداد!|استرجاع!|تجميد!|مجمده!|تعليق الحساب!|happens to my money!|closed my ad account!|paise ka kya hoga!|اموالي!",
  marketing: "marketing!|web design!|website design!|build a website!|website|seo!|crm!|paid media!|social media management!|manage my ads!|run my ads!|campaign|campaigns|tiktok ads!|website banwani!|تسويق!|التسويق!|تصميم موقع!|تصميم مواقع!|حملات|حمله اعلانيه!|سيو!|run ads!|promote!|promotion",
  fulfillment: "fulfillment!|fulfilment!|shipping!|ship my!|warehouse!|storage!|packing!|orders|inventory!|logistics!|parcel|godam!|delivery|تخزين!|شحن الطلبات!|شحن المنتجات!|مستودع!|توصيل|تغليف!",
  growth: "buy followers!|buy tiktok followers!|buy views!|buy likes!|followers package!|followers packages!|followers kharid!|followers khareed!|followers khareedne!|views kharid!|شراء متابعين!|شراء مشاهدات!|اشتري متابعين!",
  careers: "career!|careers!|job!|jobs!|hiring!|vacancy!|vacancies!|work for you!|work with you!|resume!|cv!|naukri!|nokri!|وظيفه!|وظائف!|توظيف!|اعمل معكم!",
  stories: "success stories!|success story!|testimonials!|testimonial!|reviews!|review|results|proof|kamyabi!|قصص النجاح!|تجارب|اراء!|تقييمات!",
  brand: "i am a brand!|im a brand!|i have a brand!|i own a business!|my business!|my brand!|my store!|my shop!|i have a store!|brand|business|company|store|mera business!|mera brand!|meri dukan!|karobar!|علامه تجاريه!|شركتي!|متجري!|متجر|شركه|i sell!|we sell!|sell online!|main bechta!|main bechti!|ابيع!",
  creator: "i am a creator!|im a creator!|i am a streamer!|i go live!|creator|streamer|influencer|content creator!|main creator!|live aata!|live aati!|live jata!|صانع محتوي!|صانعه محتوي!|ستريمر|مؤثر|بث",
  brief: "quote!|enquiry!|inquiry!|proposal!|brand enquiry!|get a quote!|عرض سعر!|استفسار",
  offtopic: "weather!|football!|cricket score!|recipe!|cook!|joke!|movie!|song!|news!|president!|prime minister!|politics!|homework!|math!|poem!|bitcoin!|real estate!|mausam!|طقس!|الطقس!|نكته!|اخبار!|سياسه!",
};

const RULES = [];
const VOCAB = new Set();

for (const [topic, list] of Object.entries(TOPICS)) {
  for (const raw of list.split("|")) {
    const mark = /[!?]$/.test(raw) ? raw.slice(-1) : "";
    const words = norm(raw).split(" ");
    words.forEach((w) => VOCAB.add(w));
    const score = mark === "!" ? 5 : mark === "?" ? 1 : words.length > 1 ? 3 : 2;
    RULES.push({ topic, words, score: score + (words.length - 1) * 0.5 });
  }
}

const PLACES = [];
function addPlace(display, aliases, region) {
  for (const alias of [display, ...aliases.split("|")].map(norm).filter(Boolean)) {
    const words = alias.split(" ");
    words.forEach((w) => VOCAB.add(w));
    PLACES.push({ words, display, region });
  }
}
for (const region of REGIONS) for (const [name, aliases] of Object.entries(region.places)) addPlace(name, aliases, region);
for (const [name, aliases] of Object.entries(UNLISTED)) addPlace(name, aliases, null);
PLACES.sort((a, b) => b.words.length - a.words.length);

const STOP = new Set(norm(
  "a an the i im me my mine we our you your u ur he she it its they them this that these those is are am was were be been do does did done have has had can could will would should may might must " +
  "to of in on at for from with without by about into and or but if so as not no yes what whats who whos how when where which why there here any some all more most much many very just also too please pls plz want wanna need like know tell give get got let going go " +
  "tiktok live boss agency ok okay hey hi hello sir bro bhai dear now then than up out im ill id really actually yeah new " +
  "hai hain ho hun hoon ka ki ke ko se mein main me mujhe mera meri mere aap ap tum hum kya kaise kese kab kahan kaun kyun kyu kitna kitne kitni kar karo karna karun karte karta karti sakta sakti sakte hota hoti raha rahi rahe wala wali aur ya agar to toh bhi nahi nai haan ji ye yeh wo woh is us par pe tak liye chahiye chahta chahti batao bataen bata do dena lena ek koi kuch sab ab phir " +
  "في من الي علي عن مع هل ما ماذا كيف متي اين لماذا كم هذا هذه ذلك التي الذي انا انت نحن هو هي ان او و يا لا نعم اريد اود يمكن يمكنني لدي عندي لي لكم معكم تيكتوك وكاله الوكاله بوس لايف"
).split(" "));

function matchAt(words, tokens, i) {
  return words.every((w, k) => {
    const token = tokens[i + k];
    if (!token) return false;
    if (token.forms.includes(w)) return true;
    if (isArabic(w)) return forms(w).some((f) => f.length >= 3 && token.forms.includes(f));
    return !token.known && w.length >= 5 && token.text.length >= 4 && isTypo(token.text, w);
  });
}

function findPhrase(words, tokens) {
  for (let i = 0; i <= tokens.length - words.length; i++) if (matchAt(words, tokens, i)) return i;
  return -1;
}

function tokenize(text) {
  return norm(text).split(" ").filter(Boolean).map((word) => {
    const all = forms(word);
    return { text: word, forms: all, known: all.some((f) => VOCAB.has(f) || STOP.has(f)) || /^\d/.test(word) };
  });
}

export function findPlace(text) {
  const tokens = tokenize(text);
  for (const place of PLACES) if (findPhrase(place.words, tokens) !== -1) return place;
  // "US" is only a country in capitals or after a preposition, never in "contact us".
  if (/\bU\.?S\b\.?/.test(text) || /\b(in|from|the) us\b/i.test(text) || /^\s*us\s*$/i.test(text)) {
    return PLACES.find((p) => p.display === "United States");
  }
  return null;
}

/* ---------- Language ---------- */

const ROMAN_URDU = new Set("hai hain kya kaise kese mujhe mera meri mere mein kab kahan kaun kyun kitna kitne kitni karna karun karo karte karta karti sakta sakti sakte chahiye batao shukriya aap nahi nai haan paise paisa kamai naukri salam bhai milega milenge hota hoti hoon hun raabta rabta muft faida fayda chor chorna malik wapas ke ki ka se ko".split(" "));
const ENGLISH = new Set("the what how is are do does can i my your you when where which who much with want need and for to of a in it".split(" "));

export function detectLanguage(text, current = "en") {
  if (/[ٹڈڑںےگچپکہھ]/.test(text)) return "ur";
  if (/[\u0600-\u06ff]/.test(text)) return "ar";
  const words = norm(text).split(" ");
  const urdu = words.filter((w) => ROMAN_URDU.has(w)).length;
  const english = words.filter((w) => ENGLISH.has(w)).length;
  if (urdu && urdu >= english) return "ur";
  if (english >= 2 || (english && current !== "en" && words.length > 2)) return "en";
  return current;
}

/* ---------- Reading a message ---------- */

export function createContext() {
  return { role: null, place: null, topic: null };
}

const AD_TOPICS = ["adaccount", "adpay", "adfrozen", "brief"];
const SMALL_TALK = ["greeting", "thanks", "bye"];
const YES = /^(yes|yeah|yep|yup|sure|ok|okay|yes please|go ahead|lets go|lets do it|haan|han|ji|ji haan|haan ji|theek hai|thik hai|نعم|اجل|تمام|حسنا|طيب|ايوه)$/;
const NO = /^(no|nope|nah|no thanks|not now|nahi|nai|ji nahi|لا|لا شكرا)$/;
const MORE = /^(more|tell me more|more info|more details|go on|what else|aur batao|aur|mazeed|mazeed batao|المزيد|اخبرني المزيد|اكثر)$/;

function readAge(q) {
  const m =
    q.match(/\b(?:i am|im|my age is|age is|age|aged|meri umar|umar) (\d{1,2})\b(?! ?(k|m|followers|accounts?|percent|days?|hours?))/) ||
    q.match(/\b(\d{1,2}) (?:years old|year old|yrs old|yo|saal|sal)\b/) ||
    q.match(/\b(?:he|she|son|daughter|brother|sister|kid|child|beta|beti|bhai|behan) (?:is|ki umar|hai) (\d{1,2})\b/) ||
    q.match(/(?:عمري|عمر) (\d{1,2})/) || q.match(/(\d{1,2}) (?:سنه|عاما|عام)/);
  const age = m && Number(m[1]);
  return age >= 8 && age <= 99 ? age : null;
}

function readFollowers(q) {
  const m = q.match(/(\d+(?: \d+)?) ?(k|m|thousand|hazar|hazaar|الف)? ?(?:tiktok )?(?:followers|follower|متابع|متابعين)/);
  if (!m) return null;
  const n = Number(m[1].replace(" ", "."));
  return m[2] === "m" ? n * 1e6 : m[2] ? n * 1e3 : Number(m[1].replace(" ", ""));
}

/** Returns { topic, place?, age?, followers? }. topic is "unknown" when unsure. */
export function understand(text, ctx = createContext()) {
  const q = norm(text);
  if (!q) return null;

  if (YES.test(q)) return { topic: ctx.topic ? "yes" : "greeting" };
  if (NO.test(q)) return { topic: "no" };
  if (MORE.test(q) && ctx.topic) return { topic: "more" };

  const tokens = tokenize(text);
  const scores = {};
  const matched = new Set();
  for (const rule of RULES) {
    const at = findPhrase(rule.words, tokens);
    if (at === -1) continue;
    scores[rule.topic] = Math.max(scores[rule.topic] || 0, rule.score) + (scores[rule.topic] ? 0.5 : 0);
    rule.words.forEach((_, k) => matched.add(at + k));
  }

  const place = findPlace(text);
  const placeWords = new Set(place ? place.words : []);
  const strange = tokens.filter((tk, i) => !matched.has(i) && !tk.known && !tk.forms.some((f) => placeWords.has(f))).length;

  // A greeting in front of a real question is not the question.
  const topics = Object.keys(scores);
  if (topics.some((name) => !SMALL_TALK.includes(name)) || place) SMALL_TALK.forEach((name) => delete scores[name]);

  const age = readAge(q);
  const followers = readFollowers(q);
  if (scores.offtopic && !(scores.growth || scores.marketing >= 5)) return { topic: "unknown", place };
  if (followers !== null && !scores.growth) return { topic: "followercount", followers, place };
  if (age !== null) return { topic: "age", age, place };

  // The same words mean different things to brands and creators.
  const aboutAds = ctx.role === "brand" || AD_TOPICS.includes(ctx.topic);
  if (scores.adpay && !aboutAds && !scores.adaccount && /how (do i|to) pay|كيف ادفع|payment kaise/.test(q)) {
    scores.cost = scores.adpay + 1;
  }
  if (aboutAds && scores.cost && !scores.join) scores.adaccount = Math.max(scores.adaccount || 0, scores.cost + 1);
  if (scores.adaccount && scores.adpay) scores.adpay += 1;
  if (scores.adaccount && (scores.safety || scores.adfrozen)) scores.adfrozen = (scores.adfrozen || 0) + 6;
  if (scores.check && scores.join) scores.check += 1;
  if (scores.growth) delete scores.requirements;

  let best = null;
  for (const [name, score] of Object.entries(scores)) if (!best || score > best.score) best = { name, score };

  if (place && strange < 3 && (!best || best.score < 2 || ["join", "check", "regions", "creator", "support"].includes(best.name))) {
    // A brand naming a country means a market, not a creator apply link.
    if (ctx.role === "brand" && !(scores.join || scores.check || scores.creator)) return { topic: "adaccount", place };
    return { topic: "place", place };
  }
  if (!best || best.score < 2) return { topic: "unknown", place };
  if (best.score < 5 && strange >= 2) return { topic: "unknown", place };
  return { topic: best.name, place };
}
