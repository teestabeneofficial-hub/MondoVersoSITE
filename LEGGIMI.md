# MondoVERSO: il sito, versione 2

Sito rifatto da zero: le offerte in primo piano, ogni pagina pronta per Google e per le anteprime
di WhatsApp. Le offerte le pubblica il radar dal tuo computer su Supabase; il sito le legge.

## Aggiornare il sito su GitHub (una volta)

1. **Database**: in Supabase apri *SQL Editor*, *New query*, incolla tutto il file
   `supabase/schema.sql` e premi *Run*. Si può rieseguire senza perdere dati: aggiunge le colonne
   nuove delle offerte e la tabella del calendario.
2. **Cancella i file vecchi** dal repository su GitHub (apri il file, menu `...`, *Delete file*,
   *Commit changes*). Il primo è indispensabile: finché c'è, la pagina iniziale resta quella vecchia.
   - `index.html` (indispensabile)
   - `citta.html`, `account.html`, `racconta.html`, `offerte.html` e `calendario.html` se ci sono
   - `api/home-prices.js`, `api/search-flights.js`, `api/search-hotels.js`
3. **Carica i file nuovi**: *Add file*, *Upload files*, trascina tutto il contenuto della cartella
   (anche le cartelle `api`, `assets`, `supabase`, `tools`), *Commit changes*.
   Vercel pubblica da solo in un paio di minuti.
4. **Controlla**: apri www.mondoverso.com, poi `/offerte`, `/calendario` e una pagina `/voli/<città>`.

## Pagine

| Indirizzo | Cosa c'è |
|---|---|
| `/` | tabellone delle prossime partenze, ricerca, ultime offerte, affari, destinazioni |
| `/offerte` | tutte le offerte, con filtri per città, mese, prezzo massimo e ordine |
| `/offerte/weekend`, `/gite-in-giornata`, `/ponti`, `/last-minute`, `/sotto-50-euro`, `/sotto-100-euro`, `/volo-e-hotel`, `/affari` | raccolte, ognuna con il suo titolo per Google |
| `/offerte/salvate` | le offerte salvate con il cuore (restano nel browser del visitatore) |
| `/offerta/<id>` | la pagina di un'offerta: voli, hotel, conto, cosa fare, altre date, condivisione |
| `/voli/<città>` | "Voli low cost Roma – Città": offerte, calendario, cosa fare, domande frequenti |
| `/destinazioni` | tutte le città con il prezzo più basso |
| `/calendario` | prezzi per data: prossimi weekend, mese per mese, o il mese di una città |
| `/sorprendimi` | budget, tipo e mese: pesca un'offerta a caso |
| `/guida` | richiesta della guida gratis (arriva nella tabella `richieste_guida`) |
| `/come-funziona`, `/contatti`, `/privacy`, `/cookie`, `/termini` | pagine fisse |
| `/feed.xml`, `/sitemap.xml` | feed RSS e mappa del sito per Google |

I vecchi indirizzi `/citta/<nome>` portano da soli a `/voli/<nome>`; `/account` e `/racconta`
portano alla pagina iniziale.

## Da sapere

- Le pagine sono generate dal server (cartella `api/`) e restano in cache 5 minuti:
  un'offerta pubblicata dal radar compare sul sito entro 5 minuti.
- Le foto delle città vengono da **Pixabay**: su Vercel, *Settings*, *Environment Variables*, aggiungi
  `PIXABAY_KEY` con la tua chiave (la trovi su pixabay.com/api/docs quando sei entrato), poi
  *Redeploy*. Il sito scarica una foto per città e la tiene in cache 30 giorni: Pixabay non permette
  di collegare le sue immagini per sempre. Se nella tabella `citta` metti una foto tua, vince quella.
- I moduli "Avvisami quando scende" scrivono nella tabella `avvisi`.
- Le pagine fisse (guida, privacy...) si rigenerano con `node tools/statiche.mjs` se cambi i testi
  in quel file. Nelle pagine legali restano da completare `[DATA]` e `[INDIRIZZO]`.
- Per un indirizzo Instagram nel piè di pagina: su Vercel, *Settings*, *Environment Variables*,
  aggiungi `INSTAGRAM_URL` con l'indirizzo del profilo.
