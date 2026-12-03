/* CATÁLOGO EN LÍNEA (Supabase) */
const SB = window.SUPABASE || {};
const sbOn = () => !!(SB.url && SB.key);
const rowToProduct = r => ({
  id: r.id, cat: r.cat, name: r.name, brand: r.brand || '', code: r.code || '',
  price: r.price == null ? null : Number(r.price),
  oldPrice: r.old_price == null ? null : Number(r.old_price),
  featured: !!r.featured, hp: r.hp || '', tank: r.tank || '', psi: r.psi || '',
  volt: r.volt || '', flow: r.flow || '', desc: r.descr || '', imgs: r.imgs || []
});
const rowToVariant = r => ({ id: r.id, pid: r.product_id, measure: r.measure || '', material: r.material || '', code: r.code || '', price: r.price == null ? null : Number(r.price), img: r.img || '', pos: r.pos || 0, active: r.active !== false });
/* Une cada producto con sus variantes y calcula el precio a mostrar */
function withVariants(products, variants) {
  return products.map(p => {
    const vs = variants.filter(v => v.pid === p.id && v.active).sort((a, b) => a.pos - b.pos);
    const pr = vs.map(v => v.price != null ? v.price : p.price).filter(x => x);
    const price = pr.length ? Math.min(...pr) : p.price;
    return { ...p, variants: vs, basePrice: p.price, price: vs.length ? price : p.price, from: pr.length > 0 && (new Set(pr).size > 1 || pr.length < vs.length), oldPrice: vs.length > 1 ? null : p.oldPrice, code: p.code };
  });
}
async function loadProducts() {
  const c = new AbortController(), t = setTimeout(() => c.abort(), 6000);
  try {
    const r = await fetch(SB.url + '/rest/v1/products?select=*&order=created_at.desc', { headers: { apikey: SB.key }, signal: c.signal });
    if (!r.ok) throw new Error('HTTP ' + r.status);
    const products = (await r.json()).map(rowToProduct);
    let variants = [];
    try {
      const v = await fetch(SB.url + '/rest/v1/variants?select=*&active=is.true', { headers: { apikey: SB.key }, signal: c.signal });
      if (v.ok) variants = (await v.json()).map(rowToVariant);
    } catch (e) {}
    return withVariants(products, variants);
  } finally { clearTimeout(t); }
}
