/**
 * MondoVERSO: dati e regole comuni a tutte le pagine generate dal server.
 * Le offerte arrivano da Supabase (tabelle "offerte", "citta", "calendario"), scritte dal radar.
 */
export const SUPABASE_URL = process.env.SUPABASE_URL || 'https://xssiiwontwrddcexfyvs.supabase.co';
export const SUPABASE_KEY = process.env.SUPABASE_KEY || 'sb_publishable_x4yu2ZdVMscmzgsN7k1f8Q_zfEyDRNg';
export const SITE = (process.env.SITE_URL || 'https://www.mondoverso.com').replace(/\/$/, '');
export const WHATSAPP = process.env.WHATSAPP_CHANNEL || 'https://whatsapp.com/channel/0029Vb9e1TUEawdtD6A6ht2u';
export const INSTAGRAM = process.env.INSTAGRAM_URL || '';
export const EMAIL = process.env.CONTACT_EMAIL || 'andrea.lampitto@borsaviaggi.net';
export const ORIGINE = 'Roma';
// Il sito mostra solo le partenze da Roma (Fiumicino, Ciampino o "tutti gli aeroporti di Roma")
const ROMA = 'FCO,CIA,ROM';

// I formati delle offerte: il radar scrive "formula", il sito mostra queste parole
export const FORMULE = {
  ven: { nome: 'Weekend', slug: 'weekend' },
  sab: { nome: 'Weekend corto', slug: 'weekend' },
  giorno: { nome: 'Gita in giornata', slug: 'gite-in-giornata' },
  ponte: { nome: 'Ponte', slug: 'ponti' },
};
export const formula = (o) => FORMULE[o && o.formula] || FORMULE.ven;

export const esc = (s) => String(s == null ? '' : s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
export const num = (n) => (n == null || n === '' || !Number.isFinite(Number(n)) ? null : Number(n));
export const euro = (n) => (num(n) == null ? '' : `${Math.round(Number(n)).toLocaleString('it-IT')} €`);
export const price = (o) => (o.completo && num(o.totale) != null ? Number(o.totale) : Number(o.prezzo_volo));
export const priceNote = (o) => {
  if (!o.completo) return Number(o.notti) === 0 ? 'a persona, volo andata e ritorno in giornata' : 'a persona, volo andata e ritorno';
  return num(o.tassa) != null ? 'a persona, volo + hotel + tassa di soggiorno' : 'a persona, volo + hotel';
};
export const offerPath = (id) => `/offerta/${encodeURIComponent(id)}`;
export const cityPath = (slug) => `/voli/${encodeURIComponent(slug)}`;
export const slugify = (s) => String(s || '').normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');

// Oggi a Roma, in formato AAAA-MM-GG
export function today() {
  return new Intl.DateTimeFormat('en-CA', { timeZone: 'Europe/Rome', year: 'numeric', month: '2-digit', day: '2-digit' }).format(new Date());
}
const toDate = (s) => new Date(`${String(s).slice(0, 10)}T12:00:00Z`);
export const addDays = (s, n) => { const d = toDate(s); d.setUTCDate(d.getUTCDate() + n); return d.toISOString().slice(0, 10); };
export const weekday = (s) => toDate(s).getUTCDay();
export const fmtDay = (s) => toDate(s).toLocaleDateString('it-IT', { weekday: 'short', day: 'numeric', month: 'short', timeZone: 'UTC' }).replace(/\./g, '');
export const fmtDayLong = (s) => toDate(s).toLocaleDateString('it-IT', { weekday: 'long', day: 'numeric', month: 'long', timeZone: 'UTC' });
export const fmtMonth = (ym) => toDate(`${ym}-15`).toLocaleDateString('it-IT', { month: 'long', year: 'numeric', timeZone: 'UTC' });
export const monthName = (ym) => toDate(`${ym}-15`).toLocaleDateString('it-IT', { month: 'long', timeZone: 'UTC' });
export const nightsWord = (n) => (Number(n) === 0 ? 'in giornata' : `${n} ${Number(n) === 1 ? 'notte' : 'notti'}`);
export const daysBetween = (a, b) => Math.round((toDate(b) - toDate(a)) / 86400000);
// "ven 8 – dom 10 gen" oppure "sab 9 gen" per una gita
export function fmtRange(a, b) {
  if (!b || a === b) return fmtDay(a);
  const da = toDate(a), db = toDate(b);
  const g = (d) => d.toLocaleDateString('it-IT', { weekday: 'short', timeZone: 'UTC' }).replace('.', '');
  const m = (d) => d.toLocaleDateString('it-IT', { month: 'short', timeZone: 'UTC' }).replace('.', '');
  return da.getUTCMonth() === db.getUTCMonth()
    ? `${g(da)} ${da.getUTCDate()} – ${g(db)} ${db.getUTCDate()} ${m(db)}`
    : `${g(da)} ${da.getUTCDate()} ${m(da)} – ${g(db)} ${db.getUTCDate()} ${m(db)}`;
}
// "3 ore fa", per dire quanto è fresca un'offerta
export function relTime(iso) {
  if (!iso) return '';
  const min = Math.max(0, Math.round((Date.now() - Date.parse(iso)) / 60000));
  if (min < 2) return 'adesso';
  if (min < 60) return `${min} minuti fa`;
  const h = Math.round(min / 60);
  if (h < 24) return h === 1 ? "un'ora fa" : `${h} ore fa`;
  const g = Math.round(h / 24);
  return g === 1 ? 'ieri' : `${g} giorni fa`;
}
export const isLastMinute = (o, oggi) => { const d = daysBetween(oggi, o.andata); return d >= 0 && d <= 7; };
export const isDeal = (o) => !!o.affare || o.livello_prezzo === 'basso';
export const sconto = (o) => {
  const p = price(o), t = num(o.prezzo_abituale);
  return t && t > p ? Math.round((1 - p / t) * 100) : 0;
};

// Le raccolte: ognuna ha un indirizzo, un titolo per Google e una regola
export const RACCOLTE = [
  { slug: '', nome: 'Tutte', h1: 'Voli low cost da Roma', title: 'Voli low cost da Roma: offerte controllate oggi', intro: 'Tutte le offerte di oggi da Fiumicino e Ciampino: weekend, gite in giornata e ponti, con il prezzo andata e ritorno a persona.', test: () => true },
  { slug: 'weekend', nome: 'Weekend', h1: 'Weekend low cost da Roma', title: 'Weekend low cost da Roma: voli venerdì – domenica', intro: 'Parti il venerdì dopo il lavoro e torni la domenica sera. Voli andata e ritorno da Roma, con hotel quando lo troviamo a buon prezzo.', test: (o) => o.formula === 'ven' || o.formula === 'sab' || !o.formula },
  { slug: 'gite-in-giornata', nome: 'Gite in giornata', h1: 'Gite in giornata in aereo da Roma', title: 'Gite di un giorno in aereo da Roma: andata la mattina, ritorno la sera', intro: 'Parti la mattina presto, torni la sera dello stesso giorno. Niente hotel: solo il volo andata e ritorno, con almeno sei ore sul posto.', test: (o) => o.formula === 'giorno' },
  { slug: 'ponti', nome: 'Ponti e festivi', h1: 'Ponti e festivi: voli da Roma', title: 'Ponti e festivi da Roma: voli low cost per i giorni di festa', intro: 'Pasqua, 25 aprile, 1 maggio, 2 giugno, Ognissanti, Immacolata e Natale: le partenze per sfruttare i giorni di festa senza ferie, o con una sola.', test: (o) => o.formula === 'ponte' },
  { slug: 'last-minute', nome: 'Last minute', h1: 'Voli last minute da Roma', title: 'Voli last minute da Roma: partenze nei prossimi 7 giorni', intro: 'Le partenze dei prossimi sette giorni. Prezzi che cambiano in fretta: controllali prima di decidere.', test: (o, oggi) => isLastMinute(o, oggi) },
  { slug: 'sotto-50-euro', nome: 'Sotto 50 €', h1: 'Voli da Roma sotto 50 € andata e ritorno', title: 'Voli da Roma sotto 50 euro andata e ritorno', intro: 'Andata e ritorno a persona sotto i 50 euro.', test: (o) => price(o) <= 50 },
  { slug: 'sotto-100-euro', nome: 'Sotto 100 €', h1: 'Viaggi da Roma sotto 100 €', title: 'Viaggi low cost da Roma sotto 100 euro', intro: 'Tutto quello che costa al massimo 100 euro a persona: il prezzo che vedi è quello finale dell\'offerta.', test: (o) => price(o) <= 100 },
  { slug: 'volo-e-hotel', nome: 'Volo + hotel', h1: 'Volo + hotel da Roma', title: 'Pacchetti volo + hotel da Roma per il weekend', intro: 'Offerte con il volo e un hotel scelto da noi, vicino al centro e con buone recensioni, in un solo prezzo a persona.', test: (o) => !!o.completo },
  { slug: 'affari', nome: 'Affari', h1: 'Gli affari di oggi da Roma', title: 'Affari voli da Roma: prezzi sotto il solito', intro: 'Prezzi più bassi del solito per quella tratta, secondo lo storico dei prezzi di Google Voli.', test: (o) => isDeal(o) },
  { slug: 'salvate', nome: 'Salvate', h1: 'Le offerte che hai salvato', title: 'Le tue offerte salvate', intro: 'Le offerte che hai salvato con il cuore, su questo dispositivo.', test: () => true, privata: true },
];
export const raccolta = (slug) => RACCOLTE.find((r) => r.slug === (slug || ''));

// Lettura da Supabase con la chiave pubblica (solo i dati visibili a tutti)
export async function rest(path) {
  const ctrl = new AbortController();
  const timer = setTimeout(() => ctrl.abort(), 6000);
  try {
    const r = await fetch(`${SUPABASE_URL}/rest/v1/${path}`, { headers: { apikey: SUPABASE_KEY, Accept: 'application/json' }, signal: ctrl.signal });
    if (!r.ok) return [];
    const j = await r.json();
    return Array.isArray(j) ? j : [];
  } catch (e) {
    return [];
  } finally {
    clearTimeout(timer);
  }
}
// Le offerte ancora valide (ritorno da oggi in poi), dalla più economica
export async function offerteValide(filtro = '') {
  const rows = await rest(`offerte?select=*&ritorno=gte.${today()}&origine=in.(${ROMA})${filtro}&order=andata.asc&limit=500`);
  return rows.filter((o) => o.andata >= today()).sort((a, b) => price(a) - price(b));
}
export const caricaCitta = () => rest('citta?select=slug,nome,paese,intro,foto,luoghi,consigli');
export const caricaCalendario = (filtro = '') => rest(`calendario?select=*&data=gte.${today()}&origine=in.(${ROMA})${filtro}&order=data.asc&limit=3000`);

/* Foto delle città: quella salvata nella tabella "citta", altrimenti quella della voce di Wikipedia.
   Le foto restano in memoria finché la funzione è attiva, e le pagine sono in cache sulla rete di Vercel. */
const FOTO = new Map();
const thumb = (u, w) => (u && /\/thumb\//.test(u) ? u.replace(/\/\d+px-/, `/${w}px-`) : u);
async function wiki(titolo) {
  const ctrl = new AbortController();
  const timer = setTimeout(() => ctrl.abort(), 2500);
  try {
    const r = await fetch(`https://it.wikipedia.org/api/rest_v1/page/summary/${encodeURIComponent(titolo)}`, {
      headers: { 'User-Agent': `MondoVERSO/2.0 (${SITE}; ${EMAIL})`, Accept: 'application/json' }, signal: ctrl.signal });
    if (!r.ok) return null;
    const j = await r.json();
    if (j.type === 'disambiguation' || !j.thumbnail) return null;
    return { foto: thumb(j.thumbnail.source, 960), grande: thumb(j.thumbnail.source, 1280), credito: 'Wikipedia', pagina: j.content_urls && j.content_urls.desktop ? j.content_urls.desktop.page : '' };
  } catch (e) {
    return null;
  } finally {
    clearTimeout(timer);
  }
}
export async function fotoCitta(nome, paese, salvata) {
  if (salvata && /^https?:\/\//.test(salvata)) return { foto: salvata, grande: salvata, credito: '' };
  const k = `${nome}|${paese || ''}`;
  if (FOTO.has(k)) return FOTO.get(k);
  if (process.env.MV_NO_WIKI) return null;
  let f = await wiki(nome);
  if (!f && paese) f = await wiki(`${nome} (${paese})`);
  FOTO.set(k, f);
  return f;
}
// Le foto di tutte le città di un elenco di offerte, in parallelo
export async function fotoPerOfferte(offers, citta) {
  const perSlug = new Map((citta || []).map((c) => [c.slug, c]));
  const slugs = [...new Set(offers.map((o) => o.citta_slug))];
  const out = new Map();
  await Promise.all(slugs.map(async (s) => {
    const o = offers.find((x) => x.citta_slug === s), c = perSlug.get(s);
    out.set(s, await fotoCitta(o.citta, o.paese || (c && c.paese), (c && c.foto) || o.foto));
  }));
  return out;
}

// Il prezzo più basso di ogni città
export function perCitta(offers) {
  const m = new Map();
  offers.forEach((o) => { const x = m.get(o.citta_slug); if (!x || price(o) < price(x)) m.set(o.citta_slug, o); });
  return [...m.values()].sort((a, b) => price(a) - price(b));
}

// Ricerca su Google Voli per una data precisa (per i prezzi del calendario non ancora controllati)
export function googleFlights(citta, dep, ret) {
  return 'https://www.google.com/travel/flights?hl=it&curr=EUR&q=' + encodeURIComponent(`Flights to ${citta} from Rome on ${dep}${ret && ret !== dep ? ` through ${ret}` : ''}`);
}

export function send(res, status, html, cache = 's-maxage=300, stale-while-revalidate=3600') {
  res.statusCode = status;
  res.setHeader('Content-Type', 'text/html; charset=utf-8');
  res.setHeader('Cache-Control', status === 200 ? cache : 's-maxage=60');
  res.end(html);
}
