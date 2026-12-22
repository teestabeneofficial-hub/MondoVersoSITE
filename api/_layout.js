/**
 * MondoVERSO: la cornice di tutte le pagine (testata, menu, piè di pagina) e i pezzi ripetuti
 * (scheda dell'offerta, prossime partenze, spiegazioni, modulo degli avvisi, domande frequenti).
 * Stile della Bacheca MondoVERSO: azzurro chiaro, schede bianche con la foto in alto, Open Sans, pulsanti arancioni.
 * La usano le funzioni in api/ e lo script tools/statiche.mjs che rigenera le pagine fisse.
 */
import { affiliato, campagna, fornitore, SERVIZI } from './_affiliati.js';
import {
  SITE, SUPABASE_URL, WHATSAPP, WHATSAPP_CHAT, INSTAGRAM, EMAIL, esc, euro, price, priceNote, offerPath, cityPath, formula, fmtRange, fmtDay,
  nightsWord, relTime, isLastMinute, isDeal, sconto, num, RACCOLTE, statoTipi,
} from './_offerte.js';
import { cercaVoli, kiwiVoli } from './_affiliati.js';

export const VERSIONE_ASSET = '20261222h';
// Stay22: trasforma da solo i link a Booking, Expedia, Hotels.com, Agoda, Trip.com, Vrbo e GetYourGuide in link affiliati
const STAY22_ID = process.env.STAY22_LMA_ID || '6b2a68383af9d2595591dac6';

const MENU = [
  ['/', 'Home', 'home'],
  ['/offerte', 'Tutte le offerte', 'offerte'],
  ['/offerte/proposte', 'Proposte', 'proposte'],
  ['/offerte/last-minute', 'Last minute', 'last-minute'],
  ['/offerte/lampo', 'Lampo', 'lampo'],
  ['/offerte/ponti', 'Ponti', 'ponti'],
  ['/destinazioni', 'Destinazioni', 'destinazioni'],
  ['/come-funziona', 'Come funziona', 'come-funziona'],
];

export function page({ title, description, path = '/', image, jsonld, noindex, body, current = '', bodyClass = '' }) {
  const url = `${SITE}${path}`;
  const img = image && /^https?:\/\//.test(image) ? image : `${SITE}/og-image.jpg`;
  const ld = [].concat(jsonld || []).filter(Boolean);
  return `<!DOCTYPE html>
<html lang="it">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover">
<title>${esc(title)}</title>
<meta name="description" content="${esc(description)}">
${noindex ? '<meta name="robots" content="noindex, follow">' : '<meta name="robots" content="index, follow, max-image-preview:large">'}
<link rel="canonical" href="${esc(url)}">
<link rel="icon" href="/favicon.ico" sizes="any">
<link rel="icon" type="image/png" sizes="32x32" href="/favicon-32.png">
<link rel="apple-touch-icon" href="/apple-touch-icon.png">
<link rel="manifest" href="/site.webmanifest">
<link rel="alternate" type="application/rss+xml" title="Offerte MondoVERSO" href="/feed.xml">
<meta name="theme-color" content="#3cb4fc">
<meta property="og:type" content="website">
<meta property="og:site_name" content="MondoVERSO">
<meta property="og:locale" content="it_IT">
<meta property="og:title" content="${esc(title)}">
<meta property="og:description" content="${esc(description)}">
<meta property="og:url" content="${esc(url)}">
<meta property="og:image" content="${esc(img)}">
<meta name="twitter:card" content="summary_large_image">
<meta name="twitter:title" content="${esc(title)}">
<meta name="twitter:description" content="${esc(description)}">
<meta name="twitter:image" content="${esc(img)}">
<link rel="preconnect" href="https://fonts.googleapis.com">
<link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
<link href="https://fonts.googleapis.com/css2?family=Open+Sans:wght@400;600;700;800&display=swap" rel="stylesheet">
<link rel="stylesheet" href="/assets/mv.css?v=${VERSIONE_ASSET}">
${ld.map((j) => `<script type="application/ld+json">${JSON.stringify(j).replace(/</g, '\\u003c')}</script>`).join('\n')}
${STAY22_ID ? `<script>(function (s, t, a, y, twenty, two) { s.Stay22 = s.Stay22 || {}; s.Stay22.params = { lmaID: '${STAY22_ID}' }; twenty = t.createElement(a); two = t.getElementsByTagName(a)[0]; twenty.async = 1; twenty.src = y; two.parentNode.insertBefore(twenty, two); })(window, document, 'script', 'https://lma.stay22.com/letmeallez.js');</script>` : ''}
</head>
<body class="${esc(bodyClass)}" data-sb="${esc(SUPABASE_URL)}">
<a class="skip" href="#main">Vai al contenuto</a>
${header(current)}
<main id="main" class="wrap">
${body}
</main>
${footer()}
<div class="toast" id="toast" role="status" aria-live="polite" hidden></div>
<script src="/assets/mv.js?v=${VERSIONE_ASSET}" defer></script>
</body>
</html>`;
}

export function waIcon() {
  return '<svg viewBox="0 0 24 24" width="18" height="18" aria-hidden="true"><path fill="currentColor" d="M12 2a10 10 0 0 0-8.6 15.1L2 22l5-1.3A10 10 0 1 0 12 2zm0 18.2a8.2 8.2 0 0 1-4.2-1.2l-.3-.2-3 .8.8-2.9-.2-.3A8.2 8.2 0 1 1 12 20.2zm4.5-6.1c-.2-.1-1.5-.7-1.7-.8-.2-.1-.4-.1-.6.1l-.8 1c-.1.2-.3.2-.5.1a6.7 6.7 0 0 1-3.3-2.9c-.3-.4.3-.4.8-1.3.1-.2 0-.3 0-.4l-.8-1.8c-.2-.5-.4-.4-.6-.4h-.5a1 1 0 0 0-.7.3 3 3 0 0 0-.9 2.2c0 1.3.9 2.5 1 2.7.1.2 1.8 2.8 4.4 3.9 1.6.7 2.3.8 3.1.6.5-.1 1.5-.6 1.7-1.2.2-.6.2-1.1.2-1.2-.1-.1-.2-.2-.5-.3z"/></svg>';
}
export function igIcon() {
  return '<svg viewBox="0 0 24 24" width="18" height="18" aria-hidden="true"><rect x="3" y="3" width="18" height="18" rx="5" fill="none" stroke="currentColor" stroke-width="2"/><circle cx="12" cy="12" r="4.2" fill="none" stroke="currentColor" stroke-width="2"/><circle cx="17.4" cy="6.6" r="1.3" fill="currentColor"/></svg>';
}
export const cuore = '<svg viewBox="0 0 24 24" width="20" height="20" aria-hidden="true"><path d="M12 20.5s-7.5-4.6-7.5-10A4.5 4.5 0 0 1 12 7.4a4.5 4.5 0 0 1 7.5 3.1c0 5.4-7.5 10-7.5 10z"/></svg>';

export function header(current) {
  return `<header class="top">
  <div class="wrap top-in">
    <div class="marchio">
      <a class="brand" href="/" aria-label="MondoVERSO, pagina iniziale"><img src="/assets/logo-mv-96.png" width="40" height="40" alt=""><span><b>Mondo</b>VERSO</span></a>
      <span class="sotto-marchio">Voli low cost da Roma</span>
      <div class="top-azioni">
        <a class="tondo" href="/offerte/salvate" aria-label="Le offerte che hai salvato" title="Offerte salvate">${cuore}<span class="num" data-saved-count hidden></span></a>
        <a class="tondo" href="${esc(INSTAGRAM)}" target="_blank" rel="noopener" aria-label="MondoVERSO su Instagram" title="Instagram">${igIcon()}</a>
        <a class="btn btn-wa" href="${esc(WHATSAPP)}" target="_blank" rel="noopener">${waIcon()}<span>Canale WhatsApp</span></a>
      </div>
    </div>
    <nav class="schede" aria-label="Sezioni del sito">
      ${MENU.filter(([, , key]) => !(key === 'gite-in-giornata' && statoTipi.gite === 0 && current !== key)).map(([href, label, key]) => `<a href="${href}"${key === current ? ' aria-current="page"' : ''}>${label}</a>`).join('')}
    </nav>
  </div>
</header>`;
}

export function social() {
  return `<section class="social" aria-labelledby="socialTitle">
  <div>
    <h2 id="socialTitle">Le offerte arrivano prima sui social</h2>
    <p class="nota">Sul <b>canale WhatsApp</b> ogni mattina trovi le offerte più convenienti, con i link per prenotare. Su <b>Instagram</b> trovi le idee di viaggio, i reel delle città e le offerte del giorno nelle storie. Seguirci è gratis e puoi smettere quando vuoi.</p>
  </div>
  <div class="bottoni">
    <a class="btn btn-wa btn-grande" href="${esc(WHATSAPP)}" target="_blank" rel="noopener">${waIcon()}<span>Segui il canale WhatsApp</span></a>
    <a class="btn btn-ig btn-grande" href="${esc(INSTAGRAM)}" target="_blank" rel="noopener">${igIcon()}<span>Seguici su Instagram</span></a>
  </div>
</section>`;
}

export function footer() {
  const raccolte = RACCOLTE.filter((r) => r.slug && !r.privata);
  return `<footer class="foot">
  <div class="wrap">
    ${social()}
    <div class="foot-grid">
      <div>
        <a class="brand" href="/"><img src="/assets/logo-mv-96.png" width="36" height="36" alt=""><span><b>Mondo</b>VERSO</span></a>
        <p class="nota">Ogni mattina cerchiamo i voli più economici da Roma per il weekend, le gite in giornata e i ponti, e pubblichiamo solo quelli con orari comodi. Non vendiamo viaggi: prenoti direttamente con la compagnia aerea e con l'hotel.</p>
        <p class="nota">Domande? <a href="${esc(WHATSAPP_CHAT)}" target="_blank" rel="noopener">Scrivici su WhatsApp</a> o a <a href="mailto:${esc(EMAIL)}">${esc(EMAIL)}</a>.</p>
      </div>
      <nav aria-label="Offerte"><h3>Offerte</h3><ul>${raccolte.map((r) => `<li><a href="/offerte/${r.slug}">${esc(r.nome)}</a></li>`).join('')}</ul></nav>
      <nav aria-label="Strumenti"><h3>Strumenti</h3><ul>
        <li><a href="/calendario">Calendario prezzi</a></li>
        <li><a href="/sorprendimi">Sorprendimi</a></li>
        <li><a href="/destinazioni">Tutte le destinazioni</a></li>
        <li><a href="/guida">Guida del viaggio gratis</a></li>
        <li><a href="/offerte/salvate">Offerte salvate</a></li>
      </ul></nav>
      <nav aria-label="Informazioni"><h3>MondoVERSO</h3><ul>
        <li><a href="/come-funziona">Come funziona</a></li>
        <li><a href="${esc(WHATSAPP)}" target="_blank" rel="noopener">Canale WhatsApp</a></li>
        <li><a href="${esc(INSTAGRAM)}" target="_blank" rel="noopener">Instagram</a></li>
        <li><a href="/contatti">Contatti</a></li>
        <li><a href="/policy#privacy">Privacy</a></li>
        <li><a href="/policy#cookie">Cookie</a></li>
        <li><a href="/policy#condizioni">Condizioni d'uso</a></li>
      </ul></nav>
    </div>
    <p class="nota foot-note">Alcuni link sono affiliati: se prenoti da lì, MondoVERSO riceve una piccola commissione e tu paghi lo stesso prezzo. I prezzi sono controllati al momento della pubblicazione e possono cambiare sul sito della compagnia o dell'hotel. Foto delle città: Pixabay.</p>
  </div>
</footer>`;
}

// Intestazione di pagina con la spiegazione: cosa trovi qui e cosa succede quando usi la pagina
export function intro({ titolo, testo, passi, crumbs, aperto }) {
  return `<section class="intro">
  ${crumbs || ''}
  <h1>${esc(titolo)}</h1>
  ${testo ? `<p class="lead">${testo}</p>` : ''}
  ${passi && passi.length ? come(passi, 'Come funziona questa pagina', aperto) : ''}
</section>`;
}
export function come(passi, titolo = 'Come funziona', aperto) {
  return `<details class="card come"${aperto ? ' open' : ''}><summary>${esc(titolo)}</summary><ol class="passi">${passi.map(([t, d]) => `<li><b>${esc(t)}</b><span>${d}</span></li>`).join('')}</ol></details>`;
}

// Il nome breve del tipo di viaggio, per l'etichetta sulla foto
export function tipo(o) {
  if (o.fonte === 'lampo') return 'Offerta lampo';
  if (o.fonte === 'lastminute') return 'Last minute';
  if (o.formula === 'ponte') return o.ricorrenza ? `Ponte di ${o.ricorrenza}` : 'Ponte';
  return formula(o).nome;
}

export function saveButton(id, big) {
  return `<button type="button" class="btn salva${big ? '' : ' btn-tondo'}" data-save="${esc(id)}" aria-pressed="false" title="Salva l'offerta per ritrovarla dopo">${cuore}<span${big ? '' : ' class="visually-hidden"'}>Salva</span></button>`;
}

// La scheda di un'offerta negli elenchi: foto con le etichette, città e prezzo, date, voli, pulsante
export function card(o, { oggi, foto, hidden } = {}) {
  const f = foto && foto.foto;
  const sc = sconto(o);
  const lm = isLastMinute(o, oggi);
  const compagnia = o.compagnia && o.compagnia_ritorno && o.compagnia_ritorno !== o.compagnia ? `${o.compagnia} e ${o.compagnia_ritorno}` : o.compagnia;
  return `<article class="card offerta" data-id="${esc(o.id)}" data-prezzo="${Math.round(price(o))}" data-andata="${esc(o.andata)}"${hidden ? ' hidden' : ''}>
  <a class="copertina" href="${offerPath(o.id)}" tabindex="-1" aria-hidden="true">
    ${f ? `<img src="${esc(f)}" alt="" loading="lazy" decoding="async" onerror="this.remove()">` : ''}
    <span class="su"><span class="chip">${esc(tipo(o))}</span>${sc >= 10 ? `<span class="chip arancio">−${sc}% sul solito</span>` : lm ? '<span class="chip arancio">Last minute</span>' : ''}${o.completo ? '<span class="chip">Volo + hotel</span>' : ''}</span>
  </a>
  <div class="meta-testa">
    <div><h3 class="citta"><a href="${offerPath(o.id)}">${esc(o.citta)}</a></h3><p class="paese">${esc(o.paese || '')}</p></div>
    <div class="prezzo-grande"><b>${esc(euro(price(o)))}</b><span>${esc(priceNote(o))}</span></div>
  </div>
  <ul class="fatti">
    <li><span class="ico" aria-hidden="true">📅</span><span>${esc(fmtRange(o.andata, o.ritorno))}, ${esc(nightsWord(o.notti))}</span></li>
    ${o.ora_andata ? `<li><span class="ico" aria-hidden="true">✈️</span><span>Andata alle ${esc(o.ora_andata)}${o.ora_ritorno ? `, ritorno alle ${esc(o.ora_ritorno)}` : ''}${compagnia ? ` con ${esc(compagnia)}` : ''}</span></li>` : ''}
    ${o.completo && o.hotel ? `<li><span class="ico" aria-hidden="true">🏨</span><span>${esc(o.hotel)}</span></li>` : ''}
    ${num(o.prezzo_abituale) && num(o.prezzo_abituale) > price(o) ? `<li class="ok"><span class="ico" aria-hidden="true">💶</span><span>Di solito costa ${esc(euro(o.prezzo_abituale))}</span></li>` : isDeal(o) ? '<li class="ok"><span class="ico" aria-hidden="true">💶</span><span>Prezzo basso per questa tratta</span></li>' : ''}
  </ul>
  <div class="bottoni">
    <a class="btn primario" href="${offerPath(o.id)}">Vedi l'offerta</a>
    ${saveButton(o.id)}
    <span class="aggiornata">${o.pubblicata_il ? `Controllata ${esc(relTime(o.pubblicata_il))}` : ''}</span>
  </div>
</article>`;
}

// Le prossime partenze: una riga per offerta, dalla più vicina
export function board(offers, { title = 'Le prossime partenze', more = '/offerte' } = {}) {
  if (!offers.length) return '';
  return `<section class="card partenze" aria-labelledby="partenzeTitle">
  <div class="riga-testa"><h2 id="partenzeTitle">${esc(title)}</h2><a class="link" href="${more}">Tutte</a></div>
  <div class="lista-partenze">
    ${offers.map((o) => `<a class="partenza" href="${offerPath(o.id)}"><span class="quando">${esc(fmtDay(o.andata))}</span><span class="nome">${esc(o.citta)}<small>${esc(tipo(o))}</small></span><span class="val">${esc(euro(price(o)))}</span><span class="freccia" aria-hidden="true">›</span></a>`).join('')}
  </div>
</section>`;
}

// Le scorciatoie per tipo di offerta, con il numero di offerte
export function chips(offers, oggi, current) {
  return `<nav class="filtri-tipo" aria-label="Tipi di offerta">${RACCOLTE.map((r) => {
    const n = r.privata ? null : offers.filter((o) => r.test(o, oggi)).length;
    if (n === 0 && r.slug) return '';
    const href = r.slug ? `/offerte/${r.slug}` : '/offerte';
    return `<a href="${href}"${r.slug === current ? ' aria-current="page"' : ''}>${esc(r.nome)}${n != null ? `<span class="num">${n}</span>` : '<span class="num" data-saved-count hidden></span>'}</a>`;
  }).join('')}</nav>`;
}

// "Il radar dei weekend": lo stesso modulo Google di MondoVERSO, compilato direttamente dal sito.
// Le risposte vanno nel foglio Google del modulo (e una copia nella tabella "avvisi" di Supabase).
export const MODULO_GOOGLE = 'https://docs.google.com/forms/d/e/1FAIpQLSeWH0HaLeoWsOElX9LmZbkagspAmRMRgT2SsJYxGr7-dt2uRg/formResponse';
const MESI = ['Gennaio', 'Febbraio', 'Marzo', 'Aprile', 'Maggio', 'Giugno', 'Luglio', 'Agosto', 'Settembre', 'Ottobre', 'Novembre', 'Dicembre', 'Quando capita'];
export function avvisiForm({ citta = '', titolo = 'Il radar dei weekend: ti scriviamo noi' } = {}) {
  const radio = (name, list, sel) => list.map((v) => `<label class="scelta-chip"><input type="radio" name="${name}" value="${esc(v)}"${v === sel ? ' checked' : ''}><span>${esc(v)}</span></label>`).join('');
  return `<section class="card avvisi" id="avvisi" aria-labelledby="alertsTitle">
  <div class="avvisi-sx">
    <h2 id="alertsTitle">${esc(titolo)}</h2>
    <p class="nota">Dicci dove vuoi andare, quando e quanto vuoi spendere. Quando da Roma troviamo il viaggio giusto, con volo serale e hotel già controllati, ti scriviamo su WhatsApp. È gratis.</p>
  <div class="cosa-succede">
    <b>Cosa succede dopo</b>
    <ul><li>Ogni mattina confrontiamo le offerte con quello che ci hai chiesto.</li><li>Quando ne troviamo una adatta a te, ti scriviamo noi su WhatsApp, con i link per prenotare.</li><li>Al massimo un messaggio a settimana, nessuna pubblicità e nessun costo. Per cancellarti basta rispondere STOP.</li></ul>
  </div>
  </div>
  <form class="form griglia2" data-form="radar" action="${MODULO_GOOGLE}" method="post" novalidate>
    <label class="campo">Come ti chiami?<input type="text" name="entry.283203242" required autocomplete="given-name"></label>
    <label class="campo">Il tuo numero WhatsApp<input type="tel" name="entry.1818849766" required placeholder="per esempio 333 123 4567" autocomplete="tel"><small>Con +39 se è un numero italiano. Ti scriviamo solo qui.</small></label>
    <label class="campo largo">Dove vorresti andare?<input type="text" name="entry.681789548" required value="${esc(citta)}" placeholder="una o più città, oppure scrivi ovunque"></label>
    <div class="largo"><span class="etichetta">Quanto vuoi spendere a persona, volo + hotel?</span><div class="scelte-chip">${radio('entry.1178654667', ['Fino a 150€', 'Fino a 200€', 'Fino a 300€', 'Non importa'])}</div></div>
    <div class="largo"><span class="etichetta">Quando vorresti partire? <small class="nota">puoi sceglierne più di uno</small></span><div class="scelte-chip">${MESI.map((m) => `<label class="scelta-chip"><input type="checkbox" name="entry.241943860" value="${m}"><span>${m}</span></label>`).join('')}</div></div>
    <div class="largo"><span class="etichetta">Quante persone siete?</span><div class="scelte-chip">${radio('entry.1699115483', ['1', '2', '3', '4', '5'], '2')}<label class="scelta-chip"><input type="radio" name="entry.1699115483" value="__other_option__" data-altro="6 o più"><span>6 o più</span></label></div></div>
    <label class="spunta largo"><input type="checkbox" name="entry.1266025366" value="Accetto di ricevere su WhatsApp da MondoVERSO le offerte adatte a me. Posso cancellarmi quando voglio scrivendo STOP" required><span>Accetto di ricevere su WhatsApp da MondoVERSO le offerte adatte a me. Posso cancellarmi quando voglio scrivendo STOP. <a href="/policy#privacy">Privacy</a></span></label>
    <div class="largo"><button class="btn primario btn-grande" type="submit">Iscrivimi al radar</button></div>
    <p class="form-msg largo" role="status" aria-live="polite"></p>
  </form>
</section>`;
}

export function faq(items) {
  return `<div class="faq">${items.map(([q, a]) => `<details><summary>${esc(q)}</summary><p>${a}</p></details>`).join('')}</div>`;
}
export function faqJsonld(items) {
  return { '@context': 'https://schema.org', '@type': 'FAQPage', mainEntity: items.map(([q, a]) => ({ '@type': 'Question', name: q, acceptedAnswer: { '@type': 'Answer', text: a.replace(/<[^>]+>/g, '') } })) };
}
export function breadcrumbs(list) {
  return {
    html: `<nav class="crumbs" aria-label="Sei qui"><ol>${list.map(([href, name], i) => `<li>${i < list.length - 1 ? `<a href="${href}">${esc(name)}</a>` : `<span aria-current="page">${esc(name)}</span>`}</li>`).join('')}</ol></nav>`,
    jsonld: { '@context': 'https://schema.org', '@type': 'BreadcrumbList', itemListElement: list.map(([href, name], i) => ({ '@type': 'ListItem', position: i + 1, name, item: `${SITE}${href}` })) },
  };
}
export function itemList(offers) {
  return { '@context': 'https://schema.org', '@type': 'ItemList', itemListElement: offers.slice(0, 30).map((o, i) => ({ '@type': 'ListItem', position: i + 1, url: `${SITE}${offerPath(o.id)}`, name: `${tipo(o)} a ${o.citta}` })) };
}

export function cityTile(o, foto) {
  const f = foto && foto.foto;
  return `<a class="card meta" href="${cityPath(o.citta_slug)}">
  <span class="copertina">${f ? `<img src="${esc(f)}" alt="" loading="lazy" decoding="async" onerror="this.remove()">` : ''}</span>
  <span class="meta-testa"><span><b class="citta">${esc(o.citta)}</b><span class="paese">${esc(o.paese || '')}</span></span><span class="prezzo-grande"><b>${esc(euro(Number(o.prezzo_volo) || price(o)))}</b><span>volo A/R da</span></span></span>
</a>`;
}

// Le esperienze da prenotare (dalla Bacheca: GetYourGuide, Civitatis, siti ufficiali)
export function esperienze(list, citta, slugCitta = '') {
  // Solo le esperienze con un sito del programma affiliati (GetYourGuide tramite Stay22)
  list = (Array.isArray(list) ? list : []).filter((e) => e && e.titolo && fornitore(e.link));
  if (!list.length) return '';
  const tipi = { tour: 'Tour', museo: 'Museo', cibo: 'Cibo', gita: 'Gita', sera: 'La sera' };
  return `<div class="esperienze">${list.map((e) => {
    const prezzo = num(e.prezzoDa) === 0 ? 'Gratis' : num(e.prezzoDa) != null ? `da ${euro(e.prezzoDa)}` : '';
    const voto = num(e.voto) != null ? `★ ${String(e.voto).replace('.', ',')}${e.recensioni ? ` (${Number(e.recensioni).toLocaleString('it-IT')})` : ''}` : '';
    return `<article class="esperienza">
      <div class="riga-testa"><span class="chip">${esc(tipi[e.tipo] || 'Esperienza')}</span>${prezzo ? `<b class="prezzo-esp">${esc(prezzo)}</b>` : ''}</div>
      <h3>${esc(e.titolo)}</h3>
      ${e.descrizione ? `<p class="nota">${esc(e.descrizione)}</p>` : ''}
      <p class="dettagli-esp">${[e.durata ? `⏱ ${esc(e.durata)}` : '', voto ? esc(voto) : ''].filter(Boolean).join(' &nbsp; ')}</p>
      <a class="btn" href="${esc(affiliato(e.link, campagna('sito', slugCitta || citta, 'esperienza')))}" target="_blank" rel="sponsored noopener">Vedi e prenota${e.sito ? ` su ${esc(e.sito)}` : ''}</a>
    </article>`;
  }).join('')}</div><p class="nota">Esperienze scelte da noi a ${esc(citta)}: si prenotano su GetYourGuide, con le sue condizioni di cancellazione. Prezzi a persona, come indicati dal sito al momento della scelta.</p>`;
}

// La guida pratica della città (dalla Bacheca): documenti, aeroporto, trasporti, soldi, prese...
const VOCI_GUIDA = [
  ['documenti', '🛂', 'Documenti'], ['aeroporto', '🚆', 'Dall\'aeroporto al centro'], ['trasporti', '🚇', 'Muoversi in città'],
  ['soldi', '💶', 'Soldi e mance'], ['prese', '🔌', 'Prese elettriche'], ['telefono', '📱', 'Telefono e internet'],
  ['quartieri', '🏨', 'Dove dormire'], ['cibo', '🍽️', 'Cosa mangiare'], ['attenzione', '⚠️', 'Attenzione a'], ['parole', '💬', 'Parole utili'],
];
export function guidaPratica(g, citta) {
  if (!g || typeof g !== 'object' || !Object.keys(g).length) return '';
  const val = (v) => {
    if (typeof v === 'string') return `<p>${esc(v)}</p>`;
    if (Array.isArray(v)) return `<ul>${v.map((x) => `<li>${typeof x === 'string' ? esc(x) : [x.aeroporto ? `<b>${esc(x.aeroporto)}</b>` : '', esc(x.come || ''), [x.durata ? `⏱ ${esc(String(x.durata))}` : '', x.prezzo ? `💶 ${esc(String(x.prezzo))}` : ''].filter(Boolean).join(' &nbsp; '), x.nota ? `<span class="nota">${esc(x.nota)}</span>` : ''].filter(Boolean).join('<br>')}</li>`).join('')}</ul>`;
    return '';
  };
  const voci = VOCI_GUIDA.filter(([k]) => g[k] && (typeof g[k] === 'string' || (Array.isArray(g[k]) && g[k].length)));
  if (!voci.length) return '';
  return `<div class="guida-pratica">${voci.map(([k, ico, titolo]) => `<details class="voce-guida"${k === 'documenti' || k === 'aeroporto' ? ' open' : ''}><summary><span aria-hidden="true">${ico}</span> ${esc(titolo)}</summary>${val(g[k])}</details>`).join('')}</div>
  ${Array.isArray(g.fonti) && g.fonti.length ? `<p class="nota">Informazioni controllate su fonti ufficiali${g.fonti.length ? ` (${g.fonti.slice(0, 3).map((u) => { try { return `<a href="${esc(u)}" target="_blank" rel="noopener">${esc(new URL(u).hostname.replace(/^www\./, ''))}</a>`; } catch (e) { return ''; } }).filter(Boolean).join(', ')})` : ''}. Prima di partire ricontrolla documenti e regole su <a href="https://www.viaggiaresicuri.it" target="_blank" rel="noopener">viaggiaresicuri.it</a>.</p>` : ''}`;
}

// Servizi utili per il viaggio (link affiliati Travelpayouts)
export function servizi() {
  return `<div class="servizi">${SERVIZI.map((s) => `<a class="servizio" href="${esc(s.url)}" target="_blank" rel="sponsored noopener"><span class="ico" aria-hidden="true">${s.ico}</span><span><b>${esc(s.nome)}</b><small>${esc(s.testo)}</small></span></a>`).join('')}</div>
  <p class="nota">Link affiliati: se prenoti da qui, il sito ci riconosce una piccola commissione e tu paghi lo stesso prezzo.</p>`;
}

// I prossimi ponti da Roma: una scheda per festa, con le mete più economiche e i link per cercare i voli
export function pontiProssimi(righe, limite = 6) {
  const gruppi = new Map();
  (righe || []).forEach((r) => { const k = `${r.data}|${r.ritorno}`; if (!gruppi.has(k)) gruppi.set(k, { nome: r.nome || 'Ponte', data: r.data, ritorno: r.ritorno, notti: r.notti, agg: r.aggiornato_il, mete: [] }); gruppi.get(k).mete.push(r); });
  if (!gruppi.size) return '';
  const quando = (iso) => { try { return new Date(iso).toLocaleDateString('it-IT', { day: 'numeric', month: 'long', timeZone: 'Europe/Rome' }); } catch (e) { return ''; } };
  return `<div class="ponti">${[...gruppi.values()].map((g) => {
    const mete = g.mete.sort((a, b) => a.prezzo - b.prezzo).slice(0, limite);
    return `<article class="card ponte">
      <div class="riga-testa"><h3>${esc(g.nome)}</h3><span class="chip">${esc(fmtRange(g.data, g.ritorno))}, ${esc(nightsWord(g.notti))}</span></div>
      <ul class="ponte-mete">${mete.map((m) => {
        const camp = `sito_ponte_${m.citta_slug}`.replace(/-/g, '_');
        const kayak = cercaVoli({ da: m.origine, a: m.destinazione, citta: m.citta, paese: m.paese, andata: m.data, ritorno: m.ritorno, adulti: 1, camp });
        const kiwi = m.destinazione ? kiwiVoli({ da: m.origine, a: m.destinazione, andata: m.data, ritorno: m.ritorno, adulti: 1, sub: camp }) : '';
        return `<li><a class="meta" href="${cityPath(m.citta_slug)}"><b>${esc(m.citta)}</b><small>${esc(m.paese || '')}</small></a><span class="prezzo-ponte">da ${esc(euro(m.prezzo))}</span>
          <span class="link-ponte"><a href="${esc(kayak)}" target="_blank" rel="sponsored noopener" aria-label="Cerca i voli per ${esc(m.citta)} su Kayak">Voli</a>${kiwi ? `<a href="${esc(kiwi)}" target="_blank" rel="sponsored noopener">Kiwi</a>` : ''}</span></li>`;
      }).join('')}</ul>
      <p class="nota">Prezzo indicativo a persona, solo volo diretto andata e ritorno da Roma${g.agg ? `, trovato il ${esc(quando(g.agg))}` : ''}. "Voli" apre Kayak con le date: controlla il prezzo prima di prenotare.</p>
    </article>`;
  }).join('')}</div>`;
}

export function empty(text, extra = '') {
  return `<div class="vuoto"><p>${text}</p>${extra ? `<div class="bottoni">${extra}</div>` : ''}</div>`;
}
