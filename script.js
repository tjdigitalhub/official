/* TJ DIGITAL HUB — site behaviour (vanilla JavaScript) */
(() => {
  "use strict";

  /* ---------- Settings you can edit ---------- */
  const CONFIG = {
    whatsapp: "917358121096",
    social: { facebook: "", youtube: "" }, // paste your page links between the quotes
    slideDelay: 5000,
  };

  const $ = (s, el = document) => el.querySelector(s);
  const $$ = (s, el = document) => [...el.querySelectorAll(s)];
  const root = document.documentElement;
  const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  const waUrl = (text) =>
    `https://wa.me/${CONFIG.whatsapp}` + (text ? `?text=${encodeURIComponent(text)}` : "");

  /* ---------- Loading screen ---------- */
  root.classList.add("ready");
  const finishLoading = () => {
    $("#loader").classList.add("done");
    root.classList.add("loaded");
  };
  if (reduced || document.readyState === "complete") finishLoading();
  else {
    window.addEventListener("load", () => setTimeout(finishLoading, 500), { once: true });
    setTimeout(finishLoading, 2500); // never wait too long on a slow connection
  }

  /* ---------- Header, active link, back to top ---------- */
  const header = $("#header");
  const topBtn = $("#top-fab");
  const links = $$(".nav-link");
  const sections = links.map((a) => $(a.getAttribute("href")));

  const onScroll = () => {
    header.classList.toggle("scrolled", window.scrollY > 30);
    topBtn.classList.toggle("show", window.scrollY > 600);
    const atEnd = window.innerHeight + window.scrollY >= root.scrollHeight - 4;
    const line = window.scrollY + window.innerHeight * 0.35;
    let current = 0;
    sections.forEach((s, i) => {
      if (s.offsetTop <= line) current = i;
    });
    if (atEnd) current = sections.length - 1;
    links.forEach((a, i) => {
      a.classList.toggle("active", i === current);
      if (i === current) a.setAttribute("aria-current", "true");
      else a.removeAttribute("aria-current");
    });
  };
  window.addEventListener("scroll", onScroll, { passive: true });
  onScroll();
  topBtn.addEventListener("click", () => window.scrollTo({ top: 0 }));

  /* ---------- Mobile menu and services dropdown ---------- */
  const nav = $("#nav");
  const burger = $("#hamburger");
  const drop = $(".has-drop");
  const dropBtn = $(".drop-toggle");

  const setDrop = (open) => {
    drop.classList.toggle("open", open);
    dropBtn.setAttribute("aria-expanded", open);
  };
  const setMenu = (open) => {
    nav.classList.toggle("open", open);
    header.classList.toggle("menu-open", open);
    burger.setAttribute("aria-expanded", open);
    burger.setAttribute("aria-label", open ? "Close menu" : "Open menu");
    if (!open) setDrop(false);
  };
  burger.addEventListener("click", () => setMenu(!nav.classList.contains("open")));
  dropBtn.addEventListener("click", () => setDrop(!drop.classList.contains("open")));
  nav.addEventListener("click", (e) => {
    if (e.target.closest("a")) setMenu(false);
  });
  document.addEventListener("click", (e) => {
    if (!header.contains(e.target)) setMenu(false);
    else if (!drop.contains(e.target)) setDrop(false);
  });

  // A link to one service scrolls to its card and highlights it
  $$('a[href^="#service-"]').forEach((a) =>
    a.addEventListener("click", () => {
      const card = $(a.getAttribute("href"));
      card.classList.add("in", "flash");
      setTimeout(() => card.classList.remove("flash"), 2600);
    }),
  );

  /* ---------- Scroll reveal ---------- */
  const reveals = $$(".reveal");
  if ("IntersectionObserver" in window) {
    const observer = new IntersectionObserver(
      (entries) =>
        entries.forEach((entry) => {
          if (!entry.isIntersecting) return;
          entry.target.classList.add("in");
          observer.unobserve(entry.target);
        }),
      { threshold: 0.12 },
    );
    reveals.forEach((el) => observer.observe(el));
  } else reveals.forEach((el) => el.classList.add("in"));

  /* ---------- Parallax, 3D tilt, particles (mouse and motion permitting) ---------- */
  const hero = $(".hero");
  const finePointer = window.matchMedia("(hover: hover) and (pointer: fine)").matches;

  if (!reduced && finePointer) {
    const layers = $$(".layer");
    hero.addEventListener("pointermove", (e) => {
      const x = e.clientX / window.innerWidth - 0.5;
      const y = e.clientY / window.innerHeight - 0.5;
      layers.forEach((l) => {
        const d = Number(l.dataset.depth);
        l.style.transform = `translate3d(${x * d}px, ${y * d}px, 0)`;
      });
    });
    $$(".service-card").forEach((card) => {
      card.addEventListener("pointermove", (e) => {
        const r = card.getBoundingClientRect();
        const x = (e.clientX - r.left) / r.width - 0.5;
        const y = (e.clientY - r.top) / r.height - 0.5;
        card.style.transform = `rotateX(${-y * 10}deg) rotateY(${x * 10}deg) translateY(-4px)`;
      });
      card.addEventListener("pointerleave", () => {
        card.style.transform = "";
      });
    });
  }

  const canvas = $("#particles");
  const ctx = canvas.getContext("2d");
  if (ctx && !reduced) {
    let dots = [],
      w = 0,
      h = 0,
      frame = 0;
    const resize = () => {
      const ratio = Math.min(window.devicePixelRatio || 1, 2);
      w = canvas.clientWidth;
      h = canvas.clientHeight;
      canvas.width = w * ratio;
      canvas.height = h * ratio;
      ctx.setTransform(ratio, 0, 0, ratio, 0, 0);
      dots = Array.from({ length: Math.min(80, Math.round(w / 16)) }, () => ({
        x: Math.random() * w,
        y: Math.random() * h,
        r: Math.random() * 1.8 + 0.5,
        v: Math.random() * 0.35 + 0.1,
        p: Math.random() * 6,
      }));
    };
    const draw = (t) => {
      ctx.clearRect(0, 0, w, h);
      dots.forEach((d) => {
        d.y -= d.v;
        if (d.y < -4) {
          d.y = h + 4;
          d.x = Math.random() * w;
        }
        ctx.globalAlpha = 0.35 + 0.45 * Math.abs(Math.sin(t / 900 + d.p));
        ctx.fillStyle = "#F8D77A";
        ctx.beginPath();
        ctx.arc(d.x, d.y, d.r, 0, 7);
        ctx.fill();
      });
      frame = requestAnimationFrame(draw);
    };
    resize();
    window.addEventListener("resize", resize);
    // Only animate while the hero is on screen
    new IntersectionObserver(([entry]) => {
      cancelAnimationFrame(frame);
      if (entry.isIntersecting) frame = requestAnimationFrame(draw);
    }).observe(hero);
  }

  /* ---------- Dialog helpers ---------- */
  const openDialog = (d) => {
    d.showModal();
    document.body.classList.add("locked");
  };
  $$("dialog").forEach((d) => {
    d.addEventListener("click", (e) => {
      if (e.target === d || e.target.closest("[data-close]")) d.close();
    });
    d.addEventListener("close", () => {
      document.body.classList.remove("locked");
      const video = $("video", d);
      if (video) video.pause();
    });
  });

  /* ---------- Service details ("Know More") ---------- */
  const DETAILS = {
    "ai-video": ["Promotional and product videos", "Business advertisements", "Short reels for social media"],
    poster: ["Promotional posters", "Festival creatives", "Product advertisements and social media designs"],
    content: ["Captions", "Advertising copy", "Promotional content and brand storytelling"],
    social: ["Instagram and Facebook management", "Content planning", "Audience engagement and brand growth"],
    "google-ads": ["Search campaigns", "Display advertisements", "Lead generation and optimization"],
    website: ["Business websites", "Responsive landing pages", "Modern website design"],
    "meta-ads": [
      "Facebook and Instagram ads",
      "Lead generation and audience targeting",
      "Campaign optimization",
    ],
  };
  const modal = $("#modal");
  let chosenService = "";
  $$(".know-more").forEach((btn) =>
    btn.addEventListener("click", () => {
      const card = btn.closest(".service-card");
      chosenService = card.dataset.service;
      $("#modal-title").textContent = $("h3", card).textContent;
      $("#modal-text").textContent = $("p", card).textContent;
      $("#modal-list").replaceChildren(
        ...DETAILS[btn.dataset.key].map((text) => {
          const li = document.createElement("li");
          li.textContent = text;
          return li;
        }),
      );
      openDialog(modal);
    }),
  );
  $("#modal-enquire").addEventListener("click", () => {
    modal.close();
    $("#service").value = chosenService;
    $("#contact").scrollIntoView();
    $("#name").focus({ preventScroll: true });
  });

  /* ---------- Portfolio filters and lightbox ---------- */
  const works = $$(".work");
  $$(".filter").forEach((btn) =>
    btn.addEventListener("click", () => {
      $$(".filter").forEach((b) => {
        b.classList.toggle("active", b === btn);
        b.setAttribute("aria-pressed", b === btn);
      });
      works.forEach((work) => {
        const show = btn.dataset.filter === "all" || work.dataset.category === btn.dataset.filter;
        work.hidden = !show;
        work.classList.remove("pop");
        if (show) {
          void work.offsetWidth;
          work.classList.add("pop");
        }
      });
    }),
  );

  const lightbox = $("#lightbox");
  let shown = [],
    index = 0;
  const showWork = (i) => {
    index = (i + shown.length) % shown.length;
    const work = shown[index];
    const img = $("img", work);
    let media;
    if (work.dataset.video) {
      media = document.createElement("video");
      Object.assign(media, {
        src: work.dataset.video,
        controls: true,
        autoplay: true,
        playsInline: true,
        poster: img.src,
      });
    } else {
      media = document.createElement("img");
      media.src = img.src;
      media.alt = img.alt;
    }
    $("#lb-media").replaceChildren(media);
    $("#lb-caption").textContent = $("strong", work).textContent;
  };
  works.forEach((work) =>
    $(".work-open", work).addEventListener("click", () => {
      shown = works.filter((w) => !w.hidden);
      showWork(shown.indexOf(work));
      openDialog(lightbox);
    }),
  );
  $(".lb-prev").addEventListener("click", () => showWork(index - 1));
  $(".lb-next").addEventListener("click", () => showWork(index + 1));
  lightbox.addEventListener("keydown", (e) => {
    if (e.key === "ArrowLeft") showWork(index - 1);
    if (e.key === "ArrowRight") showWork(index + 1);
  });

  /* ---------- Testimonial slider ---------- */
  const slider = $("#slider");
  const track = $(".track", slider);
  const slides = $$(".slide", slider);
  const dotsBox = $(".dots", slider);
  let slide = 0,
    timer;
  const dots = slides.map((_, i) => {
    const b = document.createElement("button");
    b.type = "button";
    b.setAttribute("aria-label", `Show testimonial ${i + 1}`);
    b.addEventListener("click", () => goTo(i));
    dotsBox.append(b);
    return b;
  });
  function goTo(i) {
    slide = (i + slides.length) % slides.length;
    track.style.transform = `translateX(-${slide * 100}%)`;
    dots.forEach((d, n) => d.setAttribute("aria-current", n === slide));
    slides.forEach((s, n) => {
      s.inert = n !== slide;
    });
  }
  const stop = () => clearInterval(timer);
  const play = () => {
    stop();
    if (!reduced) timer = setInterval(() => goTo(slide + 1), CONFIG.slideDelay);
  };
  $(".prev", slider).addEventListener("click", () => goTo(slide - 1));
  $(".next", slider).addEventListener("click", () => goTo(slide + 1));
  slider.addEventListener("mouseenter", stop);
  slider.addEventListener("mouseleave", play);
  slider.addEventListener("focusin", stop);
  slider.addEventListener("focusout", play);
  let touchX = 0;
  slider.addEventListener(
    "touchstart",
    (e) => {
      touchX = e.touches[0].clientX;
      stop();
    },
    { passive: true },
  );
  slider.addEventListener("touchend", (e) => {
    const diff = e.changedTouches[0].clientX - touchX;
    if (Math.abs(diff) > 40) goTo(slide + (diff < 0 ? 1 : -1));
    play();
  });
  goTo(0);
  play();

  /* ---------- Enquiry form -> WhatsApp click-to-chat ---------- */
  const form = $("#enquiry");
  const status = $("#form-status");
  const RULES = {
    name: (v) => (v.length >= 2 ? "" : "Please enter your full name."),
    phone: (v) =>
      /^\+?[\d\s()-]+$/.test(v) && v.replace(/\D/g, "").length >= 10 && v.replace(/\D/g, "").length <= 13
        ? ""
        : "Please enter a valid phone number (10 digits).",
    email: (v) => (/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(v) ? "" : "Please enter a valid email address."),
    service: (v) => (v ? "" : "Please choose a service."),
    message: (v) => (v ? "" : "Please write a short message."),
  };
  const validate = (key) => {
    const field = form.elements[key];
    const error = RULES[key](field.value.trim());
    $(`#${key}-error`).textContent = error;
    field.setAttribute("aria-invalid", Boolean(error));
    field.setAttribute("aria-describedby", `${key}-error`);
    return !error;
  };
  Object.keys(RULES).forEach((key) =>
    form.elements[key].addEventListener("input", () => {
      if (form.elements[key].getAttribute("aria-invalid") === "true") validate(key);
    }),
  );

  form.addEventListener("submit", (e) => {
    e.preventDefault();
    status.textContent = "";
    const invalid = Object.keys(RULES).filter((key) => !validate(key));
    if (invalid.length) {
      form.elements[invalid[0]].focus();
      return;
    }

    const v = (key) => form.elements[key].value.trim();
    const message = [
      "Hello TJ Digital Hub!",
      "",
      "I am interested in your digital marketing services.",
      "",
      `Name: ${v("name")}`,
      `Phone: ${v("phone")}`,
      `Email: ${v("email")}`,
      `Business Name: ${v("business") || "-"}`,
      `Interested Service: ${v("service")}`,
      `Message: ${v("message")}`,
      "",
      "Please contact me regarding your services.",
    ].join("\n");

    const url = waUrl(message);
    window.open(url, "_blank", "noopener");
    const link = document.createElement("a");
    Object.assign(link, { href: url, target: "_blank", rel: "noopener", textContent: "open WhatsApp here" });
    status.replaceChildren(
      "Your enquiry is ready. Press SEND in WhatsApp to deliver it. If nothing opened, ",
      link,
      ".",
    );
  });

  /* ---------- Social links without an address yet ---------- */
  const toast = $("#toast");
  let toastTimer;
  const notify = (text) => {
    toast.textContent = text;
    toast.classList.add("show");
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => toast.classList.remove("show"), 2600);
  };
  $$("[data-social]").forEach((a) => {
    const url = CONFIG.social[a.dataset.social];
    if (url) Object.assign(a, { href: url, target: "_blank", rel: "noopener" });
    else
      a.addEventListener("click", (e) => {
        e.preventDefault();
        notify(`Our ${a.getAttribute("aria-label")} page is coming soon.`);
      });
  });

  /* ---------- FAQ chatbot (predefined answers, no AI API) ---------- */
  const FAQ = [
    {
      keys: /price|pricing|cost|charge|rate|fee|budget|how much|package/i,
      text: 'Pricing depends on what your business needs, and we keep it affordable. Tap "Talk to Our Team on WhatsApp" below for a quote.',
    },
    {
      keys: /contact|team|phone|call|whatsapp|number|reach|talk/i,
      text: "Phone / WhatsApp: 7358121096\nInstagram: @tj_digitalhub\nLocation: Kolathur, Chennai\n\nUse the WhatsApp button below to talk to our team.",
    },
    {
      keys: /meta|facebook ad|instagram ad|fb ad/i,
      text: "Meta Ads: Facebook and Instagram advertisements, lead generation campaigns, audience targeting and campaign optimization.\n\nWhat would you like to promote?",
    },
    {
      keys: /google|search ad|display|ppc/i,
      text: "Google Ads: search campaigns, display advertisements, lead generation and campaign optimization.\n\nWhich product or area do you want customers from?",
    },
    {
      keys: /video|reel/i,
      text: "AI Video Creation: AI-powered promotional videos, product videos, business advertisements and reels.",
    },
    {
      keys: /poster|flyer|festival|design creative/i,
      text: "Poster Making: promotional posters, festival creatives, product advertisements and social media designs.",
    },
    {
      keys: /web ?site|\bweb\b|landing/i,
      text: "Website Creation: professional business websites, responsive landing pages and modern website designs.",
    },
    {
      keys: /content|caption|writ|copy|story/i,
      text: "Content Writing: creative captions, advertising copy, promotional content and brand storytelling.",
    },
    {
      keys: /social|instagram|facebook|manag|follower|engage/i,
      text: "Social Media Management & Marketing: Instagram and Facebook management, content planning, audience engagement and brand growth.",
    },
    {
      keys: /service|offer|what.*do|help/i,
      text: "Our seven services:\n• AI Video Creation\n• Poster Making\n• Content Writing\n• Social Media Management & Marketing\n• Google Ads\n• Website Creation\n• Meta Ads\n\nWhich one interests you?",
    },
    { keys: /where|location|address|chennai|kolathur/i, text: "We are in Kolathur, Chennai, Tamil Nadu." },
    { keys: /^(hi|hello|hey|vanakkam)\b/i, text: "Hello! Ask me about any of our services." },
    { keys: /thank/i, text: "You are welcome! We look forward to helping your business grow." },
  ];

  /* Reply provider. To use a real AI later, replace the body with a call to YOUR OWN
     server, for example:
       const res = await fetch('/api/chat', { method: 'POST',
         headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ message }) });
       return (await res.json()).reply;
     Keep the AI API key on that server. Never put it in this file. */
  async function getReply(message) {
    const match = FAQ.find((item) => item.keys.test(message));
    return match
      ? match.text
      : "I can answer questions about our services, pricing and contact details. For anything else, please use the WhatsApp button below to reach our team.";
  }

  const chat = $("#chat");
  const chatFab = $("#chat-fab");
  const log = $("#chat-log");
  let welcomed = false;

  const addBubble = (text, who) => {
    const el = document.createElement("div");
    el.className = `bubble ${who}`;
    el.textContent = text; // textContent keeps visitor input from running as HTML
    log.append(el);
    log.scrollTop = log.scrollHeight;
    return el;
  };
  const botSay = async (promise) => {
    const typing = addBubble("", "bot");
    typing.classList.add("typing");
    typing.setAttribute("aria-label", "Assistant is typing");
    typing.append(...[1, 2, 3].map(() => document.createElement("i")));
    let text;
    try {
      [text] = await Promise.all([promise, new Promise((done) => setTimeout(done, 700))]);
    } catch {
      text = "Sorry, something went wrong. Please contact us on WhatsApp.";
    }
    typing.remove();
    addBubble(text, "bot");
  };
  const ask = (message) => {
    addBubble(message, "user");
    botSay(getReply(message));
  };
  const setChat = (open) => {
    chat.classList.toggle("open", open);
    chat.inert = !open;
    chatFab.setAttribute("aria-expanded", open);
    if (open) {
      setMenu(false);
      if (!welcomed) {
        welcomed = true;
        botSay(
          Promise.resolve("Hello! Welcome to TJ Digital Hub.\n\nHow can we help grow your business today?"),
        );
      }
      if (finePointer) setTimeout(() => $("#chat-input").focus(), 100);
    }
  };
  chatFab.addEventListener("click", () => setChat(!chat.classList.contains("open")));
  $("#chat-close").addEventListener("click", () => {
    setChat(false);
    chatFab.focus();
  });
  $$("#quick button").forEach((b) => b.addEventListener("click", () => ask(b.textContent)));
  $("#chat-form").addEventListener("submit", (e) => {
    e.preventDefault();
    const input = $("#chat-input");
    const text = input.value.trim();
    if (!text) return;
    input.value = "";
    ask(text);
  });

  document.addEventListener("keydown", (e) => {
    if (e.key !== "Escape") return;
    setMenu(false);
    if (chat.classList.contains("open")) setChat(false);
  });
})();
