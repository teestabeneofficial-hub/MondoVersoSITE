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
    <label class="campo">Tipo di viaggio<select name="formula"><option value="weekend">Weekend</option><option value="ponte">Ponte</option><option value="altro">Altro</option></select></label>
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
  <label class="spunta"><input type="checkbox" name="consenso" value="1" required><span>Acconsento a essere contattato su WhatsApp o per email per ricevere la guida e al trattamento dei dati che indico, comprese eventuali allergie o esigenze alimentari, solo per prepararla. <a href="/policy#privacy">Privacy</a></span></label>
  <div><button class="btn primario btn-grande" type="submit">Invia la richiesta</button></div>
  <p class="form-msg" role="status" aria-live="polite"></p>
</form>`,
  },
  'come-funziona.html': {
    title: 'Come funziona MondoVERSO: proposte, last minute, offerte lampo e ponti da Roma',
    description: 'Le offerte di MondoVERSO sono le stesse del canale WhatsApp e di Instagram: weekend con volo e hotel scelti e controllati da Andrea. Prenoti da solo con i link, oppure scrivi ad Andrea.',
    path: '/come-funziona',
    body: `${intro({ crumbs: bc('/come-funziona', 'Come funziona'), titolo: 'Come funziona MondoVERSO', testo: 'Questo sito è la vetrina delle offerte di MondoVERSO: le stesse che trovi sul canale WhatsApp e su Instagram. Puoi guardarle e prenotare da solo, oppure scrivermi e ti aiuto io.' })}
<section class="card">
  <h2>Le quattro sezioni</h2>
  <ol class="passi">
    <li><b>Proposte della settimana</b><span>Ogni lunedì scelgo i weekend migliori da Roma: volo serale, hotel in centro con un buon voto, cosa vedere. Prima di pubblicarle ricontrollo volo e camera.</span></li>
    <li><b>Last minute</b><span>I voli diretti più economici per il weekend in corso, andata venerdì sera e ritorno domenica sera. Li aggiorno mercoledì, giovedì e venerdì.</span></li>
    <li><b>Offerte lampo</b><span>Quando un weekend scende sotto il suo prezzo abituale, lo segnalo subito. Durano poco.</span></li>
    <li><b>Ponti</b><span>Per ogni festa (Capodanno, Pasqua, 2 giugno...) le mete più economiche con voli diretti da Roma. Prezzi indicativi, aggiornati il 1° e il 15 del mese.</span></li>
  </ol>
</section>
<section class="card">
  <h2>Come prenoti</h2>
  <ol class="passi">
    <li><b>Da solo</b><span>Apri l'offerta e premi i pulsanti: si apre il sito della compagnia aerea e Booking per l'hotel, con date e persone già inserite. Paghi lì: io non vedo i tuoi dati.</span></li>
    <li><b>Con me</b><span>Premi "Mi interessa: scrivimi": su WhatsApp ricontrollo il prezzo del giorno e ti mando il PDF con volo, hotel e consigli. Se vuoi, prenoto io per te con un piccolo servizio, sempre detto prima.</span></li>
    <li><b>Senza cercare</b><span>Segui il canale WhatsApp o Instagram, oppure iscriviti al radar dei weekend: quando trovo il viaggio giusto per te, ti scrivo io.</span></li>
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
  <p><b>Prezzo indicativo.</b> Nei ponti il prezzo è quello più basso trovato per quella festa: va controllato con il pulsante "Voli" prima di prenotare.</p>
  <p><b>Offerta lampo.</b> Il prezzo di quel weekend è sotto il suo prezzo abituale, secondo lo storico dei prezzi di Google Voli.</p>
  <h2>Come guadagniamo</h2>
  <p>Il sito è gratis. I link degli hotel, delle esperienze e delle ricerche voli su Kayak sono affiliati: se prenoti da lì, il partner ci riconosce una piccola commissione. Tu paghi lo stesso prezzo. Se prenoto io per te, ti chiedo un piccolo servizio, sempre detto prima: nessun costo nascosto sui prezzi che vedi. I pulsanti "Prenota" dei voli portano direttamente alla compagnia aerea (Ryanair, Wizz Air, easyJet...), dove il prezzo è il più basso e accumuli i punti dei programmi fedeltà.</p>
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
  'policy.html': {
    title: 'Privacy, cookie e condizioni d\'uso | MondoVERSO', description: 'Come MondoVERSO tratta i tuoi dati, quali cookie usa e le condizioni d\'uso del sito.', path: '/policy',
    body: `${intro({ crumbs: bc('/policy', 'Policy'), titolo: 'Privacy, cookie e condizioni d\'uso', testo: 'Tutto quello che c\'è da sapere su come usiamo i tuoi dati e su cosa fa (e non fa) MondoVERSO, scritto in modo semplice. Ultimo aggiornamento: 22 dicembre 2026.' })}
<nav class="card" aria-label="Indice della pagina"><h2>In questa pagina</h2><ul class="luoghi">
  <li><a href="#in-breve">In breve</a></li><li><a href="#privacy">Privacy: i tuoi dati</a></li><li><a href="#cookie">Cookie</a></li><li><a href="#condizioni">Condizioni d'uso</a></li><li><a href="#affiliati">Link affiliati e come guadagniamo</a></li><li><a href="#contatti">Contatti e reclami</a></li>
</ul></nav>
${testo(`
<h2 id="in-breve">In breve</h2>
<ul>
<li>Il sito si usa <b>senza registrarsi</b> e <b>senza cookie di profilazione o statistiche</b>.</li>
<li>Raccogliamo dati solo se compili un modulo: il <b>radar dei weekend</b> (per scriverti su WhatsApp le offerte adatte a te) o la <b>guida del viaggio</b>.</li>
<li>Non vendiamo i tuoi dati e non li diamo a nessuno per pubblicità.</li>
<li>Non vendiamo viaggi: prenoti direttamente con la compagnia aerea o con l'hotel, sul loro sito.</li>
<li>Per cancellarti dal radar basta scrivere <b>STOP</b>; per qualsiasi altra richiesta scrivici.</li>
</ul>`)}
${testo(`
<h2 id="privacy">Privacy: come trattiamo i tuoi dati</h2>
<p>Questa informativa è resa ai sensi degli articoli 13 e 14 del Regolamento (UE) 2016/679 (GDPR).</p>
<h3>Chi è il titolare</h3>
<p>Il titolare del trattamento è <b>Andrea Lampitto</b>, che gestisce MondoVERSO (Roma). Puoi contattarlo per qualsiasi richiesta sui tuoi dati a <a href="mailto:${esc(EMAIL)}">${esc(EMAIL)}</a> oppure <a href="${esc(WHATSAPP_CHAT)}" target="_blank" rel="noopener">su WhatsApp</a>.</p>
<h3>Quali dati, perché e su quale base</h3>
<ul>
<li><b>Radar dei weekend</b>: nome, numero WhatsApp, città che ti interessano, mesi, budget e numero di persone. Li usiamo per scriverti su WhatsApp quando troviamo un'offerta adatta a te. Base giuridica: il tuo <b>consenso</b> (art. 6.1.a GDPR), che puoi ritirare quando vuoi scrivendo STOP, senza conseguenze.</li>
<li><b>Guida del viaggio</b>: nome, WhatsApp o email, dettagli del viaggio (città, date, hotel, con chi viaggi) e preferenze (interessi, alimentazione, come ti muovi). Li usiamo per preparare e inviarti il programma che ci hai chiesto. Base giuridica: la tua <b>richiesta</b> (art. 6.1.b GDPR). Se ci indichi allergie o esigenze legate alla salute, le usiamo solo per scegliere i posti giusti nella guida e solo con il tuo consenso esplicito (art. 9.2.a GDPR): se preferisci, non indicarle.</li>
<li><b>Messaggi che ci mandi</b> su WhatsApp, Instagram o per email: li usiamo per risponderti.</li>
<li><b>Dati tecnici</b>: come ogni sito, il server che ospita le pagine registra per poco tempo dati tecnici (per esempio l'indirizzo IP) per farle funzionare e proteggerle da abusi. Base giuridica: <b>legittimo interesse</b> alla sicurezza del sito (art. 6.1.f GDPR).</li>
<li><b>Offerte salvate</b>: restano solo nel tuo browser, su questo dispositivo. Non le riceviamo.</li>
</ul>
<p>Non usiamo i tuoi dati per decisioni automatizzate o profilazione. Compilare i moduli è facoltativo, ma senza i dati richiesti non possiamo mandarti le offerte o la guida.</p>
<h3>Chi altro vede i dati</h3>
<p>Solo i fornitori che ci servono per far funzionare il servizio, come responsabili del trattamento: <b>Vercel</b> (ospita il sito), <b>Supabase</b> (database delle offerte e dei moduli), <b>Google</b> (Moduli Google, dove arrivano le iscrizioni al radar), <b>WhatsApp/Meta</b> (quando ci scriviamo su WhatsApp), <b>Stay22</b> (vedi sotto, nei cookie). Le foto delle città vengono da Pixabay ma le serviamo dal nostro sito: Pixabay non riceve i tuoi dati. I caratteri del sito vengono da Google Fonts, che riceve l'indirizzo IP del tuo dispositivo per mostrarli.</p>
<p>Alcuni di questi fornitori possono trattare dati anche fuori dall'Unione europea (per esempio negli Stati Uniti). In quel caso il trasferimento avviene con le garanzie previste dal GDPR, come la decisione di adeguatezza dell'EU-US Data Privacy Framework o le clausole contrattuali standard della Commissione europea.</p>
<h3>Per quanto tempo</h3>
<ul>
<li>Iscrizione al radar: finché non ti cancelli (scrivendo STOP) o non ci chiedi di cancellarla.</li>
<li>Richieste di guida: 12 mesi dall'invio, poi le cancelliamo.</li>
<li>Messaggi: il tempo necessario a risponderti e a gestire la tua richiesta.</li>
</ul>
<h3>I tuoi diritti</h3>
<p>Puoi chiedere in qualsiasi momento di <b>vedere</b> i tuoi dati, <b>correggerli</b>, <b>cancellarli</b>, <b>limitarne l'uso</b>, <b>riceverli</b> in un formato leggibile (portabilità) e <b>opporti</b> al trattamento basato sul legittimo interesse (artt. 15-22 GDPR). Puoi ritirare il consenso quando vuoi: non cambia la liceità di quanto fatto prima. Scrivici ai contatti qui sopra: rispondiamo entro un mese.</p>
<p>Se pensi che i tuoi dati siano trattati in modo non corretto, puoi fare reclamo al <a href="https://www.garanteprivacy.it" target="_blank" rel="noopener">Garante per la protezione dei dati personali</a>.</p>
<h3>Minori</h3>
<p>Il radar dei weekend e la guida sono pensati per maggiorenni. In Italia chi ha meno di 14 anni non può dare il consenso da solo: se hai meno di 14 anni, non compilare i moduli.</p>`)}
${testo(`
<h2 id="cookie">Cookie</h2>
<p>MondoVERSO <b>non usa cookie di profilazione, pubblicitari o di statistica</b>, e per questo non ti mostriamo il banner dei cookie.</p>
<p>Nel tuo browser salviamo solo le offerte che salvi con il cuore (con una funzione del browser chiamata localStorage), per mostrartele di nuovo. È un dato tecnico, resta sul tuo dispositivo e puoi cancellarlo quando vuoi dalle impostazioni del browser.</p>
<p><b>Link affiliati con Stay22.</b> Sulle pagine del sito c'è uno script di Stay22 (società canadese) che trasforma i link verso Booking, Expedia, Hotels.com, Agoda, Trip.com, Vrbo e GetYourGuide in link affiliati, così riceviamo una commissione se prenoti. Per farlo Stay22 riceve dal tuo browser dati tecnici come l'indirizzo IP e la pagina che stai guardando, e può usare identificativi tecnici per attribuire la prenotazione al nostro sito. Non usiamo questi dati per profilarti. L'informativa di Stay22 è su <a href="https://www.stay22.com/privacy" target="_blank" rel="noopener">stay22.com/privacy</a>.</p>
<p>Quando premi un link verso un sito esterno (compagnie aeree, Stay22, Booking, Kayak, GetYourGuide, WhatsApp, Instagram) passi sul loro sito, dove valgono i loro cookie e la loro informativa: è lì che il partner registra che arrivi da MondoVERSO.</p>
<p>Se in futuro aggiungeremo statistiche o cookie non tecnici, aggiorneremo questa pagina e ti chiederemo prima il consenso.</p>`)}
${testo(`
<h2 id="condizioni">Condizioni d'uso</h2>
<h3>Cosa fa MondoVERSO</h3>
<p>MondoVERSO pubblica offerte di voli (e, quando conviene, di hotel) da Roma, trovate e controllate al momento della pubblicazione. <b>Non vendiamo viaggi e non siamo un'agenzia di viaggi</b>: prenoti direttamente con la compagnia aerea, l'hotel o il sito partner, che sono responsabili del servizio, del prezzo finale e delle loro condizioni (bagagli, cambi, rimborsi).</p>
<h3>Prezzi</h3>
<p>I prezzi sono a persona e indicativi: sono quelli che abbiamo trovato nel momento scritto sull'offerta e possono cambiare in qualsiasi momento sul sito del partner. Controllali sempre prima di pagare. I prezzi segnati come "indicativi" nel calendario vengono da Google Voli e non sono stati controllati da noi.</p>
<h3>La guida del viaggio</h3>
<p>La guida è un aiuto gratuito per organizzarti: orari, aperture e prezzi dei posti consigliati possono cambiare. Controllali prima di andare.</p>
<h3>Prenotazione fatta da noi</h3>
<p>Se ci chiedi di prenotare al posto tuo, ti diciamo prima e per iscritto quanto costa il nostro servizio e cosa comprende. Prenotiamo solo dopo la tua conferma.</p>
<h3>Contenuti</h3>
<p>Testi e grafiche del sito sono di MondoVERSO. Le foto delle città sono di Pixabay, con la sua licenza. Puoi condividere i link alle offerte quanto vuoi.</p>
<h3>Responsabilità</h3>
<p>Facciamo il possibile perché le offerte siano corrette, ma non possiamo garantire che un prezzo o un volo siano ancora disponibili quando prenoti. Non rispondiamo di cancellazioni, ritardi o cambi decisi dalle compagnie aeree o dagli hotel.</p>`)}
${testo(`
<h2 id="affiliati">Link affiliati e come guadagniamo</h2>
<p>Il sito è gratis. I link degli hotel (Booking, Expedia, Hotels.com, Agoda, Vrbo) e delle esperienze (GetYourGuide) e le ricerche dei voli su Kayak sono <b>affiliati tramite Stay22</b>; i link di Kiwi.com, Airalo, Welcome Pickups e Localrent sono <b>affiliati tramite Travelpayouts</b>. Passano per un indirizzo di Stay22 (stay22.com) o di Travelpayouts (tpx.gr) che ti porta subito sulla pagina giusta e, se prenoti, il sito partner ci riconosce una piccola commissione. <b>Tu paghi lo stesso prezzo</b>. I pulsanti "Prenota" dei voli portano direttamente alle compagnie aeree e non sono affiliati. Se preferisci che prenotiamo noi per te, ti chiediamo un piccolo servizio, sempre detto prima. Nessun costo nascosto sui prezzi che vedi.</p>`)}
${testo(`
<h2 id="contatti">Contatti e reclami</h2>
<p>Per domande, richieste sui tuoi dati o segnalazioni di errori in un'offerta: <a href="mailto:${esc(EMAIL)}">${esc(EMAIL)}</a> o <a href="${esc(WHATSAPP_CHAT)}" target="_blank" rel="noopener">WhatsApp</a>. Rispondiamo di persona, di solito entro un giorno.</p>
<p>Se aggiorniamo questa pagina, cambiamo la data in alto. Per i cambiamenti importanti sul trattamento dei dati lo diremo anche sul canale WhatsApp.</p>`)}`,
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
