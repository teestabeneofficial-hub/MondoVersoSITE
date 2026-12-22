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
  '': [['Scegli', 'Filtra per città, mese o spesa massima: la pagina si aggiorna da sola.'], ['Apri l\'offerta', 'Con "Vedi l\'offerta" trovi orari dei voli, bagagli, hotel e cosa fare.'], ['Prenota o scrivimi', 'Prenoti da solo con i link, oppure mi scrivi su WhatsApp e ti aiuto io.']],
  proposte: [['Ogni lunedì', 'Scegliamo i weekend migliori: volo serale, hotel in centro, cosa vedere.'], ['Prezzo controllato', 'Prima di pubblicarle ricontrolliamo volo e camera sul sito della compagnia e su Booking.'], ['Prenota o scrivimi', 'Prenoti con i link dell\'offerta, oppure mi scrivi e ti mando il PDF.']],
  'last-minute': [['Questo weekend', 'Solo voli diretti da Roma, andata venerdì sera e ritorno domenica sera.'], ['Aggiornati spesso', 'Li ricontrolliamo mercoledì, giovedì e venerdì: i posti finiscono in fretta.'], ['Decidi in fretta', 'Apri l\'offerta e verifica il prezzo sul sito della compagnia prima di pagare.']],
  lampo: [['Sotto il solito', 'Segnaliamo un weekend quando costa meno del suo prezzo abituale.'], ['Durano poco', 'Il prezzo può salire in poche ore: controllalo prima di prenotare.'], ['Scrivimi', 'Vuoi che controlli io? Scrivimi su WhatsApp dall\'offerta.']],
  ponti: [['Scegli la festa', 'Per ogni festa trovi le mete più economiche con voli diretti da Roma.'], ['Prezzi indicativi', 'Li controlliamo il 1° e il 15 di ogni mese: "Voli" apre la ricerca con le date.'], ['Prenota presto', 'Nei ponti i prezzi salgono in fretta: se ti piace, non aspettare.']],
  salvate: [['Salva con il cuore', 'Su ogni offerta c\'è un cuore: toccalo e l\'offerta finisce qui.'], ['Resta su questo dispositivo', 'Le salvate restano nel tuo browser: non serve registrarsi.'], ['Torna quando vuoi', 'Se un\'offerta scade, sparisce da sola.']],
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
      : empty(filtrata ? 'Nessuna offerta con questi filtri. Prova un altro mese o una spesa massima più alta.' : 'In questo momento non ci sono offerte in questa sezione. Le nuove arrivano anche sul canale WhatsApp e su Instagram: seguici, oppure iscriviti al radar qui sotto e ti scriviamo noi.',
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
