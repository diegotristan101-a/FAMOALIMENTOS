/* Aviso de lanzamientos y tema de temporada.
   Para anunciar otro producto: agrega su SKU al inicio de NUEVOS (ya debe existir en el catálogo). */
(function(){
  const NUEVOS = ['240'];
  const TEXTO = {'240': {titulo: 'Queso Crema Sn Roque', frase: 'Para untar en pan. Viene en caja de 190 g y ya lo puedes añadir a tu pedido.', ar: 1.6, oy: '92%'}};
  const FIESTAS = ['000', '018', '202', '251'];      // productos de la sección navideña
  const FIN_NAVIDAD = new Date(2027, 0, 7);          // el tema se quita solo ese día
  const RAIZ = document.documentElement, QUIETO = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const h1 = document.querySelector('.lhero h1'), h1Normal = h1.innerHTML;
  const principal = byCode[NUEVOS[0]], t = TEXTO[NUEVOS[0]];
  if (!principal) return;

  const barra = document.createElement('a');
  barra.className = 'nv-bar';
  document.getElementById('nav').before(barra);
  barra.addEventListener('click', e => { e.preventDefault(); openP(principal[0]); });
  barra.href = '#p-' + principal[0];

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
  function nieve(){
    const lh = document.querySelector('.lhero'), c = document.createElement('canvas');
    c.className = 'xm-nieve xm-solo'; c.setAttribute('aria-hidden', 'true'); lh.append(c);
    const g = c.getContext('2d'); let W, H, copos, id = 0, visible = true;
    const medir = () => { W = c.width = lh.clientWidth; H = c.height = lh.clientHeight; copos = Array.from({length: Math.min(110, Math.round(W / 9) + 25)}, () => ({x: Math.random() * W, y: Math.random() * H, r: .8 + Math.random() * 2.6, v: 14 + Math.random() * 26, f: Math.random() * 6})); pinta(0); };
    let antes = 0;
    function pinta(ms){
      const dt = Math.min(.05, (ms - antes) / 1000) || 0; antes = ms;
      g.clearRect(0, 0, W, H); g.fillStyle = '#fff';
      for (const p of copos) { p.y += p.v * dt; p.x += Math.sin(ms / 1400 + p.f) * 9 * dt; if (p.y > H + 4) { p.y = -4; p.x = Math.random() * W; } g.globalAlpha = .35 + p.r / 6; g.beginPath(); g.arc(p.x, p.y, p.r, 0, 7); g.fill(); }
    }
    const ciclo = ms => { pinta(ms); id = visible && !QUIETO ? requestAnimationFrame(ciclo) : 0; };
    const ro = new ResizeObserver(medir), io2 = new IntersectionObserver(e => { visible = e[0].isIntersecting; if (visible && !id && !QUIETO) id = requestAnimationFrame(ciclo); });
    medir(); ro.observe(lh); io2.observe(lh);
    parar = () => { cancelAnimationFrame(id); visible = false; ro.disconnect(); io2.disconnect(); parar = null; };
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
    barra.innerHTML = navidad ? `<b>Felices fiestas</b><span><em>Llegó el </em>${t.titulo} <u>Conócelo</u></span>` : `<b>Nuevo</b><span>${t.titulo} <u>Conócelo</u></span>`;
    h1.innerHTML = navidad ? palabras('El queso de tus fiestas está aquí') : h1Normal;
    sec.innerHTML = (navidad ? rama('l') + rama('r') : '') + `<div class="nv-in">
      <button class="nv-pic" type="button" data-open="${principal[0]}" aria-label="Ver ${t.titulo}"><img src="${IMG[principal[0]]}" alt="${t.titulo}, ${principal[5]}" width="820" height="820" loading="lazy" style="--ar:${t.ar};--oy:${t.oy}"></button>
      <div class="nv-txt"><span class="nv-tag">${navidad ? 'Nuevo para estas fiestas' : 'Nuevo producto'}</span><h2 id="nv-t">${t.titulo}</h2><p>${t.frase}</p>
      ${PRECIO[principal[0]] != null ? `<p class="nv-pz"><b>${money(PRECIO[principal[0]])}</b> por pieza</p>` : ''}
      <div class="nv-act"><button type="button" data-add="${principal[0]}">Añadir al pedido</button><button type="button" data-open="${principal[0]}">Ver detalles</button></div></div></div>`
      + (NUEVOS.length > 1 ? `<div class="nv-mas">${tarjetas(NUEVOS.slice(1))}</div>` : '');
    if (navidad) {
      sec.insertAdjacentHTML('afterend', `<section class="xm-mesa xm-solo gutter" aria-labelledby="xm-t"><div class="in"><h2 id="xm-t">Para la mesa de las fiestas</h2><p class="t">Haz tu pedido con tiempo: la entrega tarda aproximadamente una semana (unos 6 días).</p>${tarjetas(FIESTAS)}</div></section>`);
      document.querySelector('.lhero').insertAdjacentHTML('beforeend', luces());
      nieve();
    }
    document.querySelectorAll('#lo-nuevo .rv,.xm-mesa .rv').forEach(e => e.classList.add('in'));
    syncCards(); marcar();
  }
  const mo = new MutationObserver(marcar);
  mo.observe(document.getElementById('subrow'), {childList: true});
  mo.observe(document.getElementById('q-grid'), {childList: true});
  window.FAMO_TEMA = tema;
  tema(RAIZ.dataset.temporada === 'navidad' && new Date() < FIN_NAVIDAD);
})();
