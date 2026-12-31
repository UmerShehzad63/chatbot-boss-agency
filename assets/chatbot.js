(function () {
  "use strict";

  var KB = window.BOSS_KNOWLEDGE;
  if (!KB) return;

  var SRC = KB.sources || {};

  function norm(s) {
    return (s || "")
      .toLowerCase()
      .replace(/[\u00e1\u00e0\u00e4]/g, "a")
      .replace(/[\u00e9\u00e8\u00eb]/g, "e")
      .replace(/[\u00ed\u00ec\u00ef]/g, "i")
      .replace(/[\u00f3\u00f6\u0151\u00f2]/g, "o")
      .replace(/[\u00fa\u00fc\u0171\u00f9]/g, "u")
      .replace(/[^a-z0-9\s+@.-]/g, " ")
      .replace(/\s+/g, " ")
      .trim();
  }

  function escapeHtml(str) {
    return String(str || "").replace(/[&<>"']/g, function (c) {
      return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c];
    });
  }

  function hasAny(q, list) {
    return list.some(function (term) {
      if (term.indexOf(" ") !== -1) return q.indexOf(term) !== -1;
      var re = new RegExp("\\b" + term.replace(/[.*+?^${}()|[\]\\]/g, "\\$&") + "\\b");
      return re.test(q);
    });
  }

  function findRegion(query) {
    var q = norm(query);
    for (var i = 0; i < KB.regions.length; i++) {
      var r = KB.regions[i];
      for (var k = 0; k < r.keywords.length; k++) {
        if (hasAny(q, [r.keywords[k]])) return r;
      }
    }
    return null;
  }

  function regionCard(region) {
    var actions = [];
    if (region.url) {
      actions.push({ label: "Apply on TikTok (" + region.code + ") \u2197", href: region.url, solid: true });
    } else {
      actions.push({ label: "Apply via Contact Form \u2197", href: KB.agency.contactForm, solid: true });
    }
    actions.push({ label: "Browse All 26 Regions", action: "open_regions" });

    return {
      html:
        "<p>Your location matches <strong>" + escapeHtml(region.name) + " (" + escapeHtml(region.code) + ")</strong>.</p>" +
        '<div class="mini-card">' +
          '<div class="mini-card-head">' + escapeHtml(region.code) + " &middot; " + (region.url ? "Direct TikTok Link Active" : "Contact Form Onboarding") + "</div>" +
          "<div><strong>Covered areas:</strong> " + escapeHtml(region.countries) + "</div>" +
          (region.url
            ? "<div>Use the official TikTok invitation link below to apply directly to Boss Live Agency.</div>"
            : "<div>This region does not currently have a direct TikTok short-link published on bossliveagency.com/our-regions/. Submit via the Contact Us form and the team will route you directly.</div>") +
        "</div>",
      actions: actions,
      sources: [SRC.regions, region.url ? { label: "TikTok Invite (" + region.code + ")", href: region.url } : SRC.contact].filter(Boolean),
      followups: ["Is it free to join & what are the requirements?", "What are the benefits vs going LIVE solo?"],
    };
  }

  function comparisonHtml() {
    var rows = KB.comparison.map(function (r) {
      return (
        "<tr>" +
          '<th scope="row">' + escapeHtml(r.feature) + "</th>" +
          '<td class="col-center mark-yes" aria-label="Included">' + (r.withBoss ? "\u2713" : "\u2715") + "</td>" +
          '<td class="col-center ' + (r.withoutBoss ? "mark-yes" : "mark-no") + '" aria-label="' + (r.withoutBoss ? "Included" : "Not included") + '">' + (r.withoutBoss ? "\u2713" : "\u2715") + "</td>" +
        "</tr>"
      );
    }).join("");
    return (
      '<div class="table-wrapper" role="region" tabindex="0" aria-label="With BOSS vs Solo comparison">' +
        '<table class="cmp-table">' +
          '<thead><tr><th scope="col">Feature</th><th scope="col" class="col-center col-boss">BOSS</th><th scope="col" class="col-center">Solo</th></tr></thead>' +
          "<tbody>" + rows + "</tbody>" +
        "</table>" +
      "</div>"
    );
  }

  function answerQuery(raw) {
    var q = norm(raw);
    if (!q) return null;

    // 1. Comparison / benefits vs solo
    if (hasAny(q, ["without boss", "with boss", "solo", "compare", "comparison", "why join", "benefits", "why choose boss", "other agencies"])) {
      return {
        html:
          "<p>Here is the exact <strong>With BOSS vs Going Solo</strong> comparison published on bossliveagency.com:</p>" +
          comparisonHtml() +
          "<p>Creators also get <strong>24/7 support</strong> (urgent WhatsApp replies under 2 hours), account safety/guideline help, and agency-run tournaments.</p>",
        actions: [
          { label: "Start Creator Pre-Check", action: "start_creator", solid: true },
          { label: "Browse 26 Regions", action: "open_regions" },
        ],
        sources: [SRC.liveCreators, SRC.faqs].filter(Boolean),
        followups: ["Is it free to join & what are the requirements?", "I am in Dubai, how do I apply?"],
      };
    }

    // 2. Ad account suspension / frozen funds / refund policy
    if (hasAny(q, ["suspended", "suspension", "frozen", "freeze", "refund", "banned ad", "policy violation"])) {
      return {
        html:
          "<p><strong>TikTok Agency Ad Account Suspension &amp; Funds Policy:</strong></p>" +
          "<ul>" +
            "<li>If an ad violates TikTok's policies and TikTok closes the account, <strong>funds in the ad account are frozen</strong>.</li>" +
            "<li>For eligible situations, Boss Live Agency provides 24/7 priority live TikTok support, faster appeal/review handling, and <strong>unspent balance reallocation</strong> to a new account.</li>" +
          "</ul>",
        actions: [
          { label: "Start Brand Ad Inquiry", action: "start_brand", solid: true },
          { label: "Ad Account Page \u2197", href: KB.agency.adAccountPage },
        ],
        sources: [SRC.adAccount, SRC.terms].filter(Boolean),
        followups: ["Tell me about TikTok Agency Ad Accounts and top-up", "Fulfillment by Boss Ads Agency"],
      };
    }

    // 3. TikTok Agency Ad Accounts & top-up
    if (hasAny(q, ["ad account", "agency ad", "top up", "top-up", "topup", "wise", "payoneer", "bank transfer", "spend cap", "dropshipping course"])) {
      return {
        html:
          "<p><strong>TikTok Partner Agency Ad Accounts</strong> unlock full TikTok advertising access with zero setup fee:</p>" +
          "<ul>" +
            "<li><strong>No account / setup fee</strong> charged for the agency ad account.</li>" +
            "<li>Target <strong>55+ global markets</strong> (US, UK, EU, CA &amp; more) with <strong>no spending cap</strong>.</li>" +
            "<li>All ad features unlocked, self top-up option, plus a <strong>free Dropshipping Course</strong>.</li>" +
            "<li><strong>Top-up methods:</strong> Wise, Payoneer, or Bank Transfer (instant top-ups use the agency's open-market rate).</li>" +
            "<li>24/7 priority live TikTok support, faster appeals &amp; balance reallocation if needed.</li>" +
          "</ul>",
        actions: [
          { label: "Start Brand Ad Inquiry", action: "start_brand", solid: true },
          { label: "Official Ad Account Page \u2197", href: KB.agency.adAccountPage },
        ],
        sources: [SRC.adAccount, SRC.adsServices].filter(Boolean),
        followups: ["What happens if an ad account gets suspended?", "Fulfillment by Boss Ads Agency"],
      };
    }

    // 4. Region / Country check
    var detectedRegion = findRegion(raw);
    if (detectedRegion) {
      return regionCard(detectedRegion);
    }

    // 5. Commission, payouts, contract, quitting & account safety
    if (hasAny(q, ["commission", "revenue share", "payout", "payment schedule", "quit", "leave", "cancel", "terminate", "contract", "tax", "hmrc", "safe", "lose my account"])) {
      return {
        html:
          "<p><strong>Commission, Payouts &amp; Leaving Safely</strong> (per bossliveagency.com Terms &amp; FAQs):</p>" +
          "<ul>" +
            "<li><strong>Joining as a TikTok LIVE creator:</strong> completely <strong>free</strong> (no joining fee).</li>" +
            "<li><strong>Brand deal / sponsorship commission:</strong> <strong>10% to 50%</strong> of gross earnings from agency-facilitated deals.</li>" +
            "<li><strong>Payout schedule:</strong> within <strong>30 days</strong> of cleared funds, with monthly statements (14-day dispute window).</li>" +
            "<li><strong>Tax status:</strong> self-employed (HMRC guidelines) &mdash; creators handle their own taxes/VAT.</li>" +
            "<li><strong>Leaving / quitting anytime:</strong> you can leave safely and your TikTok account stays under your control. Formal contracts require <strong>30 days' written notice</strong> (commission applies on deals secured during the term).</li>" +
          "</ul>",
        actions: [
          { label: "Read Terms \u2197", href: KB.agency.termsPage, solid: true },
          { label: "Read FAQs \u2197", href: KB.agency.faqsPage },
        ],
        sources: [SRC.terms, SRC.faqs].filter(Boolean),
        followups: ["Is it free to join & what are the requirements?", "How fast is WhatsApp support?"],
      };
    }

    // 6. Eligibility / free to join / requirements / 20k followers
    if (hasAny(q, ["free", "requirement", "requirements", "eligible", "eligibility", "follower", "followers", "20k", "age", "18", "beginner", "experience", "multiple accounts", "one account"])) {
      if (hasAny(q, ["buy", "package", "packages", "10k", "50k", "100k", "views", "likes"])) {
        return {
          html:
            "<p><strong>Buy TikTok Followers / Growth Packages</strong> (from /buy-tiktok-followers/):</p>" +
            "<ul>" +
              "<li>Available tiers: <strong>10,000</strong>, <strong>50,000</strong>, or <strong>100,000</strong></li>" +
              "<li>Package types: <strong>Followers</strong>, <strong>Views</strong>, or <strong>Both</strong></li>" +
              "<li>Published counters: <strong>+1,000 customers</strong>, <strong>+5,000 orders delivered</strong>, <strong>+100M followers added</strong>, and <strong>+500M views generated</strong>.</li>" +
            "</ul>",
          actions: [{ label: "View Growth Packages \u2197", href: KB.agency.followersPage, solid: true }],
          sources: [SRC.followers].filter(Boolean),
          followups: ["Tell me about TikTok Agency Ad Accounts and top-up", "Digital marketing & web design services"],
        };
      }
      return {
        html:
          "<p><strong>Eligibility &amp; Joining Requirements:</strong></p>" +
          "<ul>" +
            "<li><strong>Cost:</strong> Completely <strong>free</strong> to join as a TikTok LIVE creator.</li>" +
            "<li><strong>Age:</strong> Must be <strong>18+</strong> with identity verification (UK anti-fraud rules).</li>" +
            "<li><strong>Account rule:</strong> One active TikTok account per creator (must follow Community Guidelines).</li>" +
            "<li><strong>Site note on followers:</strong> The general <code>/faqs/</code> page welcomes beginners with no prior experience, while <code>/tiktok-live-content-creators/</code> FAQ #5 mentions a <strong>20k follower minimum</strong> &mdash; confirm your region's eligibility directly via WhatsApp or Contact Us.</li>" +
          "</ul>",
        actions: [
          { label: "Start Creator Pre-Check", action: "start_creator", solid: true },
          { label: "Contact Boss Live \u2197", href: KB.agency.contactForm },
        ],
        sources: [SRC.faqs, SRC.liveCreators].filter(Boolean),
        followups: ["I am in UK, how do I apply?", "What is your brand deal commission and can I quit anytime?"],
      };
    }

    // 7. How to join / apply / invitation code
    if (hasAny(q, ["join", "apply", "sign up", "signup", "register", "onboard", "onboarding", "invitation code", "agency code", "how do i join"])) {
      return {
        html:
          "<p>Boss Live Agency does <strong>not</strong> publish a manual invitation code &mdash; apply directly through your <strong>official regional TikTok link</strong> or the Contact Us form:</p>" +
          "<ul>" +
            "<li><strong>18 active direct TikTok links:</strong> USA+, UK+, MENA, Brazil, Australia+, Japan, Korea, Indonesia, Malaysia, Philippines, Vietnam, CCA, France+, Poland, Italy+, Romania, T\u00fcrkiye &amp; Balkans.</li>" +
            "<li><strong>8 additional listed regions:</strong> routed through the official Contact Us form.</li>" +
          "</ul>" +
          "<p>Tell me your country right here or open the searchable <strong>Regions</strong> directory.</p>",
        actions: [
          { label: "Browse All 26 Regions", action: "open_regions", solid: true },
          { label: "Start Creator Pre-Check", action: "start_creator" },
        ],
        sources: [SRC.regions, SRC.contact].filter(Boolean),
        followups: ["I am in Dubai, how do I apply?", "I am in UK, how do I apply?"],
      };
    }

    // 8. Fulfillment by Boss Ads Agency
    if (hasAny(q, ["fulfillment", "fulfilment", "shipping", "shipments", "warehouse", "fbm", "packing", "rental space", "ads rental"])) {
      return {
        html:
          "<p><strong>Fulfillment by Boss Ads Agency</strong> covers end-to-end e-commerce operations:</p>" +
          "<ul>" +
            "<li>Picking, packing, and shipping customer orders + Fulfillment by Merchant (FBM).</li>" +
            "<li><strong>Ads Rental Spaces</strong> for scaling brands shipping <strong>1,000&ndash;50,000 shipments/month</strong>.</li>" +
          "</ul>",
        actions: [
          { label: "Fulfillment Page \u2197", href: KB.agency.fulfillmentPage, solid: true },
          { label: "Start Brand Ad Inquiry", action: "start_brand" },
        ],
        sources: [SRC.fulfillment].filter(Boolean),
        followups: ["Tell me about TikTok Agency Ad Accounts and top-up", "Digital marketing & web design services"],
      };
    }

    // 9. Buy TikTok Followers
    if (hasAny(q, ["buy tiktok", "buy followers", "likes", "views", "10000", "50000", "100000"])) {
      return {
        html:
          "<p><strong>Buy TikTok Followers</strong> offers growth tiers in <strong>10,000</strong>, <strong>50,000</strong>, or <strong>100,000</strong> for Followers, Views, or Both.</p>",
        actions: [{ label: "Order / Details \u2197", href: KB.agency.followersPage, solid: true }],
        sources: [SRC.followers].filter(Boolean),
        followups: ["Digital marketing & web design services", "Contact & UK company details"],
      };
    }

    // 10. TikTok Ads Services & Digital Marketing
    if (hasAny(q, ["tiktok ads", "ads service", "campaign", "live commerce", "digital marketing", "web design", "website", "seo", "crm", "paid media", "social media", "creative strategy"])) {
      var list = KB.marketingServices.map(function (s) {
        return "<li><strong>" + escapeHtml(s.name) + ":</strong> " + escapeHtml(s.detail) + "</li>";
      }).join("");
      return {
        html:
          "<p><strong>TikTok Ads &amp; Digital Marketing Services:</strong></p>" +
          "<ul><li><strong>TikTok Ads Management:</strong> Full campaign creation, targeting, Live Commerce &amp; trend research (custom budget-friendly plans).</li>" + list + "</ul>",
        actions: [
          { label: "Start Brand Ad Inquiry", action: "start_brand", solid: true },
          { label: "TikTok Ads Services \u2197", href: KB.agency.adsServicesPage },
        ],
        sources: [SRC.adsServices, SRC.home].filter(Boolean),
        followups: ["Tell me about TikTok Agency Ad Accounts and top-up", "Fulfillment by Boss Ads Agency"],
      };
    }

    // 11. Testimonials, success stories, stats & events
    if (hasAny(q, ["testimonial", "testimonials", "review", "reviews", "success", "results", "stats", "milestone", "event", "events", "tournament", "league"])) {
      var sampleQuotes = KB.testimonials.slice(0, 3).map(function (t) {
        return "<li><strong>" + escapeHtml(t.name) + "</strong> (" + escapeHtml(t.role) + "): &ldquo;" + escapeHtml(t.quote) + "&rdquo;</li>";
      }).join("");
      return {
        html:
          "<p><strong>Published Milestones &amp; Creator Community:</strong></p>" +
          "<ul>" +
            "<li><strong>1,000+</strong> managed TikTok LIVE creators &middot; <strong>5,000+</strong> live hours &middot; <strong>100K+</strong> viewers</li>" +
            "<li><strong>100+</strong> brands trust us &middot; <strong>+600%</strong> 3-month growth &middot; <strong>&pound;2.33</strong> CPR &middot; <strong>&pound;1.98</strong> CPM</li>" +
            "<li><strong>Events:</strong> " + escapeHtml(KB.events.join(" \u00b7 ")) + "</li>" +
          "</ul>" +
          "<p><strong>Featured Creator Feedback:</strong></p><ul>" + sampleQuotes + "</ul>",
        actions: [{ label: "Read Success Stories \u2197", href: KB.agency.successStoriesPage, solid: true }],
        sources: [SRC.successStories, SRC.home].filter(Boolean),
        followups: ["What are the benefits vs going LIVE solo?", "Show open careers & jobs"],
      };
    }

    // 12. Support hours & WhatsApp
    if (hasAny(q, ["support", "whatsapp", "urgent", "hours", "response time", "24/7", "help", "ban", "violation", "guideline"])) {
      return {
        html:
          "<p><strong>Creator Support &amp; Response Times:</strong></p>" +
          "<ul>" +
            "<li><strong>24/7 creator support</strong> with urgent WhatsApp response times <strong>under 2 hours</strong>.</li>" +
            "<li>Account safety guidance &amp; TikTok Community Guidelines help to reduce violation risks.</li>" +
            "<li>Social media management cover hours: PK/UAE 05:00&ndash;15:00 UTC, UK/EU 08:00&ndash;18:00 UTC, US 13:00&ndash;23:00 UTC.</li>" +
          "</ul>",
        actions: [
          { label: "WhatsApp Channel \u2197", href: KB.agency.whatsappChannel, solid: true },
          { label: "Email Support", href: "mailto:" + KB.agency.email },
        ],
        sources: [SRC.whatsapp, SRC.contact].filter(Boolean),
        followups: ["Contact & UK company details", "What is your brand deal commission and can I quit anytime?"],
      };
    }

    // 13. Careers
    if (hasAny(q, ["career", "careers", "job", "jobs", "hiring", "vacancy", "cv", "resume", "work with you"])) {
      return {
        html:
          "<p><strong>Open Roles on bossliveagency.com/careers/:</strong></p>" +
          "<ul>" + KB.careers.map(function (c) { return "<li>" + escapeHtml(c) + "</li>"; }).join("") + "</ul>" +
          "<p>Apply online with your CV/resume directly on the Careers page.</p>",
        actions: [{ label: "Apply at Careers \u2197", href: KB.agency.careersPage, solid: true }],
        sources: [SRC.careers].filter(Boolean),
        followups: ["Contact & UK company details", "Show creator testimonials & events"],
      };
    }

    // 14. Contact / legal / leadership / address / socials
    if (hasAny(q, ["contact", "email", "address", "office", "location", "where", "birmingham", "company", "vat", "legal", "owner", "founder", "boss naveed", "naveed", "who is boss", "social", "instagram", "tiktok", "youtube", "linkedin"])) {
      return {
        html:
          "<p><strong>" + escapeHtml(KB.agency.legalName) + "</strong> &mdash; led by <strong>" + escapeHtml(KB.agency.leader) + "</strong>.</p>" +
          "<ul>" +
            "<li><strong>Company No:</strong> " + escapeHtml(KB.agency.companyNumber) + " &middot; <strong>VAT:</strong> " + escapeHtml(KB.agency.vat) + "</li>" +
            "<li><strong>Address:</strong> " + escapeHtml(KB.agency.address) + "</li>" +
            "<li><strong>Email:</strong> " + escapeHtml(KB.agency.email) + "</li>" +
            "<li><strong>TikTok:</strong> @bossliveagency_uk &middot; <strong>Instagram/FB/X:</strong> @bossliveagency</li>" +
          "</ul>",
        actions: [
          { label: "Contact Us Form \u2197", href: KB.agency.contactForm, solid: true },
          { label: "WhatsApp Channel \u2197", href: KB.agency.whatsappChannel },
        ],
        sources: [SRC.contact, SRC.terms].filter(Boolean),
        followups: ["How fast is WhatsApp support?", "Show open careers & jobs"],
      };
    }

    // 15. Overview / Services
    if (hasAny(q, ["what do you do", "services", "about", "overview", "boss live", "who are you", "hi", "hello", "hey"])) {
      return {
        html:
          "<p>Led by <strong>Boss Naveed</strong>, <strong>BOSS LIVE AGENCY</strong> is an official TikTok LIVE Creator Network &amp; TikTok Ads partner operating across UK, USA, MENA, Europe, Pakistan &amp; 26 global regions.</p>" +
          "<ul>" +
            "<li><strong>TikTok LIVE Creator Management</strong> (free to join, coaching, events, 24/7 support)</li>" +
            "<li><strong>TikTok Agency Ad Accounts</strong> (no account fee, 55+ markets, no spend cap)</li>" +
            "<li><strong>TikTok Ads Services</strong>, <strong>Fulfillment</strong> (1k&ndash;50k shipments/mo) &amp; <strong>Growth Packages</strong></li>" +
            "<li><strong>6 Digital Marketing Services</strong> (Strategy, Web, Paid Media, Social, SEO, CRM)</li>" +
          "</ul>",
        actions: [
          { label: "Start Creator Pre-Check", action: "start_creator", solid: true },
          { label: "Start Brand Ad Inquiry", action: "start_brand" },
        ],
        sources: [SRC.home, SRC.liveCreators].filter(Boolean),
        followups: ["What are the benefits vs going LIVE solo?", "Tell me about TikTok Agency Ad Accounts and top-up"],
      };
    }

    // 16. Fallback
    return {
      html:
        "<p>I can answer any published detail from <strong>bossliveagency.com</strong> &mdash; try asking about:</p>" +
        "<ul>" +
          "<li>Joining as a creator &amp; regional TikTok apply links (mention your country!)</li>" +
          "<li><strong>With BOSS vs Going Solo</strong> perks, eligibility &amp; leaving safely</li>" +
          "<li><strong>TikTok Agency Ad Accounts</strong>, top-ups (Wise/Payoneer/Bank) &amp; suspension policy</li>" +
          "<li>Fulfillment, Digital Marketing services, testimonials, events &amp; careers</li>" +
        "</ul>",
      actions: [
        { label: "Start Creator Pre-Check", action: "start_creator", solid: true },
        { label: "Browse 26 Regions", action: "open_regions" },
      ],
      sources: [SRC.home, SRC.faqs].filter(Boolean),
      followups: ["What are the benefits vs going LIVE solo?", "I am in Dubai, how do I apply?"],
    };
  }

  /* ==========================================================================
     Accessible 3-Tab View Switcher (Assistant | Regions | Site Widget)
     ========================================================================== */
  var navTabs = Array.prototype.slice.call(document.querySelectorAll(".nav-tab[data-view]"));
  var panels = {
    assistant: document.getElementById("panel-assistant"),
    regions: document.getElementById("panel-regions"),
    widget: document.getElementById("panel-widget"),
  };

  function switchView(viewName, focusSearch) {
    navTabs.forEach(function (tab) {
      var active = tab.getAttribute("data-view") === viewName;
      tab.setAttribute("aria-selected", active ? "true" : "false");
    });
    Object.keys(panels).forEach(function (key) {
      if (panels[key]) panels[key].hidden = key !== viewName;
    });
    if (viewName === "regions" && focusSearch) {
      window.setTimeout(function () {
        var searchEl = document.getElementById("region-search");
        if (searchEl) searchEl.focus();
      }, 40);
    }
    window.scrollTo({ top: 0, behavior: "auto" });
  }

  navTabs.forEach(function (tab, idx) {
    tab.addEventListener("click", function () {
      switchView(tab.getAttribute("data-view"));
    });
    tab.addEventListener("keydown", function (e) {
      if (e.key === "ArrowRight" || e.key === "ArrowLeft") {
        e.preventDefault();
        var next = e.key === "ArrowRight" ? (idx + 1) % navTabs.length : (idx - 1 + navTabs.length) % navTabs.length;
        navTabs[next].focus();
        switchView(navTabs[next].getAttribute("data-view"));
      }
    });
  });

  var openRegionsBtn = document.getElementById("open-regions-btn");
  if (openRegionsBtn) {
    openRegionsBtn.addEventListener("click", function () {
      switchView("regions", true);
    });
  }

  /* ==========================================================================
     Main Editorial Assistant (View 1)
     ========================================================================== */
  var assistantShell = document.getElementById("assistant-shell");
  var threadEl = document.getElementById("chat-thread");
  var mainForm = document.getElementById("main-form");
  var mainInput = document.getElementById("main-input");
  var topbarReset = document.getElementById("topbar-reset");
  var mainIntake = null;

  function resizeTextarea() {
    if (!mainInput) return;
    if (window.CSS && CSS.supports && CSS.supports("field-sizing", "content")) return;
    mainInput.style.height = "auto";
    mainInput.style.height = Math.min(mainInput.scrollHeight, 150) + "px";
  }

  function enterChatMode() {
    if (!assistantShell.classList.contains("is-chatting")) {
      assistantShell.classList.add("is-chatting");
      threadEl.hidden = false;
      topbarReset.hidden = false;
    }
  }

  function scrollToLatest() {
    window.scrollTo({ top: document.documentElement.scrollHeight, behavior: "smooth" });
  }

  function sparkSvg(size) {
    return '<svg width="' + size + '" height="' + size + '" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M12 2l2.4 7.2L22 12l-7.6 2.8L12 22l-2.4-7.2L2 12l7.6-2.8L12 2z"/></svg>';
  }

  function appendUserTurn(text) {
    enterChatMode();
    var wrap = document.createElement("div");
    wrap.className = "turn-user";
    var pill = document.createElement("div");
    pill.className = "user-pill";
    pill.textContent = text;
    wrap.appendChild(pill);
    threadEl.appendChild(wrap);
    scrollToLatest();
  }

  function appendBotTurn(reply, statusText) {
    enterChatMode();
    var turn = document.createElement("article");
    turn.className = "turn-bot";

    var head = document.createElement("div");
    head.className = "bot-head";
    head.innerHTML =
      '<span class="boss-mark">' + sparkSvg(13) + "</span>" +
      '<span class="bot-name">BOSS AI</span>' +
      '<span class="bot-status">' + escapeHtml(statusText || "Verified \u00b7 bossliveagency.com") + "</span>";
    turn.appendChild(head);

    var body = document.createElement("div");
    body.className = "bot-body";
    body.innerHTML = reply.html;
    turn.appendChild(body);

    var hasFooter = (reply.actions && reply.actions.length) || (reply.sources && reply.sources.length) || (reply.followups && reply.followups.length);
    if (hasFooter) {
      var footer = document.createElement("div");
      footer.className = "bot-footer";

      if (reply.actions && reply.actions.length) {
        var actRow = document.createElement("div");
        actRow.className = "msg-actions";
        reply.actions.forEach(function (act) {
          if (act.href) {
            var a = document.createElement("a");
            a.className = "msg-link" + (act.solid ? " msg-link--solid" : "");
            a.href = act.href;
            a.target = "_blank";
            a.rel = "noopener";
            a.textContent = act.label;
            actRow.appendChild(a);
          } else if (act.action) {
            var b = document.createElement("button");
            b.type = "button";
            b.className = "msg-btn" + (act.solid ? " msg-btn--solid" : "");
            b.textContent = act.label;
            b.addEventListener("click", function () {
              handleAction(act.action);
            });
            actRow.appendChild(b);
          }
        });
        footer.appendChild(actRow);
      }

      if (reply.sources && reply.sources.length) {
        var srcRow = document.createElement("div");
        srcRow.className = "sources-row";
        var lbl = document.createElement("span");
        lbl.className = "sources-label";
        lbl.textContent = "Sources";
        srcRow.appendChild(lbl);
        reply.sources.forEach(function (src) {
          var s = document.createElement("a");
          s.className = "source-pill";
          s.href = src.href;
          s.target = "_blank";
          s.rel = "noopener";
          s.textContent = src.label + " \u2197";
          srcRow.appendChild(s);
        });
        footer.appendChild(srcRow);
      }

      if (reply.followups && reply.followups.length) {
        var fuRow = document.createElement("div");
        fuRow.className = "followups-row";
        reply.followups.forEach(function (prompt) {
          var fb = document.createElement("button");
          fb.type = "button";
          fb.className = "followup-chip";
          fb.textContent = "\u21b3 " + prompt;
          fb.addEventListener("click", function () {
            sendMain(prompt);
          });
          fuRow.appendChild(fb);
        });
        footer.appendChild(fuRow);
      }

      turn.appendChild(footer);
    }

    threadEl.appendChild(turn);
    scrollToLatest();
    return turn;
  }

  function handleAction(action) {
    if (action === "start_creator") {
      startMainIntake("creator");
    } else if (action === "start_brand") {
      startMainIntake("brand");
    } else if (action === "open_regions") {
      switchView("regions", true);
    }
  }

  function startMainIntake(type) {
    mainIntake = { type: type, step: 0, data: {} };
    if (type === "creator") {
      appendBotTurn(
        { html: "<p><strong>Creator Pre-Check (Demo)</strong> &mdash; Step 1 of 3</p><p>What is your <strong>full name</strong>?</p>" },
        "Guided intake"
      );
    } else {
      appendBotTurn(
        { html: "<p><strong>Brand / Ad Account Inquiry (Demo)</strong> &mdash; Step 1 of 3</p><p>What is your <strong>brand or business name</strong>?</p>" },
        "Guided intake"
      );
    }
    mainInput.focus();
  }

  function advanceMainIntake(text) {
    var step = mainIntake.step;
    if (mainIntake.type === "creator") {
      if (step === 0) {
        mainIntake.data.name = text;
        mainIntake.step = 1;
        appendBotTurn(
          { html: "<p>Nice to meet you, <strong>" + escapeHtml(text) + "</strong>! Step 2 of 3:</p><p>What is your <strong>TikTok @handle</strong>?</p>" },
          "Step 2 of 3"
        );
      } else if (step === 1) {
        mainIntake.data.handle = text;
        mainIntake.step = 2;
        appendBotTurn(
          { html: "<p>Got it. Step 3 of 3:</p><p>Which <strong>country</strong> are you streaming from?</p>" },
          "Step 3 of 3"
        );
      } else {
        mainIntake.data.country = text;
        var region = findRegion(text);
        var html =
          '<div class="mini-card">' +
            '<div class="mini-card-head">Creator Pre-Check Summary (Demo &mdash; Not Sent)</div>' +
            "<div><strong>Name:</strong> " + escapeHtml(mainIntake.data.name) + "</div>" +
            "<div><strong>TikTok:</strong> " + escapeHtml(mainIntake.data.handle) + "</div>" +
            "<div><strong>Country:</strong> " + escapeHtml(mainIntake.data.country) + (region ? " &rarr; <strong>" + escapeHtml(region.code) + "</strong>" : "") + "</div>" +
          "</div>" +
          "<p>" + (region && region.url
            ? "Your region has an <strong>official direct TikTok apply link</strong> ready below:"
            : "Submit directly through Boss Live Agency's Contact Us form:") + "</p>";
        var actions = [
          region && region.url
            ? { label: "Official TikTok Apply (" + region.code + ") \u2197", href: region.url, solid: true }
            : { label: "Open Contact Us Form \u2197", href: KB.agency.contactForm, solid: true },
          { label: "WhatsApp Channel \u2197", href: KB.agency.whatsappChannel },
        ];
        var sources = [SRC.regions, region && region.url ? { label: "TikTok Invite (" + region.code + ")", href: region.url } : SRC.contact].filter(Boolean);
        mainIntake = null;
        appendBotTurn({ html: html, actions: actions, sources: sources }, "Pre-check complete");
      }
    } else {
      if (step === 0) {
        mainIntake.data.brand = text;
        mainIntake.step = 1;
        appendBotTurn(
          { html: "<p>Great! Step 2 of 3 for <strong>" + escapeHtml(text) + "</strong>:</p><p>What do you need &mdash; a <strong>TikTok Agency Ad Account</strong>, <strong>Ads Management</strong>, or <strong>Fulfillment</strong>?</p>" },
          "Step 2 of 3"
        );
      } else if (step === 1) {
        mainIntake.data.need = text;
        mainIntake.step = 2;
        appendBotTurn(
          { html: "<p>Step 3 of 3:</p><p>Which <strong>country / market</strong> are you targeting or shipping in?</p>" },
          "Step 3 of 3"
        );
      } else {
        mainIntake.data.market = text;
        var htmlB =
          '<div class="mini-card">' +
            '<div class="mini-card-head">Brand Inquiry Summary (Demo &mdash; Not Sent)</div>' +
            "<div><strong>Brand:</strong> " + escapeHtml(mainIntake.data.brand) + "</div>" +
            "<div><strong>Service:</strong> " + escapeHtml(mainIntake.data.need) + "</div>" +
            "<div><strong>Market:</strong> " + escapeHtml(mainIntake.data.market) + "</div>" +
          "</div>" +
          "<p>Top-ups support <strong>Wise, Payoneer, and Bank Transfer</strong> with zero agency ad account fee. Send this directly on the Contact Us form (Ad Account Services tab):</p>";
        mainIntake = null;
        appendBotTurn(
          {
            html: htmlB,
            actions: [
              { label: "Open Ad Account Form \u2197", href: KB.agency.contactForm, solid: true },
              { label: "Fulfillment Page \u2197", href: KB.agency.fulfillmentPage },
            ],
            sources: [SRC.adAccount, SRC.contact].filter(Boolean),
          },
          "Summary ready"
        );
      }
    }
  }

  function sendMain(raw) {
    var text = (raw || "").trim();
    if (!text) return;

    switchView("assistant");
    mainInput.value = "";
    resizeTextarea();

    if (text === "Start Creator Pre-Check") {
      appendUserTurn(text);
      startMainIntake("creator");
      return;
    }
    if (text === "Start Brand Ad Inquiry") {
      appendUserTurn(text);
      startMainIntake("brand");
      return;
    }

    appendUserTurn(text);

    if (mainIntake) {
      advanceMainIntake(text);
      return;
    }

    var typingTurn = appendBotTurn(
      { html: '<div class="typing" aria-label="Thinking"><span></span><span></span><span></span></div>' },
      "Checking bossliveagency.com"
    );

    window.setTimeout(function () {
      if (typingTurn.parentNode) typingTurn.parentNode.removeChild(typingTurn);
      var reply = answerQuery(text);
      if (reply) {
        var count = reply.sources ? reply.sources.length : 1;
        appendBotTurn(reply, "Verified \u00b7 " + count + (count === 1 ? " source" : " sources"));
      }
    }, 240);
  }

  function resetMain() {
    mainIntake = null;
    threadEl.innerHTML = "";
    threadEl.hidden = true;
    topbarReset.hidden = true;
    assistantShell.classList.remove("is-chatting");
    mainInput.value = "";
    resizeTextarea();
    mainInput.focus();
  }

  mainForm.addEventListener("submit", function (e) {
    e.preventDefault();
    sendMain(mainInput.value);
  });

  mainInput.addEventListener("keydown", function (e) {
    if (e.key === "Enter" && !e.shiftKey) {
      e.preventDefault();
      sendMain(mainInput.value);
    }
  });

  mainInput.addEventListener("input", resizeTextarea);
  topbarReset.addEventListener("click", resetMain);

  // Bind all quick-prompt buttons (composer chips & 2x2 bento cards)
  Array.prototype.slice.call(document.querySelectorAll("[data-quick]")).forEach(function (btn) {
    btn.addEventListener("click", function () {
      sendMain(btn.getAttribute("data-quick"));
    });
  });

  /* ==========================================================================
     Searchable 26-Region Directory (View 2)
     ========================================================================== */
  var regionSearch = document.getElementById("region-search");
  var regionGrid = document.getElementById("region-grid");
  var regionCount = document.getElementById("region-count");
  var filterBtns = Array.prototype.slice.call(document.querySelectorAll("[data-region-filter]"));
  var currentFilter = "all";

  function renderRegions() {
    var q = norm(regionSearch ? regionSearch.value : "");
    var matches = KB.regions.filter(function (r) {
      if (currentFilter === "direct" && !r.url) return false;
      if (currentFilter === "form" && r.url) return false;
      if (!q) return true;
      var haystack = norm(r.code + " " + r.name + " " + r.countries + " " + r.keywords.join(" "));
      return haystack.indexOf(q) !== -1;
    });

    if (regionCount) {
      regionCount.textContent = "Showing " + matches.length + " of " + KB.regions.length + " regions";
    }

    if (!matches.length) {
      regionGrid.innerHTML =
        '<div class="empty-state">No regions matched <strong>&ldquo;' + escapeHtml(regionSearch.value) + '&rdquo;</strong>. Try searching another country or contact the team directly via <a href="' + KB.agency.contactForm + '" target="_blank" rel="noopener" style="color:var(--lime);text-decoration:underline;">bossliveagency.com/contact-us/</a>.</div>';
      return;
    }

    regionGrid.innerHTML = "";
    matches.forEach(function (r) {
      var card = document.createElement("article");
      card.className = "region-card";
      card.innerHTML =
        '<div class="region-card-top">' +
          '<span class="region-code">' + escapeHtml(r.code) + "</span>" +
          '<span class="region-badge ' + (r.url ? "region-badge--direct" : "region-badge--form") + '">' +
            (r.url ? "Direct TikTok Link" : "Contact Form") +
          "</span>" +
        "</div>" +
        "<h3>" + escapeHtml(r.name) + "</h3>" +
        '<p class="region-countries">' + escapeHtml(r.countries) + "</p>" +
        '<div class="region-card-actions">' +
          (r.url
            ? '<a class="region-btn-primary" href="' + r.url + '" target="_blank" rel="noopener">Apply on TikTok \u2197</a>'
            : '<a class="region-btn-secondary" href="' + KB.agency.contactForm + '" target="_blank" rel="noopener">Contact Form \u2197</a>') +
          '<button type="button" class="region-btn-ask">Ask AI</button>' +
        "</div>";

      var askBtn = card.querySelector(".region-btn-ask");
      askBtn.addEventListener("click", function () {
        sendMain("I am in " + r.name + ", how do I apply?");
      });

      regionGrid.appendChild(card);
    });
  }

  if (regionSearch) {
    regionSearch.addEventListener("input", renderRegions);
  }
  filterBtns.forEach(function (btn) {
    btn.addEventListener("click", function () {
      filterBtns.forEach(function (b) { b.classList.remove("is-active"); });
      btn.classList.add("is-active");
      currentFilter = btn.getAttribute("data-region-filter");
      renderRegions();
    });
  });
  renderRegions();

  /* ==========================================================================
     Interactive Floating Widget Preview (View 3)
     ========================================================================== */
  var embedWidget = document.getElementById("embed-widget");
  var embedFab = document.getElementById("embed-fab");
  var widgetCollapse = document.getElementById("widget-collapse");
  var widgetReset = document.getElementById("widget-reset");
  var widgetMessages = document.getElementById("widget-messages");
  var widgetForm = document.getElementById("widget-form");
  var widgetInput = document.getElementById("widget-input");
  var widgetStarters = document.getElementById("widget-starters");

  function appendWidgetMsg(role, html, actions) {
    var div = document.createElement("div");
    div.className = role === "user" ? "embed-msg-user" : "embed-msg-bot";
    div.innerHTML = html;

    if (role === "bot" && actions && actions.length) {
      var actRow = document.createElement("div");
      actRow.className = "msg-actions";
      actions.slice(0, 2).forEach(function (act) {
        if (act.href) {
          var a = document.createElement("a");
          a.className = "msg-link" + (act.solid ? " msg-link--solid" : "");
          a.href = act.href;
          a.target = "_blank";
          a.rel = "noopener";
          a.textContent = act.label;
          actRow.appendChild(a);
        }
      });
      if (actRow.children.length) div.appendChild(actRow);
    }

    widgetMessages.appendChild(div);
    widgetMessages.scrollTop = widgetMessages.scrollHeight;
  }

  function resetWidget() {
    widgetMessages.innerHTML = "";
    appendWidgetMsg(
      "bot",
      "<p><strong>Hi! I'm BOSS AI.</strong> Ask me about joining TikTok LIVE, your country's apply link, Agency Ad Accounts, or fees.</p>"
    );
  }

  function sendWidget(raw) {
    var text = (raw || "").trim();
    if (!text) return;
    widgetInput.value = "";
    appendWidgetMsg("user", escapeHtml(text));
    var reply = answerQuery(text);
    if (reply) appendWidgetMsg("bot", reply.html, reply.actions);
  }

  if (widgetForm) {
    widgetForm.addEventListener("submit", function (e) {
      e.preventDefault();
      sendWidget(widgetInput.value);
    });
  }
  if (widgetReset) widgetReset.addEventListener("click", resetWidget);
  if (widgetCollapse) {
    widgetCollapse.addEventListener("click", function () {
      embedWidget.hidden = true;
      embedFab.hidden = false;
      embedFab.setAttribute("aria-expanded", "false");
      embedFab.focus();
    });
  }
  if (embedFab) {
    embedFab.addEventListener("click", function () {
      embedWidget.hidden = false;
      embedFab.hidden = true;
      embedFab.setAttribute("aria-expanded", "true");
      widgetInput.focus();
    });
  }
  if (widgetStarters) {
    Array.prototype.slice.call(widgetStarters.querySelectorAll("[data-widget-q]")).forEach(function (btn) {
      btn.addEventListener("click", function () {
        sendWidget(btn.getAttribute("data-widget-q"));
      });
    });
  }
  resetWidget();

  /* Copy embed snippet button */
  var copyBtn = document.getElementById("copy-snippet-btn");
  var snippetEl = document.getElementById("embed-snippet");
  if (copyBtn && snippetEl) {
    copyBtn.addEventListener("click", function () {
      var code = snippetEl.textContent || "";
      var done = function () {
        copyBtn.textContent = "Copied \u2713";
        copyBtn.classList.add("is-copied");
        window.setTimeout(function () {
          copyBtn.textContent = "Copy snippet";
          copyBtn.classList.remove("is-copied");
        }, 1800);
      };
      if (navigator.clipboard && navigator.clipboard.writeText) {
        navigator.clipboard.writeText(code).then(done).catch(done);
      } else {
        done();
      }
    });
  }
})();
