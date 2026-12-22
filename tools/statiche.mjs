/**
 * Rigenera le pagine fisse del sito (guida, come funziona, contatti, privacy, cookie, termini, 404)
 * con la stessa cornice delle pagine generate dal server. Si usa solo quando cambi questi testi:
 *   node tools/statiche.mjs
 */
import { writeFileSync } from 'node:fs';
import { page, breadcrumbs, intro, waIcon, igIcon } from '../api/_layout.js';
import { WHATSAPP, WHATSAPP_CHAT, INSTAGRAM, EMAIL, esc } from '../api/_offerte.js';

const bc = (path, nome) => breadcrumbs([['/', 'Home'], [path, nome]]).html;
const testo = (inner) => `<section class="card testo">${inner}</section>`;
const scelte = (name, list) => `<div class="scelte-chip">${list.map(([v, l]) => `<label class="scelta-chip"><input type="checkbox" name="${name}" value="${esc(v)}"><span>${esc(l)}</span></label>`).join('')}</div>`;

const pagine = {
  'guida.html': {
    title: 'La guida del tuo viaggio, gratis | MondoVERSO',
    description: 'Hai prenotato con i link di MondoVERSO? Ti prepariamo gratis il programma ora per ora: cosa vedere, dove mangiare, come muoverti.',
    path: '/guida',
    body: `${intro({
      crumbs: bc('/guida', 'Guida gratis'), titolo: 'La guida del tuo viaggio, ora per ora',
      testo: 'Ti prepariamo un programma su misura: cosa vedere e in che ordine, dove mangiare, come muoverti, partendo dagli orari dei tuoi voli e dal tuo hotel. È gratis se hai prenotato con i link di MondoVERSO.',
      passi: [
        ['Compila il modulo qui sotto', 'Bastano 2 minuti: chi sei, dove vai, cosa ti piace. Le domande facoltative ci aiutano a fare una guida più precisa.'],
        ['Prepariamo il programma', 'Lo scriviamo noi, ora per ora, con distanze dal tuo hotel, posti dove mangiare e consigli per la sera.'],
        ['Lo ricevi su WhatsApp o per email', 'Ti mandiamo il PDF di solito entro 2 giorni. Se parti prima, scrivilo nel modulo: facciamo prima.'],
      ],
      aperto: true,
    })}
<div class="card fatto" data-guide-done hidden><h2>Richiesta inviata</h2><p>Grazie! Ti scriviamo su WhatsApp o per email appena la guida è pronta, di solito entro 2 giorni. Se nel frattempo hai una domanda, <a href="${esc(WHATSAPP_CHAT)}" target="_blank" rel="noopener">scrivici su WhatsApp</a>.</p><div class="bottoni"><a class="btn primario" href="/offerte">Torna alle offerte</a></div></div>
<form class="form" data-form="guida" novalidate>
  <fieldset><legend>Chi sei</legend><div class="griglia2">
    <label class="campo">Il tuo nome<input type="text" name="nome" required autocomplete="given-name"></label>
    <label class="campo">WhatsApp<input type="tel" name="whatsapp" placeholder="per esempio 333 123 4567" autocomplete="tel"><small>Ti mandiamo la guida qui</small></label>
    <label class="campo">Email<input type="email" name="email" autocomplete="email"><small>Se preferisci riceverla per email</small></label>
    <label class="campo">Codice dell'offerta<input type="text" name="codice" placeholder="si compila da solo se arrivi da un'offerta"></label>
  </div></fieldset>
  <fieldset><legend>Il viaggio</legend><div class="griglia2">
    <label class="campo">Città<input type="text" name="citta" required placeholder="per esempio Valencia"></label>
    <label class="campo">Date<input type="text" name="date" placeholder="per esempio 8–10 gennaio"></label>
    <label class="campo">Tipo di viaggio<select name="formula"><option value="weekend">Weekend</option><option value="giornata">Gita in giornata</option><option value="ponte">Ponte</option><option value="altro">Altro</option></select></label>
    <label class="campo">Con chi viaggi<select name="con_chi"><option>Da solo</option><option>In coppia</option><option>Con amici</option><option>In famiglia</option></select></label>
    <label class="campo">Quante persone, e che età avete<input type="text" name="persone" placeholder="per esempio 3 amici, 25-28 anni"></label>
    <label class="campo">Il tuo hotel<input type="text" name="hotel" placeholder="nome o indirizzo; vuoto se non dormi lì"></label>
  </div></fieldset>
  <fieldset><legend>Come ti piace viaggiare <small class="nota">(facoltativo)</small></legend><div class="griglia2">
    <label class="campo">Ritmo<select name="ritmo"><option value="rilassato">Rilassato, poche tappe</option><option value="equilibrato" selected>Equilibrato</option><option value="intenso">Intenso, vedere tutto</option></select></label>
    <label class="campo">La mattina<select name="sveglia"><option value="presto">Sveglia presto</option><option value="normale" selected>Normale</option><option value="tardi">Con calma</option></select></label>
    <div class="largo"><span class="etichetta">Cosa ti interessa</span>${scelte('interessi', [['monumenti', 'Monumenti'], ['musei', 'Musei e arte'], ['natura', 'Parchi e panorami'], ['cibo', 'Cibo e mercati'], ['shopping', 'Shopping'], ['notte', 'Vita notturna'], ['mare', 'Mare'], ['insolito', 'Posti insoliti']])}</div>
    <label class="campo largo">Le 3 cose che vuoi vedere per forza<input type="text" name="da_vedere"></label>
    <label class="campo largo">Cose da evitare<input type="text" name="da_evitare" placeholder="per esempio musei lunghi, folla"></label>
    <label class="campo">La sera<select name="serata"><option value="aperitivo">Aperitivo e cena</option><option value="discoteca">Locali e discoteca</option><option value="tranquilla">Tranquilla</option></select></label>
    <label class="campo">Budget per mangiare<select name="budget"><option value="economico">Economico</option><option value="medio" selected>Medio</option><option value="alto">Senza limiti</option></select></label>
    <label class="campo">Alimentazione e allergie<input type="text" name="alimentazione" placeholder="per esempio vegetariana, senza glutine"></label>
    <label class="campo">Come ti muovi<select name="mobilita"><option>Cammino tanto</option><option>Preferisco i mezzi</option><option>Ho difficoltà a camminare</option></select></label>
    <div class="largo"><span class="etichetta">Esperienze che vorresti prenotare</span>${scelte('esperienze', [['tour a piedi', 'Tour a piedi'], ['cibo e degustazioni', 'Cibo e degustazioni'], ['barca', 'Barca'], ['musei salta fila', 'Musei salta fila'], ['gita fuori città', 'Gita fuori città']])}</div>
    <label class="campo largo">Occasione speciale<input type="text" name="occasione" placeholder="per esempio compleanno, anniversario"></label>
  </div></fieldset>
  <label class="spunta"><input type="checkbox" name="consenso" value="1" required><span>Acconsento a essere contattato su WhatsApp o per email per ricevere la guida. <a href="/privacy">Privacy</a></span></label>
  <div><button class="btn primario btn-grande" type="submit">Invia la richiesta</button></div>
  <p class="form-msg" role="status" aria-live="polite"></p>
</form>`,
  },
  'come-funziona.html': {
    title: 'Come funziona MondoVERSO: come troviamo i voli low cost da Roma',
    description: 'Ogni mattina confrontiamo i voli da Roma, scartiamo gli orari scomodi e pubblichiamo solo i prezzi che abbiamo controllato. Prenoti direttamente con la compagnia.',
    path: '/come-funziona',
    body: `${intro({ crumbs: bc('/come-funziona', 'Come funziona'), titolo: 'Come funziona MondoVERSO', testo: 'MondoVERSO trova i voli più economici da Roma per partire il weekend, in giornata o nei ponti. Non vendiamo viaggi: ti diciamo dove e quando conviene partire, e prenoti direttamente con la compagnia aerea e con l\'hotel.' })}
<section class="card">
  <h2>Cosa facciamo noi, ogni mattina</h2>
  <ol class="passi">
    <li><b>Cerchiamo</b><span>Un nostro programma confronta i voli da Fiumicino e Ciampino per decine di città: i prossimi weekend, le gite in giornata e i ponti.</span></li>
    <li><b>Scartiamo</b><span>Togliamo gli orari scomodi: per un weekend si parte il venerdì sera e si torna la domenica sera; per una gita in giornata restano almeno sei ore in città.</span></li>
    <li><b>Controlliamo</b><span>Su ogni offerta scriviamo quando abbiamo controllato il prezzo e se il trolley è compreso.</span></li>
    <li><b>Pubblichiamo</b><span>Sul sito, sul canale WhatsApp e su Instagram, con i link che aprono la prenotazione con date e passeggeri già inseriti.</span></li>
  </ol>
</section>
<section class="card">
  <h2>Cosa fai tu</h2>
  <ol class="passi">
    <li><b>Scegli un'offerta</b><span>Dalla home, dalle raccolte (weekend, gite, ponti) o dal calendario prezzi.</span></li>
    <li><b>Premi i pulsanti per prenotare</b><span>Si apre il sito della compagnia aerea (e Booking per l'hotel) in una nuova scheda. Scegli i bagagli e paghi lì: noi non vediamo i tuoi dati.</span></li>
    <li><b>Chiedi la guida gratis</b><span>Compili il modulo della guida e ti mandiamo su WhatsApp il programma ora per ora, di solito entro 2 giorni.</span></li>
  </ol>
</section>
<section class="card chi">
  <img src="/assets/andrea.jpg" alt="Andrea in viaggio" width="96" height="96">
  <div>
    <h2>Chi c'è dietro</h2>
    <p><b>Sono Andrea</b>, travel designer a Roma. Il radar l'ho costruito per trovare i viaggi che si possono fare davvero, partendo il venerdì dopo il lavoro.</p>
    <p class="nota">Se preferisci non prenotare da solo, scrivimi: ricontrollo il prezzo del giorno e prenoto io per te con un piccolo servizio, sempre detto prima.</p>
    <div class="bottoni"><a class="btn btn-wa" href="${esc(WHATSAPP_CHAT)}" target="_blank" rel="noopener">${waIcon()}<span>Scrivimi su WhatsApp</span></a></div>
  </div>
</section>
<section class="card testo">
  <h2>Cosa vuol dire...</h2>
  <p><b>Prezzo a persona.</b> È sempre il prezzo per una persona, andata e ritorno. Nelle offerte volo + hotel comprende anche l'hotel, diviso per il numero di persone dell'offerta.</p>
  <p><b>Controllata 3 ore fa.</b> È quando abbiamo verificato il prezzo. I voli low cost cambiano prezzo spesso: più è recente, più è probabile che sia ancora quello.</p>
  <p><b>Prezzo indicativo.</b> Nel calendario alcune date hanno il bordo tratteggiato: il prezzo viene dal calendario di Google Voli e non l'abbiamo ancora controllato noi. Va verificato.</p>
  <p><b>−30% sul solito.</b> Google Voli conosce il prezzo abituale di ogni tratta: se oggi costa molto meno, lo scriviamo.</p>
  <h2>Come guadagniamo</h2>
  <p>Il sito è gratis. Alcuni link, per esempio quelli degli hotel e delle esperienze, sono affiliati: se prenoti da lì, il partner ci riconosce una piccola commissione. Tu paghi lo stesso prezzo. Se prenoto io per te, ti chiedo un piccolo servizio, sempre detto prima: nessun costo nascosto sui prezzi che vedi. I link dei voli non sono affiliati: portano alle compagnie aeree o a Google Voli, così accumuli i punti dei programmi fedeltà.</p>
  <div class="bottoni"><a class="btn primario" href="/offerte">Guarda le offerte di oggi</a><a class="btn btn-wa" href="${esc(WHATSAPP)}" target="_blank" rel="noopener">${waIcon()}<span>Canale WhatsApp</span></a><a class="btn btn-ig" href="${esc(INSTAGRAM)}" target="_blank" rel="noopener">${igIcon()}<span>Instagram</span></a></div>
</section>`,
  },
  'contatti.html': {
    title: 'Contatti | MondoVERSO', description: 'Scrivi a MondoVERSO su WhatsApp o per email per domande sulle offerte, sulle guide o sui tuoi dati.', path: '/contatti',
    body: `${intro({ crumbs: bc('/contatti', 'Contatti'), titolo: 'Contatti', testo: 'Hai una domanda su un\'offerta, sulla guida o sui tuoi dati? Scrivici: rispondiamo di persona, di solito entro un giorno.' })}
<section class="strumenti">
  <a class="card strumento" href="${esc(WHATSAPP_CHAT)}" target="_blank" rel="noopener"><span class="ico" aria-hidden="true">💬</span><h3>WhatsApp</h3><p class="nota">Il modo più veloce. Se ci scrivi di un'offerta, mandaci anche il link.</p><span class="btn btn-wa">${waIcon()}<span>Scrivici su WhatsApp</span></span></a>
  <a class="card strumento" href="mailto:${esc(EMAIL)}"><span class="ico" aria-hidden="true">✉️</span><h3>Email</h3><p class="nota">${esc(EMAIL)}</p><span class="btn">Scrivi una email</span></a>
  <a class="card strumento" href="${esc(INSTAGRAM)}" target="_blank" rel="noopener"><span class="ico" aria-hidden="true">📸</span><h3>Instagram</h3><p class="nota">Idee di viaggio, reel delle città e le offerte del giorno nelle storie. Puoi scriverci anche in privato.</p><span class="btn btn-ig">${igIcon()}<span>@_mondoverso_</span></span></a>
</section>
<section class="card"><h3>Vuoi ricevere le offerte senza cercarle?</h3><p class="nota">Segui il <a href="${esc(WHATSAPP)}" target="_blank" rel="noopener">canale WhatsApp</a>: un messaggio al mattino con le offerte migliori. Oppure iscriviti al <a href="/#avvisi">radar dei weekend</a> e ti scriviamo noi quando troviamo il viaggio adatto a te.</p></section>`,
  },
  'privacy.html': {
    title: 'Privacy | MondoVERSO', description: 'Come MondoVERSO tratta i tuoi dati.', path: '/privacy',
    body: `${intro({ crumbs: bc('/privacy', 'Privacy'), titolo: 'Privacy' })}${testo(`
<p class="nota">Ultimo aggiornamento: [DATA]. Testo da far rivedere a un consulente prima della pubblicazione definitiva.</p>
<h2>Chi tratta i tuoi dati</h2>
<p>Il titolare è Andrea Lampitto, [INDIRIZZO]. Per qualsiasi richiesta scrivi a <a href="mailto:${esc(EMAIL)}">${esc(EMAIL)}</a>.</p>
<h2>Quali dati raccogliamo e perché</h2>
<ul>
<li><strong>Radar dei weekend:</strong> nome, numero WhatsApp, città, mesi, budget e numero di persone, per scriverti su WhatsApp quando troviamo un'offerta adatta a te. Solo con il tuo consenso, che puoi ritirare quando vuoi scrivendo STOP. Le risposte sono raccolte con Moduli Google.</li>
<li><strong>Richiesta della guida:</strong> contatti, dettagli del viaggio e preferenze, per preparare e inviarti il programma.</li>
<li><strong>Offerte salvate:</strong> restano solo nel tuo browser, su questo dispositivo. Non le riceviamo.</li>
</ul>
<h2>Chi ci aiuta</h2>
<p>I dati sono conservati da Supabase e da Google (Moduli Google) e il sito è ospitato da Vercel. I caratteri vengono da Google Fonts, che riceve l'indirizzo IP del tuo dispositivo per mostrarti i caratteri. Le foto delle città vengono da Pixabay, ma le serviamo dal nostro sito.</p>
<h2>Link affiliati</h2>
<p>Quando premi un link verso un partner (per esempio Booking, una compagnia aerea o un sito di esperienze), passi sul suo sito e valgono la sua informativa e i suoi cookie. Se prenoti, il partner può riconoscerci una commissione: non riceviamo i tuoi dati di pagamento.</p>
<h2>Per quanto tempo</h2>
<p>Le richieste di guida per 12 mesi, le iscrizioni al radar finché non ti cancelli.</p>
<h2>I tuoi diritti</h2>
<p>Puoi chiedere di vedere, correggere o cancellare i tuoi dati, limitarne l'uso, portarli altrove o opporti, scrivendo all'indirizzo sopra. Puoi anche rivolgerti al Garante per la protezione dei dati personali.</p>`)}`,
  },
  'cookie.html': {
    title: 'Cookie | MondoVERSO', description: 'I cookie e i dati salvati nel browser da MondoVERSO.', path: '/cookie',
    body: `${intro({ crumbs: bc('/cookie', 'Cookie'), titolo: 'Cookie' })}${testo(`
<p class="nota">Ultimo aggiornamento: [DATA].</p>
<p>MondoVERSO non usa cookie di profilazione né statistiche. Nel tuo browser salviamo solo le offerte che salvi con il cuore, per mostrartele di nuovo. Per questo non ti chiediamo il consenso.</p>
<h2>Servizi esterni</h2>
<p>Per mostrarti i caratteri il browser contatta Google Fonts. Quando ti iscrivi al radar dei weekend, le risposte vanno a Moduli Google. Quando premi un link verso un partner (compagnie aeree, Booking, siti di esperienze), sul suo sito valgono i suoi cookie e la sua informativa.</p>
<p>Se in futuro aggiungeremo statistiche, te lo chiederemo prima con un avviso.</p>`)}`,
  },
  'termini.html': {
    title: 'Termini | MondoVERSO', description: 'Cosa fa MondoVERSO e cosa no.', path: '/termini',
    body: `${intro({ crumbs: bc('/termini', 'Termini'), titolo: 'Termini' })}${testo(`
<p class="nota">Ultimo aggiornamento: [DATA]. Testo da far rivedere a un consulente prima della pubblicazione definitiva.</p>
<h2>Cosa fa MondoVERSO</h2>
<p>Pubblichiamo offerte di voli e hotel con il prezzo controllato al momento della pubblicazione. Non vendiamo viaggi: prenoti direttamente con la compagnia aerea, l'hotel o il partner, che restano responsabili del servizio. I prezzi possono cambiare in qualsiasi momento sul sito del partner: controllali sempre prima di pagare.</p>
<p>I prezzi indicati come "indicativi" nel calendario vengono da Google Voli e non sono stati verificati da noi.</p>
<p>La guida del viaggio è un aiuto per organizzarti: orari, aperture e prezzi possono cambiare.</p>
<h2>Segnalazioni</h2>
<p>Se trovi un errore in un'offerta, scrivi a <a href="mailto:${esc(EMAIL)}">${esc(EMAIL)}</a> o <a href="${esc(WHATSAPP_CHAT)}" target="_blank" rel="noopener">su WhatsApp</a> indicando la pagina: la controlliamo e, se serve, la correggiamo o la togliamo.</p>`)}`,
  },
  '404.html': {
    title: 'Pagina non trovata | MondoVERSO', description: 'Questa pagina non esiste.', path: '/404', noindex: true,
    body: `<div class="vuoto"><p><strong>Questa pagina non esiste.</strong> Forse l'offerta è scaduta o l'indirizzo è sbagliato.</p><div class="bottoni"><a class="btn primario" href="/offerte">Le offerte di oggi</a><a class="btn" href="/destinazioni">Destinazioni</a></div></div>`,
  },
};

for (const [file, p] of Object.entries(pagine)) {
  writeFileSync(new URL(`../${file}`, import.meta.url), page(p));
  console.log('scritto', file);
}
