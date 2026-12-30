/* =========================================================
   Comunidad Logística México · «La red viva»
   JavaScript propio, sin librerías.
   ========================================================= */

/* Único lugar donde vive el número de WhatsApp (formato 52 + 10 dígitos). */
const WHATSAPP_NUMBER = "527772227965";

(() => {
  'use strict';

  const $ = (s, c = document) => c.querySelector(s);
  const $$ = (s, c = document) => Array.from(c.querySelectorAll(s));
  const root = document.documentElement;
  const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const finePointer = window.matchMedia('(pointer: fine)').matches;
  const clamp = (v, a, b) => Math.min(b, Math.max(a, v));
  const progress = (el) => {
    const r = el.getBoundingClientRect();
    return clamp((innerHeight - r.top) / (innerHeight + r.height), 0, 1);
  };
  const safe = (fn) => { try { fn(); } catch (e) { /* un efecto nunca debe romper la página */ } };

  /* ---------------------------------------------------------
     1 · Cargador: se cierra con min(load, 2200 ms)
     --------------------------------------------------------- */
  function initLoader() {
    const pctEl = $('#loaderPct');
    const start = performance.now();
    let closed = false;
    const close = () => {
      if (closed) return;
      closed = true;
      if (pctEl) pctEl.textContent = '100';
      root.classList.add('ready');
      setTimeout(() => root.classList.add('gone'), 800);
    };
    const tick = () => {
      if (closed) return;
      const t = clamp((performance.now() - start) / 2000, 0, 1);
      if (pctEl) pctEl.textContent = String(Math.round(t * 100));
      requestAnimationFrame(tick);
    };
    if (!reduce) tick();
    const min = Math.max(0, 1500 - (performance.now() - start));
    if (document.readyState === 'complete') setTimeout(close, min);
    else window.addEventListener('load', () => setTimeout(close, min), { once: true });
    setTimeout(close, 2200);
  }

  /* ---------------------------------------------------------
     2 · WhatsApp (constante única) y ocultamiento elegante
     --------------------------------------------------------- */
  const waUrl = (texto) => 'https://wa.me/' + WHATSAPP_NUMBER + '?text=' + encodeURIComponent(texto);
  function initWhatsApp() {
    if (!WHATSAPP_NUMBER) {
      root.classList.add('no-wa');
      const note = $('#formNote');
      if (note) note.textContent = 'Por ahora el envío por WhatsApp no está disponible.';
      return;
    }
    $$('[data-wa-link]').forEach((a) => {
      a.href = waUrl('Hola, vi la página de Comunidad Logística México y quiero más información.');
      a.target = '_blank';
      a.rel = 'noopener';
    });
    const wa = $('#waFloat');
    if (wa) {
      setTimeout(() => {
        wa.classList.add('show-bubble');
        setTimeout(() => wa.classList.remove('show-bubble'), 5000);
      }, 9000);
    }
  }

  /* ---------------------------------------------------------
     3 · Revelado por scroll (IntersectionObserver + respaldo por geometría)
     --------------------------------------------------------- */
  const pending = new Set();
  function reveal(el) {
    if (!pending.has(el)) return;
    pending.delete(el);
    el.classList.add('in');
    $$('[data-count]', el).forEach(countUp);
  }
  function easeOutExpo(t) { return t === 1 ? 1 : 1 - Math.pow(2, -10 * t); }
  function countUp(el) {
    if (el.dataset.done) return;
    el.dataset.done = '1';
    const end = Number(el.dataset.count);
    if (!end || reduce) return;
    const dur = 1800;
    const t0 = performance.now();
    const step = (now) => {
      const t = clamp((now - t0) / dur, 0, 1);
      el.textContent = Math.round(end * easeOutExpo(t)).toLocaleString('es-MX');
      if (t < 1) requestAnimationFrame(step);
      else el.textContent = end.toLocaleString('es-MX');
    };
    el.textContent = '0';
    requestAnimationFrame(step);
  }
  function geometryReveal() {
    const h = innerHeight;
    pending.forEach((el) => {
      const r = el.getBoundingClientRect();
      if (r.top < h * 0.96 && r.bottom > 0) reveal(el);
    });
  }
  function initReveal() {
    const els = $$('.reveal, .reveal-group, .rt');
    els.forEach((el) => pending.add(el));
    if (reduce) { els.forEach((el) => { pending.add(el); reveal(el); }); return; }
    if ('IntersectionObserver' in window) {
      const io = new IntersectionObserver((entries) => {
        entries.forEach((e) => { if (e.isIntersecting) { reveal(e.target); io.unobserve(e.target); } });
      }, { threshold: 0.15, rootMargin: '0px 0px -8% 0px' });
      els.forEach((el) => io.observe(el));
    }
    setTimeout(geometryReveal, 2000);
    setTimeout(geometryReveal, 4000);
  }

  /* ---------------------------------------------------------
     4 · Bucle de scroll (rAF)
     --------------------------------------------------------- */
  let ticking = false;
  let lastY = 0;
  const hdr = $('#header');
  const hero = $('#inicio');
  const heroInner = $('#heroInner');
  const cv = $('#red');
  const manifest = $('.manifest');
  const manifestSticky = $('#manifestSticky');
  const manifestText = $('#manifestText');
  let words = [];
  const stops = $$('[data-stop]');
  const dots = $$('.route-dots a');
  const route = $('#route');
  const cards = $$('.pcard');
  const hscroll = $('#hscroll');
  const htrack = $('#htrack');
  let hDist = 0;
  const footer = $('.footer');
  const confSection = $('#conferencias');

  function onScroll() {
    if (ticking) return;
    ticking = true;
    requestAnimationFrame(() => { ticking = false; update(); });
  }

  function update() {
    const y = window.scrollY || window.pageYOffset;
    const vh = innerHeight;
    const docH = Math.max(1, document.documentElement.scrollHeight - vh);
    root.style.setProperty('--scroll', clamp(y / docH, 0, 1).toFixed(4));

    /* Encabezado */
    if (hdr) {
      hdr.classList.toggle('scrolled', y > 40);
      const menuOpen = root.classList.contains('menu-open');
      if (!menuOpen) hdr.classList.toggle('hide', y > lastY + 4 && y > 220 ? true : (y < lastY - 4 ? false : hdr.classList.contains('hide')));
    }
    lastY = y;

    /* Hero: sube y se desvanece */
    if (hero && heroInner) {
      const p = clamp(y / (hero.offsetHeight * 0.9), 0, 1);
      heroInner.style.transform = 'translate3d(0,' + (-p * 70).toFixed(1) + 'px,0)';
      heroInner.style.opacity = String(clamp(1 - p * 1.35, 0, 1));
      if (cv) cv.style.transform = 'scale(' + (1 + 0.08 * p).toFixed(4) + ')';
    }

    /* Ruta */
    if (stops.length) {
      const probe = vh * 0.4;
      let idx = 0;
      const tops = stops.map((s) => s.getBoundingClientRect().top);
      for (let i = 0; i < tops.length; i++) if (tops[i] <= probe) idx = i;
      let frac = idx;
      if (idx < tops.length - 1) {
        const span = tops[idx + 1] - tops[idx];
        frac = idx + clamp((probe - tops[idx]) / (span || 1), 0, 1);
      }
      const rp = clamp(frac / (tops.length - 1), 0, 1);
      if (route) route.style.setProperty('--rp', rp.toFixed(4));
      dots.forEach((d, i) => { d.classList.toggle('on', i <= idx); d.classList.toggle('cur', i === idx); });
    }

    /* Manifiesto */
    if (manifest && manifestSticky) {
      const r = manifest.getBoundingClientRect();
      const p = clamp(-r.top / Math.max(1, r.height - vh), 0, 1);
      manifestSticky.style.setProperty('--tp', p.toFixed(4));
      if (words.length) {
        const n = words.length;
        const lit = p * 1.12 * n;
        words.forEach((w, i) => {
          const t = clamp(lit - i + 1, 0, 1);
          w.style.setProperty('--t', t.toFixed(3));
          if (w.dataset.key) w.classList.toggle('on', t > 0.9);
        });
      }
    }

    /* Parallax de imágenes */
    $$('[data-parallax]').forEach((img) => {
      const amt = Number(img.dataset.parallax) || 40;
      const holder = img.closest('section') || img.parentElement;
      const p = progress(holder);
      const isPhoto = img.closest('.photo-in');
      const target = isPhoto ? img.closest('.photo-in') : holder;
      const q = progress(target);
      const base = img.classList.contains('manifest-bg') ? 1 : (isPhoto ? 1.15 : 1);
      img.style.transform = 'translate3d(0,' + ((q - 0.5) * -amt).toFixed(1) + 'px,0)' + (base !== 1 ? ' scale(' + base + ')' : '');
      void p;
    });

    /* Pilares apilados */
    if (cards.length && innerWidth >= 1) {
      cards.forEach((c, i) => {
        const next = cards[i + 1];
        const inner = $('.pcard-in', c);
        if (!inner) return;
        if (!next) { inner.style.transform = ''; inner.style.opacity = ''; return; }
        const nt = next.getBoundingClientRect().top;
        const stick = parseFloat(getComputedStyle(next).top) || 0;
        const s = clamp(1 - (nt - stick) / Math.max(1, c.offsetHeight), 0, 1);
        inner.style.transform = 'scale(' + (1 - 0.06 * s).toFixed(4) + ')';
        inner.style.opacity = String((1 - 0.35 * s).toFixed(3));
      });
    }

    /* Cursos: carrusel horizontal anclado */
    if (hscroll && htrack && hscroll.classList.contains('pinned')) {
      const r = hscroll.getBoundingClientRect();
      const p = clamp(-r.top / Math.max(1, r.height - vh), 0, 1);
      htrack.style.transform = 'translate3d(' + (-p * hDist).toFixed(1) + 'px,0,0)';
      hscroll.style.setProperty('--hp', p.toFixed(4));
      const n = htrack.children.length;
      const cnt = $('#hudCount');
      if (cnt) cnt.textContent = String(Math.round(p * (n - 1)) + 1).padStart(2, '0') + ' / ' + String(n).padStart(2, '0');
    }

    /* Footer */
    if (footer) {
      const fp = progress(footer);
      root.style.setProperty('--fx', (fp * 140 - 20).toFixed(1) + '%');
    }

    if (pending.size) geometryReveal();
  }

  function setupHScroll() {
    if (!hscroll || !htrack) return;
    if (innerWidth >= 900 && !reduce) {
      hscroll.classList.add('pinned');
      htrack.style.transform = '';
      hDist = Math.max(0, htrack.offsetWidth - innerWidth + 24);
      hscroll.style.height = (innerHeight + hDist) + 'px';
    } else {
      hscroll.classList.remove('pinned');
      hscroll.style.height = '';
      htrack.style.transform = '';
      hDist = 0;
    }
  }

  /* ---------------------------------------------------------
     5 · Manifiesto: palabra por palabra
     --------------------------------------------------------- */
  function initManifest() {
    if (!manifestText || reduce) return;
    const wrap = (node, key) => {
      const frag = document.createDocumentFragment();
      node.textContent.split(/(\s+)/).forEach((part) => {
        if (!part) return;
        if (/^\s+$/.test(part)) { frag.appendChild(document.createTextNode(part)); return; }
        const m = part.match(/^([\wáéíóúüñÁÉÍÓÚÜÑ]+)(.*)$/);
        const s = document.createElement('span');
        s.className = 'w';
        s.style.setProperty('--t', '0');
        s.textContent = part;
        if (key) s.dataset.key = '1';
        void m;
        frag.appendChild(s);
      });
      return frag;
    };
    Array.from(manifestText.childNodes).forEach((n) => {
      if (n.nodeType === 3) manifestText.replaceChild(wrap(n, false), n);
      else if (n.nodeName === 'B') { const f = wrap(n, true); n.textContent = ''; n.appendChild(f); }
    });
    manifestText.classList.add('split');
    words = $$('.w', manifestText);
  }

  /* ---------------------------------------------------------
     6 · Red viva del hero (canvas)
     --------------------------------------------------------- */
  function initNetwork() {
    if (!cv || !hero) return;
    const ctx = cv.getContext('2d');
    if (!ctx) return;
    const chips = $$('.hub-chip');
    let W = 0, H = 0, dpr = 1;
    let nodes = [], edges = [], adj = [], packets = [], pulses = [], hubs = [];
    let running = false, last = 0, lastPulse = 0, time = 0;
    let mx = 0, my = 0, tx = 0, ty = 0;

    function build() {
      W = hero.clientWidth; H = hero.clientHeight;
      dpr = Math.min(window.devicePixelRatio || 1, 2);
      cv.width = Math.round(W * dpr); cv.height = Math.round(H * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      const small = W < 700;
      const N = small ? 34 : 70;
      const minD = Math.sqrt((W * H) / N) * 0.62;
      nodes = [];
      let tries = 0;
      while (nodes.length < N && tries < N * 80) {
        tries++;
        const x = Math.random() * W, y = Math.random() * H;
        if (nodes.every((n) => Math.hypot(n.x - x, n.y - y) > minD)) nodes.push({ x, y, z: [0.4, 0.7, 1][nodes.length % 3], hub: false });
      }
      const seen = new Set();
      edges = []; adj = nodes.map(() => []);
      nodes.forEach((n, i) => {
        const near = nodes.map((m, j) => ({ j, d: Math.hypot(n.x - m.x, n.y - m.y) })).filter((o) => o.j !== i).sort((a, b) => a.d - b.d).slice(0, 2 + (i % 2));
        near.forEach((o) => {
          const key = i < o.j ? i + '-' + o.j : o.j + '-' + i;
          if (seen.has(key)) return;
          seen.add(key);
          edges.push({ a: i, b: o.j, len: o.d });
          adj[i].push(o.j); adj[o.j].push(i);
        });
      });
      const anchors = [[0.12, 0.25], [0.88, 0.22], [0.5, 0.1], [0.2, 0.82], [0.84, 0.78], [0.55, 0.52]];
      hubs = [];
      anchors.forEach((a) => {
        let best = -1, bd = 1e9;
        nodes.forEach((n, i) => {
          if (n.hub) return;
          const d = Math.hypot(n.x - a[0] * W, n.y - a[1] * H);
          if (d < bd) { bd = d; best = i; }
        });
        if (best >= 0) { nodes[best].hub = true; nodes[best].z = 1; hubs.push(best); }
      });
      const pc = small ? 7 : 12;
      packets = [];
      for (let k = 0; k < pc; k++) {
        const a = Math.floor(Math.random() * nodes.length);
        const b = adj[a][Math.floor(Math.random() * adj[a].length)];
        if (b === undefined) continue;
        packets.push({ a, b, t: Math.random(), v: 55 + Math.random() * 55 });
      }
      pulses = [];
    }

    const pos = (n) => ({ x: n.x + mx * 14 * n.z, y: n.y + my * 14 * n.z });

    function draw(dt) {
      time += dt;
      tx = reduce ? 0 : tx; ty = reduce ? 0 : ty;
      mx += (tx - mx) * 0.05; my += (ty - my) * 0.05;
      ctx.clearRect(0, 0, W, H);
      const P = nodes.map(pos);

      /* Rutas de camión entre hubs */
      ctx.save();
      ctx.setLineDash([6, 9]);
      ctx.lineDashOffset = -time * 0.02;
      ctx.strokeStyle = 'rgba(26,181,185,.3)';
      ctx.lineWidth = 1.2;
      for (let i = 0; i < hubs.length; i++) {
        const a = P[hubs[i]], b = P[hubs[(i + 1) % hubs.length]];
        const cx = (a.x + b.x) / 2 + (b.y - a.y) * 0.25, cy = (a.y + b.y) / 2 - (b.x - a.x) * 0.25;
        ctx.beginPath(); ctx.moveTo(a.x, a.y); ctx.quadraticCurveTo(cx, cy, b.x, b.y); ctx.stroke();
      }
      ctx.restore();

      /* Aristas */
      ctx.strokeStyle = 'rgba(120,160,230,.16)';
      ctx.lineWidth = 1;
      ctx.beginPath();
      edges.forEach((e) => { ctx.moveTo(P[e.a].x, P[e.a].y); ctx.lineTo(P[e.b].x, P[e.b].y); });
      ctx.stroke();

      /* Nodos */
      nodes.forEach((n, i) => {
        if (n.hub) return;
        ctx.fillStyle = 'rgba(160,190,240,' + (0.35 + 0.3 * n.z) + ')';
        ctx.beginPath(); ctx.arc(P[i].x, P[i].y, 1.8 + n.z, 0, 6.2832); ctx.fill();
      });

      /* Paquetes */
      const sec = dt / 1000;
      packets.forEach((p) => {
        const A = P[p.a], B = P[p.b];
        const len = Math.max(20, Math.hypot(B.x - A.x, B.y - A.y));
        if (!reduce) p.t += (p.v * sec) / len;
        if (p.t >= 1) {
          const from = p.b, prev = p.a;
          const opts = adj[from].filter((j) => j !== prev);
          const list = opts.length ? opts : adj[from];
          p.a = from; p.b = list[Math.floor(Math.random() * list.length)]; p.t = 0;
          if (p.b === undefined) { p.b = prev; }
        }
        const A2 = P[p.a], B2 = P[p.b];
        const x = A2.x + (B2.x - A2.x) * p.t, y = A2.y + (B2.y - A2.y) * p.t;
        const t0 = Math.max(0, p.t - 0.14);
        const x0 = A2.x + (B2.x - A2.x) * t0, y0 = A2.y + (B2.y - A2.y) * t0;
        const g = ctx.createLinearGradient(x0, y0, x, y);
        g.addColorStop(0, 'rgba(26,181,185,0)'); g.addColorStop(1, 'rgba(26,181,185,.85)');
        ctx.strokeStyle = g; ctx.lineWidth = 2;
        ctx.beginPath(); ctx.moveTo(x0, y0); ctx.lineTo(x, y); ctx.stroke();
        ctx.save();
        ctx.shadowColor = '#1AB5B9'; ctx.shadowBlur = 12;
        ctx.fillStyle = '#5CD6DA';
        ctx.beginPath(); ctx.arc(x, y, 2.8, 0, 6.2832); ctx.fill();
        ctx.restore();
      });

      /* Ondas desde un hub */
      if (!reduce && time - lastPulse > 5000 && hubs.length) {
        lastPulse = time;
        pulses.push({ hub: hubs[Math.floor(Math.random() * hubs.length)], r: 0 });
      }
      pulses = pulses.filter((p) => p.r < 260);
      pulses.forEach((p) => {
        p.r += sec * 70;
        const c = P[p.hub];
        ctx.strokeStyle = 'rgba(26,181,185,' + (0.5 * (1 - p.r / 260)).toFixed(3) + ')';
        ctx.lineWidth = 1.6;
        ctx.beginPath(); ctx.arc(c.x, c.y, p.r, 0, 6.2832); ctx.stroke();
      });

      /* Hubs */
      hubs.forEach((hIdx, k) => {
        const c = P[hIdx];
        const pulse = (Math.sin(time * 0.003 + k) + 1) / 2;
        ctx.strokeStyle = 'rgba(26,181,185,' + (0.55 - 0.35 * pulse).toFixed(3) + ')';
        ctx.lineWidth = 1.5;
        ctx.beginPath(); ctx.arc(c.x, c.y, 9 + pulse * 7, 0, 6.2832); ctx.stroke();
        ctx.save();
        ctx.shadowColor = '#1AB5B9'; ctx.shadowBlur = 14;
        ctx.fillStyle = '#1AB5B9';
        ctx.beginPath(); ctx.arc(c.x, c.y, 5, 0, 6.2832); ctx.fill();
        ctx.restore();
        const chip = chips[k];
        if (chip) chip.style.transform = 'translate3d(' + c.x.toFixed(1) + 'px,' + c.y.toFixed(1) + 'px,0)';
      });
    }

    function loop(now) {
      if (!running) return;
      const dt = Math.min(50, now - (last || now));
      last = now;
      if (!finePointer || !pointerSeen) {
        tx = Math.sin(now * 0.0003); ty = Math.cos(now * 0.00022);
      }
      draw(dt);
      requestAnimationFrame(loop);
    }

    let pointerSeen = false;
    if (finePointer) {
      hero.addEventListener('pointermove', (e) => {
        const r = hero.getBoundingClientRect();
        tx = ((e.clientX - r.left) / r.width - 0.5) * 2;
        ty = ((e.clientY - r.top) / r.height - 0.5) * 2;
        pointerSeen = true;
      }, { passive: true });
      hero.addEventListener('pointerleave', () => { pointerSeen = false; });
    }

    let rw = 0, rh = 0, rt;
    const rebuild = () => {
      if (hero.clientWidth === rw && Math.abs(hero.clientHeight - rh) < 120) return;
      rw = hero.clientWidth; rh = hero.clientHeight;
      build();
      if (!running) draw(0);
    };
    window.addEventListener('resize', () => { clearTimeout(rt); rt = setTimeout(rebuild, 200); });

    rw = hero.clientWidth; rh = hero.clientHeight;
    build();
    draw(0);
    if (reduce) return;

    if ('IntersectionObserver' in window) {
      new IntersectionObserver((es) => {
        const vis = es[0].isIntersecting;
        if (vis && !running) { running = true; last = 0; requestAnimationFrame(loop); }
        else if (!vis) running = false;
      }, { threshold: 0 }).observe(hero);
    } else { running = true; requestAnimationFrame(loop); }
  }

  /* ---------------------------------------------------------
     7 · Línea rotatoria del hero
     --------------------------------------------------------- */
  function initRotator() {
    const list = $('#rotList');
    if (!list || reduce) return;
    const n = list.children.length;
    let i = 0;
    const h = () => list.children[0].getBoundingClientRect().height;
    setInterval(() => {
      i++;
      list.style.transition = 'transform .6s cubic-bezier(.2,.7,.2,1)';
      list.style.transform = 'translateY(' + (-i * h()) + 'px)';
      if (i === n - 1) {
        setTimeout(() => {
          list.style.transition = 'none';
          list.style.transform = 'translateY(0)';
          i = 0;
        }, 650);
      }
    }, 2200);
  }

  /* ---------------------------------------------------------
     8 · Tilt 3D y botones magnéticos (solo puntero fino)
     --------------------------------------------------------- */
  function initPointerFx() {
    if (!finePointer || reduce) return;
    $$('[data-tilt]').forEach((el) => {
      el.addEventListener('pointermove', (e) => {
        const r = el.getBoundingClientRect();
        const x = (e.clientX - r.left) / r.width - 0.5;
        const y = (e.clientY - r.top) / r.height - 0.5;
        el.style.transform = 'perspective(900px) rotateX(' + (-y * 9).toFixed(2) + 'deg) rotateY(' + (x * 9).toFixed(2) + 'deg)';
      });
      el.addEventListener('pointerleave', () => { el.style.transform = ''; });
    });
    $$('.magnetic').forEach((b) => {
      b.addEventListener('pointermove', (e) => {
        const r = b.getBoundingClientRect();
        const x = ((e.clientX - r.left) / r.width - 0.5) * 16;
        const y = ((e.clientY - r.top) / r.height - 0.5) * 16;
        b.style.setProperty('--bx', clamp(x, -8, 8).toFixed(1) + 'px');
        b.style.setProperty('--by', clamp(y, -8, 8).toFixed(1) + 'px');
      });
      b.addEventListener('pointerleave', () => { b.style.setProperty('--bx', '0px'); b.style.setProperty('--by', '0px'); });
    });
  }

  /* ---------------------------------------------------------
     9 · Cuenta regresiva
     --------------------------------------------------------- */
  function initCountdown() {
    const box = $('#countdown');
    if (!box) return;
    const target = new Date(box.dataset.target).getTime();
    const done = $('#cdDone');
    const nums = {};
    $$('.cd-num', box).forEach((n) => { nums[n.dataset.u] = n; });
    const set = (k, v) => {
      const s = String(v).padStart(2, '0');
      if (nums[k] && nums[k].textContent !== s) {
        nums[k].textContent = s;
        if (!reduce) { nums[k].classList.remove('flip'); void nums[k].offsetWidth; nums[k].classList.add('flip'); }
      }
    };
    const tick = () => {
      const diff = target - Date.now();
      if (diff <= 0) { box.hidden = true; if (done) done.hidden = false; return false; }
      set('d', Math.floor(diff / 86400000));
      set('h', Math.floor(diff / 3600000) % 24);
      set('m', Math.floor(diff / 60000) % 60);
      set('s', Math.floor(diff / 1000) % 60);
      return true;
    };
    if (tick()) { const id = setInterval(() => { if (!tick()) clearInterval(id); }, 1000); }
  }

  /* ---------------------------------------------------------
     10 · Cubo 3D arrastrable
     --------------------------------------------------------- */
  function initCube() {
    const cube = $('#cube'), stage = $('#cubeStage');
    if (!cube || !stage || reduce) return;
    let rx = -22, ry = 30, vy = 0.22, vx = 0, dragging = false, lx = 0, ly = 0, visible = false;
    cube.classList.add('driven');
    const apply = () => { cube.style.transform = 'rotateX(' + rx.toFixed(2) + 'deg) rotateY(' + ry.toFixed(2) + 'deg)'; };
    apply();
    stage.addEventListener('pointerdown', (e) => {
      dragging = true; lx = e.clientX; ly = e.clientY;
      try { stage.setPointerCapture(e.pointerId); } catch (err) { /* nada */ }
    });
    stage.addEventListener('pointermove', (e) => {
      if (!dragging) return;
      const dx = e.clientX - lx, dy = e.clientY - ly;
      lx = e.clientX; ly = e.clientY;
      ry += dx * 0.5; rx = clamp(rx - dy * 0.5, -80, 80);
      vy = dx * 0.5; vx = -dy * 0.5;
    });
    const end = () => { dragging = false; };
    stage.addEventListener('pointerup', end);
    stage.addEventListener('pointercancel', end);
    const loop = () => {
      if (!visible) return;
      if (!dragging) {
        ry += vy; rx += vx;
        vy += (0.22 - vy) * 0.03; vx += (0 - vx) * 0.05;
        rx += (-22 - rx) * 0.01;
      }
      apply();
      requestAnimationFrame(loop);
    };
    if ('IntersectionObserver' in window) {
      new IntersectionObserver((es) => {
        const v = es[0].isIntersecting;
        if (v && !visible) { visible = true; requestAnimationFrame(loop); } else if (!v) visible = false;
      }).observe(stage);
    } else { visible = true; requestAnimationFrame(loop); }
  }

  /* ---------------------------------------------------------
     11 · Foco de luz en Conferencias
     --------------------------------------------------------- */
  function initSpot() {
    if (!confSection) return;
    const spot = $('#confSpot');
    if (!spot) return;
    if (finePointer) {
      confSection.addEventListener('pointermove', (e) => {
        const r = confSection.getBoundingClientRect();
        spot.style.setProperty('--mx', ((e.clientX - r.left) / r.width * 100).toFixed(1) + '%');
        spot.style.setProperty('--my', ((e.clientY - r.top) / r.height * 100).toFixed(1) + '%');
      }, { passive: true });
    } else if (!reduce) {
      let vis = false;
      const drift = (now) => {
        if (!vis) return;
        spot.style.setProperty('--mx', (50 + Math.sin(now * 0.0004) * 38).toFixed(1) + '%');
        spot.style.setProperty('--my', (45 + Math.cos(now * 0.0003) * 30).toFixed(1) + '%');
        requestAnimationFrame(drift);
      };
      if ('IntersectionObserver' in window) {
        new IntersectionObserver((es) => {
          const v = es[0].isIntersecting;
          if (v && !vis) { vis = true; requestAnimationFrame(drift); } else if (!v) vis = false;
        }).observe(confSection);
      }
    }
  }

  /* ---------------------------------------------------------
     12 · Menú móvil
     --------------------------------------------------------- */
  function initMenu() {
    const burger = $('#burger'), menu = $('#menu');
    if (!burger || !menu) return;
    const set = (open) => {
      root.classList.toggle('menu-open', open);
      burger.setAttribute('aria-expanded', String(open));
      burger.setAttribute('aria-label', open ? 'Cerrar menú' : 'Abrir menú');
      menu.setAttribute('aria-hidden', String(!open));
    };
    burger.addEventListener('click', () => set(!root.classList.contains('menu-open')));
    $$('a', menu).forEach((a) => a.addEventListener('click', () => set(false)));
    document.addEventListener('keydown', (e) => { if (e.key === 'Escape') set(false); });
    window.addEventListener('resize', () => { if (innerWidth >= 1024) set(false); });
  }

  /* ---------------------------------------------------------
     13 · Formulario → WhatsApp, y CTA que preseleccionan
     --------------------------------------------------------- */
  function initForm() {
    const form = $('#form');
    if (!form) return;
    const nombre = $('#f-nombre'), correo = $('#f-correo'), ciudad = $('#f-ciudad'), rol = $('#f-rol'), empresa = $('#f-empresa'), msg = $('#f-msg');
    const correoOk = (v) => /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(v.trim());
    const chips = $$('input[name="interes"]', form);
    const stamp = $('#stamp');
    let autoMsg = '';

    $$('[data-interes]').forEach((a) => {
      a.addEventListener('click', () => {
        const val = a.dataset.interes;
        chips.forEach((c) => { if (c.value === val) c.checked = true; });
        const curso = a.dataset.curso;
        if (curso && (!msg.value.trim() || msg.value === autoMsg)) {
          autoMsg = (curso.indexOf('la conferencia') === 0 ? 'Quiero información sobre ' : 'Quiero información del curso: ') + curso + '.';
          msg.value = autoMsg;
        }
      });
    });

    const setErr = (input, text) => {
      const f = input.closest('.field');
      f.classList.toggle('invalid', !!text);
      const e = $('.err', f);
      if (e) e.textContent = text || '';
      input.setAttribute('aria-invalid', text ? 'true' : 'false');
    };
    nombre.addEventListener('input', () => { if (nombre.value.trim()) setErr(nombre, ''); });
    correo.addEventListener('input', () => { if (correoOk(correo.value)) setErr(correo, ''); });
    ciudad.addEventListener('input', () => { if (ciudad.value.trim()) setErr(ciudad, ''); });
    rol.addEventListener('change', () => { if (rol.value) setErr(rol, ''); });

    form.addEventListener('submit', (e) => {
      e.preventDefault();
      let ok = true;
      if (!nombre.value.trim()) { setErr(nombre, 'Escribe tu nombre para saber con quién hablamos.'); ok = false; }
      if (!correo.value.trim()) { setErr(correo, 'Escribe tu correo electrónico para poder responderte.'); ok = false; }
      else if (!correoOk(correo.value)) { setErr(correo, 'Revisa tu correo: debe verse así, nombre@correo.com.'); ok = false; }
      if (!ciudad.value.trim()) { setErr(ciudad, 'Escribe la ciudad desde la que nos escribes.'); ok = false; }
      if (!rol.value) { setErr(rol, 'Elige el rol que mejor te describe.'); ok = false; }
      if (!ok) { const first = [nombre, correo, ciudad, rol].find((el) => el.closest('.field').classList.contains('invalid')); if (first) first.focus(); return; }
      if (!WHATSAPP_NUMBER) return;
      const intereses = chips.filter((c) => c.checked).map((c) => c.value);
      let t = 'Hola, soy ' + nombre.value.trim() + ' (' + rol.value + (empresa.value.trim() ? ', ' + empresa.value.trim() : '') + ').';
      t += ' Mi correo es ' + correo.value.trim() + ' y soy de ' + ciudad.value.trim() + '.';
      t += ' Me interesa: ' + (intereses.length ? intereses.join(', ') : 'conocer más de la comunidad') + '.';
      if (msg.value.trim()) t += ' ' + msg.value.trim();
      t += ' — Enviado desde la página de Comunidad Logística México.';
      if (stamp) stamp.classList.add('show');
      setTimeout(() => {
        const w = window.open(waUrl(t), '_blank');
        if (w) { try { w.opener = null; } catch (e) {} }
        else window.location.href = waUrl(t);
        if (stamp) setTimeout(() => stamp.classList.remove('show'), 1800);
      }, 700);
    });
  }

  /* ---------------------------------------------------------
     14 · Extras
     --------------------------------------------------------- */
  function initExtras() {
    const y = $('#year');
    if (y) y.textContent = String(new Date().getFullYear());
    const top = $('#totop');
    if (top) top.addEventListener('click', () => window.scrollTo({ top: 0, behavior: reduce ? 'auto' : 'smooth' }));
  }

  /* ---------------------------------------------------------
     Arranque
     --------------------------------------------------------- */
  safe(initLoader);
  safe(initWhatsApp);
  safe(initReveal);
  safe(initManifest);
  safe(initNetwork);
  safe(initRotator);
  safe(initPointerFx);
  safe(initCountdown);
  safe(initCube);
  safe(initSpot);
  safe(initMenu);
  safe(initForm);
  safe(initExtras);
  safe(setupHScroll);
  safe(update);

  window.addEventListener('scroll', onScroll, { passive: true });
  window.addEventListener('resize', () => { safe(setupHScroll); onScroll(); });
  window.addEventListener('load', () => { safe(setupHScroll); onScroll(); });
  setTimeout(() => { safe(setupHScroll); onScroll(); }, 1500);
})();
