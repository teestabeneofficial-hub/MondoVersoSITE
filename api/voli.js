/**
 * MondoVERSO: la pagina di una città, /voli/<città>.
 * "Voli low cost Roma – Valencia": offerte di oggi, calendario dei prossimi venerdì, cosa fare, domande frequenti.
 */
import {
  esc, euro, price, today, offerteValide, caricaCitta, caricaCalendario, fotoCitta, fotoPerOfferte, perCitta, send,
  fmtRange, offerPath, cityPath, weekday, googleFlights,
} from './_offerte.js';
import { cercaHotel, cercaEsperienze, campagna } from './_affiliati.js';
import { page, card, avvisiForm, breadcrumbs, faq, faqJsonld, itemList, empty, cityTile, come, esperienze, guidaPratica } from './_layout.js';

const SLUG_OK = /^[a-z0-9][a-z0-9-]{0,60}$/;

// Le date del calendario della città: prima i prezzi controllati (offerte), poi quelli indicativi
function strip(offers, cal, formula) {
  const map = new Map();
  cal.filter((c) => c.formula === formula).forEach((c) => map.set(c.data, { data: c.data, ritorno: c.ritorno, prezzo: Number(c.prezzo), link: googleFlights(c.citta, c.data, c.ritorno, c.origine, c.paese), controllato: false }));
  offers.filter((o) => (formula === 'giorno' ? o.formula === 'giorno' : o.formula !== 'giorno' && weekday(o.andata) === 5)).forEach((o) => {
    const x = map.get(o.andata);
    const pv = Number(o.prezzo_volo) || price(o);
    if (!x || !x.controllato || pv < x.prezzo) map.set(o.andata, { data: o.andata, ritorno: o.ritorno, prezzo: pv, link: offerPath(o.id), controllato: true });
  });
  const list = [...map.values()].sort((a, b) => a.data.localeCompare(b.data)).slice(0, formula === 'giorno' ? 40 : 16);
  const min = list.length ? Math.min(...list.map((d) => d.prezzo)) : 0;
  return { list, min };
}
function stripHtml(s, titolo) {
  if (!s.list.length) return '';
  return `<h3>${esc(titolo)}</h3><div class="date">${s.list.map((d) => `<a class="data${d.prezzo === s.min ? ' migliore' : ''}${d.controllato ? '' : ' indicativo'}" href="${esc(d.link)}"${d.controllato ? '' : ' target="_blank" rel="noopener"'}>
  <span>${esc(fmtRange(d.data, d.ritorno))}</span><strong>${esc(euro(d.prezzo))}</strong><small>${d.controllato ? 'apre la nostra offerta' : 'da controllare su Google'}</small></a>`).join('')}</div>`;
}

export default async function handler(req, res) {
  const slug = String((req.query && req.query.slug) || '').toLowerCase();
  const oggi = today();
  const [tutte, citta, cal] = SLUG_OK.test(slug)
    ? await Promise.all([offerteValide(), caricaCitta(), caricaCalendario(`&citta_slug=eq.${encodeURIComponent(slug)}`)])
    : [[], [], []];
  const offers = tutte.filter((o) => o.citta_slug === slug);
  const c = citta.find((x) => x.slug === slug);
  const nome = (c && c.nome) || (offers[0] && offers[0].citta) || (cal[0] && cal[0].citta);
  if (!nome) {
    const mete = perCitta(tutte).slice(0, 8);
    const fm = await fotoPerOfferte(mete, citta);
    send(res, 404, page({
      title: 'Destinazione non trovata | MondoVERSO', description: 'Non abbiamo ancora offerte per questa città.', path: '/destinazioni', noindex: true,
      body: `${empty('Non abbiamo ancora offerte per questa città. Ecco dove si vola oggi da Roma.')}<div class="mete-griglia">${mete.map((o) => cityTile(o, fm.get(o.citta_slug))).join('')}</div>`,
    }));
    return;
  }
  const paese = (c && c.paese) || (offers[0] && offers[0].paese) || (cal[0] && cal[0].paese) || '';
  const foto = await fotoCitta(nome, paese, (c && c.foto) || (offers[0] && offers[0].foto));
  const altre = perCitta(tutte.filter((o) => o.citta_slug !== slug)).slice(0, 4);
  const fotoAltre = await fotoPerOfferte(altre, citta);
  const minimo = offers.length ? Math.min(...offers.map((o) => Number(o.prezzo_volo) || price(o))) : null;
  const calMin = cal.length ? Math.min(...cal.map((x) => Number(x.prezzo))) : null;
  const valori = [minimo, calMin].filter((v) => v != null);
  const prezzoMin = valori.length ? Math.min(...valori) : null;
  const compagnie = [...new Set(offers.flatMap((o) => [o.compagnia, o.compagnia_ritorno]).filter(Boolean))];
  const aeroporti = [...new Set(offers.map((o) => o.aeroporto_andata || o.destinazione).filter(Boolean))];
  const weekend = strip(offers, cal, 'ven'), gite = strip(offers, cal, 'giorno');
  const bestVen = weekend.list.find((d) => d.prezzo === weekend.min);
  const posti = [];
  offers.forEach((o) => (Array.isArray(o.attivita) ? o.attivita : []).forEach((p) => { if (!posti.some((l) => l.nome === p.nome)) posti.push(p); }));
  (c && Array.isArray(c.luoghi) ? c.luoghi : []).forEach((p) => { if (p && p.nome && !posti.some((l) => l.nome === p.nome)) posti.push(p); });
  const consigli = c && Array.isArray(c.consigli) ? c.consigli.filter(Boolean) : [];
  const path = cityPath(slug);
  const bc = breadcrumbs([['/', 'Home'], ['/destinazioni', 'Destinazioni'], [path, `Voli Roma – ${nome}`]]);

  const domande = [
    [`Quanto costa un volo Roma – ${nome}?`, prezzoMin != null ? `Il prezzo più basso che abbiamo trovato per le prossime date è ${euro(prezzoMin)} a persona, andata e ritorno${bestVen ? `; il weekend più economico è quello di ${fmtRange(bestVen.data, bestVen.ritorno)}, a ${euro(bestVen.prezzo)}` : ''}. I prezzi cambiano ogni giorno: qui sopra trovi quelli di oggi.` : `In questo momento non abbiamo prezzi per ${nome}. Attiva un avviso: ti scriviamo quando troviamo un volo al prezzo che vuoi.`],
    compagnie.length ? [`Quali compagnie volano da Roma a ${nome}?`, `Nelle offerte di questi giorni: ${compagnie.join(', ')}.`] : null,
    aeroporti.length ? ['In quale aeroporto si arriva?', `I voli delle nostre offerte atterrano a ${aeroporti.join(' e ')}. Gli orari di arrivo sono in ogni offerta.`] : null,
    [`Si può fare ${nome} in giornata?`, gite.list.length ? 'Sì: ci sono voli che partono da Roma la mattina e tornano la sera, con almeno sei ore in città. Li trovi nel calendario delle gite in giornata qui sopra.' : 'Dipende dagli orari dei voli: quando troviamo un volo di andata la mattina e uno di ritorno la sera dello stesso giorno, lo pubblichiamo tra le gite in giornata.'],
    ['Quando conviene prenotare?', 'Di solito tra 3 e 8 settimane prima. Nel calendario qui sopra vedi venerdì per venerdì i prezzi dei prossimi mesi.'],
  ].filter(Boolean);

  const body = `
${bc.html}
<section class="card citta-testa">
  <div class="copertina">${foto && foto.grande ? `<img src="${esc(foto.grande)}" alt="${esc(nome)}" fetchpriority="high" onerror="this.remove()">` : ''}</div>
  <div class="info">
    <h1>Voli low cost Roma – ${esc(nome)}</h1>
    <p class="lead">${c && c.intro ? esc(c.intro) : `Tutto quello che serve per partire da Roma verso ${esc(nome)}${paese ? `, ${esc(paese)}` : ''}: le offerte controllate oggi, i prezzi dei prossimi mesi e cosa fare in città.`}</p>
    ${prezzoMin != null ? `<p class="da">Volo andata e ritorno da <b>${esc(euro(prezzoMin))}</b></p>` : ''}
    ${come([['Guarda le offerte di oggi', 'Sono voli controllati da noi, con orari comodi e i link per prenotare.'], ['Oppure scegli una data dal calendario', 'Se le date delle offerte non vanno bene, nel calendario vedi i prezzi dei prossimi venerdì.'], ['Attiva un avviso', 'Se il prezzo non ti convince, dicci quanto vuoi spendere: ti scriviamo quando scende.']], 'Come usare questa pagina')}
  </div>
</section>

<section class="sezione" aria-labelledby="offTitle">
  <div class="riga-testa"><h2 id="offTitle">Le offerte di oggi per ${esc(nome)}</h2>${offers.length > 3 ? `<a class="link" href="/offerte?citta=${encodeURIComponent(slug)}">Filtra per mese e prezzo</a>` : ''}</div>
  ${offers.length ? `<div class="offerte-griglia">${offers.map((o) => card(o, { oggi, foto })).join('')}</div>` : empty(`Oggi non ci sono offerte controllate per ${esc(nome)}. Guarda i prezzi dei prossimi mesi qui sotto, oppure attiva un avviso: ti scriviamo quando il prezzo scende.`)}
</section>

${weekend.list.length || gite.list.length ? `<section class="card" id="calendario" aria-labelledby="calTitle">
  <div class="riga-testa"><h2 id="calTitle">Quando costa meno andare a ${esc(nome)}</h2><a class="link" href="/calendario?citta=${encodeURIComponent(slug)}">Tutti i mesi</a></div>
  <p class="nota">Prezzo del volo a persona, andata e ritorno. In arancione la data più economica. Le date con il bordo pieno aprono una nostra offerta; quelle con il bordo tratteggiato aprono la ricerca su Kayak: il prezzo è indicativo e va controllato.</p>
  ${stripHtml(weekend, 'Weekend, dal venerdì alla domenica')}
  ${stripHtml(gite, 'Gite in giornata')}
</section>` : ''}

${posti.length || consigli.length ? `<section class="card" aria-labelledby="fareTitle">
  <div class="riga-testa"><h2 id="fareTitle">Cosa fare a ${esc(nome)}</h2><a class="link" href="/guida?citta=${encodeURIComponent(nome)}">Il programma ora per ora, gratis</a></div>
  <div class="due-colonne">
    ${posti.length ? `<div><h3>Da vedere</h3><ul class="luoghi">${posti.slice(0, 10).map((p) => `<li><a href="${esc(p.maps || `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(`${p.nome} ${nome}`)}`)}" target="_blank" rel="noopener">${esc(p.nome)}</a>${p.descrizione ? `<span>${esc(p.descrizione)}</span>` : p.voto ? `<span>${esc(String(p.voto).replace('.', ','))} su 5 su Google</span>` : ''}</li>`).join('')}</ul></div>` : ''}
    ${consigli.length ? `<div><h3>I nostri consigli</h3><ul class="luoghi">${consigli.slice(0, 8).map((t) => `<li>${esc(typeof t === 'string' ? t : t.testo || '')}</li>`).join('')}</ul></div>` : ''}
  </div>
</section>` : ''}

<section class="card" aria-labelledby="dormireTitle"><h2 id="dormireTitle">Dove dormire e cosa prenotare a ${esc(nome)}</h2>
  <p class="nota">Cerca hotel e appartamenti su Booking, oppure tour, musei ed esperienze su GetYourGuide. Scegli le date sul sito e prenoti lì.</p>
  <div class="bottoni"><a class="btn primario" href="${esc(cercaHotel({ citta: nome, paese: c && c.paese, camp: campagna('sito', slug, 'cerca_hotel') }))}" target="_blank" rel="sponsored noopener">Cerca hotel a ${esc(nome)}</a><a class="btn" href="${esc(cercaEsperienze({ citta: nome, paese: c && c.paese, camp: campagna('sito', slug, 'esperienze') }))}" target="_blank" rel="sponsored noopener">Tour ed esperienze</a></div>
</section>

${c && esperienze(c.esperienze, nome, slug) ? `<section class="card" aria-labelledby="espTitle"><h2 id="espTitle">Esperienze da prenotare a ${esc(nome)}</h2>${esperienze(c.esperienze, nome, slug)}</section>` : ''}

${c && c.guida && Object.keys(c.guida).length ? `<section class="card" aria-labelledby="guidaTitle"><h2 id="guidaTitle">Guida pratica: ${esc(nome)} per chi parte da Roma</h2><p class="nota">Documenti, come arrivare in centro dall'aeroporto, trasporti, soldi e i consigli per non sbagliare. Tocca una voce per aprirla.</p>${guidaPratica(c.guida, nome)}</section>` : ''}

<section class="card" aria-labelledby="faqTitle">
  <h2 id="faqTitle">Domande su Roma – ${esc(nome)}</h2>
  ${faq(domande)}
</section>

${avvisiForm({ citta: nome, titolo: `Avvisami quando ${nome} costa meno` })}

${altre.length ? `<section class="sezione" aria-labelledby="altreTitle">
  <div class="riga-testa"><h2 id="altreTitle">Altre città da Roma</h2><a class="link" href="/destinazioni">Tutte le destinazioni</a></div>
  <div class="mete-griglia">${altre.map((o) => cityTile(o, fotoAltre.get(o.citta_slug))).join('')}</div>
</section>` : ''}`;

  send(res, 200, page({
    title: `Voli low cost Roma – ${nome}${prezzoMin != null ? ` da ${euro(prezzoMin)} andata e ritorno` : ''} | MondoVERSO`,
    description: `${prezzoMin != null ? `Voli da Roma a ${nome} da ${euro(prezzoMin)} andata e ritorno. ` : ''}Offerte controllate oggi, calendario dei prezzi dei prossimi venerdì e gite in giornata da Fiumicino e Ciampino.`,
    path, image: foto && foto.grande, current: 'destinazioni', bodyClass: 'page-city',
    jsonld: [bc.jsonld, faqJsonld(domande), offers.length ? itemList(offers) : null],
    body,
  }));
}
