/**
 * MondoVERSO: gli elenchi di offerte, generati dal server.
 * /offerte, /offerte/<raccolta> (weekend, gite-in-giornata, ponti, last-minute, ...).
 * Filtri nell'indirizzo, così ogni ricerca si può condividere: ?citta=valencia&mese=2027-01&max=100&ordine=prezzo
 */
import {
  esc, euro, price, today, offerteValide, caricaCitta, fotoPerOfferte, raccolta, send, monthName, fmtMonth, perCitta, cityPath,
} from './_offerte.js';
import { page, card, chips, avvisiForm, breadcrumbs, itemList, empty } from './_layout.js';

const ORDINI = { prezzo: 'Prezzo più basso', data: 'Data di partenza', nuove: 'Ultime controllate' };

export default async function handler(req, res) {
  const q = req.query || {};
  const r = raccolta(q.tipo || '');
  if (!r) {
    send(res, 404, page({ title: 'Pagina non trovata | MondoVERSO', description: 'Questa raccolta di offerte non esiste.', path: '/offerte', noindex: true,
      body: `<section class="section"><div class="wrap narrow">${empty('Questa raccolta non esiste. Guarda <a href="/offerte">tutte le offerte</a>.')}</div></section>` }));
    return;
  }
  const oggi = today();
  const [tutte, citta] = await Promise.all([offerteValide(), caricaCitta()]);
  const cittaSel = String(q.citta || '').toLowerCase().replace(/[^a-z0-9-]/g, '');
  const mese = /^\d{4}-\d{2}$/.test(q.mese || '') ? q.mese : '';
  const max = Number(q.max) > 0 ? Number(q.max) : 0;
  const ordine = ORDINI[q.ordine] ? q.ordine : 'prezzo';
  // La ricerca della pagina iniziale manda ?tipo=weekend: diventa la raccolta
  const rr = !q.tipo && q.t ? raccolta(q.t) || r : r;

  const base = tutte.filter((o) => rr.test(o, oggi));
  let list = base.filter((o) => (!cittaSel || o.citta_slug === cittaSel) && (!mese || o.andata.startsWith(mese)) && (!max || price(o) <= max));
  if (ordine === 'data') list.sort((a, b) => (a.andata + (a.ora_andata || '')).localeCompare(b.andata + (b.ora_andata || '')));
  else if (ordine === 'nuove') list.sort((a, b) => String(b.pubblicata_il || '').localeCompare(String(a.pubblicata_il || '')));
  else list.sort((a, b) => price(a) - price(b));
  if (rr.privata) list = tutte; // le salvate le sceglie il browser
  const foto = await fotoPerOfferte(rr.privata ? tutte : list, citta);

  const filtrata = !!(cittaSel || mese || max || q.ordine);
  const nomeCitta = cittaSel && (tutte.find((o) => o.citta_slug === cittaSel) || {}).citta;
  const mesi = [...new Set(base.map((o) => o.andata.slice(0, 7)))].sort();
  const mete = perCitta(base).sort((a, b) => a.citta.localeCompare(b.citta, 'it'));
  const path = rr.slug ? `/offerte/${rr.slug}` : '/offerte';
  const bc = breadcrumbs([['/', 'MondoVERSO'], ...(rr.slug ? [['/offerte', 'Offerte'], [path, rr.nome]] : [['/offerte', 'Offerte']])]);
  const minimo = list.length ? Math.min(...list.map(price)) : null;
  const h1 = nomeCitta ? `${rr.h1}: ${nomeCitta}` : mese ? `${rr.h1} a ${monthName(mese)}` : rr.h1;

  const filtri = rr.privata ? '' : `<form class="filters" action="${path}" method="get" data-autosubmit>
    <label><span>Dove</span><select name="citta"><option value="">Ovunque</option>${mete.map((o) => `<option value="${esc(o.citta_slug)}"${o.citta_slug === cittaSel ? ' selected' : ''}>${esc(o.citta)}</option>`).join('')}</select></label>
    <label><span>Quando</span><select name="mese"><option value="">Quando vuoi</option>${mesi.map((m) => `<option value="${m}"${m === mese ? ' selected' : ''}>${esc(fmtMonth(m))}</option>`).join('')}</select></label>
    <label><span>Massimo</span><span class="input-euro"><input type="number" name="max" min="10" step="any" value="${max || ''}" placeholder="—" inputmode="numeric"><span>€</span></span></label>
    <label><span>Ordina per</span><select name="ordine">${Object.entries(ORDINI).map(([k, v]) => `<option value="${k}"${k === ordine ? ' selected' : ''}>${v}</option>`).join('')}</select></label>
    <noscript><button class="btn btn-ink" type="submit">Filtra</button></noscript>
    ${filtrata ? `<a class="filters-reset" href="${path}">Togli i filtri</a>` : ''}
  </form>`;

  const risultati = rr.privata
    ? `<div class="cards" data-saved-list>${list.map((o) => card(o, { oggi, foto: foto.get(o.citta_slug), hidden: true })).join('')}</div>
       <div data-saved-empty hidden>${empty('Non hai ancora salvato offerte. Tocca il cuore su un\'offerta per ritrovarla qui, anche domani.', '<a class="btn btn-orange" href="/offerte">Guarda le offerte</a>')}</div>`
    : list.length
      ? `<p class="count">${list.length} ${list.length === 1 ? 'offerta' : 'offerte'}${minimo != null ? `, da ${esc(euro(minimo))}` : ''}</p><div class="cards">${list.map((o) => card(o, { oggi, foto: foto.get(o.citta_slug) })).join('')}</div>`
      : empty(filtrata ? 'Nessuna offerta con questi filtri. Prova un altro mese o un prezzo più alto.' : 'Oggi nessuna offerta di questo tipo. Il radar ne cerca di nuove ogni mattina.',
        `<a class="btn btn-ink" href="${filtrata ? path : '/offerte'}">${filtrata ? 'Togli i filtri' : 'Guarda tutte le offerte'}</a>${nomeCitta ? ` <a class="btn btn-line" href="${cityPath(cittaSel)}">Calendario di ${esc(nomeCitta)}</a>` : ''}`);

  const body = `
<section class="page-head">
  <div class="wrap">
    ${bc.html}
    <h1>${esc(h1)}</h1>
    <p class="lead">${esc(rr.intro)}</p>
  </div>
</section>
<section class="section section-tight">
  <div class="wrap">
    ${chips(tutte, oggi, rr.slug)}
    ${filtri}
    ${risultati}
  </div>
</section>
${rr.privata ? '' : avvisiForm({ citta: nomeCitta || '' })}`;

  const titolo = nomeCitta ? `${rr.h1}: ${nomeCitta}${minimo != null ? ` da ${euro(minimo)}` : ''} | MondoVERSO`
    : mese ? `${rr.h1} a ${monthName(mese)} ${mese.slice(0, 4)} | MondoVERSO` : `${rr.title} | MondoVERSO`;
  send(res, 200, page({
    title: titolo,
    description: `${list.length ? `${list.length} offerte${minimo != null ? ` da ${euro(minimo)}` : ''}. ` : ''}${rr.intro}`,
    path: path + (cittaSel || mese ? `?${new URLSearchParams(Object.entries({ citta: cittaSel, mese }).filter(([, v]) => v)).toString()}` : ''),
    current: rr.slug || 'offerte', bodyClass: 'page-list',
    noindex: rr.privata || !!max || !!q.ordine || (filtrata && !list.length),
    jsonld: [bc.jsonld, list.length && !rr.privata ? itemList(list) : null],
    body,
  }), rr.privata ? 's-maxage=120' : undefined);
}
