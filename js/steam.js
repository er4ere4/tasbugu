/* Fincanların üstündeki buhar. Yalnızca ekranda görünürken çalışır. */
(() => {
  const all = [...document.querySelectorAll('canvas.steam')];
  if (!all.length || (matchMedia('(prefers-reduced-motion: reduce)').matches && !(() => { try { return localStorage.getItem('hareket') === '1'; } catch { return false; } })())) return;
  const N = 128, puff = document.createElement('canvas');
  puff.width = puff.height = N;
  const g = puff.getContext('2d'), r = g.createRadialGradient(N / 2, N / 2, 0, N / 2, N / 2, N / 2);
  r.addColorStop(0, 'rgba(255,246,230,.55)'); r.addColorStop(.45, 'rgba(255,246,230,.18)'); r.addColorStop(1, 'rgba(255,246,230,0)');
  g.fillStyle = r; g.fillRect(0, 0, N, N);
  const live = new Set();
  const io = new IntersectionObserver(es => { es.forEach(e => (e.isIntersecting ? live.add(e.target) : live.delete(e.target))); if (live.size && !raf) raf = requestAnimationFrame(draw); });
  let raf = 0;
  all.forEach((c, k) => { c.puffs = Array.from({ length: 34 }, (_, i) => ({ t: i / 34, x: Math.random() - .5, s: .7 + Math.random() * .7, v: .75 + Math.random() * .5, p: Math.random() * 7 + k })); io.observe(c); });
  let last = 0;
  function draw(now) {
    const dt = Math.min(.05, (now - last) / 1000); last = now;
    live.forEach(c => {
      const W = c.clientWidth, H = c.clientHeight;
      if (!W || !H) return;
      const q = .5; // yumuşak görüntü, yarım çözünürlük yeter
      if (c.width !== (W * q | 0) || c.height !== (H * q | 0)) { c.width = W * q; c.height = H * q; }
      const x = c.getContext('2d'), w = c.width, h = c.height, cx = w * c.dataset.x / 100, cy = h * c.dataset.y / 100, rw = w * c.dataset.w / 100, rise = rw * 1.75;
      x.clearRect(0, 0, w, h);
      c.puffs.forEach(p => {
        p.t += dt * .13 * p.v;
        if (p.t > 1) { p.t -= 1; p.x = Math.random() - .5; }
        const sway = Math.sin(p.t * 5 + p.p + now / 2600) * .16 * p.t, size = rw * (.22 + p.t * .62) * p.s;
        x.globalAlpha = Math.sin(Math.min(1, p.t * 1.05) * Math.PI) ** 1.3 * .42;
        x.drawImage(puff, cx + (p.x * .55 + sway) * rw - size / 2, cy - p.t * rise - size * .75, size, size * 1.5);
      });
    });
    raf = live.size ? requestAnimationFrame(draw) : 0;
  }
})();
