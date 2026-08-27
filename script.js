(() => {
  "use strict";

  const cfg = window.MISSAO_VI_CONFIG || {};
  const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)");
  const mobileVideoQuery = window.matchMedia("(max-width: 700px)");
  const releaseDate = new Date(cfg.releaseDate || "2026-11-19T00:00:00-03:00");

  /* Cookies e preferências de privacidade */
  const consentVersion = String(cfg.cookieConsentVersion || "2026-07-v1");
  const consentStorageKey = `missaoVI_cookie_consent_${consentVersion}`;
  const consentCookieName = "missaoVI_cookie_consent";

  const readCookie = (name) => {
    try {
      const prefix = `${encodeURIComponent(name)}=`;
      const item = document.cookie.split(";").map((value) => value.trim()).find((value) => value.startsWith(prefix));
      return item ? decodeURIComponent(item.slice(prefix.length)) : "";
    } catch (_) {
      return "";
    }
  };

  const writeCookie = (name, value, days = 180) => {
    try {
      const maxAge = Math.max(1, Number(days) || 180) * 86400;
      const secure = window.location.protocol === "https:" ? "; Secure" : "";
      document.cookie = `${encodeURIComponent(name)}=${encodeURIComponent(value)}; Path=/; Max-Age=${maxAge}; SameSite=Lax${secure}`;
    } catch (_) {
      // LocalStorage continua como fallback quando cookies não estão disponíveis.
    }
  };

  const readStoredValue = (key) => {
    try { return localStorage.getItem(key) || ""; } catch (_) { return ""; }
  };

  const writeStoredValue = (key, value) => {
    try { localStorage.setItem(key, String(value)); } catch (_) {}
  };

  const readInitialConsent = () => {
    const stored = readStoredValue(consentStorageKey);
    if (stored === "all" || stored === "necessary") return stored;
    const cookie = readCookie(consentCookieName);
    return cookie === "all" || cookie === "necessary" ? cookie : "";
  };

  let cookieConsent = readInitialConsent();
  const hasOptionalConsent = () => cookieConsent === "all";

  /* Configuração de textos e links */
  document.querySelectorAll("[data-offer-price]").forEach((element) => {
    if (cfg.offerPrice) element.textContent = cfg.offerPrice;
  });

  document.querySelectorAll("[data-timed-original-price]").forEach((element) => {
    if (cfg.timedOfferOriginalPrice) element.textContent = cfg.timedOfferOriginalPrice;
  });

  document.querySelectorAll("[data-timed-special-price]").forEach((element) => {
    if (cfg.timedOfferSpecialPrice) element.textContent = cfg.timedOfferSpecialPrice;
  });

  document.querySelectorAll("[data-timed-checkout-link]").forEach((element) => {
    const url = String(cfg.timedOfferCheckoutUrl || cfg.checkoutUrl || "").trim();
    if (url) element.href = url;
  });

  document.querySelectorAll("[data-checkout-link]").forEach((element) => {
    if (cfg.checkoutUrl) element.href = cfg.checkoutUrl;
  });

  document.querySelectorAll("[data-support-link]").forEach((element) => {
    if (cfg.supportUrl) element.href = cfg.supportUrl;
  });

  document.querySelectorAll("[data-disclaimer]").forEach((element) => {
    if (cfg.disclaimer) element.textContent = cfg.disclaimer;
  });

  const releaseLabel = Number.isNaN(releaseDate.getTime())
    ? "19 NOV 2026"
    : new Intl.DateTimeFormat("pt-BR", { day: "2-digit", month: "short", year: "numeric" })
      .format(releaseDate)
      .replace(/\./g, "")
      .toUpperCase();

  document.querySelectorAll("[data-release-label]").forEach((element) => {
    element.textContent = releaseLabel;
  });

  /* SEO técnico e dados estruturados */
  const isPublicHttpUrl = (value) => {
    try {
      const url = new URL(String(value || "").trim());
      const host = url.hostname.toLowerCase();
      return /^https?:$/.test(url.protocol)
        && host
        && !host.includes("seu-dominio")
        && !host.includes("seu-checkout")
        && !host.includes("placeholder")
        && !host.includes("example.")
        && host !== "localhost"
        && host !== "127.0.0.1";
    } catch (_) {
      return false;
    }
  };

  const upsertMeta = (selector, attributes) => {
    let element = document.head.querySelector(selector);
    if (!element) {
      element = document.createElement("meta");
      document.head.appendChild(element);
    }
    Object.entries(attributes).forEach(([key, value]) => element.setAttribute(key, value));
    return element;
  };

  const parsePriceNumber = (value) => {
    const normalized = String(value || "")
      .replace(/[^\d,.-]/g, "")
      .replace(/\.(?=\d{3}(?:\D|$))/g, "")
      .replace(",", ".");
    const result = Number(normalized);
    return Number.isFinite(result) ? result : null;
  };

  const applySeoMetadata = () => {
    const title = String(cfg.seoTitle || document.title).trim();
    const description = String(cfg.seoDescription || document.querySelector('meta[name="description"]')?.content || "").trim();
    const image = String(cfg.seoImage || cfg.heroVideoPoster || "").trim();
    const siteUrl = String(cfg.siteUrl || "").trim();

    if (title) document.title = title;
    if (description) {
      upsertMeta('meta[name="description"]', { name: "description", content: description });
      upsertMeta('meta[property="og:description"]', { property: "og:description", content: description });
      upsertMeta('meta[name="twitter:description"]', { name: "twitter:description", content: description });
    }
    if (title) {
      upsertMeta('meta[property="og:title"]', { property: "og:title", content: title });
      upsertMeta('meta[name="twitter:title"]', { name: "twitter:title", content: title });
    }
    if (image) {
      upsertMeta('meta[property="og:image"]', { property: "og:image", content: image });
      upsertMeta('meta[name="twitter:image"]', { name: "twitter:image", content: image });
    }
    upsertMeta('meta[name="robots"]', {
      name: "robots",
      content: cfg.seoIndexingEnabled === false
        ? "noindex,nofollow"
        : "index,follow,max-image-preview:large,max-snippet:-1,max-video-preview:-1"
    });

    if (!isPublicHttpUrl(siteUrl)) return;
    const canonicalUrl = new URL(siteUrl);
    canonicalUrl.hash = "";
    canonicalUrl.search = "";
    if (!canonicalUrl.pathname.endsWith("/")) canonicalUrl.pathname += "/";

    let canonical = document.head.querySelector('link[rel="canonical"]');
    if (!canonical) {
      canonical = document.createElement("link");
      canonical.rel = "canonical";
      document.head.appendChild(canonical);
    }
    canonical.href = canonicalUrl.href;
    upsertMeta('meta[property="og:url"]', { property: "og:url", content: canonicalUrl.href });

    const graph = [{
      "@type": "WebPage",
      "@id": `${canonicalUrl.href}#webpage`,
      url: canonicalUrl.href,
      name: title,
      description,
      inLanguage: "pt-BR"
    }];

    const checkoutUrl = String(cfg.checkoutUrl || "").trim();
    const normalPrice = parsePriceNumber(cfg.offerPrice);
    if (isPublicHttpUrl(checkoutUrl) && normalPrice !== null) {
      graph.push({
        "@type": "Product",
        "@id": `${canonicalUrl.href}#produto`,
        name: cfg.productName || "Sistema Inteligente Missão VI",
        description,
        image: image ? [image] : undefined,
        brand: { "@type": "Brand", name: "Missão VI" },
        offers: {
          "@type": "Offer",
          url: checkoutUrl,
          priceCurrency: "BRL",
          price: normalPrice.toFixed(2),
          availability: "https://schema.org/InStock"
        }
      });
    }

    const schema = document.createElement("script");
    schema.type = "application/ld+json";
    schema.id = "missionvi-structured-data";
    schema.textContent = JSON.stringify({ "@context": "https://schema.org", "@graph": graph });
    document.getElementById(schema.id)?.remove();
    document.head.appendChild(schema);
  };

  applySeoMetadata();

  /* Integrações */
  const ensureDataLayer = () => {
    window.dataLayer = window.dataLayer || [];
    return window.dataLayer;
  };

  let gtmInitialized = false;
  const initGoogleTagManager = () => {
    if (!hasOptionalConsent() || gtmInitialized) return;
    const id = String(cfg.googleTagManagerId || "").trim();
    if (!id || !/^GTM-[A-Z0-9]+$/i.test(id)) return;

    const dataLayer = ensureDataLayer();
    dataLayer.push({ "gtm.start": Date.now(), event: "gtm.js" });

    const script = document.createElement("script");
    script.async = true;
    script.src = `https://www.googletagmanager.com/gtm.js?id=${encodeURIComponent(id)}`;
    document.head.appendChild(script);
    gtmInitialized = true;
  };

  let metaPixelInitialized = false;
  const initMetaPixel = () => {
    if (!hasOptionalConsent() || metaPixelInitialized) return;
    const id = String(cfg.metaPixelId || "").trim();
    if (!id || !/^\d+$/.test(id)) return;

    if (!window.fbq) {
      const fbq = function (...args) {
        fbq.callMethod ? fbq.callMethod.apply(fbq, args) : fbq.queue.push(args);
      };
      fbq.push = fbq;
      fbq.loaded = true;
      fbq.version = "2.0";
      fbq.queue = [];
      window.fbq = fbq;
      window._fbq = fbq;

      const script = document.createElement("script");
      script.async = true;
      script.src = "https://connect.facebook.net/en_US/fbevents.js";
      document.head.appendChild(script);
    }

    window.fbq("init", id);
    window.fbq("track", "PageView");
    metaPixelInitialized = true;
  };

  let tiktokPixelInitialized = false;
  const initTikTokPixel = () => {
    if (!hasOptionalConsent() || tiktokPixelInitialized) return;
    const id = String(cfg.tiktokPixelId || "").trim();
    if (!id || !/^[A-Za-z0-9_]+$/.test(id)) return;

    if (!window.ttq) {
      const ttq = function (...args) {
        ttq._q = ttq._q || [];
        ttq._q.push(args);
      };
      ttq._q = [];
      ttq.load = function (pixelId) {
        ttq._pixelId = pixelId;
      };
      ttq.track = function (eventName, params = {}) {
        ttq._q.push(["track", eventName, params]);
      };
      window.ttq = ttq;

      const script = document.createElement("script");
      script.async = true;
      script.src = "https://analytics.tiktok.com/i18n/pixel/sdk.js";
      document.head.appendChild(script);
    }

    window.ttq.load(id);
    window.ttq.track("PageView");
    tiktokPixelInitialized = true;
  };

  const initOptionalIntegrations = () => {
    if (!hasOptionalConsent()) return;
    initGoogleTagManager();
    initMetaPixel();
    initTikTokPixel();
  };

  const sendToEndpoint = (url, payload) => {
    if (!url) return;

    const body = JSON.stringify(payload);
    try {
      if (navigator.sendBeacon) {
        const blob = new Blob([body], { type: "text/plain;charset=UTF-8" });
        if (navigator.sendBeacon(url, blob)) return;
      }

      fetch(url, {
        method: "POST",
        mode: "no-cors",
        keepalive: true,
        headers: { "Content-Type": "text/plain;charset=UTF-8" },
        body
      }).catch(() => {});
    } catch (_) {
      // A página continua funcionando mesmo se uma integração externa estiver indisponível.
    }
  };

  const trackEvent = (eventName, details = {}) => {
    if (!hasOptionalConsent()) return;
    const payload = {
      event: eventName,
      product: cfg.productName || "Sistema Inteligente Missão VI",
      page_url: window.location.href,
      referrer: document.referrer || "direct",
      timestamp: new Date().toISOString(),
      ...details
    };

    ensureDataLayer().push(payload);

    if (typeof window.fbq === "function") {
      if (eventName === "checkout_click") {
        window.fbq("track", "InitiateCheckout", {
          content_name: payload.product,
          value: Number(String(cfg.offerPrice || "").replace(/[^\d,]/g, "").replace(",", ".")) || undefined,
          currency: "BRL"
        });
      } else {
        window.fbq("trackCustom", eventName, details);
      }
    }

    if (typeof window.ttq === "function") {
      window.ttq.track(eventName, details);
    }

    sendToEndpoint(String(cfg.appsScriptUrl || "").trim(), payload);
    sendToEndpoint(String(cfg.n8nWebhookUrl || "").trim(), payload);
  };

  window.MissaoVI = Object.freeze({
    track: trackEvent,
    getCookieConsent: () => cookieConsent
  });
  if (hasOptionalConsent()) {
    const dataLayer = ensureDataLayer();
    window.gtag = window.gtag || function (...args) { dataLayer.push(args); };
    window.gtag("consent", "default", {
      analytics_storage: "granted",
      ad_storage: "granted",
      ad_user_data: "granted",
      ad_personalization: "granted"
    });
  }
  initOptionalIntegrations();

  /* Vídeo do cabeçalho com fallback seguro */
  const heroVideo = document.getElementById("heroVideo");
  const heroMedia = heroVideo?.closest(".hero-media");
  let currentVideoUrl = "";

  const setupHeroVideo = () => {
    if (!heroVideo || reduceMotion.matches) return;

    const requestedUrl = String(
      mobileVideoQuery.matches
        ? (cfg.heroVideoMobile || cfg.heroVideoDesktop || "")
        : (cfg.heroVideoDesktop || cfg.heroVideoMobile || "")
    ).trim();

    if (cfg.heroVideoPoster) heroVideo.poster = cfg.heroVideoPoster;
    const isDirectVideo = /\.(mp4|webm|ogg)(?:[?#].*)?$/i.test(requestedUrl)
      || requestedUrl.startsWith("blob:")
      || requestedUrl.startsWith("data:video/");
    if (!requestedUrl || !isDirectVideo) {
      heroVideo.removeAttribute("src");
      heroVideo.classList.remove("is-ready");
      heroMedia?.classList.remove("video-ready");
      currentVideoUrl = "";
      return;
    }

    if (requestedUrl === currentVideoUrl) return;
    currentVideoUrl = requestedUrl;
    heroVideo.src = requestedUrl;
    heroVideo.load();

    const playPromise = heroVideo.play();
    if (playPromise && typeof playPromise.catch === "function") {
      playPromise.catch(() => {});
    }
  };

  heroVideo?.addEventListener("canplay", () => {
    heroVideo.classList.add("is-ready");
    heroMedia?.classList.add("video-ready");
  });

  heroVideo?.addEventListener("error", () => {
    heroVideo.classList.remove("is-ready");
    heroMedia?.classList.remove("video-ready");
  });

  setupHeroVideo();
  mobileVideoQuery.addEventListener?.("change", setupHeroVideo);


  /* Vídeo principal abaixo do cabeçalho: YouTube ou arquivo local */
  const missionVideoHost = document.getElementById("missionVideoHost");
  const missionYoutubeFrame = document.getElementById("missionYoutubeFrame");
  const missionLocalVideo = document.getElementById("missionLocalVideo");
  const missionVideoPlaceholder = document.getElementById("missionVideoPlaceholder");
  const youtubeSafeFallback = document.getElementById("youtubeSafeFallback");
  const youtubeExternalLink = document.getElementById("youtubeExternalLink");

  const extractYouTubeId = (value) => {
    const raw = String(value || "").trim();
    if (!raw) return "";

    try {
      const url = new URL(raw);
      const host = url.hostname.replace(/^www\./, "").toLowerCase();
      if (host === "youtu.be") return url.pathname.split("/").filter(Boolean)[0] || "";
      if (host.endsWith("youtube.com")) {
        if (url.searchParams.get("v")) return url.searchParams.get("v");
        const parts = url.pathname.split("/").filter(Boolean);
        const markerIndex = parts.findIndex((part) => ["embed", "shorts", "live"].includes(part));
        if (markerIndex >= 0) return parts[markerIndex + 1] || "";
      }
    } catch (_) {
      // Aceita também somente o ID do vídeo.
    }

    return /^[A-Za-z0-9_-]{6,}$/.test(raw) ? raw : "";
  };

  const buildYouTubeEmbedUrl = (youtubeId, options = {}) => {
    const params = new URLSearchParams({
      rel: "0",
      playsinline: "1",
      enablejsapi: "1",
      ...options
    });

    if (/^https?:$/.test(window.location.protocol)) {
      params.set("origin", window.location.origin);
    }

    return `https://www.youtube-nocookie.com/embed/${encodeURIComponent(youtubeId)}?${params.toString()}`;
  };

  const activateMissionYoutubeVideo = () => {
    const youtubeId = extractYouTubeId(cfg.missionVideoYoutubeUrl);
    if (!youtubeId || !missionYoutubeFrame || !missionVideoHost || !missionVideoPlaceholder) return;

    if (missionYoutubeFrame.dataset.loaded === "true") return;
    missionYoutubeFrame.dataset.loaded = "true";
    missionYoutubeFrame.referrerPolicy = "strict-origin-when-cross-origin";
    missionYoutubeFrame.allow = "autoplay; encrypted-media; picture-in-picture; web-share";
    missionYoutubeFrame.src = buildYouTubeEmbedUrl(youtubeId, {
      autoplay: "1",
      mute: "1",
      controls: "1",
      loop: "1",
      playlist: youtubeId,
      modestbranding: "1",
      playsinline: "1"
    });
    missionYoutubeFrame.hidden = false;
    missionVideoPlaceholder.hidden = true;
    missionVideoHost.classList.add("has-video", "is-youtube");
  };

  const setupMissionVideo = () => {
    if (!missionVideoHost || !missionYoutubeFrame || !missionLocalVideo || !missionVideoPlaceholder) return;

    const youtubeId = extractYouTubeId(cfg.missionVideoYoutubeUrl);
    const localUrl = String(cfg.missionVideoLocalUrl || "").trim();
    const poster = String(cfg.missionVideoPoster || cfg.heroVideoPoster || "").trim();
    const coverImage = String(cfg.missionVideoCoverImage || (youtubeId ? `https://img.youtube.com/vi/${youtubeId}/maxresdefault.jpg` : poster) || "").trim();
    const canSendHttpReferrer = /^https?:$/.test(window.location.protocol);
    const placeholderImage = missionVideoPlaceholder.querySelector("img");

    missionYoutubeFrame.dataset.loaded = "false";
    missionVideoHost.classList.remove("has-video", "is-youtube", "is-local", "has-safe-fallback");
    missionYoutubeFrame.hidden = true;
    missionYoutubeFrame.removeAttribute("src");
    missionLocalVideo.hidden = true;
    missionLocalVideo.pause();
    missionLocalVideo.removeAttribute("src");
    missionLocalVideo.removeAttribute("poster");
    if (youtubeSafeFallback) youtubeSafeFallback.hidden = true;
    missionVideoPlaceholder.hidden = false;

    if (placeholderImage) {
      if (coverImage) {
        placeholderImage.src = coverImage;
        placeholderImage.hidden = false;
      } else {
        placeholderImage.removeAttribute("src");
        placeholderImage.hidden = true;
      }
    }

    if (youtubeId) {
      const watchUrl = `https://www.youtube.com/watch?v=${encodeURIComponent(youtubeId)}`;
      if (youtubeExternalLink) youtubeExternalLink.href = watchUrl;

      if (!canSendHttpReferrer) {
        missionVideoPlaceholder.hidden = true;
        if (youtubeSafeFallback) youtubeSafeFallback.hidden = false;
        missionVideoHost.classList.add("has-safe-fallback");
        return;
      }

      window.setTimeout(() => activateMissionYoutubeVideo(), 200);
      return;
    }

    if (localUrl) {
      missionLocalVideo.src = localUrl;
      if (poster) missionLocalVideo.poster = poster;
      missionLocalVideo.hidden = false;
      missionVideoPlaceholder.hidden = true;
      missionVideoHost.classList.add("has-video", "is-local");
      missionLocalVideo.load();
    }
  };

  setupMissionVideo();

  /* Cabeçalho e menu mobile estável */
  const topbar = document.querySelector(".topbar");
  const menuToggle = document.getElementById("menuToggle");
  const mobileMenu = document.getElementById("mobileMenu");
  let menuScrollY = 0;
  let menuIsOpen = false;
  let menuPreviouslyFocused = null;

  const unlockPage = ({ restoreScroll = true, restoreFocus = true } = {}) => {
    const restoreY = menuScrollY;
    const body = document.body;

    body.classList.remove("menu-open");
    document.documentElement.classList.remove("menu-open");
    body.style.position = "";
    body.style.top = "";
    body.style.left = "";
    body.style.right = "";
    body.style.width = "";

    const wasOpen = menuIsOpen;
    menuIsOpen = false;

    if (wasOpen && restoreScroll) window.scrollTo(0, restoreY);
    if (restoreFocus && menuPreviouslyFocused instanceof HTMLElement) {
      menuPreviouslyFocused.focus({ preventScroll: true });
    }
    menuPreviouslyFocused = null;
  };

  const closeMobileMenu = (options = {}) => {
    if (!menuToggle || !mobileMenu) return;
    menuToggle.setAttribute("aria-expanded", "false");
    menuToggle.setAttribute("aria-label", "Abrir menu");
    mobileMenu.classList.remove("open");
    mobileMenu.setAttribute("aria-hidden", "true");
    topbar?.classList.remove("menu-active");
    unlockPage(options);
  };

  const openMobileMenu = () => {
    if (!menuToggle || !mobileMenu || menuIsOpen) return;
    menuScrollY = window.scrollY;
    menuIsOpen = true;
    menuPreviouslyFocused = document.activeElement;

    const body = document.body;
    body.classList.add("menu-open");
    document.documentElement.classList.add("menu-open");
    body.style.position = "fixed";
    body.style.top = `-${menuScrollY}px`;
    body.style.left = "0";
    body.style.right = "0";
    body.style.width = "100%";

    menuToggle.setAttribute("aria-expanded", "true");
    menuToggle.setAttribute("aria-label", "Fechar menu");
    mobileMenu.classList.add("open");
    mobileMenu.setAttribute("aria-hidden", "false");
    topbar?.classList.add("menu-active");
    const firstLink = mobileMenu.querySelector("a");
    window.setTimeout(() => firstLink?.focus({ preventScroll: true }), 30);
  };

  const getFixedOffset = () => (document.querySelector(".urgency-bar")?.offsetHeight || 0)
    + (topbar?.offsetHeight || 0)
    + 18;

  const scrollToTarget = (target, { updateHash = true } = {}) => {
    if (!(target instanceof HTMLElement)) return;
    const targetPosition = Math.max(0, target.getBoundingClientRect().top + window.scrollY - getFixedOffset());
    window.scrollTo({
      top: targetPosition,
      behavior: reduceMotion.matches ? "auto" : "smooth"
    });

    if (updateHash && target.id) {
      try { window.history.pushState(null, "", `#${encodeURIComponent(target.id)}`); } catch (_) {}
    }
  };

  menuToggle?.addEventListener("click", () => {
    const isOpen = menuToggle.getAttribute("aria-expanded") === "true";
    isOpen ? closeMobileMenu() : openMobileMenu();
  });

  mobileMenu?.addEventListener("click", (event) => {
    const link = event.target.closest("a[href]");
    if (!link || !mobileMenu.contains(link)) return;

    const href = link.getAttribute("href") || "";
    if (!href.startsWith("#") || href === "#") {
      closeMobileMenu({ restoreScroll: true, restoreFocus: false });
      return;
    }

    let target = null;
    try { target = document.querySelector(href); } catch (_) {}
    if (!target) {
      closeMobileMenu({ restoreScroll: true, restoreFocus: false });
      return;
    }

    event.preventDefault();
    closeMobileMenu({ restoreScroll: true, restoreFocus: false });

    // Dois frames evitam a disputa entre a restauração do scroll do iOS e a navegação da âncora.
    window.requestAnimationFrame(() => {
      window.requestAnimationFrame(() => scrollToTarget(target));
    });
  });

  document.addEventListener("keydown", (event) => {
    if (event.key === "Escape") closeMobileMenu();
    if (event.key !== "Tab" || !menuIsOpen || !mobileMenu) return;

    const focusable = Array.from(mobileMenu.querySelectorAll('a[href], button:not([disabled])'))
      .filter((element) => !element.hasAttribute("hidden"));
    if (!focusable.length) return;

    const first = focusable[0];
    const last = focusable[focusable.length - 1];
    if (event.shiftKey && document.activeElement === first) {
      event.preventDefault();
      last.focus();
    } else if (!event.shiftKey && document.activeElement === last) {
      event.preventDefault();
      first.focus();
    }
  });

  window.addEventListener("pageshow", () => closeMobileMenu({ restoreScroll: false, restoreFocus: false }));
  window.addEventListener("orientationchange", () => {
    window.setTimeout(() => closeMobileMenu({ restoreScroll: true, restoreFocus: false }), 80);
  }, { passive: true });

  window.addEventListener("resize", () => {
    if (window.innerWidth > 900) closeMobileMenu({ restoreScroll: true, restoreFocus: false });
  }, { passive: true });

  const updateHeader = () => {
    topbar?.classList.toggle("scrolled", window.scrollY > 24);
  };
  window.addEventListener("scroll", updateHeader, { passive: true });
  updateHeader();

  /* Contagem regressiva */
  const updateCountdown = () => {
    const difference = Math.max(0, releaseDate.getTime() - Date.now());
    const totalSeconds = Math.floor(difference / 1000);
    const values = {
      days: String(Math.floor(totalSeconds / 86400)).padStart(3, "0"),
      hours: String(Math.floor((totalSeconds % 86400) / 3600)).padStart(2, "0"),
      minutes: String(Math.floor((totalSeconds % 3600) / 60)).padStart(2, "0"),
      seconds: String(totalSeconds % 60).padStart(2, "0")
    };

    Object.entries(values).forEach(([key, value]) => {
      document.querySelectorAll(`[data-count="${key}"]`).forEach((node) => {
        node.textContent = value;
      });
    });
  };

  updateCountdown();
  window.setInterval(updateCountdown, 1000);

  /* Animações leves de entrada e saída */
  const motionSelector = [
    ".reveal",
    ".mission-card",
    ".intelligence-pillars > div",
    ".system-preview",
    ".secret-grid article",
    ".secret-terminal",
    ".comparison-side",
    ".comparison-core",
    ".bonus-card",
    ".testimonials-head",
    ".testimonial-carousel",
    ".offer-outcomes > div",
    ".price-card",
    ".guarantee-card",
    ".faq details",
    ".final-content",
    ".mission-video-frame"
  ].join(",");

  const motionNodes = Array.from(new Set(document.querySelectorAll(motionSelector)));
  motionNodes.forEach((element) => {
    element.classList.add("motion-reveal");
    const siblings = element.parentElement ? Array.from(element.parentElement.children) : [];
    const localIndex = Math.max(0, siblings.indexOf(element));
    element.style.setProperty("--motion-delay", `${Math.min(localIndex, 5) * 70}ms`);
  });

  if (!reduceMotion.matches && "IntersectionObserver" in window) {
    const motionObserver = new IntersectionObserver((entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          entry.target.dataset.motionSeen = "true";
          entry.target.classList.add("is-in-view");
          entry.target.classList.remove("is-out-view");
          return;
        }

        if (entry.target.dataset.motionSeen === "true") {
          entry.target.classList.remove("is-in-view");
          entry.target.classList.add("is-out-view");
        }
      });
    }, { threshold: 0.09, rootMargin: "-4% 0px -7% 0px" });

    motionNodes.forEach((element) => motionObserver.observe(element));
  } else {
    motionNodes.forEach((element) => element.classList.add("is-in-view"));
  }

  /* Imagens dos depoimentos via configuração */
  const applyTestimonialImages = () => {
    const testimonialCards = Array.from(document.querySelectorAll(".testimonial-card"));
    if (!testimonialCards.length) return;

    const customImages = Array.isArray(cfg.testimonialImages)
      ? cfg.testimonialImages.filter((image) => typeof image === "string" && image.trim())
      : [];

    testimonialCards.forEach((card, index) => {
      const image = customImages[index] || customImages[0] || "var(--poster)";
      const normalizedImage = image.startsWith("url(") || image.startsWith("var(")
        ? image
        : `url("${image}")`;
      card.style.setProperty("--testimonial-image", normalizedImage);
    });
  };

  applyTestimonialImages();

  /* Carrossel de depoimentos */
  const carousel = document.getElementById("testimonialCarousel");
  const viewport = carousel?.querySelector(".testimonial-viewport");
  const track = document.getElementById("testimonialTrack");
  const cards = track ? Array.from(track.querySelectorAll(".testimonial-card")) : [];
  const previousButton = document.getElementById("testimonialPrev");
  const nextButton = document.getElementById("testimonialNext");
  const currentCounter = document.getElementById("testimonialCurrent");
  const totalCounter = document.getElementById("testimonialTotal");
  const progressBar = document.getElementById("testimonialProgress");

  let carouselIndex = 0;
  let maximumIndex = 0;
  let visibleCards = 1;
  let carouselTimer = null;
  let touchStartX = 0;
  let touchStartY = 0;

  if (totalCounter) totalCounter.textContent = String(cards.length).padStart(2, "0");

  const updateCarousel = (animate = true) => {
    if (!track || !viewport || cards.length === 0) return;

    const firstCard = cards[0];
    const cardWidth = firstCard.getBoundingClientRect().width;
    const trackStyles = window.getComputedStyle(track);
    const gap = Number.parseFloat(trackStyles.columnGap || trackStyles.gap || "0") || 0;
    visibleCards = Math.max(1, Math.round((viewport.clientWidth + gap) / (cardWidth + gap)));

    maximumIndex = Math.max(0, cards.length - visibleCards);
    carouselIndex = Math.min(Math.max(0, carouselIndex), maximumIndex);

    track.style.transition = animate && !reduceMotion.matches
      ? "transform .55s cubic-bezier(.22,.8,.25,1)"
      : "none";
    track.style.transform = `translate3d(-${carouselIndex * (cardWidth + gap)}px, 0, 0)`;

    if (currentCounter) currentCounter.textContent = String(carouselIndex + 1).padStart(2, "0");
    if (progressBar) progressBar.style.width = `${((carouselIndex + 1) / Math.max(1, maximumIndex + 1)) * 100}%`;

    cards.forEach((card, index) => {
      const isVisible = index >= carouselIndex && index < carouselIndex + visibleCards;
      card.setAttribute("aria-hidden", isVisible ? "false" : "true");
    });
  };

  const goToNextTestimonial = () => {
    carouselIndex = carouselIndex >= maximumIndex ? 0 : carouselIndex + 1;
    updateCarousel(true);
  };

  const goToPreviousTestimonial = () => {
    carouselIndex = carouselIndex <= 0 ? maximumIndex : carouselIndex - 1;
    updateCarousel(true);
  };

  const stopCarousel = () => {
    if (carouselTimer) window.clearInterval(carouselTimer);
    carouselTimer = null;
  };

  const startCarousel = () => {
    stopCarousel();
    if (reduceMotion.matches || maximumIndex === 0) return;
    carouselTimer = window.setInterval(goToNextTestimonial, 5600);
  };

  previousButton?.addEventListener("click", () => {
    goToPreviousTestimonial();
    startCarousel();
    trackEvent("testimonial_previous");
  });

  nextButton?.addEventListener("click", () => {
    goToNextTestimonial();
    startCarousel();
    trackEvent("testimonial_next");
  });

  carousel?.addEventListener("mouseenter", stopCarousel);
  carousel?.addEventListener("mouseleave", startCarousel);
  carousel?.addEventListener("focusin", stopCarousel);
  carousel?.addEventListener("focusout", startCarousel);

  viewport?.addEventListener("touchstart", (event) => {
    touchStartX = event.changedTouches[0]?.clientX || 0;
    touchStartY = event.changedTouches[0]?.clientY || 0;
    stopCarousel();
  }, { passive: true });

  viewport?.addEventListener("touchend", (event) => {
    const touchEndX = event.changedTouches[0]?.clientX || 0;
    const touchEndY = event.changedTouches[0]?.clientY || 0;
    const deltaX = touchEndX - touchStartX;
    const deltaY = touchEndY - touchStartY;

    if (Math.abs(deltaX) > 45 && Math.abs(deltaX) > Math.abs(deltaY)) {
      deltaX < 0 ? goToNextTestimonial() : goToPreviousTestimonial();
      trackEvent("testimonial_swipe", { direction: deltaX < 0 ? "next" : "previous" });
    }
    startCarousel();
  }, { passive: true });

  const carouselResizeObserver = "ResizeObserver" in window && viewport
    ? new ResizeObserver(() => updateCarousel(false))
    : null;
  if (carouselResizeObserver && viewport) carouselResizeObserver.observe(viewport);

  window.addEventListener("resize", () => updateCarousel(false), { passive: true });
  document.addEventListener("visibilitychange", () => {
    document.hidden ? stopCarousel() : startCarousel();
  });

  updateCarousel(false);
  startCarousel();

  /* FAQ: uma resposta aberta por vez */
  document.querySelectorAll(".faq details").forEach((details) => {
    details.addEventListener("toggle", () => {
      if (!details.open) return;
      document.querySelectorAll(".faq details").forEach((other) => {
        if (other !== details) other.open = false;
      });
      trackEvent("faq_open", { question: details.querySelector("summary")?.textContent?.trim() || "" });
    });
  });

  /* Cliques rastreáveis */
  document.querySelectorAll("[data-track]").forEach((element) => {
    element.addEventListener("click", () => {
      trackEvent(element.dataset.track || "cta_click", {
        label: element.textContent?.trim() || "",
        destination: element.getAttribute("href") || ""
      });
    });
  });

  /* Visualização das seções */
  if ("IntersectionObserver" in window) {
    const seenSections = new Set();
    const sectionObserver = new IntersectionObserver((entries) => {
      entries.forEach((entry) => {
        if (!entry.isIntersecting) return;
        const sectionName = entry.target.dataset.section;
        if (!sectionName || seenSections.has(sectionName)) return;
        seenSections.add(sectionName);
        trackEvent("section_view", { section: sectionName });
        sectionObserver.unobserve(entry.target);
      });
    }, { threshold: 0.3 });

    document.querySelectorAll("[data-section]").forEach((section) => sectionObserver.observe(section));
  }

  /* Modais legais acessíveis */
  const activeDialogs = new Set();
  const isDialogElement = (element) => element instanceof HTMLElement && element.tagName === "DIALOG";

  const syncDialogLock = () => {
    document.body.classList.toggle("dialog-open", activeDialogs.size > 0);
  };

  const openDialog = (dialog) => {
    if (!isDialogElement(dialog)) return;
    closeMobileMenu({ restoreScroll: true, restoreFocus: false });

    try {
      if (!dialog.open) dialog.showModal();
    } catch (_) {
      dialog.setAttribute("open", "");
      dialog.classList.add("dialog-fallback-open");
    }

    activeDialogs.add(dialog);
    syncDialogLock();
    const focusTarget = dialog.querySelector("[data-close-dialog], a[href], button:not([disabled])");
    window.setTimeout(() => focusTarget?.focus({ preventScroll: true }), 20);
  };

  const closeDialog = (dialog) => {
    if (!isDialogElement(dialog)) return;
    try {
      if (dialog.open && typeof dialog.close === "function") dialog.close();
      else dialog.removeAttribute("open");
    } catch (_) {
      dialog.removeAttribute("open");
    }
    dialog.classList.remove("dialog-fallback-open");
    activeDialogs.delete(dialog);
    syncDialogLock();
  };

  document.querySelectorAll("[data-open-dialog]").forEach((button) => {
    button.addEventListener("click", () => {
      const dialog = document.getElementById(button.dataset.openDialog || "");
      if (isDialogElement(dialog)) {
        openDialog(dialog);
        trackEvent("legal_modal_open", { document: dialog.id });
      }
    });
  });

  document.querySelectorAll("dialog").forEach((dialog) => {
    dialog.querySelectorAll("[data-close-dialog]").forEach((button) => {
      button.addEventListener("click", () => closeDialog(dialog));
    });

    dialog.addEventListener("click", (event) => {
      if (event.target === dialog) closeDialog(dialog);
    });

    dialog.addEventListener("close", () => {
      activeDialogs.delete(dialog);
      syncDialogLock();
    });
  });

  /* Banner de cookies e persistência de preferências */
  const cookieBanner = document.getElementById("cookieBanner");
  const cookieAcceptButton = document.getElementById("cookieAcceptButton");
  const cookieNecessaryButton = document.getElementById("cookieNecessaryButton");
  const cookiePreferencesButton = document.getElementById("cookiePreferencesButton");

  const hideCookieBanner = () => {
    if (!cookieBanner) return;
    cookieBanner.hidden = true;
  };

  const showCookieBanner = ({ force = false } = {}) => {
    if (!cookieBanner || cfg.cookieConsentEnabled === false) return;
    if (!force && cookieConsent) return;
    cookieBanner.hidden = false;
    window.setTimeout(() => cookieBanner.querySelector("button")?.focus({ preventScroll: true }), 20);
  };

  const updateOptionalConsentState = (granted) => {
    const dataLayer = ensureDataLayer();
    window.gtag = window.gtag || function (...args) { dataLayer.push(args); };
    window.gtag("consent", "update", {
      analytics_storage: granted ? "granted" : "denied",
      ad_storage: granted ? "granted" : "denied",
      ad_user_data: granted ? "granted" : "denied",
      ad_personalization: granted ? "granted" : "denied"
    });
    if (typeof window.fbq === "function") {
      window.fbq("consent", granted ? "grant" : "revoke");
    }
  };

  const persistCookieConsent = (choice) => {
    cookieConsent = choice === "all" ? "all" : "necessary";
    writeStoredValue(consentStorageKey, cookieConsent);
    writeCookie(consentCookieName, cookieConsent, cfg.cookiePreferenceDays || 180);
    hideCookieBanner();
    updateOptionalConsentState(hasOptionalConsent());
    if (hasOptionalConsent()) {
      initOptionalIntegrations();
      trackEvent("cookie_consent_updated", { choice: cookieConsent });
    }
  };

  cookieAcceptButton?.addEventListener("click", () => persistCookieConsent("all"));
  cookieNecessaryButton?.addEventListener("click", () => persistCookieConsent("necessary"));
  cookiePreferencesButton?.addEventListener("click", () => showCookieBanner({ force: true }));

  /* Efeitos sonoros originais e discretos para cliques */
  let audioContext = null;
  const playInterfaceSound = (accent = false) => {
    if (!cfg.clickSoundsEnabled) return;
    const AudioContextClass = window.AudioContext || window.webkitAudioContext;
    if (!AudioContextClass) return;

    try {
      audioContext = audioContext || new AudioContextClass();
      if (audioContext.state === "suspended") audioContext.resume().catch(() => {});

      const now = audioContext.currentTime;
      const gain = audioContext.createGain();
      const first = audioContext.createOscillator();
      const second = audioContext.createOscillator();
      const volume = Math.min(.12, Math.max(.01, Number(cfg.clickSoundVolume) || .055));

      first.type = "triangle";
      second.type = "sine";
      first.frequency.setValueAtTime(accent ? 420 : 310, now);
      first.frequency.exponentialRampToValueAtTime(accent ? 650 : 440, now + .07);
      second.frequency.setValueAtTime(accent ? 860 : 620, now);
      second.frequency.exponentialRampToValueAtTime(accent ? 720 : 520, now + .09);

      gain.gain.setValueAtTime(.0001, now);
      gain.gain.exponentialRampToValueAtTime(volume, now + .008);
      gain.gain.exponentialRampToValueAtTime(.0001, now + .11);

      first.connect(gain);
      second.connect(gain);
      gain.connect(audioContext.destination);
      first.start(now);
      second.start(now + .014);
      first.stop(now + .12);
      second.stop(now + .12);
    } catch (_) {
      // Falhas de áudio não interrompem a navegação.
    }
  };

  document.addEventListener("pointerdown", (event) => {
    if (!event.isTrusted) return;
    const interactive = event.target.closest("a, button, summary, [role='button']");
    if (!interactive || interactive.matches(":disabled, [aria-disabled='true']")) return;
    const accent = interactive.matches(".button-primary, .button-buy, .urgency-cta, .timed-offer-cta");
    playInterfaceSound(accent);
  }, { passive: true });

  /* Vídeo de apresentação antes da abertura do site */
  const introGate = document.getElementById("introGate");
  const introYoutubeFrame = document.getElementById("introYoutubeFrame");
  const introLocalVideo = document.getElementById("introLocalVideo");
  const introVideoPlaceholder = document.getElementById("introVideoPlaceholder");
  const introEnterButton = document.getElementById("introEnterButton");
  const introSoundButton = document.getElementById("introSoundButton");
  const introSessionKey = "missaoVI_intro_seen_v3";
  let introWasOpened = false;

  const rememberIntro = () => {
    if (!cfg.introShowOncePerSession) return;
    try { sessionStorage.setItem(introSessionKey, "1"); } catch (_) {}
  };

  const closeIntro = () => {
    if (!introGate || introGate.hidden) return;
    introGate.classList.remove("is-open");
    introGate.setAttribute("aria-hidden", "true");
    document.body.classList.remove("intro-open");
    rememberIntro();

    if (introLocalVideo) {
      introLocalVideo.pause();
      introLocalVideo.currentTime = 0;
    }
    if (introYoutubeFrame) introYoutubeFrame.removeAttribute("src");

    window.setTimeout(() => { introGate.hidden = true; }, reduceMotion.matches ? 0 : 260);
    document.dispatchEvent(new CustomEvent("missionvi:introclosed"));
    trackEvent("intro_closed");
  };

  const setupIntro = () => {
    if (!introGate || !cfg.introEnabled) return false;
    if (cfg.introShowOncePerSession) {
      try { if (sessionStorage.getItem(introSessionKey) === "1") return false; } catch (_) {}
    }

    const youtubeId = extractYouTubeId(cfg.introVideoYoutubeUrl || cfg.missionVideoYoutubeUrl);
    const localUrl = String(cfg.introVideoLocalUrl || cfg.missionVideoLocalUrl || "").trim();
    const poster = String(cfg.introVideoPoster || cfg.missionVideoPoster || cfg.heroVideoPoster || "").trim();
    const canEmbedYouTube = /^https?:$/.test(window.location.protocol);

    if (!localUrl && !(youtubeId && canEmbedYouTube)) return false;

    introYoutubeFrame.hidden = true;
    introYoutubeFrame.removeAttribute("src");
    introLocalVideo.hidden = true;
    introLocalVideo.removeAttribute("src");
    introVideoPlaceholder.hidden = true;
    introSoundButton.hidden = false;

    if (localUrl) {
      introLocalVideo.src = localUrl;
      if (poster) introLocalVideo.poster = poster;
      introLocalVideo.muted = true;
      introLocalVideo.hidden = false;
      introLocalVideo.load();
    } else if (youtubeId) {
      introYoutubeFrame.src = buildYouTubeEmbedUrl(youtubeId, {
        autoplay: "1",
        mute: "1",
        controls: "1"
      });
      introYoutubeFrame.hidden = false;
    }

    introGate.hidden = false;
    introGate.setAttribute("aria-hidden", "false");
    document.body.classList.add("intro-open");
    introWasOpened = true;
    window.requestAnimationFrame(() => introGate.classList.add("is-open"));
    window.setTimeout(() => introEnterButton?.focus({ preventScroll: true }), 40);

    if (!introLocalVideo.hidden) {
      const promise = introLocalVideo.play();
      promise?.catch?.(() => {});
    }

    trackEvent("intro_opened");
    return true;
  };

  const musicToggleFloat = document.getElementById("musicToggleFloat");
  const siteMusicAudio = new Audio();
  siteMusicAudio.loop = true;
  siteMusicAudio.volume = Number(cfg.siteMusicVolume || 0.45);
  siteMusicAudio.preload = "auto";
  siteMusicAudio.src = String(cfg.siteMusicUrl || "").trim();

  let ambientMusicEnabled = false;

  const updateMusicToggle = () => {
    if (!musicToggleFloat) return;
    const isOn = ambientMusicEnabled;
    musicToggleFloat.setAttribute("aria-pressed", String(isOn));
    musicToggleFloat.setAttribute("aria-label", isOn ? "Desligar música de fundo" : "Entrar no clima");
    musicToggleFloat.classList.toggle("is-on", isOn);
    musicToggleFloat.querySelector(".music-toggle-text")?.replaceChildren(document.createTextNode(isOn ? "DESLIGAR" : "ENTRE NO CLIMA"));
  };

  const setAmbientMusicEnabled = (enabled) => {
    if (!siteMusicAudio.src) {
      musicToggleFloat?.setAttribute("aria-disabled", "true");
      musicToggleFloat?.setAttribute("title", "Adicione um arquivo MP3 em siteMusicUrl para ativar a música");
      return;
    }

    ambientMusicEnabled = enabled;
    if (enabled) {
      siteMusicAudio.volume = Number(cfg.siteMusicVolume || 0.45);
      siteMusicAudio.play().catch(() => {});
    } else {
      siteMusicAudio.pause();
    }

    updateMusicToggle();
  };

  if (!String(cfg.siteMusicUrl || "").trim()) {
    musicToggleFloat?.setAttribute("aria-disabled", "true");
    musicToggleFloat?.setAttribute("title", "Adicione o arquivo MP3 em siteMusicUrl");
  }

  updateMusicToggle();

  musicToggleFloat?.addEventListener("click", () => {
    if (!siteMusicAudio.src) return;
    setAmbientMusicEnabled(!ambientMusicEnabled);
    trackEvent(ambientMusicEnabled ? "music_disabled" : "music_enabled");
  });

  const toggleIntroVideoSound = () => {
    if (introLocalVideo && !introLocalVideo.hidden) {
      introLocalVideo.muted = false;
      introLocalVideo.volume = .75;
    }
    if (introYoutubeFrame && !introYoutubeFrame.hidden) {
      introYoutubeFrame.contentWindow?.postMessage(JSON.stringify({ event: "command", func: "unMute", args: [] }), "https://www.youtube-nocookie.com");
    }
    introSoundButton.textContent = "SOM DO VÍDEO ATIVO";
    introSoundButton.disabled = true;
    trackEvent("intro_sound_enabled");
  };

  introEnterButton?.addEventListener("click", closeIntro);
  introSoundButton?.addEventListener("click", toggleIntroVideoSound);

  introLocalVideo?.addEventListener("ended", () => {
    if (cfg.introAutoEnterOnLocalVideoEnd) closeIntro();
  });

  introLocalVideo?.addEventListener("error", () => {
    introLocalVideo.hidden = true;
    introVideoPlaceholder.hidden = false;
    introSoundButton.hidden = true;
  });

  document.addEventListener("keydown", (event) => {
    if (event.key === "Escape" && introGate && !introGate.hidden) closeIntro();
  });

  /* Oferta temporária, sem reiniciar o prazo ao recarregar a página */
  const timedOfferDialog = document.getElementById("timedOfferDialog");
  const timedOfferCountdown = document.getElementById("timedOfferCountdown");
  const timedOfferCta = document.getElementById("timedOfferCta");
  const timedOfferCampaignId = String(cfg.timedOfferCampaignId || "oferta-v1").replace(/[^a-z0-9_-]/gi, "-");
  const timedOfferStorageKey = `missaoVI_timed_offer_expiry_${timedOfferCampaignId}`;
  const timedOfferShownKey = `missaoVI_timed_offer_shown_${timedOfferCampaignId}`;
  const timedOfferCookieName = `missaoVI_offer_${timedOfferCampaignId}`;
  const offerPurchaseButton = document.getElementById("offerPurchaseButton");
  const timedOfferDiscount = document.querySelector("[data-timed-discount]");
  let timedOfferInterval = null;
  let timedOfferScheduled = false;

  const originalPriceNumber = parsePriceNumber(cfg.timedOfferOriginalPrice);
  const specialPriceNumber = parsePriceNumber(cfg.timedOfferSpecialPrice);
  if (timedOfferDiscount && originalPriceNumber && specialPriceNumber !== null && specialPriceNumber < originalPriceNumber) {
    const discount = Math.round((1 - specialPriceNumber / originalPriceNumber) * 100);
    timedOfferDiscount.textContent = `${discount}% OFF`;
  }

  const readTimedOfferExpiry = () => {
    const localValue = Number(readStoredValue(timedOfferStorageKey) || 0);
    if (localValue) return localValue;
    return Number(readCookie(timedOfferCookieName) || 0);
  };

  const persistTimedOfferExpiry = (expiry) => {
    writeStoredValue(timedOfferStorageKey, expiry);
    const durationDays = Math.max(1, Math.ceil(((Number(cfg.timedOfferDurationSeconds) || 600) + 86400) / 86400));
    writeCookie(timedOfferCookieName, expiry, durationDays);
  };

  const updateTimedOfferClock = (expiry) => {
    const remaining = Math.max(0, expiry - Date.now());
    const totalSeconds = Math.ceil(remaining / 1000);
    const minutes = String(Math.floor(totalSeconds / 60)).padStart(2, "0");
    const seconds = String(totalSeconds % 60).padStart(2, "0");
    if (timedOfferCountdown) timedOfferCountdown.textContent = `${minutes}:${seconds}`;

    if (remaining <= 0) {
      if (timedOfferInterval) window.clearInterval(timedOfferInterval);
      timedOfferInterval = null;
      if (timedOfferCta) {
        timedOfferCta.setAttribute("aria-disabled", "true");
        timedOfferCta.removeAttribute("href");
        timedOfferCta.textContent = "CONDIÇÃO ENCERRADA";
      }
      window.setTimeout(() => closeDialog(timedOfferDialog), 700);
      trackEvent("timed_offer_expired");
    }
  };

  const showTimedOffer = ({ force = false, source = "timer" } = {}) => {
    if (!(timedOfferDialog instanceof HTMLDialogElement) || !cfg.timedOfferEnabled) return false;
    if (!force) {
      try { if (sessionStorage.getItem(timedOfferShownKey) === "1") return false; } catch (_) {}
    }

    let expiry = readTimedOfferExpiry();
    if (expiry && expiry <= Date.now()) return false;

    if (!expiry) {
      const durationSeconds = Math.max(60, Number(cfg.timedOfferDurationSeconds) || 600);
      expiry = Date.now() + durationSeconds * 1000;
      persistTimedOfferExpiry(expiry);
    }

    try { sessionStorage.setItem(timedOfferShownKey, "1"); } catch (_) {}
    if (timedOfferInterval) window.clearInterval(timedOfferInterval);
    openDialog(timedOfferDialog);
    updateTimedOfferClock(expiry);
    timedOfferInterval = window.setInterval(() => updateTimedOfferClock(expiry), 1000);
    trackEvent("timed_offer_opened", {
      source,
      original_price: cfg.timedOfferOriginalPrice || "",
      special_price: cfg.timedOfferSpecialPrice || ""
    });
    return true;
  };

  const scheduleTimedOffer = () => {
    if (timedOfferScheduled || !cfg.timedOfferEnabled || cfg.timedOfferAutoOpen === false) return;
    if (!String(cfg.timedOfferOriginalPrice || "").trim() || !String(cfg.timedOfferSpecialPrice || "").trim()) return;
    timedOfferScheduled = true;
    const delay = Math.max(0, Number(cfg.timedOfferDelaySeconds) || 40) * 1000;
    window.setTimeout(() => showTimedOffer({ source: "timer" }), delay);
  };

  offerPurchaseButton?.addEventListener("click", (event) => {
    if (cfg.timedOfferOpenOnPurchaseClick === false) return;
    const opened = showTimedOffer({ force: true, source: "offer_click" });
    if (opened) event.preventDefault();
  });

  timedOfferCta?.addEventListener("click", () => {
    trackEvent("timed_offer_checkout_click", {
      value: cfg.timedOfferSpecialPrice || "",
      destination: timedOfferCta.href || ""
    });
  });

  const scheduleCookieBanner = () => {
    if (cfg.cookieConsentEnabled === false || cookieConsent) return;
    window.setTimeout(() => showCookieBanner(), 500);
  };

  const introOpened = setupIntro();
  if (introOpened) {
    document.addEventListener("missionvi:introclosed", scheduleTimedOffer, { once: true });
    document.addEventListener("missionvi:introclosed", scheduleCookieBanner, { once: true });
  } else {
    scheduleTimedOffer();
    scheduleCookieBanner();
  }

  /* Links internos fora do menu mobile */
  document.querySelectorAll('a[href^="#"]').forEach((link) => {
    if (link.closest("#mobileMenu") || link.hasAttribute("data-open-dialog")) return;

    link.addEventListener("click", (event) => {
      const selector = link.getAttribute("href");
      if (!selector || selector === "#") return;

      let target;
      try { target = document.querySelector(selector); } catch (_) { return; }
      if (!target) return;

      event.preventDefault();
      scrollToTarget(target);
    });
  });

})();
