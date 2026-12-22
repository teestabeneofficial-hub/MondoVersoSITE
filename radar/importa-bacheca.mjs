/**
 * MondoVERSO: porta sul sito le offerte della Bacheca MondoVERSO (claude.ai).
 * Ogni giorno un'attività programmata di Claude legge la Bacheca e scrive radar/bacheca.json in questo repository;
 * GitHub (.github/workflows/bacheca.yml) lancia questo script, che pubblica le offerte su Supabase.
 * Non usa Apify: i prezzi sono quelli già controllati dalla Bacheca.
 *
 * Segreto di GitHub: SUPABASE_SERVICE_KEY. Prova senza scrivere: PROVA=1 node radar/importa-bacheca.mjs
 */
import { readFileSync, appendFileSync } from 'node:fs';

const ENV = process.env;
const SB_URL = (ENV.SUPABASE_URL || 'https://xssiiwontwrddcexfyvs.supabase.co').replace(/\/$/, '');
const SB_KEY = ENV.SUPABASE_SERVICE_KEY || '';
const PROVA = ENV.PROVA === '1';
const FILE = ENV.BACHECA_FILE || new URL('./bacheca.json', import.meta.url);
const KLOOK = 'https://klook.tpx.gr/1Gj58DIR';
const riepilogo = [];
const nota = (s) => { riepilogo.push(s); console.log(s); };

const slug = (n) => String(n || '').normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');
const num = (x) => (x == null || x === '' || !Number.isFinite(Number(x)) ? null : Number(x));
const ora = (iso) => (String(iso || '').match(/T(\d{2}:\d{2})/) || [])[1] || null;
const giorno = (iso) => String(iso || '').slice(0, 10);
const oggi = () => new Intl.DateTimeFormat('en-CA', { timeZone: 'Europe/Rome' }).format(new Date());
const tondo = (n) => (num(n) == null ? null : Math.round(Number(n) * 100) / 100);
const ROMA = new Set(['FCO', 'CIA', 'ROM']);

// Le feste che fanno di un weekend un "ponte" (come nella Bacheca)
function ponte(andata, ritorno) {
  const y = Number(andata.slice(0, 4));
  const feste = { [`${y}-04-25`]: '25 aprile', [`${y}-05-01`]: '1º maggio', [`${y}-06-02`]: '2 giugno', [`${y}-06-29`]: 'Santi Pietro e Paolo', [`${y}-08-15`]: 'Ferragosto', [`${y}-11-01`]: 'Ognissanti', [`${y}-12-08`]: 'Immacolata', [`${y}-12-25`]: 'Natale', [`${y}-12-26`]: 'Natale', [`${y}-01-01`]: 'Capodanno', [`${y + 1}-01-01`]: 'Capodanno', [`${y}-01-06`]: 'Epifania' };
  for (let d = new Date(`${andata}T12:00:00Z`); d.toISOString().slice(0, 10) <= ritorno; d.setUTCDate(d.getUTCDate() + 1)) {
    const k = d.toISOString().slice(0, 10);
    if (feste[k]) return feste[k];
  }
  return null;
}

// Un'offerta della Bacheca → una riga della tabella "offerte" del sito
function riga(o, adulti) {
  const m = o.meta || {}, v = m.voli || {}, a = v.andata || {}, r = v.ritorno || {}, h = m.hotel || null;
  const andata = o.andata || giorno(a.partenza), ritorno = o.ritorno || giorno(r.partenza);
  if (!m.citta || !andata || !ritorno || !a.partenza || !r.partenza) return { scarta: 'mancano città, date o voli' };
  const nota = String((m.ricontrollo && m.ricontrollo.nota) || '');
  if (/da verificare a mano|NON PUBBLICARE/i.test(nota)) return { scarta: 'da verificare a mano' };
  if (o.fonte === 'lastminute' && m.sottoLimite === false) return { scarta: 'sopra il limite del last minute' };
  const fonte = o.fonte === 'lastminute' ? 'lastminute' : o.fonte === 'avviso' || o.fonte === 'lampo' ? 'lampo' : 'proposta';
  const volo = num(v.totalePersona) != null ? Number(v.totalePersona) : num(m.prezzoPersona) != null ? Number(m.prezzoPersona) : (num(a.prezzoPersona) || 0) + (num(r.prezzoPersona) || 0);
  if (!(volo > 0)) return { scarta: 'manca il prezzo del volo' };
  const hotelOk = h && h.nome && num(h.totalePersona) != null && !h.stima;
  const notti = Math.max(0, Math.round((Date.parse(`${ritorno}T12:00:00Z`) - Date.parse(`${andata}T12:00:00Z`)) / 86400000));
  const totale = hotelOk ? (num(m.pacchettoPersona) != null ? Number(m.pacchettoPersona) : volo + Number(h.totalePersona)) : null;
  const festa = ponte(andata, ritorno);
  const s = slug(m.citta), orig = ROMA.has(a.da) ? a.da : 'FCO';
  const livelli = [a.livello, r.livello].map((x) => String(x || '').toLowerCase());
  return {
    id: `${orig}-${andata}-${ritorno}-${s}`,
    origine: orig, origine_nome: 'Roma', destinazione: a.a || null, citta: m.citta, citta_slug: s, paese: m.paese || null,
    formula: festa && notti >= 3 ? 'ponte' : 'ven', ricorrenza: festa && notti >= 3 ? festa : null, andata, ritorno, notti,
    ora_andata: ora(a.partenza), arrivo_andata: ora(a.arrivo), ora_ritorno: ora(r.partenza), arrivo_ritorno: ora(r.arrivo),
    compagnia: a.compagnia || null, volo: a.numero || null, compagnia_ritorno: r.compagnia || null, volo_ritorno: r.numero || null,
    aeroporto_andata: a.a || null, aeroporto_ritorno: r.da || null,
    prezzo_andata: tondo(a.prezzoPersona), prezzo_ritorno: tondo(r.prezzoPersona), prezzo_volo: tondo(volo),
    trolley: v.trolleyIncluso === true ? true : v.trolleyIncluso === false ? false : null,
    hotel: hotelOk ? h.nome : null,
    hotel_info: hotelOk ? [h.voto ? `voto ${String(h.voto).replace('.', ',')} su 10` : '', h.recensioni ? `${Number(h.recensioni).toLocaleString('it-IT')} recensioni` : '', h.zona || ''].filter(Boolean).join(', ') : null,
    hotel_fonte: hotelOk ? 'Booking.com' : null, prezzo_hotel: hotelOk ? tondo(h.totalePersona) : null, tassa: null,
    totale: tondo(totale), completo: !!hotelOk,
    affare: null, prezzo_abituale: null, livello_prezzo: livelli.every((x) => x === 'low') ? 'basso' : livelli.some((x) => x === 'high') ? 'alto' : 'nella norma',
    link_volo: a.link || v.cercaInsieme || null, link_andata: a.link || null, link_ritorno: r.link || null,
    link_hotel: hotelOk ? h.link || null : null, link_esperienze: KLOOK,
    persone: num(adulti) || 2, stasera: false, posizione: 0,
    attivita: (Array.isArray(m.daVedere) ? m.daVedere : []).slice(0, 8).map((x) => ({ nome: typeof x === 'string' ? x : x.nome || String(x) })),
    ristoranti: [],
    pubblicata_il: (m.ricontrollo && m.ricontrollo.quando) || m.rilevato || new Date().toISOString(),
    fonte, perche: m.perche ? String(m.perche).slice(0, 400) : m.sogliaMotivo ? String(m.sogliaMotivo).slice(0, 400) : null,
  };
}

async function sb(path, opts = {}) {
  if (PROVA && opts.method && opts.method !== 'GET') { console.log(`  [prova] ${opts.method} ${path.split('?')[0]} ${opts.body ? opts.body.length + ' righe' : ''}`); return null; }
  const headers = Object.assign({ apikey: SB_KEY, 'Content-Type': 'application/json' }, /^eyJ/.test(SB_KEY) ? { Authorization: `Bearer ${SB_KEY}` } : {}, opts.headers || {});
  const res = await fetch(`${SB_URL}/rest/v1/${path}`, { method: opts.method || 'GET', headers, body: opts.body ? JSON.stringify(opts.body) : undefined, signal: AbortSignal.timeout(30000) });
  const txt = await res.text();
  if (!res.ok) throw new Error(`Supabase ${res.status}: ${txt.slice(0, 300)}`);
  return txt ? JSON.parse(txt) : null;
}

async function main() {
  if (!SB_KEY && !PROVA) throw new Error('Manca il segreto SUPABASE_SERVICE_KEY');
  const dati = JSON.parse(readFileSync(FILE, 'utf8'));
  const adesso = oggi();
  nota(`Offerte dalla Bacheca MondoVERSO (file del ${String(dati.aggiornato || '').slice(0, 16).replace('T', ' ')})${PROVA ? ' (prova: non scrive sul sito)' : ''}`);
  const righe = [];
  for (const o of dati.offerte || []) {
    const r = riga(o, dati.adulti);
    if (r.scarta) { nota(`Salto ${(o.meta && o.meta.citta) || '?'}: ${r.scarta}.`); continue; }
    if (r.andata <= adesso) continue;
    if (righe.some((x) => x.id === r.id)) continue;
    righe.push(r);
  }
  if (righe.length) {
    await sb('offerte?on_conflict=id', { method: 'POST', headers: { Prefer: 'resolution=merge-duplicates,return=minimal' }, body: righe });
    const citta = [...new Map(righe.map((r) => [r.citta_slug, { slug: r.citta_slug, nome: r.citta, paese: r.paese }])).values()];
    await sb('citta?on_conflict=slug', { method: 'POST', headers: { Prefer: 'resolution=ignore-duplicates,return=minimal' }, body: citta });
  }
  // Esperienze da prenotare e guida pratica delle città (collection "citta" della Bacheca)
  const citta = Object.values(dati.citta || {}).filter((c) => c && c.citta).map((c) => ({
    slug: slug(c.citta), nome: c.citta, paese: c.paese || null,
    esperienze: (Array.isArray(c.esperienze) ? c.esperienze : []).filter((e) => e && e.titolo && /^https:\/\//.test(String(e.link || ''))).slice(0, 8),
    guida: c.guida && typeof c.guida === 'object' ? c.guida : {},
  }));
  if (citta.length) {
    await sb('citta?on_conflict=slug', { method: 'POST', headers: { Prefer: 'resolution=merge-duplicates,return=minimal' }, body: citta });
    nota(`Guide ed esperienze aggiornate: ${citta.map((c) => `${c.nome} (${c.esperienze.length})`).join(', ')}.`);
  }
  // Offerte e calendari pubblicati dalla scheda Radar della Bacheca: sono già nel formato del sito
  const togli = (r) => { const x = Object.assign({}, r); delete x.tipo; delete x.salvato; return x; };
  const dalRadar = (Array.isArray(dati.righe) ? dati.righe : []).filter((r) => r && r.id && r.citta_slug && String(r.ritorno) >= adesso).map(togli).map((r) => Object.assign(r, { fonte: 'radar' }));
  if (dalRadar.length) {
    await sb('offerte?on_conflict=id', { method: 'POST', headers: { Prefer: 'resolution=merge-duplicates,return=minimal' }, body: dalRadar });
    const nuove = [...new Map(dalRadar.map((r) => [r.citta_slug, { slug: r.citta_slug, nome: r.citta, paese: r.paese || null }])).values()];
    try { await sb('citta?on_conflict=slug', { method: 'POST', headers: { Prefer: 'resolution=ignore-duplicates,return=minimal' }, body: nuove }); } catch (e) { /* le città che ci sono già restano */ }
    nota(`Dal Radar della Bacheca: ${dalRadar.map((r) => `${r.citta} ${r.totale || r.prezzo_volo} €`).join(', ')}.`);
  }
  for (const c of (Array.isArray(dati.calendari) ? dati.calendari : [])) {
    const righeCal = (c.righe || []).filter((r) => r && r.id && String(r.data) >= adesso);
    if (!c.citta_slug || !c.formula || !c.origine || !righeCal.length) continue;
    await sb(`calendario?citta_slug=eq.${encodeURIComponent(c.citta_slug)}&formula=eq.${encodeURIComponent(c.formula)}&origine=eq.${encodeURIComponent(c.origine)}`, { method: 'DELETE' });
    await sb('calendario?on_conflict=id', { method: 'POST', headers: { Prefer: 'resolution=merge-duplicates,return=minimal' }, body: righeCal });
    nota(`Calendario dal Radar: ${c.citta_slug} (${righeCal.length} date).`);
  }
  // Ponti e festività della Bacheca (lavoro del 1 e del 15 del mese): prezzi indicativi a persona, solo volo
  const ponti = (Array.isArray(dati.ponti) ? dati.ponti : []).filter((p) => p && p.andata > adesso && Array.isArray(p.mete) && p.mete.length);
  if (ponti.length) {
    const righePonti = [];
    ponti.forEach((p) => {
      const notti = Math.max(1, Math.round((Date.parse(p.ritorno) - Date.parse(p.andata)) / 86400000));
      const mete = p.mete.filter((m) => m && m.citta && Number(m.prezzo) > 0);
      const min = Math.min(...mete.map((m) => Number(m.prezzo)));
      mete.forEach((m) => {
        const orig = (Array.isArray(m.aeroporti) && m.aeroporti.find((a) => a === 'FCO' || a === 'CIA')) || 'FCO';
        righePonti.push({ id: `ponte-${p.id || p.andata}-${slug(m.citta)}`, origine: orig, origine_nome: 'Roma', citta: m.citta, citta_slug: slug(m.citta), paese: m.paese || null,
          formula: 'ponte', nome: p.nome || null, destinazione: m.destinazione || m.codice || null, data: p.andata, ritorno: p.ritorno, notti,
          prezzo: Math.round(Number(m.prezzo)), piu_economico: Number(m.prezzo) === min, aggiornato_il: p.controllato || new Date().toISOString() });
      });
    });
    await sb('calendario?formula=eq.ponte', { method: 'DELETE' });
    if (righePonti.length) await sb('calendario?on_conflict=id', { method: 'POST', headers: { Prefer: 'resolution=merge-duplicates,return=minimal' }, body: righePonti });
    nota(`Ponti: ${ponti.map((p) => `${p.nome} (${p.mete.length} mete)`).join(', ')}.`);
  }
  await sb(`calendario?data=lt.${adesso}`, { method: 'DELETE' });
  await sb(`offerte?ritorno=lt.${adesso}`, { method: 'DELETE' });
  // Specchio della Bacheca: sul sito restano solo le offerte che oggi sono nella Bacheca
  const tenere = [...new Set([...righe, ...dalRadar].map((r) => r.id))];
  if (tenere.length) {
    const lista = tenere.map((id) => `"${id.replace(/"/g, '')}"`).join(',');
    await sb(`offerte?id=not.in.(${encodeURIComponent(lista)})`, { method: 'DELETE' });
  } else nota('Nessuna offerta nella Bacheca: le offerte del sito restano come sono.');
  nota(`Pubblicate ${righe.length} offerte: ${righe.map((r) => `${r.citta} ${r.totale || r.prezzo_volo} €`).join(', ') || 'nessuna'}.`);
}

main().catch((e) => { nota(`Errore: ${e.message}`); process.exitCode = 1; })
  .finally(() => { if (ENV.GITHUB_STEP_SUMMARY) appendFileSync(ENV.GITHUB_STEP_SUMMARY, riepilogo.map((r) => `- ${r}`).join('\n') + '\n'); });
