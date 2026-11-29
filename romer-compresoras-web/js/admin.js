/* PANEL DE ADMINISTRACIÓN DE ROMER COMPRESORAS
   Solo funciona con el usuario creado en Supabase. */
const $ = s => document.querySelector(s);
const esc = s => String(s == null ? '' : s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const CATS = { pistones: 'Compresora de Pistón', tornillos: 'Compresora de Tornillo', secadores: 'Secadores de aire', cabezales: 'Cabezales', tanques: 'Tanques', empaquetaduras: 'Empaquetaduras', motores: 'Motores', aceites: 'Aceite', filtros: 'Filtros y separadores', otros: 'Repuestos de Compresoras' };
let sess = null, list = [], editing = null, imgs = [];

/* ----- sesión ----- */
function readSess() { try { sess = JSON.parse(localStorage.getItem('romer_sess')); } catch (e) { sess = null; } }
function putSess(x) { sess = x; try { x ? localStorage.setItem('romer_sess', JSON.stringify(x)) : localStorage.removeItem('romer_sess'); } catch (e) {} }
async function auth(type, body) {
  const r = await fetch(SB.url + '/auth/v1/token?grant_type=' + type, { method: 'POST', headers: { apikey: SB.key, 'Content-Type': 'application/json' }, body: JSON.stringify(body) });
  const j = await r.json();
  if (!r.ok) throw new Error(/invalid/i.test(j.msg || j.error_description || '') ? 'Correo o contraseña incorrectos.' : (j.error_description || j.msg || 'No se pudo ingresar.'));
  putSess({ access: j.access_token, refresh: j.refresh_token, exp: Date.now() + j.expires_in * 1000, email: j.user && j.user.email });
}
async function token() {
  if (!sess) throw new Error('Su sesión venció. Ingrese de nuevo.');
  if (Date.now() > sess.exp - 60000) { try { await auth('refresh_token', { refresh_token: sess.refresh }); } catch (e) { putSess(null); view(); throw new Error('Su sesión venció. Ingrese de nuevo.'); } }
  return sess.access;
}
async function api(path, opt = {}) {
  const t = await token();
  const r = await fetch(SB.url + path, { ...opt, headers: { apikey: SB.key, Authorization: 'Bearer ' + t, ...(opt.headers || {}) } });
  const txt = await r.text();
  if (!r.ok) { let m = ''; try { m = JSON.parse(txt).message; } catch (e) {} throw new Error(m || 'Error ' + r.status); }
  try { return txt ? JSON.parse(txt) : null; } catch (e) { return null; }
}

/* ----- mensajes y vistas ----- */
function toast(t, bad) { const el = $('#toast'); el.textContent = t; el.className = 'toast on' + (bad ? ' bad' : ''); clearTimeout(toast.t); toast.t = setTimeout(() => el.className = 'toast', 3500); }
function view() {
  const ok = !!sess;
  $('#login').hidden = ok; $('#panel').hidden = !ok; $('#out').hidden = !ok; $('#who').textContent = ok ? (sess.email || '') : '';
  if (ok) refresh();
}
async function refresh() {
  try { list = (await api('/rest/v1/products?select=*&order=created_at.desc')).map(rowToProduct); draw(); }
  catch (e) { toast(e.message, true); }
}
function draw() {
  $('#count').textContent = list.length + ' producto' + (list.length === 1 ? '' : 's');
  $('#rows').innerHTML = list.length ? list.map(p => '<div class="item"><div class="th">' + (p.imgs[0] ? '<img src="' + esc(p.imgs[0]) + '" alt="">' : 'Sin foto') + '</div><div class="nm"><b>' + esc(p.name) + '</b><small>' + esc(CATS[p.cat] || p.cat) + ' | ' + (p.price ? 'S/ ' + p.price.toLocaleString('es-PE', { minimumFractionDigits: 2 }) : 'Consultar precio') + (p.featured ? ' | Destacado' : '') + '</small></div><button class="b2" data-edit="' + p.id + '">Editar</button><button class="b2 red" data-del="' + p.id + '">Eliminar</button></div>').join('') : '<p class="empty">Todavía no hay productos. Pulse «Agregar producto».</p>';
}

/* ----- formulario ----- */
function drawImgs() {
  $('#thumbs').innerHTML = imgs.map((it, i) => '<div class="' + (i === 0 ? 'main' : '') + '"><img src="' + esc(it.url || it.preview) + '" alt="">' + (i === 0 ? '<small>Principal</small>' : '<button type="button" data-main="' + i + '">Hacer principal</button>') + '<button type="button" data-rm="' + i + '">Quitar</button></div>').join('');
}
function openForm(p) {
  editing = p || null;
  const f = $('#pf');
  $('#mt').textContent = p ? 'Editar producto' : 'Agregar producto';
  ['name', 'cat', 'brand', 'code', 'price', 'oldPrice', 'hp', 'tank', 'psi', 'volt', 'flow'].forEach(k => f.elements[k].value = p ? (p[k] == null ? '' : p[k]) : (k === 'brand' ? 'Romer' : (k === 'cat' ? 'pistones' : '')));
  f.elements.descr.value = p ? p.desc : ''; f.elements.featured.checked = !!(p && p.featured);
  imgs = p ? p.imgs.map(url => ({ url })) : []; drawImgs();
  $('#msg').textContent = ''; $('#msg').className = 'msg'; $('#save').disabled = false;
  $('#modal').hidden = false;
}
const closeForm = () => { $('#modal').hidden = true; };

async function shrink(file) {
  const b = await createImageBitmap(file), s = Math.min(1, 1200 / Math.max(b.width, b.height));
  const c = document.createElement('canvas'); c.width = Math.round(b.width * s); c.height = Math.round(b.height * s);
  const x = c.getContext('2d'); x.fillStyle = '#fff'; x.fillRect(0, 0, c.width, c.height); x.drawImage(b, 0, 0, c.width, c.height);
  return new Promise(r => c.toBlob(r, 'image/webp', 0.85));
}
async function upload(file) {
  const blob = await shrink(file), path = Date.now() + '-' + Math.random().toString(36).slice(2, 8) + '.webp';
  await api('/storage/v1/object/products/' + path, { method: 'POST', headers: { 'Content-Type': 'image/webp' }, body: blob });
  return SB.url + '/storage/v1/object/public/products/' + path;
}
const num = v => v === '' ? null : Number(v);

async function save(e) {
  e.preventDefault();
  const f = e.target, msg = $('#msg');
  $('#save').disabled = true; msg.className = 'msg'; msg.textContent = 'Guardando, un momento...';
  try {
    const urls = [];
    for (const it of imgs) urls.push(it.url ? it.url : await upload(it.file));
    const row = { cat: f.elements.cat.value, name: f.elements.name.value.trim(), brand: f.elements.brand.value.trim(), code: f.elements.code.value.trim(), price: num(f.elements.price.value), old_price: num(f.elements.oldPrice.value), featured: f.elements.featured.checked, hp: f.elements.hp.value.trim(), tank: f.elements.tank.value.trim(), psi: f.elements.psi.value.trim(), volt: f.elements.volt.value.trim(), flow: f.elements.flow.value.trim(), descr: f.elements.descr.value.trim(), imgs: urls };
    const h = { 'Content-Type': 'application/json', Prefer: 'return=minimal' };
    if (editing) await api('/rest/v1/products?id=eq.' + editing.id, { method: 'PATCH', headers: h, body: JSON.stringify(row) });
    else await api('/rest/v1/products', { method: 'POST', headers: h, body: JSON.stringify(row) });
    closeForm(); toast('Producto guardado. Ya está en su catálogo.'); await refresh();
  } catch (x) { msg.className = 'msg bad'; msg.textContent = 'No se pudo guardar: ' + x.message; $('#save').disabled = false; }
}

/* ----- eventos ----- */
$('#lf').addEventListener('submit', async e => {
  e.preventDefault(); const d = new FormData(e.target), b = e.target.querySelector('button'); b.disabled = true;
  try { await auth('password', { email: d.get('e'), password: d.get('p') }); view(); } catch (x) { toast(x.message, true); }
  b.disabled = false;
});
$('#out').onclick = () => { putSess(null); view(); };
$('#new').onclick = () => openForm(null);
$('#close').onclick = closeForm;
$('#pf').addEventListener('submit', save);
$('#files').addEventListener('change', e => { [...e.target.files].forEach(file => imgs.push({ file, preview: URL.createObjectURL(file) })); e.target.value = ''; drawImgs(); });
$('#thumbs').addEventListener('click', e => {
  const m = e.target.closest('[data-main]'), r = e.target.closest('[data-rm]');
  if (m) { const i = +m.dataset.main; imgs.unshift(imgs.splice(i, 1)[0]); drawImgs(); }
  if (r) { imgs.splice(+r.dataset.rm, 1); drawImgs(); }
});
$('#rows').addEventListener('click', async e => {
  const ed = e.target.closest('[data-edit]'), dl = e.target.closest('[data-del]');
  if (ed) openForm(list.find(p => p.id === ed.dataset.edit));
  if (dl) {
    const p = list.find(x => x.id === dl.dataset.del);
    if (!confirm('¿Eliminar «' + p.name + '»? Esta acción no se puede deshacer.')) return;
    try { await api('/rest/v1/products?id=eq.' + p.id, { method: 'DELETE' }); toast('Producto eliminado.'); await refresh(); } catch (x) { toast(x.message, true); }
  }
});
Object.keys(CATS).forEach(k => $('#pf').elements.cat.add(new Option(CATS[k], k)));

/* ----- inicio ----- */
if (!sbOn()) { $('#nocfg').hidden = false; } else { readSess(); view(); }
