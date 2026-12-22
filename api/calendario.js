/**
 * MondoVERSO: il calendario dei prezzi, /calendario.
 * ?tipo=ven (weekend, contano i venerdì) o giorno (gite in giornata), ?mese=AAAA-MM, ?citta=<slug>.
 * Prezzi "controllati" = offerte pubblicate dal radar; "indicativi" = calendario di Google Voli, da verificare.
 */
import {
  esc, euro, price, today, offerteValide, caricaCalendario, send, fmtMonth, offerPath, cityPath, weekday, googleFlights, addDays,
} from './_offerte.js';
import { page, breadcrumbs, empty, intro } from './_layout.js';

const TIPI = { ven: 'Weekend', giorno: 'Gite in giornata' };
const GIORNI = ['lu', 'ma', 'me', 'gi', 've', 'sa', 'do'];
const MESI_BREVI = ['gen', 'feb', 'mar', 'apr', 'mag', 'giu', 'lug', 'ago', 'set', 'ott', 'nov', 'dic'];
const GIORNI_BREVI = ['dom', 'lun', 'mar', 'mer', 'gio', 'ven', 'sab'];

function giorniDelMese(ym) {
  const [y, m] = ym.split('-').map(Number);
  const n = new Date(Date.UTC(y, m, 0)).getUTCDate();
  return Array.from({ length: n }, (_, i) => `${ym}-${String(i + 1).padStart(2, '0')}`);
}

export default async function handler(req, res) {
  const q = req.query || {};
  const tipoSel = TIPI[q.tipo] ? q.tipo : 'ven';
  const oggi = today();
  const [offers, cal] = await Promise.all([offerteValide(), caricaCalendario(`&formula=eq.${tipoSel}`)]);
  // Celle: città × data, il prezzo controllato vince su quello indicativo
  const celle = new Map(), nomi = new Map();
  const metti = (slug, nome, data, cella) => {
    nomi.set(slug, nome);
    const k = `${slug}|${data}`, x = celle.get(k);
    if (!x || (cella.controllato && (!x.controllato || cella.prezzo < x.prezzo)) || (!cella.controllato && !x.controllato && cella.prezzo < x.prezzo)) celle.set(k, cella);
  };
  cal.forEach((c) => metti(c.citta_slug, c.citta, c.data, { prezzo: Number(c.prezzo), link: googleFlights(c.citta, c.data, c.ritorno, c.origine, c.paese), controllato: false }));
  offers.filter((o) => (tipoSel === 'giorno' ? o.formula === 'giorno' : o.formula !== 'giorno' && weekday(o.andata) === 5))
    .forEach((o) => metti(o.citta_slug, o.citta, o.andata, { prezzo: Number(o.prezzo_volo) || price(o), link: offerPath(o.id), controllato: true }));
  const date = [...new Set([...celle.keys()].map((k) => k.split('|')[1]))].filter((d) => d >= oggi).sort();
  const mesi = [...new Set(date.map((d) => d.slice(0, 7)))];
  // Weekend senza mese scelto: i prossimi 12 venerdì, anche a cavallo di più mesi
  const prossimi = tipoSel === 'ven' && !mesi.includes(q.mese);
  const mese = mesi.includes(q.mese) ? q.mese : mesi[0] || oggi.slice(0, 7);
  const cittaSel = nomi.has(q.citta) ? q.citta : '';
  const cittaList = [...nomi.entries()].sort((a, b) => a[1].localeCompare(b[1], 'it'));
  const colonne = prossimi ? date.filter((d) => weekday(d) === 5).slice(0, 12) : giorniDelMese(mese).filter((d) => d >= oggi && (tipoSel === 'giorno' || weekday(d) === 5));
  const righe = (cittaSel ? [[cittaSel, nomi.get(cittaSel)]] : cittaList).map(([slug, nome]) => {
    const vals = colonne.map((d) => celle.get(`${slug}|${d}`) || null);
    const prezzi = vals.filter(Boolean).map((v) => v.prezzo);
    return { slug, nome, vals, min: prezzi.length ? Math.min(...prezzi) : null };
  }).filter((r) => r.min != null).sort((a, b) => a.min - b.min);
  const cella = (v, d, r) => (v
    ? `<a class="cella${v.prezzo === r.min ? ' migliore' : ''}${v.controllato ? '' : ' indicativo'}" href="${esc(v.link)}"${v.controllato ? '' : ' target="_blank" rel="noopener"'} title="${esc(`${r.nome}, ${d}: ${euro(v.prezzo)} ${v.controllato ? '(nostra offerta)' : '(indicativo, da controllare)'}`)}">${esc(euro(v.prezzo))}</a>`
    : '<span class="nessuno" aria-label="nessun prezzo">–</span>');

  let vista = '';
  if (cittaSel && righe.length && !prossimi) {
    const r = righe[0];
    const tutti = giorniDelMese(mese), vuoti = (weekday(tutti[0]) + 6) % 7;
    vista = `<div class="card"><h2>${esc(r.nome)}, ${esc(fmtMonth(mese))}</h2><div class="mese" role="table" aria-label="${esc(`${r.nome}, ${fmtMonth(mese)}`)}">
      ${GIORNI.map((g) => `<span class="gs" role="columnheader">${g}</span>`).join('')}
      ${'<span class="giorno vuoto-g"></span>'.repeat(vuoti)}
      ${tutti.map((d) => { const v = celle.get(`${r.slug}|${d}`); const ok = d >= oggi && v && (tipoSel === 'giorno' || weekday(d) === 5);
        return ok ? `<a class="giorno${v.prezzo === r.min ? ' migliore' : ''}${v.controllato ? '' : ' indicativo'}" href="${esc(v.link)}"${v.controllato ? '' : ' target="_blank" rel="noopener"'}><span>${Number(d.slice(8))}</span><strong>${esc(euro(v.prezzo))}</strong>${tipoSel === 'ven' ? `<small>fino a dom ${Number(addDays(d, 2).slice(8))}</small>` : ''}</a>`
          : `<span class="giorno${d < oggi ? ' passato' : ''}">${Number(d.slice(8))}</span>`; }).join('')}
    </div><div class="bottoni"><a class="btn primario" href="${cityPath(r.slug)}">Offerte e consigli per ${esc(r.nome)}</a></div></div>`;
  } else if (righe.length && colonne.length) {
    vista = `<div class="cal-scorri" tabindex="0" aria-label="Tabella dei prezzi: su telefono scorre di lato">
      <table class="cal">
      <thead><tr><th scope="col">Città</th>${colonne.map((d) => `<th scope="col"><span>${GIORNI_BREVI[weekday(d)]}</span>${Number(d.slice(8))}${prossimi ? ` ${MESI_BREVI[Number(d.slice(5, 7)) - 1]}` : ''}</th>`).join('')}</tr></thead>
      <tbody>${righe.map((r) => `<tr><th scope="row"><a href="/calendario?tipo=${tipoSel}&mese=${prossimi ? (colonne[0] || mese).slice(0, 7) : mese}&citta=${encodeURIComponent(r.slug)}">${esc(r.nome)}</a></th>${r.vals.map((v, i) => `<td>${cella(v, colonne[i], r)}</td>`).join('')}</tr>`).join('')}</tbody>
    </table></div>`;
  }
  const bc = breadcrumbs([['/', 'Home'], ['/calendario', 'Calendario prezzi']]);
  const titoloCitta = cittaSel ? ` Roma – ${nomi.get(cittaSel)}` : '';
  const body = `
${intro({
    crumbs: bc.html, titolo: `Calendario prezzi${titoloCitta}`,
    testo: `${tipoSel === 'ven' ? 'Il prezzo del volo andata e ritorno per ogni weekend, dal venerdì alla domenica' : 'Il prezzo del volo andata e ritorno in giornata, per ogni giorno'}, a persona, da Roma. Serve a capire quando conviene partire.`,
    passi: [
      ['Scegli il tipo di viaggio e il mese', 'In alto: weekend o gita in giornata, i prossimi weekend o un mese preciso, tutte le città o una sola.'],
      ['Leggi la tabella', 'Ogni riga è una città, ogni colonna una data. In arancione la data più economica di quella città.'],
      ['Tocca un prezzo', 'Bordo pieno: apre la nostra offerta, già controllata, con i link per prenotare. Bordo tratteggiato: apre Kayak con la ricerca dei voli per quella data; il prezzo è indicativo e va controllato.'],
    ],
  })}
<form class="card filtri" action="/calendario" method="get" data-autosubmit>
  <label class="campo">Tipo di viaggio<select name="tipo">${Object.entries(TIPI).map(([k, v]) => `<option value="${k}"${k === tipoSel ? ' selected' : ''}>${v}</option>`).join('')}</select></label>
  <label class="campo">Quando<select name="mese">${tipoSel === 'ven' ? `<option value=""${prossimi ? ' selected' : ''}>I prossimi weekend</option>` : ''}${(mesi.length ? mesi : [mese]).map((m) => `<option value="${m}"${m === mese && !prossimi ? ' selected' : ''}>${esc(fmtMonth(m))}</option>`).join('')}</select></label>
  <label class="campo">Città<select name="citta"><option value="">Tutte le città</option>${cittaList.map(([s, n]) => `<option value="${esc(s)}"${s === cittaSel ? ' selected' : ''}>${esc(n)}</option>`).join('')}</select></label>
  <noscript><button class="btn primario" type="submit">Mostra</button></noscript>
</form>
<div class="legenda"><span><i class="pallino migliore"></i>Il più economico</span><span><i class="pallino"></i>Nostra offerta, già controllata</span><span><i class="pallino indicativo"></i>Indicativo, da controllare su Kayak</span></div>
${vista || empty(`Non abbiamo ancora prezzi ${prossimi ? 'per i prossimi weekend' : `per ${esc(fmtMonth(mese))}`}. Il calendario si riempie ogni settimana: prova un altro mese o guarda le offerte di oggi.`, '<a class="btn primario" href="/offerte">Le offerte di oggi</a>')}
${mesi.length > 1 ? `<nav class="mesi-nav" aria-label="Altri mesi">${tipoSel === 'ven' ? `<a href="/calendario${cittaSel ? `?citta=${encodeURIComponent(cittaSel)}` : ''}"${prossimi ? ' aria-current="page"' : ''}>Prossimi weekend</a>` : ''}${mesi.map((m) => `<a href="/calendario?tipo=${tipoSel}&mese=${m}${cittaSel ? `&citta=${encodeURIComponent(cittaSel)}` : ''}"${m === mese && !prossimi ? ' aria-current="page"' : ''}>${esc(fmtMonth(m))}</a>`).join('')}</nav>` : ''}`;
  send(res, 200, page({
    title: `Calendario prezzi voli da Roma${titoloCitta ? `:${titoloCitta}` : ''}${prossimi ? ', prossimi weekend' : `, ${fmtMonth(mese)}`} | MondoVERSO`,
    description: `I ${tipoSel === 'ven' ? 'weekend' : 'giorni'} più economici per volare da Roma${cittaSel ? ` a ${nomi.get(cittaSel)}` : ''}${prossimi ? ' nei prossimi mesi' : ` a ${fmtMonth(mese)}`}, città per città.`,
    path: `/calendario${cittaSel || q.tipo || q.mese ? `?${new URLSearchParams(Object.entries({ tipo: q.tipo ? tipoSel : '', mese: q.mese ? mese : '', citta: cittaSel }).filter(([, v]) => v)).toString()}` : ''}`,
    current: 'calendario', bodyClass: 'page-cal', jsonld: [bc.jsonld], body,
  }));
}
