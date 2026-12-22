/**
 * MondoVERSO: tutte le destinazioni, /destinazioni. Una scheda per città con il prezzo più basso di oggi,
 * più le città che hanno solo prezzi del calendario.
 */
import { esc, euro, offerteValide, caricaCitta, caricaCalendario, fotoPerOfferte, perCitta, send, cityPath } from './_offerte.js';
import { page, cityTile, breadcrumbs, empty } from './_layout.js';

export default async function handler(req, res) {
  const [offers, citta, cal] = await Promise.all([offerteValide(), caricaCitta(), caricaCalendario()]);
  const mete = perCitta(offers);
  const foto = await fotoPerOfferte(mete, citta);
  const conOfferte = new Set(mete.map((o) => o.citta_slug));
  const soloCal = new Map();
  cal.filter((c) => !conOfferte.has(c.citta_slug)).forEach((c) => { const x = soloCal.get(c.citta_slug); if (!x || Number(c.prezzo) < x.prezzo) soloCal.set(c.citta_slug, { slug: c.citta_slug, nome: c.citta, prezzo: Number(c.prezzo) }); });
  const perPaese = new Map();
  mete.forEach((o) => { const k = o.paese || 'Altre'; perPaese.set(k, (perPaese.get(k) || []).concat(o)); });
  const bc = breadcrumbs([['/', 'MondoVERSO'], ['/destinazioni', 'Destinazioni']]);
  const body = `
<section class="page-head"><div class="wrap">
  ${bc.html}
  <h1>Dove si vola da Roma</h1>
  <p class="lead">${mete.length} città con offerte controllate oggi, dalla più economica. Tocca una città per vedere tutte le date e il calendario dei prezzi.</p>
</div></section>
<section class="section section-tight"><div class="wrap">
  ${mete.length ? `<div class="tiles">${mete.map((o) => cityTile(o, foto.get(o.citta_slug))).join('')}</div>` : empty('Il radar sta cercando le offerte di oggi. Torna tra poco.')}
  ${soloCal.size ? `<h2 class="sub-title">Altre città, con i prezzi del calendario</h2><ul class="city-list">${[...soloCal.values()].sort((a, b) => a.nome.localeCompare(b.nome, 'it')).map((c) => `<li><a href="${cityPath(c.slug)}">${esc(c.nome)}</a><span>da ${esc(euro(c.prezzo))}</span></li>`).join('')}</ul>` : ''}
  ${perPaese.size > 1 ? `<h2 class="sub-title">Per paese</h2><div class="countries">${[...perPaese.entries()].sort((a, b) => a[0].localeCompare(b[0], 'it')).map(([p, list]) => `<div><h3>${esc(p)}</h3><ul class="city-list">${list.map((o) => `<li><a href="${cityPath(o.citta_slug)}">${esc(o.citta)}</a></li>`).join('')}</ul></div>`).join('')}</div>` : ''}
</div></section>`;
  send(res, 200, page({
    title: 'Destinazioni dei voli low cost da Roma | MondoVERSO',
    description: `${mete.length} città raggiungibili da Roma con voli low cost controllati oggi, con il prezzo più basso di ciascuna.`,
    path: '/destinazioni', current: 'destinazioni', jsonld: [bc.jsonld], body, bodyClass: 'page-dest',
  }));
}
