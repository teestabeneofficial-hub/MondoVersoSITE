/**
 * Rigenera le pagine fisse del sito (guida, come funziona, contatti, privacy, cookie, termini, 404)
 * con la stessa cornice delle pagine generate dal server. Si usa solo quando cambi questi testi:
 *   node tools/statiche.mjs
 */
import { writeFileSync } from 'node:fs';
import { page, breadcrumbs } from '../api/_layout.js';
import { WHATSAPP, EMAIL, esc } from '../api/_offerte.js';

const legal = (h1, inner) => `<section class="page-head"><div class="wrap narrow">${breadcrumbs([['/', 'MondoVERSO'], ['#', h1]]).html}<h1>${h1}</h1></div></section>
<section class="section section-tight"><div class="wrap narrow prose">${inner}</div></section>`;

const scelte = (name, list) => `<div class="choices">${list.map(([v, l]) => `<label class="choice"><input type="checkbox" name="${name}" value="${esc(v)}"><span>${esc(l)}</span></label>`).join('')}</div>`;

const pagine = {
  'guida.html': {
    title: 'La guida del tuo viaggio, gratis | MondoVERSO',
    description: 'Hai prenotato con i link di MondoVERSO? Ti prepariamo gratis il programma ora per ora: cosa vedere, dove mangiare, come muoverti.',
    path: '/guida', body: `<section class="page-head"><div class="wrap narrow">${breadcrumbs([['/', 'MondoVERSO'], ['/guida', 'Guida gratis']]).html}
  <h1>La guida del tuo viaggio, ora per ora</h1>
  <p class="lead">Rispondi a queste domande e ti prepariamo il programma su misura: cosa vedere, in che ordine, dove mangiare e come muoverti, partendo dagli orari dei tuoi voli. È gratis se hai prenotato con i link di MondoVERSO.</p>
</div></section>
<section class="section section-tight"><div class="wrap narrow">
  <div class="done" data-guide-done hidden><h2>Richiesta inviata</h2><p>Ti scriviamo su WhatsApp o per email appena la guida è pronta, di solito entro due giorni.</p><a class="btn btn-orange" href="/offerte">Torna alle offerte</a></div>
  <form class="form guide-form" data-form="guida" novalidate>
    <fieldset><legend>Chi sei</legend><div class="form-grid">
      <label>Nome<input type="text" name="nome" required autocomplete="given-name"></label>
      <label>WhatsApp<input type="tel" name="whatsapp" placeholder="per esempio 333 123 4567" autocomplete="tel"></label>
      <label>Email<input type="email" name="email" autocomplete="email"></label>
      <label>Codice dell'offerta, se ce l'hai<input type="text" name="codice" placeholder="si compila da solo dall'offerta"></label>
    </div><p class="hint">Basta WhatsApp o email: scegli tu dove ricevere la guida.</p></fieldset>
    <fieldset><legend>Il viaggio</legend><div class="form-grid">
      <label>Città<input type="text" name="citta" required placeholder="per esempio Valencia"></label>
      <label>Date<input type="text" name="date" placeholder="per esempio 8–10 gennaio"></label>
      <label>Tipo di viaggio<select name="formula"><option value="weekend">Weekend</option><option value="giornata">Gita in giornata</option><option value="ponte">Ponte</option><option value="altro">Altro</option></select></label>
      <label>Con chi viaggi<select name="con_chi"><option>Da solo</option><option>In coppia</option><option>Con amici</option><option>In famiglia</option></select></label>
      <label>Quante persone e che età avete<input type="text" name="persone" placeholder="per esempio 3 amici, 25-28 anni"></label>
      <label>Hotel: nome o indirizzo<input type="text" name="hotel" placeholder="se non dormi lì, lascia vuoto"></label>
    </div></fieldset>
    <fieldset><legend>Come lo vuoi</legend><div class="form-grid">
      <label>Ritmo<select name="ritmo"><option value="rilassato">Rilassato, poche tappe</option><option value="equilibrato" selected>Equilibrato</option><option value="intenso">Intenso, vedere tutto</option></select></label>
      <label>La mattina<select name="sveglia"><option value="presto">Sveglia presto</option><option value="normale" selected>Normale</option><option value="tardi">Con calma</option></select></label>
      <div class="wide"><span class="label">Cosa ti interessa</span>${scelte('interessi', [['monumenti', 'Monumenti'], ['musei', 'Musei e arte'], ['natura', 'Parchi e panorami'], ['cibo', 'Cibo e mercati'], ['shopping', 'Shopping'], ['notte', 'Vita notturna'], ['mare', 'Mare'], ['insolito', 'Posti insoliti']])}</div>
      <label class="wide">Le 3 cose che vuoi vedere per forza<input type="text" name="da_vedere"></label>
      <label class="wide">Cose da evitare<input type="text" name="da_evitare" placeholder="per esempio musei lunghi, folla"></label>
      <label>La sera<select name="serata"><option value="aperitivo">Aperitivo e cena</option><option value="discoteca">Locali e discoteca</option><option value="tranquilla">Tranquilla</option></select></label>
      <label>Budget per mangiare<select name="budget"><option value="economico">Economico</option><option value="medio" selected>Medio</option><option value="alto">Senza limiti</option></select></label>
      <label>Alimentazione e allergie<input type="text" name="alimentazione" placeholder="per esempio vegetariana, senza glutine"></label>
      <label>Come ti muovi<select name="mobilita"><option>Cammino tanto</option><option>Preferisco i mezzi</option><option>Ho difficoltà a camminare</option></select></label>
      <div class="wide"><span class="label">Esperienze che vorresti prenotare</span>${scelte('esperienze', [['tour a piedi', 'Tour a piedi'], ['cibo e degustazioni', 'Cibo e degustazioni'], ['barca', 'Barca'], ['musei salta fila', 'Musei salta fila'], ['gita fuori città', 'Gita fuori città']])}</div>
      <label class="wide">Occasione speciale<input type="text" name="occasione" placeholder="per esempio compleanno, anniversario"></label>
    </div></fieldset>
    <label class="check"><input type="checkbox" name="consenso" value="1" required><span>Acconsento a essere contattato su WhatsApp o per email per ricevere la guida. <a href="/privacy">Privacy</a></span></label>
    <div><button class="btn btn-orange btn-big" type="submit">Invia la richiesta</button></div>
    <p class="form-msg" role="status" aria-live="polite"></p>
  </form>
</div></section>`,
  },
  'come-funziona.html': {
    title: 'Come funziona MondoVERSO: come troviamo i voli low cost da Roma',
    description: 'Ogni mattina confrontiamo i voli da Roma, scartiamo gli orari scomodi e pubblichiamo solo i prezzi che abbiamo controllato. Prenoti direttamente con la compagnia.',
    path: '/come-funziona', body: legal('Come funziona', `
<p class="lead">MondoVERSO trova i voli più economici da Roma per partire il weekend, in giornata o nei ponti. Non vendiamo viaggi: ti diciamo dove e quando conviene partire, e prenoti direttamente con la compagnia aerea e con l'hotel.</p>
<h2>Ogni mattina</h2>
<ol class="steps">
  <li><h3>Cerchiamo</h3><p>Un nostro programma confronta i voli da Fiumicino e Ciampino per decine di città, per i prossimi weekend, le gite in giornata e i ponti.</p></li>
  <li><h3>Scartiamo</h3><p>Togliamo gli orari scomodi: per un weekend si parte il venerdì dopo il lavoro e si torna la domenica sera; per una gita in giornata restano almeno sei ore in città.</p></li>
  <li><h3>Controlliamo</h3><p>Prima di pubblicare controlliamo il prezzo e, quando possiamo, anche il prezzo con il trolley in cabina. Su ogni offerta scriviamo quando l'abbiamo controllata.</p></li>
  <li><h3>Pubblichiamo</h3><p>Sul sito e sul canale WhatsApp, con i link che aprono la prenotazione con date e passeggeri già inseriti.</p></li>
</ol>
<h2>Prezzi "controllati" e "indicativi"</h2>
<p>Nel calendario trovi due tipi di prezzo. Quelli controllati sono offerte che abbiamo verificato con orari e compagnie. Quelli indicativi vengono dal calendario di Google Voli: sono utili per capire quali date costano meno, ma vanno verificati.</p>
<h2>Come guadagniamo</h2>
<p>Alcuni link, per esempio quelli degli hotel e delle esperienze, sono affiliati: se prenoti da lì, il partner ci riconosce una piccola commissione. Tu paghi lo stesso prezzo. I link dei voli non sono affiliati: portano alle compagnie aeree o a Google Voli, così prenoti dove preferisci e accumuli i punti dei programmi fedeltà.</p>
<p><a class="btn btn-orange" href="/offerte">Guarda le offerte di oggi</a> <a class="btn btn-wa" href="${esc(WHATSAPP)}" target="_blank" rel="noopener">Segui il canale WhatsApp</a></p>`),
  },
  'contatti.html': {
    title: 'Contatti | MondoVERSO', description: 'Scrivi a MondoVERSO per domande sulle offerte, sulle guide o sui tuoi dati.', path: '/contatti',
    body: legal('Contatti', `
<p class="lead">Per domande sulle offerte, sulle guide o sui tuoi dati scrivici: rispondiamo di solito entro un giorno.</p>
<p><strong>Email:</strong> <a href="mailto:${esc(EMAIL)}">${esc(EMAIL)}</a></p>
<p><strong>Canale WhatsApp:</strong> <a href="${esc(WHATSAPP)}" target="_blank" rel="noopener">MondoVERSO</a>, con le offerte di ogni giorno.</p>
<p><a class="btn btn-orange" href="/guida">Chiedi la guida del tuo viaggio</a></p>`),
  },
  'privacy.html': {
    title: 'Privacy | MondoVERSO', description: 'Come MondoVERSO tratta i tuoi dati.', path: '/privacy',
    body: legal('Privacy', `
<p class="fine">Ultimo aggiornamento: [DATA]. Testo da far rivedere a un consulente prima della pubblicazione definitiva.</p>
<h2>Chi tratta i tuoi dati</h2>
<p>Il titolare è Andrea Lampitto, [INDIRIZZO]. Per qualsiasi richiesta scrivi a <a href="mailto:${esc(EMAIL)}">${esc(EMAIL)}</a>.</p>
<h2>Quali dati raccogliamo e perché</h2>
<ul>
<li><strong>Avvisi di prezzo:</strong> nome, email, WhatsApp se lo scrivi, città e prezzo massimo, per scriverti quando troviamo un volo a quel prezzo. Solo con il tuo consenso, che puoi ritirare quando vuoi.</li>
<li><strong>Richiesta della guida:</strong> contatti, dettagli del viaggio e preferenze, per preparare e inviarti il programma.</li>
<li><strong>Offerte salvate:</strong> restano solo nel tuo browser, su questo dispositivo. Non le riceviamo.</li>
</ul>
<h2>Chi ci aiuta</h2>
<p>I dati sono conservati da Supabase e il sito è ospitato da Vercel. I caratteri vengono da Google Fonts, che riceve l'indirizzo IP del tuo dispositivo per mostrarti i caratteri. Le foto delle città vengono da Pixabay, ma le serviamo dal nostro sito: Pixabay non riceve i tuoi dati.</p>
<h2>Link affiliati</h2>
<p>Quando premi un link verso un partner (per esempio Booking, una compagnia aerea o un sito di esperienze), passi sul suo sito e valgono la sua informativa e i suoi cookie. Se prenoti, il partner può riconoscerci una commissione: non riceviamo i tuoi dati di pagamento.</p>
<h2>Per quanto tempo</h2>
<p>Le richieste di guida per 12 mesi, le iscrizioni agli avvisi finché non ti cancelli.</p>
<h2>I tuoi diritti</h2>
<p>Puoi chiedere di vedere, correggere o cancellare i tuoi dati, limitarne l'uso, portarli altrove o opporti, scrivendo all'indirizzo sopra. Puoi anche rivolgerti al Garante per la protezione dei dati personali.</p>`),
  },
  'cookie.html': {
    title: 'Cookie | MondoVERSO', description: 'I cookie e i dati salvati nel browser da MondoVERSO.', path: '/cookie',
    body: legal('Cookie', `
<p class="fine">Ultimo aggiornamento: [DATA].</p>
<p>MondoVERSO non usa cookie di profilazione né statistiche. Nel tuo browser salviamo solo le offerte che salvi con il cuore, per mostrartele di nuovo. Per questo non ti chiediamo il consenso.</p>
<h2>Servizi esterni</h2>
<p>Per mostrarti i caratteri il browser contatta Google Fonts. Le foto delle città (da Pixabay) arrivano dal nostro sito. Quando premi un link verso un partner (compagnie aeree, Booking, siti di esperienze), sul suo sito valgono i suoi cookie e la sua informativa.</p>
<p>Se in futuro aggiungeremo statistiche, te lo chiederemo prima con un avviso.</p>`),
  },
  'termini.html': {
    title: 'Termini | MondoVERSO', description: 'Cosa fa MondoVERSO e cosa no.', path: '/termini',
    body: legal('Termini', `
<p class="fine">Ultimo aggiornamento: [DATA]. Testo da far rivedere a un consulente prima della pubblicazione definitiva.</p>
<h2>Cosa fa MondoVERSO</h2>
<p>Pubblichiamo offerte di voli e hotel con il prezzo controllato al momento della pubblicazione. Non vendiamo viaggi: prenoti direttamente con la compagnia aerea, l'hotel o il partner, che restano responsabili del servizio. I prezzi possono cambiare in qualsiasi momento sul sito del partner: controllali sempre prima di pagare.</p>
<p>I prezzi indicati come "indicativi" nel calendario vengono da Google Voli e non sono stati verificati da noi.</p>
<p>La guida del viaggio è un aiuto per organizzarti: orari, aperture e prezzi possono cambiare.</p>
<h2>Segnalazioni</h2>
<p>Se trovi un errore in un'offerta, scrivi a <a href="mailto:${esc(EMAIL)}">${esc(EMAIL)}</a> indicando la pagina: la controlliamo e, se serve, la correggiamo o la togliamo.</p>`),
  },
  '404.html': {
    title: 'Pagina non trovata | MondoVERSO', description: 'Questa pagina non esiste.', path: '/404', noindex: true,
    body: `<section class="section"><div class="wrap narrow"><div class="empty"><p><strong>Questa pagina non esiste.</strong> Forse l'offerta è scaduta o l'indirizzo è sbagliato.</p><a class="btn btn-orange" href="/offerte">Le offerte di oggi</a> <a class="btn btn-line" href="/destinazioni">Destinazioni</a></div></div></section>`,
  },
};

for (const [file, p] of Object.entries(pagine)) {
  writeFileSync(new URL(`../${file}`, import.meta.url), page(p));
  console.log('scritto', file);
}
