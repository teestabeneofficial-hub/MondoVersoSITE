/** MondoVERSO: mappa del sito per Google, /sitemap.xml, con le offerte e le città di oggi. */
import { SITE, offerteValide, caricaCitta, caricaCalendario, RACCOLTE, offerPath, cityPath, today } from './_offerte.js';

export default async function handler(req, res) {
  const [offers, citta, cal] = await Promise.all([offerteValide(), caricaCitta(), caricaCalendario()]);
  const oggi = today();
  const slugs = new Set([...offers.map((o) => o.citta_slug), ...cal.map((c) => c.citta_slug), ...citta.map((c) => c.slug)]);
  const urls = [
    ['/', 'daily', '1.0'], ['/offerte', 'daily', '0.9'],
    ...RACCOLTE.filter((r) => r.slug && !r.privata).map((r) => [`/offerte/${r.slug}`, 'daily', '0.8']),
    ['/calendario', 'daily', '0.8'], ['/destinazioni', 'daily', '0.7'], ['/sorprendimi', 'weekly', '0.5'],
    ['/guida', 'monthly', '0.5'], ['/come-funziona', 'monthly', '0.4'], ['/contatti', 'yearly', '0.2'], ['/policy', 'yearly', '0.2'],
    ...[...slugs].filter(Boolean).map((s) => [cityPath(s), 'daily', '0.8']),
    ...offers.map((o) => [offerPath(o.id), 'daily', '0.6', (o.pubblicata_il || oggi).slice(0, 10)]),
  ];
  res.setHeader('Content-Type', 'application/xml; charset=utf-8');
  res.setHeader('Cache-Control', 's-maxage=3600');
  res.end(`<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${urls.map(([p, f, pr, lm]) => `<url><loc>${SITE}${p.replace(/&/g, '&amp;')}</loc><lastmod>${lm || oggi}</lastmod><changefreq>${f}</changefreq><priority>${pr}</priority></url>`).join('\n')}
</urlset>`);
}
