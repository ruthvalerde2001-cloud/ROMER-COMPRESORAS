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
async function loadProducts() {
  const c = new AbortController(), t = setTimeout(() => c.abort(), 6000);
  try {
    const r = await fetch(SB.url + '/rest/v1/products?select=*&order=created_at.desc', { headers: { apikey: SB.key }, signal: c.signal });
    if (!r.ok) throw new Error('HTTP ' + r.status);
    return (await r.json()).map(rowToProduct);
  } finally { clearTimeout(t); }
}
