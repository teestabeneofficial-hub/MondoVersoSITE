/**
 * MondoVERSO: la cornice di tutte le pagine (testata, menu, piè di pagina) e i pezzi ripetuti
 * (scheda dell'offerta, tabellone, modulo degli avvisi, domande frequenti).
 * La usano le funzioni in api/ e lo script tools/statiche.mjs che rigenera le pagine fisse.
 */
import {
  SITE, SUPABASE_URL, WHATSAPP, INSTAGRAM, EMAIL, esc, euro, price, priceNote, offerPath, cityPath, formula, fmtRange, fmtDay,
  nightsWord, relTime, isLastMinute, isDeal, sconto, num, RACCOLTE,
} from './_offerte.js';

export const VERSIONE_ASSET = '20261222';

const MENU = [
  ['/offerte', 'Tutte le offerte', 'offerte'],
  ['/offerte/weekend', 'Weekend', 'weekend'],
  ['/offerte/gite-in-giornata', 'Gite in giornata', 'gite-in-giornata'],
  ['/offerte/ponti', 'Ponti', 'ponti'],
  ['/offerte/last-minute', 'Last minute', 'last-minute'],
  ['/calendario', 'Calendario prezzi', 'calendario'],
  ['/destinazioni', 'Destinazioni', 'destinazioni'],
];

export function page({ title, description, path = '/', image, jsonld, noindex, body, current = '', bodyClass = '', prev, next }) {
  const url = `${SITE}${path}`;
  const img = image && /^https?:\/\//.test(image) ? image : `${SITE}/og-image.jpg`;
  const ld = [].concat(jsonld || []).filter(Boolean);
  return `<!DOCTYPE html>
<html lang="it">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>${esc(title)}</title>
<meta name="description" content="${esc(description)}">
${noindex ? '<meta name="robots" content="noindex, follow">' : '<meta name="robots" content="index, follow, max-image-preview:large">'}
<link rel="canonical" href="${esc(url)}">
${prev ? `<link rel="prev" href="${esc(SITE + prev)}">` : ''}${next ? `<link rel="next" href="${esc(SITE + next)}">` : ''}
<link rel="icon" href="/favicon.ico" sizes="any">
<link rel="icon" type="image/png" sizes="32x32" href="/favicon-32.png">
<link rel="apple-touch-icon" href="/apple-touch-icon.png">
<link rel="manifest" href="/site.webmanifest">
<link rel="alternate" type="application/rss+xml" title="Offerte MondoVERSO" href="/feed.xml">
<meta name="theme-color" content="#FF6600">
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
<link href="https://fonts.googleapis.com/css2?family=Archivo:wdth,wght@62..125,400..800&display=swap" rel="stylesheet">
<link rel="stylesheet" href="/assets/mv.css?v=${VERSIONE_ASSET}">
${ld.map((j) => `<script type="application/ld+json">${JSON.stringify(j).replace(/</g, '\\u003c')}</script>`).join('\n')}
</head>
<body class="${esc(bodyClass)}" data-sb="${esc(SUPABASE_URL)}">
<a class="skip" href="#main">Vai al contenuto</a>
${header(current)}
<main id="main">
${body}
</main>
${footer()}
<div class="toast" id="toast" role="status" aria-live="polite" hidden></div>
<script src="/assets/mv.js?v=${VERSIONE_ASSET}" defer></script>
</body>
</html>`;
}

export function header(current) {
  return `<header class="top">
  <div class="wrap top-row">
    <a class="brand" href="/" aria-label="MondoVERSO, pagina iniziale"><img src="/assets/logo-mv-96.png" width="44" height="44" alt=""><span class="brand-word"><span>Mondo</span><b>VERSO</b></span></a>
    <span class="top-from">Partenze da Roma</span>
    <a class="top-saved" href="/offerte/salvate" aria-label="Offerte salvate"><svg viewBox="0 0 24 24" width="22" height="22" aria-hidden="true"><path d="M12 20.5s-7.5-4.6-7.5-10A4.5 4.5 0 0 1 12 7.4a4.5 4.5 0 0 1 7.5 3.1c0 5.4-7.5 10-7.5 10z" fill="none" stroke="currentColor" stroke-width="2" stroke-linejoin="round"/></svg><span class="saved-count" data-saved-count hidden></span></a>
    <a class="btn btn-wa top-wa" href="${esc(WHATSAPP)}" target="_blank" rel="noopener">${waIcon()}<span>Canale WhatsApp</span></a>
  </div>
  <nav class="wrap menu" aria-label="Sezioni">
    ${MENU.map(([href, label, key]) => `<a href="${href}"${key === current ? ' aria-current="page"' : ''}>${label}</a>`).join('')}
  </nav>
</header>`;
}

export function waIcon() {
  return '<svg viewBox="0 0 24 24" width="18" height="18" aria-hidden="true"><path fill="currentColor" d="M12 2a10 10 0 0 0-8.6 15.1L2 22l5-1.3A10 10 0 1 0 12 2zm0 18.2a8.2 8.2 0 0 1-4.2-1.2l-.3-.2-3 .8.8-2.9-.2-.3A8.2 8.2 0 1 1 12 20.2zm4.5-6.1c-.2-.1-1.5-.7-1.7-.8-.2-.1-.4-.1-.6.1l-.8 1c-.1.2-.3.2-.5.1a6.7 6.7 0 0 1-3.3-2.9c-.3-.4.3-.4.8-1.3.1-.2 0-.3 0-.4l-.8-1.8c-.2-.5-.4-.4-.6-.4h-.5a1 1 0 0 0-.7.3 3 3 0 0 0-.9 2.2c0 1.3.9 2.5 1 2.7.1.2 1.8 2.8 4.4 3.9 1.6.7 2.3.8 3.1.6.5-.1 1.5-.6 1.7-1.2.2-.6.2-1.1.2-1.2-.1-.1-.2-.2-.5-.3z"/></svg>';
}

export function footer() {
  const raccolte = RACCOLTE.filter((r) => r.slug && !r.privata);
  return `<footer class="foot">
  <div class="wrap foot-cta">
    <div>
      <h2>Le offerte migliori, ogni mattina su WhatsApp</h2>
      <p>Un messaggio al giorno, niente spam. Esci quando vuoi.</p>
    </div>
    <a class="btn btn-wa btn-big" href="${esc(WHATSAPP)}" target="_blank" rel="noopener">${waIcon()}<span>Segui il canale</span></a>
  </div>
  <div class="wrap foot-grid">
    <div>
      <a class="brand brand-foot" href="/"><img src="/assets/logo-mv-96.png" width="40" height="40" alt=""><span class="brand-word"><span>Mondo</span><b>VERSO</b></span></a>
      <p class="foot-about">Cerchiamo ogni mattina i voli più economici da Roma per il weekend, le gite in giornata e i ponti, e li controlliamo prima di pubblicarli.</p>
    </div>
    <nav aria-label="Offerte"><h3>Offerte</h3><ul>${raccolte.map((r) => `<li><a href="/offerte/${r.slug}">${esc(r.nome)}</a></li>`).join('')}</ul></nav>
    <nav aria-label="Strumenti"><h3>Strumenti</h3><ul>
      <li><a href="/calendario">Calendario prezzi</a></li>
      <li><a href="/sorprendimi">Sorprendimi</a></li>
      <li><a href="/destinazioni">Tutte le destinazioni</a></li>
      <li><a href="/guida">Guida del viaggio gratis</a></li>
      <li><a href="/offerte/salvate">Offerte salvate</a></li>
      <li><a href="/feed.xml">Feed RSS</a></li>
    </ul></nav>
    <nav aria-label="Informazioni"><h3>MondoVERSO</h3><ul>
      <li><a href="/come-funziona">Come funziona</a></li>
      <li><a href="${esc(WHATSAPP)}" target="_blank" rel="noopener">Canale WhatsApp</a></li>
      ${INSTAGRAM ? `<li><a href="${esc(INSTAGRAM)}" target="_blank" rel="noopener">Instagram</a></li>` : ''}
      <li><a href="/contatti">Contatti</a></li>
      <li><a href="/privacy">Privacy</a></li>
      <li><a href="/cookie">Cookie</a></li>
      <li><a href="/termini">Termini</a></li>
    </ul></nav>
  </div>
  <div class="wrap foot-note">
    <p>Alcuni link sono affiliati: se prenoti da lì, MondoVERSO riceve una piccola commissione e tu paghi lo stesso prezzo. I prezzi sono controllati al momento della pubblicazione e possono cambiare sul sito della compagnia o dell'hotel. Le foto delle città vengono da Wikipedia. Scrivici: <a href="mailto:${esc(EMAIL)}">${esc(EMAIL)}</a>.</p>
  </div>
</footer>`;
}

// Il nome breve del tipo di viaggio, per l'etichetta sulla foto
export function tipo(o) {
  if (o.formula === 'ponte') return o.ricorrenza ? `Ponte di ${o.ricorrenza}` : 'Ponte';
  return formula(o).nome;
}

// La scheda di un'offerta negli elenchi
export function card(o, { oggi, foto, hidden } = {}) {
  const f = foto && foto.foto;
  const sc = sconto(o);
  const lm = isLastMinute(o, oggi);
  const orari = [o.ora_andata ? `andata ${o.ora_andata}` : '', o.ora_ritorno ? `ritorno ${o.ora_ritorno}` : ''].filter(Boolean).join(', ');
  const compagnia = o.compagnia && o.compagnia_ritorno && o.compagnia_ritorno !== o.compagnia ? `${o.compagnia} e ${o.compagnia_ritorno}` : o.compagnia;
  return `<article class="card" data-id="${esc(o.id)}" data-prezzo="${Math.round(price(o))}" data-andata="${esc(o.andata)}"${hidden ? ' hidden' : ''}>
  <a class="card-photo" href="${offerPath(o.id)}" tabindex="-1" aria-hidden="true">
    ${f ? `<img src="${esc(f)}" alt="" loading="lazy" decoding="async" width="480" height="300" onerror="this.remove()">` : ''}
    <span class="card-initial">${esc(String(o.citta || '?').slice(0, 1))}</span>
    <span class="tag">${esc(tipo(o))}</span>
    ${sc >= 10 ? `<span class="tag tag-deal">−${sc}%</span>` : lm ? '<span class="tag tag-hot">Last minute</span>' : ''}
  </a>
  <div class="card-body">
    <h3 class="card-city"><a href="${offerPath(o.id)}">${esc(o.citta)}</a></h3>
    <p class="card-when">${esc(fmtRange(o.andata, o.ritorno))}<span>${esc(nightsWord(o.notti))}</span></p>
    <p class="card-flight">${esc([compagnia, orari].filter(Boolean).join(': '))}${o.completo && o.hotel ? `<br>Hotel ${esc(o.hotel)}` : ''}</p>
    <div class="card-price">
      <span class="price"><small>da</small> ${esc(euro(price(o)))}</span>
      <span class="price-note">${esc(priceNote(o))}</span>
      ${num(o.prezzo_abituale) && num(o.prezzo_abituale) > price(o) ? `<span class="price-was">di solito ${esc(euro(o.prezzo_abituale))}</span>` : isDeal(o) ? '<span class="price-was is-low">prezzo basso per la tratta</span>' : ''}
    </div>
    <div class="card-foot">
      <span class="card-age">${o.pubblicata_il ? `Controllata ${esc(relTime(o.pubblicata_il))}` : ''}</span>
      ${saveButton(o.id)}
    </div>
  </div>
</article>`;
}

export function saveButton(id, big) {
  return `<button type="button" class="save${big ? ' save-big' : ''}" data-save="${esc(id)}" aria-pressed="false"><svg viewBox="0 0 24 24" width="20" height="20" aria-hidden="true"><path d="M12 20.5s-7.5-4.6-7.5-10A4.5 4.5 0 0 1 12 7.4a4.5 4.5 0 0 1 7.5 3.1c0 5.4-7.5 10-7.5 10z"/></svg><span>${big ? 'Salva' : '<span class="visually-hidden">Salva</span>'}</span></button>`;
}

// Il tabellone delle partenze: le prossime offerte, come in aeroporto
export function board(offers, { title = 'Prossime partenze', more = '/offerte' } = {}) {
  if (!offers.length) return `<div class="board"><p class="board-empty">Il radar sta cercando le offerte di oggi. Torna tra poco, oppure segui il canale WhatsApp.</p></div>`;
  return `<div class="board">
  <div class="board-head"><h2>${esc(title)}</h2><span>da Roma</span></div>
  <table>
    <thead><tr><th scope="col">Partenza</th><th scope="col">Destinazione</th><th scope="col" class="b-type">Tipo</th><th scope="col" class="b-price">A/R da</th></tr></thead>
    <tbody>
      ${offers.map((o) => `<tr><td class="b-day">${esc(fmtDay(o.andata))}${o.ora_andata ? `<span>${esc(o.ora_andata)}</span>` : ''}</td><th scope="row" class="b-city"><a href="${offerPath(o.id)}">${esc(o.citta)}</a></th><td class="b-type">${esc(tipo(o))}</td><td class="b-price">${esc(euro(price(o)))}</td></tr>`).join('')}
    </tbody>
  </table>
  <a class="board-more" href="${more}">Tutte le partenze</a>
</div>`;
}

// Le scorciatoie per tipo di offerta, con il numero di offerte
export function chips(offers, oggi, current) {
  return `<nav class="chips" aria-label="Tipi di offerta">${RACCOLTE.map((r) => {
    const n = r.privata ? null : offers.filter((o) => r.test(o, oggi)).length;
    if (n === 0 && r.slug) return '';
    const href = r.slug ? `/offerte/${r.slug}` : '/offerte';
    return `<a class="chip" href="${href}"${r.slug === current ? ' aria-current="page"' : ''}>${esc(r.nome)}${n != null ? `<span>${n}</span>` : '<span data-saved-count hidden></span>'}</a>`;
  }).join('')}</nav>`;
}

export function avvisiForm({ citta = '', titolo = 'Avvisami quando il prezzo scende' } = {}) {
  return `<section class="alerts" aria-labelledby="alertsTitle">
  <div class="wrap alerts-grid">
    <div>
      <h2 id="alertsTitle">${esc(titolo)}</h2>
      <p>Scegli la città e il prezzo massimo che vuoi pagare per il volo andata e ritorno. Quando lo troviamo, ti scriviamo.</p>
    </div>
    <form class="form alert-form" data-form="avvisi" novalidate>
      <label>Nome<input type="text" name="nome" required autocomplete="given-name"></label>
      <label>Email<input type="email" name="email" required autocomplete="email"></label>
      <label>Città<input type="text" name="citta" required value="${esc(citta)}" placeholder="per esempio Lisbona"></label>
      <label>Massimo per il volo<span class="input-euro"><input type="number" name="budget" min="10" step="any" required placeholder="80" inputmode="numeric"><span>€</span></span></label>
      <label class="wide">WhatsApp, se preferisci lì<input type="tel" name="whatsapp" placeholder="per esempio 333 123 4567" autocomplete="tel"></label>
      <label class="check wide"><input type="checkbox" name="consenso" value="1" required><span>Voglio ricevere gli avvisi di prezzo per email o WhatsApp. Posso cancellarmi quando voglio. <a href="/privacy">Privacy</a></span></label>
      <div class="wide"><button class="btn btn-orange" type="submit">Attiva l'avviso</button></div>
      <p class="form-msg wide" role="status" aria-live="polite"></p>
    </form>
  </div>
</section>`;
}

export function faq(items) {
  return `<div class="faq">${items.map(([q, a]) => `<details><summary>${esc(q)}</summary><div><p>${a}</p></div></details>`).join('')}</div>`;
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
  return `<a class="tile" href="${cityPath(o.citta_slug)}">
  ${f ? `<img src="${esc(f)}" alt="" loading="lazy" decoding="async" onerror="this.remove()">` : ''}
  <span class="tile-name">${esc(o.citta)}</span>
  <span class="tile-price">da ${esc(euro(price(o)))}</span>
</a>`;
}

export function empty(text, extra = '') {
  return `<div class="empty"><p>${text}</p>${extra}</div>`;
}
