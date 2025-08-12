/*
  Henry Bakeries — App.js
  Author: qodo
  Description: Client-side functionality for cake ordering
*/

(function () {
  'use strict';

  // Config
  const FORMSPREE_ENDPOINT = 'https://formspree.io/f/xzzvorqy';

  // Helpers
  function $(sel, el = document) { return el.querySelector(sel); }
  function $all(sel, el = document) { return [...el.querySelectorAll(sel)]; }
  function money(n) { return `GHC ${n.toFixed(2)}`; }
  function imgUrl(query) {
    // Use Unsplash to fetch a featured image by keyword
    const q = encodeURIComponent(query);
    return `https://source.unsplash.com/featured/600x400?${q}`;
  }

  // Data: product catalog with online images
  const products = [
    { id: 'choc-fudge', name: 'Chocolate Fudge Cake', price: 24.99, category: 'chocolate', desc: 'Rich cocoa sponge with silky ganache.', img: 'assets/images/Best recipe for Chocolate Fudge Layered Bliss.jpeg', imgs: ['assets/images/Best recipe for Chocolate Fudge Layered Bliss.jpeg', 'assets/images/Chocolate Fudge Layered Bliss.jpeg', 'assets/images/choc-fudge.jpg', 'assets/images/choc-fudge.jpeg'], label: 'Best Seller' },
    { id: 'red-velvet', name: 'Red Velvet Cake', price: 27.99, category: 'classic', desc: 'Crimson sponge with cream cheese frosting.', img: 'assets/images/Red Velvet Cake.jpeg', imgs: ['assets/images/Red Velvet Cake.jpeg','assets/images/red-velvet.jpg','assets/images/red-velvet.jpeg'] },
    { id: 'strawberry-short', name: 'Strawberry Shortcake', price: 26.5, category: 'fruit', desc: 'Vanilla sponge layered with fresh strawberries.', img: 'assets/images/Homemade Strawberry Shortcake.jpeg', imgs: ['assets/images/Homemade Strawberry Shortcake.jpeg','assets/images/strawberry-short.jpg','assets/images/strawberry-short.jpeg'] },
    { id: 'black-forest', name: 'Black Forest Cake', price: 28.49, category: 'chocolate', desc: 'Dark chocolate, cherries, and whipped cream.', img: 'assets/images/Black Forest Birthday Cake Ideas Images (Pictures).jpeg', imgs: ['assets/images/Black Forest Birthday Cake Ideas Images (Pictures).jpeg', 'assets/images/black-forest.jpg'] },
    { id: 'lemon-zest', name: 'Lemon Zest Cake', price: 22.75, category: 'fruit', desc: 'Tangy lemon sponge with citrus glaze.', img: 'assets/images/Delicious Zesty Lemon Dream Cake Recipe.jpeg', imgs: ['assets/images/Delicious Zesty Lemon Dream Cake Recipe.jpeg','assets/images/lemon-zest.jpg','assets/images/lemon-zest.jpeg'] },
    { id: 'vanilla-cloud', name: 'Vanilla Cloud Cake', price: 21.99, category: 'classic', desc: 'Light vanilla sponge with buttercream.', img: 'assets/images/Vanilla Cloud Cake – A Melt-in-Your-Mouth Delight.jpeg', imgs: ['assets/images/Vanilla Cloud Cake – A Melt-in-Your-Mouth Delight.jpeg','assets/images/vanilla-cloud.jpg','assets/images/vanilla-cloud.jpeg'] },
    { id: 'cup-choco', name: 'Chocolate Cupcakes (6)', price: 14.99, category: 'cupcakes', desc: 'Six moist chocolate cupcakes with frosting.', img: 'assets/images/Decadent Chocolate Cupcakes – Easy, Fun & Irresistible Recipes.jpeg', imgs: ['assets/images/Decadent Chocolate Cupcakes – Easy, Fun & Irresistible Recipes.jpeg','assets/images/cup-choco.jpg','assets/images/cup-choco.jpeg'] },
    { id: 'cup-mix', name: 'Assorted Cupcakes (6)', price: 15.99, category: 'cupcakes', desc: 'A mix of best-loved cupcake flavors.', img: 'assets/images/Petite Pleasures_ Mini Cupcake Delights.jpeg', imgs: ['assets/images/Petite Pleasures_ Mini Cupcake Delights.jpeg','assets/images/cup-mix.jpg','assets/images/cup-mix.jpeg'] },
  ];

  // State
  const state = {
    cart: load('hb_cart') || [],
    deliveryFee: 0,
    filter: 'all',
  };

  // Persist
  function save(key, value) { localStorage.setItem(key, JSON.stringify(value)); }
  function load(key) { try { return JSON.parse(localStorage.getItem(key)); } catch { return null; } }

  // Render products
  const grid = $('#productGrid');
  function renderProducts() {
    if (!grid) return;
    grid.innerHTML = '';
    const filtered = state.filter === 'all' ? products : products.filter(p => p.category === state.filter);
    for (const p of filtered) {
      grid.appendChild(productCard(p));
    }
  }

  function productCard(p) {
    const card = document.createElement('article');
    card.className = 'card';
    card.setAttribute('data-category', p.category);
    card.innerHTML = `
      <div class="card-media">
        ${p.label ? `<span class="label">${p.label}</span>` : ''}
      </div>
      <div class="card-body">
        <h3 class="card-title">${p.name}</h3>
        <p class="card-desc">${p.desc}</p>
        <div class="card-bottom">
          <span class="price">${money(p.price)}</span>
          <div class="actions">
            <div class="qty" role="group" aria-label="quantity">
              <button type="button" aria-label="Decrease" data-act="dec">−</button>
              <input type="number" min="1" value="1" aria-label="Quantity" />
              <button type="button" aria-label="Increase" data-act="inc">+</button>
            </div>
            <button class="btn btn-secondary" data-id="${p.id}">Add</button>
          </div>
        </div>
      </div>
    `;

    // Insert product image with fallback candidates
    {
      const media = card.querySelector('.card-media');
      const imgEl = new Image();
      imgEl.alt = p.name;
      const candidates = p.imgs || [p.img];
      let idx = 0;
      imgEl.onerror = () => {
        idx++;
        if (idx < candidates.length) {
          imgEl.src = candidates[idx];
        } else {
          imgEl.onerror = null;
          imgEl.src = 'https://placehold.co/600x400?text=Cake';
        }
      };
      imgEl.src = (candidates && candidates[0]) ? candidates[0] : 'https://placehold.co/600x400?text=Cake';
      media.insertBefore(imgEl, media.firstChild);
    }
    const qtyEl = card.querySelector('input[type=number]');
    card.addEventListener('click', (e) => {
      const b = e.target.closest('button');
      if (!b) return;
      if (b.dataset.act === 'inc') qtyEl.value = (+qtyEl.value || 1) + 1;
      if (b.dataset.act === 'dec') qtyEl.value = Math.max(1, (+qtyEl.value || 1) - 1);
      if (b.classList.contains('btn')) {
        addToCart(p, +qtyEl.value || 1);
      }
    });

    return card;
  }

  // Filters
  const filterBtns = $all('.filters .chip');
  filterBtns.forEach(btn => btn.addEventListener('click', () => {
    filterBtns.forEach(b => b.classList.remove('is-active'));
    btn.classList.add('is-active');
    state.filter = btn.dataset.filter;
    renderProducts();
  }));

  // Cart refs
  const cartCount = $('#cartCount');
  const cartPanel = $('#cartPanel');
  const cartOverlay = $('#cartOverlay');
  const cartItems = $('#cartItems');
  const cartSubtotalEl = $('#cartSubtotal');
  const deliveryFeeEl = $('#deliveryFee');
  const cartTotalEl = $('#cartTotal');

  function addToCart(product, qty = 1, customMeta = null) {
    const idx = state.cart.findIndex(i => i.id === product.id && JSON.stringify(i.meta||{}) === JSON.stringify(customMeta||{}));
    if (idx > -1) {
      state.cart[idx].qty += qty;
    } else {
      {
        const imgCandidates = product.imgs || [product.img];
        state.cart.push({ id: product.id, name: product.name, price: product.price, img: imgCandidates[0], imgs: imgCandidates, qty, meta: customMeta });
      }
    }
    save('hb_cart', state.cart);
    updateCartUI();
    toast(`${product.name} added to cart`);
  }

  function removeFromCart(i) {
    state.cart.splice(i, 1);
    save('hb_cart', state.cart);
    updateCartUI();
  }

  function clearCart() {
    state.cart = [];
    save('hb_cart', state.cart);
    updateCartUI();
  }

  function cartTotals() {
    const subtotal = state.cart.reduce((sum, i) => sum + i.price * i.qty, 0);
    const delivery = subtotal > 0 ? 2.99 : 0;
    return { subtotal, delivery, total: subtotal + delivery };
  }

  function updateCartUI() {
    if (cartCount) cartCount.textContent = state.cart.reduce((s,i)=>s+i.qty,0);
    if (!cartItems) return;

    cartItems.innerHTML = '';
    if (state.cart.length === 0) {
      cartItems.innerHTML = `<p style="color:var(--muted);text-align:center;margin:20px 0;">Your cart is empty.</p>`;
    } else {
      state.cart.forEach((item, idx) => {
        const el = document.createElement('div');
        el.className = 'cart-item';
        el.innerHTML = `
          <img src="${item.img}" alt="${item.name}" onerror="this.onerror=null;this.src='https://placehold.co/600x400?text=Cake';">
          <div>
            <h4>${item.name}</h4>
            <div class="meta">${item.meta ? formatMeta(item.meta) : ''}</div>
            <div class="qty" style="margin-top:6px;">
              <button type="button" data-act="dec">−</button>
              <input type="number" min="1" value="${item.qty}" />
              <button type="button" data-act="inc">+</button>
            </div>
          </div>
          <div style="text-align:right;">
            <div class="price">${money(item.price * item.qty)}</div>
            <button class="remove" data-act="remove">Remove</button>
          </div>
        `;
        // Replace cart image with fallback candidates
        {
          const imgD = el.querySelector('img');
          if (imgD) {
            const candidates = item.imgs || [item.img];
            const imgEl = new Image();
            imgEl.alt = item.name;
            let i = 0;
            imgEl.onerror = () => {
              i++;
              if (i < candidates.length) {
                imgEl.src = candidates[i];
              } else {
                imgEl.onerror = null;
                imgEl.src = 'https://placehold.co/600x400?text=Cake';
              }
            };
            imgEl.src = candidates[0] || 'https://placehold.co/600x400?text=Cake';
            imgD.replaceWith(imgEl);
          }
        }
        const qtyEl = el.querySelector('input[type=number]');
        el.addEventListener('click', (e) => {
          const b = e.target.closest('button');
          if (!b) return;
          if (b.dataset.act === 'inc') { item.qty++; qtyEl.value = item.qty; }
          if (b.dataset.act === 'dec') { item.qty = Math.max(1, item.qty-1); qtyEl.value = item.qty; }
          if (b.dataset.act === 'remove') { removeFromCart(idx); return; }
          save('hb_cart', state.cart);
          updateCartUI();
        });
        qtyEl.addEventListener('change', () => {
          item.qty = Math.max(1, +qtyEl.value || 1);
          save('hb_cart', state.cart);
          updateCartUI();
        });
        cartItems.appendChild(el);
      });
    }

    const totals = cartTotals();
    if (cartSubtotalEl) cartSubtotalEl.textContent = money(totals.subtotal);
    if (deliveryFeeEl) deliveryFeeEl.textContent = money(totals.delivery);
    if (cartTotalEl) cartTotalEl.textContent = money(totals.total);
    if ($('#checkoutTotal')) $('#checkoutTotal').textContent = money(totals.total);
  }

  function formatMeta(meta) {
    const parts = [];
    if (meta.size) parts.push(`${meta.size}\"`);
    if (meta.flavor) parts.push(cap(meta.flavor));
    if (meta.frosting) parts.push(cap(meta.frosting));
    if (meta.message) parts.push(`Msg: \"${meta.message}\"`);
    return parts.join(' • ');
  }
  function cap(s){ return s.replace(/-/g,' ').replace(/\b\w/g, c => c.toUpperCase()); }

  // Cart open/close
  $('#openCartBtn')?.addEventListener('click', () => openCart(true));
  $('#closeCartBtn')?.addEventListener('click', () => openCart(false));
  $('#clearCartBtn')?.addEventListener('click', clearCart);

  function openCart(show) {
    if (!cartPanel || !cartOverlay) return;
    cartPanel.classList.toggle('open', show);
    cartOverlay.classList.toggle('is-visible', show);
  }
  cartOverlay?.addEventListener('click', () => openCart(false));

  // Checkout modal
  const checkoutModal = $('#checkoutModal');
  $('#checkoutBtn')?.addEventListener('click', () => toggleModal(checkoutModal, true));
  $('#closeCheckoutBtn')?.addEventListener('click', () => toggleModal(checkoutModal, false));
  $('#cancelCheckoutBtn')?.addEventListener('click', () => toggleModal(checkoutModal, false));

  $('#checkoutForm')?.addEventListener('submit', async (e) => {
    e.preventDefault();
    const fd = new FormData(e.target);
    if (state.cart.length === 0) return toast('Your cart is empty', 'error');

    // simple validation
    for (const k of ['name','phone','address','date','time']) {
      if (!fd.get(k)) return toast(`Please enter ${k}`, 'error');
    }

    const paymentMethod = fd.get('payment') || 'cod';
    const momoNetwork = fd.get('momo_network') || '';
    const momoNumber = fd.get('momo_number') || '';

    if (paymentMethod === 'momo' && !momoNetwork) {
      return toast('Please select a Mobile Money network', 'error');
    }

    // Build order object
    const totals = cartTotals();
    const order = {
      items: state.cart.map(i => ({ id: i.id, name: i.name, price: i.price, qty: i.qty, meta: i.meta || null })),
      totals,
      info: Object.fromEntries(fd.entries()),
      payment: { method: paymentMethod, network: momoNetwork, merchant: momoNumber },
      placedAt: new Date().toISOString(),
      id: 'ORD-' + Math.random().toString(36).slice(2, 8).toUpperCase(),
      page: location.href,
    };

    // Build human-readable summary
    const itemsLines = state.cart.map(i => {
      const meta = i.meta ? ` (${formatMeta(i.meta)})` : '';
      return `- ${i.qty} x ${i.name}${meta} @ ${money(i.price)} = ${money(i.price * i.qty)}`;
    }).join('\n');
    const paymentSummary = paymentMethod === 'momo'
      ? `Mobile Money — Network: ${momoNetwork} — Merchant: ${momoNumber}`
      : 'Cash on Delivery';

    const summary = `Order ID: ${order.id}\nDate: ${new Date(order.placedAt).toLocaleString()}\n\nItems:\n${itemsLines}\n\nSubtotal: ${money(totals.subtotal)}\nDelivery: ${money(totals.delivery)}\nTotal: ${money(totals.total)}\nPayment: ${paymentSummary}\n\nCustomer:\nName: ${fd.get('name')}\nPhone: ${fd.get('phone')}\nEmail: ${fd.get('email')||''}\nAddress: ${fd.get('address')}\nDelivery: ${fd.get('date')} ${fd.get('time')}\nNotes: ${fd.get('notes')||''}\nPage: ${order.page}`;

    // Send to Formspree
    try {
      const out = new FormData();
      out.append('name', fd.get('name'));
      out.append('_replyto', fd.get('email') || '');
      out.append('phone', fd.get('phone'));
      out.append('address', fd.get('address'));
      out.append('delivery_date', fd.get('date'));
      out.append('delivery_time', fd.get('time'));
      out.append('notes', fd.get('notes') || '');
      out.append('order_id', order.id);
      out.append('order_total', money(totals.total));
      out.append('order_summary', summary);
      out.append('order_json', JSON.stringify(order));
      out.append('_subject', `New Order ${order.id} — Henry Bakeries`);
      out.append('page', order.page);
      out.append('payment_method', paymentMethod);
      out.append('momo_network', momoNetwork);
      out.append('momo_number', momoNumber);

      await fetch(FORMSPREE_ENDPOINT, {
        method: 'POST',
        body: out,
        headers: { Accept: 'application/json' },
      });
    } catch (err) {
      console.warn('Formspree submission failed', err);
    }

    // Persist order history
    const history = load('hb_orders') || [];
    history.push(order);
    save('hb_orders', history);

    // Reset and close
    clearCart();
    toggleModal(checkoutModal, false);
    openCart(false);

    toast(`Order ${order.id} placed! Expect confirmation shortly.`, 'success');
  });

  function toggleModal(modal, show) {
    if (!modal) return;
    modal.classList.toggle('hidden', !show);
  }

  // Custom builder
  const builderModal = $('#builderModal');
  $('#openBuilderBtn')?.addEventListener('click', () => toggleModal(builderModal, true));
  $('#closeBuilderBtn')?.addEventListener('click', () => toggleModal(builderModal, false));
  $('#cancelBuilderBtn')?.addEventListener('click', () => toggleModal(builderModal, false));

  const builderForm = $('#builderForm');
  builderForm?.addEventListener('submit', (e) => {
    e.preventDefault();
    const fd = new FormData(builderForm);
    const meta = {
      size: fd.get('size'),
      flavor: fd.get('flavor'),
      frosting: fd.get('frosting'),
      message: (fd.get('message')||'').trim(),
    };

    // Pricing logic for custom cake
    const base = { '6': 18, '8': 24, '10': 32, '12': 44 }[meta.size] || 24;
    const flavorAdj = { vanilla: 0, chocolate: 1.5, 'red-velvet': 2, lemon: 1 }[meta.flavor] || 0;
    const frostingAdj = { buttercream: 0, ganache: 2, 'cream-cheese': 1.5, whipped: 0.5 }[meta.frosting] || 0;
    const msgAdj = meta.message ? 2 : 0;
    const price = base + flavorAdj + frostingAdj + msgAdj;

    // Represent custom cake as a virtual product id
    const customProduct = {
      id: `custom-${meta.size}-${meta.flavor}-${meta.frosting}-${meta.message? 'msg' : 'nomsg'}`,
      name: 'Custom Cake',
      price,
      img: 'assets/images/custom-cake.jpg',
    };

    addToCart(customProduct, 1, meta);
    toggleModal(builderModal, false);
  });

  // Update builder price live
  builderForm?.addEventListener('input', () => {
    const fd = new FormData(builderForm);
    const meta = {
      size: fd.get('size'),
      flavor: fd.get('flavor'),
      frosting: fd.get('frosting'),
      message: (fd.get('message')||'').trim(),
    };
    const base = { '6': 18, '8': 24, '10': 32, '12': 44 }[meta.size] || 24;
    const flavorAdj = { vanilla: 0, chocolate: 1.5, 'red-velvet': 2, lemon: 1 }[meta.flavor] || 0;
    const frostingAdj = { buttercream: 0, ganache: 2, 'cream-cheese': 1.5, whipped: 0.5 }[meta.frosting] || 0;
    const msgAdj = meta.message ? 2 : 0;
    const price = base + flavorAdj + frostingAdj + msgAdj;
    const el = $('#builderPrice');
    if (el) el.textContent = money(price);
  });

  // Toasts
  const toastStack = $('#toastStack');
  function toast(msg, type = 'info', timeout = 2400) {
    if (!toastStack) return alert(msg);
    const t = document.createElement('div');
    t.className = `toast ${type}`;
    t.textContent = msg;
    toastStack.appendChild(t);
    setTimeout(() => t.remove(), timeout);
  }

  // Init
  document.addEventListener('DOMContentLoaded', () => {
    renderProducts();
    updateCartUI();

    const el = $('#builderPrice');
    if (el) el.textContent = money(0);

    // Payment UI: show/hide MoMo fields
    const momoFields = $('#momoFields');
    const paymentRadios = $all('input[name="payment"]');
    const updatePaymentUI = () => {
      const sel = (paymentRadios.find(r => r.checked) || {}).value;
      if (momoFields) momoFields.style.display = sel === 'momo' ? 'grid' : 'none';
    };
    paymentRadios.forEach(r => r.addEventListener('change', updatePaymentUI));
    updatePaymentUI();

    // Brand logo fallback: try multiple common filenames
    const logoEl = document.querySelector('.brand-logo');
    if (logoEl) {
      const candidates = ['assets/images/logo.png','assets/images/logo.jpg','assets/images/logo.jpeg'];
      let i = 0;
      const tryNext = () => {
        if (i < candidates.length) {
          // Unhide if hidden by inline onerror
          logoEl.style.display = '';
          logoEl.src = candidates[i++];
        }
      };
      logoEl.onerror = tryNext;
      // Kick off sequence (even if initial src was set)
      tryNext();
    }

    // Feedback form -> Formspree
    const feedbackForm = $('#feedbackForm');
    if (feedbackForm) {
      feedbackForm.addEventListener('submit', async (e) => {
        e.preventDefault();
        const fd = new FormData(feedbackForm);
        fd.append('_subject', 'Henry Bakeries — Website Feedback');
        fd.append('page', location.href);
        try {
          const res = await fetch(FORMSPREE_ENDPOINT, {
            method: 'POST',
            body: fd,
            headers: { Accept: 'application/json' },
          });
          if (res.ok) {
            toast('Thanks for your feedback!', 'success');
            feedbackForm.reset();
          } else {
            const data = await res.json().catch(() => ({}));
            const msg = (data && data.errors) ? data.errors.map(e => e.message).join(', ') : 'Submission failed';
            toast(msg, 'error');
          }
        } catch (err) {
          toast('Network error. Please try again.', 'error');
        }
      });
    }
  });
})();
