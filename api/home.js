/**
 * MondoVERSO: la pagina iniziale, generata dal server (/).
 * Prima le offerte: tabellone delle prossime partenze, ricerca, ultime offerte controllate, destinazioni.
 */
import {
  SITE, WHATSAPP, esc, euro, price, today, offerteValide, caricaCitta, fotoPerOfferte, perCitta, send, monthName,
} from './_offerte.js';
import { page, card, board, chips, avvisiForm, faq, faqJsonld, cityTile, waIcon, itemList, empty } from './_layout.js';

const DOMANDE = [
  ['Come trovate i prezzi?', 'Ogni mattina un nostro programma confronta i voli da Fiumicino e Ciampino su Google Voli, scarta gli orari scomodi (niente partenze all\'alba per un weekend) e tiene il prezzo più basso per ogni città. Quando possiamo, controlliamo anche il prezzo con il trolley in cabina, e lo scriviamo nell\'offerta.'],
  ['Il prezzo è a persona?', 'Sì. Il prezzo è sempre a persona, andata e ritorno. Nelle offerte volo + hotel comprende anche l\'hotel, diviso per il numero di persone indicato nell\'offerta.'],
  ['Prenoto da voi?', 'No: prenoti direttamente con la compagnia aerea e con l\'hotel, con i link dell\'offerta. Paghi il loro prezzo; per alcuni link riceviamo una piccola commissione, senza costi per te.'],
  ['Il prezzo può cambiare?', 'Sì, i voli low cost cambiano prezzo anche più volte al giorno. Su ogni offerta scriviamo quando l\'abbiamo controllata: più è recente, più è probabile che il prezzo sia ancora quello.'],
  ['Quando conviene prenotare un weekend?', 'Per i voli europei di solito tra 3 e 8 settimane prima. Il calendario prezzi mostra, per ogni città, i venerdì più economici dei prossimi mesi.'],
  ['Da quali aeroporti partono le offerte?', 'Da Roma Fiumicino e Roma Ciampino. Su ogni offerta trovi l\'aeroporto di partenza e di arrivo.'],
];

export default async function handler(req, res) {
  const oggi = today();
  const [offers, citta] = await Promise.all([offerteValide(), caricaCitta()]);
  const foto = await fotoPerOfferte(offers, citta);
  const prossime = offers.slice().sort((a, b) => (a.andata + (a.ora_andata || '')).localeCompare(b.andata + (b.ora_andata || ''))).filter((o, i, a) => a.findIndex((x) => x.citta_slug === o.citta_slug && x.formula === o.formula) === i).slice(0, 7);
  const nuove = offers.slice().sort((a, b) => String(b.pubblicata_il || '').localeCompare(String(a.pubblicata_il || '')) || price(a) - price(b)).slice(0, 12);
  const mete = perCitta(offers);
  const minimo = offers.length ? Math.min(...offers.map(price)) : null;
  const mesi = [...new Set(offers.map((o) => o.andata.slice(0, 7)))].sort();
  const inVista = new Set(nuove.map((o) => o.id));
  const affari = offers.filter((o) => (o.affare || o.livello_prezzo === 'basso') && !inVista.has(o.id)).slice(0, 4);

  const body = `
<section class="hero">
  <div class="wrap hero-grid">
    <div class="hero-text">
      <h1>Voli low cost da Roma, controllati ogni mattina</h1>
      <p class="lead">Weekend, gite in giornata e ponti da Fiumicino e Ciampino. ${offers.length ? `Oggi ${offers.length} offerte${minimo != null ? `, la più economica a ${esc(euro(minimo))} andata e ritorno` : ''}.` : 'Le offerte di oggi arrivano a breve.'}</p>
      <form class="search" action="/offerte" method="get" role="search" aria-label="Cerca un'offerta">
        <label><span>Dove</span><select name="citta"><option value="">Ovunque</option>${mete.slice().sort((a, b) => a.citta.localeCompare(b.citta, 'it')).map((o) => `<option value="${esc(o.citta_slug)}">${esc(o.citta)}</option>`).join('')}</select></label>
        <label><span>Quando</span><select name="mese"><option value="">Quando vuoi</option>${mesi.map((m) => `<option value="${m}">${esc(monthName(m))}</option>`).join('')}</select></label>
        <label><span>Tipo</span><select name="tipo"><option value="">Tutti</option><option value="weekend">Weekend</option><option value="gite-in-giornata">Gita in giornata</option><option value="ponti">Ponte</option></select></label>
        <label><span>Massimo</span><span class="input-euro"><input type="number" name="max" min="10" step="any" placeholder="100" inputmode="numeric"><span>€</span></span></label>
        <button class="btn btn-orange" type="submit">Cerca</button>
      </form>
      <p class="hero-links"><a href="/sorprendimi">Non sai dove andare? Sorprendimi</a><a href="/calendario">Calendario prezzi</a></p>
    </div>
    ${board(prossime)}
  </div>
</section>

<section class="section">
  <div class="wrap">
    ${chips(offers, oggi, null)}
    <div class="section-head"><h2>Le ultime offerte</h2><a class="link-more" href="/offerte">Vedi tutte${offers.length ? ` le ${offers.length}` : ''}</a></div>
    ${nuove.length ? `<div class="cards">${nuove.map((o) => card(o, { oggi, foto: foto.get(o.citta_slug) })).join('')}</div>`
      : empty('Il radar sta controllando i prezzi di oggi. Nel frattempo segui il canale WhatsApp: le offerte arrivano lì per prime.', `<a class="btn btn-wa" href="${esc(WHATSAPP)}" target="_blank" rel="noopener">${waIcon()}<span>Segui il canale</span></a>`)}
  </div>
</section>

${affari.length ? `<section class="section section-deal">
  <div class="wrap">
    <div class="section-head"><h2>Prezzi sotto il solito</h2><a class="link-more" href="/offerte/affari">Tutti gli affari</a></div>
    <p class="section-intro">Tratte che oggi costano meno di quanto costano di solito, secondo lo storico dei prezzi di Google Voli.</p>
    <div class="cards cards-4">${affari.map((o) => card(o, { oggi, foto: foto.get(o.citta_slug) })).join('')}</div>
  </div>
</section>` : ''}

${mete.length ? `<section class="section section-wash">
  <div class="wrap">
    <div class="section-head"><h2>Dove si vola da Roma</h2><a class="link-more" href="/destinazioni">Tutte le destinazioni</a></div>
    <div class="tiles">${mete.slice(0, 8).map((o) => cityTile(o, foto.get(o.citta_slug))).join('')}</div>
  </div>
</section>` : ''}

<section class="section">
  <div class="wrap tools">
    <a class="tool tool-cal" href="/calendario"><h2>Calendario prezzi</h2><p>I venerdì e i giorni più economici dei prossimi mesi, città per città.</p><span class="btn btn-ink">Apri il calendario</span></a>
    <a class="tool tool-surprise" href="/sorprendimi"><h2>Sorprendimi</h2><p>Dici quanto vuoi spendere, noi peschiamo la meta tra le offerte di oggi.</p><span class="btn btn-ink">Dove mi porti?</span></a>
    <a class="tool tool-guide" href="/guida"><h2>La guida del viaggio, gratis</h2><p>Hai prenotato con i nostri link? Ti prepariamo il programma ora per ora.</p><span class="btn btn-ink">Chiedi la guida</span></a>
  </div>
</section>

${avvisiForm()}

<section class="section">
  <div class="wrap narrow">
    <h2>Domande frequenti</h2>
    ${faq(DOMANDE)}
  </div>
</section>`;

  const descr = offers.length
    ? `${offers.length} offerte di voli low cost da Roma controllate oggi: weekend, gite in giornata e ponti${minimo != null ? ` da ${euro(minimo)} andata e ritorno` : ''}.`
    : 'Voli low cost da Roma per weekend, gite in giornata e ponti, controllati ogni mattina.';
  send(res, 200, page({
    title: 'MondoVERSO: voli low cost da Roma per weekend, gite in giornata e ponti',
    description: descr, path: '/', current: '', bodyClass: 'page-home',
    jsonld: [
      { '@context': 'https://schema.org', '@type': 'WebSite', name: 'MondoVERSO', url: `${SITE}/`, inLanguage: 'it-IT' },
      { '@context': 'https://schema.org', '@type': 'Organization', name: 'MondoVERSO', url: `${SITE}/`, logo: `${SITE}/logo-mondoverso.png`, sameAs: [WHATSAPP] },
      offers.length ? itemList(nuove) : null, faqJsonld(DOMANDE),
    ],
    body,
  }));
}
