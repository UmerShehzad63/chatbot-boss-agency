(function () {
  "use strict";

  var KB = window.BOSS_KNOWLEDGE;
  if (!KB) return;

  var SRC = KB.sources || {};

  /* ==========================================================================
     Normalization & Lightweight Typo Tolerance
     ========================================================================== */
  function norm(s) {
    var out = (s || "")
      .toLowerCase()
      .replace(/[\u00e1\u00e0\u00e4]/g, "a")
      .replace(/[\u00e9\u00e8\u00eb]/g, "e")
      .replace(/[\u00ed\u00ec\u00ef]/g, "i")
      .replace(/[\u00f3\u00f6\u0151\u00f2]/g, "o")
      .replace(/[\u00fa\u00fc\u0171\u00f9]/g, "u")
      .replace(/[\u2018\u2019']/g, "")
      .replace(/[^a-z0-9\s+@.-]/g, " ")
      .replace(/\s+/g, " ")
      .trim();

    // Expand common contractions & fused words
    out = out
      .replace(/\bincharge\b/g, "in charge")
      .replace(/\btik tok\b/g, "tiktok")
      .replace(/\btopup\b/g, "top up")
      .replace(/\bsignup\b/g, "sign up")
      .replace(/\bwhats\b/g, "what is")
      .replace(/\bwhos\b/g, "who is")
      .replace(/\bim\b/g, "i am")
      .replace(/\bdont\b/g, "do not")
      .replace(/\bcant\b/g, "can not")
      .replace(/\bwanna\b/g, "want to")
      .replace(/\bgonna\b/g, "going to")
      .replace(/\bplz\b|\bpls\b/g, "please")
      .replace(/\bu\b/g, "you")
      .replace(/\br\b/g, "are");

    return out.replace(/\s+/g, " ").trim();
  }

  function escapeHtml(str) {
    return String(str || "").replace(/[&<>"']/g, function (c) {
      return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c];
    });
  }

  /* Returns true if strings differ by <= 1 edit (insert, delete, substitute, adjacent swap) */
  function editDistance1(a, b) {
    if (a === b) return true;
    var la = a.length;
    var lb = b.length;
    if (Math.abs(la - lb) > 1) return false;

    if (la === lb) {
      var diffs = [];
      for (var i = 0; i < la; i++) {
        if (a.charCodeAt(i) !== b.charCodeAt(i)) diffs.push(i);
        if (diffs.length > 2) return false;
      }
      if (diffs.length === 1) return true;
      if (diffs.length === 2 && diffs[1] === diffs[0] + 1) {
        return a[diffs[0]] === b[diffs[1]] && a[diffs[1]] === b[diffs[0]];
      }
      return false;
    }

    var shortS = la < lb ? a : b;
    var longS = la < lb ? b : a;
    var si = 0;
    var li = 0;
    var skipped = false;
    while (si < shortS.length && li < longS.length) {
      if (shortS.charCodeAt(si) === longS.charCodeAt(li)) {
        si++;
        li++;
      } else {
        if (skipped) return false;
        skipped = true;
        li++;
      }
    }
    return true;
  }

  function tokenize(q) {
    return q ? q.split(" ").filter(Boolean) : [];
  }

  function hasAny(q, list) {
    var tokens = tokenize(q);
    return list.some(function (rawTerm) {
      var term = norm(rawTerm);
      if (!term) return false;
      if (term.indexOf(" ") !== -1) {
        return q.indexOf(term) !== -1;
      }
      var re = new RegExp("\\b" + term.replace(/[.*+?^${}()|[\]\\]/g, "\\$&") + "\\b");
      if (re.test(q)) return true;
      // Lightweight typo tolerance for single words length >= 5
      if (term.length >= 5) {
        for (var i = 0; i < tokens.length; i++) {
          if (tokens[i].length >= 4 && editDistance1(tokens[i], term)) {
            return true;
          }
        }
      }
      return false;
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

  function createContext() {
    return { lastTopic: null, lastRegion: null, lastOffer: null, turnCount: 0 };
  }

  function regionCard(region, ctx) {
    ctx.lastTopic = "region";
    ctx.lastRegion = region;
    ctx.lastOffer = "start_creator";

    var actions = [];
    if (region.url) {
      actions.push({ label: "Apply on TikTok (" + region.code + ") \u2197", href: region.url, solid: true });
    } else {
      actions.push({ label: "Apply via Contact Form \u2197", href: KB.agency.contactForm, solid: true });
    }
    actions.push({ label: "Browse All 26 Regions", action: "open_regions" });

    var intro = region.url
      ? "<p>You're in luck &mdash; <strong>" + escapeHtml(region.name) + " (" + escapeHtml(region.code) + ")</strong> has an active direct TikTok apply link.</p>"
      : "<p><strong>" + escapeHtml(region.name) + " (" + escapeHtml(region.code) + ")</strong> is covered by BOSS LIVE AGENCY, and onboarding goes through their Contact Us form right now.</p>";

    return {
      html:
        intro +
        '<div class="mini-card">' +
          '<div class="mini-card-head">' + escapeHtml(region.code) + " &middot; " + (region.url ? "Direct TikTok Link Active" : "Contact Form Onboarding") + "</div>" +
          "<div><strong>Covered areas:</strong> " + escapeHtml(region.countries) + "</div>" +
          (region.url
            ? "<div>Tap the link below to apply directly to Boss Live Agency on TikTok &mdash; no manual invitation code needed.</div>"
            : "<div>No standalone TikTok short-link is published for this region yet, so submit via Contact Us and the team will route you directly.</div>") +
        "</div>" +
        "<p>Want to run a quick 3-step Creator Pre-Check while you're here? Just say <strong>yes</strong>.</p>",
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

  function answerQuery(raw, ctx) {
    if (!ctx) ctx = createContext();
    var q = norm(raw);
    if (!q) return null;
    ctx.turnCount += 1;

    var tokens = tokenize(q);
    var isShort = tokens.length <= 5;

    // ------------------------------------------------------------------
    // A. Pure Greetings & Small Talk (short messages only so "hi I am in Dubai" routes to Dubai)
    // ------------------------------------------------------------------
    var greetingOnlyRe = /^(hi|hello|hey|yo|sup|salam|assalam|assalamualaikum|salaam|good morning|good afternoon|good evening|how are you|how r you|how are ya|what is up|whats up|anyone there|heya)(\s+(there|boss|ai|bot|team|bro|mate|friend|all))?$/;
    if (greetingOnlyRe.test(q)) {
      ctx.lastTopic = "greeting";
      ctx.lastOffer = "start_creator";
      return {
        html:
          "<p>Hey! I'm <strong>BOSS AI</strong> &mdash; happy to help with anything about BOSS LIVE AGENCY.</p>" +
          "<p>Are you looking to join as a <strong>TikTok LIVE creator</strong>, or are you a <strong>brand</strong> interested in Agency Ad Accounts or fulfillment?</p>",
        actions: [
          { label: "Start Creator Pre-Check", action: "start_creator", solid: true },
          { label: "Start Brand Ad Inquiry", action: "start_brand" },
        ],
        sources: [SRC.home].filter(Boolean),
        followups: ["Who is in charge of the agency?", "What are the benefits vs going LIVE solo?"],
        status: "BOSS AI \u00b7 Ready to help",
      };
    }

    // ------------------------------------------------------------------
    // B. Thanks, Acknowledgements & Goodbyes
    // ------------------------------------------------------------------
    if (isShort && hasAny(q, ["thanks", "thank you", "thx", "ty", "appreciate", "cheers", "much appreciated"])) {
      var tail = ctx.lastTopic === "region" && ctx.lastRegion
        ? " Good luck applying in <strong>" + escapeHtml(ctx.lastRegion.code) + "</strong> &mdash; reach out on WhatsApp if anything comes up!"
        : " Whenever you're ready, you can check your country's apply link or run a quick Creator Pre-Check right here.";
      return {
        html: "<p>Anytime!" + tail + "</p>",
        actions: [
          { label: "Start Creator Pre-Check", action: "start_creator" },
          { label: "WhatsApp Channel \u2197", href: KB.agency.whatsappChannel },
        ],
        sources: [],
        followups: ["Contact & UK company details", "Browse 26 Regions"],
        status: "Always happy to help",
      };
    }

    if (isShort && hasAny(q, ["bye", "goodbye", "see ya", "see you", "cya", "take care"])) {
      return {
        html: "<p>Catch you later! If you need the direct TikTok apply link or Boss Live's WhatsApp channel anytime, just drop back in.</p>",
        actions: [{ label: "WhatsApp Channel \u2197", href: KB.agency.whatsappChannel }],
        sources: [],
        followups: [],
        status: "See you soon",
      };
    }

    if (/^(cool|awesome|great|nice|got it|makes sense|perfect|sweet|sounds good|alright|good to know|ohh+|oh nice|oh ok|ah ok)(\s+thanks|\s+thank you)?$/.test(q)) {
      var nudge = ctx.lastOffer === "start_brand"
        ? "Want to run a quick Brand Ad Inquiry, or ask anything else?"
        : "Want me to check your country's apply link or start a quick Creator Pre-Check?";
      return {
        html: "<p>Glad that helps! " + nudge + "</p>",
        actions: ctx.lastOffer === "start_brand"
          ? [{ label: "Start Brand Ad Inquiry", action: "start_brand", solid: true }]
          : [{ label: "Start Creator Pre-Check", action: "start_creator", solid: true }, { label: "Browse 26 Regions", action: "open_regions" }],
        sources: [],
        followups: ["Who is in charge of the agency?", "Is this legit or what's the catch?"],
        status: "Following along",
      };
    }

    // ------------------------------------------------------------------
    // C. Context-Aware Affirmatives & "Tell me more" Follow-Ups
    // ------------------------------------------------------------------
    if (/^(yes|yeah|yep|yup|sure|ok|okay|lets do it|go ahead|please do|yes please)$/.test(q) && ctx.lastOffer) {
      if (ctx.lastOffer === "start_brand") {
        ctx.lastOffer = null;
        return { triggerIntake: "brand" };
      }
      if (ctx.lastOffer === "start_creator") {
        ctx.lastOffer = null;
        return { triggerIntake: "creator" };
      }
    }

    if (hasAny(q, ["tell me more", "more info", "more details", "elaborate", "explain more", "what else", "go on"]) || q === "more" || q === "and") {
      if (ctx.lastTopic === "leadership" || ctx.lastTopic === "trust") {
        ctx.lastTopic = "contact";
        return {
          html:
            "<p>Here are the full company and contact details behind <strong>" + escapeHtml(KB.agency.leader) + "</strong>'s team:</p>" +
            "<ul>" +
              "<li><strong>Legal Entity:</strong> " + escapeHtml(KB.agency.legalName) + "</li>" +
              "<li><strong>UK Company No:</strong> " + escapeHtml(KB.agency.companyNumber) + " &middot; <strong>VAT:</strong> " + escapeHtml(KB.agency.vat) + "</li>" +
              "<li><strong>Headquarters:</strong> " + escapeHtml(KB.agency.address) + "</li>" +
              "<li><strong>Email:</strong> " + escapeHtml(KB.agency.email) + "</li>" +
              "<li><strong>Support:</strong> 24/7 creator support with urgent WhatsApp replies under 2 hours</li>" +
            "</ul>" +
            "<p>Their active socials are <strong>@bossliveagency_uk</strong> (TikTok) and <strong>@bossliveagency</strong> (Instagram, Facebook, X).</p>",
          actions: [
            { label: "Contact Us Form \u2197", href: KB.agency.contactForm, solid: true },
            { label: "WhatsApp Channel \u2197", href: KB.agency.whatsappChannel },
          ],
          sources: [SRC.contact, SRC.terms].filter(Boolean),
          followups: ["Is it free to join & what are the requirements?", "What are the benefits vs going LIVE solo?"],
          status: "Expanded \u00b7 Company details",
        };
      }
      if (ctx.lastTopic === "adAccounts") {
        ctx.lastTopic = "suspension";
        return {
          html:
            "<p>Good question &mdash; a couple of extra details worth knowing before you fund an agency ad account:</p>" +
            "<ul>" +
              "<li><strong>No spend cap &amp; all features unlocked:</strong> You can target 55+ markets and self top-up via Wise, Payoneer, or Bank Transfer.</li>" +
              "<li><strong>Free bonus:</strong> They include a free Dropshipping Course with the account.</li>" +
              "<li><strong>Important suspension rule:</strong> If an ad violates TikTok's policies and TikTok closes the account, <strong>funds in that account are frozen</strong>. For eligible cases, Boss Live helps with faster appeals and unspent balance reallocation.</li>" +
            "</ul>",
          actions: [
            { label: "Start Brand Ad Inquiry", action: "start_brand", solid: true },
            { label: "Ad Account Page \u2197", href: KB.agency.adAccountPage },
          ],
          sources: [SRC.adAccount, SRC.terms].filter(Boolean),
          followups: ["Fulfillment by Boss Ads Agency", "Digital marketing & web design services"],
          status: "Expanded \u00b7 Ad Account policy",
        };
      }
      if (ctx.lastTopic === "comparison" || ctx.lastTopic === "eligibility" || ctx.lastTopic === "region") {
        ctx.lastTopic = "commission";
        return {
          html:
            "<p>Beyond the headline perks, here's how money and contracts actually work:</p>" +
            "<ul>" +
              "<li><strong>Zero joining fee</strong> for TikTok LIVE creators, and your account always stays yours.</li>" +
              "<li><strong>Brand deal commission:</strong> 10% to 50% only on agency-facilitated sponsorships &mdash; paid within <strong>30 days</strong> of cleared funds (14-day dispute window).</li>" +
              "<li><strong>Leaving safely:</strong> You can quit anytime safely; formal contracts just ask for <strong>30 days' written notice</strong>.</li>" +
            "</ul>",
          actions: [
            { label: "Start Creator Pre-Check", action: "start_creator", solid: true },
            { label: "Read Terms \u2197", href: KB.agency.termsPage },
          ],
          sources: [SRC.terms, SRC.faqs].filter(Boolean),
          followups: ["How fast is WhatsApp support?", "Browse 26 Regions"],
          status: "Expanded \u00b7 Terms & payouts",
        };
      }
    }

    if (hasAny(q, ["how do i pay", "payment method", "payment methods", "how to pay", "how to top up"]) && ctx.lastTopic === "adAccounts") {
      return {
        html: "<p>For TikTok Agency Ad Accounts, you can top up using <strong>Wise</strong>, <strong>Payoneer</strong>, or <strong>Bank Transfer</strong> &mdash; with zero agency setup fee. Instant top-ups use the agency's open-market rate.</p>",
        actions: [{ label: "Start Brand Ad Inquiry", action: "start_brand", solid: true }],
        sources: [SRC.adAccount].filter(Boolean),
        followups: ["What happens if an ad account gets suspended?"],
        status: "Ad Account top-ups",
      };
    }

    // ------------------------------------------------------------------
    // D. Leadership / Who Is In Charge (must run before generic contact!)
    // ------------------------------------------------------------------
    if (hasAny(q, ["in charge", "who runs", "who owns", "who leads", "who is the boss", "who is boss", "owner", "founder", "ceo", "head of", "director", "leader", "boss naveed", "naveed", "behind this", "who manages"])) {
      ctx.lastTopic = "leadership";
      ctx.lastOffer = "start_creator";
      return {
        html:
          "<p><strong>BOSS LIVE AGENCY</strong> is led by <strong>" + escapeHtml(KB.agency.leader) + "</strong>.</p>" +
          "<p>Officially, it operates under <strong>" + escapeHtml(KB.agency.legalName) + "</strong> (UK Company No. <code>" + escapeHtml(KB.agency.companyNumber) + "</code>), headquartered at Morgan Reach House in Birmingham, England.</p>" +
          "<p>Want me to share their full contact details and WhatsApp channel, or tell you more about what they do?</p>",
        actions: [
          { label: "Contact Us Form \u2197", href: KB.agency.contactForm, solid: true },
          { label: "WhatsApp Channel \u2197", href: KB.agency.whatsappChannel },
        ],
        sources: [SRC.home, SRC.terms].filter(Boolean),
        followups: ["Tell me more", "Is this legit or what's the catch?"],
        status: "Leadership \u00b7 Verified",
      };
    }

    // ------------------------------------------------------------------
    // E. Legitimacy / Trust / Scam / "What's the catch?"
    // ------------------------------------------------------------------
    if (hasAny(q, ["legit", "legitimate", "scam", "fake", "real", "trust", "trustworthy", "catch", "safe to join", "is it safe", "official", "verified"])) {
      ctx.lastTopic = "trust";
      ctx.lastOffer = "start_creator";
      return {
        html:
          "<p>Fair question &mdash; here's what's publicly verifiable about <strong>BOSS LIVE AGENCY</strong>:</p>" +
          "<ul>" +
            "<li><strong>Registered UK company:</strong> " + escapeHtml(KB.agency.legalName) + " (Co. <code>" + escapeHtml(KB.agency.companyNumber) + "</code>, VAT <code>" + escapeHtml(KB.agency.vat) + "</code>) in Birmingham, UK.</li>" +
            "<li><strong>Official TikTok partner:</strong> 1,000+ managed creators across 26 global regions with 18 direct TikTok invitation links.</li>" +
            "<li><strong>What's the catch?</strong> Joining as a LIVE creator is <strong>free (&pound;0)</strong> and your TikTok account stays yours &mdash; you can leave safely anytime. They earn from a <strong>10%&ndash;50% commission</strong> on agency-facilitated brand deals (plus B2B ad accounts &amp; fulfillment services).</li>" +
          "</ul>",
        actions: [
          { label: "Read Terms \u2197", href: KB.agency.termsPage, solid: true },
          { label: "Success Stories \u2197", href: KB.agency.successStoriesPage },
        ],
        sources: [SRC.terms, SRC.successStories].filter(Boolean),
        followups: ["Tell me more", "What are the benefits vs going LIVE solo?"],
        status: "Verified \u00b7 UK registered",
      };
    }

    // ------------------------------------------------------------------
    // F. Bot Identity / Capabilities
    // ------------------------------------------------------------------
    if (hasAny(q, ["are you a bot", "are you human", "are you ai", "who are you", "who made you", "who built you", "what can you do"])) {
      ctx.lastTopic = "identity";
      return {
        html:
          "<p>I'm <strong>BOSS AI</strong> &mdash; an interactive demo assistant built by Zen Automation using verified information from <strong>bossliveagency.com</strong>.</p>" +
          "<p>You can talk to me normally! Ask who runs the agency, check if your country has a direct TikTok apply link, compare perks vs going solo, or ask about Agency Ad Accounts, pricing, and quitting safely.</p>",
        actions: [
          { label: "Start Creator Pre-Check", action: "start_creator", solid: true },
          { label: "Browse 26 Regions", action: "open_regions" },
        ],
        sources: [SRC.home].filter(Boolean),
        followups: ["Who is in charge of the agency?", "What are the benefits vs going LIVE solo?"],
        status: "AI Assistant",
      };
    }

    // ------------------------------------------------------------------
    // G. Comparison / benefits vs solo
    // ------------------------------------------------------------------
    if (hasAny(q, ["without boss", "with boss", "solo", "compare", "comparison", "why join", "benefits", "why choose boss", "other agencies"])) {
      ctx.lastTopic = "comparison";
      ctx.lastOffer = "start_creator";
      return {
        html:
          "<p>Going LIVE solo still lets you earn from gifts, sure &mdash; here's what actually changes once you're inside <strong>BOSS LIVE AGENCY</strong>:</p>" +
          comparisonHtml() +
          "<p>On top of that, you get <strong>24/7 support</strong> (urgent WhatsApp replies under 2 hours), guideline safety help, and tournaments like the Live Star Tournament.</p>",
        actions: [
          { label: "Start Creator Pre-Check", action: "start_creator", solid: true },
          { label: "Browse 26 Regions", action: "open_regions" },
        ],
        sources: [SRC.liveCreators, SRC.faqs].filter(Boolean),
        followups: ["Is it free to join & what are the requirements?", "I am in Dubai, how do I apply?"],
        status: "Verified \u00b7 2 sources",
      };
    }

    // ------------------------------------------------------------------
    // H. Ad account suspension / frozen funds / refund policy
    // ------------------------------------------------------------------
    if (hasAny(q, ["suspended", "suspension", "frozen", "freeze", "refund", "banned ad", "policy violation"])) {
      ctx.lastTopic = "suspension";
      ctx.lastOffer = "start_brand";
      return {
        html:
          "<p>Here's the honest policy on ad account suspensions:</p>" +
          "<ul>" +
            "<li>If an ad violates TikTok's policies and TikTok closes the account, <strong>funds in that ad account are frozen</strong>.</li>" +
            "<li>For eligible situations, Boss Live Agency gives you 24/7 priority live TikTok support, faster appeal/review handling, and <strong>unspent balance reallocation</strong> to a fresh account.</li>" +
          "</ul>",
        actions: [
          { label: "Start Brand Ad Inquiry", action: "start_brand", solid: true },
          { label: "Ad Account Page \u2197", href: KB.agency.adAccountPage },
        ],
        sources: [SRC.adAccount, SRC.terms].filter(Boolean),
        followups: ["Tell me about TikTok Agency Ad Accounts and top-up", "Fulfillment by Boss Ads Agency"],
        status: "Verified \u00b7 Policy note",
      };
    }

    // ------------------------------------------------------------------
    // I. TikTok Agency Ad Accounts & top-up
    // ------------------------------------------------------------------
    if (hasAny(q, ["ad account", "agency ad", "top up", "top-up", "wise", "payoneer", "bank transfer", "spend cap", "dropshipping course"])) {
      ctx.lastTopic = "adAccounts";
      ctx.lastOffer = "start_brand";
      return {
        html:
          "<p>Their <strong>TikTok Partner Agency Ad Accounts</strong> come with <strong>zero setup/account fee</strong> and unlock the full ad stack:</p>" +
          "<ul>" +
            "<li>Target <strong>55+ global markets</strong> (US, UK, EU, CA &amp; more) with <strong>no spending cap</strong>.</li>" +
            "<li>Self top-up via <strong>Wise, Payoneer, or Bank Transfer</strong> (instant top-ups use the open-market rate).</li>" +
            "<li>All ad features unlocked, 24/7 priority TikTok support, faster appeals &amp; a <strong>free Dropshipping Course</strong>.</li>" +
          "</ul>" +
          "<p>Want to hear about the suspension policy too, or kick off a quick Brand Ad Inquiry?</p>",
        actions: [
          { label: "Start Brand Ad Inquiry", action: "start_brand", solid: true },
          { label: "Official Ad Account Page \u2197", href: KB.agency.adAccountPage },
        ],
        sources: [SRC.adAccount, SRC.adsServices].filter(Boolean),
        followups: ["Tell me more", "Fulfillment by Boss Ads Agency"],
        status: "Verified \u00b7 2 sources",
      };
    }

    // ------------------------------------------------------------------
    // J. Region / Country check (all 26 published regions)
    // ------------------------------------------------------------------
    var detectedRegion = findRegion(raw);
    if (detectedRegion) {
      return regionCard(detectedRegion, ctx);
    }

    // J2. Pakistan (explicitly referenced via PK/UAE support hours, no standalone short-link on /our-regions/)
    if (hasAny(q, ["pakistan", "lahore", "karachi", "islamabad", "rawalpindi", "peshawar", "multan", "faisalabad", "pk"])) {
      ctx.lastTopic = "region";
      ctx.lastOffer = "start_creator";
      return {
        html:
          "<p>Yes, Boss Live Agency works closely with creators in <strong>Pakistan</strong> &mdash; their site even lists dedicated <strong>PK/UAE support hours (05:00&ndash;15:00 UTC)</strong>!</p>" +
          "<p>Pakistan doesn't currently have a standalone TikTok short-link published on <code>/our-regions/</code>, so the fastest way to apply is through their <strong>Contact Us form</strong> or <strong>WhatsApp channel</strong> and the team will onboard you directly.</p>",
        actions: [
          { label: "Contact Us Form \u2197", href: KB.agency.contactForm, solid: true },
          { label: "WhatsApp Channel \u2197", href: KB.agency.whatsappChannel },
        ],
        sources: [SRC.regions, SRC.contact].filter(Boolean),
        followups: ["Is it free to join & what are the requirements?", "What are the benefits vs going LIVE solo?"],
        status: "Region check \u00b7 Pakistan",
      };
    }

    // J3. Other common unlisted countries
    var unlistedCountries = ["canada", "india", "bangladesh", "nigeria", "south africa", "kenya", "ghana", "singapore", "hong kong", "china", "russia", "belgium", "czech", "hungary"];
    if (hasAny(q, unlistedCountries)) {
      ctx.lastTopic = "region";
      ctx.lastOffer = "start_creator";
      return {
        html:
          "<p>That country doesn't currently have a direct TikTok short-link listed on <strong>bossliveagency.com/our-regions/</strong> (they publish 26 regions with 18 direct TikTok links).</p>" +
          "<p>The best move is to ping them on the <strong>Contact Us form</strong> or <strong>WhatsApp channel</strong> so they can confirm whether they can onboard your account directly.</p>",
        actions: [
          { label: "Contact Us Form \u2197", href: KB.agency.contactForm, solid: true },
          { label: "Browse 26 Regions", action: "open_regions" },
        ],
        sources: [SRC.regions, SRC.contact].filter(Boolean),
        followups: ["Is it free to join & what are the requirements?", "How fast is WhatsApp support?"],
        status: "Region check \u00b7 Unlisted",
      };
    }

    // ------------------------------------------------------------------
    // K. Earnings / Pricing / Cost / "How much does it cost?"
    // ------------------------------------------------------------------
    if (hasAny(q, ["make money", "earn", "earnings", "income", "gifts", "diamonds", "salary", "how much", "cost", "price", "pricing", "fees", "fee", "charge", "pay me"])) {
      ctx.lastTopic = "pricing";
      ctx.lastOffer = "start_creator";
      return {
        html:
          "<p>Good question &mdash; it depends on whether you're a <strong>creator</strong> or a <strong>brand</strong>:</p>" +
          "<ul>" +
            "<li><strong>Creators:</strong> Joining is <strong>100% free (&pound;0)</strong>. You earn through TikTok LIVE gifts (plus coaching &amp; agency events), and Boss Live only takes a <strong>10%&ndash;50% commission</strong> on agency-facilitated brand deals/sponsorships (paid within 30 days).</li>" +
            "<li><strong>Brands (Ad Accounts):</strong> There is <strong>no agency account fee</strong> &mdash; you just fund your own ad spend via Wise, Payoneer, or Bank Transfer.</li>" +
          "</ul>",
        actions: [
          { label: "Start Creator Pre-Check", action: "start_creator", solid: true },
          { label: "Start Brand Ad Inquiry", action: "start_brand" },
        ],
        sources: [SRC.terms, SRC.adAccount].filter(Boolean),
        followups: ["Can I quit anytime safely?", "Is this legit or what's the catch?"],
        status: "Pricing & earnings",
      };
    }

    // ------------------------------------------------------------------
    // L. Commission, payouts, contract, quitting & account safety
    // ------------------------------------------------------------------
    if (hasAny(q, ["commission", "revenue share", "payout", "payment schedule", "quit", "leave", "cancel", "terminate", "contract", "tax", "hmrc", "lose my account"])) {
      ctx.lastTopic = "commission";
      ctx.lastOffer = "start_creator";
      return {
        html:
          "<p>Here's the straight scoop from their Terms &amp; FAQs &mdash; no hidden lock-ins:</p>" +
          "<ul>" +
            "<li><strong>Joining fee:</strong> Completely <strong>free</strong> for TikTok LIVE creators.</li>" +
            "<li><strong>Brand deal commission:</strong> <strong>10% to 50%</strong> of gross earnings from agency-facilitated deals.</li>" +
            "<li><strong>Payouts:</strong> Within <strong>30 days</strong> of cleared funds, with monthly statements (14-day dispute window).</li>" +
            "<li><strong>Taxes:</strong> Self-employed under HMRC guidelines (you handle your own taxes/VAT).</li>" +
            "<li><strong>Quitting anytime:</strong> You can leave safely and keep your TikTok account. Formal contracts just ask for <strong>30 days' written notice</strong>.</li>" +
          "</ul>",
        actions: [
          { label: "Read Terms \u2197", href: KB.agency.termsPage, solid: true },
          { label: "Read FAQs \u2197", href: KB.agency.faqsPage },
        ],
        sources: [SRC.terms, SRC.faqs].filter(Boolean),
        followups: ["Is it free to join & what are the requirements?", "How fast is WhatsApp support?"],
        status: "Verified \u00b7 Terms & FAQs",
      };
    }

    // ------------------------------------------------------------------
    // M. Eligibility / free to join / requirements / 20k followers
    // ------------------------------------------------------------------
    if (hasAny(q, ["free", "requirement", "requirements", "eligible", "eligibility", "follower", "followers", "20k", "age", "18", "beginner", "experience", "multiple accounts", "one account"])) {
      if (hasAny(q, ["buy", "package", "packages", "10k", "50k", "100k", "views", "likes"])) {
        ctx.lastTopic = "followers";
        return {
          html:
            "<p>They offer TikTok growth packages in <strong>10,000</strong>, <strong>50,000</strong>, or <strong>100,000</strong> tiers for <strong>Followers</strong>, <strong>Views</strong>, or <strong>Both</strong>.</p>" +
            "<p>Published site counters list <strong>+1,000 customers</strong>, <strong>+5,000 orders delivered</strong>, <strong>+100M followers added</strong>, and <strong>+500M views generated</strong>.</p>",
          actions: [{ label: "View Growth Packages \u2197", href: KB.agency.followersPage, solid: true }],
          sources: [SRC.followers].filter(Boolean),
          followups: ["Tell me about TikTok Agency Ad Accounts and top-up", "Digital marketing & web design services"],
          status: "Growth packages",
        };
      }
      ctx.lastTopic = "eligibility";
      ctx.lastOffer = "start_creator";
      return {
        html:
          "<p>Joining as a TikTok LIVE creator is <strong>free</strong> &mdash; here are the key requirements:</p>" +
          "<ul>" +
            "<li><strong>Age:</strong> <strong>18+</strong> with identity verification (UK anti-fraud rules).</li>" +
            "<li><strong>Accounts:</strong> One active TikTok account per creator (must follow Community Guidelines).</li>" +
            "<li><strong>Heads-up on follower count:</strong> Their general <code>/faqs/</code> says beginners with no prior experience are welcome, while <code>/tiktok-live-content-creators/</code> FAQ #5 mentions a <strong>20k follower minimum</strong> &mdash; worth confirming on WhatsApp for your region.</li>" +
          "</ul>",
        actions: [
          { label: "Start Creator Pre-Check", action: "start_creator", solid: true },
          { label: "Contact Boss Live \u2197", href: KB.agency.contactForm },
        ],
        sources: [SRC.faqs, SRC.liveCreators].filter(Boolean),
        followups: ["Tell me more", "I am in UK, how do I apply?"],
        status: "Verified \u00b7 Eligibility",
      };
    }

    // ------------------------------------------------------------------
    // N. How to join / apply / invitation code
    // ------------------------------------------------------------------
    if (hasAny(q, ["join", "apply", "sign up", "register", "onboard", "onboarding", "invitation code", "agency code", "how do i start", "get started"])) {
      ctx.lastTopic = "join";
      ctx.lastOffer = "start_creator";
      return {
        html:
          "<p>There's no manual invitation code to hunt down &mdash; you apply straight through your <strong>official regional TikTok link</strong> (or Contact Us if your country isn't linked yet).</p>" +
          "<p>Which country are you streaming from? Tell me here and I'll drop the right link immediately, or open the searchable <strong>Regions</strong> tab.</p>",
        actions: [
          { label: "Browse All 26 Regions", action: "open_regions", solid: true },
          { label: "Start Creator Pre-Check", action: "start_creator" },
        ],
        sources: [SRC.regions, SRC.contact].filter(Boolean),
        followups: ["I am in Dubai, how do I apply?", "I am in Pakistan, can I join?"],
        status: "Onboarding guide",
      };
    }

    // ------------------------------------------------------------------
    // O. Fulfillment by Boss Ads Agency
    // ------------------------------------------------------------------
    if (hasAny(q, ["fulfillment", "fulfilment", "shipping", "shipments", "warehouse", "fbm", "packing", "rental space", "ads rental"])) {
      ctx.lastTopic = "fulfillment";
      ctx.lastOffer = "start_brand";
      return {
        html:
          "<p><strong>Fulfillment by Boss Ads Agency</strong> handles picking, packing, shipping, and FBM &mdash; plus <strong>Ads Rental Spaces</strong> built for e-commerce brands shipping <strong>1,000&ndash;50,000 orders/month</strong>.</p>",
        actions: [
          { label: "Fulfillment Page \u2197", href: KB.agency.fulfillmentPage, solid: true },
          { label: "Start Brand Ad Inquiry", action: "start_brand" },
        ],
        sources: [SRC.fulfillment].filter(Boolean),
        followups: ["Tell me about TikTok Agency Ad Accounts and top-up", "Digital marketing & web design services"],
        status: "Verified \u00b7 Fulfillment",
      };
    }

    // ------------------------------------------------------------------
    // P. Buy TikTok Followers
    // ------------------------------------------------------------------
    if (hasAny(q, ["buy tiktok", "buy followers", "likes", "views", "10000", "50000", "100000"])) {
      ctx.lastTopic = "followers";
      return {
        html: "<p><strong>Buy TikTok Followers</strong> offers growth tiers in <strong>10,000</strong>, <strong>50,000</strong>, or <strong>100,000</strong> for Followers, Views, or Both.</p>",
        actions: [{ label: "Order / Details \u2197", href: KB.agency.followersPage, solid: true }],
        sources: [SRC.followers].filter(Boolean),
        followups: ["Digital marketing & web design services", "Contact & UK company details"],
        status: "Growth packages",
      };
    }

    // ------------------------------------------------------------------
    // Q. TikTok Ads Services & Digital Marketing
    // ------------------------------------------------------------------
    if (hasAny(q, ["tiktok ads", "ads service", "campaign", "live commerce", "digital marketing", "web design", "website", "seo", "crm", "paid media", "social media", "creative strategy"])) {
      ctx.lastTopic = "marketing";
      ctx.lastOffer = "start_brand";
      var list = KB.marketingServices.map(function (s) {
        return "<li><strong>" + escapeHtml(s.name) + ":</strong> " + escapeHtml(s.detail) + "</li>";
      }).join("");
      return {
        html:
          "<p>Aside from LIVE creators, they run full <strong>TikTok Ads Management</strong> (campaign creation, targeting, Live Commerce) plus 6 digital marketing services:</p>" +
          "<ul>" + list + "</ul>",
        actions: [
          { label: "Start Brand Ad Inquiry", action: "start_brand", solid: true },
          { label: "TikTok Ads Services \u2197", href: KB.agency.adsServicesPage },
        ],
        sources: [SRC.adsServices, SRC.home].filter(Boolean),
        followups: ["Tell me about TikTok Agency Ad Accounts and top-up", "Fulfillment by Boss Ads Agency"],
        status: "Verified \u00b7 2 sources",
      };
    }

    // ------------------------------------------------------------------
    // R. Testimonials, success stories, stats & events
    // ------------------------------------------------------------------
    if (hasAny(q, ["testimonial", "testimonials", "review", "reviews", "success", "results", "stats", "milestone", "event", "events", "tournament", "league"])) {
      ctx.lastTopic = "stats";
      var sampleQuotes = KB.testimonials.slice(0, 3).map(function (t) {
        return "<li><strong>" + escapeHtml(t.name) + "</strong> (" + escapeHtml(t.role) + "): &ldquo;" + escapeHtml(t.quote) + "&rdquo;</li>";
      }).join("");
      return {
        html:
          "<p>They've published some solid traction numbers: <strong>1,000+</strong> managed creators, <strong>5,000+</strong> live hours, <strong>100K+</strong> viewers, <strong>100+</strong> brands, <strong>+600%</strong> 3-month growth, <strong>&pound;2.33</strong> CPR, and <strong>&pound;1.98</strong> CPM.</p>" +
          "<p>Community events include <strong>" + escapeHtml(KB.events.join(" \u00b7 ")) + "</strong>. A few creator reviews:</p><ul>" + sampleQuotes + "</ul>",
        actions: [{ label: "Read Success Stories \u2197", href: KB.agency.successStoriesPage, solid: true }],
        sources: [SRC.successStories, SRC.home].filter(Boolean),
        followups: ["What are the benefits vs going LIVE solo?", "Show open careers & jobs"],
        status: "Verified \u00b7 Results",
      };
    }

    // ------------------------------------------------------------------
    // S. Support hours & WhatsApp
    // ------------------------------------------------------------------
    if (hasAny(q, ["support", "whatsapp", "urgent", "hours", "response time", "24/7", "help", "ban", "violation", "guideline"])) {
      ctx.lastTopic = "support";
      return {
        html:
          "<p>Support is <strong>24/7</strong>, with urgent <strong>WhatsApp replies under 2 hours</strong> and help with TikTok Community Guidelines / account safety.</p>" +
          "<p>Their published social management cover windows are: PK/UAE <code>05:00&ndash;15:00 UTC</code>, UK/EU <code>08:00&ndash;18:00 UTC</code>, and US <code>13:00&ndash;23:00 UTC</code>.</p>",
        actions: [
          { label: "WhatsApp Channel \u2197", href: KB.agency.whatsappChannel, solid: true },
          { label: "Email Support", href: "mailto:" + KB.agency.email },
        ],
        sources: [SRC.whatsapp, SRC.contact].filter(Boolean),
        followups: ["Contact & UK company details", "What is your brand deal commission and can I quit anytime?"],
        status: "Support & hours",
      };
    }

    // ------------------------------------------------------------------
    // T. Careers
    // ------------------------------------------------------------------
    if (hasAny(q, ["career", "careers", "job", "jobs", "hiring", "vacancy", "cv", "resume", "work with you", "work there"])) {
      ctx.lastTopic = "careers";
      return {
        html:
          "<p>Yes, they're hiring! Here are the 6 open roles listed on <code>bossliveagency.com/careers/</code>:</p>" +
          "<ul>" + KB.careers.map(function (c) { return "<li>" + escapeHtml(c) + "</li>"; }).join("") + "</ul>" +
          "<p>You can send your CV/resume directly on the Careers page.</p>",
        actions: [{ label: "Apply at Careers \u2197", href: KB.agency.careersPage, solid: true }],
        sources: [SRC.careers].filter(Boolean),
        followups: ["Who is in charge of the agency?", "Contact & UK company details"],
        status: "Open roles",
      };
    }

    // ------------------------------------------------------------------
    // U. Contact / legal / address / socials
    // ------------------------------------------------------------------
    if (hasAny(q, ["contact", "email", "address", "office", "location", "where", "birmingham", "company", "vat", "legal", "social", "instagram", "youtube", "linkedin"])) {
      ctx.lastTopic = "contact";
      return {
        html:
          "<p>You can reach <strong>" + escapeHtml(KB.agency.legalName) + "</strong> (led by <strong>" + escapeHtml(KB.agency.leader) + "</strong>) directly:</p>" +
          "<ul>" +
            "<li><strong>Email:</strong> " + escapeHtml(KB.agency.email) + "</li>" +
            "<li><strong>Office:</strong> " + escapeHtml(KB.agency.address) + "</li>" +
            "<li><strong>UK Company No:</strong> " + escapeHtml(KB.agency.companyNumber) + " &middot; <strong>VAT:</strong> " + escapeHtml(KB.agency.vat) + "</li>" +
            "<li><strong>Socials:</strong> @bossliveagency_uk (TikTok) &middot; @bossliveagency (IG/FB/X)</li>" +
          "</ul>",
        actions: [
          { label: "Contact Us Form \u2197", href: KB.agency.contactForm, solid: true },
          { label: "WhatsApp Channel \u2197", href: KB.agency.whatsappChannel },
        ],
        sources: [SRC.contact, SRC.terms].filter(Boolean),
        followups: ["How fast is WhatsApp support?", "Show open careers & jobs"],
        status: "Contact details",
      };
    }

    // ------------------------------------------------------------------
    // V. Agency Overview / "What do you do?"
    // ------------------------------------------------------------------
    if (hasAny(q, ["what do you do", "services", "about", "overview", "boss live"])) {
      ctx.lastTopic = "overview";
      ctx.lastOffer = "start_creator";
      return {
        html:
          "<p>Led by <strong>Boss Naveed</strong>, <strong>BOSS LIVE AGENCY</strong> is an official TikTok LIVE Creator Network &amp; TikTok Ads partner operating across UK, USA, MENA, Europe, Pakistan &amp; 26 global regions.</p>" +
          "<p>In short, they help <strong>creators</strong> grow on TikTok LIVE for free (coaching, events, 24/7 support), and help <strong>brands</strong> scale with zero-fee Agency Ad Accounts, fulfillment, and digital marketing.</p>",
        actions: [
          { label: "Start Creator Pre-Check", action: "start_creator", solid: true },
          { label: "Start Brand Ad Inquiry", action: "start_brand" },
        ],
        sources: [SRC.home, SRC.liveCreators].filter(Boolean),
        followups: ["What are the benefits vs going LIVE solo?", "Tell me about TikTok Agency Ad Accounts and top-up"],
        status: "Overview \u00b7 Verified",
      };
    }

    // ------------------------------------------------------------------
    // W. Conversational Fallback
    // ------------------------------------------------------------------
    ctx.lastTopic = "fallback";
    return {
      html:
        "<p>Hmm, I don't see a specific answer for that on <strong>bossliveagency.com</strong> yet. If it's a custom question about your account, pricing, or onboarding, the Boss Live team replies fast on their <strong>WhatsApp channel</strong> (urgent replies under 2 hours) or via Contact Us.</p>" +
        "<p>Or ask me in plain English about who runs the agency, joining from your country, Agency Ad Accounts, fees, or quitting safely!</p>",
      actions: [
        { label: "Contact Boss Live \u2197", href: KB.agency.contactForm, solid: true },
        { label: "WhatsApp Channel \u2197", href: KB.agency.whatsappChannel },
        { label: "Start Creator Pre-Check", action: "start_creator" },
      ],
      sources: [SRC.contact, SRC.faqs].filter(Boolean),
      followups: ["Who is in charge of the agency?", "Is this legit or what's the catch?"],
      status: "Let's check that for you",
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
  var mainCtx = createContext();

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
      '<span class="bot-status">' + escapeHtml(statusText || reply.status || "Verified \u00b7 bossliveagency.com") + "</span>";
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
        { html: "<p>Awesome &mdash; let's run a quick <strong>Creator Pre-Check</strong> (demo only, nothing is sent). <strong>Step 1 of 3:</strong> What's your <strong>full name</strong>?</p>" },
        "Guided intake \u00b7 1/3"
      );
    } else {
      appendBotTurn(
        { html: "<p>Sure thing &mdash; let's put together a quick <strong>Brand / Ad Account Inquiry</strong> (demo only). <strong>Step 1 of 3:</strong> What's your <strong>brand or business name</strong>?</p>" },
        "Guided intake \u00b7 1/3"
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
          { html: "<p>Nice to meet you, <strong>" + escapeHtml(text) + "</strong>! <strong>Step 2 of 3:</strong> What's your <strong>TikTok @handle</strong>?</p>" },
          "Step 2 of 3"
        );
      } else if (step === 1) {
        mainIntake.data.handle = text;
        mainIntake.step = 2;
        appendBotTurn(
          { html: "<p>Got it. <strong>Step 3 of 3:</strong> Which <strong>country</strong> are you streaming from?</p>" },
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
        mainCtx.lastTopic = "region";
        mainCtx.lastRegion = region;
        appendBotTurn({ html: html, actions: actions, sources: sources }, "Pre-check complete");
      }
    } else {
      if (step === 0) {
        mainIntake.data.brand = text;
        mainIntake.step = 1;
        appendBotTurn(
          { html: "<p>Great! <strong>Step 2 of 3</strong> for <strong>" + escapeHtml(text) + "</strong>: Do you need a <strong>TikTok Agency Ad Account</strong>, <strong>Ads Management</strong>, or <strong>Fulfillment</strong>?</p>" },
          "Step 2 of 3"
        );
      } else if (step === 1) {
        mainIntake.data.need = text;
        mainIntake.step = 2;
        appendBotTurn(
          { html: "<p><strong>Step 3 of 3:</strong> Which <strong>country / market</strong> are you targeting or shipping in?</p>" },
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
          "<p>Top-ups support <strong>Wise, Payoneer, and Bank Transfer</strong> with zero agency ad account fee. Send this straight on the Contact Us form (Ad Account Services tab):</p>";
        mainIntake = null;
        mainCtx.lastTopic = "adAccounts";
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
      "Thinking"
    );

    window.setTimeout(function () {
      if (typingTurn.parentNode) typingTurn.parentNode.removeChild(typingTurn);
      var reply = answerQuery(text, mainCtx);
      if (!reply) return;
      if (reply.triggerIntake) {
        startMainIntake(reply.triggerIntake);
        return;
      }
      var status = reply.status || (reply.sources && reply.sources.length
        ? "Verified \u00b7 " + reply.sources.length + (reply.sources.length === 1 ? " source" : " sources")
        : "BOSS AI");
      appendBotTurn(reply, status);
    }, 220);
  }

  function resetMain() {
    mainIntake = null;
    mainCtx = createContext();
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
  var widgetCtx = createContext();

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
    widgetCtx = createContext();
    widgetMessages.innerHTML = "";
    appendWidgetMsg(
      "bot",
      "<p><strong>Hey! I'm BOSS AI.</strong> Ask me naturally about joining TikTok LIVE, who runs the agency, your country's apply link, Agency Ad Accounts, or fees.</p>"
    );
  }

  function sendWidget(raw) {
    var text = (raw || "").trim();
    if (!text) return;
    widgetInput.value = "";
    appendWidgetMsg("user", escapeHtml(text));
    var reply = answerQuery(text, widgetCtx);
    if (!reply) return;
    if (reply.triggerIntake) {
      appendWidgetMsg(
        "bot",
        "<p>To complete the guided <strong>" + (reply.triggerIntake === "brand" ? "Brand Ad Inquiry" : "Creator Pre-Check") + "</strong>, switch to the <strong>Assistant</strong> tab or tap Contact Us below.</p>",
        [{ label: "Contact Us Form \u2197", href: KB.agency.contactForm, solid: true }]
      );
      return;
    }
    appendWidgetMsg("bot", reply.html, reply.actions);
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
