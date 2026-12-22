/* Aviso de lanzamientos y tema de temporada.
   Para anunciar otro producto: agrega su SKU al inicio de NUEVOS (ya debe existir en el catálogo). */
(function(){
  const NUEVOS = ['240'];
  const TEXTO = {'240': {titulo: 'Queso Crema Sn Roque', frase: 'Para untar en pan. Viene en caja de 190 g y ya lo puedes añadir a tu pedido.', ar: 1.6, oy: '92%'}};
  const FIN_NAVIDAD = new Date(2027, 0, 7);          // el tema se quita solo ese día
  const RAIZ = document.documentElement, QUIETO = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const h1 = document.querySelector('.lhero h1'), h1Normal = h1.innerHTML;
  const principal = byCode[NUEVOS[0]], t = TEXTO[NUEVOS[0]];
  if (!principal) return;

  const sec = document.createElement('section');
  sec.className = 'nv gutter'; sec.id = 'lo-nuevo'; sec.setAttribute('aria-labelledby', 'nv-t');
  document.querySelector('.lhero').after(sec);

  const palabras = s => s.split(' ').map((w, i) => `<span class="w"><span style="--k:${i}">${w}</span></span>`).join(' ');
  const tarjetas = l => `<div class="grid">${l.filter(c => byCode[c]).map((c, i) => cardHTML(byCode[c], i, false)).join('')}</div>`;

  function luces(){
    const paso = 190, n = Math.ceil(Math.max(screen.width, innerWidth) / paso) + 1, col = ['#FFD24A', '#E8303C', '#23B35F', '#FFF3D0'];
    let hilo = 'M0 4', focos = '';
    for (let i = 0; i < n; i++) {
      hilo += `q${paso / 2} 52 ${paso} 0`;
      for (let j = 0; j < 4; j++) {
        const k = (j + .5) / 4, x = (i + k) * paso, y = 4 + 104 * k * (1 - k), c = col[(i * 4 + j) % 4];
        focos += `<g class="f"><circle cx="${x}" cy="${y + 13}" r="15" fill="${c}" opacity=".22"/><rect x="${x - 3}" y="${y - 1}" width="6" height="6" rx="1.5" fill="#B9C7BD"/><path d="M${x} ${y + 23}c-7-4-7-12-4-18h8c3 6 3 14-4 18z" fill="${c}"/></g>`;
      }
    }
    return `<div class="xm-luces xm-solo" aria-hidden="true"><svg width="${n * paso}" height="64" viewBox="0 0 ${n * paso} 64"><path d="${hilo}" fill="none" stroke="#B9C7BD" stroke-width="2"/>${focos}</svg></div>`;
  }
  function rama(lado){
    let s = '';
    const brazo = (x0, y0, x1, y1, largo) => {
      const n = Math.round(Math.hypot(x1 - x0, y1 - y0) / 4.5), a = Math.atan2(y1 - y0, x1 - x0);
      for (let i = 0; i <= n; i++) for (const d of [-1, 1]) {
        const k = i / n, x = x0 + (x1 - x0) * k, y = y0 + (y1 - y0) * k, L = largo * (1 - k * .55), b = a + d * (.72 - .1 * (i % 3));
        s += `<path d="M${x.toFixed(1)} ${y.toFixed(1)}l${(Math.cos(b) * L).toFixed(1)} ${(Math.sin(b) * L).toFixed(1)}" stroke="${['#0A5A2C', '#0F7F3D', '#2A9A57'][(i + (d > 0)) % 3]}"/>`;
      }
      s += `<path d="M${x0} ${y0}L${x1} ${y1}" stroke="#5B3A22" stroke-width="3"/>`;
    };
    brazo(0, 60, 120, 128, 34); brazo(0, 22, 270, 66, 40); brazo(70, 18, 190, 6, 28);
    const bola = (x, y, r, c) => `<path d="M${x} ${y - r - 14}V${y - r}" stroke="#F2D9A0" stroke-width="1.5"/><circle cx="${x}" cy="${y}" r="${r}" fill="${c}"/><circle cx="${x - r * .35}" cy="${y - r * .35}" r="${r * .22}" fill="#fff" opacity=".75"/>`;
    return `<svg class="xm-rama ${lado}" viewBox="0 0 310 170" fill="none" stroke-width="3" stroke-linecap="round" aria-hidden="true">${s}${bola(96, 142, 17, '#FFD24A')}${bola(186, 92, 14, '#fff')}</svg>`;
  }
  let parar = null;
  /* Nieve de la portada: cae, se junta sobre las tarjetas de marca y se pueden hacer bolitas.
     Mantener presionado = la bolita crece; al soltar se lanza hacia donde iba el dedo o el ratón. */
  function nieve(){
    const lh = document.querySelector('.lhero'), tarjetasMarca = [...lh.querySelectorAll('.bcard')];
    const lienzo = clase => { const c = document.createElement('canvas'); c.className = clase + ' xm-solo'; c.setAttribute('aria-hidden', 'true'); lh.append(c); return c; };
    const fondo = lienzo('xm-nieve'), frente = lienzo('xm-nieve xm-frente'), g = fondo.getContext('2d'), f = frente.getContext('2d');
    const COL = 4, TOPE = 16, G = 1100, RMAX = 34, corte = new AbortController(), oye = (el, ev, fn, o) => el.addEventListener(ev, fn, {signal: corte.signal, ...o});
    let W = 0, H = 0, copos = [], id = 0, visible = true, antes = 0, limpio = false, espera = 0, demo = 0;
    let mano = null, bolas = [], polvo = [], manchas = [];
    const azar = (a, b) => a + Math.random() * (b - a), tope = (v, m) => Math.max(-m, Math.min(m, v));
    const montones = tarjetasMarca.map(el => ({el, h: [], x: 0, y: 0, w: 0, a: 0, r: 0}));

    function medir(){
      if (lh.clientWidth === W && lh.clientHeight === H) return;
      W = lh.clientWidth; H = lh.clientHeight;
      const d = Math.min(2, devicePixelRatio || 1);
      for (const [c, k] of [[fondo, g], [frente, f]]) { c.width = W * d; c.height = H * d; k.setTransform(d, 0, 0, d, 0, 0); }
      copos = Array.from({length: Math.min(110, Math.round(W / 9) + 25)}, () => ({x: azar(0, W), y: azar(0, H), r: azar(.8, 3.4), v: azar(14, 40), f: azar(0, 6)}));
      montones.forEach(m => { m.r = parseFloat(getComputedStyle(m.el).borderTopLeftRadius) || 0; m.h = []; });
      pintaCopos(0, 0);
    }
    function ubicar(){
      const o = lh.getBoundingClientRect();
      for (const m of montones) { const b = m.el.getBoundingClientRect(); m.x = b.left - o.left; m.y = b.top - o.top; m.w = b.width; m.a = b.height; const n = Math.ceil(b.width / COL) + 1; if (m.h.length !== n) m.h = new Array(n).fill(0); }
    }
    const esquina = (m, x) => { const d = Math.min(x, m.w - x); return d >= m.r ? 0 : m.r - Math.sqrt(Math.max(0, m.r * m.r - (m.r - Math.max(0, d)) ** 2)); };
    function junta(m, x, ancho, alto){
      m.h.forEach((v, i) => { const d = (i * COL - x) / ancho, orilla = Math.min(1, Math.min(i * COL, m.w - i * COL) / 14); m.h[i] = Math.min(TOPE * orilla, v + alto * Math.exp(-d * d)); });
    }
    function pintaCopos(ms, dt){
      g.clearRect(0, 0, W, H); g.fillStyle = '#fff';
      for (const p of copos) {
        const y0 = p.y;
        p.y += p.v * dt; p.x += Math.sin(ms / 1400 + p.f) * 9 * dt;
        if (mano) { const dx = mano.x - p.x, dy = mano.y - p.y, d = Math.hypot(dx, dy); if (d < 130 && d > 1) { p.x += dx / d * 150 * dt; p.y += dy / d * 150 * dt; if (d < mano.r + 4) p.y = H + 9; } }
        const m = dt && montones.find(m => p.x > m.x && p.x < m.x + m.w && y0 <= m.y && p.y > m.y);
        if (m) junta(m, p.x - m.x, 9, p.r * .5);
        if (m || p.y > H + 4) { p.y = -4; p.x = azar(0, W); }
        g.globalAlpha = .35 + p.r / 6; g.beginPath(); g.arc(p.x, p.y, p.r, 0, 7); g.fill();
      }
      g.globalAlpha = 1;
    }
    function truena(b, m){
      const n = Math.round(10 + b.r * .8);
      for (let i = 0; i < n; i++) { const a = azar(-Math.PI, 0), v = azar(40, 90 + b.r * 7); polvo.push({x: b.x, y: b.y, vx: Math.cos(a) * v + b.vx * .15, vy: Math.sin(a) * v, r: azar(1, 1.5 + b.r * .13), t: azar(.5, 1)}); }
      if (!m) return;
      if (b.y <= m.y + 6) junta(m, b.x - m.x, b.r * 1.3, b.r * .45);
      else manchas.push({m, x: b.x - m.x, y: b.y - m.y, t: 2.6, g: Array.from({length: 9}, (_, i) => { const a = i * .7 + azar(0, .5), d = i ? b.r * azar(.6, 1.35) : 0; return [Math.cos(a) * d, Math.sin(a) * d, i ? b.r * azar(.15, .42) : b.r * .85]; })});
    }
    function bola(x, y, r){
      const s = f.createRadialGradient(x - r * .35, y - r * .4, r * .1, x, y, r);
      s.addColorStop(0, '#fff'); s.addColorStop(.6, '#F1F6FB'); s.addColorStop(1, '#BFD0E2');
      f.fillStyle = s; f.beginPath(); f.arc(x, y, r, 0, 7); f.fill();
    }
    function pintaFrente(dt){
      ubicar();
      const hayNieve = montones.some(m => m.h.some(v => v > .3));
      if (!mano && !bolas.length && !polvo.length && !manchas.length && !hayNieve) { if (!limpio) f.clearRect(0, 0, W, H); limpio = true; return; }
      limpio = false; f.clearRect(0, 0, W, H); f.fillStyle = '#fff';
      for (const m of montones) {
        m.h = m.h.map((v, i, h) => v + ((h[i - 1] ?? v) + (h[i + 1] ?? v) - 2 * v) * Math.min(.2, dt * 1.5));
        f.beginPath();
        m.h.forEach((v, i) => { const x = Math.min(m.w, i * COL); f[i ? 'lineTo' : 'moveTo'](m.x + x, m.y + esquina(m, x) - v); });
        for (let i = m.h.length - 1; i >= 0; i--) { const x = Math.min(m.w, i * COL); f.lineTo(m.x + x, m.y + esquina(m, x) + (m.h[i] > .2 ? 1.5 : 0)); }
        f.fill();
      }
      manchas = manchas.filter(s => (s.t -= dt) > 0);
      for (const s of manchas) { f.save(); f.beginPath(); f.roundRect(s.m.x, s.m.y, s.m.w, s.m.a, s.m.r); f.clip(); f.globalAlpha = Math.min(1, s.t); const baja = (2.6 - s.t) * 5; for (const [x, y, r] of s.g) { f.beginPath(); f.arc(s.m.x + s.x + x, s.m.y + s.y + y + baja, r, 0, 7); f.fill(); } f.restore(); }
      polvo = polvo.filter(p => (p.t -= dt) > 0);
      for (const p of polvo) { p.vy += G * .6 * dt; p.x += p.vx * dt; p.y += p.vy * dt; f.globalAlpha = Math.min(1, p.t * 2); f.beginPath(); f.arc(p.x, p.y, p.r, 0, 7); f.fill(); }
      f.globalAlpha = 1;
      bolas = bolas.filter(b => {
        b.vy += G * dt; b.x += b.vx * dt; b.y += b.vy * dt;
        const m = montones.find(m => b.x > m.x - b.r * .5 && b.x < m.x + m.w + b.r * .5 && b.y + b.r * .6 > m.y && b.y < m.y + m.a);
        if (m || b.y > H - b.r * .5) { truena(b, m); return false; }
        if (b.x < -60 || b.x > W + 60) return false;
        bola(b.x, b.y, b.r); return true;
      });
      if (mano) { mano.r = Math.min(RMAX, mano.r + 24 * dt); const k = Math.min(1, dt * 22); mano.x += (mano.tx - mano.x) * k; mano.y += (mano.ty - mano.y) * k; bola(mano.x, mano.y, mano.r); }
    }

    // --- dedo y ratón ---
    const punto = e => { const o = lh.getBoundingClientRect(); return [e.clientX - o.left, e.clientY - o.top]; };
    const libre = e => !e.target.closest('a,button,input');
    function toma(x, y){ mano = {x, y, tx: x, ty: y, r: 8, vx: 0, vy: 0, t: performance.now()}; }
    function mueve(x, y){
      const t = performance.now(), dt = Math.max(8, t - mano.t) / 1000;
      mano.vx = mano.vx * .5 + (x - mano.tx) / dt * .5; mano.vy = mano.vy * .5 + (y - mano.ty) / dt * .5;
      mano.tx = x; mano.ty = y; mano.t = t;
    }
    function suelta(){
      if (!mano) return;
      const quieta = performance.now() - mano.t > 90;
      if (bolas.length < 12) bolas.push({x: mano.x, y: mano.y, r: mano.r, vx: quieta ? 0 : tope(mano.vx, 1300), vy: quieta ? 0 : tope(mano.vy, 1300)});
      mano = null;
    }
    if (!QUIETO) {
      lh.classList.add('xm-juego');
      oye(lh, 'mousedown', e => { if (e.button || !libre(e)) return; e.preventDefault(); if (document.activeElement) document.activeElement.blur(); toma(...punto(e)); });
      oye(window, 'mousemove', e => { if (!mano) return; if (!e.buttons) return suelta(); mueve(...punto(e)); });
      oye(window, 'mouseup', suelta);
      oye(window, 'blur', suelta);
      // En celular se espera un momento: si el dedo se mueve antes, la página se desliza normal.
      let ini = null;
      const olvida = () => { clearTimeout(espera); ini = null; };
      oye(lh, 'touchstart', e => { olvida(); if (e.touches.length > 1 || !libre(e)) return suelta(); ini = punto(e.touches[0]); espera = setTimeout(() => { if (ini) toma(...ini); }, 170); }, {passive: true});
      oye(lh, 'touchmove', e => { const p = punto(e.touches[0]); if (mano) { if (e.cancelable) e.preventDefault(); mueve(...p); } else if (ini && Math.hypot(p[0] - ini[0], p[1] - ini[1]) > 9) olvida(); }, {passive: false});
      oye(lh, 'touchend', e => { if (mano) { if (e.cancelable) e.preventDefault(); suelta(); } else if (ini && bolas.length < 12) bolas.push({x: ini[0], y: ini[1], r: 10, vx: 0, vy: -260}); olvida(); }, {passive: false});
      oye(lh, 'touchcancel', () => { suelta(); olvida(); });
      oye(lh, 'contextmenu', e => { if (mano || ini) e.preventDefault(); });
      // Una bolita cae sola al entrar, para que se note que se puede jugar.
      demo = setTimeout(() => { ubicar(); const m = montones[1]; if (m && visible) bolas.push({x: m.x + m.w * .5 - 150, y: 40, r: 17, vx: 150 / Math.sqrt(2 * Math.max(1, m.y - 50) / G), vy: 0}); }, 2200);
    }

    const ciclo = ms => { const dt = Math.min(.04, (ms - antes) / 1000) || 0; antes = ms; pintaCopos(ms, dt); pintaFrente(dt); id = visible && !QUIETO ? requestAnimationFrame(ciclo) : 0; };
    const ro = new ResizeObserver(medir), io2 = new IntersectionObserver(e => { visible = e[0].isIntersecting; if (visible && !id && !QUIETO) id = requestAnimationFrame(ciclo); });
    medir(); ro.observe(lh); io2.observe(lh);
    parar = () => { cancelAnimationFrame(id); clearTimeout(demo); clearTimeout(espera); visible = false; ro.disconnect(); io2.disconnect(); corte.abort(); lh.classList.remove('xm-juego'); parar = null; };
  }

  function marcar(){
    document.querySelectorAll('.card[data-code]').forEach(c => { if (NUEVOS.includes(c.dataset.code)) c.classList.add('es-nuevo'); });
    document.querySelectorAll('#subrow a[data-f]').forEach(a => { if (NUEVOS.some(c => byCode[c] && byCode[c][1] === curView && byCode[c][2] === a.dataset.f)) a.classList.add('es-nuevo'); });
    if (RAIZ.classList.contains('xm')) document.querySelectorAll('.bhero').forEach(b => { if (!b.querySelector('.xm-luces')) b.insertAdjacentHTML('beforeend', luces()); });
  }

  function tema(navidad){
    if (parar) parar();
    document.querySelectorAll('.xm-solo').forEach(e => e.remove());
    RAIZ.classList.toggle('xm', navidad);
    h1.innerHTML = navidad ? palabras('El queso de tus fiestas está aquí') : h1Normal;
    sec.innerHTML = (navidad ? rama('l') + rama('r') : '') + `<div class="nv-in">
      <button class="nv-pic" type="button" data-open="${principal[0]}" aria-label="Ver ${t.titulo}"><img src="${IMG[principal[0]]}" alt="${t.titulo}, ${principal[5]}" width="820" height="820" loading="lazy" style="--ar:${t.ar};--oy:${t.oy}"></button>
      <div class="nv-txt"><span class="nv-tag">${navidad ? 'Nuevo para estas fiestas' : 'Nuevo producto'}</span><h2 id="nv-t">${t.titulo}</h2><p>${t.frase}</p>
      ${PRECIO[principal[0]] != null ? `<p class="nv-pz"><b>${money(PRECIO[principal[0]])}</b> por pieza</p>` : ''}
      <div class="nv-act"><button type="button" data-add="${principal[0]}">Añadir al pedido</button><button type="button" data-open="${principal[0]}">Ver detalles</button></div></div></div>`
      + (NUEVOS.length > 1 ? `<div class="nv-mas">${tarjetas(NUEVOS.slice(1))}</div>` : '');
    if (navidad) {
      document.querySelector('.lhero').insertAdjacentHTML('beforeend', luces());
      nieve();
    }
    document.querySelectorAll('#lo-nuevo .rv').forEach(e => e.classList.add('in'));
    syncCards(); marcar();
  }
  const mo = new MutationObserver(marcar);
  mo.observe(document.getElementById('subrow'), {childList: true});
  mo.observe(document.getElementById('q-grid'), {childList: true});
  window.FAMO_TEMA = tema;
  tema(RAIZ.dataset.temporada === 'navidad' && new Date() < FIN_NAVIDAD);
})();
