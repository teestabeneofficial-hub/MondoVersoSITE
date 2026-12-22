/**
 * MondoVERSO: la pagina di un'offerta, /offerta/<id>.
 * Generata dal server, così WhatsApp, Instagram e Google vedono titolo, prezzo e foto senza JavaScript.
 * Spiega passo per passo come si prenota e cosa succede dopo ogni clic.
 */
import {
  SITE, WHATSAPP_CHAT, esc, euro, price, priceNote, offerPath, cityPath, today, fmtDayLong, fmtRange, nightsWord,
  rest, daysBetween, fotoCitta, caricaCitta, fotoPerOfferte, sconto, num, isLastMinute, send, relTime,
} from './_offerte.js';
import { affiliato, campagna, cercaHotel, cercaEsperienze, cercaVoli, kiwiVoli } from './_affiliati.js';
import { page, card, tipo, saveButton, avvisiForm, breadcrumbs, empty, waIcon, come, esperienze, guidaPratica, servizi } from './_layout.js';

const ID_OK = /^[A-Za-z0-9][A-Za-z0-9-]{2,120}$/;
const persone = (o) => Math.max(1, Number(o.persone) || 1);
const compagniaDi = (link) => {
  const u = String(link || '');
  if (/ryanair\./.test(u)) return 'Ryanair';
  if (/easyjet\./.test(u)) return 'easyJet';
  if (/wizzair\./.test(u)) return 'Wizz Air';
  if (/google\.[a-z.]+\/travel/.test(u)) return 'Google Voli';
  if (/stay22\.com\/allez\/kayak/.test(u)) return 'Kayak';
  return '';
};

function volo(label, day, dep, arr, from, to, airline, flight, perPerson, link, cta) {
  const sito = compagniaDi(link);
  return `<article class="card volo">
  <div class="volo-testa"><h3>${esc(label)}</h3><span>${esc(fmtDayLong(day))}</span></div>
  <div class="rotta">
    <div><strong>${esc(dep || '--:--')}</strong><span>${esc(from || '')}</span></div>
    <svg viewBox="0 0 64 16" aria-hidden="true"><path d="M2 8h52" stroke="currentColor" stroke-width="2" stroke-dasharray="3 4"/><path d="M50 3l8 5-8 5" fill="none" stroke="currentColor" stroke-width="2"/></svg>
    <div><strong>${esc(arr || '--:--')}</strong><span>${esc(to || '')}</span></div>
  </div>
  <p class="dettaglio">${esc([airline, flight ? `volo ${flight}` : ''].filter(Boolean).join(', ') || 'La compagnia è indicata sul sito di prenotazione')}</p>
  <div class="piede">
    ${num(perPerson) != null ? `<span class="euro">${esc(euro(perPerson))}<small>a persona</small></span>` : '<span></span>'}
    ${link ? `<a class="btn primario" href="${esc(link)}" target="_blank" rel="sponsored noopener">${esc(cta)}</a>` : ''}
  </div>
  ${link && sito ? `<p class="nota">Si apre ${sito === 'Kayak' ? 'Kayak, con la ricerca di questo volo' : `il sito di ${esc(sito)}`} in una nuova scheda.</p>` : ''}
</article>`;
}

function luoghi(list, citta) {
  return `<ul class="luoghi">${list.slice(0, 10).map((p) => {
    const maps = p.maps || `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(`${p.nome} ${citta}`)}`;
    const voto = num(p.voto) != null ? `${String(p.voto).replace('.', ',')} su 5${p.recensioni ? `, ${Number(p.recensioni).toLocaleString('it-IT')} recensioni su Google` : ''}` : '';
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
  // Voli: Ryanair, Wizz Air, easyJet restano link diretti; le ricerche (Google Voli) diventano ricerche Kayak tramite Stay22
  const gv = (u) => /google\.[a-z.]+\/travel/.test(String(u || ''));
  const dest = o.aeroporto_andata || o.destinazione, destRit = o.aeroporto_ritorno || o.destinazione;
  const nAd = Math.max(1, Number(o.persone) || 1);
  let linkOut = o.link_andata || o.link_volo, linkBack = o.link_ritorno || '';
  if (gv(linkOut)) linkOut = linkBack ? cercaVoli({ da: o.origine, a: dest, citta: o.citta, paese: o.paese, andata: o.andata, adulti: nAd, camp: campagna('sito', o.citta_slug, 'volo') })
    : cercaVoli({ da: o.origine, a: dest, citta: o.citta, paese: o.paese, andata: o.andata, ritorno: o.ritorno, adulti: nAd, camp: campagna('sito', o.citta_slug, 'volo') });
  if (gv(linkBack)) linkBack = cercaVoli({ da: destRit, a: o.origine, andata: o.ritorno, adulti: nAd, camp: campagna('sito', o.citta_slug, 'volo') });
  const linkConfronta = cercaVoli({ da: o.origine, a: dest, citta: o.citta, paese: o.paese, andata: o.andata, ritorno: o.ritorno, adulti: nAd, camp: campagna('sito', o.citta_slug, 'confronta') });
  const bc = breadcrumbs([['/', 'Home'], [cityPath(o.citta_slug), `Voli per ${o.citta}`], [path, `${t}, ${quando}`]]);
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
  // Link affiliati Stay22: hotel (Booking & co.) ed esperienze (GetYourGuide)
  const adulti = Math.max(1, Number(o.persone || o.adulti || 2) || 2);
  const linkHotel = sameDay ? null : o.link_hotel ? affiliato(o.link_hotel, campagna('sito', o.citta_slug, 'hotel'))
    : cercaHotel({ citta: o.citta, paese: o.paese, checkin: o.andata, checkout: o.ritorno, adulti, camp: campagna('sito', o.citta_slug, 'cerca_hotel') });
  const linkEsperienze = cercaEsperienze({ citta: o.citta, paese: o.paese, checkin: o.andata, checkout: o.ritorno, camp: campagna('sito', o.citta_slug, 'esperienze') });
  const haHotel = !sameDay && !!linkHotel;

  // I passi per prenotare, nell'ordine giusto per questa offerta
  const passi = [
    [linkBack ? 'Prenota il volo di andata' : 'Prenota il volo', `Premi ${linkBack ? '"Prenota l\'andata"' : '"Prenota andata e ritorno"'} qui sotto: si apre il sito della compagnia con data e passeggeri già inseriti. Scegli i bagagli e paghi lì.`],
    linkBack ? ['Prenota il volo di ritorno', 'Torna su questa pagina e premi "Prenota il ritorno". È un volo separato, scelto perché è il più economico con orari comodi.'] : null,
    haHotel ? ['Prenota l\'hotel', o.hotel ? `Premi "Prenota l'hotel": si apre Booking con ${esc(o.hotel)}, le date e le persone già inseriti.` : 'Premi "Cerca l\'hotel": si apre Booking con le date e le persone già inserite.'] : null,
    ['Chiedi la guida gratis', 'Compila il modulo della guida: ti mandiamo su WhatsApp il programma ora per ora, partendo dai tuoi orari.'],
  ].filter(Boolean);
  const msgAndrea = `Ciao Andrea! Mi interessa: ${t} a ${o.citta}, ${quando}, ${euro(p)} a persona. ${url}`;

  const body = `
${scaduta ? `<p class="banner-old">Questa offerta è passata. Guarda le <a href="${cityPath(o.citta_slug)}">date nuove per ${esc(o.citta)}</a> o le <a href="/offerte">offerte di oggi</a>.</p>` : ''}
${bc.html}
<section class="card offerta-testa">
  <div class="foto">
    ${foto ? `<img src="${esc(foto)}" alt="${esc(o.citta)}" fetchpriority="high" onerror="this.remove()">` : ''}
    <span class="su"><span class="chip">${esc(t)}</span>${sc >= 10 ? `<span class="chip arancio">−${sc}% rispetto al solito</span>` : isLastMinute(o, oggi) ? '<span class="chip arancio">Last minute</span>' : ''}</span>
  </div>
  <div class="info">
    <span class="tipo">${esc(t)} da ${esc(da)}</span>
    <h1>${esc(o.citta)}</h1>
    <p class="quando">📅 ${esc(quando)}, ${esc(nightsWord(notti))}</p>
    <div class="prezzo-box">
      <b>${esc(euro(p))}</b>
      <span>${esc(priceNote(o))}${n > 1 ? `. Prezzo controllato per ${n} persone e diviso a testa` : ''}</span>
      ${num(o.prezzo_abituale) && num(o.prezzo_abituale) > p ? `<span class="ok">Di solito costa ${esc(euro(o.prezzo_abituale))}</span>` : o.affare ? `<span class="ok">${esc(o.affare)}</span>` : ''}
    </div>
    <div class="bottoni">
      ${linkOut ? '<a class="btn primario btn-grande" href="#prenota">Come prenotare</a>' : ''}
      ${saveButton(o.id, true)}
      <a class="btn btn-wa" href="https://wa.me/?text=${encodeURIComponent(share)}" target="_blank" rel="noopener">${waIcon()}<span>Invia a un amico</span></a>
      <button class="btn" type="button" data-copy-link="${esc(url)}" data-share-text="${esc(share)}">Copia il link</button>
    </div>
    <p class="aggiornata-box">${o.pubblicata_il ? `Prezzo controllato ${esc(relTime(o.pubblicata_il))}. ` : ''}Sul sito della compagnia il prezzo può essere cambiato: controllalo prima di pagare.</p>
  </div>
</section>

<section class="sezione" id="prenota" aria-labelledby="prenotaTitle">
  <h2 id="prenotaTitle">Come prenotare, passo per passo</h2>
  ${come(passi, 'I passi da seguire', true)}
  <div class="card">
    <h3>Preferisci che prenoti io per te?</h3>
    <p class="nota">Scrivimi su WhatsApp: ricontrollo il prezzo di oggi e ti mando il PDF con volo, hotel e consigli. Se vuoi, prenoto io per te con un piccolo servizio, sempre detto prima.</p>
    <div class="bottoni"><a class="btn btn-wa" href="${esc(WHATSAPP_CHAT)}?text=${encodeURIComponent(msgAndrea)}" target="_blank" rel="noopener">${waIcon()}<span>Mi interessa: scrivimi</span></a></div>
  </div>
</section>

<section class="sezione" aria-labelledby="voliTitle">
  <h2 id="voliTitle">${sameDay ? 'I voli della giornata' : 'I voli'}</h2>
  <p class="nota">${linkBack ? 'Andata e ritorno sono due voli separati, ognuno con il suo pulsante.' : 'Un solo pulsante per andata e ritorno.'}${sameDay ? ' Il ritorno parte la sera dello stesso giorno.' : ''} Gli orari sono quelli di partenza e di arrivo, ora locale.</p>
  <div class="voli">
    ${volo('Andata', o.andata, o.ora_andata, o.arrivo_andata, o.origine, o.aeroporto_andata || o.destinazione, o.compagnia, o.volo, o.prezzo_andata, linkOut, linkBack ? 'Prenota l’andata' : 'Prenota andata e ritorno')}
    ${volo('Ritorno', o.ritorno, o.ora_ritorno, o.arrivo_ritorno, o.aeroporto_ritorno || o.destinazione, o.origine, o.compagnia_ritorno || o.compagnia, o.volo_ritorno, o.prezzo_ritorno, linkBack, 'Prenota il ritorno')}
  </div>
  <div class="card confronta">
    <h3>Altri orari e compagnie</h3>
    <p class="nota">Si apre la ricerca con le stesse date e gli stessi aeroporti: vedi tutti i voli e le compagnie, anche con scalo. Il nostro volo qui sopra è il più conveniente con orari comodi che abbiamo trovato.</p>
    <div class="bottoni"><a class="btn" href="${esc(linkConfronta)}" target="_blank" rel="sponsored noopener">Confronta su Kayak</a><a class="btn" href="${esc(kiwiVoli({ da: o.origine, a: dest, andata: o.andata, ritorno: o.ritorno, adulti: nAd, sub: `sito_${o.citta_slug}` }))}" target="_blank" rel="sponsored noopener">Cerca su Kiwi.com</a></div>
  </div>
  <div class="card">
    <h3>Bagagli</h3>
    <ul class="bagagli">
      <li class="si">✓ Borsa piccola sotto il sedile: inclusa</li>
      <li${o.trolley ? ' class="si"' : ''}>${o.trolley ? '✓ Trolley in cabina: incluso nel prezzo' : o.trolley === false ? 'Trolley in cabina: da aggiungere quando prenoti' : 'Trolley in cabina: controlla quando prenoti'}</li>
      <li>Valigia da stiva: da aggiungere se ti serve</li>
    </ul>
    <p class="nota">I bagagli in più si scelgono sul sito della compagnia durante la prenotazione, e costano di più se li aggiungi in aeroporto.</p>
  </div>
</section>

${haHotel ? `<section class="sezione" aria-labelledby="hotelTitle">
  <h2 id="hotelTitle">Dove dormire</h2>
  <div class="card">
    <div class="riga-testa"><h3>${esc(o.hotel || `Gli hotel di ${o.citta} per queste date`)}</h3>${linkHotel ? `<a class="btn primario" href="${esc(linkHotel)}" target="_blank" rel="sponsored noopener">${o.hotel ? 'Prenota l’hotel' : 'Cerca l’hotel'}</a>` : ''}</div>
    ${o.hotel_info ? `<p class="nota">${esc(o.hotel_info)}</p>` : ''}
    <p>${num(o.prezzo_hotel) != null ? `<b>${esc(euro(o.prezzo_hotel))}</b> a persona per ${esc(nightsWord(notti))}${o.hotel_fonte ? ` su ${esc(o.hotel_fonte)}` : ''}. ` : ''}Il pulsante apre Booking con date e persone già inserite: scegli la camera e prenoti lì.</p>
    ${conto.length > 1 ? `<table class="conto"><caption class="visually-hidden">Il conto a persona</caption><tbody>
      ${conto.map(([k, v]) => `<tr><td>${esc(k)}</td><td>${esc(euro(v))}</td></tr>`).join('')}
      <tr class="tot"><td>Totale a persona</td><td>${esc(euro(p))}</td></tr>
      ${n > 1 ? `<tr><td>Per ${n} persone</td><td>${esc(euro(p * n))}</td></tr>` : ''}
    </tbody></table>` : ''}
  </div>
</section>` : ''}

<section class="sezione" aria-labelledby="fareTitle">
  <div class="riga-testa"><h2 id="fareTitle">Cosa fare a ${esc(o.citta)}</h2><a class="link" href="${cityPath(o.citta_slug)}">Tutto su ${esc(o.citta)}</a></div>
  ${att.length || ris.length ? `<div class="card"><div class="due-colonne">
    ${att.length ? `<div><h3>Da vedere</h3>${luoghi(att, o.citta)}</div>` : ''}
    ${ris.length ? `<div><h3>Dove mangiare</h3>${luoghi(ris, o.citta)}</div>` : ''}
  </div><p class="nota">I posti con le recensioni migliori su Google. Toccane uno per aprirlo su Google Maps.</p></div>` : ''}
  ${x.citta && esperienze(x.citta.esperienze, o.citta, o.citta_slug) ? `<div class="card"><h3>Esperienze da prenotare</h3>${esperienze(x.citta.esperienze, o.citta, o.citta_slug)}</div>` : ''}
  ${x.citta && x.citta.guida && Object.keys(x.citta.guida).length ? `<div class="card"><h3>Prima di partire: la guida pratica di ${esc(o.citta)}</h3>${guidaPratica(x.citta.guida, o.citta)}</div>` : ''}
  <div class="card"><h3>Utili per il viaggio</h3>${servizi()}</div>
  <div class="card">
    <h3>🗺️ Il programma ${sameDay ? 'della giornata' : 'del weekend'}, ora per ora: gratis</h3>
    <p class="nota">Hai prenotato con i nostri link? Rispondi a qualche domanda (cosa ti piace, con chi viaggi, il tuo hotel): ti mandiamo su WhatsApp o per email il programma in PDF, di solito entro 2 giorni.</p>
    <div class="bottoni"><a class="btn primario" href="${guida}">Chiedi la guida gratis</a><a class="btn" href="${esc(linkEsperienze)}" target="_blank" rel="sponsored noopener">Tour ed esperienze a ${esc(o.citta)} su GetYourGuide</a></div>
  </div>
</section>

${altre.length ? `<section class="sezione" aria-labelledby="dateTitle">
  <div class="riga-testa"><h2 id="dateTitle">Altre date per ${esc(o.citta)}</h2><a class="link" href="/calendario?citta=${encodeURIComponent(o.citta_slug)}">Calendario prezzi</a></div>
  <div class="date">${altre.map((d) => `<a class="data" href="${offerPath(d.id)}"><span>${esc(fmtRange(d.andata, d.ritorno))}</span><strong>${esc(euro(price(d)))}</strong><small>${esc(tipo(d))}</small></a>`).join('')}</div>
</section>` : ''}

${x.similar.length ? `<section class="sezione" aria-labelledby="simTitle">
  <div class="riga-testa"><h2 id="simTitle">Stesse date, altre città</h2><a class="link" href="/offerte">Tutte le offerte</a></div>
  <div class="offerte-griglia">${x.similar.slice(0, 3).map((s) => card(s, { oggi, foto: x.fotoSimili.get(s.citta_slug) })).join('')}</div>
</section>` : ''}

${avvisiForm({ citta: o.citta, titolo: `Avvisami quando ${o.citta} costa meno` })}

<p class="nota">Hai un dubbio su questa offerta? <a href="${esc(WHATSAPP_CHAT)}?text=${encodeURIComponent(`Ciao, ho una domanda sull'offerta ${url}`)}" target="_blank" rel="noopener">Scrivici su WhatsApp</a>. Alcuni link sono affiliati: se prenoti da lì MondoVERSO riceve una piccola commissione, senza costi in più per te.</p>`;

  return page({ title, description: descr, path, image: foto, noindex: scaduta, jsonld: [jsonld, bc.jsonld], body, bodyClass: 'page-offer' });
}

function notFound() {
  return page({
    title: 'Offerta non trovata | MondoVERSO', description: 'Questa offerta non c’è più. Guarda le offerte di oggi.', path: '/offerte', noindex: true,
    body: empty('<strong>Questa offerta non c\'è più.</strong> I prezzi dei voli cambiano in fretta: l\'abbiamo tolta perché non era più valida. Le offerte di oggi sono state controllate stamattina.', '<a class="btn primario" href="/offerte">Le offerte di oggi</a> <a class="btn" href="/calendario">Calendario prezzi</a>'),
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
    fotoPerOfferte(similar.slice(0, 3), citta),
  ]);
  send(res, 200, offerPage(o, { foto, dates, similar, fotoSimili, citta: city[0] || null }));
}
