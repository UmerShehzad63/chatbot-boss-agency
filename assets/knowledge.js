// Facts published on bossliveagency.com, checked 31 Dec 2026.
// Used by the chat page, the AI handler and the tests.

const SITE = "https://bossliveagency.com";

export const LINKS = {
  home: `${SITE}/`,
  about: `${SITE}/about-us/`,
  contact: `${SITE}/contact-us/`,
  regions: `${SITE}/our-regions/`,
  live: `${SITE}/tiktok-live-content-creators/`,
  adAccount: `${SITE}/tiktok-ads-account/`,
  ads: `${SITE}/tiktok-ads-services/`,
  fulfillment: `${SITE}/fulfillment-by-boss-ads-agency/`,
  followers: `${SITE}/buy-tiktok-followers/`,
  careers: `${SITE}/careers/`,
  faqs: `${SITE}/faqs/`,
  terms: `${SITE}/terms-conditions/`,
  stories: `${SITE}/success-stories/`,
  events: `${SITE}/live-star-tournament/`,
  gifts: "https://www.tiktok.com/legal/page/global/virtual-items/en",
  whatsapp: "https://whatsapp.com/channel/0029VbAxF7SIiRoqnL39jo3h",
};

export const CONTACT = {
  email: "boss@bossliveagency.com",
  phone: "+1 (310) 213-4420",
  us: "535 Patrice Place, Gardena, CA 90248",
  uk: "Morgan Reach House, 136 Hagley Road, Birmingham B16 9NX",
  ukCompany: "WDHPDH LTD, No. 14695678",
  usCompany: "Web Digital Hub Inc",
};

// [English, Roman Urdu, Arabic, solo creators get it too]
export const COMPARISON = [
  ["Paid through LIVE gifts", "LIVE gifts se kamai", "الربح من هدايا البث", true],
  ["Official agency support", "Official agency support", "دعم رسمي من الوكالة", false],
  ["1-on-1 coaching", "1-on-1 coaching", "تدريب فردي", false],
  ["Direct TikTok feedback", "TikTok ka direct feedback", "ملاحظات مباشرة من تيك توك", false],
  ["TikTok events and campaigns", "TikTok events aur campaigns", "فعاليات وحملات تيك توك", false],
  ["Creator community", "Creator community", "مجتمع صنّاع المحتوى", false],
  ["Early access to features", "Naye features pehle", "تجربة الميزات مبكرًا", false],
  ["Chance to be featured", "Feature hone ka mauqa", "فرصة للظهور على تيك توك", false],
];

const t = (id) => `https://www.tiktok.com/t/${id}/`;

// `places` are matched in chat; the first entry of each pair is the display name.
// url: null means the site lists the region without an apply link.
export const REGIONS = [
  { code: "US+", name: "United States", url: t("ZTMFagshn"), places: { "United States": "usa|america|united states of america|new york|los angeles|california|texas|miami|chicago|amrika|امريكا|الولايات المتحده", "Puerto Rico": "", Guam: "", "American Samoa": "", "U.S. Virgin Islands": "us virgin islands|virgin islands", "Northern Mariana Islands": "" } },
  { code: "UK+", name: "UK and Ireland", url: t("ZMSkbJMHc"), places: { "United Kingdom": "uk|england|britain|great britain|scotland|wales|northern ireland|london|birmingham|manchester|بريطانيا|المملكه المتحده|لندن|انجلترا", Ireland: "dublin|ايرلندا", Malta: "مالطا", Jersey: "", Guernsey: "", Gibraltar: "", "Isle of Man": "", "Congo - Kinshasa": "congo|kinshasa|drc" } },
  { code: "MENA", name: "Middle East and North Africa", url: t("ZMSrbNp4k"), places: { "United Arab Emirates": "uae|dubai|abu dhabi|sharjah|ajman|emirates|الامارات|دبي|ابوظبي|ابو ظبي|الشارقه", "Saudi Arabia": "saudi|ksa|riyadh|jeddah|السعوديه|الرياض|جده", Qatar: "doha|قطر|الدوحه", Kuwait: "الكويت", Bahrain: "البحرين", Oman: "muscat|عمان|سلطنه عمان", Egypt: "cairo|مصر|القاهره", Jordan: "amman|الاردن", Iraq: "baghdad|العراق|بغداد", Lebanon: "beirut|لبنان|بيروت", Morocco: "casablanca|المغرب", Algeria: "الجزائر", Tunisia: "تونس", Libya: "ليبيا", Yemen: "اليمن", Sudan: "السودان", Somalia: "الصومال", Mauritania: "موريتانيا", Djibouti: "جيبوتي", Comoros: "جزر القمر", "Palestinian Territories": "palestine|gaza|فلسطين", "Middle East": "mena|gulf|north africa|الشرق الاوسط|الخليج" } },
  { code: "BR", name: "Brazil", url: t("ZSBDE56sR"), places: { Brazil: "brasil|sao paulo|البرازيل" } },
  { code: "AU+", name: "Australia and Pacific", url: t("ZSBAUtSk9"), places: { Australia: "sydney|melbourne|استراليا", "New Zealand": "auckland|نيوزيلندا", Fiji: "", "Papua New Guinea": "", Samoa: "", Tonga: "", Vanuatu: "", "Solomon Islands": "", Kiribati: "", Micronesia: "", Palau: "", Nauru: "", Tuvalu: "", "Marshall Islands": "", "Cook Islands": "" } },
  { code: "JP", name: "Japan", url: t("ZMARLRR7a"), places: { Japan: "tokyo|osaka|اليابان" } },
  { code: "KR", name: "South Korea", url: t("ZSBDoou27"), places: { "South Korea": "korea|seoul|كوريا" } },
  { code: "ID", name: "Indonesia", url: t("ZMSBLX4xE"), places: { Indonesia: "jakarta|bali|اندونيسيا" } },
  { code: "MY", name: "Malaysia", url: t("ZMSXDSwsW"), places: { Malaysia: "kuala lumpur|ماليزيا" } },
  { code: "PH", name: "Philippines", url: t("ZSBU1QfK9"), places: { Philippines: "manila|cebu|الفلبين" } },
  { code: "VN", name: "Vietnam", url: t("ZSBU1gbcR"), places: { Vietnam: "hanoi|ho chi minh|فيتنام" } },
  { code: "CCA", name: "Caucasus and Central Asia", url: t("ZMARLA6sY"), places: { Armenia: "ارمينيا", Azerbaijan: "baku|اذربيجان", Belarus: "", Georgia: "tbilisi|جورجيا", Kazakhstan: "كازاخستان", Kyrgyzstan: "", Moldova: "", Tajikistan: "", Turkmenistan: "", Ukraine: "kyiv|اوكرانيا", Uzbekistan: "tashkent|اوزبكستان" } },
  { code: "FR+", name: "France", url: t("ZSBDoUfay"), places: { France: "paris|فرنسا|باريس", Monaco: "موناكو", "French Guiana": "", "New Caledonia": "", "French Polynesia": "", "Réunion": "reunion" } },
  { code: "PL", name: "Poland", url: t("ZSBU1obB8"), places: { Poland: "warsaw|بولندا" } },
  { code: "IT+", name: "Italy", url: t("ZSBkWQjDj"), places: { Italy: "rome|milan|ايطاليا", "San Marino": "" } },
  { code: "RO", name: "Romania", url: t("ZSBU1b7bL"), places: { Romania: "bucharest|رومانيا" } },
  { code: "TR", name: "Türkiye", url: t("ZMSVc6W1U"), places: { "Türkiye": "turkey|turkiye|istanbul|ankara|تركيا|اسطنبول" } },
  { code: "BK", name: "Balkans and Greece", url: t("ZMS3kqvvY"), places: { Greece: "athens|اليونان", Croatia: "كرواتيا", Serbia: "صربيا", Montenegro: "", "Bosnia and Herzegovina": "bosnia|البوسنه", Slovenia: "", Albania: "البانيا", Bulgaria: "بلغاريا", "North Macedonia": "macedonia" } },
  { code: "DE+", name: "Germany, Austria and Switzerland", url: null, places: { Germany: "berlin|munich|deutschland|المانيا", Austria: "vienna|النمسا", Switzerland: "zurich|سويسرا", Liechtenstein: "" } },
  { code: "ES+", name: "Spain", url: null, places: { Spain: "madrid|barcelona|اسبانيا", Andorra: "" } },
  { code: "PT+", name: "Portugal and Lusophone Africa", url: null, places: { Portugal: "lisbon|البرتغال", Angola: "انغولا", "Cape Verde": "", "Equatorial Guinea": "", "Guinea-Bissau": "guinea bissau", Mozambique: "", "São Tomé and Príncipe": "sao tome" } },
  { code: "SE+", name: "Nordics", url: null, places: { Sweden: "stockholm|السويد", Norway: "oslo|النرويج", Denmark: "copenhagen|الدنمارك", Finland: "helsinki|فنلندا", Iceland: "ايسلندا", Greenland: "" } },
  { code: "NL", name: "Netherlands", url: null, places: { Netherlands: "holland|amsterdam|هولندا" } },
  { code: "LATAM", name: "Latin America", url: null, places: { Mexico: "المكسيك", Argentina: "الارجنتين", Colombia: "كولومبيا", Chile: "تشيلي", Peru: "", Venezuela: "", Ecuador: "", Bolivia: "", Uruguay: "", Paraguay: "", Panama: "", "Costa Rica": "", "Dominican Republic": "", Guatemala: "", Honduras: "", Nicaragua: "", "El Salvador": "", "Latin America": "latam" } },
  { code: "TW", name: "Taiwan", url: null, places: { Taiwan: "taipei|تايوان" } },
  { code: "TH", name: "Thailand", url: null, places: { Thailand: "bangkok|تايلاند" } },
];

// Not on the published regions list.
export const UNLISTED = {
  Pakistan: "lahore|karachi|islamabad|rawalpindi|faisalabad|multan|peshawar|باكستان|پاکستان",
  India: "delhi|mumbai|الهند", Bangladesh: "dhaka|بنغلاديش", "Sri Lanka": "", Nepal: "", Afghanistan: "kabul|افغانستان",
  Canada: "toronto|كندا", Nigeria: "lagos|نيجيريا", Ghana: "", Kenya: "nairobi", "South Africa": "", Ethiopia: "",
  Russia: "moscow|روسيا", China: "الصين", "Hong Kong": "", Singapore: "سنغافوره", Belgium: "بلجيكا", Czechia: "czech republic|czech", Hungary: "", Syria: "سوريا", Iran: "ايران", Israel: "",
};

// Short brief for the AI model. Kept small: the free tier counts tokens per minute.
export const AI_BRIEF = `
Agency: BOSS LIVE AGENCY, led by Boss Naveed. Legal entities on its site: ${CONTACT.ukCompany} (Birmingham, UK) and ${CONTACT.usCompany} (Gardena, California).
It is first of all a TikTok LIVE creator agency: assume the user is a creator or wants to become one. Services for brands are secondary.
CREATORS: Joining is free. Requirements: active TikTok account, one account per creator, no experience needed. Age 18+. The US terms accept 16+ with signed parental consent, but TikTok only allows receiving gifts from 18. Followers: the LIVE creators page says at least 20k, the general FAQ states no minimum, so confirm with the team.
Gifts: viewers send gifts, TikTok converts them to Diamonds at a rate it sets, creators withdraw them as money.
Competitions: Live Star Tournament (64 creators, knockout LIVE matches), Elite Creator League (April 2026, won by jutti.910), Boss Cricket League.
Creators get 1-on-1 coaching, official support, direct TikTok feedback, events and campaigns, community, early features. No fixed streaming hours are published; consistency is asked for. Income is not guaranteed.
How to join: apply through the regional TikTok link, or the contact form if the region has none. No link yet: Latin America, Taiwan, Thailand, Germany/Austria/Switzerland, Spain, Portugal, Nordics, Netherlands. Pakistan, India and Canada are not on the published list; use the contact form.
Commission: 10-50% of brand deals the agency arranges. No rate for LIVE gifts is published. Payout within 30 days of the agency receiving cleared funds. Leaving: 30 days' written notice; the creator keeps the account. TikTok has its own release process; its timing is not confirmed here. Exclusivity only if in a signed agreement.
FOR BRANDS. Ad accounts: no account fee, no spend limit, 55+ markets including US, UK, EU, CA. Top up by Wise, Payoneer or bank transfer; instant top-up is in PKR at the agency's rate. If TikTok closes an account for a policy violation, its funds are frozen.
OTHER: storage, packing and shipping for brands; follower and view packages of 10k, 50k, 100k; web design, SEO, paid media, social media, CRM. Careers are fully remote.
SUPPORT: 24/7, WhatsApp usually under 2 hours. Email ${CONTACT.email}, phone ${CONTACT.phone}.
`.trim();
