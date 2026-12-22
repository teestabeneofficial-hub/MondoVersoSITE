/**
 * MondoVERSO: la pagina di una città, /voli/<città>.
 * "Voli low cost Roma – Valencia": offerte di oggi, calendario dei prossimi venerdì, cosa fare, domande frequenti.
 */
import {
  esc, euro, price, today, offerteValide, caricaCitta, caricaCalendario, fotoCitta, fotoPerOfferte, perCitta, send,
  fmtRange, offerPath, cityPath, weekday, googleFlights,
} from './_offerte.js';
import { page, card, avvisiForm, breadcrumbs, faq, faqJsonld, itemList, empty, cityTile } from './_layout.js';

const SLUG_OK = /^[a-z0-9][a-z0-9-]{0,60}$/;

// Le date del calendario della città: prima i prezzi controllati (offerte), poi quelli indicativi
function strip(offers, cal, formula) {
  const map = new Map();
  cal.filter((c) => c.formula === formula).forEach((c) => map.set(c.data, { data: c.data, ritorno: c.ritorno, prezzo: Number(c.prezzo), link: googleFlights(c.citta, c.data, c.ritorno), controllato: false }));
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
  return `<h3 class="strip-title">${esc(titolo)}</h3><div class="dates">${s.list.map((d) => `<a class="date${d.prezzo === s.min ? ' is-best' : ''}${d.controllato ? '' : ' is-hint'}" href="${esc(d.link)}"${d.controllato ? '' : ' target="_blank" rel="noopener"'}>
  <span>${esc(fmtRange(d.data, d.ritorno))}</span><strong>${esc(euro(d.prezzo))}</strong><small>${d.controllato ? 'controllato' : 'indicativo'}</small></a>`).join('')}</div>`;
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
      body: `<section class="section"><div class="wrap">${empty('Non abbiamo ancora offerte per questa città. Ecco dove si vola oggi da Roma.')}<div class="tiles">${mete.map((o) => cityTile(o, fm.get(o.citta_slug))).join('')}</div></div></section>`,
    }));
    return;
  }
  const paese = (c && c.paese) || (offers[0] && offers[0].paese) || (cal[0] && cal[0].paese) || '';
  const foto = await fotoCitta(nome, paese, (c && c.foto) || (offers[0] && offers[0].foto));
  const altre = perCitta(tutte.filter((o) => o.citta_slug !== slug)).slice(0, 4);
  const fotoAltre = await fotoPerOfferte(altre, citta);
  const minimo = offers.length ? Math.min(...offers.map((o) => Number(o.prezzo_volo) || price(o))) : null;
  const calMin = cal.length ? Math.min(...cal.map((x) => Number(x.prezzo))) : null;
  const piuBasso = [minimo, calMin].filter((v) => v != null);
  const prezzoMin = piuBasso.length ? Math.min(...piuBasso) : null;
  const compagnie = [...new Set(offers.flatMap((o) => [o.compagnia, o.compagnia_ritorno]).filter(Boolean))];
  const aeroporti = [...new Set(offers.map((o) => o.aeroporto_andata || o.destinazione).filter(Boolean))];
  const weekend = strip(offers, cal, 'ven'), gite = strip(offers, cal, 'giorno');
  const bestVen = weekend.list.find((d) => d.prezzo === weekend.min);
  const luoghi = [];
  offers.forEach((o) => (Array.isArray(o.attivita) ? o.attivita : []).forEach((p) => { if (!luoghi.some((l) => l.nome === p.nome)) luoghi.push(p); }));
  (c && Array.isArray(c.luoghi) ? c.luoghi : []).forEach((p) => { if (p && p.nome && !luoghi.some((l) => l.nome === p.nome)) luoghi.push(p); });
  const consigli = c && Array.isArray(c.consigli) ? c.consigli.filter(Boolean) : [];
  const path = cityPath(slug);
  const bc = breadcrumbs([['/', 'MondoVERSO'], ['/destinazioni', 'Destinazioni'], [path, `Voli Roma – ${nome}`]]);

  const domande = [
    [`Quanto costa un volo Roma – ${nome}?`, prezzoMin != null ? `Il prezzo più basso che abbiamo trovato per le prossime date è ${euro(prezzoMin)} a persona, andata e ritorno${bestVen ? `; il weekend più economico è quello di ${fmtRange(bestVen.data, bestVen.ritorno)}, a ${euro(bestVen.prezzo)}` : ''}. I prezzi cambiano ogni giorno: qui sopra trovi quelli controllati oggi.` : `In questo momento non abbiamo prezzi per ${nome}. Attiva un avviso: ti scriviamo quando troviamo un volo al prezzo che vuoi.`],
    compagnie.length ? [`Quali compagnie volano da Roma a ${nome}?`, `Nelle offerte di questi giorni: ${compagnie.join(', ')}.`] : null,
    aeroporti.length ? [`In quale aeroporto si arriva?`, `I voli delle nostre offerte atterrano a ${aeroporti.join(' e ')}. Gli orari di arrivo sono in ogni offerta.`] : null,
    [`Si può fare ${nome} in giornata?`, gite.list.length ? `Sì: ci sono voli che partono da Roma la mattina e tornano la sera, con almeno sei ore in città. Li trovi nel calendario delle gite in giornata qui sopra.` : `Dipende dagli orari dei voli: quando troviamo un volo di andata la mattina e uno di ritorno la sera dello stesso giorno, lo pubblichiamo tra le gite in giornata.`],
    [`Quando conviene prenotare?`, `Di solito tra 3 e 8 settimane prima. Il calendario mostra, venerdì per venerdì, i prezzi dei prossimi mesi: i prezzi "indicativi" vengono da Google Voli e vanno controllati, quelli "controllati" sono offerte che abbiamo verificato.`],
  ].filter(Boolean);

  const body = `
<section class="city-head">
  ${foto && foto.grande ? `<img src="${esc(foto.grande)}" alt="${esc(nome)}" fetchpriority="high" onerror="this.remove()">` : ''}
  <div class="wrap">
    ${bc.html}
    <h1>Voli low cost Roma – ${esc(nome)}</h1>
    <p class="lead">${c && c.intro ? esc(c.intro) : `${offers.length ? `${offers.length} ${offers.length === 1 ? 'offerta' : 'offerte'} controllate oggi` : 'Prezzi dei prossimi mesi'} per ${esc(nome)}${paese ? `, ${esc(paese)}` : ''}: weekend, gite in giornata e ponti da Fiumicino e Ciampino.`}</p>
    ${prezzoMin != null ? `<p class="city-price">Andata e ritorno da <strong>${esc(euro(prezzoMin))}</strong></p>` : ''}
  </div>
</section>

<section class="section">
  <div class="wrap">
    <div class="section-head"><h2>Le offerte di oggi per ${esc(nome)}</h2>${offers.length ? `<a class="link-more" href="/offerte?citta=${encodeURIComponent(slug)}">Filtra per mese e prezzo</a>` : ''}</div>
    ${offers.length ? `<div class="cards">${offers.map((o) => card(o, { oggi, foto })).join('')}</div>` : empty(`Oggi nessuna offerta controllata per ${esc(nome)}. Guarda i prezzi indicativi qui sotto, oppure attiva un avviso.`)}
  </div>
</section>

${weekend.list.length || gite.list.length ? `<section class="section section-wash" id="calendario">
  <div class="wrap">
    <div class="section-head"><h2>Calendario prezzi Roma – ${esc(nome)}</h2><a class="link-more" href="/calendario?citta=${encodeURIComponent(slug)}">Tutti i mesi</a></div>
    <p class="section-intro">Prezzo a persona, andata e ritorno. In arancione la data più economica. "Controllato" apre la nostra offerta, "indicativo" apre la ricerca su Google Voli per quella data.</p>
    ${stripHtml(weekend, 'Weekend, dal venerdì alla domenica')}
    ${stripHtml(gite, 'Gite in giornata')}
  </div>
</section>` : ''}

${luoghi.length || consigli.length ? `<section class="section">
  <div class="wrap">
    <div class="section-head"><h2>Cosa fare a ${esc(nome)}</h2><a class="link-more" href="/guida?citta=${encodeURIComponent(nome)}">Il programma ora per ora, gratis</a></div>
    <div class="two-cols">
      ${luoghi.length ? `<div><h3>Da vedere</h3><ul class="places">${luoghi.slice(0, 10).map((p) => `<li><a href="${esc(p.maps || `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(`${p.nome} ${nome}`)}`)}" target="_blank" rel="noopener">${esc(p.nome)}</a>${p.descrizione ? `<span>${esc(p.descrizione)}</span>` : p.voto ? `<span>${esc(String(p.voto).replace('.', ','))} su 5</span>` : ''}</li>`).join('')}</ul></div>` : ''}
      ${consigli.length ? `<div><h3>I nostri consigli</h3><ul class="tips">${consigli.slice(0, 8).map((t) => `<li>${esc(typeof t === 'string' ? t : t.testo || '')}</li>`).join('')}</ul></div>` : ''}
    </div>
  </div>
</section>` : ''}

<section class="section">
  <div class="wrap narrow">
    <h2>Domande su Roma – ${esc(nome)}</h2>
    ${faq(domande)}
    ${foto && foto.credito ? `<p class="fine-print">Foto: <a href="${esc(foto.pagina)}" target="_blank" rel="noopener">${esc(foto.credito)}</a>.</p>` : ''}
  </div>
</section>

${avvisiForm({ citta: nome, titolo: `Avvisami quando ${nome} costa meno` })}

${altre.length ? `<section class="section">
  <div class="wrap">
    <div class="section-head"><h2>Altre città da Roma</h2><a class="link-more" href="/destinazioni">Tutte le destinazioni</a></div>
    <div class="tiles">${altre.map((o) => cityTile(o, fotoAltre.get(o.citta_slug))).join('')}</div>
  </div>
</section>` : ''}`;

  send(res, 200, page({
    title: `Voli low cost Roma – ${nome}${prezzoMin != null ? ` da ${euro(prezzoMin)} andata e ritorno` : ''} | MondoVERSO`,
    description: `${prezzoMin != null ? `Voli da Roma a ${nome} da ${euro(prezzoMin)} andata e ritorno. ` : ''}Offerte controllate oggi, calendario dei prezzi dei prossimi venerdì e gite in giornata da Fiumicino e Ciampino.`,
    path, image: foto && foto.grande, current: 'destinazioni', bodyClass: 'page-city',
    jsonld: [bc.jsonld, faqJsonld(domande), offers.length ? itemList(offers) : null],
    body,
  }));
}
