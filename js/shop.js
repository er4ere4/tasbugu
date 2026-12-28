(() => {
  const $ = (s, r = document) => r.querySelector(s);
  // Ziyaretçi 'Animasyonları aç' dediyse cihazın hareketi azalt ayarı bu sitede uygulanmaz
  const izin = (() => { try { return localStorage.getItem('hareket') === '1'; } catch { return false; } })();
  document.documentElement.classList.toggle('hareket', izin);
  const reduce = { get matches() { return !izin && matchMedia('(prefers-reduced-motion: reduce)').matches; } };
  const say = t => { $('#durum').textContent = t; };
  document.documentElement.classList.add('js');

  // Mobil menü
  const top = $('.top'), burger = $('.burger');
  const menu = open => { top.classList.toggle('nav-open', open); burger.setAttribute('aria-expanded', open); };
  burger.addEventListener('click', () => menu(!top.classList.contains('nav-open')));
  addEventListener('keydown', e => { if (e.key === 'Escape' && top.classList.contains('nav-open')) { menu(false); burger.focus(); } });
  $('#menu').addEventListener('click', e => { if (e.target.closest('a')) menu(false); });

  // Üst çubuk: koyu açılışın üstündeyken saydam
  // Altındaki bölüm koyuysa üst çubuk açık renge geçer
  const tick = () => top.classList.toggle('on-dark', [...document.querySelectorAll('.hero, .about-hero, .story--live')].some(e => { const r = e.getBoundingClientRect(); return r.height && r.top < 45 && r.bottom > 70; }));
  addEventListener('scroll', tick, { passive: true });
  addEventListener('salep:hero', tick);
  tick();

  // Gramaj seçilince fiyat akarak değişir
  const fmt = n => Math.round(n).toLocaleString('tr-TR') + ' ₺';
  const setPrice = form => {
    const out = $('.price', form), input = $('input[type=radio]:checked', form);
    if (!out || !input) return;
    const from = +out.dataset.value, to = +input.dataset.price;
    out.dataset.value = to;
    cancelAnimationFrame(out._raf);
    if (reduce.matches || from === to) { out.textContent = fmt(to); return; }
    const t0 = performance.now();
    const step = t => {
      const k = Math.min(1, (t - t0) / 450), e = 1 - (1 - k) ** 3;
      out.textContent = fmt(from + (to - from) * e);
      if (k < 1) out._raf = requestAnimationFrame(step);
    };
    out._raf = requestAnimationFrame(step);
  };
  document.querySelectorAll('.buy').forEach(f => { setPrice(f); f.addEventListener('change', () => setPrice(f)); });

  // Kartlarda imleci izleyen hafif derinlik
  if (matchMedia('(hover: hover)').matches && !reduce.matches) document.addEventListener('pointermove', e => {
    const c = e.target.closest('.product__art, .item__art');
    if (!c) return;
    const b = c.getBoundingClientRect();
    c.style.setProperty('--mx', ((e.clientX - b.left) / b.width - .5).toFixed(3)); c.style.setProperty('--my', ((e.clientY - b.top) / b.height - .5).toFixed(3));
  }, { passive: true });

  // Giriş / üye ol sekmeleri
  document.querySelectorAll('.auth').forEach(auth => {
    const tabs = [...auth.querySelectorAll('[role=tab]')];
    if (!tabs.length) return;
    const pick = (id, focus) => {
      auth.dataset.open = id;
      tabs.forEach(t => { const on = t.id === 't-' + id; t.setAttribute('aria-selected', on); t.tabIndex = on ? 0 : -1; if (on && focus) t.focus(); });
      auth.querySelectorAll('section').forEach(s => { s.hidden = s.id !== id; });
    };
    tabs.forEach((t, i) => { t.addEventListener('click', () => pick(t.id.slice(2))); t.addEventListener('keydown', e => { if (/Arrow(Left|Right)/.test(e.key)) pick(tabs[1 - i].id.slice(2), true); }); });
    pick(auth.dataset.open || 'giris');
  });

  // Sepet sayfasında adet düğmeleri: WooCommerce'in kendi güncellemesini tetikler
  let wait;
  document.addEventListener('click', e => {
    const b = e.target.closest('[data-qty-step]');
    if (!b) return;
    const input = $('.qty', b.parentNode);
    input.value = Math.max(0, (+input.value || 0) + +b.dataset.qtyStep);
    input.dispatchEvent(new Event('input', { bubbles: true })); input.dispatchEvent(new Event('change', { bubbles: true }));
    clearTimeout(wait);
    wait = setTimeout(() => { const u = $('[name=update_cart]'); if (u) { u.disabled = false; u.click(); } }, 450);
  });

  // Sepet paneli
  const drawer = $('.drawer');
  if (!drawer || !window.SALEP) return;
  const open = () => { if (!drawer.open) { drawer.showModal(); dispatchEvent(new CustomEvent('salep:lock', { detail: true })); } };
  drawer.addEventListener('close', () => dispatchEvent(new CustomEvent('salep:lock', { detail: false })));
  drawer.addEventListener('click', e => { if (e.target === drawer || e.target.closest('[data-cart-close]')) drawer.close(); });
  $('[data-cart-open]').addEventListener('click', e => { if (document.body.classList.contains('woocommerce-cart')) return; e.preventDefault(); open(); });

  const post = async (endpoint, body) => {
    const r = await fetch(SALEP.ajax.replace('%%endpoint%%', endpoint), { method: 'POST', body });
    const d = await r.json();
    if (!r.ok || !d.fragments) throw new Error('sepet');
    for (const [sel, html] of Object.entries(d.fragments)) document.querySelectorAll(sel).forEach(el => { el.outerHTML = html; });
  };
  if (window.jQuery) jQuery(document.body).on('updated_wc_div wc_cart_emptied', () => post('get_refreshed_fragments').catch(() => {}));
  document.addEventListener('submit', async e => {
    const form = e.target.closest('.buy');
    if (!form) return;
    e.preventDefault();
    const btn = $('button', form);
    if (btn.getAttribute('aria-busy') === 'true') return;
    btn.setAttribute('aria-busy', 'true');
    try { await post('salep_add', new FormData(form)); say('Ürün sepete eklendi.'); open(); }
    catch { form.submit(); }
    finally { btn.removeAttribute('aria-busy'); }
  });
  drawer.addEventListener('click', async e => {
    const s = e.target.closest('[data-step]');
    if (!s) return;
    const box = s.closest('.stepper'), body = new FormData(), qty = +box.dataset.qty + +s.dataset.step;
    body.append('key', box.dataset.key); body.append('qty', qty);
    box.setAttribute('aria-busy', 'true');
    try { await post('salep_qty', body); say(qty ? `Adet ${qty}.` : 'Ürün çıkarıldı.'); const again = $(`[data-key="${box.dataset.key}"] [data-step="${s.dataset.step}"]`, drawer); (again || $('[data-cart-close]')).focus(); }
    catch { box.removeAttribute('aria-busy'); }
  });
  drawer.addEventListener('click', async e => {
    const a = e.target.closest('.remove_from_cart_button');
    if (!a) return;
    e.preventDefault();
    const body = new FormData();
    body.append('cart_item_key', a.dataset.cart_item_key);
    try { await post('remove_from_cart', body); say('Ürün çıkarıldı.'); $('[data-cart-close]').focus(); }
    catch { location.href = a.href; }
  });
})();
