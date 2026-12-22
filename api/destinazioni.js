/**
 * MondoVERSO: tutte le destinazioni, /destinazioni. Una scheda per città con il prezzo più basso di oggi,
 * più le città che hanno solo prezzi del calendario.
 */
import { esc, euro, offerteValide, caricaCitta, caricaCalendario, fotoPerOfferte, perCitta, send, cityPath } from './_offerte.js';
import { page, cityTile, breadcrumbs, empty, intro } from './_layout.js';

export default async function handler(req, res) {
  const [offers, citta, cal] = await Promise.all([offerteValide(), caricaCitta(), caricaCalendario()]);
  const mete = perCitta(offers);
  const foto = await fotoPerOfferte(mete, citta);
  const conOfferte = new Set(mete.map((o) => o.citta_slug));
  const soloCal = new Map();
  cal.filter((c) => !conOfferte.has(c.citta_slug)).forEach((c) => { const x = soloCal.get(c.citta_slug); if (!x || Number(c.prezzo) < x.prezzo) soloCal.set(c.citta_slug, { slug: c.citta_slug, nome: c.citta, prezzo: Number(c.prezzo) }); });
  const bc = breadcrumbs([['/', 'Home'], ['/destinazioni', 'Destinazioni']]);
  const body = `
${intro({ crumbs: bc.html, titolo: 'Dove si vola da Roma', testo: `${mete.length ? `${mete.length} città con offerte controllate oggi, dalla più economica.` : 'Le città con le offerte di oggi.'} Il prezzo è quello del volo andata e ritorno a persona.`, passi: [['Scegli una città', 'Tocca la scheda: si apre la pagina della città.'], ['Guarda offerte e calendario', 'Trovi le offerte di oggi e i prezzi dei prossimi venerdì, per scegliere la data giusta.'], ['Prenota o attiva un avviso', 'Prenoti con i nostri link, oppure ci dici quanto vuoi spendere e ti scriviamo quando il prezzo scende.']] })}
<section class="sezione">
  ${mete.length ? `<div class="mete-griglia">${mete.map((o) => cityTile(o, foto.get(o.citta_slug))).join('')}</div>` : empty('Il radar sta cercando le offerte di oggi: le città compaiono qui in mattinata.')}
</section>
${soloCal.size ? `<section class="card"><h2>Altre città, con i prezzi del calendario</h2><p class="nota">Oggi non hanno offerte controllate, ma conosciamo i prezzi dei prossimi mesi.</p><ul class="lista-citta">${[...soloCal.values()].sort((a, b) => a.nome.localeCompare(b.nome, 'it')).map((c) => `<li><a href="${cityPath(c.slug)}">${esc(c.nome)}</a><span>da ${esc(euro(c.prezzo))}</span></li>`).join('')}</ul></section>` : ''}`;
  send(res, 200, page({
    title: 'Destinazioni dei voli low cost da Roma | MondoVERSO',
    description: `${mete.length} città raggiungibili da Roma con voli low cost controllati oggi, con il prezzo più basso di ciascuna.`,
    path: '/destinazioni', current: 'destinazioni', jsonld: [bc.jsonld], body, bodyClass: 'page-dest',
  }));
}
