/* Yalnızca önizleme: WordPress'in yaptığı sayfa geçişi, sepet, sipariş ve giriş işlerini tarayıcıda taklit eder. Hiçbir bilgi bir yere gönderilmez. */
(() => {
  const views = [...document.querySelectorAll('main[data-view]')], $ = (s, r = document) => r.querySelector(s);
  const view = n => views.find(v => v.dataset.view === n);
  const tl = n => n.toLocaleString('tr-TR') + ' ₺', esc = s => s.replace(/[&<>"']/g, c => `&#${c.charCodeAt(0)};`);
  let current = 'ana', homeY = 0, user = false;
  const orders = [];

  const show = name => {
    views.forEach(v => { v.hidden = v.dataset.view !== name; });
    current = name;
    document.body.className = view(name).dataset.body || '';
    if (window.ScrollTrigger) ScrollTrigger.refresh();
    scrollTo({ top: name === 'ana' ? homeY : 0, behavior: 'instant' });
    dispatchEvent(new Event('salep:hero')); 
  };
  const go = () => {
    let h = decodeURIComponent(location.hash.slice(1));
    if (h === 'giris' && user) h = 'hesap';
    if (h === 'hesap' && !user) h = 'giris';
    if (h === 'siparis' && !cart.size) h = 'sepet';
    const name = view(h) ? h : 'ana';
    if (name === current) return;
    if (current === 'ana') homeY = scrollY;
    const d = $('.drawer'); if (d.open) d.close();
    paint();
    if (document.startViewTransition && (document.documentElement.classList.contains('hareket') || !matchMedia('(prefers-reduced-motion: reduce)').matches)) document.startViewTransition(() => show(name)); else show(name);
  };
  addEventListener('hashchange', go);
  addEventListener('load', () => { go(); });
  document.addEventListener('click', e => {
    const a = e.target.closest('a[href^="#"]'); if (!a) return;
    const h = a.getAttribute('href').slice(1);
    if (h === 'urunler') { e.preventDefault(); $('#urunler').scrollIntoView({ behavior: 'instant' }); }
    if (a.closest('.woocommerce-MyAccount-navigation-link--customer-logout')) { e.preventDefault(); user = false; label(); location.hash = 'giris'; }
    if (h === 'ana' && current === 'ana') scrollTo({ top: 0, behavior: 'instant' }); else if (h === 'ana' && a.classList.contains('brand')) homeY = 0;
  });
  const label = () => document.querySelectorAll('.user-link, .only-m a').forEach(a => { a.textContent = user ? 'Hesabım' : 'Giriş yap'; });

  // Sepet
  const cart = new Map(), items = {};
  document.querySelectorAll('.buy').forEach(f => {
    const box = f.closest('.product, .item'), title = $('h1, h3', box).textContent.trim(), src = $('img.art', box).getAttribute('src');
    f.querySelectorAll('input[type=radio]').forEach(i => { items[i.value] ||= { name: title + ' - ' + i.nextElementSibling.textContent, price: +i.dataset.price, img: `<img class="art" src="${src}" alt="">` }; });
  });
  const total = () => [...cart].reduce((s, [id, q]) => s + q * items[id].price, 0), count = () => [...cart.values()].reduce((a, b) => a + b, 0);
  const render = () => ({ fragments: {
    '.cart-count': `<span class="cart-count" data-n="${count()}">${count()}</span>`,
    'div.widget_shopping_cart_content': '<div class="widget_shopping_cart_content">' + (cart.size ? `<ul class="woocommerce-mini-cart">${[...cart].map(([id, q]) => `<li class="mini_cart_item"><a href="#sepet" class="remove remove_from_cart_button" aria-label="Ürünü çıkar" data-cart_item_key="${id}">×</a><a>${items[id].img}${items[id].name}</a><div class="mini-row"><div class="stepper" data-key="${id}" data-qty="${q}"><button type="button" data-step="-1" aria-label="Azalt">−</button><span>${q}</span><button type="button" data-step="1" aria-label="Artır">+</button></div><strong>${tl(q * items[id].price)}</strong></div></li>`).join('')}</ul><p class="woocommerce-mini-cart__total"><strong>Ara toplam:</strong> ${tl(total())}</p><p class="woocommerce-mini-cart__buttons"><a class="button" href="#sepet">Sepete git</a><a class="button checkout" href="#siparis">Siparişi tamamla</a></p>` : '<p>Sepetin boş.</p>') + '</div>',
  } });
  const box = $('.prose > .woocommerce', view('sepet'));
  const review = $('#order_review', view('siparis')), pay = $('#payment', review);
  const rows = () => `<tr><th>Ara toplam</th><td>${tl(total())}</td></tr><tr class="order-total"><th>Toplam</th><td><strong>${tl(total())}</strong></td></tr>`;
  const paint = () => {
    Object.entries(render().fragments).forEach(([s, h]) => document.querySelectorAll(s).forEach(el => { el.outerHTML = h; }));
    box.innerHTML = cart.size ? `<form class="woocommerce-cart-form"><table class="shop_table cart"><tbody>${[...cart].map(([id, q]) => `<tr class="cart_item" data-id="${id}"><td class="product-remove"><a href="#sepet" class="remove" data-x aria-label="Ürünü çıkar">×</a></td><td class="product-thumbnail">${items[id].img}</td><td class="product-name">${items[id].name}</td><td class="product-quantity"><div class="quantity"><button type="button" class="qty-btn" data-q="-1" aria-label="Azalt">−</button><input type="number" class="qty" id="adet-${id}" value="${q}" min="0" aria-label="Adet"><button type="button" class="qty-btn" data-q="1" aria-label="Artır">+</button></div></td><td class="product-subtotal">${tl(q * items[id].price)}</td></tr>`).join('')}</tbody></table></form><div class="cart-collaterals"><div class="cart_totals"><h2>Sepet toplamı</h2><table><tbody>${rows()}</tbody></table><div class="wc-proceed-to-checkout"><a class="button checkout-button" href="#siparis">Siparişi tamamla</a></div></div></div>`
      : '<div class="empty"><img src="img/fincan-bos.webp" alt=""><p>Fincan henüz boş. Rafa bir göz at.</p></div><p class="return-to-shop"><a class="button" href="#magaza">Ürünlere dön</a></p>';
    const t = $('table', review); if (t) t.innerHTML = `<thead><tr><th>Ürün</th><th>Ara toplam</th></tr></thead><tbody>${[...cart].map(([id, q]) => `<tr><td>${items[id].name} <strong>× ${q}</strong></td><td>${tl(q * items[id].price)}</td></tr>`).join('')}</tbody><tfoot>${rows()}</tfoot>`;
    const hi = $('.dash__hi p', view('hesap')); if (hi) hi.textContent = orders.length ? `${orders.length} siparişin var. Son sipariş: ${orders.at(-1)}` : 'Henüz siparişin yok. İlk fincan için rafa bakabilirsin.';
  };
  const set = (id, q) => { if (q > 0) cart.set(id, Math.min(99, q)); else cart.delete(id); };
  box.addEventListener('click', e => {
    const r = e.target.closest('.cart_item'), b = e.target.closest('[data-q]'); if (!r) return;
    if (e.target.closest('[data-x]')) { e.preventDefault(); set(r.dataset.id, 0); paint(); }
    if (b) { set(r.dataset.id, cart.get(r.dataset.id) + +b.dataset.q); paint(); $(`[data-id="${r.dataset.id}"] [data-q="${b.dataset.q}"]`, box)?.focus(); }
  });
  box.addEventListener('change', e => { const r = e.target.closest('.cart_item'); if (r) { set(r.dataset.id, +e.target.value | 0); paint(); } });

  window.SALEP = { ajax: 'sepet:%%endpoint%%' };
  const real = window.fetch.bind(window);
  window.fetch = (url, opt) => {
    if (!String(url).startsWith('sepet:')) return real(url, opt);
    const g = k => opt.body.get(k);
    if (url === 'sepet:salep_add') set(g('salep_item'), (cart.get(g('salep_item')) || 0) + 1);
    if (url === 'sepet:salep_qty') set(g('key'), +g('qty'));
    if (url === 'sepet:remove_from_cart') set(g('cart_item_key'), 0);
    return Promise.resolve({ ok: true, json: async () => render() });
  };

  // Formlar: sipariş, giriş, kayıt, iletişim
  document.addEventListener('submit', e => {
    const f = e.target; if (f.matches('.buy')) return;
    e.preventDefault();
    if (f.matches('form.checkout')) {
      const miss = [...f.querySelectorAll('.validate-required input')].find(i => !i.value.trim());
      if (miss) { miss.focus(); return; }
      const sum = tl(total()); orders.push(sum); cart.clear(); f.reset();
      $('.woocommerce-order', view('tesekkurler')).innerHTML = `<p class="woocommerce-thankyou-order-received">Teşekkürler, test siparişin alındı.</p><ul class="woocommerce-order-overview"><li>Sipariş no: <strong>${1000 + orders.length}</strong></li><li>Toplam: <strong>${sum}</strong></li><li>Ödeme yöntemi: <strong>Test siparişi</strong></li></ul><p><a class="btn" href="#ana">Ana sayfaya dön</a></p>`;
      location.hash = 'tesekkurler';
    } else if (f.closest('.auth')) { user = true; label(); f.reset(); location.hash = 'hesap'; }
    else if (f.closest('[data-view=iletisim]')) { const p = document.createElement('p'); p.className = 'demo-note'; p.setAttribute('role', 'status'); p.textContent = `Teşekkürler ${f.elements.ad.value.trim()}. Önizlemede mesaj gönderilmez; WordPress'te yönetim paneline düşer.`; f.replaceWith(p); }
  });
})();
