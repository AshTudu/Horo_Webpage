/* ============================================================
   HORO TRIBAL FOODS — script.js
   All interactivity: sticky nav, reveal-on-scroll, carousels,
   testimonials slider, cart/wishlist, newsletter, toasts.
   ============================================================ */
(function () {
  "use strict";

  /* ---------- Tiny helpers ---------- */
  const $  = (sel, ctx = document) => ctx.querySelector(sel);
  const $$ = (sel, ctx = document) => [...ctx.querySelectorAll(sel)];

  /* ============================================================
     DATA — bestseller products & testimonials
  ============================================================= */
  const PRODUCTS = [
    { name: "Sal Leaf Poha",  sub: "Traditional Flattened Rice", price: 120, rating: 4.7, reviews: 128, color: "#C9921F" },
    { name: "Multi Millet",   sub: "Health Mix",                price: 250, rating: 4.8, reviews: 96,  color: "#4A5A35" },
    { name: "Ragi Cookies",   sub: "Jaggery & Millets",         price: 150, rating: 4.6, reviews: 75,  color: "#A6442E" },
    { name: "Sattu Mix",      sub: "Protein Rich Mix",          price: 180, rating: 4.7, reviews: 63,  color: "#8B5E3C" },
    { name: "Forest Honey",   sub: "Raw & Unfiltered",          price: 320, rating: 4.9, reviews: 154, color: "#C9921F" },
    { name: "Bamboo Pickle",  sub: "Tribal Recipe",             price: 140, rating: 4.5, reviews: 41,  color: "#4A5A35" },
    { name: "Mahua Laddu",    sub: "Naturally Sweet",           price: 210, rating: 4.6, reviews: 58,  color: "#A6442E" },
    { name: "Combo Box",      sub: "Best Value Pack",           price: 699, rating: 4.9, reviews: 212, color: "#2F241D" }
  ];

  const TESTIMONIALS = [
    { stars: 5, quote: "The millet mix has become a breakfast staple at home. You can truly taste the difference real, honest ingredients make.", name: "Ananya Mehta", role: "Bengaluru" },
    { stars: 5, quote: "Knowing my purchase supports tribal farmers makes every bite feel meaningful. The ragi cookies are absolutely addictive!", name: "Rohan Das", role: "Kolkata" },
    { stars: 5, quote: "Beautifully packaged, wholesome and rooted in real culture. HORO is the kind of brand I'm proud to keep in my kitchen.", name: "Priya Nair", role: "Mumbai" },
    { stars: 4, quote: "The Sal Leaf Poha takes me right back to my grandmother's kitchen. Authentic flavour with modern convenience.", name: "Karan Singh", role: "Delhi" }
  ];

  /* ============================================================
     STATE
  ============================================================= */
  let cartCount = 0;
  const wishlist = new Set();

  /* ============================================================
     1. STICKY NAVBAR — shadow on scroll
  ============================================================= */
  const navbar = $("#navbar");
  const onScroll = () => {
    navbar.classList.toggle("is-scrolled", window.scrollY > 10);
    $("#toTop").classList.toggle("is-show", window.scrollY > 600);
  };
  window.addEventListener("scroll", onScroll, { passive: true });
  onScroll();

  /* ============================================================
     2. MOBILE MENU
  ============================================================= */
  const hamburger = $("#hamburger");
  const navMenu = $("#navMenu");
  hamburger.addEventListener("click", () => {
    const open = navMenu.classList.toggle("is-open");
    hamburger.classList.toggle("is-open", open);
    hamburger.setAttribute("aria-expanded", String(open));
    document.body.style.overflow = open ? "hidden" : "";
  });
  // close menu on link click
  $$(".nav__link").forEach(link =>
    link.addEventListener("click", () => {
      navMenu.classList.remove("is-open");
      hamburger.classList.remove("is-open");
      hamburger.setAttribute("aria-expanded", "false");
      document.body.style.overflow = "";
    })
  );

  /* ============================================================
     3. ACTIVE NAV LINK ON SCROLL (scroll-spy)
  ============================================================= */
  const navLinks = $$(".nav__link");
  const sections = navLinks
    .map(l => document.querySelector(l.getAttribute("href")))
    .filter(Boolean);

  const spy = new IntersectionObserver(
    entries => {
      entries.forEach(e => {
        if (e.isIntersecting) {
          const id = "#" + e.target.id;
          navLinks.forEach(l => l.classList.toggle("is-active", l.getAttribute("href") === id));
        }
      });
    },
    { rootMargin: "-45% 0px -50% 0px" }
  );
  sections.forEach(s => spy.observe(s));

  /* ============================================================
     4. REVEAL ON SCROLL (with optional stagger via data-delay)
  ============================================================= */
  const revealObserver = new IntersectionObserver(
    (entries, obs) => {
      entries.forEach(e => {
        if (e.isIntersecting) {
          const delay = e.target.dataset.delay || 0;
          e.target.style.transitionDelay = `${delay}ms`;
          e.target.classList.add("is-visible");
          obs.unobserve(e.target);
        }
      });
    },
    { threshold: 0.12, rootMargin: "0px 0px -40px 0px" }
  );
  $$(".reveal").forEach(el => revealObserver.observe(el));

  /* ============================================================
     5. TOAST helper
  ============================================================= */
  const toastEl = $("#toast");
  let toastTimer;
  function toast(msg) {
    toastEl.innerHTML = `<span aria-hidden="true">✓</span> ${msg}`;
    toastEl.classList.add("is-show");
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => toastEl.classList.remove("is-show"), 2400);
  }

  /* ============================================================
     6. CART + WISHLIST counters
  ============================================================= */
  function updateBadges() {
    $$("[data-cart-count]").forEach(b => (b.textContent = cartCount));
    $$("[data-wish-count]").forEach(b => (b.textContent = wishlist.size));
  }
  function addToCart(name) {
    cartCount++;
    updateBadges();
    toast(`${name} added to cart`);
  }
  function toggleWish(name, btn) {
    if (wishlist.has(name)) {
      wishlist.delete(name);
      btn && btn.classList.remove("is-active");
      toast(`${name} removed from wishlist`);
    } else {
      wishlist.add(name);
      btn && btn.classList.add("is-active");
      toast(`${name} saved to wishlist`);
    }
    updateBadges();
  }

  /* ============================================================
     7. RENDER BESTSELLER PRODUCTS
  ============================================================= */
  function starString(rating) {
    const full = Math.round(rating);
    return "★".repeat(full) + "☆".repeat(5 - full);
  }

  const track = $("#bestTrack");
  PRODUCTS.forEach(p => {
    const li = document.createElement("li");
    li.className = "product";
    li.style.setProperty("--p", p.color);
    li.innerHTML = `
      <div class="product__media">
        <div class="product__pouch" style="--p:${p.color}">
          <span>HORO</span><small>Tribal</small>
        </div>
        <button class="product__wish" aria-label="Add ${p.name} to wishlist">
          <svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M20.8 4.6a5.5 5.5 0 0 0-7.8 0L12 5.6l-1-1a5.5 5.5 0 0 0-7.8 7.8l1 1L12 21l7.8-7.6 1-1a5.5 5.5 0 0 0 0-7.8z"/></svg>
        </button>
      </div>
      <div class="product__body">
        <h3 class="product__title">${p.name}</h3>
        <p class="product__sub">${p.sub}</p>
        <div class="product__rating">
          <span class="product__stars">${starString(p.rating)}</span>
          <span>${p.rating} (${p.reviews})</span>
        </div>
        <div class="product__foot">
          <span class="product__price">₹${p.price}</span>
          <button class="product__add">Add to Cart</button>
        </div>
      </div>`;
    // wire up buttons
    $(".product__add", li).addEventListener("click", () => addToCart(p.name));
    $(".product__wish", li).addEventListener("click", e => toggleWish(p.name, e.currentTarget));
    track.appendChild(li);
  });

  /* ============================================================
     8. BESTSELLER CAROUSEL
  ============================================================= */
  const prevBtn = $(".carousel__nav--prev");
  const nextBtn = $(".carousel__nav--next");
  let index = 0;

  function perView() {
    const w = window.innerWidth;
    if (w <= 460) return 1;
    if (w <= 720) return 1.6;
    if (w <= 980) return 2;
    return 4;
  }
  function maxIndex() {
    return Math.max(0, PRODUCTS.length - Math.floor(perView()));
  }
  function goTo(i) {
    index = Math.max(0, Math.min(i, maxIndex()));
    const card = track.children[0];
    if (!card) return;
    const gap = parseFloat(getComputedStyle(track).gap) || 22;
    const step = card.getBoundingClientRect().width + gap;
    track.style.transform = `translateX(${-index * step}px)`;
    prevBtn.disabled = index === 0;
    nextBtn.disabled = index >= maxIndex();
  }
  prevBtn.addEventListener("click", () => goTo(index - 1));
  nextBtn.addEventListener("click", () => goTo(index + 1));
  window.addEventListener("resize", () => goTo(index));
  goTo(0);

  // swipe support
  let touchX = null;
  $(".carousel__viewport").addEventListener("touchstart", e => (touchX = e.touches[0].clientX), { passive: true });
  $(".carousel__viewport").addEventListener("touchend", e => {
    if (touchX === null) return;
    const dx = e.changedTouches[0].clientX - touchX;
    if (Math.abs(dx) > 50) goTo(index + (dx < 0 ? 1 : -1));
    touchX = null;
  });

  /* ============================================================
     9. TESTIMONIALS SLIDER (auto-rotating)
  ============================================================= */
  const tTrack = $("#testiTrack");
  const tDots = $("#testiDots");
  let tIndex = 0, tTimer;

  TESTIMONIALS.forEach((t, i) => {
    const initials = t.name.split(" ").map(n => n[0]).slice(0, 2).join("");
    const slide = document.createElement("div");
    slide.className = "testi__slide";
    slide.innerHTML = `
      <div class="testi__stars">${"★".repeat(t.stars)}${"☆".repeat(5 - t.stars)}</div>
      <p class="testi__quote">“${t.quote}”</p>
      <div class="testi__author">
        <span class="testi__avatar">${initials}</span>
        <span class="testi__name">${t.name}</span>
        <span class="testi__role">${t.role}</span>
      </div>`;
    tTrack.appendChild(slide);

    const dot = document.createElement("button");
    dot.setAttribute("aria-label", `Review ${i + 1}`);
    if (i === 0) dot.classList.add("is-active");
    dot.addEventListener("click", () => { goTesti(i); resetTesti(); });
    tDots.appendChild(dot);
  });

  function goTesti(i) {
    tIndex = (i + TESTIMONIALS.length) % TESTIMONIALS.length;
    tTrack.style.transform = `translateX(${-tIndex * 100}%)`;
    $$("button", tDots).forEach((d, di) => d.classList.toggle("is-active", di === tIndex));
  }
  function resetTesti() {
    clearInterval(tTimer);
    tTimer = setInterval(() => goTesti(tIndex + 1), 5000);
  }
  resetTesti();

  /* ============================================================
     10. HERO carousel dots (rotate pack arrangement)
  ============================================================= */
  const heroDots = $$(".dot-btn");
  const stage = $(".hero__stage");
  const arrangements = [
    ["pack--back", "pack--mid", "pack--front"],
    ["pack--mid", "pack--front", "pack--back"],
    ["pack--front", "pack--back", "pack--mid"]
  ];
  let heroIdx = 0;
  function setHero(i) {
    heroIdx = i;
    const packs = $$(".pack", stage);
    packs.forEach((pk, pi) => {
      pk.classList.remove("pack--back", "pack--mid", "pack--front");
      pk.classList.add(arrangements[i][pi]);
    });
    heroDots.forEach((d, di) => d.classList.toggle("is-active", di === i));
  }
  heroDots.forEach((d, i) => d.addEventListener("click", () => setHero(i)));
  let heroTimer = setInterval(() => setHero((heroIdx + 1) % 3), 4500);
  // pause hero rotation on hover
  $(".hero__showcase").addEventListener("mouseenter", () => clearInterval(heroTimer));
  $(".hero__showcase").addEventListener("mouseleave", () => {
    heroTimer = setInterval(() => setHero((heroIdx + 1) % 3), 4500);
  });

  /* ============================================================
     11. CATEGORY CARD clicks
  ============================================================= */
  $$(".cat-card").forEach(card =>
    card.addEventListener("click", e => {
      e.preventDefault();
      toast(`Browsing ${$("h3", card).textContent}`);
      document.querySelector("#bestsellers").scrollIntoView({ behavior: "smooth" });
    })
  );

  /* ============================================================
     12. NEWSLETTER form
  ============================================================= */
  const form = $("#newsletterForm");
  const note = $("#newsletterNote");
  form.addEventListener("submit", e => {
    e.preventDefault();
    const email = $(".newsletter__input", form).value.trim();
    const valid = /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);
    if (!valid) {
      note.style.color = "#f0b8a0";
      note.textContent = "Please enter a valid email address.";
      return;
    }
    note.style.color = "var(--gold)";
    note.textContent = "🎉 You're in! Check your inbox for your 10% off code.";
    form.reset();
    toast("Subscribed successfully");
  });

  /* ============================================================
     13. NAV action icons (search / account / wishlist / cart)
  ============================================================= */
  $$("[data-action]").forEach(btn => {
    btn.addEventListener("click", () => {
      const action = btn.dataset.action;
      const labels = {
        search: "Search coming soon",
        wishlist: `Wishlist — ${wishlist.size} item(s)`,
        account: "Account area coming soon",
        cart: `Cart — ${cartCount} item(s)`
      };
      toast(labels[action] || "Coming soon");
    });
  });

  /* ============================================================
     14. SMOOTH ANCHOR SCROLL (offset for sticky header)
  ============================================================= */
  $$('a[href^="#"]').forEach(a => {
    a.addEventListener("click", e => {
      const id = a.getAttribute("href");
      if (id === "#" || id.length < 2) return;
      const target = document.querySelector(id);
      if (!target) return;
      e.preventDefault();
      const offset = 110;
      const top = target.getBoundingClientRect().top + window.scrollY - offset;
      window.scrollTo({ top, behavior: "smooth" });
    });
  });

  /* ---------- Back to top ---------- */
  $("#toTop").addEventListener("click", () =>
    window.scrollTo({ top: 0, behavior: "smooth" })
  );

  updateBadges();
  console.log("%cHORO Tribal Foods ✦ ready", "color:#C9921F;font-weight:bold");
})();
