/** MondoVERSO: feed RSS delle offerte, /feed.xml (per lettori di notizie, Telegram e aggregatori). */
import { SITE, euro, price, priceNote, offerteValide, offerPath, fmtRange, nightsWord } from './_offerte.js';
import { tipo } from './_layout.js';

const x = (s) => String(s == null ? '' : s).replace(/[<>&'"]/g, (c) => ({ '<': '&lt;', '>': '&gt;', '&': '&amp;', "'": '&apos;', '"': '&quot;' }[c]));

export default async function handler(req, res) {
  const offers = (await offerteValide()).sort((a, b) => String(b.pubblicata_il || '').localeCompare(String(a.pubblicata_il || ''))).slice(0, 60);
  const items = offers.map((o) => {
    const url = `${SITE}${offerPath(o.id)}`;
    return `<item><title>${x(`${tipo(o)} a ${o.citta} da Roma: ${euro(price(o))}`)}</title><link>${x(url)}</link><guid isPermaLink="true">${x(url)}</guid>
<description>${x(`${fmtRange(o.andata, o.ritorno)}, ${nightsWord(o.notti)}. ${euro(price(o))} ${priceNote(o)}.${o.affare ? ` ${o.affare}.` : ''}`)}</description>
${o.pubblicata_il ? `<pubDate>${new Date(o.pubblicata_il).toUTCString()}</pubDate>` : ''}<category>${x(tipo(o))}</category></item>`;
  }).join('\n');
  res.setHeader('Content-Type', 'application/rss+xml; charset=utf-8');
  res.setHeader('Cache-Control', 's-maxage=600, stale-while-revalidate=3600');
  res.end(`<?xml version="1.0" encoding="UTF-8"?>
<rss version="2.0" xmlns:atom="http://www.w3.org/2005/Atom"><channel>
<title>MondoVERSO: voli low cost da Roma</title><link>${SITE}/</link><description>Weekend, gite in giornata e ponti da Roma, controllati ogni mattina.</description><language>it-it</language>
<atom:link href="${SITE}/feed.xml" rel="self" type="application/rss+xml"/>
${items}
</channel></rss>`);
}
