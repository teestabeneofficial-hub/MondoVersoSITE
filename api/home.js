/**
 * MondoVERSO: la pagina iniziale (/).
 * Prima spiega cos'è MondoVERSO e come si usa in tre passi, poi fa scegliere il tipo di viaggio,
 * poi mostra le offerte. Stile della Bacheca: schede bianche su azzurro chiaro.
 */
import { KIWI } from './_affiliati.js';
import {
  SITE, WHATSAPP, WHATSAPP_CHAT, INSTAGRAM, esc, euro, price, today, offerteValide, caricaCitta, fotoPerOfferte, perCitta, send, monthName, RACCOLTE, caricaPonti,
} from './_offerte.js';
import { page, card, board, avvisiForm, faq, faqJsonld, cityTile, waIcon, itemList, empty } from './_layout.js';

const DOMANDE = [
  ['Cos\'è MondoVERSO?', 'La vetrina di Andrea, travel designer a Roma: qui trovi le stesse offerte che pubblico sul canale WhatsApp e su Instagram. Proposte della settimana con volo e hotel, last minute, offerte lampo e ponti, tutte da Fiumicino e Ciampino con orari comodi.'],
  ['Prenoto da voi?', 'No. Su ogni offerta trovi i pulsanti per prenotare: si apre il sito della compagnia aerea (o di Booking per l\'hotel) con date e passeggeri già inseriti. Prenoti e paghi lì, come faresti da solo. Noi non vediamo i tuoi dati di pagamento.'],
  ['Il prezzo è a persona?', 'Sì, sempre a persona e andata e ritorno. Nelle offerte volo + hotel comprende anche l\'hotel, diviso per il numero di persone indicato nell\'offerta.'],
  ['Il prezzo può cambiare?', 'Sì, i voli low cost cambiano prezzo anche più volte al giorno. Su ogni offerta scriviamo quando l\'abbiamo controllata: più è recente, più è probabile che il prezzo sia ancora quello.'],
  ['Quanto costa usare MondoVERSO?', 'Niente. Alcuni link (per esempio quelli degli hotel) sono affiliati: se prenoti da lì, il sito partner ci riconosce una piccola commissione. Tu paghi lo stesso prezzo. Se preferisci che prenoti io per te, ti chiedo un piccolo servizio, sempre detto prima.'],
  ['Queste offerte non le trovo da solo su Skyscanner?', 'Il volo sì, se hai tempo di cercarlo ogni giorno. Noi scartiamo gli orari scomodi, uniamo volo e hotel quando conviene e ti diamo i link pronti, con le date già inserite.'],
  ['Come vengo a sapere delle nuove offerte?', 'Il modo più veloce è il canale WhatsApp: un messaggio al mattino con le offerte migliori. Su Instagram trovi idee di viaggio e reel. Oppure attiva un avviso di prezzo per la città che ti interessa: ti scriviamo noi quando scende.'],
];

export default async function handler(req, res) {
  const oggi = today();
  const [offers, citta, ponti] = await Promise.all([offerteValide(), caricaCitta(), caricaPonti().catch(() => [])]);
  const festePonti = new Set(ponti.map((r) => r.data)).size;
  const foto = await fotoPerOfferte(offers, citta);
  const prossime = offers.slice().sort((a, b) => (a.andata + (a.ora_andata || '')).localeCompare(b.andata + (b.ora_andata || ''))).filter((o, i, a) => a.findIndex((x) => x.citta_slug === o.citta_slug && x.formula === o.formula) === i).slice(0, 6);
  const nuove = offers.slice().sort((a, b) => String(b.pubblicata_il || '').localeCompare(String(a.pubblicata_il || '')) || price(a) - price(b)).slice(0, 9);
  const mete = perCitta(offers);
  const minimo = offers.length ? Math.min(...offers.map(price)) : null;
  const mesi = [...new Set(offers.map((o) => o.andata.slice(0, 7)))].sort();
  const quante = (slug) => offers.filter((o) => RACCOLTE.find((r) => r.slug === slug).test(o, oggi)).length;
  const conta = (n) => (n ? `${n} ${n === 1 ? 'offerta' : 'offerte'} oggi` : 'nessuna offerta oggi');

  const body = `
<section class="benvenuto">
  <div class="card">
    <h1>Viaggi low cost da Roma, già controllati per te</h1>
    <p class="lead">Le offerte di MondoVERSO da Fiumicino e Ciampino: le proposte della settimana, i last minute, le offerte lampo e i ponti, con volo e hotel già controllati. ${offers.length ? `Oggi ci sono <b>${offers.length} offerte</b>${minimo != null ? `, la più economica a <b>${esc(euro(minimo))}</b> andata e ritorno` : ''}.` : 'Le offerte di oggi arrivano a breve.'}</p>
    <ol class="tre-passi">
      <li><b>Scegli un'offerta</b>Ogni offerta ha date, orari dei voli e prezzo a persona.</li>
      <li><b>Prenota con i nostri link</b>Si apre il sito della compagnia aerea con date e persone già inserite. Paghi lì.</li>
      <li><b>Chiedi la guida gratis</b>Ti mandiamo su WhatsApp il programma del viaggio, ora per ora.</li>
    </ol>
    <div class="bottoni"><a class="btn primario btn-grande" href="/offerte">Guarda le offerte di oggi</a><a class="btn btn-grande" href="/come-funziona">Come funziona</a></div>
  </div>
  ${board(prossime) || `<div class="vuoto"><p>Il radar sta cercando le offerte di oggi. Segui il canale WhatsApp: le offerte arrivano lì per prime.</p><div class="bottoni"><a class="btn btn-wa" href="${esc(WHATSAPP)}" target="_blank" rel="noopener">${waIcon()}<span>Segui il canale</span></a></div></div>`}
</section>

<section class="sezione" aria-labelledby="sceltaTitle">
  <h2 id="sceltaTitle">Che viaggio cerchi?</h2>
  <div class="scelte">
    <a class="scelta" href="/offerte/proposte"><span class="ico" aria-hidden="true">🧳</span><b>Le proposte della settimana</b><span>Weekend con volo serale e hotel in centro, scelti ogni lunedì.</span><span class="quante">${conta(quante('proposte'))}</span></a>
    <a class="scelta" href="/offerte/last-minute"><span class="ico" aria-hidden="true">⚡</span><b>Last minute</b><span>Voli diretti per questo weekend.</span><span class="quante">${conta(quante('last-minute'))}</span></a>
    <a class="scelta" href="/offerte/lampo"><span class="ico" aria-hidden="true">🔥</span><b>Offerte lampo</b><span>Weekend sotto il prezzo abituale.</span><span class="quante">${conta(quante('lampo'))}</span></a>
    <a class="scelta" href="/offerte/ponti"><span class="ico" aria-hidden="true">🎉</span><b>Ponti e festività</b><span>Le mete più economiche per ogni festa.</span><span class="quante">${quante('ponti') ? conta(quante('ponti')) : festePonti ? `${festePonti} ${festePonti === 1 ? 'festa' : 'feste'} con i prezzi` : 'in arrivo'}</span></a>
  </div>
</section>

<section class="card" aria-labelledby="cercaTitle">
  <div><h2 id="cercaTitle">Cerca tra le offerte</h2><p class="nota">Scegli la città, il mese o quanto vuoi spendere: ti mostriamo solo le offerte che vanno bene. Puoi lasciare vuoti i campi che non ti interessano.</p></div>
  <form class="cerca search" action="/offerte" method="get" role="search">
    <label class="campo">Dove<select name="citta"><option value="">Ovunque</option>${mete.slice().sort((a, b) => a.citta.localeCompare(b.citta, 'it')).map((o) => `<option value="${esc(o.citta_slug)}">${esc(o.citta)}</option>`).join('')}</select></label>
    <label class="campo">Quando<select name="mese"><option value="">Qualsiasi mese</option>${mesi.map((m) => `<option value="${m}">${esc(monthName(m))}</option>`).join('')}</select></label>
    <label class="campo">Tipo di viaggio<select name="tipo"><option value="">Tutte</option><option value="proposte">Proposte della settimana</option><option value="last-minute">Last minute</option><option value="lampo">Offerte lampo</option><option value="ponti">Ponti</option></select></label>
    <label class="campo">Spesa massima<span class="input-euro"><input type="number" name="max" min="10" step="any" placeholder="100" inputmode="numeric"><span>€</span></span></label>
    <button class="btn primario btn-grande" type="submit">Mostra le offerte</button>
  </form>
</section>

<section class="sezione" aria-labelledby="nuoveTitle">
  <div class="riga-testa"><h2 id="nuoveTitle">Le ultime offerte controllate</h2><a class="link" href="/offerte">Vedi tutte${offers.length ? ` le ${offers.length}` : ''}</a></div>
  <p class="nota">Le più recenti per prime. Tocca "Vedi l'offerta" per gli orari dei voli, i link per prenotare e cosa fare in città. Con il cuore la salvi e la ritrovi dopo, in alto a destra.</p>
  ${nuove.length ? `<div class="offerte-griglia">${nuove.map((o) => card(o, { oggi, foto: foto.get(o.citta_slug) })).join('')}</div>`
    : empty('Il radar sta controllando i prezzi di oggi: le prime offerte compaiono qui in mattinata. Intanto puoi seguire il canale WhatsApp, dove arrivano per prime.', `<a class="btn btn-wa" href="${esc(WHATSAPP)}" target="_blank" rel="noopener">${waIcon()}<span>Segui il canale</span></a>`)}
</section>

${mete.length ? `<section class="sezione" aria-labelledby="meteTitle">
  <div class="riga-testa"><h2 id="meteTitle">Dove si vola da Roma</h2><a class="link" href="/destinazioni">Tutte le destinazioni</a></div>
  <p class="nota">Il prezzo più basso di oggi per ogni città. Tocca una città per vedere tutte le date e il calendario dei prezzi.</p>
  <div class="mete-griglia">${mete.slice(0, 8).map((o) => cityTile(o, foto.get(o.citta_slug))).join('')}</div>
</section>` : ''}

<section class="sezione" aria-labelledby="strumentiTitle">
  <h2 id="strumentiTitle">Altri modi per trovare il viaggio giusto</h2>
  <div class="strumenti">
    <a class="card strumento" href="/sorprendimi"><span class="ico" aria-hidden="true">🎲</span><h3>Sorprendimi</h3><p class="nota">Dici quanto vuoi spendere e quando: peschiamo a caso una meta tra le offerte di oggi. Scopri dove vai solo quando premi il pulsante.</p><span class="btn">Dove mi porti?</span></a>
    <a class="card strumento" href="${KIWI}" target="_blank" rel="sponsored noopener"><span class="ico" aria-hidden="true">✈️</span><h3>Altri voli da Roma su Kiwi.com</h3><p class="nota">Cerchi una meta che non è tra le nostre offerte? Su Kiwi.com trovi le tariffe scontate da Roma, anche con voli di compagnie diverse. Link affiliato.</p><span class="btn">Cerca su Kiwi.com</span></a>
    <a class="card strumento" href="/guida"><span class="ico" aria-hidden="true">🗺️</span><h3>La guida del viaggio, gratis</h3><p class="nota">Hai prenotato con i nostri link? Rispondi a qualche domanda e ti mandiamo su WhatsApp il programma ora per ora.</p><span class="btn">Chiedi la guida</span></a>
  </div>
</section>

${avvisiForm()}

<section class="card chi" aria-labelledby="chiTitle">
  <img src="/assets/andrea.jpg" alt="Andrea in viaggio" width="96" height="96" loading="lazy">
  <div>
    <h2 id="chiTitle">Chi c'è dietro</h2>
    <p><b>Sono Andrea</b>, travel designer a Roma. Il radar l'ho costruito per trovare i viaggi che si possono fare davvero, partendo il venerdì dopo il lavoro.</p>
    <p class="nota"><b>Come guadagno, detto chiaro:</b> il sito è gratis e prenoti da solo con i link. Se preferisci, prenoto io per te e mi paghi un piccolo servizio, sempre detto prima. Nessun costo nascosto sui prezzi che vedi.</p>
    <div class="bottoni"><a class="btn btn-wa" href="${esc(WHATSAPP_CHAT)}" target="_blank" rel="noopener">${waIcon()}<span>Scrivimi su WhatsApp</span></a></div>
  </div>
</section>

<section class="card" aria-labelledby="faqTitle">
  <h2 id="faqTitle">Domande frequenti</h2>
  ${faq(DOMANDE)}
</section>`;

  const descr = offers.length
    ? `${offers.length} offerte di viaggio low cost da Roma: proposte della settimana, last minute, offerte lampo e ponti${minimo != null ? ` da ${euro(minimo)} andata e ritorno` : ''}.`
    : 'Viaggi low cost da Roma: proposte della settimana con volo e hotel, last minute, offerte lampo e ponti.';
  send(res, 200, page({
    title: 'MondoVERSO: viaggi low cost da Roma, weekend con volo e hotel',
    description: descr, path: '/', current: 'home', bodyClass: 'page-home',
    jsonld: [
      { '@context': 'https://schema.org', '@type': 'WebSite', name: 'MondoVERSO', url: `${SITE}/`, inLanguage: 'it-IT' },
      { '@context': 'https://schema.org', '@type': 'Organization', name: 'MondoVERSO', url: `${SITE}/`, logo: `${SITE}/logo-mondoverso.png`, sameAs: [WHATSAPP, INSTAGRAM] },
      offers.length ? itemList(nuove) : null, faqJsonld(DOMANDE),
    ],
    body,
  }));
}
