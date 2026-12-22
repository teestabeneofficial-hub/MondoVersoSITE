/**
 * MondoVERSO: Sorprendimi, /sorprendimi. Budget, tipo di viaggio e mese: il server pesca a caso
 * un'offerta tra quelle che rispettano le scelte e porta alla sua pagina.
 */
import { esc, price, offerteValide, send, fmtMonth, offerPath } from './_offerte.js';
import { page, breadcrumbs, empty } from './_layout.js';

export default async function handler(req, res) {
  const q = req.query || {};
  const offers = await offerteValide();
  const mesi = [...new Set(offers.map((o) => o.andata.slice(0, 7)))].sort();
  const budget = Math.min(1000, Math.max(20, Number(q.budget) || 120));
  const tipo = ['ven', 'giorno', 'ponte'].includes(q.tipo) ? q.tipo : '';
  const mese = mesi.includes(q.mese) ? q.mese : '';
  let nessuna = false;
  if (q.vai) {
    const ok = offers.filter((o) => price(o) <= budget && (!tipo || (tipo === 'ven' ? ['ven', 'sab', null, undefined].includes(o.formula) : o.formula === tipo)) && (!mese || o.andata.startsWith(mese)));
    if (ok.length) {
      const o = ok[Math.floor(Math.random() * ok.length)];
      res.statusCode = 302;
      res.setHeader('Location', `${offerPath(o.id)}?sorpresa=1`);
      res.setHeader('Cache-Control', 'no-store');
      res.end();
      return;
    }
    nessuna = true;
  }
  const minimo = offers.length ? Math.min(...offers.map(price)) : 50;
  const bc = breadcrumbs([['/', 'MondoVERSO'], ['/sorprendimi', 'Sorprendimi']]);
  const body = `
<section class="surprise">
  <div class="wrap">
    ${bc.html}
    <div class="surprise-grid">
      <div>
        <h1>Sorprendimi</h1>
        <p class="lead">Dicci quanto vuoi spendere al massimo. Peschiamo a caso una meta tra le ${offers.length} offerte di oggi, e scopri dove vai solo quando premi il pulsante.</p>
      </div>
      <form class="surprise-form" action="/sorprendimi" method="get">
        <input type="hidden" name="vai" value="1">
        <label class="budget"><span>Al massimo, a persona</span><output id="budgetOut" for="budget">${budget} €</output>
          <input type="range" id="budget" name="budget" min="${Math.max(20, Math.floor(minimo / 10) * 10)}" max="400" step="10" value="${budget}" data-output="budgetOut"></label>
        <label><span>Tipo di viaggio</span><select name="tipo"><option value="">Qualsiasi</option><option value="ven"${tipo === 'ven' ? ' selected' : ''}>Weekend</option><option value="giorno"${tipo === 'giorno' ? ' selected' : ''}>Gita in giornata</option><option value="ponte"${tipo === 'ponte' ? ' selected' : ''}>Ponte</option></select></label>
        <label><span>Quando</span><select name="mese"><option value="">Quando capita</option>${mesi.map((m) => `<option value="${m}"${m === mese ? ' selected' : ''}>${esc(fmtMonth(m))}</option>`).join('')}</select></label>
        <button class="btn btn-orange btn-big" type="submit">Dove mi porti?</button>
        ${nessuna ? `<p class="form-msg" data-tone="warn" role="status">Nessuna offerta sotto ${budget} € con queste scelte. Alza il budget o togli il mese.</p>` : ''}
      </form>
    </div>
  </div>
</section>
${offers.length ? '' : `<section class="section"><div class="wrap">${empty('Il radar sta cercando le offerte di oggi: torna tra poco.')}</div></section>`}`;
  send(res, 200, page({
    title: 'Sorprendimi: un viaggio a caso da Roma dentro il tuo budget | MondoVERSO',
    description: 'Scegli quanto vuoi spendere e peschiamo per te una meta tra i voli low cost da Roma controllati oggi.',
    path: '/sorprendimi', noindex: !!q.vai, jsonld: [bc.jsonld], body, bodyClass: 'page-surprise',
  }), q.vai ? 'no-store' : undefined);
}
