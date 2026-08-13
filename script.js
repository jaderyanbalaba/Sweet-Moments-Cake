/* ===== Sweet Moments — Cake Studio ===== */
(function () {
  "use strict";

  /* ---------- Data ---------- */
  const categories = [
    { id: "all",       label: "All Cakes" },
    { id: "kids",      label: "Kids" },
    { id: "adults",    label: "Adults" },
    { id: "milestone", label: "50+ Milestones" },
    { id: "wedding",   label: "Wedding" },
    { id: "custom",    label: "Custom" },
  ];

  // Real photos (downloaded locally from Wikimedia Commons, CC-licensed).
  const cakes = [
    { id: 1, name: "Rainbow Adventure",  category: "kids",      price: 1650, rating: 4.9, reviews: 86,  badge: "Kids' Favorite", image: "images/cake_rainbow.jpg",  description: "Vanilla confetti cake with silky buttercream, rainbow layers, and playful toppers." },
    { id: 2, name: "Dinosaur Party",     category: "kids",      price: 1850, rating: 4.8, reviews: 62,  badge: "Popular",        image: "images/cake_kids.jpg",     description: "Chocolate cake with cookies-and-cream filling and a friendly dinosaur theme." },
    { id: 3, name: "Midnight Chocolate", category: "adults",    price: 1950, rating: 4.9, reviews: 104, badge: "Bestseller",     image: "images/cake_chocolate.jpg",description: "Deep chocolate layers, dark ganache, crisp pearls, and a refined modern finish." },
    { id: 4, name: "Rosé Garden",        category: "adults",    price: 2100, rating: 4.7, reviews: 51,  badge: "Elegant",        image: "images/cake_rose.jpg",     description: "Strawberry cream cake dressed with floral piping and delicate gold details." },
    { id: 5, name: "Golden Fifty",       category: "milestone", price: 2450, rating: 5.0, reviews: 44,  badge: "Milestone Pick", image: "images/cake_golden.jpg",   description: "A sophisticated golden celebration cake, perfect for 50th birthdays and anniversaries." },
    { id: 6, name: "Timeless Celebration", category: "milestone", price: 2350, rating: 4.8, reviews: 39, badge: "Classic",        image: "images/cake_anniversary.jpg", description: "Ube velvet layers with cream cheese frosting and tasteful milestone accents." },
    { id: 7, name: "Ivory Romance",      category: "wedding",   price: 8500, rating: 5.0, reviews: 71,  badge: "Wedding Favorite", image: "images/cake_wedding_tier.jpg", description: "A three-tier wedding centerpiece with handcrafted florals and your choice of flavors." },
    { id: 8, name: "Modern Pearl",       category: "wedding",   price: 7200, rating: 4.9, reviews: 55,  badge: "New",             image: "images/cake_wedding_min.jpg", description: "Minimalist two-tier cake with pearl details, clean lines, and subtle metallic accents." },
    { id: 9, name: "Your Dream Cake",    category: "custom",    price: 2500, rating: 4.9, reviews: 128, badge: "Made for You",    image: "images/cake_custom.jpg",   description: "Share your theme, colors, flavor, and inspiration. We will turn it into an edible centerpiece." },
    { id: 10, name: "Berry Cupcake Tower", category: "custom",  price: 1200, rating: 4.8, reviews: 67,  badge: "Crowd Pleaser",  image: "images/cake_cupcake.jpg",  description: "A tower of hand-frosted cupcakes in your chosen flavors — perfect for parties." },
  ];

  const money = new Intl.NumberFormat("en-PH", { style: "currency", currency: "PHP", maximumFractionDigits: 0 });

  /* ---------- State ---------- */
  let active = "all";
  let query = "";
  let sort = "featured";
  let favorites = [];
  let cart = [];

  /* ---------- Helpers ---------- */
  const $ = (s, ctx) => (ctx || document).querySelector(s);
  const $$ = (s, ctx) => Array.from((ctx || document).querySelectorAll(s));
  const catLabel = (id) => (categories.find((c) => c.id === id) || {}).label || "";

  function getFiltered() {
    let list = cakes.filter(
      (c) => (active === "all" || c.category === active) &&
             c.name.toLowerCase().includes(query.toLowerCase())
    );
    if (sort === "low")    list = list.slice().sort((a, b) => a.price - b.price);
    if (sort === "high")   list = list.slice().sort((a, b) => b.price - a.price);
    if (sort === "rating") list = list.slice().sort((a, b) => b.rating - a.rating);
    return list;
  }

  function cartCount() { return cart.reduce((s, i) => s + i.qty, 0); }
  function subtotal()  { return cart.reduce((s, i) => s + i.price * i.qty, 0); }

  function toast(msg) {
    const t = $("#toast");
    t.textContent = msg;
    t.hidden = false;
    requestAnimationFrame(() => t.classList.add("show"));
    clearTimeout(t._timer);
    t._timer = setTimeout(() => {
      t.classList.remove("show");
      setTimeout(() => (t.hidden = true), 300);
    }, 1800);
  }

  /* ---------- Render: categories ---------- */
  function renderCategories() {
    const row = $("#catRow");
    row.innerHTML = "";
    categories.forEach((c) => {
      const b = document.createElement("button");
      b.className = "cat-btn" + (c.id === active ? " active" : "");
      b.textContent = c.label;
      b.addEventListener("click", () => {
        active = c.id;
        renderCategories();
        renderCakes();
        scrollTo("shop");
      });
      row.appendChild(b);
    });
  }

  /* ---------- Render: cake grid ---------- */
  function renderCakes() {
    const grid = $("#cakeGrid");
    const list = getFiltered();
    grid.innerHTML = "";
    $("#emptyState").hidden = list.length > 0;

    list.forEach((cake, i) => {
      const card = document.createElement("article");
      card.className = "card";
      card.style.animationDelay = i * 40 + "ms";
      const isFav = favorites.includes(cake.id);
      card.innerHTML = `
        <div class="card-art">
          <img src="${cake.image}" alt="${cake.name}" loading="lazy" />
          <span class="card-badge">${cake.badge}</span>
          <button class="fav-toggle ${isFav ? "on" : ""}" data-fav="${cake.id}" aria-label="Toggle favorite">${isFav ? "♥" : "♡"}</button>
        </div>
        <div class="card-body">
          <p class="card-cat">${catLabel(cake.category)}</p>
          <div class="card-row">
            <h3>${cake.name}</h3>
            <span class="rating"><span class="star">★</span>${cake.rating}</span>
          </div>
          <p class="card-desc">${cake.description}</p>
          <div class="card-foot">
            <div class="price"><small>Starts at</small><b>${money.format(cake.price)}</b></div>
            <button class="btn btn-primary" data-view="${cake.id}">View cake</button>
          </div>
        </div>`;
      grid.appendChild(card);
    });
  }

  /* ---------- Cart ---------- */
  function addToCart(cake) {
    const exists = cart.find((i) => i.id === cake.id);
    if (exists) exists.qty += 1;
    else cart.push({ ...cake, qty: 1 });
    renderCart();
    updateBadges();
    openDrawer("#cartDrawer", "#overlay");
    toast("Added to your cake box 🎂");
  }

  function changeQty(id, delta) {
    const item = cart.find((i) => i.id === id);
    if (!item) return;
    item.qty += delta;
    if (item.qty <= 0) cart = cart.filter((i) => i.id !== id);
    renderCart();
    updateBadges();
  }

  function renderCart() {
    const body = $("#cartBody");
    if (cart.length === 0) {
      body.innerHTML = `<div class="cart-empty"><div>🛍<p style="font-weight:700;margin-top:.5rem">Your cake box is empty</p><p style="font-size:.85rem">Add something sweet to get started.</p></div></div>`;
    } else {
      body.innerHTML = "";
      cart.forEach((item) => {
        const row = document.createElement("div");
        row.className = "cart-item";
        row.innerHTML = `
          <img src="${item.image}" alt="${item.name}" />
          <div style="flex:1;min-width:0">
            <p class="ci-name">${item.name}</p>
            <p class="ci-price">${money.format(item.price)}</p>
            <div class="qty">
              <button data-dec="${item.id}" aria-label="Decrease">−</button>
              <span>${item.qty}</span>
              <button data-inc="${item.id}" aria-label="Increase">+</button>
            </div>
          </div>`;
        body.appendChild(row);
      });
    }
    $("#subtotal").textContent = money.format(subtotal());
  }

  /* ---------- Favorites ---------- */
  function toggleFav(id) {
    if (favorites.includes(id)) favorites = favorites.filter((x) => x !== id);
    else favorites.push(id);
    renderCakes();
    renderFavorites();
    updateBadges();
  }

  function renderFavorites() {
    const body = $("#favBody");
    if (favorites.length === 0) {
      body.innerHTML = `<div class="cart-empty"><div>♡<p style="font-weight:700;margin-top:.5rem">No favorites yet</p><p style="font-size:.85rem">Tap the heart on a cake to save it here.</p></div></div>`;
      return;
    }
    body.innerHTML = "";
    favorites.forEach((id) => {
      const cake = cakes.find((c) => c.id === id);
      if (!cake) return;
      const el = document.createElement("div");
      el.className = "fav-item";
      el.innerHTML = `
        <img src="${cake.image}" alt="${cake.name}" />
        <div class="fi-body">
          <span class="fi-name">${cake.name}</span>
          <span class="fi-price">${money.format(cake.price)}</span>
        </div>`;
      el.addEventListener("click", () => openModal(cake));
      body.appendChild(el);
    });
  }

  function updateBadges() {
    const c = $("#cartCount");
    c.textContent = cartCount();
    const f = $("#favCount");
    f.textContent = favorites.length;
  }

  /* ---------- Modal ---------- */
  let currentCake = null;
  function openModal(cake) {
    currentCake = cake;
    $("#modalArt").innerHTML = `<img src="${cake.image}" alt="${cake.name}" />`;
    $("#modalCat").textContent = catLabel(cake.category);
    $("#modalName").textContent = cake.name;
    $("#modalRating").innerHTML = `<span class="star">★</span> ${cake.rating}`;
    $("#modalReviews").textContent = `(${cake.reviews} reviews)`;
    $("#modalDesc").textContent = cake.description;
    $("#modalPrice").textContent = money.format(cake.price);
    $("#flavorSelect").selectedIndex = 0;
    $("#sizeSelect").selectedIndex = 0;
    const ov = $("#modalOverlay");
    ov.hidden = false;
    requestAnimationFrame(() => ov.classList.add("show"));
    document.body.style.overflow = "hidden";
  }
  function closeModal() {
    const ov = $("#modalOverlay");
    ov.classList.remove("show");
    setTimeout(() => (ov.hidden = true), 250);
    document.body.style.overflow = "";
    currentCake = null;
  }

  /* ---------- Drawers ---------- */
  function openDrawer(sel, overlaySel) {
    $(sel).classList.add("open");
    $(sel).setAttribute("aria-hidden", "false");
    if (overlaySel) {
      const ov = $(overlaySel);
      ov.hidden = false;
      document.body.style.overflow = "hidden";
    }
  }
  function closeDrawer(sel, overlaySel) {
    $(sel).classList.remove("open");
    $(sel).setAttribute("aria-hidden", "true");
    if (overlaySel) $(overlaySel).hidden = true;
    document.body.style.overflow = "";
  }

  /* ---------- Scroll ---------- */
  function scrollTo(id) {
    const el = document.getElementById(id);
    if (el) el.scrollIntoView({ behavior: "smooth", block: "start" });
    $("#mobileNav").classList.remove("open");
  }

  /* ---------- Wire up ---------- */
  function init() {
    renderCategories();
    renderCakes();
    renderCart();
    renderFavorites();
    updateBadges();

    // Smooth-scroll buttons
    $$("[data-scroll]").forEach((b) =>
      b.addEventListener("click", () => scrollTo(b.dataset.scroll))
    );

    // Custom CTAs -> set category to custom & scroll to shop
    const goCustom = () => { active = "custom"; renderCategories(); renderCakes(); scrollTo("shop"); };
    $("#customCta").addEventListener("click", goCustom);
    $("#customCta2").addEventListener("click", goCustom);

    // Search + sort
    $("#searchInput").addEventListener("input", (e) => { query = e.target.value; renderCakes(); });
    $("#sortSelect").addEventListener("change", (e) => { sort = e.target.value; renderCakes(); });

    // Grid delegation (view + favorite)
    $("#cakeGrid").addEventListener("click", (e) => {
      const view = e.target.closest("[data-view]");
      const fav = e.target.closest("[data-fav]");
      if (view) {
        const cake = cakes.find((c) => c.id === +view.dataset.view);
        if (cake) openModal(cake);
      } else if (fav) {
        toggleFav(+fav.dataset.fav);
      }
    });

    // Cart drawer
    $("#cartBtn").addEventListener("click", () => openDrawer("#cartDrawer", "#overlay"));
    $("#cartClose").addEventListener("click", () => closeDrawer("#cartDrawer", "#overlay"));
    $("#cartBody").addEventListener("click", (e) => {
      const inc = e.target.closest("[data-inc]");
      const dec = e.target.closest("[data-dec]");
      if (inc) changeQty(+inc.dataset.inc, 1);
      if (dec) changeQty(+dec.dataset.dec, -1);
    });
    $("#checkoutBtn").addEventListener("click", () => {
      if (!cart.length) return;
      toast("Pre-order received! We'll message you to confirm 💌");
      cart = [];
      renderCart();
      updateBadges();
      closeDrawer("#cartDrawer", "#overlay");
    });

    // Favorites drawer
    $("#favBtn").addEventListener("click", () => openDrawer("#favDrawer", "#overlay"));
    $("#favClose").addEventListener("click", () => closeDrawer("#favDrawer", "#overlay"));

    // Overlay closes any open drawer
    $("#overlay").addEventListener("click", () => {
      closeDrawer("#cartDrawer", null);
      closeDrawer("#favDrawer", null);
      $("#overlay").hidden = true;
      document.body.style.overflow = "";
    });

    // Modal
    $("#modalClose").addEventListener("click", closeModal);
    $("#modalOverlay").addEventListener("click", (e) => { if (e.target.id === "modalOverlay") closeModal(); });
    $("#modalAdd").addEventListener("click", () => {
      if (currentCake) { addToCart(currentCake); closeModal(); }
    });

    // Mobile menu
    $("#menuBtn").addEventListener("click", () => $("#mobileNav").classList.toggle("open"));

    // ESC closes modal / drawers
    document.addEventListener("keydown", (e) => {
      if (e.key === "Escape") {
        if (!$("#modalOverlay").hidden) closeModal();
        if ($("#cartDrawer").classList.contains("open")) closeDrawer("#cartDrawer", "#overlay");
        if ($("#favDrawer").classList.contains("open")) closeDrawer("#favDrawer", "#overlay");
      }
    });

    // Reveal-on-scroll
    const io = new IntersectionObserver((entries) => {
      entries.forEach((en) => { if (en.isIntersecting) { en.target.classList.add("in"); io.unobserve(en.target); } });
    }, { threshold: 0.15 });
    $$(".reveal").forEach((el) => io.observe(el));
  }

  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", init);
  else init();
})();
