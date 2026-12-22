/* Logica del radar dei voli, copiata da radar-voli.html (versione 10): stesse regole del radar sul computer. Non modificarla a mano: se cambia il radar, va ricopiata. */
const CITTA_DATI = [
  ['Roma', 'Italia', ['FCO', 'CIA']], ['Milano', 'Italia', ['MXP', 'LIN', 'BGY']], ['Napoli', 'Italia', ['NAP']],
  ['Venezia', 'Italia', ['VCE', 'TSF']], ['Torino', 'Italia', ['TRN']], ['Bologna', 'Italia', ['BLQ']],
  ['Firenze', 'Italia', ['FLR']], ['Pisa', 'Italia', ['PSA']], ['Genova', 'Italia', ['GOA']], ['Verona', 'Italia', ['VRN']],
  ['Trieste', 'Italia', ['TRS']], ['Bari', 'Italia', ['BRI']], ['Brindisi', 'Italia', ['BDS']], ['Palermo', 'Italia', ['PMO']],
  ['Catania', 'Italia', ['CTA']], ['Trapani', 'Italia', ['TPS']], ['Cagliari', 'Italia', ['CAG']], ['Olbia', 'Italia', ['OLB']],
  ['Alghero', 'Italia', ['AHO']], ['Lamezia Terme', 'Italia', ['SUF']], ['Reggio Calabria', 'Italia', ['REG']],
  ['Pescara', 'Italia', ['PSR']], ['Ancona', 'Italia', ['AOI']], ['Perugia', 'Italia', ['PEG']],
  ['Barcellona', 'Spagna', ['BCN']], ['Madrid', 'Spagna', ['MAD']], ['Valencia', 'Spagna', ['VLC']], ['Siviglia', 'Spagna', ['SVQ']],
  ['Malaga', 'Spagna', ['AGP']], ['Palma di Maiorca', 'Spagna', ['PMI']], ['Ibiza', 'Spagna', ['IBZ']], ['Minorca', 'Spagna', ['MAH']],
  ['Alicante', 'Spagna', ['ALC']], ['Bilbao', 'Spagna', ['BIO']], ['Saragozza', 'Spagna', ['ZAZ']], ['Girona', 'Spagna', ['GRO']],
  ['Granada', 'Spagna', ['GRX']], ['Santiago di Compostela', 'Spagna', ['SCQ']], ['Tenerife', 'Spagna', ['TFS', 'TFN']],
  ['Gran Canaria', 'Spagna', ['LPA']], ['Lanzarote', 'Spagna', ['ACE']], ['Fuerteventura', 'Spagna', ['FUE']],
  ['Lisbona', 'Portogallo', ['LIS']], ['Porto', 'Portogallo', ['OPO']], ['Faro', 'Portogallo', ['FAO']],
  ['Madeira', 'Portogallo', ['FNC']], ['Azzorre', 'Portogallo', ['PDL']],
  ['Parigi', 'Francia', ['CDG', 'ORY', 'BVA']], ['Nizza', 'Francia', ['NCE']], ['Marsiglia', 'Francia', ['MRS']], ['Lione', 'Francia', ['LYS']],
  ['Bordeaux', 'Francia', ['BOD']], ['Tolosa', 'Francia', ['TLS']], ['Nantes', 'Francia', ['NTE']], ['Montpellier', 'Francia', ['MPL']],
  ['Strasburgo', 'Francia', ['SXB']], ['Bastia', 'Francia', ['BIA']], ['Ajaccio', 'Francia', ['AJA']],
  ['Londra', 'Regno Unito', ['LGW', 'STN', 'LTN', 'LHR', 'LCY', 'SEN']], ['Edimburgo', 'Regno Unito', ['EDI']],
  ['Manchester', 'Regno Unito', ['MAN']], ['Liverpool', 'Regno Unito', ['LPL']], ['Bristol', 'Regno Unito', ['BRS']],
  ['Birmingham', 'Regno Unito', ['BHX']], ['Glasgow', 'Regno Unito', ['GLA']], ['Belfast', 'Regno Unito', ['BFS']],
  ['Dublino', 'Irlanda', ['DUB']], ['Cork', 'Irlanda', ['ORK']],
  ['Amsterdam', 'Paesi Bassi', ['AMS']], ['Eindhoven', 'Paesi Bassi', ['EIN']], ['Rotterdam', 'Paesi Bassi', ['RTM']],
  ['Bruxelles', 'Belgio', ['BRU', 'CRL']], ['Lussemburgo', 'Lussemburgo', ['LUX']],
  ['Berlino', 'Germania', ['BER']], ['Monaco di Baviera', 'Germania', ['MUC']], ['Francoforte', 'Germania', ['FRA']],
  ['Amburgo', 'Germania', ['HAM']], ['Colonia', 'Germania', ['CGN']], ['Düsseldorf', 'Germania', ['DUS']],
  ['Stoccarda', 'Germania', ['STR']], ['Norimberga', 'Germania', ['NUE']], ['Dortmund', 'Germania', ['DTM']],
  ['Brema', 'Germania', ['BRE']], ['Lipsia', 'Germania', ['LEJ']], ['Hannover', 'Germania', ['HAJ']], ['Memmingen', 'Germania', ['FMM']],
  ['Zurigo', 'Svizzera', ['ZRH']], ['Ginevra', 'Svizzera', ['GVA']], ['Basilea', 'Svizzera', ['BSL']],
  ['Vienna', 'Austria', ['VIE']], ['Salisburgo', 'Austria', ['SZG']], ['Innsbruck', 'Austria', ['INN']],
  ['Copenaghen', 'Danimarca', ['CPH']], ['Billund', 'Danimarca', ['BLL']], ['Stoccolma', 'Svezia', ['ARN', 'NYO']],
  ['Göteborg', 'Svezia', ['GOT']], ['Oslo', 'Norvegia', ['OSL']], ['Helsinki', 'Finlandia', ['HEL']], ['Reykjavik', 'Islanda', ['KEF']],
  ['Praga', 'Repubblica Ceca', ['PRG']], ['Budapest', 'Ungheria', ['BUD']], ['Varsavia', 'Polonia', ['WAW', 'WMI']],
  ['Cracovia', 'Polonia', ['KRK']], ['Danzica', 'Polonia', ['GDN']], ['Breslavia', 'Polonia', ['WRO']],
  ['Bratislava', 'Slovacchia', ['BTS']], ['Lubiana', 'Slovenia', ['LJU']], ['Zagabria', 'Croazia', ['ZAG']],
  ['Spalato', 'Croazia', ['SPU']], ['Dubrovnik', 'Croazia', ['DBV']], ['Pola', 'Croazia', ['PUY']], ['Zara', 'Croazia', ['ZAD']],
  ['Belgrado', 'Serbia', ['BEG']], ['Sarajevo', 'Bosnia ed Erzegovina', ['SJJ']], ['Podgorica', 'Montenegro', ['TGD']],
  ['Tirana', 'Albania', ['TIA']], ['Skopje', 'Macedonia del Nord', ['SKP']], ['Sofia', 'Bulgaria', ['SOF']],
  ['Bucarest', 'Romania', ['OTP']], ['Cluj-Napoca', 'Romania', ['CLJ']], ['Iasi', 'Romania', ['IAS']], ['Timisoara', 'Romania', ['TSR']],
  ['Chisinau', 'Moldavia', ['RMO']], ['Vilnius', 'Lituania', ['VNO']], ['Kaunas', 'Lituania', ['KUN']], ['Riga', 'Lettonia', ['RIX']],
  ['Tallinn', 'Estonia', ['TLL']],
  ['Atene', 'Grecia', ['ATH']], ['Salonicco', 'Grecia', ['SKG']], ['Corfù', 'Grecia', ['CFU']], ['Heraklion', 'Grecia', ['HER']],
  ['Chania', 'Grecia', ['CHQ']], ['Rodi', 'Grecia', ['RHO']], ['Santorini', 'Grecia', ['JTR']], ['Mykonos', 'Grecia', ['JMK']],
  ['Kos', 'Grecia', ['KGS']], ['Zante', 'Grecia', ['ZTH']], ['Cefalonia', 'Grecia', ['EFL']],
  ['Malta', 'Malta', ['MLA']], ['Larnaca', 'Cipro', ['LCA']], ['Pafos', 'Cipro', ['PFO']],
  ['Istanbul', 'Turchia', ['IST', 'SAW']], ['Antalya', 'Turchia', ['AYT']], ['Smirne', 'Turchia', ['ADB']],
  ['Bodrum', 'Turchia', ['BJV']], ['Dalaman', 'Turchia', ['DLM']],
  ['Marrakech', 'Marocco', ['RAK']], ['Casablanca', 'Marocco', ['CMN']], ['Fes', 'Marocco', ['FEZ']], ['Tangeri', 'Marocco', ['TNG']],
  ['Agadir', 'Marocco', ['AGA']], ['Tunisi', 'Tunisia', ['TUN']], ['Djerba', 'Tunisia', ['DJE']],
  ['Il Cairo', 'Egitto', ['CAI']], ['Sharm el-Sheikh', 'Egitto', ['SSH']], ['Hurghada', 'Egitto', ['HRG']],
  ['Tel Aviv', 'Israele', ['TLV']], ['Amman', 'Giordania', ['AMM']], ['Beirut', 'Libano', ['BEY']],
];
const normName = (s) => String(s || '').normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase().replace(/[^a-z0-9]+/g, ' ').trim();
const CITTA = CITTA_DATI.map(([nome, paese, codes]) => ({ nome, paese, codes }));
const PER_NOME = new Map(CITTA.map((c) => [normName(c.nome), c]));
const PER_CODICE = new Map();
const normIso = (s) => String(s || '').replace(' ', 'T');
const dayOf = (iso) => normIso(iso).slice(0, 10);
const hmOf = (iso) => normIso(iso).slice(11, 16);
const TRATTE_PER_CHIAMATA = 8;
CITTA.forEach((c) => c.codes.forEach((code) => PER_CODICE.set(code, c)));
function pad2(n) { return String(n).padStart(2, '0'); }
function ymd(d) { return `${d.getFullYear()}-${pad2(d.getMonth() + 1)}-${pad2(d.getDate())}`; }
function nextWeekends(count, oggi) {
  const base = oggi ? new Date(oggi) : new Date();
  const d = new Date(base.getFullYear(), base.getMonth(), base.getDate(), 12);
  while (d.getDay() !== 5) d.setDate(d.getDate() + 1);
  const out = [];
  for (let i = 0; i < count; i++) {
    const ven = new Date(d); ven.setDate(d.getDate() + 7 * i);
    const dom = new Date(ven); dom.setDate(ven.getDate() + 2);
    out.push({ dep: ymd(ven), ret: ymd(dom) });
  }
  return out;
}
function addDays(ymdStr, n) { const [y, m, d] = ymdStr.split('-').map(Number); const x = new Date(y, m - 1, d + n, 12); return ymd(x); }
function weekdayOf(ymdStr) { const [y, m, d] = ymdStr.split('-').map(Number); return new Date(y, m - 1, d, 12).getDay(); }
function prossimiGiorni(settimane, giorni, oggi) {
  const base = ymd(oggi ? new Date(oggi) : new Date());
  const out = [];
  for (let i = 1; i <= settimane * 7; i++) {
    const d = addDays(base, i);
    if (giorni.includes(weekdayOf(d))) out.push({ dep: d, ret: d, mode: 'giorno' });
  }
  return out;
}
function pasqua(y) {
  const a = y % 19, b = Math.floor(y / 100), c = y % 100, d = Math.floor(b / 4), e = b % 4, f = Math.floor((b + 8) / 25), g = Math.floor((b - f + 1) / 3);
  const hh = (19 * a + b - d - g + 15) % 30, i = Math.floor(c / 4), k = c % 4, l = (32 + 2 * e + 2 * i - hh - k) % 7, m = Math.floor((a + 11 * hh + 22 * l) / 451);
  const month = Math.floor((hh + l - 7 * m + 114) / 31), day = ((hh + l - 7 * m + 114) % 31) + 1;
  return ymd(new Date(y, month - 1, day, 12));
}
function festeItaliane(y, roma) {
  const f = new Map([[`${y}-01-01`, 'Capodanno'], [`${y}-01-06`, 'Epifania'], [`${y}-04-25`, '25 aprile'], [`${y}-05-01`, '1º maggio'],
    [`${y}-06-02`, '2 giugno'], [`${y}-08-15`, 'Ferragosto'], [`${y}-11-01`, 'Ognissanti'], [`${y}-12-08`, 'Immacolata'], [`${y}-12-25`, 'Natale'], [`${y}-12-26`, 'Natale']]);
  const p = pasqua(y);
  f.set(p, 'Pasqua'); f.set(addDays(p, 1), 'Pasqua');
  if (roma) f.set(`${y}-06-29`, 'Santi Pietro e Paolo');
  return f;
}
function pontiItaliani(mesi, oggi, roma) {
  const start = ymd(oggi ? new Date(oggi) : new Date());
  const [sy, sm, sd] = start.split('-').map(Number);
  const end = ymd(new Date(sy, sm - 1 + mesi, sd, 12));
  const feste = new Map();
  for (let y = sy; y <= Number(end.slice(0, 4)) + 1; y++) festeItaliane(y, roma !== false).forEach((v, k) => feste.set(k, v));
  const libero = (d) => { const w = weekdayOf(d); return w === 0 || w === 6 || feste.has(d); };
  const ponte = (d) => !libero(d) && libero(addDays(d, -1)) && libero(addDays(d, 1)) && (feste.has(addDays(d, -1)) || feste.has(addDays(d, 1)));
  const out = [];
  let d = addDays(start, -4), blocco = [];
  const chiudi = () => {
    if (blocco.length >= 3) {
      const infrasett = blocco.filter((x) => feste.has(x) && ![0, 6].includes(weekdayOf(x)));
      const dep = addDays(blocco[0], -1), ret = blocco[blocco.length - 1];
      if (infrasett.length && dep > start && dep <= end) out.push({ dep, ret, mode: 'ponte', nome: [...new Set(blocco.filter((x) => feste.has(x)).map((x) => feste.get(x)))].join(' e ') });
    }
    blocco = [];
  };
  while (d <= addDays(end, 6)) { if (libero(d) || ponte(d)) blocco.push(d); else chiudi(); d = addDays(d, 1); }
  chiudi();
  return out;
}
function ryanairLink(leg, adults) {
  const a = String(adults || 1);
  const p = new URLSearchParams({
    adults: a, teens: '0', children: '0', infants: '0', dateOut: dayOf(leg.dep), dateIn: '', isConnectedFlight: 'false', isReturn: 'false',
    discount: '0', promoCode: '', originIata: leg.from, destinationIata: leg.to,
    tpAdults: a, tpTeens: '0', tpChildren: '0', tpInfants: '0', tpStartDate: dayOf(leg.dep), tpEndDate: '', tpDiscount: '0', tpPromoCode: '',
    tpOriginIata: leg.from, tpDestinationIata: leg.to,
  });
  return 'https://www.ryanair.com/it/it/trip/flights/select?' + p.toString();
}
function googleLegLink(leg) {
  return 'https://www.google.com/travel/flights?hl=it&curr=EUR&q=' + encodeURIComponent(`One way flight from ${leg.from} to ${leg.to} on ${dayOf(leg.dep)}`);
}
function legRoutes(task, dir) {
  const routes = [];
  task.origin.codes.forEach((o) => task.dest.codes.forEach((d) => {
    if (dir !== 'back') routes.push({ origin: o, destination: d, departureDate: task.w.dep });
    if (dir !== 'out') routes.push({ origin: d, destination: o, departureDate: task.w.ret });
  }));
  return routes;
}
function apifyRoutesBody(task, rules, routes, dir) {
  const body = {
    routes: routes || legRoutes(task, dir), adults: rules.adults, currency: 'EUR', market: 'IT', language: 'it', cabinClass: 'economy',
    sortBy: 'price', maxResults: rules.perLeg, resolveBookingOptions: true, maxBookingResolutions: rules.perLeg,
    includeRunSummary: false, includeSearchSummary: true, includePriceInsights: true,
  };
  if (dir === 'out') { body.departureTimeFrom = rules.depFrom; if (rules.depTo) body.departureTimeTo = rules.depTo; }
  else if (dir === 'back') { body.departureTimeFrom = rules.retFrom; if (rules.retMode !== 'arrivo' && rules.retBy && rules.retBy < '23:59') body.departureTimeTo = rules.retBy; }
  else body.departureTimeFrom = rules.depFrom < rules.retFrom ? rules.depFrom : rules.retFrom;
  if (rules.directOnly) body.maxStops = '0';
  return body;
}
function apifyInsights(items, task) {
  const oSet = new Set(task.origin.codes), dSet = new Set(task.dest.codes), ins = { out: null, back: null };
  (Array.isArray(items) ? items : []).forEach((f) => {
    if (!f || f.type !== 'search' || !(Number(f.typicalPrice) > 0)) return;
    const dir = oSet.has(f.origin) && dSet.has(f.destination) ? 'out' : dSet.has(f.origin) && oSet.has(f.destination) ? 'back' : '';
    if (!dir) return;
    const cur = ins[dir], t = Number(f.typicalPrice);
    if (!cur || t < cur.typical) ins[dir] = { typical: t, low: Number(f.typicalPriceLow) || null, high: Number(f.typicalPriceHigh) || null, level: f.priceLevel || null };
  });
  return ins;
}
function valutaAffare(total, ins, legs) {
  const out = { tipico: null, pct: null, label: null, livello: null };
  if (ins && ins.out && ins.back && ins.out.typical && ins.back.typical) {
    out.tipico = ins.out.typical + ins.back.typical;
    out.pct = 1 - total / out.tipico;
    if (out.pct >= 0.15) out.label = `−${Math.round(out.pct * 100)}% rispetto al solito`;
  }
  const lv = (legs || []).map((l) => l && l.livello).filter(Boolean);
  if (lv.length === 2) out.livello = lv.every((x) => x === 'low') ? 'basso' : lv.some((x) => x === 'high') ? 'alto' : 'nella norma';
  return out;
}
function apifyExploreBody(originCode, w, rules) {
  const body = { exploreAnywhere: true, origin: originCode, departureDate: w.dep, returnDate: w.ret, adults: rules.adults,
    currency: 'EUR', market: 'IT', language: 'it', maxDestinations: rules.exploreN, includeRunSummary: false };
  if (rules.directOnly) body.maxStops = '0';
  return body;
}
function opzioniDaBooking(f) {
  const seen = new Set();
  return (Array.isArray(f.bookingOptions) ? f.bookingOptions : [])
    .filter((o) => o && o.bookingUrl && Number(o.price) > 0)
    .sort((a, b) => Number(a.price) - Number(b.price))
    .filter((o) => { if (seen.has(o.bookingUrl)) return false; seen.add(o.bookingUrl); return true; })
    .slice(0, 3).map((o) => ({ seller: o.seller || 'sito', price: Number(o.price), url: o.bookingUrl, isAirline: !!o.isAirline }));
}
function apifyBooking(f) {
  const opts = Array.isArray(f.bookingOptions) ? f.bookingOptions.filter((o) => o && o.bookingUrl && Number(o.price) > 0) : [];
  const air = opts.filter((o) => o.isAirline).sort((a, b) => a.price - b.price)[0];
  if (air) return { seller: air.seller, url: air.bookingUrl, price: Number(air.price), isAirline: true, fees: air.fees || [] };
  const any = opts.sort((a, b) => a.price - b.price)[0];
  if (any) return { seller: any.seller, url: any.bookingUrl, price: Number(any.price), isAirline: false, fees: any.fees || [] };
  return null;
}
function apifyLeg(f) {
  const legs = Array.isArray(f.legs) ? f.legs : [];
  const codes = f.airlineCodes || [];
  const booking = apifyBooking(f);
  const direct = Number(f.airlineDirectPrice);
  return {
    dep: normIso(f.departAt), arr: normIso(f.arriveAt),
    from: f.departAirport || (legs[0] && legs[0].from) || f.origin, to: f.arriveAirport || (legs.length && legs[legs.length - 1].to) || f.destination,
    airline: f.airline || '', code: codes[0] || (legs[0] && legs[0].airlineCode) || '', flight: (f.flightNumbers || []).join(' + '),
    stops: Number(f.stops) || 0, minutes: f.totalDurationMinutes != null ? Number(f.totalDurationMinutes) : null,
    price: booking && booking.isAirline ? booking.price : (direct > 0 ? direct : Number(f.price)),
    googlePrice: Number(f.price), booking, verified: !!(booking && booking.isAirline) || direct > 0,
    carry: f.carryOnBagsIncluded == null ? null : Number(f.carryOnBagsIncluded),
    checked: f.checkedBagsIncluded == null ? null : Number(f.checkedBagsIncluded),
    fees: booking && Array.isArray(booking.fees) ? booking.fees : [],
    opzioni: opzioniDaBooking(f), gfUrl: f.googleFlightsUrl || '', livello: f.priceLevel ? String(f.priceLevel).toLowerCase() : null,
  };
}
function splitApifyLegs(items, task) {
  const outs = [], rets = [], errors = [];
  const oSet = new Set(task.origin.codes), dSet = new Set(task.dest.codes);
  (Array.isArray(items) ? items : []).forEach((f) => {
    if (!f) return;
    if (f.kind === 'no-results') return; // tratta senza voli: normale, Apify non la addebita
    if (f.type === 'error' || (f.error && f.type !== 'flight')) { errors.push(String(f.error || f.notice || 'errore')); return; }
    if (f.type !== 'flight') return;
    const leg = apifyLeg(f);
    if (oSet.has(f.origin) && dSet.has(f.destination)) outs.push(leg);
    else if (dSet.has(f.origin) && oSet.has(f.destination)) rets.push(leg);
  });
  return { outs, rets, errors };
}
function exploreCitiesApify(items) {
  const out = [];
  (Array.isArray(items) ? items : []).forEach((d) => {
    if (!d || d.type !== 'destination' || !d.destination) return;
    const known = cittaDaCodice(d.destination);
    const city = known ? { nome: known.nome, paese: known.paese, codes: [d.destination], zone: [] } : { nome: d.city || d.destination, paese: d.country || '', codes: [d.destination], zone: [] };
    if (known && d.city && normName(d.city) !== normName(known.nome)) city.zone.push(d.city); // es. Granada raggiunta da Malaga
    out.push({ city, price: Number(d.price) });
  });
  return out;
}
function pickCheapestCities(found, origin, n) {
  const byName = new Map();
  found.forEach(({ city, price }) => {
    if (city.nome === origin.nome || city.codes.some((c) => origin.codes.includes(c))) return;
    const k = normName(city.nome);
    const cur = byName.get(k);
    if (!cur) { byName.set(k, { city: Object.assign({}, city, { codes: city.codes.slice(), zone: (city.zone || []).slice() }), price }); return; }
    city.codes.forEach((c) => { if (!cur.city.codes.includes(c)) cur.city.codes.push(c); });
    (city.zone || []).forEach((z) => { if (!cur.city.zone.includes(z)) cur.city.zone.push(z); });
    if (!cur.city.kgmid && city.kgmid) cur.city.kgmid = city.kgmid;
    if (price < cur.price) cur.price = price;
  });
  return [...byName.values()].sort((a, b) => a.price - b.price).slice(0, n);
}
function filterLegs(outs, rets, task, rules) {
  const s = { andate: outs.length, ritorni: rets.length, scarti: { andata: 0, ritorno: 0, scali: 0, data: 0, prezzo: 0 } };
  const okOuts = outs.filter((l) => {
    if (dayOf(l.dep) !== task.w.dep) { s.scarti.data++; return false; }
    if (hmOf(l.dep) < rules.depFrom || (rules.depTo && hmOf(l.dep) > rules.depTo)) { s.scarti.andata++; return false; }
    if (rules.directOnly && l.stops > 0) { s.scarti.scali++; return false; }
    if (!(l.price > 0)) { s.scarti.prezzo++; return false; }
    return true;
  }).sort((a, b) => a.price - b.price);
  const okRets = rets.filter((l) => {
    if (dayOf(l.dep) !== task.w.ret) { s.scarti.data++; return false; }
    if (hmOf(l.dep) < rules.retFrom) { s.scarti.ritorno++; return false; }
    if (rules.retMode === 'arrivo') { if (dayOf(l.arr) !== task.w.ret || hmOf(l.arr) > rules.retBy) { s.scarti.ritorno++; return false; } }
    else if (hmOf(l.dep) > rules.retBy) { s.scarti.ritorno++; return false; }
    if (rules.directOnly && l.stops > 0) { s.scarti.scali++; return false; }
    if (!(l.price > 0)) { s.scarti.prezzo++; return false; }
    return true;
  }).sort((a, b) => a.price - b.price);
  s.andateValide = okOuts.length; s.ritorniValidi = okRets.length;
  let best = null;
  if (okOuts.length && okRets.length) {
    let pair = null;
    if (rules.oreMin) {
      // Gita in giornata: la coppia più economica che lascia abbastanza ore in città
      okOuts.forEach((o) => okRets.forEach((r) => {
        const ore = (Date.parse(r.dep) - Date.parse(o.arr || o.dep)) / 3600000;
        if (ore >= rules.oreMin && (!pair || o.price + r.price < pair.out.price + pair.back.price)) pair = { out: o, back: r };
      }));
      if (!pair) s.scarti.ore = (s.scarti.ore || 0) + 1;
    } else pair = { out: okOuts[0], back: okRets[0] };
    if (pair) {
      const total = pair.out.price + pair.back.price;
      if (!rules.maxPrice || total <= rules.maxPrice) best = { out: pair.out, back: pair.back, total };
      else s.scarti.prezzo++;
    }
  }
  return { best, outs: okOuts, rets: okRets, stats: s };
}
function easyjetLink(leg, ad) {
  const p = new URLSearchParams({ lang: 'IT', dep: leg.from, dest: leg.to, dd: dayOf(leg.dep), apax: String(ad || 1), cpax: '0', ipax: '0' });
  return 'https://www.easyjet.com/deeplink?' + p.toString();
}
function wizzLink(leg, ad) {
  return `https://www.wizzair.com/it-it/booking/select-flight/${leg.from}/${leg.to}/${dayOf(leg.dep)}/null/${ad || 1}/0/0/null`;
}
function compagniaDi(leg) {
  const c = String(leg.code || '').toUpperCase(), n = String(leg.airline || '').toLowerCase();
  if (c === 'FR' || c === 'RK' || /ryanair/.test(n)) return 'ryanair';
  if (c === 'U2' || c === 'EC' || c === 'DS' || /easyjet/.test(n)) return 'easyjet';
  if (c === 'W4' || c === 'W6' || c === 'W9' || /wizz/.test(n)) return 'wizz';
  return '';
}
function linkVoloConDati(leg, ad) {
  const comp = compagniaDi(leg);
  if (comp === 'ryanair') return ryanairLink(leg, ad);
  if (comp === 'easyjet') return easyjetLink(leg, ad);
  if (comp === 'wizz') return wizzLink(leg, ad);
  if (leg.gfUrl && leg.gfUrl.includes('/travel/flights')) return leg.gfUrl;
  return googleLegLink(leg);
}
function calendarioBody(origCode, destCode, tipo, giorni, adulti, diretti) {
  const dep = tipo === 'giorno' ? addDays(ymd(new Date()), 1) : nextWeekends(1)[0].dep;
  const body = { routes: [{ origin: origCode, destination: destCode, departureDate: dep, returnDate: tipo === 'giorno' ? dep : addDays(dep, 2) }],
    calendarDays: giorni, calendarOnly: true, adults: adulti, currency: 'EUR', market: 'IT', language: 'it', includeRunSummary: false };
  if (diretti) body.maxStops = '0';
  return body;
}
function parseCalendario(items) {
  const per = new Map();
  (Array.isArray(items) ? items : []).forEach((f) => {
    if (!f || f.type !== 'calendar_day') return;
    const d = String(f.date || f.departureDate || '').slice(0, 10), p = Number(f.price);
    if (!/^\d{4}-\d{2}-\d{2}$/.test(d) || !(p > 0)) return;
    if (!per.has(d) || p < per.get(d)) per.set(d, p);
  });
  return [...per.entries()].sort((a, b) => a[0].localeCompare(b[0])).map(([data, prezzo]) => ({ data, prezzo }));
}
function aPersona(totale, adulti) { return Math.round((Number(totale) / Math.max(1, Number(adulti) || 1)) * 100) / 100; }
function cittaDaCodice(code) { return PER_CODICE.get(String(code || '').toUpperCase()) || null; }
function trovaCitta(testo) {
  const t = String(testo || '').replace(/\s*\(.*\)\s*$/, '').trim();
  if (!t) return null;
  if (/^[A-Za-z]{3}$/.test(t) && PER_CODICE.has(t.toUpperCase()) && !PER_NOME.has(normName(t))) return PER_CODICE.get(t.toUpperCase());
  return PER_NOME.get(normName(t)) || null;
}
export { CITTA_DATI, normName, CITTA, PER_NOME, PER_CODICE, normIso, dayOf, hmOf, TRATTE_PER_CHIAMATA, pad2, ymd, nextWeekends, addDays, weekdayOf, prossimiGiorni, pasqua, festeItaliane, pontiItaliani, ryanairLink, googleLegLink, legRoutes, apifyRoutesBody, apifyInsights, valutaAffare, apifyExploreBody, opzioniDaBooking, apifyBooking, apifyLeg, splitApifyLegs, exploreCitiesApify, pickCheapestCities, filterLegs, easyjetLink, wizzLink, compagniaDi, linkVoloConDati, calendarioBody, parseCalendario, aPersona, cittaDaCodice, trovaCitta };
