/**
 * MondoVERSO: gli elenchi di offerte, generati dal server.
 * /offerte, /offerte/<raccolta> (weekend, gite-in-giornata, ponti, last-minute, ...).
 * Filtri nell'indirizzo, così ogni ricerca si può condividere: ?citta=valencia&mese=2027-01&max=100&ordine=prezzo
 */
import {
  esc, euro, price, today, offerteValide, caricaCitta, fotoPerOfferte, raccolta, send, monthName, fmtMonth, perCitta, cityPath, caricaPonti,
} from './_offerte.js';
import { page, card, chips, avvisiForm, breadcrumbs, itemList, empty, intro, pontiProssimi } from './_layout.js';

const ORDINI = { prezzo: 'Prezzo più basso', data: 'Data di partenza', nuove: 'Ultime controllate' };

// La spiegazione di ogni raccolta: cosa trovi e cosa succede quando scegli un'offerta
const PASSI = {
  '': [['Filtra', 'Scegli città, mese o spesa massima: la pagina si aggiorna da sola.'], ['Apri un\'offerta', 'Con "Vedi l\'offerta" trovi orari dei voli, bagagli, hotel e cosa fare.'], ['Prenota', 'I pulsanti aprono il sito della compagnia aerea con date e persone già inserite. Prenoti e paghi lì.']],
  weekend: [['Scegli il weekend', 'Partenza il venerdì dalle 19, ritorno la domenica sera: non perdi giorni di lavoro.'], ['Apri l\'offerta', 'Trovi gli orari, il prezzo a persona e, se c\'è, l\'hotel che abbiamo scelto vicino al centro.'], ['Prenota volo e hotel', 'Andata e ritorno si prenotano sul sito della compagnia, l\'hotel su Booking. Poi chiedici la guida gratis.']],
  'gite-in-giornata': [['Scegli il giorno', 'Andata la mattina presto, ritorno la sera dello stesso giorno: almeno 6 ore in città.'], ['Niente hotel', 'Ti serve solo il volo e una borsa piccola: spesso è già inclusa nel prezzo.'], ['Prenota i due voli', 'Andata e ritorno hanno ciascuno il suo pulsante. Controlla che il ritorno sia la sera stessa.']],
  ponti: [['Guarda la festa', 'Su ogni offerta c\'è il nome della festa: Pasqua, 25 aprile, 1 maggio, 2 giugno, Ognissanti, Natale.'], ['Conta i giorni', 'Si parte la sera prima del ponte e si torna l\'ultimo giorno di festa.'], ['Prenota presto', 'Nei ponti i prezzi salgono in fretta: se l\'offerta ti piace, non aspettare troppo.']],
  'last-minute': [['Partenze vicine', 'Qui ci sono solo voli dei prossimi 7 giorni.'], ['Controlla subito', 'I prezzi last minute cambiano anche in poche ore: apri l\'offerta e verifica sul sito della compagnia.'], ['Prenota', 'Se il prezzo è ancora quello, prenota direttamente con i nostri link.']],
  salvate: [['Salva con il cuore', 'Su ogni offerta c\'è un cuore: toccalo e l\'offerta finisce qui.'], ['Resta su questo dispositivo', 'Le salvate restano nel tuo browser: non serve registrarsi, ma non le vedi da un altro telefono.'], ['Le offerte scadute spariscono', 'Quando un viaggio è passato o non è più valido, non lo vedi più.']],
};

export default async function handler(req, res) {
  const q = req.query || {};
  const r = raccolta(q.tipo || '');
  if (!r) {
    send(res, 404, page({ title: 'Pagina non trovata | MondoVERSO', description: 'Questa raccolta di offerte non esiste.', path: '/offerte', noindex: true,
      body: empty('Questa pagina non esiste. Guarda <a href="/offerte">tutte le offerte</a>.') }));
    return;
  }
  const oggi = today();
  const [tutte, citta, ponti] = await Promise.all([offerteValide(), caricaCitta(), r.slug === 'ponti' ? caricaPonti().catch(() => []) : []]);
  const cittaSel = String(q.citta || '').toLowerCase().replace(/[^a-z0-9-]/g, '');
  const mese = /^\d{4}-\d{2}$/.test(q.mese || '') ? q.mese : '';
  const max = Number(q.max) > 0 ? Number(q.max) : 0;
  const ordine = ORDINI[q.ordine] ? q.ordine : 'prezzo';

  const base = tutte.filter((o) => r.test(o, oggi));
  let list = base.filter((o) => (!cittaSel || o.citta_slug === cittaSel) && (!mese || o.andata.startsWith(mese)) && (!max || price(o) <= max));
  if (ordine === 'data') list.sort((a, b) => (a.andata + (a.ora_andata || '')).localeCompare(b.andata + (b.ora_andata || '')));
  else if (ordine === 'nuove') list.sort((a, b) => String(b.pubblicata_il || '').localeCompare(String(a.pubblicata_il || '')));
  else list.sort((a, b) => price(a) - price(b));
  if (r.privata) list = tutte; // le salvate le sceglie il browser
  const foto = await fotoPerOfferte(list, citta);

  const filtrata = !!(cittaSel || mese || max || q.ordine);
  const nomeCitta = cittaSel && (tutte.find((o) => o.citta_slug === cittaSel) || {}).citta;
  const mesi = [...new Set(base.map((o) => o.andata.slice(0, 7)))].sort();
  const mete = perCitta(base).sort((a, b) => a.citta.localeCompare(b.citta, 'it'));
  const path = r.slug ? `/offerte/${r.slug}` : '/offerte';
  const bc = breadcrumbs([['/', 'Home'], ...(r.slug ? [['/offerte', 'Offerte'], [path, r.nome]] : [['/offerte', 'Offerte']])]);
  const minimo = list.length ? Math.min(...list.map(price)) : null;
  const h1 = nomeCitta ? `${r.h1}: ${nomeCitta}` : mese ? `${r.h1} a ${monthName(mese)}` : r.h1;

  const filtri = r.privata ? '' : `<form class="card filtri" action="${path}" method="get" data-autosubmit>
    <label class="campo">Dove<select name="citta"><option value="">Ovunque</option>${mete.map((o) => `<option value="${esc(o.citta_slug)}"${o.citta_slug === cittaSel ? ' selected' : ''}>${esc(o.citta)}</option>`).join('')}</select></label>
    <label class="campo">Quando<select name="mese"><option value="">Qualsiasi mese</option>${mesi.map((m) => `<option value="${m}"${m === mese ? ' selected' : ''}>${esc(fmtMonth(m))}</option>`).join('')}</select></label>
    <label class="campo">Spesa massima<span class="input-euro"><input type="number" name="max" min="10" step="any" value="${max || ''}" placeholder="nessun limite" inputmode="numeric"><span>€</span></span></label>
    <label class="campo">Ordina per<select name="ordine">${Object.entries(ORDINI).map(([k, v]) => `<option value="${k}"${k === ordine ? ' selected' : ''}>${v}</option>`).join('')}</select></label>
    <noscript><button class="btn primario" type="submit">Filtra</button></noscript>
    ${filtrata ? `<a class="filtri-reset largo" href="${path}">Togli i filtri e mostra tutto</a>` : ''}
  </form>`;

  const risultati = r.privata
    ? `<div class="offerte-griglia" data-saved-list>${list.map((o) => card(o, { oggi, foto: foto.get(o.citta_slug), hidden: true })).join('')}</div>
       <div data-saved-empty hidden>${empty('Non hai ancora salvato offerte. Tocca il cuore su un\'offerta per ritrovarla qui, anche domani.', '<a class="btn primario" href="/offerte">Guarda le offerte</a>')}</div>`
    : list.length
      ? `<p class="conteggio">${list.length} ${list.length === 1 ? 'offerta' : 'offerte'}${minimo != null ? `, la più economica a ${esc(euro(minimo))}` : ''}</p><div class="offerte-griglia">${list.map((o) => card(o, { oggi, foto: foto.get(o.citta_slug) })).join('')}</div>`
      : empty(filtrata ? 'Nessuna offerta con questi filtri. Prova un altro mese o una spesa massima più alta.' : 'Oggi non ci sono offerte di questo tipo. Il radar ne cerca di nuove ogni mattina: torna domani, oppure attiva un avviso qui sotto e ti scriviamo noi.',
        `<a class="btn primario" href="${filtrata ? path : '/offerte'}">${filtrata ? 'Togli i filtri' : 'Guarda tutte le offerte'}</a>${nomeCitta ? ` <a class="btn" href="${cityPath(cittaSel)}">Calendario di ${esc(nomeCitta)}</a>` : ''}`);

  const body = `
${intro({ crumbs: bc.html, titolo: h1, testo: esc(r.intro), passi: PASSI[r.slug] || PASSI[''] })}
${chips(tutte, oggi, r.slug)}
${filtri}
${list.length || !ponti.length ? `<section class="sezione">${risultati}</section>` : ''}
${ponti.length ? `<section class="sezione" aria-labelledby="pontiTitle"><h2 id="pontiTitle">I prossimi ponti da Roma</h2><p class="nota">Le mete più economiche per ogni festa, con i voli diretti da Fiumicino e Ciampino. Controlliamo i prezzi il 1° e il 15 di ogni mese.</p>${pontiProssimi(ponti)}</section>` : ''}
${r.privata ? '' : avvisiForm({ citta: nomeCitta || '' })}`;

  const titolo = nomeCitta ? `${r.h1}: ${nomeCitta}${minimo != null ? ` da ${euro(minimo)}` : ''} | MondoVERSO`
    : mese ? `${r.h1} a ${monthName(mese)} ${mese.slice(0, 4)} | MondoVERSO` : `${r.title} | MondoVERSO`;
  send(res, 200, page({
    title: titolo,
    description: `${list.length ? `${list.length} offerte${minimo != null ? ` da ${euro(minimo)}` : ''}. ` : ''}${r.intro}`,
    path: path + (cittaSel || mese ? `?${new URLSearchParams(Object.entries({ citta: cittaSel, mese }).filter(([, v]) => v)).toString()}` : ''),
    current: r.slug || 'offerte', bodyClass: 'page-list',
    noindex: r.privata || !!max || !!q.ordine || (filtrata && !list.length),
    jsonld: [bc.jsonld, list.length && !r.privata ? itemList(list) : null],
    body,
  }), r.privata ? 's-maxage=120' : undefined);
}
