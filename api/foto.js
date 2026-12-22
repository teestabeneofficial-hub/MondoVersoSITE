/**
 * MondoVERSO: la foto di una città, /foto/<città>.jpg, da Pixabay.
 * Pixabay non permette di collegare per sempre le sue immagini: il sito scarica la foto una volta
 * e la serve dal proprio indirizzo, in cache sulla rete di Vercel per 30 giorni.
 * Serve la chiave API di Pixabay nella variabile PIXABAY_KEY (Vercel, Settings, Environment Variables).
 */
const SLUG_OK = /^[a-z0-9][a-z0-9-]{0,60}$/;
const CACHE = 'public, max-age=86400, s-maxage=2592000, stale-while-revalidate=604800';

async function cerca(q, key, extra) {
  const p = new URLSearchParams(Object.assign({ key, q, image_type: 'photo', orientation: 'horizontal', safesearch: 'true', order: 'popular', per_page: '10', min_width: '1280', lang: 'it' }, extra));
  const r = await fetch(`https://pixabay.com/api/?${p}`, { signal: AbortSignal.timeout(5000) });
  if (!r.ok) return [];
  const j = await r.json();
  return Array.isArray(j.hits) ? j.hits : [];
}

export default async function handler(req, res) {
  const slug = String((req.query && req.query.slug) || '').toLowerCase().replace(/\.jpg$/, '');
  const key = process.env.PIXABAY_KEY;
  if (!SLUG_OK.test(slug) || !key) { res.statusCode = 404; res.setHeader('Cache-Control', 's-maxage=3600'); res.end(); return; }
  const nome = slug.replace(/-/g, ' ');
  try {
    // Prima le foto di edifici e monumenti della città, poi quelle di viaggio, poi qualsiasi foto con il suo nome
    let hits = await cerca(nome, key, { category: 'buildings' });
    if (!hits.length) hits = await cerca(nome, key, { category: 'travel' });
    if (!hits.length) hits = await cerca(nome, key, {});
    const h = hits.find((x) => String(x.tags || '').toLowerCase().includes(nome.split(' ')[0])) || hits[0];
    if (!h) { res.statusCode = 404; res.setHeader('Cache-Control', 's-maxage=86400'); res.end(); return; }
    const img = await fetch(h.largeImageURL || h.webformatURL, { signal: AbortSignal.timeout(8000) });
    if (!img.ok) throw new Error(String(img.status));
    const buf = Buffer.from(await img.arrayBuffer());
    res.statusCode = 200;
    res.setHeader('Content-Type', img.headers.get('content-type') || 'image/jpeg');
    res.setHeader('Cache-Control', CACHE);
    res.setHeader('X-Foto-Fonte', `Pixabay ${h.pageURL || ''}`.trim());
    res.end(buf);
  } catch (e) {
    res.statusCode = 502; res.setHeader('Cache-Control', 's-maxage=600'); res.end();
  }
}
