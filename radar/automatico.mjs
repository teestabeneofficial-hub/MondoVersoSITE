/**
 * MondoVERSO: il radar automatico. Gira ogni mattina su GitHub (.github/workflows/radar.yml),
 * cerca i voli da Roma con Apify e pubblica le offerte sul sito (Supabase).
 *
 * Segreti di GitHub (Settings > Secrets and variables > Actions):
 *   APIFY_TOKEN           la chiave API di Apify
 *   SUPABASE_SERVICE_KEY  la chiave segreta di Supabase (Project Settings > API Keys > secret)
 * Facoltativi (Variables): MAX_RIGHE (righe Apify al giorno, 110), SOGLIA_MESE_USD (3.5).
 *
 * Prova senza scrivere niente: PROVA=1 node radar/automatico.mjs
 */
import { appendFileSync } from 'node:fs';
import * as L from './logica.mjs';

const ENV = process.env;
const APIFY_TOKEN = ENV.APIFY_TOKEN || '';
const APIFY_BASE = (ENV.APIFY_BASE || 'https://api.apify.com').replace(/\/$/, '');
const SB_URL = (ENV.SUPABASE_URL || 'https://xssiiwontwrddcexfyvs.supabase.co').replace(/\/$/, '');
const SB_KEY = ENV.SUPABASE_SERVICE_KEY || '';
const SITE = (ENV.SITE_URL || 'https://www.mondoverso.com').replace(/\/$/, '');
const PROVA = ENV.PROVA === '1';
const MAX_RIGHE = Number(ENV.MAX_RIGHE) || 110;            // righe Apify al giorno (1 riga = 0,001 $)
const SOGLIA_MESE = Number(ENV.SOGLIA_MESE_USD) || 3.5;    // spesa Apify del mese oltre cui il radar si ferma
const SOLO = (ENV.SOLO || '').split(',').map((s) => s.trim()).filter(Boolean); // weekend, gite, ponti, calendario
const OGGI = ENV.OGGI ? new Date(`${ENV.OGGI}T12:00:00`) : new Date();
const KLOOK = 'https://klook.tpx.gr/1Gj58DIR';

const ROMA = L.trovaCitta('Roma');
const ADULTI = 1;
const REGOLE = {
  ven: { depFrom: '19:00', retFrom: '19:00', retBy: '23:59', retMode: 'partenza', directOnly: true, maxPrice: 0, perLeg: 3, adults: ADULTI, exploreN: 12, ovunqueN: 2 },
  ponte: { depFrom: '19:00', retFrom: '18:00', retBy: '23:59', retMode: 'partenza', directOnly: true, maxPrice: 0, perLeg: 3, adults: ADULTI, exploreN: 12, ovunqueN: 2 },
  giorno: { depFrom: '06:00', depTo: '10:00', retFrom: '17:00', retBy: '23:59', retMode: 'partenza', directOnly: true, maxPrice: 0, perLeg: 4, adults: ADULTI, oreMin: 6 },
};
// Città buone per una gita in giornata da Roma (voli corti, partenze la mattina e ritorni la sera)
const GITE = ['Barcellona', 'Londra', 'Parigi', 'Budapest', 'Vienna', 'Praga', 'Amsterdam', 'Bruxelles', 'Madrid', 'Malta', 'Atene', 'Monaco di Baviera', 'Berlino', 'Valencia'];
// Città del calendario prezzi, a rotazione: una a settimana per i weekend (domenica), una per le gite (mercoledì)
const CAL_WEEKEND = ['Barcellona', 'Londra', 'Parigi', 'Valencia', 'Lisbona', 'Amsterdam', 'Budapest', 'Praga', 'Atene', 'Vienna', 'Madrid', 'Berlino', 'Malta', 'Bruxelles'];
const CAL_GITE = ['Barcellona', 'Londra', 'Parigi', 'Budapest', 'Vienna', 'Praga', 'Amsterdam', 'Bruxelles'];

const log = (...a) => console.log(...a);
const riepilogo = [];
const nota = (s) => { riepilogo.push(s); log(s); };
const slug = (n) => String(n || '').normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');
const giornoAnno = Math.floor((Date.UTC(OGGI.getFullYear(), OGGI.getMonth(), OGGI.getDate()) - Date.UTC(OGGI.getFullYear(), 0, 0)) / 86400000);
const oggi = L.ymd(OGGI);
const vuole = (k) => !SOLO.length || SOLO.includes(k);

/* ---------- Apify, con il conto delle righe ---------- */
let righe = 0;
const RIGHE_PAGATE = new Set(['flight', 'search', 'calendar_day', 'destination']);
class Basta extends Error {}
async function apify(body, stima) {
  if (righe + stima > MAX_RIGHE) throw new Basta(`budget del giorno raggiunto (${righe} righe usate, ne servirebbero altre ${stima})`);
  const r = await fetch(`${APIFY_BASE}/v2/acts/lergassy~google-flights-scraper/run-sync-get-dataset-items?timeout=280`, {
    method: 'POST', headers: { Authorization: `Bearer ${APIFY_TOKEN}`, 'Content-Type': 'application/json' }, body: JSON.stringify(body),
    signal: AbortSignal.timeout(300000),
  });
  const j = await r.json().catch(() => null);
  if (!r.ok) {
    if (r.status === 402 || /limit|credit|usage/i.test(JSON.stringify(j || ''))) throw new Basta('Apify: credito del mese finito');
    throw new Error(`Apify ${r.status}: ${JSON.stringify(j || '').slice(0, 200)}`);
  }
  const items = Array.isArray(j) ? j : [];
  righe += items.filter((x) => x && RIGHE_PAGATE.has(x.type)).length;
  return items;
}
async function spesaDelMese() {
  try {
    const r = await fetch(`${APIFY_BASE}/v2/users/me/limits`, { headers: { Authorization: `Bearer ${APIFY_TOKEN}` }, signal: AbortSignal.timeout(20000) });
    const j = await r.json();
    const d = j && j.data;
    return d ? { usato: Number(d.current && d.current.monthlyUsageUsd) || 0, limite: Number(d.limits && d.limits.maxMonthlyUsageUsd) || 0 } : null;
  } catch (e) { return null; }
}

/* ---------- Ricerche ---------- */
async function cercaCitta(destino, w) {
  // Al massimo due aeroporti per città (Londra ne ha sei): costa meno e i più economici sono quasi sempre i primi
  const dest = Object.assign({}, destino, { codes: destino.codes.slice(0, 2) });
  const task = { origin: ROMA, dest, w };
  const rules = REGOLE[w.mode];
  const stimaDir = L.legRoutes(task, 'out').length * (rules.perLeg + 1);
  const items = [];
  for (const dir of ['out', 'back']) {
    const routes = L.legRoutes(task, dir);
    for (let i = 0; i < routes.length; i += L.TRATTE_PER_CHIAMATA) items.push(...await apify(L.apifyRoutesBody(task, rules, routes.slice(i, i + L.TRATTE_PER_CHIAMATA), dir), stimaDir));
  }
  const sp = L.splitApifyLegs(items, task);
  const res = L.filterLegs(sp.outs, sp.rets, task, rules);
  if (!res.best) return null;
  res.insights = L.apifyInsights(items, task);
  res.affare = L.valutaAffare(res.best.total, res.insights, [res.best.out, res.best.back]);
  return { task, r: res };
}
async function meteMigliori(w, n) {
  const rules = Object.assign({}, REGOLE[w.mode], { ovunqueN: n });
  const items = await apify(L.apifyExploreBody(ROMA.codes[0], w, rules), rules.exploreN);
  return L.pickCheapestCities(L.exploreCitiesApify(items), ROMA, n).map((m) => m.city);
}

/* ---------- Righe per il sito (stesse colonne del radar sul computer) ---------- */
function bookingCitta(citta, w) {
  const p = new URLSearchParams({ ss: citta, checkin: w.dep, checkout: w.ret, group_adults: String(ADULTI), no_rooms: '1', group_children: '0', lang: 'it' });
  return 'https://www.booking.com/searchresults.it.html?' + p.toString();
}
function riga(e) {
  const t = e.task, b = e.r.best, w = t.w;
  let outL = L.linkVoloConDati(b.out, ADULTI), backL = L.linkVoloConDati(b.back, ADULTI);
  if (outL === backL) { outL = L.googleLegLink(b.out); backL = L.googleLegLink(b.back); }
  const af = e.r.affare || {};
  const notti = Math.round((Date.parse(w.ret) - Date.parse(w.dep)) / 86400000);
  const s = slug(t.dest.nome);
  return {
    id: `${ROMA.codes[0]}-${w.dep}-${w.ret}-${s}`,
    origine: ROMA.codes[0], origine_nome: 'Roma', destinazione: b.out.to, citta: t.dest.nome, citta_slug: s, paese: t.dest.paese || null,
    formula: w.mode, ricorrenza: w.nome || null, andata: w.dep, ritorno: w.ret, notti,
    ora_andata: L.hmOf(b.out.dep), arrivo_andata: L.hmOf(b.out.arr) || null, ora_ritorno: L.hmOf(b.back.dep), arrivo_ritorno: L.hmOf(b.back.arr) || null,
    compagnia: b.out.airline || null, volo: b.out.flight || null, compagnia_ritorno: b.back.airline || null, volo_ritorno: b.back.flight || null,
    aeroporto_andata: b.out.to || null, aeroporto_ritorno: b.back.from || null,
    prezzo_andata: Math.round(b.out.price), prezzo_ritorno: Math.round(b.back.price), prezzo_volo: Math.round(b.total),
    trolley: b.out.carry > 0 && b.back.carry > 0 ? true : (b.out.carry === 0 || b.back.carry === 0 ? false : null),
    affare: af.label || null, prezzo_abituale: af.label && af.tipico ? Math.round(af.tipico) : null, livello_prezzo: af.livello || null,
    link_volo: outL, link_andata: outL, link_ritorno: backL, link_hotel: notti > 0 ? bookingCitta(t.dest.nome, w) : null, link_esperienze: KLOOK,
    persone: ADULTI, totale: null, pubblicata_il: new Date().toISOString(),
  };
}

/* ---------- Supabase (chiave segreta: scrive senza accesso) ---------- */
async function sb(path, opts = {}) {
  if (PROVA && opts.method && opts.method !== 'GET') { log(`  [prova] ${opts.method} ${path.split('?')[0]} ${opts.body ? opts.body.length + ' righe' : ''}`); return null; }
  const headers = Object.assign({ apikey: SB_KEY, 'Content-Type': 'application/json' }, /^eyJ/.test(SB_KEY) ? { Authorization: `Bearer ${SB_KEY}` } : {}, opts.headers || {});
  const r = await fetch(`${SB_URL}/rest/v1/${path}`, { method: opts.method || 'GET', headers, body: opts.body ? JSON.stringify(opts.body) : undefined, signal: AbortSignal.timeout(30000) });
  const txt = await r.text();
  if (!r.ok) throw new Error(`Supabase ${r.status}: ${txt.slice(0, 300)}`);
  return txt ? JSON.parse(txt) : null;
}
async function pubblicaOfferte(rows) {
  if (!rows.length) return;
  // Le offerte già complete (hotel scelto da te dal radar) tengono l'hotel: cambia solo il volo
  const ids = rows.map((r) => `"${r.id}"`).join(',');
  const complete = PROVA ? [] : await sb(`offerte?select=id,prezzo_hotel,tassa&completo=eq.true&id=in.(${encodeURIComponent(ids)})`);
  const perId = new Map((complete || []).map((c) => [c.id, c]));
  rows.forEach((r) => { const c = perId.get(r.id); if (c && c.prezzo_hotel != null) r.totale = r.prezzo_volo + Number(c.prezzo_hotel) + (Number(c.tassa) || 0); });
  await sb('offerte?on_conflict=id', { method: 'POST', headers: { Prefer: 'resolution=merge-duplicates,return=minimal' }, body: rows });
  const citta = [...new Map(rows.map((r) => [r.citta_slug, { slug: r.citta_slug, nome: r.citta, paese: r.paese }])).values()];
  await sb('citta?on_conflict=slug', { method: 'POST', headers: { Prefer: 'resolution=ignore-duplicates,return=minimal' }, body: citta });
}
async function pubblicaCalendario(citta, tipo, giorni) {
  const s = slug(citta.nome), orig = ROMA.codes[0];
  const validi = giorni.filter((g) => tipo !== 'ven' || L.weekdayOf(g.data) === 5);
  if (!validi.length) return 0;
  const min = Math.min(...validi.map((g) => g.prezzo));
  const rows = validi.map((g) => ({ id: `${orig}-${s}-${tipo}-${g.data}`, origine: orig, origine_nome: 'Roma', citta: citta.nome, citta_slug: s, paese: citta.paese || null,
    formula: tipo, data: g.data, ritorno: tipo === 'giorno' ? g.data : L.addDays(g.data, 2), notti: tipo === 'giorno' ? 0 : 2,
    prezzo: Math.round(L.aPersona(g.prezzo, ADULTI)), piu_economico: g.prezzo === min, aggiornato_il: new Date().toISOString() }));
  await sb(`calendario?citta_slug=eq.${encodeURIComponent(s)}&formula=eq.${tipo}&origine=eq.${orig}`, { method: 'DELETE' });
  await sb('calendario?on_conflict=id', { method: 'POST', headers: { Prefer: 'resolution=merge-duplicates,return=minimal' }, body: rows });
  return rows.length;
}

/* ---------- Il piano di oggi ---------- */
function pianoDiOggi() {
  const p = [];
  const weekend = L.nextWeekends(4, OGGI).map((w) => Object.assign(w, { mode: 'ven' })).filter((w) => w.dep > oggi);
  if (vuole('weekend') && weekend.length) {
    p.push({ tipo: 'weekend', w: weekend[0], mete: 2 });
    // La domenica c'è il calendario: un weekend solo, per restare nel budget del giorno
    if (weekend.length > 1 && !(OGGI.getDay() === 0 && vuole('calendario'))) p.push({ tipo: 'weekend', w: weekend[1 + (giornoAnno % (weekend.length - 1))], mete: 2 });
  }
  if (vuole('gite') && giornoAnno % 2 === 0) {
    const giorni = L.prossimiGiorni(2, [6, 0], OGGI).filter((g) => g.dep > L.addDays(oggi, 1));
    if (giorni.length) p.push({ tipo: 'gita', w: giorni[(giornoAnno / 2) % giorni.length | 0], citta: L.trovaCitta(GITE[(giornoAnno / 2 | 0) % GITE.length]) });
  }
  if (vuole('ponti') && (OGGI.getDay() === 1 || SOLO.includes('ponti'))) {
    const ponte = L.pontiItaliani(6, OGGI, true).find((x) => x.dep > L.addDays(oggi, 3));
    if (ponte) p.push({ tipo: 'ponte', w: ponte, mete: 2 });
  }
  if (vuole('calendario') && (OGGI.getDay() === 0 || SOLO.includes('calendario'))) {
    p.push({ tipo: 'calendario', formula: 'ven', citta: L.trovaCitta(CAL_WEEKEND[Math.floor(giornoAnno / 7) % CAL_WEEKEND.length]), giorni: 60 });
  }
  if (vuole('calendario') && (OGGI.getDay() === 3 || SOLO.includes('calendario'))) {
    p.push({ tipo: 'calendario', formula: 'giorno', citta: L.trovaCitta(CAL_GITE[Math.floor(giornoAnno / 7) % CAL_GITE.length]), giorni: 30 });
  }
  return p;
}

async function main() {
  if (!APIFY_TOKEN) throw new Error('Manca il segreto APIFY_TOKEN');
  if (!SB_KEY && !PROVA) throw new Error('Manca il segreto SUPABASE_SERVICE_KEY');
  nota(`Radar automatico MondoVERSO, ${oggi}${PROVA ? ' (prova: non scrive sul sito)' : ''}`);
  // La chiave di Supabase funziona? (una lettura con la chiave segreta: se è sbagliata risponde 401)
  if (SB_KEY) {
    try { await sb('offerte?select=id&limit=1'); nota('Sito: collegato al database.'); }
    catch (e) { throw new Error(`la chiave SUPABASE_SERVICE_KEY non funziona (${e.message.slice(0, 80)})`); }
  }
  const spesa = await spesaDelMese();
  if (spesa) {
    nota(`Apify questo mese: ${spesa.usato.toFixed(2)} $ usati${spesa.limite ? ` su ${spesa.limite} $` : ''}.`);
    const tetto = spesa.limite ? Math.min(SOGLIA_MESE, spesa.limite - 0.5) : SOGLIA_MESE;
    if (spesa.usato >= tetto) { nota(`Mi fermo: oltre ${tetto.toFixed(2)} $ il credito resta per il radar sul computer.`); return; }
  }
  const piano = pianoDiOggi();
  nota(`Piano: ${piano.map((x) => `${x.tipo} ${x.w ? x.w.dep : x.citta.nome}`).join(', ') || 'niente'}.`);
  const trovate = [];
  let calendari = 0;
  for (const voce of piano) {
    try {
      if (voce.tipo === 'calendario') {
        const items = await apify(L.calendarioBody(ROMA.codes[0], voce.citta.codes[0], voce.formula, voce.giorni, ADULTI, true), voce.giorni);
        const giorni = L.parseCalendario(items);
        const n = await pubblicaCalendario(voce.citta, voce.formula, giorni);
        calendari += n;
        nota(`Calendario ${voce.formula === 'ven' ? 'weekend' : 'gite'} ${voce.citta.nome}: ${n} date.`);
        continue;
      }
      const citta = voce.citta ? [voce.citta] : await meteMigliori(voce.w, voce.mete);
      for (const c of citta) {
        const e = await cercaCitta(c, voce.w);
        if (e) { trovate.push(riga(e)); nota(`${voce.tipo} ${voce.w.dep}${voce.w.ret !== voce.w.dep ? '–' + voce.w.ret : ''} ${c.nome}: ${e.r.best.total} €${e.r.affare && e.r.affare.label ? ' (' + e.r.affare.label + ')' : ''}`); }
        else nota(`${voce.tipo} ${voce.w.dep} ${c.nome}: nessun volo con gli orari giusti.`);
      }
    } catch (err) {
      if (err instanceof Basta) { nota(`Mi fermo: ${err.message}.`); break; }
      nota(`Errore su ${voce.tipo}: ${err.message}`);
    }
  }
  // Pulizia: offerte passate e offerte di solo volo non più controllate da 5 giorni; calendario passato
  const vecchie = new Date(Date.now() - 5 * 86400000).toISOString();
  await sb(`offerte?ritorno=lt.${oggi}`, { method: 'DELETE' });
  await sb(`offerte?completo=eq.false&pubblicata_il=lt.${encodeURIComponent(vecchie)}`, { method: 'DELETE' });
  await sb(`calendario?data=lt.${oggi}`, { method: 'DELETE' });
  await pubblicaOfferte(trovate);
  nota(`Fatto: ${trovate.length} offerte e ${calendari} date del calendario pubblicate su ${SITE}. Righe Apify usate oggi: ${righe} (circa ${(righe * 0.001).toFixed(2)} $).`);
}

main().catch((e) => { nota(`Errore: ${e.message}`); process.exitCode = 1; })
  .finally(() => { if (ENV.GITHUB_STEP_SUMMARY) appendFileSync(ENV.GITHUB_STEP_SUMMARY, riepilogo.map((r) => `- ${r}`).join('\n') + '\n'); });
