import { FLOR, PETALOS } from './geo.js';
import { LOGO_IN } from './logo.js';

const $ = (s, r = document) => r.querySelector(s);
const NS = 'http://www.w3.org/2000/svg';
const H = document.documentElement;
H.classList.add('js');
const WA = 'https://wa.me/5491172362563?text=';
const reducido = matchMedia('(prefers-reduced-motion: reduce)').matches;

/* ---------- el logo (medallón rosa con dorado) ---------- */
// la flor en coordenadas 0..1 → escalada a un tamaño s y centrada en (x, y)
const florEn = (x, y, s) => `<path d="${FLOR}" transform="translate(${x - s / 2} ${y - s / 2}) scale(${s})"/>`;
function logoSVG() {
  return `<svg viewBox="0 0 200 200" role="img" aria-label="Logo de Tentate Más">${LOGO_IN}</svg>`;
}
document.querySelectorAll('[data-logo]').forEach(el => { el.innerHTML = logoSVG(); });

/* ---------- pétalos que caen ---------- */
document.querySelectorAll('.petalos-caen').forEach(c => {
  const cols = ['#EBA3B8', '#F4C3D0', '#D9739A', '#F7D6DE'];
  const n = innerWidth < 700 ? 7 : 12;
  for (let i = 0; i < n; i++) {
    const p = document.createElement('i');
    p.style.cssText = `left:${(i / n) * 100 + Math.random() * 6}%;--s:${9 + Math.random() * 9}px;--c:${cols[i % 4]};--t:${10 + Math.random() * 8}s;--dl:${-Math.random() * 14}s;--dx:${(Math.random() * 90 - 45).toFixed(0)}px`;
    c.appendChild(p);
  }
});

/* ---------- HERO A: la flor-ventana ---------- */
const PARES = [
  [['maceta', 'Torta maceta'], ['primavera', 'Torta primavera']],
  [['marquise', 'Marquise de frutos rojos'], ['cheesecake', 'Cheesecake de frutos rojos']],
  [['pintada', 'Torta de flores pintadas'], ['blanca', 'Torta de volados y flores']],
  [['box', 'Box de regalo'], ['cookies', 'Cookies estilo New York']],
  [['tiramisu', 'Tiramisú'], ['roll', 'Roll de canela']],
];
const flora = $('#flora');
if (flora) {
  const svg = $('.flora__svg', flora);
  let html = '<defs>';
  PETALOS.forEach(([d], k) => { html += `<clipPath id="pc${k}"><path d="${d}"/></clipPath>`; });
  html += '</defs>';
  PETALOS.forEach(([d, [x, y, w, h]], k) => {
    const s = Math.max(w, h) + 20, ix = x + w / 2 - s / 2, iy = y + h / 2 - s / 2;
    const [a, b] = PARES[k];
    html += `<g class="pf" data-k="${k}" style="--k:${k};--ox:500px;--oy:500px" tabindex="0" role="button" aria-label="${a[1]}">
      <g clip-path="url(#pc${k})"><rect x="${ix}" y="${iy}" width="${s}" height="${s}" fill="#F3CDD3"/>
        <image href="img/${a[0]}.webp" x="${ix}" y="${iy}" width="${s}" height="${s}" preserveAspectRatio="xMidYMid slice" data-n="${a[1]}"/>
        <image data-href="img/${b[0]}.webp" x="${ix}" y="${iy}" width="${s}" height="${s}" preserveAspectRatio="xMidYMid slice" data-n="${b[1]}" opacity="0"/></g>
      <path class="borde" d="${d}"/></g>`;
  });
  html += `<circle cx="500" cy="500" r="128" fill="#fff"/><svg x="378" y="378" width="244" height="244" viewBox="0 0 200 200">${LOGO_IN}</svg>`;
  svg.innerHTML = html;
  addEventListener('load', () => setTimeout(() => svg.querySelectorAll('image[data-href]').forEach(i => i.setAttribute('href', i.dataset.href)), 1200));
  const tag = $('#floraTag');
  const nombre = g => [...g.querySelectorAll('image')].find(i => i.getAttribute('opacity') !== '0').dataset.n;
  let activo = null, pausa = false;
  const marcar = g => {
    svg.querySelectorAll('.pf').forEach(p => p.classList.toggle('activo', p === g));
    activo = g; tag.textContent = g ? nombre(g) : '';
  };
  svg.querySelectorAll('.pf').forEach(g => {
    g.addEventListener('pointerenter', e => { if (e.pointerType === 'mouse') { pausa = true; marcar(g); } });
    g.addEventListener('pointerleave', e => { if (e.pointerType === 'mouse') { pausa = false; marcar(null); } });
    g.addEventListener('click', () => {
      if (activo === g) {
        const id = [...g.querySelectorAll('image')].find(i => i.getAttribute('opacity') !== '0')?.getAttribute('href')?.match(/img\/([\w-]+)\.webp/)?.[1];
        if (id && DATA.tortas.some(t => t.id === id)) { encargar(id); return; }
        if (id === 'box') { $('#box').scrollIntoView({ behavior: reducido ? 'auto' : 'smooth' }); return; }
        if (id === 'cookies' || id === 'roll') { $('#mostrador').scrollIntoView({ behavior: reducido ? 'auto' : 'smooth' }); return; }
      }
      marcar(g);
    });
    g.addEventListener('keydown', e => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); marcar(activo === g ? null : g); } });
  });
  // cada 3 s un pétalo cambia de torta (de a uno, en ronda)
  let turno = 0;
  if (!reducido) setInterval(() => {
    if (pausa || document.hidden) return;
    const g = svg.querySelectorAll('.pf')[turno % 5];
    const [i1, i2] = g.querySelectorAll('image');
    const ver2 = i2.getAttribute('opacity') === '0';
    i2.setAttribute('opacity', ver2 ? '1' : '0'); i1.setAttribute('opacity', ver2 ? '0' : '1');
    if (activo === g) setTimeout(() => { tag.textContent = nombre(g); }, 50);
    turno++;
  }, 3000);
}

/* ---------- datos: cliente.json primero, después lo que edite el dueño en /admin ---------- */
const DATA = { tortas: [], box: [], vitrina: [] };
const firma = a => JSON.stringify(a.map(p => [p.id, p.nombre, p.descripcion, p.foto, p.disponible]));
const vale = p => p && p.disponible !== false;
function ponerDatos(prods) {
  const nuevos = {
    tortas: prods.filter(p => p.categoria === 'tortas' && vale(p)),
    box: prods.filter(p => p.categoria === 'box' && vale(p)),
    vitrina: prods.filter(p => p.categoria === 'vitrina' && vale(p)),
  };
  Object.keys(nuevos).forEach(k => {
    if (!nuevos[k].length && !prods.some(p => p.categoria === k)) return;   // ese bloque de datos no vino en este evento
    if (firma(nuevos[k]) === firma(DATA[k])) return;
    DATA[k] = nuevos[k];
    PINTAR[k]?.();
  });
}
const foto = p => p?.foto || 'img/maceta.webp';
const esc = t => String(t ?? '').replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));

/* ---------- WOW: el cerezo de las tortas ---------- */
const LAY = {
  celu: { vb: [400, 700], w: '28%',
    main: 'M-20 690 C 80 640, 140 560, 170 470 S 230 300, 260 200 S 330 60, 420 10',
    n: [[78, 590, 'M72 662 Q 66 630 78 590'], [290, 590, 'M140 560 Q 236 556 290 590'], [92, 455, 'M170 482 Q 112 482 92 455'], [300, 405, 'M196 390 Q 262 384 300 405'],
        [96, 300, 'M222 302 Q 150 302 96 300'], [305, 250, 'M246 242 Q 290 240 305 250'], [180, 150, 'M276 166 Q 220 150 180 150'], [322, 92, 'M306 100 Q 314 96 322 92']],
    deco: [[30, 676, 18], [120, 610, 14], [205, 520, 16], [150, 405, 14], [250, 340, 18], [240, 120, 14], [380, 40, 18], [60, 380, 12], [360, 330, 12], [130, 210, 12]] },
  desk: { vb: [1200, 680], w: '12.5%',
    main: 'M-30 560 C 160 520, 300 470, 470 400 S 760 280, 900 250 S 1120 180, 1240 120',
    n: [[150, 495, 'M150 528 Q 140 512 150 495'], [330, 596, 'M300 472 Q 300 560 330 596'], [505, 255, 'M470 396 Q 470 320 505 255'], [600, 470, 'M590 352 Q 612 420 600 470'],
        [720, 150, 'M700 306 Q 690 220 720 150'], [842, 384, 'M800 278 Q 832 330 842 384'], [990, 432, 'M950 238 Q 1002 330 990 432'], [1080, 172, 'M1060 186 Q 1072 178 1080 172']],
    deco: [[40, 548, 22], [230, 506, 18], [520, 380, 20], [640, 300, 16], [880, 252, 22], [1150, 150, 22], [370, 330, 14], [1010, 300, 16], [760, 240, 14], [260, 440, 14], [1170, 300, 14], [560, 210, 14]] },
};
const arbol = $('#arbol');
const ficha = $('#ficha');
let lay = null, abierta = null;
const tortasCerezo = () => DATA.tortas.filter(p => p.foto).slice(0, 8);
function armarArbol(forzar) {
  const L = matchMedia('(min-width: 900px)').matches ? LAY.desk : LAY.celu;
  if (L === lay && !forzar) return; lay = L;
  const T = tortasCerezo();
  const [W, Hh] = L.vb;
  const svg = $('#arbolRama');
  svg.setAttribute('viewBox', `0 0 ${W} ${Hh}`);
  let s = `<path class="r" d="${L.main}" stroke-width="${W > 600 ? 22 : 14}"/><path class="r r2" d="${L.main}" stroke-width="${W > 600 ? 7 : 4}" transform="translate(0 -${W > 600 ? 5 : 3})"/>`;
  L.n.forEach(([, , d], k) => { if (T[k]) s += `<path class="r" d="${d}" stroke-width="${W > 600 ? 10 : 7}"/>`; });
  L.deco.forEach(([x, y, z], k) => {
    s += `<g transform="translate(${x} ${y}) rotate(${(k * 29) % 72})"><g class="deco" style="--k:${k}"><g fill="${k % 2 ? '#F7D6DE' : '#EBA3B8'}">${florEn(0, 0, z)}</g><circle r="${(z * .13).toFixed(1)}" fill="#9E2453"/></g></g>`;
  });
  svg.innerHTML = s;
  svg.querySelectorAll('.r').forEach(p => p.style.setProperty('--l', Math.ceil(p.getTotalLength() + 2)));
  const cont = $('#arbolFlores');
  cont.innerHTML = '';
  L.n.forEach(([x, y], k) => {
    const t = T[k]; if (!t) return;
    const b = document.createElement('button');
    b.type = 'button';
    b.className = 'fl' + (k === 0 ? ' late' : '');
    b.style.cssText = `--x:${(x / W * 100).toFixed(2)};--y:${(y / Hh * 100).toFixed(2)};--w:${L.w};--k:${k}`;
    b.setAttribute('aria-label', `${t.nombre}: ver la torta`);
    b.dataset.k = k;
    b.innerHTML = `<span class="fl__in"><span class="fl__fondo"></span><img src="${esc(foto(t))}" alt="" width="400" height="400" loading="lazy" decoding="async"></span><span class="fl__nom">${esc(t.nombre)}</span>`;
    b.addEventListener('click', e => { e.stopPropagation(); abrir(k, b); });
    cont.appendChild(b);
  });
  if (abierta !== null) cerrar();
}
function soltar(b) {
  if (reducido) return;
  const r = b.getBoundingClientRect(), a = arbol.getBoundingClientRect();
  for (let i = 0; i < 6; i++) {
    const p = document.createElement('i');
    p.className = 'suelta';
    p.style.cssText = `left:${r.left - a.left + r.width / 2}px;top:${r.top - a.top + r.height / 2}px;--dx:${(Math.random() * 120 - 60).toFixed(0)}px;--dy:${(40 + Math.random() * 90).toFixed(0)}px;background:${i % 2 ? '#EBA3B8' : '#F7D6DE'}`;
    arbol.appendChild(p);
    setTimeout(() => p.remove(), 1200);
  }
}
function abrir(k, b) {
  const t = tortasCerezo()[k]; if (!t) return;
  if (abierta === k) { cerrar(); return; }
  arbol.querySelectorAll('.fl').forEach(f => f.classList.toggle('on', f === b));
  arbol.querySelectorAll('.fl.late').forEach(f => f.classList.remove('late'));
  $('#arbolInvita').classList.add('fuera');
  $('#fichaImg').src = foto(t); $('#fichaImg').alt = t.nombre;
  $('#fichaN').textContent = t.nombre; $('#fichaD').textContent = t.descripcion || '';
  $('#fichaP').textContent = precioTxt(t);
  $('#fichaCta').dataset.id = t.id;
  ficha.hidden = false;
  ficha.style.animation = 'none'; void ficha.offsetWidth; ficha.style.animation = '';
  abierta = k; soltar(b); $('#semana').classList.add('abierta');
  requestAnimationFrame(() => {
    // que la ficha quede entera entre la barra de arriba y los botones flotantes de abajo (sin contar su animación de entrada)
    const top = arbol.getBoundingClientRect().top + ficha.offsetTop, alto = ficha.offsetHeight;
    const arriba = $('#barra').offsetHeight + 14, abajo = innerHeight - (innerWidth < 900 ? 24 : 20);
    let dy = 0;
    if (top < arriba) dy = top - arriba; else if (top + alto > abajo) dy = Math.min(top + alto - abajo, top - arriba);
    if (Math.abs(dy) > 2) scrollBy({ top: dy, behavior: reducido ? 'auto' : 'smooth' });
  });
  pill();
}
function cerrar() {
  ficha.hidden = true; abierta = null; $('#semana').classList.remove('abierta'); pill();
  arbol.querySelectorAll('.fl.on').forEach(f => f.classList.remove('on'));
}
const precioTxt = p => (p?.precio != null && window.KIT ? `${window.KIT.money(p.precio)}` : 'Precio: a confirmar');
if (arbol) {
  addEventListener('resize', () => { clearTimeout(armarArbol.t); armarArbol.t = setTimeout(() => armarArbol(), 150); });
  $('#fichaX').addEventListener('click', e => { e.stopPropagation(); cerrar(); });
  $('#fichaCta').addEventListener('click', e => { e.stopPropagation(); const id = e.currentTarget.dataset.id; cerrar(); encargar(id); });
  ficha.addEventListener('click', e => e.stopPropagation());
  document.addEventListener('click', e => { if (abierta !== null && !e.target.closest('.pop')) cerrar(); });
  document.addEventListener('keydown', e => { if (e.key === 'Escape' && abierta !== null && $('#popEnc').hidden) cerrar(); });
}

/* ---------- menú ---------- */
const menu = $('#menu'), bMenu = $('#btnMenu');
let scrollY0 = 0;
function menuAbrir() {
  menu.hidden = false; bMenu.setAttribute('aria-expanded', 'true');
  scrollY0 = scrollY; document.body.style.cssText = `position:fixed;top:-${scrollY0}px;left:0;right:0`;
  $('#menuCerrar').focus();
}
function menuCerrar() {
  if (menu.hidden) return;
  menu.hidden = true; bMenu.setAttribute('aria-expanded', 'false');
  document.body.style.cssText = ''; scrollTo(0, scrollY0); bMenu.focus();
}
bMenu.addEventListener('click', () => (menu.hidden ? menuAbrir() : menuCerrar()));
$('#menuCerrar').addEventListener('click', menuCerrar);
menu.addEventListener('click', e => { if (e.target === menu || e.target.closest('a')) menuCerrar(); });
document.addEventListener('keydown', e => { if (e.key === 'Escape') menuCerrar(); });

/* ---------- entradas al hacer scroll ---------- */
const io = new IntersectionObserver(es => es.forEach(e => {
  if (e.isIntersecting) { e.target.classList.add('visto'); io.unobserve(e.target); }
}), { threshold: 0.18 });
document.querySelectorAll('.rv').forEach(el => io.observe(el));

/* ---------- intro: un pimpollo que florece y se vuelve el hero ---------- */
const intro = $('#intro');
function terminar() {
  H.classList.add('listo');
  H.classList.remove('con-intro');
  if (intro) intro.remove();
}
if (!H.classList.contains('con-intro') || !intro) {
  terminar();
} else {
  const f = $('#introFlor');
  let s = '<svg viewBox="0 0 1000 1000">';
  const tonos = ['#F4B9C9', '#EFA3BA', '#F4B9C9', '#EFA3BA', '#F7C9D5'];
  PETALOS.forEach(([d], k) => { s += `<path class="pi" style="--k:${k}" d="${d}" fill="${tonos[k]}" stroke="#fff" stroke-width="9" stroke-linejoin="round"/>`; });
  s += `<g class="tm"><circle cx="500" cy="500" r="128" fill="#fff"/><svg x="378" y="378" width="244" height="244" viewBox="0 0 200 200">${LOGO_IN}</svg></g></svg>`;
  f.innerHTML = s;
  const tope = new Promise(r => setTimeout(r, 1500));
  const fuentes = document.fonts ? document.fonts.ready : Promise.resolve();
  Promise.all([new Promise(r => setTimeout(r, 880)), Promise.race([fuentes, tope])]).then(() => {
    const desde = f.getBoundingClientRect();
    const destino = $('#flora').getBoundingClientRect();
    const dx = destino.left + destino.width / 2 - (desde.left + desde.width / 2);
    const dy = destino.top + destino.height / 2 - (desde.top + desde.height / 2);
    const sc = destino.width / desde.width;
    intro.classList.add('sale');
    const anim = f.animate([{ transform: 'none' }, { transform: `translate(${dx}px, ${dy}px) scale(${sc}) rotate(72deg)` }],
      { duration: 520, easing: 'cubic-bezier(.6,0,.25,1)', fill: 'forwards' });
    anim.onfinish = () => {
      H.classList.add('listo');
      intro.classList.add('fuera');
      setTimeout(terminar, 300);
    };
  });
}


/* ---------- bloqueo de scroll compartido (popups) ---------- */
let bloqueoY = 0;
function bloquear() { bloqueoY = scrollY; document.body.style.cssText = `position:fixed;top:-${bloqueoY}px;left:0;right:0`; }
function desbloquear() { document.body.style.cssText = ''; scrollTo({ top: bloqueoY, behavior: 'instant' }); }

/* ---------- arrastre con el mouse en filas deslizables ---------- */
function arrastrable(el) {
  if (!el) return;
  let x0 = 0, s0 = 0, activo = false, movio = false;
  el.addEventListener('pointerdown', e => {
    if (e.pointerType !== 'mouse' || el.scrollWidth <= el.clientWidth) return;
    activo = true; movio = false; x0 = e.clientX; s0 = el.scrollLeft;
  });
  addEventListener('pointermove', e => {
    if (!activo) return;
    const dx = e.clientX - x0;
    if (!movio && Math.abs(dx) > 5) { movio = true; el.classList.add('arrastra'); }
    if (movio) el.scrollLeft = s0 - dx;
  });
  addEventListener('pointerup', () => {
    if (!activo) return; activo = false;
    if (movio) {
      el.classList.remove('arrastra');
      // que el soltar no dispare un clic sobre lo que quedó abajo
      el.addEventListener('click', ev => { ev.stopPropagation(); ev.preventDefault(); }, { capture: true, once: true });
    }
  });
  el.addEventListener('dragstart', e => e.preventDefault());
}

/* ---------- aviso chico ---------- */
function aviso(txt) {
  document.querySelectorAll('.aviso').forEach(a => a.remove());
  const a = document.createElement('p'); a.className = 'aviso'; a.setAttribute('role', 'status'); a.textContent = txt;
  document.body.appendChild(a); setTimeout(() => a.remove(), 2600);
}
const kitListo = () => window.KIT?.carrito ? Promise.resolve(window.KIT) : new Promise(r => document.addEventListener('tm:kit', () => r(window.KIT), { once: true }));

/* ---------- Tu torta, a pedido: el ramo ---------- */
const RAMO = [['maceta', '0%', '16%', '66%'], ['pintada', '58%', '0%', '42%'], ['tematica', '54%', '52%', '46%']];
function pintarRamo() {
  const r = $('#ramo'); if (!r) return;
  r.innerHTML = RAMO.map(([id, x, y, sz], i) => {
    const p = DATA.tortas.find(t => t.id === id); if (!p) return '';
    return `<button type="button" class="ramo__f" data-encargar="${esc(id)}" style="--x:${x};--y:${y};--s:${sz}" aria-label="Encargar ${esc(p.nombre)}">
      <span class="ramo__in"><span class="ramo__marco"></span><img src="${esc(foto(p))}" alt="" width="400" height="400" loading="lazy" decoding="async"></span>
      <span class="ramo__n">${esc(p.nombre.replace(/^Torta (de )?/i, ''))}</span></button>`;
  }).join('');
}

/* ---------- popup: encargá tu torta ---------- */
const pop = $('#popEnc'), form = $('#encForm');
let elegida = null, volverA = null;
function pintarModelos() {
  const m = $('#encModelos');
  m.innerHTML = DATA.tortas.map(p => `<button type="button" class="mod" role="radio" aria-checked="${p.id === elegida}" data-id="${esc(p.id)}" aria-label="${esc(p.nombre)}"><span></span><img src="${esc(foto(p))}" alt="" width="160" height="160" loading="lazy" decoding="async"></button>`).join('');
  const p = DATA.tortas.find(t => t.id === elegida);
  $('#encElegida').textContent = p ? p.nombre : 'Elegí un modelo';
}
function encargar(id) {
  elegida = DATA.tortas.some(t => t.id === id) ? id : (DATA.tortas[0]?.id || null);
  pintarModelos();
  form.reset();
  volverA = document.activeElement;
  pop.hidden = false; bloquear();
  const sel = $('#encModelos [aria-checked="true"]');
  if (sel) sel.scrollIntoView({ block: 'nearest', inline: 'center', behavior: 'instant' });
  setTimeout(() => form.querySelector('input[name="dedicatoria"]').focus({ preventScroll: true }), 60);
}
function cerrarPop() {
  if (pop.hidden) return;
  pop.hidden = true; desbloquear();
  volverA?.focus?.({ preventScroll: true });
}
$('#encModelos').addEventListener('click', e => {
  const b = e.target.closest('.mod'); if (!b) return;
  elegida = b.dataset.id;
  $('#encModelos').querySelectorAll('.mod').forEach(x => x.setAttribute('aria-checked', String(x === b)));
  $('#encElegida').textContent = DATA.tortas.find(t => t.id === elegida)?.nombre || '';
});
arrastrable($('#encModelos'));
pop.addEventListener('click', e => { if (e.target.closest('[data-cerrar]')) cerrarPop(); });
document.addEventListener('keydown', e => { if (e.key === 'Escape') cerrarPop(); });
form.addEventListener('submit', async e => {
  e.preventDefault();
  const ded = form.dedicatoria.value.trim(), idea = form.idea.value.trim();
  const nota = [ded && `Dedicatoria: “${ded}”`, idea].filter(Boolean).join(' · ').slice(0, 140);
  const id = elegida; if (!id) return;
  cerrarPop();
  const kit = await kitListo();
  kit.carrito.agregar(id, 1, { nota });
  setTimeout(() => kit.carrito.abrir(), 250);
});
document.addEventListener('click', e => {
  const b = e.target.closest('[data-encargar]'); if (!b) return;
  e.preventDefault(); e.stopPropagation();
  encargar(b.dataset.encargar || null);
});

/* ---------- Box de regalo: la caja que se abre ---------- */
let boxSel = null, boxTimer = 0;
function itemsBox(p) {
  const txt = String(p.descripcion || '').replace(/\.?\s*Con flores\.?$/i, '').replace(/\.$/, '');
  let partes;
  if (txt.includes(';')) partes = txt.split(/;\s*/);
  else {
    partes = txt.split(/,\s*/);
    const ult = partes.pop() || '', i = ult.lastIndexOf(' y ');
    if (i > 0) partes.push(ult.slice(0, i), ult.slice(i + 3)); else partes.push(ult);
  }
  return partes.map(x => x.trim()).filter(Boolean).map(x => x.charAt(0).toUpperCase() + x.slice(1))
    .concat(/con flores/i.test(p.descripcion || '') ? ['Decoración con flores'] : []);
}
function pintarBox() {
  const et = $('#boxEtiquetas'); if (!et) return;
  if (!DATA.box.some(b => b.id === boxSel)) boxSel = DATA.box[0]?.id || null;
  et.innerHTML = DATA.box.map(b => `<button type="button" class="etq" role="tab" aria-selected="${b.id === boxSel}" data-box="${esc(b.id)}">${esc(b.nombre.replace(/^Box\s+/i, ''))}</button>`).join('');
  reservarTarjeta();
  ponerBox(boxSel, false);
}
function ponerBox(id, animar = true) {
  const p = DATA.box.find(b => b.id === id); if (!p) return;
  boxSel = id;
  $('#boxEtiquetas').querySelectorAll('.etq').forEach(x => x.setAttribute('aria-selected', String(x.dataset.box === id)));
  const caja = $('#caja'), img = $('#cajaImg');
  const llenar = () => {
    $('#tarjetaN').textContent = p.nombre;
    const ul = $('#tarjetaLista');
    ul.innerHTML = itemsBox(p).map((x, i) => `<li style="--i:${i}">${esc(x)}</li>`).join('');
    ul.classList.remove('cambia'); void ul.offsetWidth; if (animar) ul.classList.add('cambia');
    $('#tarjetaTe').checked = false;
    $('.tarjeta__p').textContent = precioTxt(p);
  };
  clearTimeout(boxTimer);
  if (!animar || reducido || !caja.classList.contains('abierta')) {
    img.src = foto(p); img.alt = `${p.nombre} abierto`; llenar();
    if (animar) requestAnimationFrame(() => caja.classList.add('abierta'));
    return;
  }
  caja.classList.add('cerrando'); caja.classList.remove('abierta');   // la tapa aparece apoyada (sin pasar por arriba de nada), cambia lo de adentro y se vuelve a abrir
  boxTimer = setTimeout(() => { img.src = foto(p); img.alt = `${p.nombre} abierto`; llenar(); caja.classList.remove('cerrando'); caja.classList.add('abierta'); }, 520);
}
function reservarTarjeta() {
  // la tarjeta mide siempre lo mismo: se reserva el alto del box con más cosas
  const t = $('#tarjeta'), ul = $('#tarjetaLista'); if (!t || !DATA.box.length) return;
  t.style.height = '';
  const prev = ul.innerHTML, prevN = $('#tarjetaN').textContent;
  let max = 0;
  DATA.box.forEach(p => { $('#tarjetaN').textContent = p.nombre; ul.innerHTML = itemsBox(p).map(x => `<li>${esc(x)}</li>`).join(''); max = Math.max(max, t.offsetHeight); });
  ul.innerHTML = prev; $('#tarjetaN').textContent = prevN;
  t.style.height = max + 'px';
}
addEventListener('resize', () => { clearTimeout(reservarTarjeta.t); reservarTarjeta.t = setTimeout(reservarTarjeta, 200); });
$('#boxEtiquetas')?.addEventListener('click', e => { const b = e.target.closest('.etq'); if (b && b.dataset.box !== boxSel) ponerBox(b.dataset.box); else if (b) $('#caja').classList.add('abierta'); });
$('#caja')?.addEventListener('click', () => $('#caja').classList.add('abierta'));
$('#tarjetaCta')?.addEventListener('click', async e => {
  const p = DATA.box.find(b => b.id === boxSel); if (!p) return;
  const kit = await kitListo();
  kit.carrito.agregar(p.id, 1, { nota: $('#tarjetaTe').checked ? 'Con taza y té en hebras' : '', origen: e.currentTarget });
  aviso(`${p.nombre}: sumado a tu pedido`);
});
const cajaIO = new IntersectionObserver(es => { if (es.some(x => x.isIntersecting)) { setTimeout(() => $('#caja').classList.add('abierta'), 700); cajaIO.disconnect(); } }, { threshold: .45 });
if ($('#caja')) cajaIO.observe($('#caja'));

/* ---------- En el mostrador ---------- */
function pintarVitrina() {
  const v = $('#vitrina'); if (!v) return;
  v.innerHTML = DATA.vitrina.slice(0, 8).map((p, i) => `<article class="vit" style="--i:${i}">
    <div class="vit__foto"><span></span><img src="${esc(foto(p))}" alt="${esc(p.nombre)}" width="320" height="320" loading="lazy" decoding="async"></div>
    <h3 class="vit__n">${esc(p.nombre)}</h3><p class="vit__d">${esc(p.descripcion || '')}</p></article>`).join('');
}

const PINTAR = {
  tortas: () => { armarArbol(true); pintarRamo(); if (!pop.hidden) pintarModelos(); },
  box: pintarBox,
  vitrina: pintarVitrina,
};

/* ---------- La esquina: fila deslizable en el celu ---------- */
arrastrable($('#galeria'));
arrastrable($('#vitrina'));

/* ---------- Cómo llegar: mapa con la flor ---------- */
const LUGAR = { lat: -34.6153142, lng: -58.5246835 };
let mapa = null;
function cargarMapa() {
  if (cargarMapa.ok) return; cargarMapa.ok = true;
  const css = document.createElement('link'); css.rel = 'stylesheet'; css.href = 'vendor/leaflet/leaflet.css'; document.head.appendChild(css);
  const sc = document.createElement('script'); sc.src = 'vendor/leaflet/leaflet.js'; sc.async = true;
  sc.onload = () => {
    const Lf = window.L;
    const tactil = matchMedia('(hover: none)').matches;
    mapa = Lf.map('mapa', { scrollWheelZoom: false, dragging: !tactil, tap: false, zoomControl: true, attributionControl: true });
    Lf.tileLayer('https://tile.openstreetmap.org/{z}/{x}/{y}.png', { maxZoom: 19, className: 'tiles-rosa', attribution: '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>' }).addTo(mapa);
    const icon = Lf.divIcon({ className: '', html: '<span class="pin"><span class="pin__flor"></span><img src="img/logo.svg" alt=""></span>', iconSize: [74, 74], iconAnchor: [37, 84] });
    Lf.marker([LUGAR.lat, LUGAR.lng], { icon, title: 'Tentate Más', keyboard: false }).addTo(mapa);
    centrarMapa();
    addEventListener('resize', () => { clearTimeout(centrarMapa.t); centrarMapa.t = setTimeout(centrarMapa, 200); });
  };
  document.head.appendChild(sc);
}
function centrarMapa() {
  if (!mapa) return;
  mapa.invalidateSize();
  mapa.setView([LUGAR.lat, LUGAR.lng], 16, { animate: false });
  // en desktop la tarjeta de horarios tapa la izquierda: el pin se corre a la derecha
  if (matchMedia('(min-width: 900px)').matches) {
    const card = $('.horas').getBoundingClientRect();
    mapa.panBy([-(card.right / 2) + 20, 0], { animate: false });
  }
}
const mapaIO = new IntersectionObserver(es => { if (es.some(x => x.isIntersecting)) { cargarMapa(); mapaIO.disconnect(); } }, { rootMargin: '600px' });
if ($('#mapa')) mapaIO.observe($('#mapa'));

/* ---------- abierto / cerrado (hora de Buenos Aires) ---------- */
const HORAS = { 0: ['16:00', '20:30'], 1: null, 2: ['09:00', '20:30'], 3: ['09:00', '20:30'], 4: ['09:00', '20:30'], 5: ['09:00', '20:30'], 6: ['10:00', '20:30'] };
const DIAS = ['domingo', 'lunes', 'martes', 'miércoles', 'jueves', 'viernes', 'sábado'];
function estado() {
  const f = new Intl.DateTimeFormat('en-US', { timeZone: 'America/Argentina/Buenos_Aires', weekday: 'short', hour: '2-digit', minute: '2-digit', hour12: false }).formatToParts(new Date());
  const dia = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'].indexOf(f.find(x => x.type === 'weekday').value);
  const hm = `${f.find(x => x.type === 'hour').value.replace('24', '00')}:${f.find(x => x.type === 'minute').value}`;
  const h = HORAS[dia], el = $('#estado'), tx = $('#estadoTxt');
  const sinCero = t => t.replace(/^0/, '');
  if (h && hm >= h[0] && hm < h[1]) { el.className = 'estado abierto'; tx.textContent = `Abierto ahora · hasta las ${h[1]} hs`; }
  else {
    let d = dia, prox = null, cuando = '';
    if (h && hm < h[0]) { prox = h; cuando = 'hoy'; }
    else for (let i = 1; i <= 7; i++) { d = (dia + i) % 7; if (HORAS[d]) { prox = HORAS[d]; cuando = i === 1 ? 'mañana' : `el ${DIAS[d]}`; break; } }
    el.className = 'estado cerrado'; tx.textContent = `Cerrado · abre ${cuando} a las ${sinCero(prox[0])} hs`;
  }
  const fila = [2, 3, 0, 0, 0, 0, 1][dia];
  $('#horasLista').querySelectorAll('li').forEach((li, i) => li.classList.toggle('hoy', i === fila));
}
if ($('#estado')) { estado(); setInterval(estado, 60000); }

/* ---------- datos ---------- */
fetch('cliente.json').then(r => r.json()).then(c => { if (!DATA.tortas.length) ponerDatos(c.carta?.productos || []); }).catch(() => {});
document.addEventListener('kit:carta', e => ponerDatos(e.detail?.productos || []));
const vitIO = new IntersectionObserver(es => { if (es.some(x => x.isIntersecting)) { $('#vitrina').classList.add('visto'); vitIO.disconnect(); } }, { threshold: .15 });
if ($('#vitrina')) vitIO.observe($('#vitrina'));

/* ---------- la píldora del panel no tapa el hero, el cerezo ni los popups ---------- */
const enPantalla = new Set();
function pill() {
  const tapa = !$('#popEnc').hidden || !$('#menu').hidden;
  H.classList.toggle('sin-pill', enPantalla.size > 0 || tapa);
  H.classList.toggle('sin-fab', tapa);
  // en el celu el carrito flotante no tapa el pie del hero ni la ficha del cerezo
  H.classList.toggle('sin-fab-celu', heroVisible || !$('#ficha').hidden);
}
let heroVisible = true;
new IntersectionObserver(es => { heroVisible = es[0].intersectionRatio > .35; pill(); H.classList.toggle('bajo', es[0].intersectionRatio < .35); }, { threshold: [0, .35, .6] }).observe($('#heroA'));
const pillIO = new IntersectionObserver(es => { es.forEach(x => x.isIntersecting ? enPantalla.add(x.target) : enPantalla.delete(x.target)); pill(); }, { threshold: .12 });
['#heroA', '#arbol', '.box__escena'].forEach(q => $(q) && pillIO.observe($(q)));
new MutationObserver(pill).observe($('#popEnc'), { attributes: true, attributeFilter: ['hidden'] });
new MutationObserver(pill).observe($('#menu'), { attributes: true, attributeFilter: ['hidden'] });

/* ---------- al sumar algo, el carrito florece ---------- */
document.addEventListener('kit:carrito', e => {
  if (reducido || !(e.detail?.delta > 0)) return;
  setTimeout(() => {
    const fab = document.querySelector('.kit-fab'); if (!fab || fab.hidden) return;
    const r = fab.getBoundingClientRect();
    for (let i = 0; i < 8; i++) {
      const p = document.createElement('i'); p.className = 'suelta suelta--fija';
      const a = (i / 8) * Math.PI * 2;
      p.style.cssText = `left:${r.left + 26}px;top:${r.top + r.height / 2}px;--dx:${Math.round(Math.cos(a) * 60)}px;--dy:${Math.round(Math.sin(a) * 60 - 20)}px;background:${i % 2 ? '#EBA3B8' : '#B92E63'}`;
      document.body.appendChild(p); setTimeout(() => p.remove(), 1200);
    }
  }, 600);
});
