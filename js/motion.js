/* Yalnızca hareket. Bu dosya yüklenmezse bütün içerik yerinde ve görünür kalır. */
(() => {
  if (!window.gsap || !window.ScrollTrigger) return;
  gsap.registerPlugin(ScrollTrigger);
  ScrollTrigger.config({ ignoreMobileResize: true });
  const mm = gsap.matchMedia(), $ = s => document.querySelector(s);
  // Cihazda hareketi azalt ya da veri tasarrufu açıksa site sakin açılır; ziyaretçi isterse düğmeyle filmi açar
  const izin = (() => { try { return localStorage.getItem('hareket') === '1'; } catch { return false; } })(), saver = !!(navigator.connection && navigator.connection.saveData), HAREKET = izin ? 'all' : '(prefers-reduced-motion: no-preference)';
  if ($('.hero') && (saver || matchMedia('(prefers-reduced-motion: reduce)').matches)) {
    const b = document.createElement('button'); b.type = 'button';
    b.className = izin ? 'motion-off' : 'btn motion-on'; b.textContent = izin ? 'Animasyonları kapat' : 'Animasyonları aç';
    b.addEventListener('click', () => { try { izin ? localStorage.removeItem('hareket') : localStorage.setItem('hareket', '1'); } catch { return; } history.scrollRestoration = 'manual'; scrollTo(0, 0); location.reload(); });
    (izin ? $('.foot__row p') : $('.hero')).append(' ', b);
  }
  const base = window.SALEP_IMG ? SALEP_IMG.base : 'img/';

  // Her açılış karesinde etiketin ortası (x, y) ve büyüklüğü. Blender kamerasından hesaplandı (blender/sahne.py, cam_at).
  const LABEL = [[0.8548,0.5736,0.1316],[0.8544,0.5737,0.1325],[0.8533,0.574,0.1342],[0.8518,0.5744,0.1368],[0.8499,0.5748,0.1401],[0.8475,0.5754,0.1441],[0.8448,0.576,0.1488],[0.8415,0.5768,0.1543],[0.8379,0.5776,0.1606],[0.8337,0.5786,0.1678],[0.8289,0.5796,0.1759],[0.8235,0.5808,0.1852],[0.8175,0.5821,0.1957],[0.8106,0.5835,0.2075],[0.8029,0.585,0.221],[0.7941,0.5867,0.2362],[0.7843,0.5886,0.2535],[0.7731,0.5906,0.2731],[0.7605,0.5927,0.2954],[0.7462,0.5949,0.3208],[0.73,0.5973,0.3496],[0.7119,0.5996,0.3823],[0.6915,0.602,0.4192],[0.6689,0.6042,0.4605],[0.644,0.6062,0.5063],[0.6173,0.6079,0.5559],[0.5894,0.609,0.6082],[0.5615,0.6096,0.6608],[0.5355,0.6097,0.7103],[0.5138,0.6095,0.7519],[0.4991,0.6091,0.7802],[0.4938,0.609,0.7904]];

  const packs = {}, pack = u => packs[u] ||= new Promise(r => { const e = document.createElement('script'); e.src = u; e.onload = e.onerror = r; document.head.append(e); });
  /* Render karelerini kaydırmaya bağlar.
     label verilirse kare, etikete göre hizalanıp büyütülür: az kareyle bile yazı çift görünmeden akar.
     Verilmezse kareler kısa bir geçişle değişir; durunca görüntü hep net tek karedir. */
  const sequence = (canvas, name, count, label) => {
    const x = canvas.getContext('2d', { alpha: false }), W = canvas.width, H = canvas.height, frames = Array(count).fill(null);
    let want = 0, started = false, alive = true, shown = '';
    const near = i => { for (let d = 0; d < count; d++) { if (frames[i - d]) return i - d; if (frames[i + d]) return i + d; } return -1; };
    const put = (n, alpha) => { x.globalAlpha = alpha; x.drawImage(frames[n], 0, 0, W, H); };
    const warp = (n, px, py, z, alpha) => {
      const [ax, ay, az] = label[n], k = z / az;
      x.globalAlpha = alpha; x.drawImage(frames[n], (px - ax * k) * W, (py - ay * k) * H, W * k, H * k);
    };
    const draw = () => {
      const i = Math.min(count - 1, Math.floor(want)), f = want - i, n = near(i);
      if (n < 0) return;
      const next = n === i && frames[i + 1];
      if (!label) {
        const a = next ? Math.min(1, Math.max(0, (f - .3) / .4)) : 0, key = n + '/' + a.toFixed(2);
        if (key === shown) return; shown = key;
        if (a < 1) put(n, 1); if (a) put(i + 1, a);
        return;
      }
      const a = label[i], b = label[Math.min(i + 1, count - 1)], at = k => a[k] + (b[k] - a[k]) * f, z = a[2] * (b[2] / a[2]) ** f;
      put(n, 1); warp(n, at(0), at(1), z, 1);
      if (f > .6 && next) warp(i + 1, at(0), at(1), z, (f - .6) / .4);
    };
    return {
      to(v) { want = v; draw(); },
      stop() { alive = false; },
      // önce seyrek, sonra aradaki kareler: yavaş bağlantıda da film ilerler
      load() {
        if (started) return; started = true;
        const rank = i => (i % 16 ? i % 8 ? i % 4 ? i % 2 ? 4 : 3 : 2 : 1 : 0), order = [...Array(count).keys()].sort((a, b) => rank(a) - rank(b) || a - b);
        return Promise.all(Array.from({ length: 5 }, async () => {
          while (alive && order.length) {
            const i = order.shift(), im = new Image(); const no = `${name}-${String(i).padStart(label ? 2 : 3, '0')}`;
            if (!label) await pack(`js/${name}-${rank(i)}.js`);
            im.src = label ? `${base}${no}.webp` : KARE[no];
            await im.decode().then(() => { frames[i] = im; if (Math.abs(i - want) < 17) { shown = ''; draw(); } }).catch(() => {});
          }
        }));
      },
    };
  };

  // Her boyutta: yumuşak kaydırma ve hafif girişler
  mm.add(HAREKET, () => {
    const lenis = new Lenis({ lerp: 0.11, anchors: false });
    const raf = t => lenis.raf(t * 1000);
    const lock = e => (e.detail ? lenis.stop() : lenis.start());
    lenis.on('scroll', ScrollTrigger.update);
    gsap.ticker.add(raf);
    gsap.ticker.lagSmoothing(0);
    addEventListener('salep:lock', lock);
    if ($('.hero')) {
      gsap.from('.hero__text > *', { y: 44, autoAlpha: 0, filter: 'blur(10px)', duration: 1.1, stagger: 0.13, ease: 'power3.out', clearProps: 'filter' });
      gsap.from('.hero__box > picture', { scale: 1.08, duration: 2.4, ease: 'power3.out' });
    }
    gsap.utils.toArray('.recipe__art .art, .trio .art').forEach(el => gsap.fromTo(el, { yPercent: 9 }, { yPercent: -5, ease: 'none', scrollTrigger: { trigger: el.parentNode, start: 'top bottom', end: 'bottom top', scrub: true } }));
    if ($('.about-hero')) gsap.to('.about-hero img', { yPercent: 14, scale: 1.06, ease: 'none', scrollTrigger: { trigger: '.about-hero', start: 'top top', end: 'bottom top', scrub: true } });
    if ($('.foot__word')) gsap.from('.foot__word', { yPercent: 45, ease: 'none', scrollTrigger: { trigger: '.foot', start: 'top bottom', end: 'bottom bottom', scrub: true } });
    return () => { gsap.ticker.remove(raf); removeEventListener('salep:lock', lock); lenis.destroy(); };
  });

  // Film: hikâye bölümü sabitlenir, kaydırdıkça tek çekim ilerler
  const film = (name, count, w, h, steam, length, first) => {
    const story = $('.story'), steps = gsap.utils.toArray('.step'), canvas = $('.film__seq'), haze = $('.film .steam');
    story.classList.add('story--live');
    canvas.width = w; canvas.height = h;
    [haze.dataset.x, haze.dataset.y, haze.dataset.w] = steam;
    const seq = sequence(canvas, name, count, null);
    const begin = async () => { if (first) await first.load(); seq.load(); };
    if (document.readyState === 'complete') begin(); else addEventListener('load', begin, { once: true });
    gsap.set(steps.slice(1), { autoAlpha: 0 }); gsap.set(haze, { autoAlpha: 0 });

    const at = { f: 0 }, tl = gsap.timeline({ scrollTrigger: { trigger: story, start: 'top top', end: `+=${length}%`, pin: true, scrub: 0.6, anticipatePin: 1 } });
    tl.to(at, { f: count - 1, duration: 1, ease: 'none', onUpdate: () => seq.to(at.f) }, 0);
    // yazılar filmdeki olaylarla birlikte değişir (blender/film.py zamanları)
    [0.205, 0.465, 0.72].forEach((t, i) => tl
      .to(steps[i], { yPercent: -14, autoAlpha: 0, filter: 'blur(8px)', duration: 0.035, ease: 'power1.in' }, t)
      .fromTo(steps[i + 1], { yPercent: 14, autoAlpha: 0, filter: 'blur(8px)' }, { yPercent: 0, autoAlpha: 1, filter: 'blur(0px)', duration: 0.045, ease: 'power2.out' }, t + 0.035));
    tl.to(haze, { autoAlpha: 1, duration: 0.05 }, 0.95);
    return () => { seq.stop(); story.classList.remove('story--live'); };
  };
  // Veri tasarrufu açıksa film yerine dört görsel gösterilir
  const light = saver && !izin;

  mm.add(HAREKET + ' and (max-width: 820px)', () => {
    if ($('.story') && !light) return film('dikey', 75, 720, 1280, [50, 58, 40], 420);
  });

  mm.add(HAREKET + ' and (min-width: 821px)', () => {
    if (!$('.hero') || !$('.story') || light) return;
    const KAMERA = 32, cam = sequence($('.hero__seq'), 'acilis', KAMERA, LABEL), shot = { f: 0 };
    gsap.timeline({ scrollTrigger: { trigger: '.hero', start: 'top top', end: '+=150%', pin: true, scrub: 0.6 } })
      .to('.hero__text', { x: -120, opacity: 0, filter: 'blur(14px)', duration: 0.26, ease: 'power1.in' }, 0)
      .to('.hero .steam', { opacity: 0, duration: 0.16 }, 0)
      .to('.hero__seq', { opacity: 1, duration: 0.02 }, 0)
      .to(shot, { f: KAMERA - 1, duration: 0.9, ease: 'none', onUpdate: () => cam.to(shot.f) }, 0)
      .to('.hero__veil', { opacity: 1, duration: 0.18 }, 0.82);
    const end = film('yatay', 150, 1600, 900, [69, 33, 24], 480, cam);
    // Etiketten karanlığa, karanlıktan filme
    gsap.timeline({ scrollTrigger: { trigger: '.story', start: 'top 60%', end: 'top top', scrub: 0.4 } })
      .fromTo('.film', { opacity: 0, '--cut': '70%' }, { opacity: 1, '--cut': '0%', ease: 'none' }, 0)
      .fromTo('.story__steps', { autoAlpha: 0, y: 60 }, { autoAlpha: 1, y: 0, ease: 'power2.out' }, 0);
    gsap.from('[data-view=ana] .product', { y: 90, duration: 1, stagger: 0.12, ease: 'power3.out', scrollTrigger: { trigger: '[data-view=ana] .products', start: 'top 88%' } });
    return () => { cam.stop(); end(); };
  });
})();
