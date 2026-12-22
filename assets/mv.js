/* MondoVERSO, versione 2. Le pagine arrivano già pronte dal server: questo script aggiunge solo
   le offerte salvate, la condivisione, i filtri che si applicano da soli e i moduli (avvisi, guida). */
(() => {
  const SUPABASE_URL = 'https://xssiiwontwrddcexfyvs.supabase.co';
  const SUPABASE_KEY = 'sb_publishable_x4yu2ZdVMscmzgsN7k1f8Q_zfEyDRNg';
  const cfg = Object.assign({ SUPABASE_URL: document.body.dataset.sb || SUPABASE_URL, SUPABASE_KEY }, window.MV_CONFIG || {});
  const $ = (s, el) => (el || document).querySelector(s);
  const $$ = (s, el) => [...(el || document).querySelectorAll(s)];

  const store = {
    get(k, d) { try { const v = localStorage.getItem(k); return v == null ? d : JSON.parse(v); } catch (e) { return d; } },
    set(k, v) { try { localStorage.setItem(k, JSON.stringify(v)); } catch (e) { /* memoria del browser non disponibile */ } },
  };

  let toastTimer;
  function toast(msg) {
    const t = $('#toast'); if (!t) return;
    t.textContent = msg; t.hidden = false;
    clearTimeout(toastTimer); toastTimer = setTimeout(() => { t.hidden = true; }, 2600);
  }

  /* Offerte salvate: solo in questo browser */
  const saved = () => store.get('mv-salvate', []) || [];
  function paintSaved() {
    const s = new Set(saved());
    $$('[data-save]').forEach((b) => b.setAttribute('aria-pressed', String(s.has(b.dataset.save))));
    $$('[data-saved-count]').forEach((el) => { el.textContent = s.size; el.hidden = !s.size; });
    const list = $('[data-saved-list]');
    if (list) {
      let n = 0;
      $$('.card', list).forEach((c) => { const ok = s.has(c.dataset.id); c.hidden = !ok; if (ok) n++; });
      const vuoto = $('[data-saved-empty]'); if (vuoto) vuoto.hidden = n > 0;
    }
  }
  document.addEventListener('click', (e) => {
    const b = e.target.closest('[data-save]');
    if (b) {
      e.preventDefault();
      const id = b.dataset.save, s = saved(), i = s.indexOf(id);
      if (i >= 0) s.splice(i, 1); else s.unshift(id);
      store.set('mv-salvate', s.slice(0, 100));
      paintSaved();
      toast(i >= 0 ? 'Tolta dalle salvate' : 'Salvata: la ritrovi nel cuore in alto');
      return;
    }
    const c = e.target.closest('[data-copy-link]');
    if (c) {
      e.preventDefault();
      const url = c.dataset.copyLink, text = c.dataset.shareText || url;
      if (navigator.share && matchMedia('(pointer: coarse)').matches) { navigator.share({ title: document.title, text, url }).catch(() => {}); return; }
      (navigator.clipboard ? navigator.clipboard.writeText(url) : Promise.reject()).then(() => toast('Link copiato')).catch(() => { window.prompt('Copia il link:', url); });
    }
  });

  /* Filtri: si applicano appena cambi una scelta */
  $$('form[data-autosubmit]').forEach((f) => {
    const go = () => {
      const p = new URLSearchParams();
      new FormData(f).forEach((v, k) => { if (String(v).trim()) p.set(k, v); });
      const q = p.toString();
      location.href = f.getAttribute('action') + (q ? `?${q}` : '');
    };
    $$('select', f).forEach((s) => s.addEventListener('change', go));
    $$('input', f).forEach((i) => i.addEventListener('change', go));
    f.addEventListener('submit', (e) => { e.preventDefault(); go(); });
  });
  // La ricerca della pagina iniziale: niente campi vuoti nell'indirizzo, e il tipo diventa la raccolta
  $$('form.search').forEach((f) => f.addEventListener('submit', (e) => {
    e.preventDefault();
    const d = new FormData(f), p = new URLSearchParams();
    ['citta', 'mese', 'max'].forEach((k) => { const v = String(d.get(k) || '').trim(); if (v) p.set(k, v); });
    const tipo = String(d.get('tipo') || '');
    location.href = `/offerte${tipo ? `/${tipo}` : ''}${p.toString() ? `?${p}` : ''}`;
  }));

  /* Cursore del budget */
  $$('input[type="range"][data-output]').forEach((r) => {
    const out = document.getElementById(r.dataset.output);
    const paint = () => { if (out) out.textContent = `${r.value} €`; };
    r.addEventListener('input', paint); paint();
  });

  /* Scrittura su Supabase (solo inserimenti permessi a tutti: avvisi e richieste di guida) */
  async function insert(table, row) {
    const r = await fetch(`${cfg.SUPABASE_URL}/rest/v1/${table}`, {
      method: 'POST',
      headers: { apikey: cfg.SUPABASE_KEY, Authorization: `Bearer ${cfg.SUPABASE_KEY}`, 'Content-Type': 'application/json', Prefer: 'return=minimal' },
      body: JSON.stringify(row),
    });
    if (!r.ok) throw new Error(String(r.status));
  }
  const say = (f, text, tone) => { const m = $('.form-msg', f); if (m) { m.textContent = text; m.dataset.tone = tone || ''; } };

  // Il radar dei weekend: le risposte vanno al modulo Google di MondoVERSO (e una copia su Supabase)
  $$('form[data-form="radar"]').forEach((f) => f.addEventListener('submit', async (e) => {
    e.preventDefault();
    const v = (n) => String((f.elements[n] && f.elements[n].value) || '').trim();
    if (!v('entry.283203242')) { say(f, 'Scrivi il tuo nome.', 'warn'); return; }
    if (v('entry.1818849766').replace(/\D/g, '').length < 8) { say(f, 'Scrivi il tuo numero WhatsApp.', 'warn'); return; }
    if (!v('entry.681789548')) { say(f, 'Scrivi dove vorresti andare (anche "ovunque").', 'warn'); return; }
    if (!f.querySelector('input[name="entry.1266025366"]').checked) { say(f, 'Spunta il consenso per ricevere le offerte su WhatsApp.', 'warn'); return; }
    const d = new FormData(f);
    const altro = f.querySelector('input[data-altro]:checked');
    if (altro) d.append('entry.1699115483.other_option_response', altro.dataset.altro);
    const btn = $('button[type="submit"]', f); btn.disabled = true; say(f, 'Ti iscrivo…');
    try {
      await fetch(f.action, { method: 'POST', mode: 'no-cors', body: new URLSearchParams(d) });
      const budget = Number((String(d.get('entry.1178654667') || '').match(/\d+/) || [])[0]) || null;
      insert('avvisi', { nome: d.get('entry.283203242'), whatsapp: d.get('entry.1818849766'), partenza: 'Roma', citta: d.get('entry.681789548'), budget, consenso: true }).catch(() => {});
      f.reset(); say(f, 'Fatto, sei iscritto. Ti scriviamo su WhatsApp quando troviamo il viaggio giusto per te.', 'ok');
    } catch (err) { say(f, 'Non sono riuscito a iscriverti: controlla la connessione e riprova.', 'warn'); }
    btn.disabled = false;
  }));

  const guida = $('form[data-form="guida"]');
  if (guida) {
    const p = new URLSearchParams(location.search);
    ['citta', 'codice'].forEach((k) => { if (p.get(k) && guida.elements[k]) guida.elements[k].value = p.get(k); });
    guida.addEventListener('submit', async (e) => {
      e.preventDefault();
      const d = new FormData(guida);
      if (!String(d.get('nome') || '').trim()) { say(guida, 'Scrivi il tuo nome.', 'warn'); return; }
      if (!String(d.get('whatsapp') || '').trim() && !/^\S+@\S+\.\S+$/.test(String(d.get('email') || ''))) { say(guida, 'Scrivi il numero WhatsApp o un\'email valida.', 'warn'); return; }
      if (!String(d.get('citta') || '').trim()) { say(guida, 'Scrivi la città.', 'warn'); return; }
      if (!d.get('consenso')) { say(guida, 'Spunta il consenso per ricevere la guida.', 'warn'); return; }
      const row = {};
      ['nome', 'whatsapp', 'email', 'codice', 'citta', 'date', 'formula', 'con_chi', 'persone', 'hotel', 'ritmo', 'sveglia', 'da_vedere', 'da_evitare', 'serata', 'budget', 'alimentazione', 'mobilita', 'occasione']
        .forEach((k) => { const v = String(d.get(k) || '').trim(); row[k] = v || null; });
      row.interessi = d.getAll('interessi'); row.esperienze = d.getAll('esperienze'); row.partenza = 'Roma'; row.consenso = true;
      const btn = $('button[type="submit"]', guida); btn.disabled = true; say(guida, 'Invio la richiesta…');
      try {
        await insert('richieste_guida', row);
        guida.hidden = true; const done = $('[data-guide-done]'); if (done) { done.hidden = false; done.scrollIntoView({ block: 'start' }); }
      } catch (err) { say(guida, 'Non sono riuscito a inviare la richiesta. Riprova tra poco.', 'warn'); btn.disabled = false; }
    });
  }

  /* Un'offerta pescata da Sorprendimi: lo diciamo */
  if (/[?&]sorpresa=1/.test(location.search)) setTimeout(() => toast('Ecco dove ti portiamo. Non ti convince? Torna indietro e riprova.'), 400);

  paintSaved();
  window.addEventListener('storage', (e) => { if (e.key === 'mv-salvate') paintSaved(); });
})();
