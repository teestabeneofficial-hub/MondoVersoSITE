/**
 * MondoVERSO: il calendario dei prezzi, /calendario.
 * ?tipo=ven (weekend, contano i venerdì) o giorno (gite in giornata), ?mese=AAAA-MM, ?citta=<slug>.
 * Prezzi "controllati" = offerte pubblicate dal radar; "indicativi" = calendario di Google Voli, da verificare.
 */
import {
  esc, euro, price, today, offerteValide, caricaCalendario, send, fmtMonth, offerPath, cityPath, weekday, googleFlights, addDays,
} from './_offerte.js';
import { page, breadcrumbs, empty } from './_layout.js';

const TIPI = { ven: 'Weekend', giorno: 'Gite in giornata' };
const GIORNI = ['lu', 'ma', 'me', 'gi', 've', 'sa', 'do'];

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
  cal.forEach((c) => metti(c.citta_slug, c.citta, c.data, { prezzo: Number(c.prezzo), link: googleFlights(c.citta, c.data, c.ritorno), controllato: false }));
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
    ? `<a class="cal-cell${v.prezzo === r.min ? ' is-best' : ''}${v.controllato ? '' : ' is-hint'}" href="${esc(v.link)}"${v.controllato ? '' : ' target="_blank" rel="noopener"'} title="${esc(`${r.nome}, ${d}: ${euro(v.prezzo)} ${v.controllato ? 'controllato' : 'indicativo'}`)}">${esc(euro(v.prezzo))}</a>`
    : '<span class="cal-none" aria-label="nessun prezzo">–</span>');

  let vista = '';
  if (cittaSel && righe.length && !prossimi) {
    // Una città: il mese come un calendario da muro
    const r = righe[0];
    const tutti = giorniDelMese(mese), vuoti = (weekday(tutti[0]) + 6) % 7;
    vista = `<div class="month" role="table" aria-label="${esc(`${r.nome}, ${fmtMonth(mese)}`)}">
      ${GIORNI.map((g) => `<span class="month-dow" role="columnheader">${g}</span>`).join('')}
      ${'<span class="month-day is-empty"></span>'.repeat(vuoti)}
      ${tutti.map((d) => { const v = celle.get(`${r.slug}|${d}`); const ok = d >= oggi && v && (tipoSel === 'giorno' || weekday(d) === 5);
        return ok ? `<a class="month-day${v.prezzo === r.min ? ' is-best' : ''}${v.controllato ? '' : ' is-hint'}" href="${esc(v.link)}"${v.controllato ? '' : ' target="_blank" rel="noopener"'}><span>${Number(d.slice(8))}</span><strong>${esc(euro(v.prezzo))}</strong>${tipoSel === 'ven' ? `<small>fino a dom ${Number(addDays(d, 2).slice(8))}</small>` : ''}</a>`
          : `<span class="month-day${d < oggi ? ' is-past' : ''}"><span>${Number(d.slice(8))}</span></span>`; }).join('')}
    </div>
    <p class="cal-more"><a class="btn btn-ink" href="${cityPath(r.slug)}">Tutto su ${esc(r.nome)}</a></p>`;
  } else if (righe.length && colonne.length) {
    vista = `<div class="cal-scroll" tabindex="0" aria-label="Tabella dei prezzi, scorre di lato"><table class="cal">
      <thead><tr><th scope="col">Città</th>${colonne.map((d) => `<th scope="col"><span>${esc(['dom', 'lun', 'mar', 'mer', 'gio', 'ven', 'sab'][weekday(d)])}</span>${Number(d.slice(8))}${prossimi ? ` ${esc(['gen', 'feb', 'mar', 'apr', 'mag', 'giu', 'lug', 'ago', 'set', 'ott', 'nov', 'dic'][Number(d.slice(5, 7)) - 1])}` : ''}</th>`).join('')}</tr></thead>
      <tbody>${righe.map((r) => `<tr><th scope="row"><a href="/calendario?tipo=${tipoSel}&mese=${mese}&citta=${encodeURIComponent(r.slug)}">${esc(r.nome)}</a></th>${r.vals.map((v, i) => `<td>${cella(v, colonne[i], r)}</td>`).join('')}</tr>`).join('')}</tbody>
    </table></div>`;
  }
  const bc = breadcrumbs([['/', 'MondoVERSO'], ['/calendario', 'Calendario prezzi']]);
  const titoloCitta = cittaSel ? ` Roma – ${nomi.get(cittaSel)}` : '';
  const body = `
<section class="page-head"><div class="wrap">
  ${bc.html}
  <h1>Calendario prezzi${esc(titoloCitta)}</h1>
  <p class="lead">${tipoSel === 'ven' ? 'Il prezzo del volo andata e ritorno per ogni weekend, dal venerdì alla domenica' : 'Il prezzo del volo andata e ritorno in giornata, per ogni giorno'}: a persona, da Roma. Trova la data più economica, poi apri l'offerta.</p>
</div></section>
<section class="section section-tight"><div class="wrap">
  <form class="filters" action="/calendario" method="get" data-autosubmit>
    <label><span>Tipo</span><select name="tipo">${Object.entries(TIPI).map(([k, v]) => `<option value="${k}"${k === tipoSel ? ' selected' : ''}>${v}</option>`).join('')}</select></label>
    <label><span>Mese</span><select name="mese">${tipoSel === 'ven' ? `<option value=""${prossimi ? ' selected' : ''}>Prossimi weekend</option>` : ''}${(mesi.length ? mesi : [mese]).map((m) => `<option value="${m}"${m === mese && !prossimi ? ' selected' : ''}>${esc(fmtMonth(m))}</option>`).join('')}</select></label>
    <label><span>Città</span><select name="citta"><option value="">Tutte</option>${cittaList.map(([s, n]) => `<option value="${esc(s)}"${s === cittaSel ? ' selected' : ''}>${esc(n)}</option>`).join('')}</select></label>
    <noscript><button class="btn btn-ink" type="submit">Mostra</button></noscript>
  </form>
  <div class="legend"><span><i class="dot dot-best"></i>Il più economico</span><span><i class="dot dot-check"></i>Controllato: apre la nostra offerta</span><span><i class="dot dot-hint"></i>Indicativo: apre Google Voli, da verificare</span></div>
  ${vista || empty(`Nessun prezzo ${prossimi ? 'per i prossimi weekend' : `per ${esc(fmtMonth(mese))}`}. Prova un altro mese o un altro tipo di viaggio.`, '<a class="btn btn-ink" href="/offerte">Le offerte di oggi</a>')}
  ${mesi.length > 1 ? `<nav class="month-nav" aria-label="Altri mesi">${tipoSel === 'ven' ? `<a href="/calendario${cittaSel ? `?citta=${encodeURIComponent(cittaSel)}` : ''}"${prossimi ? ' aria-current="page"' : ''}>Prossimi weekend</a>` : ''}${mesi.map((m) => `<a href="/calendario?tipo=${tipoSel}&mese=${m}${cittaSel ? `&citta=${encodeURIComponent(cittaSel)}` : ''}"${m === mese && !prossimi ? ' aria-current="page"' : ''}>${esc(fmtMonth(m))}</a>`).join('')}</nav>` : ''}
</div></section>`;
  send(res, 200, page({
    title: `Calendario prezzi voli da Roma${titoloCitta ? `:${titoloCitta}` : ''}${prossimi ? ', prossimi weekend' : `, ${fmtMonth(mese)}`} | MondoVERSO`,
    description: `I ${tipoSel === 'ven' ? 'weekend' : 'giorni'} più economici per volare da Roma${cittaSel ? ` a ${nomi.get(cittaSel)}` : ''}${prossimi ? ' nei prossimi mesi' : ` a ${fmtMonth(mese)}`}, città per città.`,
    path: `/calendario${cittaSel || q.tipo || q.mese ? `?${new URLSearchParams(Object.entries({ tipo: q.tipo ? tipoSel : '', mese: q.mese ? mese : '', citta: cittaSel }).filter(([, v]) => v)).toString()}` : ''}`,
    current: 'calendario', bodyClass: 'page-cal', jsonld: [bc.jsonld], body,
  }));
}
