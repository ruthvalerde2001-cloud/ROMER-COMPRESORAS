/* PANEL DE ADMINISTRACIÓN DE ROMER COMPRESORAS
   Solo funciona con el usuario creado en Supabase. */
const $ = s => document.querySelector(s);
const esc = s => String(s == null ? '' : s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const CATS = { pistones: 'Compresora de Pistón', tornillos: 'Compresora de Tornillo', secadores: 'Secadores de aire', cabezales: 'Cabezales', motores: 'Motores', tanques: 'Tanques', aceites: 'Aceite', valvulas: 'Válvulas y llaves', conexiones: 'Conexiones', filtros: 'Filtros y separadores', empaquetaduras: 'Empaquetaduras', otros: 'Repuestos de Compresoras' };
const PREF = { pistones: 'CPI', tornillos: 'CTO', secadores: 'SEC', cabezales: 'CAB', motores: 'MOT', tanques: 'TAN', aceites: 'ACE' };
let vars = [], allv = [], hasVars = true;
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
  try {
    const products = (await api('/rest/v1/products?select=*&order=created_at.desc')).map(rowToProduct);
    try {
      allv = (await api('/rest/v1/variants?select=*&order=pos')).map(rowToVariant); hasVars = true;
    } catch (e) { if (!/variants|404/i.test(e.message)) throw e; allv = []; hasVars = false; }
    $('#nosql').hidden = hasVars; list = products; draw();
  } catch (e) { toast(e.message, true); }
}
function draw() {
  $('#count').textContent = list.length + ' producto' + (list.length === 1 ? '' : 's');
  $('#rows').innerHTML = list.length ? list.map(p => '<div class="item"><div class="th">' + (p.imgs[0] ? '<img src="' + esc(p.imgs[0]) + '" alt="">' : 'Sin foto') + '</div><div class="nm"><b>' + esc(p.name) + '</b><small>' + esc(CATS[p.cat] || p.cat) + ' | ' + (p.price ? 'S/ ' + p.price.toLocaleString('es-PE', { minimumFractionDigits: 2 }) : 'Consultar precio') + (p.featured ? ' | Destacado' : '') + '</small></div><button class="b2" data-edit="' + p.id + '">Editar</button><button class="b2 red" data-del="' + p.id + '">Eliminar</button></div>').join('') : '<p class="empty">Todavía no hay productos. Pulse «Agregar producto».</p>';
}

/* ----- variantes y códigos ----- */
const newVar = (measure = '', material = '') => ({ id: crypto.randomUUID(), measure, material, code: '', price: null, ref: null, isNew: true });
const plain = s => s.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toUpperCase();
function makeCode(v) {
  const f = $('#pf').elements, w = plain(f.name.value).split(/[^A-Z0-9]+/).filter(x => x && !['DE', 'DEL', 'LA', 'EL', 'PARA'].includes(x));
  const sig = !w.length ? 'PRO' : w.length === 1 ? w[0].slice(0, 3) : w[0][0] + w[1].slice(0, 2);
  const mats = { BRONCE: 'BR', FIERRO: 'FE', METAL: 'ME', PLASTICO: 'PL' }, m = plain(v.material).trim();
  const base = [PREF[f.cat.value] || 'REP', sig, m ? (mats[m] || m.slice(0, 2)) : '', plain(v.measure).replace(/[^A-Z0-9]/g, '')].filter(Boolean).join('-');
  const used = new Set([...allv.filter(x => x.active && !vars.some(y => y.id === x.id)), ...vars].map(x => x.code.toUpperCase()));
  let c = base, n = 2; while (used.has(c)) c = base + '-' + n++;
  return c;
}
function drawVars() {
  const inp = (i, k, label, val, extra = '') => '<label>' + label + '<input data-i="' + i + '" data-k="' + k + '" value="' + esc(val) + '" ' + extra + '></label>';
  const num0 = 'type="number" min="0" step="any"';
  $('#vars').innerHTML = vars.map((v, i) => '<div class="vr">' + inp(i, 'measure', 'Medida', v.measure) + inp(i, 'material', 'Material', v.material) + inp(i, 'code', 'Código', v.code) + inp(i, 'price', 'Precio S/', v.price, num0) +
    '<label>Foto<select data-i="' + i + '" data-k="ref"><option value="">Principal</option>' + imgs.map((m, n) => '<option value="' + n + '"' + (v.ref === m ? ' selected' : '') + '>Foto ' + (n + 1) + '</option>').join('') + '</select></label><button type="button" class="b2 red" data-vrm="' + i + '">Quitar opción</button></div>').join('');
}
async function saveVariants(pid, urls) {
  const removed = allv.filter(v => v.pid === pid && v.active && !vars.some(x => x.id === v.id));
  const row = (v, pos, active) => ({ id: v.id, product_id: pid, measure: v.measure.trim(), material: v.material.trim(), code: v.code.trim().toUpperCase(), price: num(String(v.price ?? '')), img: v.ref && imgs.includes(v.ref) ? urls[imgs.indexOf(v.ref)] : '', pos, active });
  const rows = [...removed.map(v => row(v, v.pos, false)), ...vars.map((v, i) => row(v, i, true))];
  if (!rows.length) return;
  const up = (table, key, body) => api('/rest/v1/' + table + '?on_conflict=' + key, { method: 'POST', headers: { 'Content-Type': 'application/json', Prefer: 'resolution=merge-duplicates,return=minimal' }, body: JSON.stringify(body) });
  // primero las quitadas, para liberar sus códigos
  if (removed.length) await up('variants', 'id', rows.slice(0, removed.length));
  if (!vars.length) return;
  await up('variants', 'id', rows.slice(removed.length));
  for (const v of vars) { v.isNew = false; allv = allv.filter(x => x.id !== v.id).concat({ ...v, pid, active: true }); }
}
/* ----- formulario ----- */
function drawImgs() {
  $('#thumbs').innerHTML = imgs.map((it, i) => '<div class="' + (i === 0 ? 'main' : '') + '"><img src="' + esc(it.url || it.preview) + '" alt="">' + (i === 0 ? '<small>Principal</small>' : '<button type="button" data-main="' + i + '">Hacer principal</button>') + '<button type="button" data-rm="' + i + '">Quitar</button></div>').join('');
}
function openForm(p) {
  editing = p || null;
  const f = $('#pf');
  $('#mt').textContent = p ? 'Editar producto' : 'Agregar producto';
  ['name', 'cat', 'brand', 'code', 'price', 'oldPrice', 'hp', 'tank', 'psi', 'volt', 'flow'].forEach(k => f.elements[k].value = p ? (p[k] == null ? '' : p[k]) : (k === 'cat' ? 'pistones' : ''));
  f.elements.descr.value = p ? p.desc : ''; f.elements.featured.checked = !!(p && p.featured);
  imgs = p ? p.imgs.map(url => ({ url })) : [];
  vars = p ? allv.filter(v => v.pid === p.id && v.active).map(v => ({ ...v, isNew: false, ref: imgs.find(i => i.url === v.img) || null })) : [];
  $('#gm').value = ''; $('#gt').value = ''; drawImgs(); drawVars();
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
    const codes = vars.map(v => v.code.trim().toUpperCase()).filter(Boolean);
    const dup = codes.find((c, i) => codes.indexOf(c) !== i || allv.some(v => v.active && v.code.toUpperCase() === c && (!editing || v.pid !== editing.id)));
    if (dup) throw new Error('El código ' + dup + ' está repetido.');
    const urls = [];
    for (const it of imgs) { if (!it.url) it.url = await upload(it.file); urls.push(it.url); }
    const row = { cat: f.elements.cat.value, name: f.elements.name.value.trim(), brand: f.elements.brand.value.trim(), code: f.elements.code.value.trim(), price: num(f.elements.price.value), old_price: num(f.elements.oldPrice.value), featured: f.elements.featured.checked, hp: f.elements.hp.value.trim(), tank: f.elements.tank.value.trim(), psi: f.elements.psi.value.trim(), volt: f.elements.volt.value.trim(), flow: f.elements.flow.value.trim(), descr: f.elements.descr.value.trim(), imgs: urls };
    const h = { 'Content-Type': 'application/json', Prefer: 'return=minimal' };
    if (editing) await api('/rest/v1/products?id=eq.' + editing.id, { method: 'PATCH', headers: h, body: JSON.stringify(row) });
    else { const id = crypto.randomUUID(); await api('/rest/v1/products', { method: 'POST', headers: h, body: JSON.stringify({ id, ...row }) }); editing = { id }; }
    if (hasVars) await saveVariants(editing.id, urls);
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
$('#files').addEventListener('change', e => { [...e.target.files].forEach(file => imgs.push({ file, preview: URL.createObjectURL(file) })); e.target.value = ''; drawImgs(); drawVars(); });
$('#thumbs').addEventListener('click', e => {
  const m = e.target.closest('[data-main]'), r = e.target.closest('[data-rm]');
  if (m) { const i = +m.dataset.main; imgs.unshift(imgs.splice(i, 1)[0]); drawImgs(); }
  if (r) { imgs.splice(+r.dataset.rm, 1); drawImgs(); }
  drawVars();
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

const split = s => s.split(',').map(x => x.trim()).filter(Boolean);
$('#gen').onclick = () => {
  const ms = split($('#gm').value), ts = split($('#gt').value);
  if (!ms.length && !ts.length) return toast('Escriba medidas o materiales.', true);
  vars = vars.filter(v => v.measure || v.material || v.code); // quita la opción vacía inicial
  (ts.length ? ts : ['']).forEach(t => (ms.length ? ms : ['']).forEach(m => { if (!vars.some(v => v.measure === m && v.material === t)) { const v = newVar(m, t); v.code = makeCode(v); vars.push(v); } }));
  drawVars();
};
$('#add1').onclick = () => { vars.push(newVar()); drawVars(); };
$('#codes').onclick = () => { vars.forEach(v => { if (!v.code.trim()) v.code = makeCode(v); }); drawVars(); };
$('#vars').addEventListener('input', e => { const t = e.target, v = vars[t.dataset.i]; if (!v) return; if (t.dataset.k === 'ref') v.ref = t.value === '' ? null : imgs[+t.value]; else v[t.dataset.k] = t.value; });
$('#vars').addEventListener('click', e => { const b = e.target.closest('[data-vrm]'); if (b) { vars.splice(+b.dataset.vrm, 1); drawVars(); } });
/* ----- inicio ----- */
if (!sbOn()) { $('#nocfg').hidden = false; } else { readSess(); view(); }
