// MondoVERSO: link affiliati Stay22 (programma "mondoverso").
// Ogni link a hotel ed esperienze passa da qui e diventa un link Stay22 (Allez), che porta sulla stessa pagina
// del sito di prenotazione con il nostro codice affiliato. Documentazione: https://dev.stay22.com/docs/allez
// Voli: Ryanair, easyJet e Wizz Air restano link diretti alla compagnia (prezzo più basso, nessun programma affiliati);
// le ricerche dei voli aprono Kayak tramite Stay22 (category=flight), che paga MondoVERSO sulle prenotazioni.

export const STAY22_AID = process.env.STAY22_AID || 'mondoverso';

// Tutti i link affiliati di MondoVERSO in un posto solo.
// Stay22 (codice "mondoverso"): hotel, esperienze GetYourGuide, ricerche voli Kayak → funzioni qui sotto.
// Travelpayouts: link brevi già pronti, creati da Andre nel suo account.
export const TP_MARKER = process.env.TP_MARKER || '713942';  // Partner ID Travelpayouts di Andre
export const KIWI = 'https://kiwi.tpx.gr/OncimOIu';           // Kiwi.com: voli scontati da Roma (pagina generale)

// Kiwi.com con tratta, date e persone già inserite (link affiliato Travelpayouts, formato verificato:
// porta alla ricerca di Kiwi con affilid che contiene il Partner ID)
export function kiwiVoli({ da, a, andata, ritorno, adulti = 1, sub = 'sito' }) {
  if (!/^[A-Z]{3}$/.test(String(da || '')) || !/^[A-Z]{3}$/.test(String(a || '')) || !andata) return KIWI;
  const k = new URLSearchParams({ from: da, to: a, departure: andata });
  if (ritorno) k.set('return', ritorno);
  k.set('adults', String(adulti)); k.set('lang', 'it'); k.set('currency', 'EUR');
  const s = String(sub).replace(/[^A-Za-z0-9_]/g, '_').slice(0, 40);
  return `https://c111.travelpayouts.com/click?shmarker=${TP_MARKER}.${s}&promo_id=3791&source_type=customlink&type=click&custom_url=${encodeURIComponent('https://www.kiwi.com/deep?' + k.toString())}`;
}
export const SERVIZI = [                                       // servizi utili per il viaggio (Travelpayouts)
  { nome: 'Airalo', ico: '📱', testo: 'eSIM per internet all\'estero, senza costi di roaming', url: 'https://airalo.tpx.gr/OPVeiRJJ' },
  { nome: 'Welcome Pickups', ico: '🚕', testo: 'Transfer prenotato dall\'aeroporto all\'hotel', url: 'https://tpx.gr/mYYGygma' },
  { nome: 'Localrent', ico: '🚗', testo: 'Noleggio auto da agenzie locali', url: 'https://localrent.tpx.gr/h3UvqhF8' },
  { nome: 'Kiwi.com', ico: '✈️', testo: 'Altri voli scontati in partenza da Roma', url: KIWI },
];
const ALLEZ = 'https://www.stay22.com/allez/';

// Dominio del sito di prenotazione → nome del fornitore per Stay22
const FORNITORI = [
  [/(^|\.)booking\.com$/, 'booking'],
  [/(^|\.)expedia\.[a-z.]+$/, 'expedia'],
  [/(^|\.)(hotels|hoteles|hoteis)\.com$/, 'hotelscom'],
  [/(^|\.)(vrbo\.com|abritel\.fr|fewo-direkt\.de|stayz\.com\.au|bookabach\.co\.nz)$/, 'vrbo'],
  [/(^|\.)agoda\.com$/, 'agoda'],
  [/(^|\.)getyourguide\.[a-z.]+$/, 'getyourguide'],
];

// Stay22 vuole il trattino basso come separatore nella campagna (il trattino la spezza nei report)
export const campagna = (...parti) => parti.filter(Boolean).join('_').normalize('NFD').replace(/[\u0300-\u036f]/g, '')
  .toLowerCase().replace(/[^a-z0-9_]+/g, '_').replace(/_+/g, '_').replace(/^_|_$/g, '').slice(0, 80);

const qs = (o) => Object.entries(o).filter(([, v]) => v != null && v !== '').map(([k, v]) => `${k}=${encodeURIComponent(v)}`).join('&');

export function fornitore(url) {
  try {
    const h = new URL(url).hostname.toLowerCase();
    const f = FORNITORI.find(([re]) => re.test(h));
    return f ? f[1] : null;
  } catch (e) { return null; }
}

export const giaAffiliato = (url) => /^https:\/\/(www\.)?stay22\.com\/allez\//.test(String(url || ''));

// Trasforma un link di Booking/Expedia/GetYourGuide... nel link Stay22. Gli altri link restano come sono.
export function affiliato(url, camp = 'sito') {
  if (!url || typeof url !== 'string') return url;
  if (giaAffiliato(url)) return url;
  const f = fornitore(url);
  if (!f) return url;
  // Stay22 non porta da solo date e persone del link: le passiamo a parte (verificato su Booking)
  const extra = {};
  try {
    const s = new URL(url).searchParams;
    const d = (v) => (/^\d{4}-\d{2}-\d{2}$/.test(v || '') ? v : null);
    extra.checkin = d(s.get('checkin')); extra.checkout = d(s.get('checkout'));
    const ad = s.get('group_adults') || s.get('adults'); if (/^\d{1,2}$/.test(ad || '')) extra.adults = ad;
  } catch (e) { /* link senza parametri */ }
  return `${ALLEZ}${f}?${qs({ aid: STAY22_AID, campaign: camp, ...extra, link: url })}`;
}

// Ricerca hotel su Booking in una città, per le date del viaggio
export function cercaHotel({ citta, paese, checkin, checkout, adulti = 2, camp = 'sito' }) {
  return `${ALLEZ}booking?${qs({ aid: STAY22_AID, campaign: camp, address: [citta, paese].filter(Boolean).join(' '), checkin, checkout, adults: adulti, lang: 'it', currency: 'EUR' })}`;
}

// Esperienze e tour in una città per le date del viaggio: la ricerca di GetYourGuide, tramite Stay22
export function cercaEsperienze({ citta, checkin, checkout, camp = 'sito' }) {
  const s = new URLSearchParams({ q: citta });
  if (checkin) { s.set('date_from', checkin); s.set('date_to', checkout || checkin); }
  return affiliato(`https://www.getyourguide.it/s/?${s.toString()}`, camp);
}

// Ricerca voli su Kayak tramite Stay22. Senza aeroporto di arrivo, Kayak usa quello più vicino alla città.
export function cercaVoli({ da, a, citta, paese, andata, ritorno, adulti = 1, camp = 'sito_voli' }) {
  const iata = (x) => (/^[A-Z]{3}$/.test(String(x || '')) ? x : null);
  return `${ALLEZ}kayak?${qs({ aid: STAY22_AID, campaign: camp, category: 'flight', fromiata: iata(da) || 'FCO', toiata: iata(a),
    address: iata(a) ? null : [citta, paese].filter(Boolean).join(' '), checkin: andata, checkout: ritorno || null, adults: adulti, lang: 'it', currency: 'EUR' })}`;
}

// Link che appartengono al programma affiliati (per i controlli)
export const eAffiliato = (url) => giaAffiliato(url) || /klook\.tpx\.gr|tp\.media|tpx\.gr/.test(String(url || ''));
