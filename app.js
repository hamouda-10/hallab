(() => {
  'use strict';

  const CONFIG = window.HALLAB_CONFIG;
  const CATEGORIES = window.HALLAB_CATEGORIES;
  const PRODUCTS = window.HALLAB_PRODUCTS;
  const GOVERNORATES = window.HALLAB_GOVERNORATES;
  const PAYMENT_METHODS = window.HALLAB_PAYMENT_METHODS;
  const TRAY_PIECES = window.HALLAB_TRAY_PIECES;
  const ALBUM_PAGES = window.HALLAB_ALBUM_PAGES;

  const STORAGE_KEYS = {
    cart: 'hallab_eg_cart_v1',
    orders: 'hallab_eg_orders_v1',
    promo: 'hallab_eg_promo_v1',
    gift: 'hallab_eg_gift_v1',
    bannerDismissed: 'hallab_eg_banner_closed_v1'
  };

  const PAYMENT_ICONS = {
    instapay: '<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8"><path d="M13 2 4 14h7l-1 8 9-12h-7l1-8Z"/></svg>',
    wallet: '<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7"><rect x="3" y="6" width="18" height="13" rx="2"/><path d="M3 10h18M16 14h2"/></svg>',
    card: '<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7"><rect x="2.5" y="5" width="19" height="14" rx="2"/><path d="M2.5 10h19M6.5 15h5"/></svg>',
    fawry: '<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7"><path d="M5 4h14v16l-3-2-4 2-4-2-3 2V4Z"/><path d="M8.5 9h7M8.5 13h5"/></svg>',
    cod: '<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7"><rect x="2" y="6" width="20" height="12" rx="2"/><circle cx="12" cy="12" r="2.8"/></svg>'
  };

  const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const $ = (s, root = document) => root.querySelector(s);
  const $$ = (s, root = document) => [...root.querySelectorAll(s)];
  const clamp = n => Math.max(0, Math.min(1, n));
  const ease = n => { const u = clamp(n); return u * u * (3 - 2 * u); };

  function esc(val) {
    return String(val ?? '')
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&#39;');
  }

  function formatEGP(num) {
    return `${Math.round(Number(num) || 0).toLocaleString('en-US')} ${CONFIG.currency}`;
  }

  function toArabicCount(n) {
    return Number(n || 0).toLocaleString('en-US');
  }

  function safeReadJSON(key, fallback) {
    try {
      const raw = localStorage.getItem(key);
      return raw ? JSON.parse(raw) : fallback;
    } catch {
      return fallback;
    }
  }

  function safeWriteJSON(key, value) {
    try {
      localStorage.setItem(key, JSON.stringify(value));
    } catch {
      // تجاهل أخطاء التخزين في التصفح الخاص
    }
  }

  let toastTimer = null;
  function showToast(msg) {
    const el = $('#toast');
    if (!el) return;
    el.textContent = msg;
    el.classList.add('show');
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => el.classList.remove('show'), 2600);
  }

  async function copyText(text, successMsg) {
    try {
      await navigator.clipboard.writeText(text);
      showToast(successMsg || 'تم النسخ بنجاح.');
    } catch {
      showToast(text);
    }
  }

  function getProduct(id) {
    return PRODUCTS.find(p => p.id === id) || null;
  }

  function getVariant(product, variantId) {
    return product.variants.find(v => v.id === variantId) || product.variants[0];
  }

  // ——— حالة التطبيق ———
  const state = {
    activeCategory: 'all',
    search: '',
    sort: 'popular',
    selectedVariants: Object.fromEntries(PRODUCTS.map(p => [p.id, p.variants[0].id])),
    cart: safeReadJSON(STORAGE_KEYS.cart, []),
    appliedPromo: safeReadJSON(STORAGE_KEYS.promo, null),
    gift: safeReadJSON(STORAGE_KEYS.gift, { enabled: false, note: '' }),
    orders: safeReadJSON(STORAGE_KEYS.orders, []),
    trayIndex: 0,
    trayManual: false,
    wheel: { angle: 0 },
    bookIndex: 0,
    bookFlipping: false,
    quickView: { productId: null, variantId: null, qty: 1 },
    checkout: {
      govId: GOVERNORATES[0].id,
      paymentMethod: PAYMENT_METHODS[0].id,
      delivery: null
    }
  };

  state.cart = Array.isArray(state.cart)
    ? state.cart.filter(item => {
        const p = getProduct(item.productId);
        return p && p.variants.some(v => v.id === item.variantId) && Number(item.qty) > 0;
      })
    : [];

  function saveCart() {
    safeWriteJSON(STORAGE_KEYS.cart, state.cart);
  }

  function getCartTotals(govId = state.checkout.govId, paymentId = null) {
    let subtotal = 0;
    let itemCount = 0;
    for (const item of state.cart) {
      const p = getProduct(item.productId);
      if (!p) continue;
      const v = getVariant(p, item.variantId);
      subtotal += v.price * item.qty;
      itemCount += item.qty;
    }

    let discount = 0;
    let promoValid = false;
    if (state.appliedPromo && CONFIG.promoCodes[state.appliedPromo]) {
      const rule = CONFIG.promoCodes[state.appliedPromo];
      if (subtotal >= rule.minOrder && subtotal > 0) {
        promoValid = true;
        discount = rule.type === 'percent'
          ? Math.round((subtotal * rule.value) / 100)
          : Math.min(rule.value, subtotal);
      }
    }

    const afterDiscount = Math.max(0, subtotal - discount);
    const gov = GOVERNORATES.find(g => g.id === govId) || GOVERNORATES[0];
    const freeShipping = afterDiscount >= CONFIG.freeShippingThreshold && itemCount > 0;
    const shippingFee = itemCount === 0 ? 0 : (freeShipping ? 0 : gov.fee);
    const pm = PAYMENT_METHODS.find(m => m.id === paymentId);
    const paymentFee = itemCount > 0 && pm ? pm.extraFee : 0;
    const grandTotal = afterDiscount + shippingFee + paymentFee;

    return { subtotal, itemCount, discount, promoValid, afterDiscount, gov, freeShipping, shippingFee, paymentFee, grandTotal };
  }

  // ——— الهيدر والنوافذ ———
  function initChrome() {
    const banner = $('#promoBanner');
    if (safeReadJSON(STORAGE_KEYS.bannerDismissed, false) && banner) {
      banner.hidden = true;
    }
    $('#closeBanner')?.addEventListener('click', () => {
      if (banner) banner.hidden = true;
      safeWriteJSON(STORAGE_KEYS.bannerDismissed, true);
    });

    $('#navSearchBtn')?.addEventListener('click', () => {
      $('#shop')?.scrollIntoView({ behavior: reduceMotion ? 'auto' : 'smooth' });
      setTimeout(() => $('#shopSearch')?.focus({ preventScroll: true }), 420);
    });

    $('#openCartBtn')?.addEventListener('click', openCartDrawer);
    $('#closeCartBtn')?.addEventListener('click', closeCartDrawer);
    $('#cartBackdrop')?.addEventListener('click', closeCartDrawer);
    $('#footerCartBtn')?.addEventListener('click', openCartDrawer);
    $('#footerOrdersBtn')?.addEventListener('click', openOrdersModal);
    $('#openOrdersFromCart')?.addEventListener('click', () => {
      closeCartDrawer();
      openOrdersModal();
    });

    $$('[data-jump-cat]').forEach(link => {
      link.addEventListener('click', () => setCategory(link.dataset.jumpCat));
    });

    $$('[data-close-dialog]').forEach(btn => {
      btn.addEventListener('click', () => {
        const dlg = document.getElementById(btn.dataset.closeDialog);
        if (dlg?.open) dlg.close();
      });
    });

    $$('dialog.modal').forEach(dlg => {
      dlg.addEventListener('click', e => {
        if (e.target === dlg) dlg.close();
      });
    });

    document.addEventListener('keydown', e => {
      if (e.key === 'Escape' && $('#cartDrawer')?.classList.contains('open')) {
        closeCartDrawer();
      }
    });
  }

  // ——— الواجهة + حركة دوران الصينية عند التمرير (مثل الأصل وأرقى) ———
  function pieceMarkup(piece) {
    return `<div class="piece" style="--cx:-${piece.cx}%;--cy:-${piece.cy}%;--magnify:${piece.mag}%">
      <img draggable="false" src="${esc(piece.img)}.webp" alt="${esc(piece.name)}">
    </div>`;
  }

  function initScrollPalaceAndTray() {
    const opening = $('#openingSection');
    const hall = $('.hall');
    const copy = $('.copy');
    const plate = $('#heroPlatter');
    const wholePlate = $('#wholePlate');
    const tray = $('#tastingTray');
    const treats = $('#treats');
    const center = $('#centerDessert');
    const reveal = $('#trayReveal');
    const cue = $('#scrollCue');
    const lanterns = $$('.lantern');
    const header = $('#siteHeader');
    const progressBar = $('#scrollProgress');
    const album = $('#album');
    const cover = $('#cover');

    // زخرفة إطار الصينية
    const bespoke = $('#bespoke');
    if (bespoke) {
      bespoke.innerHTML = Array.from({ length: 96 }, (_, i) =>
        `<path d="M0-242L6-236L0-230L-6-236Z" transform="rotate(${i * 3.75})" fill="${i % 3 ? 'none' : 'currentColor'}"/>`
      ).join('');
    }

    // شريط الرقعة المتحرك
    const belt = $('.belt-track');
    if (belt) {
      const text = 'كل وشكر <span>✦</span> بقلاوة طرابلس <span>✦</span> عشّ البلبل <span>✦</span> معمول بالفستق <span>✦</span> توصيل لكل مصر <span>✦</span> دفع بالجنيه المصري <span>✦</span> ';
      belt.innerHTML = text.repeat(5);
    }

    // حبات الفستق المتطايرة
    const nutsWrap = $('.nuts');
    if (nutsWrap) {
      const specs = [
        [12, 28, 5.2, 0], [89, 39, 6.8, 0.8], [26, 54, 3.8, 0],
        [9, 68, 8.6, 1.5], [78, 67, 4.2, 0], [81, 20, 3.1, 0],
        [92, 84, 4.4, 1], [19, 88, 5.2, 1], [74, 37, 2.8, 0], [20, 15, 3.2, 0]
      ];
      nutsWrap.innerHTML = specs.map(([x, y, w, blur], i) =>
        `<span style="left:${x}%;top:${y}%;--width:${w}vw;--lag:-${i * 0.65}s;--blur:${blur}px;rotate:${i * 37}deg">
          <img src="nut${i % 4}.webp" alt="" loading="eager">
        </span>`
      ).join('');
    }
    const nuts = $$('.nuts span');

    // غبار ذهبي ناعم يضفي فخامة على القصر
    const dustWrap = $('.gold-dust');
    if (dustWrap && !reduceMotion) {
      dustWrap.innerHTML = Array.from({ length: 18 }, (_, i) => {
        const left = (i * 19 + 7) % 100;
        const top = (i * 29 + 11) % 92;
        const size = 2 + (i % 4);
        const dur = 4 + (i % 5);
        const lag = -(i * 0.5);
        const op = 0.28 + (i % 3) * 0.16;
        return `<i style="left:${left}%;top:${top}%;--s:${size}px;--d:${dur}s;--l:${lag}s;--o:${op}"></i>`;
      }).join('');
    }

    // بناء قطع صينية التذوّق (٨ أصناف)
    if (treats) {
      treats.innerHTML = TRAY_PIECES.map((p, i) =>
        `<button type="button" aria-label="${esc(p.name)}" data-piece-idx="${i}">${pieceMarkup(p)}</button>`
      ).join('');
    }
    const pieces = $$('#treats button');

    function drawRing() {
      pieces.forEach((btn, i) => {
        const a = i * 45 + state.wheel.angle;
        btn.style.transform = `rotate(${a}deg) translateY(-172%) rotate(${-a}deg)`;
      });
    }

    function present(idx, animate = true) {
      state.trayIndex = (idx + TRAY_PIECES.length) % TRAY_PIECES.length;
      const p = TRAY_PIECES[state.trayIndex];
      $('#traySweetName').textContent = p.name;
      $('#traySweetDesc').textContent = p.detail;
      $('#traySweetWeight').textContent = p.weight;
      $('#traySweetPrice').textContent = formatEGP(p.price);
      $('#trayCounter').textContent = `${state.trayIndex + 1} / ${TRAY_PIECES.length}`;
      pieces.forEach((btn, j) => btn.setAttribute('aria-pressed', String(j === state.trayIndex)));

      const old = center.firstElementChild;
      center.insertAdjacentHTML('afterbegin', pieceMarkup(p));
      const end = state.wheel.angle + (((-state.trayIndex * 45 - state.wheel.angle) % 360 + 540) % 360 - 180);

      if (reduceMotion || !animate || !window.gsap) {
        old?.remove();
        state.wheel.angle = end;
        drawRing();
        return;
      }

      window.gsap.to(state.wheel, {
        angle: end,
        duration: 0.85,
        ease: 'power3.inOut',
        onUpdate: drawRing,
        overwrite: true
      });
      if (old) {
        window.gsap.to(old, {
          scale: 0.2,
          rotation: 50,
          opacity: 0,
          duration: 0.3,
          overwrite: true,
          onComplete: () => old.remove()
        });
      }
      window.gsap.fromTo(
        center.firstElementChild,
        { scale: 0.16, opacity: 0, rotation: -42 },
        { scale: 1, opacity: 1, rotation: 0, delay: 0.08, duration: 0.72, ease: 'back.out(1.4)' }
      );
      window.gsap.fromTo(
        '.current > *',
        { opacity: 0, y: 12 },
        { y: 0, opacity: 1, stagger: 0.05, duration: 0.45, ease: 'power3.out', overwrite: true }
      );
    }

    present(0, false);

    function choose(idx) {
      state.trayManual = true;
      present(idx, true);
    }

    $('#before')?.addEventListener('click', () => choose(state.trayIndex - 1));
    $('#after')?.addEventListener('click', () => choose(state.trayIndex + 1));

    let pressX = 0;
    let dragged = false;
    pieces.forEach((btn, i) => {
      btn.addEventListener('click', e => {
        if (!dragged || !e.detail) choose(i);
      });
    });
    plate?.addEventListener('pointerdown', e => {
      pressX = e.clientX;
      dragged = false;
    });
    plate?.addEventListener('pointerup', e => {
      const diff = e.clientX - pressX;
      if (Math.abs(diff) > 35) {
        dragged = true;
        choose(state.trayIndex + Math.sign(diff));
      }
    });

    $('#addTreat')?.addEventListener('click', () => {
      const piece = TRAY_PIECES[state.trayIndex];
      const prod = getProduct(piece.id);
      if (prod) {
        addToCart(prod.id, prod.variants[0].id, 1);
        openCartDrawer();
      }
    });

    // حساب وتحديث الحركة عند التمرير (60fps عبر requestAnimationFrame)
    function handoff() {
      const scrollY = window.scrollY || 0;
      const maxScroll = Math.max(1, document.documentElement.scrollHeight - window.innerHeight);
      if (progressBar) {
        progressBar.style.width = `${clamp(scrollY / maxScroll) * 100}%`;
      }
      header?.classList.toggle('scrolled', scrollY > 60);

      if (!opening || !hall || !plate || !tray || !wholePlate || !reveal || !copy) return;

      const mobile = window.innerWidth <= 760;
      const offset = -opening.getBoundingClientRect().top;
      const raw = clamp(offset / Math.max(1, opening.offsetHeight - hall.offsetHeight));
      const p = reduceMotion ? +(raw > 0.28) : raw;

      const u = ease(p / 0.56);
      const morph = ease((p - 0.18) / 0.34);
      const size = plate.offsetWidth;
      const h = hall.offsetHeight;
      const w = hall.offsetWidth;

      const x = mobile ? 0 : -0.228 * w;
      const y = (mobile ? 0.275 : 0.52) * h - plate.offsetTop - size * 0.5;
      const scale = Math.min(mobile ? 0.84 * w : 0.49 * w, mobile ? 0.43 * h : 0.82 * h) / size;

      plate.style.transform = `translate3d(${x * u}px, ${y * u}px, 0) scale(${1 + (scale - 1) * u + 0.072 * Math.sin(Math.PI * u)}) rotate(${u * 180}deg)`;
      tray.style.transform = `rotate(${-180 * u}deg)`;
      wholePlate.style.clipPath = `circle(${51 * (1 - morph)}% at 50% 50%)`;
      wholePlate.style.opacity = String(1 - ease((morph - 0.62) / 0.38));
      tray.style.visibility = morph === 0 ? 'hidden' : 'visible';
      tray.inert = p < 0.45;

      const revealOp = ease((p - 0.32) / 0.22);
      reveal.style.opacity = String(revealOp);
      reveal.style.visibility = revealOp > 0.01 ? 'visible' : 'hidden';
      reveal.style.transform = `translateY(${(1 - revealOp) * 38}px)`;

      copy.style.opacity = String(1 - ease(p / 0.19));
      copy.style.transform = `translateY(${-p * 165}px)`;
      copy.style.visibility = p > 0.2 ? 'hidden' : 'visible';

      if (cue) {
        const cueOp = 1 - ease(p / 0.08);
        cue.style.opacity = String(cueOp);
        cue.style.pointerEvents = cueOp > 0.2 ? 'auto' : 'none';
      }

      lanterns.forEach((l, idx) => {
        const dir = idx === 0 ? 1 : -1;
        l.style.translate = `${dir * u * 80}px ${-u * 130}px`;
        l.style.opacity = String(1 - ease(p / 0.38));
      });

      nuts.forEach((n, i) => {
        n.style.transform = `translate(${Math.cos(i + 1) * u * 18}vw, ${u * (i % 2 ? -42 : 52)}vh) rotate(${u * 195}deg)`;
        n.style.opacity = String(1 - ease(p / 0.5));
      });

      if (raw < 0.12) state.trayManual = false;
      if (!state.trayManual) {
        const autoIdx = p > 0.9 ? 2 : p > 0.72 ? 1 : 0;
        if (autoIdx !== state.trayIndex) present(autoIdx, true);
      }

      // فتح غلاف دفتر الحلويات مع التمرير
      if (album && cover) {
        const entered = reduceMotion
          ? 1
          : ease((window.innerHeight - album.getBoundingClientRect().top - window.innerHeight * 0.24) / (0.56 * window.innerHeight));
        cover.style.transform = `rotateY(${entered * 108}deg)`;
        cover.style.opacity = String(1 - ease((entered - 0.66) / 0.28));
        cover.style.visibility = entered > 0.98 ? 'hidden' : 'visible';
      }
    }

    if (!reduceMotion && window.gsap) {
      const tl = window.gsap.timeline({ defaults: { ease: 'power3.out' } });
      tl.from('.hero-crest', { opacity: 0, y: -20, duration: 0.65 })
        .from('.edge', { scale: 0.6, opacity: 0, duration: 1.35, rotation: 85 }, 0.08)
        .from('.plate', { scale: 0.62, yPercent: 22, rotation: -90, duration: 1.45 }, 0.1)
        .from('.copy > *', { y: 34, opacity: 0, stagger: 0.1, duration: 0.78 }, 0.2)
        .from('.nuts img', { scale: 0.15, opacity: 0, duration: 0.75, stagger: 0.045 }, 0.34);
    }

    let ticking = false;
    const onScrollOrResize = () => {
      if (ticking) return;
      ticking = true;
      requestAnimationFrame(() => {
        handoff();
        ticking = false;
      });
    };
    window.addEventListener('scroll', onScrollOrResize, { passive: true });
    window.addEventListener('resize', onScrollOrResize);
    if (document.fonts?.ready) {
      document.fonts.ready.then(onScrollOrResize);
    }
    handoff();
  }

  // ——— المتجر (أقسام + بحث + فرز + أوزان متعددة) ———
  function renderCategoryTabs() {
    const wrap = $('#categoryTabs');
    if (!wrap) return;
    wrap.innerHTML = CATEGORIES.map(cat => {
      const count = cat.id === 'all'
        ? PRODUCTS.length
        : PRODUCTS.filter(p => p.category === cat.id).length;
      return `<button type="button" class="cat-tab" role="tab" data-cat="${esc(cat.id)}" aria-selected="${cat.id === state.activeCategory}">
        ${esc(cat.label)} (${count})
      </button>`;
    }).join('');
  }

  function setCategory(catId) {
    if (!CATEGORIES.some(c => c.id === catId)) return;
    state.activeCategory = catId;
    $$('.cat-tab').forEach(btn => {
      btn.setAttribute('aria-selected', String(btn.dataset.cat === catId));
    });
    renderProducts();
  }

  function getFilteredProducts() {
    const q = state.search.trim().toLowerCase();
    let list = PRODUCTS.filter(p => {
      if (state.activeCategory !== 'all' && p.category !== state.activeCategory) return false;
      if (!q) return true;
      return `${p.name} ${p.shortDesc} ${p.ingredients} ${p.origin} ${p.category}`.toLowerCase().includes(q);
    });

    const minPrice = p => p.variants[0].price;
    if (state.sort === 'price-asc') list = [...list].sort((a, b) => minPrice(a) - minPrice(b));
    else if (state.sort === 'price-desc') list = [...list].sort((a, b) => minPrice(b) - minPrice(a));
    else if (state.sort === 'newest') list = [...list].sort((a, b) => b.newest - a.newest);
    else list = [...list].sort((a, b) => b.popular - a.popular);
    return list;
  }

  function categoryLabel(catId) {
    return CATEGORIES.find(c => c.id === catId)?.label || '';
  }

  function renderProducts() {
    const grid = $('#productGrid');
    const empty = $('#emptyResults');
    const countEl = $('#resultsCount');
    const resetBtn = $('#resetFiltersBtn');
    if (!grid) return;

    const list = getFilteredProducts();
    const hasFilter = state.activeCategory !== 'all' || state.search.trim().length > 0;
    if (resetBtn) resetBtn.hidden = !hasFilter;
    if (countEl) countEl.textContent = list.length === 1 ? 'عرض صنف واحد' : `عرض ${toArabicCount(list.length)} صنف`;

    if (!list.length) {
      grid.innerHTML = '';
      if (empty) empty.hidden = false;
      return;
    }
    if (empty) empty.hidden = true;

    grid.innerHTML = list.map(p => {
      const activeVarId = state.selectedVariants[p.id] || p.variants[0].id;
      const v = getVariant(p, activeVarId);
      const variantsHtml = p.variants.length > 1
        ? `<div class="variant-row" role="group" aria-label="اختر الوزن">
            ${p.variants.map(opt =>
              `<button type="button" class="variant-chip" data-pick-variant="${esc(p.id)}" data-variant="${esc(opt.id)}" aria-pressed="${opt.id === v.id}">${esc(opt.label)}</button>`
            ).join('')}
           </div>`
        : '';

      return `<article class="product-card" data-product-card="${esc(p.id)}">
        <div class="card-media ${esc(p.imgMode)}" data-open-pm="${esc(p.id)}" role="button" tabindex="0" aria-label="معاينة ${esc(p.name)}">
          <img src="${esc(p.image)}" alt="${esc(p.name)}" loading="lazy" referrerpolicy="no-referrer">
          ${p.tag ? `<span class="card-tag">${esc(p.tag)}</span>` : ''}
        </div>
        <div class="card-body">
          <div class="card-meta">
            <span>${esc(categoryLabel(p.category))}</span>
            <span aria-hidden="true">·</span>
            <span>${esc(p.origin)}</span>
          </div>
          <h3 class="card-title"><button type="button" data-open-pm="${esc(p.id)}">${esc(p.name)}</button></h3>
          <p class="card-desc">${esc(p.shortDesc)}</p>
          ${variantsHtml}
          <div class="card-footer">
            <div class="card-price">
              <strong><bdi>${formatEGP(v.price)}</bdi></strong>
              <span>${esc(v.label)}</span>
            </div>
            <div class="card-btns">
              <button type="button" class="btn-quick-view" data-open-pm="${esc(p.id)}">معاينة</button>
              <button type="button" class="btn-add-cart" data-add-product="${esc(p.id)}">أضف للسلة</button>
            </div>
          </div>
        </div>
      </article>`;
    }).join('');
  }

  function initShop() {
    renderCategoryTabs();
    renderProducts();

    $('#categoryTabs')?.addEventListener('click', e => {
      const btn = e.target.closest('.cat-tab');
      if (btn) setCategory(btn.dataset.cat);
    });

    const searchInput = $('#shopSearch');
    const clearBtn = $('#clearSearch');
    searchInput?.addEventListener('input', () => {
      state.search = searchInput.value;
      if (clearBtn) clearBtn.hidden = !state.search.length;
      renderProducts();
    });
    clearBtn?.addEventListener('click', () => {
      state.search = '';
      if (searchInput) { searchInput.value = ''; searchInput.focus(); }
      clearBtn.hidden = true;
      renderProducts();
    });

    $('#shopSort')?.addEventListener('change', e => {
      state.sort = e.target.value;
      renderProducts();
    });

    const resetAll = () => {
      state.search = '';
      state.sort = 'popular';
      if (searchInput) searchInput.value = '';
      if (clearBtn) clearBtn.hidden = true;
      if ($('#shopSort')) $('#shopSort').value = 'popular';
      setCategory('all');
    };
    $('#resetFiltersBtn')?.addEventListener('click', resetAll);
    $('#emptyResetBtn')?.addEventListener('click', resetAll);

    $('#productGrid')?.addEventListener('click', e => {
      const varBtn = e.target.closest('[data-pick-variant]');
      if (varBtn) {
        const pid = varBtn.dataset.pickVariant;
        const vid = varBtn.dataset.variant;
        state.selectedVariants[pid] = vid;
        const card = varBtn.closest('.product-card');
        const product = getProduct(pid);
        if (card && product) {
          const v = getVariant(product, vid);
          $$('[data-pick-variant]', card).forEach(b => b.setAttribute('aria-pressed', String(b.dataset.variant === vid)));
          const priceStrong = $('.card-price strong bdi', card);
          const priceLabel = $('.card-price span', card);
          if (priceStrong) priceStrong.textContent = formatEGP(v.price);
          if (priceLabel) priceLabel.textContent = v.label;
        }
        return;
      }

      const addBtn = e.target.closest('[data-add-product]');
      if (addBtn) {
        const pid = addBtn.dataset.addProduct;
        const vid = state.selectedVariants[pid] || getProduct(pid)?.variants[0].id;
        addToCart(pid, vid, 1);
        addBtn.classList.add('added');
        const prev = addBtn.textContent;
        addBtn.textContent = 'تمت الإضافة ✓';
        setTimeout(() => { addBtn.classList.remove('added'); addBtn.textContent = prev; }, 900);
        return;
      }

      const pmTrigger = e.target.closest('[data-open-pm]');
      if (pmTrigger) openProductModal(pmTrigger.dataset.openPm);
    });

    $('#productGrid')?.addEventListener('keydown', e => {
      if (e.key === 'Enter' || e.key === ' ') {
        const trigger = e.target.closest('.card-media[data-open-pm]');
        if (trigger) { e.preventDefault(); openProductModal(trigger.dataset.openPm); }
      }
    });
  }

  // ——— معاينة المنتج ———
  function openProductModal(productId) {
    const p = getProduct(productId);
    if (!p) return;
    state.quickView = {
      productId: p.id,
      variantId: state.selectedVariants[p.id] || p.variants[0].id,
      qty: 1
    };
    paintProductModal();
    const dlg = $('#productModal');
    if (dlg && !dlg.open) dlg.showModal();
  }

  function paintProductModal() {
    const p = getProduct(state.quickView.productId);
    if (!p) return;
    const v = getVariant(p, state.quickView.variantId);
    $('.pm-media')?.classList.toggle('cover-mode', p.imgMode === 'cover');
    const img = $('#pmImage');
    if (img) { img.src = p.image; img.alt = p.name; }
    $('#pmMeta').textContent = `${categoryLabel(p.category)} · ${p.origin}`;
    $('#pmTitle').textContent = p.name;
    $('#pmDesc').textContent = p.shortDesc;
    $('#pmIngredients').textContent = p.ingredients;
    $('#pmQtyVal').textContent = state.quickView.qty;
    $('#pmPrice').textContent = formatEGP(v.price * state.quickView.qty);
    $('#pmVariants').innerHTML = p.variants.map(opt =>
      `<button type="button" class="variant-chip" data-pm-variant="${esc(opt.id)}" aria-pressed="${opt.id === v.id}">
        ${esc(opt.label)} — <bdi>${formatEGP(opt.price)}</bdi>
      </button>`
    ).join('');
  }

  function initProductModal() {
    $('#pmVariants')?.addEventListener('click', e => {
      const btn = e.target.closest('[data-pm-variant]');
      if (!btn) return;
      state.quickView.variantId = btn.dataset.pmVariant;
      state.selectedVariants[state.quickView.productId] = btn.dataset.pmVariant;
      paintProductModal();
    });
    $('#pmQtyMinus')?.addEventListener('click', () => { state.quickView.qty = Math.max(1, state.quickView.qty - 1); paintProductModal(); });
    $('#pmQtyPlus')?.addEventListener('click', () => { state.quickView.qty = Math.min(20, state.quickView.qty + 1); paintProductModal(); });
    $('#pmAddBtn')?.addEventListener('click', () => {
      addToCart(state.quickView.productId, state.quickView.variantId, state.quickView.qty);
      $('#productModal')?.close();
      openCartDrawer();
    });
  }

  // ——— السلة الجانبية ———
  function addToCart(productId, variantId, qty = 1) {
    const p = getProduct(productId);
    if (!p) return;
    const v = getVariant(p, variantId);
    const existing = state.cart.find(i => i.productId === p.id && i.variantId === v.id);
    if (existing) existing.qty = Math.min(25, existing.qty + qty);
    else state.cart.push({ productId: p.id, variantId: v.id, qty });
    saveCart();
    renderCart();
    showToast(`أضفنا «${p.name}» (${v.label}) إلى سلّتك.`);
    if (!reduceMotion && window.gsap) {
      window.gsap.fromTo('#headerCartCount', { scale: 1.45 }, { scale: 1, duration: 0.35, ease: 'back.out(2)' });
    }
  }

  function updateCartItemQty(productId, variantId, delta) {
    const idx = state.cart.findIndex(i => i.productId === productId && i.variantId === variantId);
    if (idx === -1) return;
    const next = state.cart[idx].qty + delta;
    if (next <= 0) state.cart.splice(idx, 1);
    else state.cart[idx].qty = Math.min(25, next);
    saveCart();
    renderCart();
  }

  function renderCart() {
    const totals = getCartTotals();
    $('#headerCartCount').textContent = toArabicCount(totals.itemCount);
    $('#drawerItemCount').textContent = totals.itemCount === 0
      ? 'السلة فارغة'
      : `${toArabicCount(totals.itemCount)} ${totals.itemCount === 1 ? 'قطعة' : 'قطع'}`;

    const pct = Math.min(100, (totals.afterDiscount / CONFIG.freeShippingThreshold) * 100);
    $('#shippingMeterFill').style.width = `${pct}%`;
    const meterText = $('#shippingMeterText');
    if (totals.itemCount === 0) meterText.textContent = `أضف منتجات بقيمة ${formatEGP(CONFIG.freeShippingThreshold)} للحصول على شحن مجاني داخل مصر.`;
    else if (totals.freeShipping) meterText.textContent = 'مبروك! طلبك مؤهّل للشحن المجاني داخل مصر.';
    else meterText.textContent = `باقي لك ${formatEGP(CONFIG.freeShippingThreshold - totals.afterDiscount)} للحصول على شحن مجاني.`;

    const boxWrap = $('#giftBoxPreviewWrap');
    const boxGrid = $('#miniBoxGrid');
    if (totals.itemCount === 0) {
      boxWrap.hidden = true;
    } else {
      boxWrap.hidden = false;
      const expanded = state.cart.flatMap(item => Array(Math.min(item.qty, 8)).fill(item.productId)).slice(0, 8);
      boxGrid.innerHTML = expanded.map(pid => {
        const p = getProduct(pid);
        return p ? `<div><img src="${esc(p.image)}" alt="${esc(p.name)}"></div>` : '';
      }).join('');
      $('#miniBoxCaption').textContent = totals.itemCount > 8
        ? 'أول ٨ علب في صندوق هديتك من الحلّاب'
        : 'معاينة صندوق هديتك الخضراء من الحلّاب';
    }

    const listEl = $('#cartItemsList');
    if (!state.cart.length) {
      listEl.innerHTML = `<div class="cart-empty">
        <h3>سلّتك فارغة حالياً</h3>
        <p>تصفّح تشكيلات البقلاوة والمعمول والبيتي فور وابدأ تجهيز طلبك.</p>
        <a href="#shop" class="cta-emerald" id="emptyShopLink">تصفّح المتجر</a>
      </div>`;
      $('#emptyShopLink')?.addEventListener('click', closeCartDrawer);
    } else {
      listEl.innerHTML = state.cart.map(item => {
        const p = getProduct(item.productId);
        if (!p) return '';
        const v = getVariant(p, item.variantId);
        return `<div class="cart-item" data-cid="${esc(p.id)}" data-cvid="${esc(v.id)}">
          <div class="cart-item-img ${p.imgMode === 'cover' ? 'cover' : ''}">
            <img src="${esc(p.image)}" alt="${esc(p.name)}">
          </div>
          <div class="cart-item-body">
            <div class="cart-item-top">
              <span class="cart-item-title">${esc(p.name)}</span>
              <button type="button" class="cart-remove-btn" data-cart-op="remove" aria-label="حذف">×</button>
            </div>
            <span class="cart-item-variant">${esc(v.label)} · ${formatEGP(v.price)} للعلبة</span>
            <div class="cart-item-bottom">
              <div class="cart-stepper">
                <button type="button" data-cart-op="plus" aria-label="زيادة">+</button>
                <span>${item.qty}</span>
                <button type="button" data-cart-op="minus" aria-label="تقليل">−</button>
              </div>
              <strong class="cart-item-price"><bdi>${formatEGP(v.price * item.qty)}</bdi></strong>
            </div>
          </div>
        </div>`;
      }).join('');
    }

    const showExtras = totals.itemCount > 0;
    $('#giftNoteSection').hidden = !showExtras;
    $('#promoSection').hidden = !showExtras;
    $('#clearCartBtn').hidden = !showExtras;
    $('#proceedCheckoutBtn').disabled = !showExtras;

    $('#cartSubtotal').textContent = formatEGP(totals.subtotal);
    $('#cartDiscountRow').hidden = totals.discount <= 0;
    $('#cartDiscount').textContent = `− ${formatEGP(totals.discount)}`;
    $('#cartTotal').textContent = formatEGP(totals.afterDiscount);

    const promoStatus = $('#promoStatus');
    if (promoStatus && state.appliedPromo) {
      const rule = CONFIG.promoCodes[state.appliedPromo];
      if (rule && totals.promoValid) {
        promoStatus.classList.remove('error');
        promoStatus.textContent = `مُفعّل (${state.appliedPromo}): ${rule.label}`;
      } else if (rule && totals.itemCount > 0) {
        promoStatus.classList.add('error');
        promoStatus.textContent = `كود ${state.appliedPromo} يتطلب طلباً بقيمة ${formatEGP(rule.minOrder)} على الأقل.`;
      }
    }
  }

  function openCartDrawer() {
    renderCart();
    $('#cartBackdrop').hidden = false;
    $('#cartDrawer').classList.add('open');
    $('#cartDrawer').setAttribute('aria-hidden', 'false');
    document.body.style.overflow = 'hidden';
  }

  function closeCartDrawer() {
    $('#cartDrawer').classList.remove('open');
    $('#cartDrawer').setAttribute('aria-hidden', 'true');
    $('#cartBackdrop').hidden = true;
    document.body.style.overflow = '';
  }

  function initCartEvents() {
    $('#cartItemsList')?.addEventListener('click', e => {
      const btn = e.target.closest('[data-cart-op]');
      if (!btn) return;
      const row = btn.closest('.cart-item');
      if (!row) return;
      const op = btn.dataset.cartOp;
      if (op === 'plus') updateCartItemQty(row.dataset.cid, row.dataset.cvid, 1);
      if (op === 'minus') updateCartItemQty(row.dataset.cid, row.dataset.cvid, -1);
      if (op === 'remove') updateCartItemQty(row.dataset.cid, row.dataset.cvid, -999);
    });

    $('#clearCartBtn')?.addEventListener('click', () => {
      state.cart = [];
      state.appliedPromo = null;
      safeWriteJSON(STORAGE_KEYS.promo, null);
      saveCart();
      renderCart();
      showToast('تم إفراغ السلّة.');
    });

    const giftCheck = $('#enableGiftCard');
    const giftFields = $('#giftNoteFields');
    const giftInput = $('#giftNoteInput');
    if (giftCheck) giftCheck.checked = Boolean(state.gift.enabled);
    if (giftFields) giftFields.hidden = !state.gift.enabled;
    if (giftInput) giftInput.value = state.gift.note || '';

    giftCheck?.addEventListener('change', () => {
      state.gift.enabled = giftCheck.checked;
      giftFields.hidden = !state.gift.enabled;
      safeWriteJSON(STORAGE_KEYS.gift, state.gift);
    });
    giftInput?.addEventListener('input', () => {
      state.gift.note = giftInput.value;
      safeWriteJSON(STORAGE_KEYS.gift, state.gift);
    });
    $$('.note-presets button').forEach(btn => {
      btn.addEventListener('click', () => {
        state.gift.enabled = true;
        state.gift.note = btn.dataset.note;
        if (giftCheck) giftCheck.checked = true;
        if (giftFields) giftFields.hidden = false;
        if (giftInput) giftInput.value = state.gift.note;
        safeWriteJSON(STORAGE_KEYS.gift, state.gift);
      });
    });

    const promoInput = $('#promoInput');
    if (promoInput && state.appliedPromo) promoInput.value = state.appliedPromo;
    $('#applyPromoBtn')?.addEventListener('click', () => {
      const code = (promoInput?.value || '').trim().toUpperCase();
      const status = $('#promoStatus');
      if (!code) {
        state.appliedPromo = null;
        safeWriteJSON(STORAGE_KEYS.promo, null);
        if (status) { status.textContent = ''; status.classList.remove('error'); }
        renderCart();
        return;
      }
      const rule = CONFIG.promoCodes[code];
      if (!rule) {
        state.appliedPromo = null;
        safeWriteJSON(STORAGE_KEYS.promo, null);
        if (status) { status.textContent = 'كود الخصم غير صحيح. جرّب HALLAB10 أو WELCOME150.'; status.classList.add('error'); }
        renderCart();
        return;
      }
      state.appliedPromo = code;
      safeWriteJSON(STORAGE_KEYS.promo, code);
      renderCart();
      if (getCartTotals().promoValid) showToast(`تم تفعيل خصم ${code}`);
    });

    $('#proceedCheckoutBtn')?.addEventListener('click', () => {
      closeCartDrawer();
      openCheckoutModal();
    });
  }

  // ——— دفتر الحلويات التفاعلي ———
  function initAlbum() {
    const book = $('#book');
    const spread = $('.spread', book);
    const cover = $('#cover');
    const chapters = $('#bookChapters');
    if (!book || !spread || !chapters) return;

    function pageMarkup(i) {
      const pg = ALBUM_PAGES[i];
      return [
        `<div class="photo"><img src="${esc(pg.photo)}.webp" alt="${esc(pg.title)}" loading="lazy"></div>`,
        `<div class="page">
          <h3>${esc(pg.title)}</h3>
          <p>${esc(pg.desc)}</p>
          <ul>${pg.items.map(it => `<li><span>${esc(it.name)}</span><b><bdi>${formatEGP(it.price)}</bdi></b></li>`).join('')}</ul>
          <a href="#shop" data-album-cat="${esc(pg.cat)}">تسوّق هذا القسم</a>
        </div>`
      ];
    }

    chapters.innerHTML = ALBUM_PAGES.map((pg, i) => `<button type="button" aria-label="${esc(pg.title)}" data-chapter="${i}"></button>`).join('');
    const updateDots = () => $$('button', chapters).forEach((btn, i) => btn.setAttribute('aria-pressed', String(i === state.bookIndex)));
    spread.innerHTML = pageMarkup(0).join('');
    updateDots();

    function turnPage(n) {
      if (state.bookFlipping) return;
      if (cover) cover.style.visibility = 'hidden';
      const dir = n > state.bookIndex ? 1 : -1;
      const nextIdx = (n + ALBUM_PAGES.length) % ALBUM_PAGES.length;
      if (nextIdx === state.bookIndex) return;

      const old = pageMarkup(state.bookIndex);
      const next = pageMarkup(nextIdx);
      state.bookIndex = nextIdx;
      updateDots();

      if (reduceMotion || !window.gsap) {
        spread.innerHTML = next.join('');
        return;
      }

      state.bookFlipping = true;
      if (window.innerWidth <= 760) {
        const clone = spread.cloneNode(true);
        clone.inert = true;
        book.appendChild(clone);
        spread.innerHTML = next.join('');
        window.gsap.to(clone, {
          rotationY: dir * 96,
          transformOrigin: dir > 0 ? 'right center' : 'left center',
          duration: 0.65,
          ease: 'power2.inOut',
          onComplete: () => { clone.remove(); state.bookFlipping = false; }
        });
        return;
      }

      const leaf = document.createElement('div');
      leaf.id = 'leaf';
      leaf.inert = true;
      spread.innerHTML = dir > 0 ? old[0] + next[1] : next[0] + old[1];
      leaf.innerHTML = dir > 0 ? old[1] + next[0] : old[0] + next[1];
      if (dir < 0) { leaf.style.left = '0'; leaf.style.transformOrigin = 'right center'; }
      book.appendChild(leaf);
      window.gsap.to(leaf, {
        duration: 0.88,
        rotationY: dir * -180,
        ease: 'power2.inOut',
        onUpdate: function () { leaf.style.setProperty('--shade', String(Math.sin(Math.PI * this.progress()))); },
        onComplete: () => { leaf.remove(); spread.innerHTML = next.join(''); state.bookFlipping = false; }
      });
    }

    $('#bookNext')?.addEventListener('click', () => turnPage(state.bookIndex + 1));
    $('#bookPrev')?.addEventListener('click', () => turnPage(state.bookIndex - 1));
    chapters.addEventListener('click', e => {
      const btn = e.target.closest('[data-chapter]');
      if (btn) turnPage(Number(btn.dataset.chapter));
    });
    book.addEventListener('click', e => {
      const a = e.target.closest('a[data-album-cat]');
      if (a) setCategory(a.dataset.albumCat);
    });
    let startX = 0;
    book.addEventListener('pointerdown', e => { startX = e.clientX; });
    book.addEventListener('pointerup', e => {
      const diff = e.clientX - startX;
      if (Math.abs(diff) > 54) turnPage(state.bookIndex + Math.sign(diff));
    });
  }

  // ——— مقارنة المعمول ———
  function initStoryCompare() {
    const range = $('#compareRange');
    const win = $('#compareWindow');
    range?.addEventListener('input', () => win?.style.setProperty('--pos', `${range.value}%`));
  }

  // ——— إتمام الطلب والدفع المصري ———
  function setCheckoutStep(stepNum) {
    $$('[data-step-ind]').forEach(el => {
      const n = Number(el.dataset.stepInd);
      el.classList.toggle('active', n === stepNum);
      el.classList.toggle('done', n < stepNum);
    });
    $('#deliveryForm').hidden = stepNum !== 1;
    $('#paymentForm').hidden = stepNum !== 2;
    $('#confirmationPanel').hidden = stepNum !== 3;
  }

  function renderCheckoutSummary(targetId, paymentId = null) {
    const el = document.getElementById(targetId);
    if (!el) return;
    const t = getCartTotals(state.checkout.govId, paymentId);
    el.innerHTML = `
      <h4>ملخص الطلب (${toArabicCount(t.itemCount)} قطعة)</h4>
      <div class="cs-items">${state.cart.map(item => {
        const p = getProduct(item.productId);
        if (!p) return '';
        const v = getVariant(p, item.variantId);
        return `<div class="cs-item"><span>${esc(p.name)} × ${item.qty} (${esc(v.label)})</span><strong class="tabular"><bdi>${formatEGP(v.price * item.qty)}</bdi></strong></div>`;
      }).join('')}</div>
      <div class="cs-line"><span>المجموع الفرعي</span><strong class="tabular"><bdi>${formatEGP(t.subtotal)}</bdi></strong></div>
      ${t.discount > 0 ? `<div class="cs-line discount-text"><span>الخصم (${esc(state.appliedPromo)})</span><strong class="tabular"><bdi>− ${formatEGP(t.discount)}</bdi></strong></div>` : ''}
      <div class="cs-line"><span>الشحن (${esc(t.gov.name)})</span><strong class="tabular">${t.freeShipping ? 'مجاني' : `<bdi>${formatEGP(t.shippingFee)}</bdi>`}</strong></div>
      ${t.paymentFee > 0 ? `<div class="cs-line"><span>رسوم الدفع عند الاستلام</span><strong class="tabular"><bdi>${formatEGP(t.paymentFee)}</bdi></strong></div>` : ''}
      <div class="cs-total"><span>الإجمالي النهائي</span><strong class="tabular"><bdi>${formatEGP(t.grandTotal)}</bdi></strong></div>
      <p class="cs-eta">موعد التوصيل المتوقع إلى ${esc(t.gov.name)}: ${esc(t.gov.eta)}.</p>
    `;
  }

  function renderPaymentMethods() {
    const list = $('#paymentMethodsList');
    if (!list) return;
    list.innerHTML = PAYMENT_METHODS.map(pm => {
      const selected = pm.id === state.checkout.paymentMethod;
      return `<label class="payment-option ${selected ? 'selected' : ''}">
        <input type="radio" name="paymentMethod" value="${esc(pm.id)}" ${selected ? 'checked' : ''}>
        <span class="pm-icon" aria-hidden="true">${PAYMENT_ICONS[pm.id] || ''}</span>
        <div>
          <strong>${esc(pm.name)}</strong>
          <small>${esc(pm.subtitle)}</small>
        </div>
      </label>`;
    }).join('');
    renderPaymentExtraFields();
    renderCheckoutSummary('checkoutSummaryStep2', state.checkout.paymentMethod);
  }

  function renderPaymentExtraFields() {
    const box = $('#paymentDynamicFields');
    if (!box) return;
    const pmId = state.checkout.paymentMethod;
    const totals = getCartTotals(state.checkout.govId, pmId);

    if (pmId === 'instapay') {
      box.innerHTML = `
        <p style="margin:0 0 .4rem">حوّل مبلغ <strong><bdi>${formatEGP(totals.grandTotal)}</bdi></strong> عبر إنستا باي إلى:</p>
        <div class="copy-box"><code>${esc(CONFIG.instapayHandle)}</code><button type="button" data-copy-val="${esc(CONFIG.instapayHandle)}">نسخ العنوان</button></div>
        <label class="field" style="margin-bottom:0"><span>رقم العملية أو اسم الحساب المحوّل منه *</span><input id="instapayRef" type="text" placeholder="مثال: ahmed@instapay أو رقم المرجع"></label>`;
    } else if (pmId === 'wallet') {
      box.innerHTML = `
        <p style="margin:0 0 .4rem">حوّل مبلغ <strong><bdi>${formatEGP(totals.grandTotal)}</bdi></strong> إلى محفظة الحلّاب:</p>
        <div class="copy-box"><code>${esc(CONFIG.walletNumber)}</code><button type="button" data-copy-val="${esc(CONFIG.walletNumber)}">نسخ الرقم</button></div>
        <label class="field" style="margin-bottom:0"><span>رقم المحفظة المحوّل منها (١١ رقم) *</span><input id="walletPhone" type="tel" dir="ltr" maxlength="11" placeholder="01012345678"></label>`;
    } else if (pmId === 'card') {
      box.innerHTML = `
        <label class="field"><span>اسم حامل البطاقة *</span><input id="cardHolder" type="text" placeholder="الاسم كما هو مطبوع على البطاقة"></label>
        <label class="field"><span>رقم البطاقة (فيزا / ماستركارد / ميزة) *</span><input id="cardNumber" type="text" dir="ltr" inputmode="numeric" maxlength="19" placeholder="5078 0300 1234 5678"></label>
        <div class="form-row-2">
          <label class="field" style="margin-bottom:0"><span>تاريخ الانتهاء (MM/YY) *</span><input id="cardExpiry" type="text" dir="ltr" maxlength="5" placeholder="08/28"></label>
          <label class="field" style="margin-bottom:0"><span>رمز الأمان (CVV) *</span><input id="cardCvv" type="text" dir="ltr" inputmode="numeric" maxlength="4" placeholder="123"></label>
        </div>`;
      const numInput = $('#cardNumber');
      numInput?.addEventListener('input', () => { numInput.value = numInput.value.replace(/\D/g, '').slice(0, 16).replace(/(\d{4})(?=\d)/g, '$1 '); });
      const expInput = $('#cardExpiry');
      expInput?.addEventListener('input', () => { const d = expInput.value.replace(/\D/g, '').slice(0, 4); expInput.value = d.length > 2 ? `${d.slice(0, 2)}/${d.slice(2)}` : d; });
    } else if (pmId === 'fawry') {
      box.innerHTML = `<p style="margin:0">بعد الضغط على <strong>«تأكيد الطلب الآن»</strong> سيظهر لك كود دفع فوري صالح لمدة ٤٨ ساعة بقيمة <strong><bdi>${formatEGP(totals.grandTotal)}</bdi></strong> للسداد في أي منفذ فوري أو عبر myFawry.</p>`;
    } else {
      box.innerHTML = `<p style="margin:0">جهّز مبلغ <strong><bdi>${formatEGP(totals.grandTotal)}</bdi></strong> نقداً لمندوب التوصيل عند الاستلام (شامل ٢٠ ج.م رسوم تحصيل).</p>`;
    }
  }

  function openCheckoutModal() {
    if (!state.cart.length) { showToast('أضف منتجات إلى السلّة أولاً.'); return; }
    const govSelect = $('#custGov');
    if (govSelect && !govSelect.options.length) {
      govSelect.innerHTML = GOVERNORATES.map(g => `<option value="${esc(g.id)}">${esc(g.name)} — ${formatEGP(g.fee)}</option>`).join('');
    }
    if (govSelect) govSelect.value = state.checkout.govId;
    $('#deliveryError').textContent = '';
    $('#paymentError').textContent = '';
    setCheckoutStep(1);
    renderCheckoutSummary('checkoutSummaryStep1');
    const dlg = $('#checkoutModal');
    if (dlg && !dlg.open) dlg.showModal();
  }

  function initCheckout() {
    $('#custGov')?.addEventListener('change', e => {
      state.checkout.govId = e.target.value;
      renderCheckoutSummary('checkoutSummaryStep1');
    });

    $('#deliveryForm')?.addEventListener('submit', e => {
      e.preventDefault();
      const name = $('#custName').value.trim();
      const phone = $('#custPhone').value.trim().replace(/\s+/g, '');
      const govId = $('#custGov').value;
      const area = $('#custArea').value.trim();
      const address = $('#custAddress').value.trim();
      const notes = $('#custNotes').value.trim();
      const err = $('#deliveryError');

      if (name.length < 3) { err.textContent = 'يرجى إدخال الاسم الكامل (٣ أحرف على الأقل).'; $('#custName').focus(); return; }
      if (!/^01[0125]\d{8}$/.test(phone)) { err.textContent = 'يرجى إدخال رقم موبايل مصري صحيح مكوّن من ١١ رقماً ويبدأ بـ 010 أو 011 أو 012 أو 015.'; $('#custPhone').focus(); return; }
      if (area.length < 2 || address.length < 5) { err.textContent = 'يرجى إدخال المنطقة والعنوان التفصيلي بشكل واضح.'; return; }

      err.textContent = '';
      state.checkout.govId = govId;
      state.checkout.delivery = { name, phone, govId, area, address, notes };
      renderPaymentMethods();
      setCheckoutStep(2);
    });

    $('#paymentMethodsList')?.addEventListener('change', e => {
      if (e.target.name === 'paymentMethod') {
        state.checkout.paymentMethod = e.target.value;
        $$('.payment-option').forEach(lbl => lbl.classList.toggle('selected', $('input', lbl).value === state.checkout.paymentMethod));
        renderPaymentExtraFields();
        renderCheckoutSummary('checkoutSummaryStep2', state.checkout.paymentMethod);
        $('#paymentError').textContent = '';
      }
    });

    $('#paymentDynamicFields')?.addEventListener('click', e => {
      const btn = e.target.closest('[data-copy-val]');
      if (btn) copyText(btn.dataset.copyVal, 'تم نسخ البيانات بنجاح.');
    });

    $('#backToDeliveryBtn')?.addEventListener('click', () => setCheckoutStep(1));

    $('#paymentForm')?.addEventListener('submit', e => {
      e.preventDefault();
      const err = $('#paymentError');
      const pmId = state.checkout.paymentMethod;
      let paymentRef = '';

      if (pmId === 'instapay') {
        const ref = ($('#instapayRef')?.value || '').trim();
        if (ref.length < 3) { err.textContent = 'يرجى إدخال اسم حساب إنستا باي أو رقم العملية.'; return; }
        paymentRef = ref;
      } else if (pmId === 'wallet') {
        const wPhone = ($('#walletPhone')?.value || '').trim();
        if (!/^01[0125]\d{8}$/.test(wPhone)) { err.textContent = 'يرجى إدخال رقم المحفظة المصرية الصحيح (١١ رقماً).'; return; }
        paymentRef = wPhone;
      } else if (pmId === 'card') {
        const holder = ($('#cardHolder')?.value || '').trim();
        const digits = ($('#cardNumber')?.value || '').replace(/\D/g, '');
        const exp = ($('#cardExpiry')?.value || '').trim();
        const cvv = ($('#cardCvv')?.value || '').trim();
        if (holder.length < 3 || digits.length < 16 || !/^(0[1-9]|1[0-2])\/\d{2}$/.test(exp) || cvv.length < 3) {
          err.textContent = 'يرجى التأكد من صحة بيانات البطاقة (الاسم، ١٦ رقم، تاريخ MM/YY، رمز CVV).';
          return;
        }
        paymentRef = `•••• ${digits.slice(-4)}`;
      } else if (pmId === 'fawry') {
        paymentRef = `938-${Math.floor(100 + Math.random() * 899)}-${Math.floor(100 + Math.random() * 899)}`;
      } else {
        paymentRef = 'نقداً عند الاستلام';
      }

      err.textContent = '';
      completeOrder(pmId, paymentRef);
    });
  }

  function completeOrder(pmId, paymentRef) {
    const totals = getCartTotals(state.checkout.govId, pmId);
    const pm = PAYMENT_METHODS.find(m => m.id === pmId);
    const orderNo = `HLB-${Math.floor(1000 + Math.random() * 9000)}`;
    const nowStr = new Date().toLocaleDateString('ar-EG', { year: 'numeric', month: 'long', day: 'numeric' });
    const items = state.cart.map(it => {
      const p = getProduct(it.productId);
      const v = getVariant(p, it.variantId);
      return { name: p.name, variant: v.label, qty: it.qty, price: v.price };
    });

    const order = {
      orderNo, date: nowStr, delivery: state.checkout.delivery, govName: totals.gov.name, eta: totals.gov.eta,
      paymentMethod: pm.short, paymentId: pm.id, paymentRef,
      giftNote: state.gift.enabled && state.gift.note.trim() ? state.gift.note.trim() : '',
      promoCode: totals.promoValid ? state.appliedPromo : '',
      subtotal: totals.subtotal, discount: totals.discount, shippingFee: totals.shippingFee,
      paymentFee: totals.paymentFee, grandTotal: totals.grandTotal, items
    };

    state.orders.unshift(order);
    state.orders = state.orders.slice(0, 15);
    safeWriteJSON(STORAGE_KEYS.orders, state.orders);

    state.cart = [];
    state.appliedPromo = null;
    state.gift = { enabled: false, note: '' };
    saveCart();
    safeWriteJSON(STORAGE_KEYS.promo, null);
    safeWriteJSON(STORAGE_KEYS.gift, state.gift);
    if ($('#enableGiftCard')) $('#enableGiftCard').checked = false;
    if ($('#giftNoteFields')) $('#giftNoteFields').hidden = true;
    if ($('#giftNoteInput')) $('#giftNoteInput').value = '';
    if ($('#promoInput')) $('#promoInput').value = '';
    renderCart();

    renderOrderConfirmation(order);
    setCheckoutStep(3);
  }

  function renderOrderConfirmation(order) {
    const panel = $('#confirmationPanel');
    if (!panel) return;
    const fawryHtml = order.paymentId === 'fawry'
      ? `<div class="fawry-code-box"><span>كود الدفع عبر فوري (صالح لمدة ٤٨ ساعة)</span><strong>${esc(order.paymentRef)}</strong></div>`
      : '';
    const receiptText = [
      `فاتورة حلويات عبد الرحمن الحلّاب ١٨٨١`,
      `رقم الطلب: #${order.orderNo}`,
      `التاريخ: ${order.date}`,
      `العميل: ${order.delivery.name} (${order.delivery.phone})`,
      `العنوان: ${order.govName} - ${order.delivery.area} - ${order.delivery.address}`,
      `طريقة الدفع: ${order.paymentMethod} (${order.paymentRef})`,
      ...order.items.map(i => `- ${i.name} (${i.variant}) × ${i.qty}: ${formatEGP(i.price * i.qty)}`),
      `الإجمالي النهائي: ${formatEGP(order.grandTotal)}`
    ].join('\n');

    panel.innerHTML = `<div class="confirm-card">
      <div class="confirm-icon" aria-hidden="true"><svg width="30" height="30" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5"><path d="m5 12 5 5L20 7"/></svg></div>
      <h3>تم تسجيل طلبك بنجاح!</h3>
      <p class="confirm-order-no">رقم الطلب: <bdi>#${esc(order.orderNo)}</bdi> · ${esc(order.date)}</p>
      <p style="margin:0;color:var(--ink-muted);font-size:.94rem">هذه نسخة معاينة تجريبية: تم حفظ الطلب في سجل «طلباتي السابقة» على جهازك دون خصم أي مبالغ.</p>
      ${fawryHtml}
      <div class="receipt-box">
        <div class="receipt-grid">
          <div><span>المستلم</span><strong>${esc(order.delivery.name)}</strong><br><bdi>${esc(order.delivery.phone)}</bdi></div>
          <div><span>عنوان التوصيل</span><strong>${esc(order.govName)} — ${esc(order.delivery.area)}</strong><br>${esc(order.delivery.address)}</div>
          <div><span>طريقة الدفع</span><strong>${esc(order.paymentMethod)}</strong><br><bdi>${esc(order.paymentRef)}</bdi></div>
          <div><span>موعد الوصول المتوقع</span><strong>${esc(order.eta)}</strong></div>
        </div>
        ${order.giftNote ? `<p style="margin:0 0 .85rem;font-size:.88rem"><strong>بطاقة الإهداء:</strong> «${esc(order.giftNote)}»</p>` : ''}
        <div class="cs-items">${order.items.map(i => `<div class="cs-item"><span>${esc(i.name)} (${esc(i.variant)}) × ${i.qty}</span><strong class="tabular"><bdi>${formatEGP(i.price * i.qty)}</bdi></strong></div>`).join('')}</div>
        <div class="cs-line"><span>الشحن</span><strong>${order.shippingFee === 0 ? 'مجاني' : `<bdi>${formatEGP(order.shippingFee)}</bdi>`}</strong></div>
        ${order.discount > 0 ? `<div class="cs-line discount-text"><span>الخصم (${esc(order.promoCode)})</span><strong><bdi>− ${formatEGP(order.discount)}</bdi></strong></div>` : ''}
        ${order.paymentFee > 0 ? `<div class="cs-line"><span>رسوم التحصيل عند الاستلام</span><strong><bdi>${formatEGP(order.paymentFee)}</bdi></strong></div>` : ''}
        <div class="cs-total"><span>الإجمالي النهائي</span><strong><bdi>${formatEGP(order.grandTotal)}</bdi></strong></div>
      </div>
      <div class="confirm-actions">
        <button type="button" class="cta-emerald" id="copyReceiptBtn">نسخ الفاتورة</button>
        <button type="button" class="book-nav-btn" id="printReceiptBtn">طباعة الفاتورة</button>
        <button type="button" class="cta-scallop" id="continueShoppingBtn">متابعة التسوّق</button>
      </div>
    </div>`;

    $('#copyReceiptBtn')?.addEventListener('click', () => copyText(receiptText, 'تم نسخ تفاصيل الفاتورة.'));
    $('#printReceiptBtn')?.addEventListener('click', () => window.print());
    $('#continueShoppingBtn')?.addEventListener('click', () => {
      $('#checkoutModal')?.close();
      $('#shop')?.scrollIntoView({ behavior: reduceMotion ? 'auto' : 'smooth' });
    });
  }

  function openOrdersModal() {
    const list = $('#ordersList');
    if (list) {
      if (!state.orders.length) {
        list.innerHTML = `<div class="cart-empty"><h3>لا توجد طلبات مسجّلة بعد</h3><p>عند إتمام أي طلب تجريبي سيظهر هنا مع الفاتورة وتفاصيل الدفع.</p></div>`;
      } else {
        list.innerHTML = state.orders.map(o => `<div class="order-history-card">
          <div class="oh-top"><strong>طلب <bdi>#${esc(o.orderNo)}</bdi> — ${esc(o.date)}</strong><span class="oh-status">تم التأكيد (معاينة)</span></div>
          <p style="margin:0 0 .35rem">${o.items.map(i => `${esc(i.name)} × ${i.qty}`).join('، ')}</p>
          <p style="margin:0;color:var(--ink-muted);display:flex;justify-content:space-between;flex-wrap:wrap;gap:.5rem">
            <span>${esc(o.paymentMethod)} · ${esc(o.govName)}</span>
            <strong style="color:var(--emerald-900)"><bdi>${formatEGP(o.grandTotal)}</bdi></strong>
          </p>
        </div>`).join('');
      }
    }
    const dlg = $('#ordersModal');
    if (dlg && !dlg.open) dlg.showModal();
  }

  // ——— تشغيل الكل ———
  initChrome();
  initScrollPalaceAndTray();
  initShop();
  initProductModal();
  initCartEvents();
  initAlbum();
  initStoryCompare();
  initCheckout();
  renderCart();
})();
