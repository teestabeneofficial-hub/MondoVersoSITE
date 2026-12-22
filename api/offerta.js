/**
 * MondoVERSO: la pagina di un'offerta, /offerta/<id>.
 * Generata dal server, così WhatsApp, Instagram e Google vedono titolo, prezzo e foto senza JavaScript.
 */
import {
  SITE, WHATSAPP, esc, euro, price, priceNote, offerPath, cityPath, today, fmtDay, fmtDayLong, fmtRange, nightsWord,
  rest, daysBetween, fotoCitta, caricaCitta, fotoPerOfferte, sconto, num, isLastMinute, send, relTime,
} from './_offerte.js';
import { page, card, tipo, saveButton, avvisiForm, breadcrumbs, empty, waIcon } from './_layout.js';

const ID_OK = /^[A-Za-z0-9][A-Za-z0-9-]{2,120}$/;
const persone = (o) => Math.max(1, Number(o.persone) || 1);

function leg(label, day, dep, arr, from, to, airline, flight, perPerson, link, cta) {
  return `<article class="leg">
  <header><h3>${esc(label)}</h3><p>${esc(fmtDayLong(day))}</p></header>
  <div class="leg-route">
    <div><strong>${esc(dep || '--:--')}</strong><span>${esc(from || '')}</span></div>
    <svg viewBox="0 0 64 16" aria-hidden="true"><path d="M2 8h52" stroke="currentColor" stroke-width="2" stroke-dasharray="3 4"/><path d="M50 3l8 5-8 5" fill="none" stroke="currentColor" stroke-width="2"/></svg>
    <div><strong>${esc(arr || '--:--')}</strong><span>${esc(to || '')}</span></div>
  </div>
  <p class="leg-meta">${esc([airline, flight].filter(Boolean).join(', volo ') || 'Compagnia sul link')}</p>
  <footer>
    ${num(perPerson) != null ? `<p class="leg-price">${esc(euro(perPerson))}<span>a persona</span></p>` : '<p></p>'}
    ${link ? `<a class="btn btn-orange" href="${esc(link)}" target="_blank" rel="sponsored noopener">${esc(cta)}</a>` : ''}
  </footer>
</article>`;
}

function places(list, citta) {
  return `<ul class="places">${list.slice(0, 10).map((p) => {
    const maps = p.maps || `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(`${p.nome} ${citta}`)}`;
    const voto = num(p.voto) != null ? `${String(p.voto).replace('.', ',')} su 5${p.recensioni ? `, ${Number(p.recensioni).toLocaleString('it-IT')} recensioni` : ''}` : '';
    return `<li><a href="${esc(maps)}" target="_blank" rel="noopener">${esc(p.nome)}</a>${voto ? `<span>${esc(voto)}</span>` : ''}</li>`;
  }).join('')}</ul>`;
}

function offerPage(o, x) {
  const oggi = today();
  const scaduta = String(o.ritorno) < oggi;
  const p = price(o), n = persone(o), path = offerPath(o.id), url = `${SITE}${path}`;
  const sameDay = o.andata === o.ritorno;
  const t = tipo(o);
  const notti = num(o.notti) != null ? Number(o.notti) : daysBetween(o.andata, o.ritorno);
  const quando = fmtRange(o.andata, o.ritorno);
  const da = o.origine_nome || 'Roma';
  const sc = sconto(o);
  const foto = x.foto && x.foto.grande;
  const title = `${t} a ${o.citta} da ${da}: ${euro(p)} a persona, ${quando} | MondoVERSO`;
  const descr = [
    `${quando}${o.ora_andata ? `, partenza alle ${o.ora_andata}` : ''}${o.ora_ritorno ? `, ritorno alle ${o.ora_ritorno}` : ''}.`,
    o.completo ? `Volo e hotel${o.hotel ? ` ${o.hotel}` : ''}: ${euro(p)} a persona.` : `Volo andata e ritorno ${euro(p)} a persona.`,
    o.trolley ? 'Trolley in cabina incluso.' : '', o.affare ? `${o.affare}.` : '',
  ].filter(Boolean).join(' ');
  const share = `${t} a ${o.citta} da ${da}, ${quando}: ${euro(p)} a persona. ${url}`;
  const linkOut = o.link_andata || o.link_volo, linkBack = o.link_ritorno || '';
  const bc = breadcrumbs([['/', 'MondoVERSO'], [cityPath(o.citta_slug), `Voli per ${o.citta}`], [path, `${t}, ${quando}`]]);
  const jsonld = {
    '@context': 'https://schema.org', '@type': 'TouristTrip', name: `${t} a ${o.citta}`, description: descr, url,
    image: foto || undefined, touristType: sameDay ? 'Day trip' : 'City break',
    itinerary: { '@type': 'City', name: o.citta, containedInPlace: o.paese ? { '@type': 'Country', name: o.paese } : undefined },
    offers: { '@type': 'Offer', price: Math.round(p), priceCurrency: 'EUR', url, availability: scaduta ? 'https://schema.org/SoldOut' : 'https://schema.org/InStock', validFrom: o.pubblicata_il || undefined, validThrough: `${o.andata}T00:00:00+01:00` },
  };
  const conto = [
    num(o.prezzo_volo) != null ? ['Volo andata e ritorno', o.prezzo_volo] : null,
    num(o.prezzo_hotel) != null ? [`Hotel, ${nightsWord(notti)}`, o.prezzo_hotel] : null,
    num(o.tassa) != null ? ['Tassa di soggiorno', o.tassa] : null,
  ].filter(Boolean);
  const att = Array.isArray(o.attivita) ? o.attivita : [], ris = Array.isArray(o.ristoranti) ? o.ristoranti : [];
  const altre = x.dates.filter((d) => d.id !== o.id).slice(0, 14);
  const guida = `/guida?citta=${encodeURIComponent(o.citta)}&codice=${encodeURIComponent(o.id)}`;

  const body = `
${scaduta ? `<p class="banner-old"><span class="wrap">Questa offerta è passata. Guarda le <a href="${cityPath(o.citta_slug)}">date nuove per ${esc(o.citta)}</a> o le <a href="/offerte">offerte di oggi</a>.</span></p>` : ''}
<section class="offer-head">
  <div class="wrap">
    ${bc.html}
    <div class="offer-grid">
      <div class="offer-photo">
        ${foto ? `<img src="${esc(foto)}" alt="${esc(o.citta)}" width="960" height="640" fetchpriority="high" onerror="this.remove()">` : ''}
        <span class="card-initial">${esc(String(o.citta).slice(0, 1))}</span>
        <span class="tag">${esc(t)}</span>
        ${sc >= 10 ? `<span class="tag tag-deal">−${sc}% rispetto al solito</span>` : isLastMinute(o, oggi) ? '<span class="tag tag-hot">Last minute</span>' : ''}
      </div>
      <div class="offer-info">
        <h1><span class="offer-type">${esc(t)} a</span> ${esc(o.citta)}</h1>
        <p class="offer-when">${esc(quando)}, ${esc(nightsWord(notti))}, da ${esc(da)}</p>
        <div class="offer-price">
          <span class="price">${esc(euro(p))}</span>
          <span class="price-note">${esc(priceNote(o))}${n > 1 ? `, controllato per ${n} persone` : ''}</span>
          ${num(o.prezzo_abituale) && num(o.prezzo_abituale) > p ? `<span class="price-was">di solito ${esc(euro(o.prezzo_abituale))}</span>` : o.affare ? `<span class="price-was is-low">${esc(o.affare)}</span>` : ''}
        </div>
        <ul class="offer-facts">
          ${o.ora_andata ? `<li>Andata alle ${esc(o.ora_andata)}${o.compagnia ? ` con ${esc(o.compagnia)}` : ''}</li>` : ''}
          ${o.ora_ritorno ? `<li>Ritorno alle ${esc(o.ora_ritorno)}${o.compagnia_ritorno && o.compagnia_ritorno !== o.compagnia ? ` con ${esc(o.compagnia_ritorno)}` : ''}</li>` : ''}
          <li>${o.trolley ? 'Trolley in cabina incluso' : o.trolley === false ? 'Trolley in cabina da aggiungere' : 'Borsa piccola inclusa, trolley da controllare'}</li>
          ${o.completo && o.hotel ? `<li>Hotel ${esc(o.hotel)}</li>` : ''}
        </ul>
        <div class="offer-actions">
          ${linkOut ? `<a class="btn btn-orange btn-big" href="#volo">Prenota il volo</a>` : ''}
          ${saveButton(o.id, true)}
          <a class="btn btn-line" href="https://wa.me/?text=${encodeURIComponent(share)}" target="_blank" rel="noopener">${waIcon()}<span>Invia a un amico</span></a>
          <button class="btn btn-line" type="button" data-copy-link="${esc(url)}" data-share-text="${esc(share)}">Copia il link</button>
        </div>
        <p class="offer-checked">${o.pubblicata_il ? `Prezzo controllato ${esc(relTime(o.pubblicata_il))}. ` : ''}Può cambiare sul sito della compagnia.</p>
      </div>
    </div>
  </div>
</section>

<section class="section" id="volo" aria-labelledby="vTitle">
  <div class="wrap">
    <div class="section-head"><h2 id="vTitle">${sameDay ? 'I voli della giornata' : 'I voli'}</h2></div>
    <p class="section-intro">${linkBack ? 'Andata e ritorno si prenotano separatamente, ognuno con il suo link: date e passeggeri sono già inseriti.' : 'Il link apre la prenotazione con date e passeggeri già inseriti.'}${n > 1 ? ` Prezzi controllati per ${n} persone e divisi a testa.` : ''}${sameDay ? ' Il volo di ritorno parte la sera dello stesso giorno.' : ''}</p>
    <div class="legs">
      ${leg('Andata', o.andata, o.ora_andata, o.arrivo_andata, o.origine, o.aeroporto_andata || o.destinazione, o.compagnia, o.volo, o.prezzo_andata, linkOut, linkBack ? 'Prenota l’andata' : 'Prenota andata e ritorno')}
      ${leg('Ritorno', o.ritorno, o.ora_ritorno, o.arrivo_ritorno, o.aeroporto_ritorno || o.destinazione, o.origine, o.compagnia_ritorno || o.compagnia, o.volo_ritorno, o.prezzo_ritorno, linkBack, 'Prenota il ritorno')}
    </div>
    <ul class="bags">
      <li class="is-yes">Borsa piccola sotto il sedile: inclusa</li>
      <li class="${o.trolley ? 'is-yes' : 'is-maybe'}">${o.trolley ? 'Trolley in cabina: incluso nel prezzo' : o.trolley === false ? 'Trolley in cabina: da aggiungere sul sito della compagnia' : 'Trolley in cabina: controlla sul sito della compagnia'}</li>
      <li class="is-maybe">Bagaglio da stiva: da aggiungere se ti serve</li>
    </ul>
  </div>
</section>

${o.hotel || (o.link_hotel && !sameDay) ? `<section class="section section-wash" aria-labelledby="hTitle">
  <div class="wrap">
    <div class="section-head"><h2 id="hTitle">Dove dormire</h2></div>
    <div class="hotel">
      <div>
        <h3>${esc(o.hotel || `Gli hotel di ${o.citta} per queste date`)}</h3>
        ${o.hotel_info ? `<p>${esc(o.hotel_info)}</p>` : ''}
        ${num(o.prezzo_hotel) != null ? `<p><strong>${esc(euro(o.prezzo_hotel))}</strong> a persona per ${esc(nightsWord(notti))}${o.hotel_fonte ? ` su ${esc(o.hotel_fonte)}` : ''}.</p>` : '<p>Il link apre Booking con date e persone già inserite.</p>'}
      </div>
      ${o.link_hotel ? `<a class="btn btn-orange" href="${esc(o.link_hotel)}" target="_blank" rel="sponsored noopener">${o.hotel ? 'Prenota l’hotel' : 'Cerca l’hotel'}</a>` : ''}
    </div>
    ${conto.length > 1 ? `<table class="bill"><caption>Il conto, a persona</caption><tbody>
      ${conto.map(([k, v]) => `<tr><th scope="row">${esc(k)}</th><td>${esc(euro(v))}</td></tr>`).join('')}
      <tr class="bill-total"><th scope="row">Totale</th><td>${esc(euro(p))}</td></tr>
      ${n > 1 ? `<tr><th scope="row">Per ${n} persone</th><td>${esc(euro(p * n))}</td></tr>` : ''}
    </tbody></table>` : ''}
  </div>
</section>` : ''}

<section class="section" aria-labelledby="fTitle">
  <div class="wrap">
    <div class="section-head"><h2 id="fTitle">Cosa fare a ${esc(o.citta)}</h2><a class="link-more" href="${cityPath(o.citta_slug)}">Tutto su ${esc(o.citta)}</a></div>
    ${att.length || ris.length ? `<div class="two-cols">
      ${att.length ? `<div><h3>Da vedere</h3>${places(att, o.citta)}</div>` : ''}
      ${ris.length ? `<div><h3>Dove mangiare</h3>${places(ris, o.citta)}</div>` : ''}
    </div>` : ''}
    <div class="guide-box">
      <div><h3>Il programma ${sameDay ? 'della giornata' : 'del weekend'}, ora per ora</h3><p>Hai prenotato con i nostri link? Ti mandiamo gratis cosa vedere, dove mangiare e come muoverti, partendo dai tuoi orari.</p></div>
      <a class="btn btn-ink" href="${guida}">Chiedi la guida gratis</a>
    </div>
    ${o.link_esperienze ? `<p class="more-links"><a href="${esc(o.link_esperienze)}" target="_blank" rel="sponsored noopener">Tour ed esperienze a ${esc(o.citta)}</a></p>` : ''}
  </div>
</section>

${altre.length ? `<section class="section section-wash" aria-labelledby="odTitle">
  <div class="wrap">
    <div class="section-head"><h2 id="odTitle">Altre date per ${esc(o.citta)}</h2><a class="link-more" href="/calendario?citta=${encodeURIComponent(o.citta_slug)}">Calendario prezzi</a></div>
    <div class="dates">${altre.map((d) => `<a class="date" href="${offerPath(d.id)}"><span>${esc(fmtRange(d.andata, d.ritorno))}</span><strong>${esc(euro(price(d)))}</strong><small>${esc(tipo(d))}</small></a>`).join('')}</div>
  </div>
</section>` : ''}

${x.similar.length ? `<section class="section" aria-labelledby="simTitle">
  <div class="wrap">
    <div class="section-head"><h2 id="simTitle">Stesse date, altre città</h2><a class="link-more" href="/offerte">Tutte le offerte</a></div>
    <div class="cards cards-4">${x.similar.slice(0, 4).map((s) => card(s, { oggi, foto: x.fotoSimili.get(s.citta_slug) })).join('')}</div>
  </div>
</section>` : ''}

${avvisiForm({ citta: o.citta, titolo: `Avvisami quando ${o.citta} costa meno` })}

<p class="wrap fine-print">Alcuni link sono affiliati: se prenoti da lì MondoVERSO riceve una piccola commissione, senza costi in più per te. I prezzi possono cambiare sul sito della compagnia o dell'hotel.</p>`;

  return page({ title, description: descr, path, image: foto, noindex: scaduta, jsonld: [jsonld, bc.jsonld], body, bodyClass: 'page-offer' });
}

function notFound() {
  return page({
    title: 'Offerta non trovata | MondoVERSO', description: 'Questa offerta non c’è più. Guarda le offerte di oggi.', path: '/offerte', noindex: true,
    body: `<section class="section"><div class="wrap narrow">${empty('<strong>Questa offerta non c\'è più.</strong> I prezzi dei voli cambiano in fretta: l\'abbiamo tolta perché non era più valida.', '<a class="btn btn-orange" href="/offerte">Le offerte di oggi</a> <a class="btn btn-line" href="/calendario">Calendario prezzi</a>')}</div></section>`,
  });
}

export default async function handler(req, res) {
  const id = String((req.query && req.query.id) || '').trim();
  if (!ID_OK.test(id)) { send(res, 404, notFound()); return; }
  const rows = await rest(`offerte?id=eq.${encodeURIComponent(id)}&select=*`);
  const o = rows[0];
  if (!o) { send(res, 404, notFound()); return; }
  const oggi = today();
  const [citta, dates, sim] = await Promise.all([
    caricaCitta(),
    rest(`offerte?citta_slug=eq.${encodeURIComponent(o.citta_slug)}&andata=gte.${oggi}&select=id,citta,citta_slug,andata,ritorno,formula,ricorrenza,totale,prezzo_volo,completo,notti&order=andata.asc&limit=30`),
    rest(`offerte?andata=eq.${o.andata}&ritorno=eq.${o.ritorno}&citta_slug=neq.${encodeURIComponent(o.citta_slug)}&select=*&limit=12`),
  ]);
  const similar = sim.sort((a, b) => price(a) - price(b));
  const city = citta.filter((c) => c.slug === o.citta_slug);
  const [foto, fotoSimili] = await Promise.all([
    fotoCitta(o.citta, o.paese || (city[0] && city[0].paese), (city[0] && city[0].foto) || o.foto),
    fotoPerOfferte(similar.slice(0, 4), citta),
  ]);
  send(res, 200, offerPage(o, { foto, dates, similar, fotoSimili }));
}
