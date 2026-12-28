/* Remplace les services fournis par Claude quand l'application tourne seule.
   - sauvegarde : dans le téléphone (Preferences en natif, localStorage sur le web)
   - lecture photo : votre petit serveur, voir le dossier serveur-photo */
(() => {
  /* Lecture photo en pause : passez à true pour la réactiver (voir LISEZMOI.md, étape 2). */
  window.PHOTO_ACTIVE = false;
  const cap = window.Capacitor, native = !!(cap && cap.isNativePlatform && cap.isNativePlatform());
  const plugins = native ? { Preferences: window.capacitorPreferences.Preferences, App: window.capacitorApp.App } : {};
  const KEY = 'compteur-photo-reglages', STATE = 'compteur-partie';
  const read = () => { try { return JSON.parse(localStorage.getItem(KEY)) || {}; } catch { return {}; } };
  const base64 = blob => new Promise((ok, no) => { const r = new FileReader(); r.onload = () => ok(r.result.split(',')[1]); r.onerror = no; r.readAsDataURL(blob); });

  const sample = {
    async limits() { const c = read(); return { images: !!(window.PHOTO_ACTIVE && c.url && c.code) }; },
    async json(prompt, opts) {
      const c = read(), images = await Promise.all((opts.images || []).map(base64));
      const stop = new AbortController(), timer = setTimeout(() => stop.abort(), 90000);
      try {
        const r = await fetch(c.url, { method: 'POST', signal: stop.signal, headers: { 'content-type': 'application/json', 'x-code': encodeURIComponent(c.code) }, body: JSON.stringify({ prompt, images }) });
        if (r.status === 401) throw { code: 'auth' };
        if (r.status === 429) throw { code: 'rate_limited' };
        if (!r.ok) throw { code: 'server' };
        return await r.json();
      } catch (e) { throw e && e.code && typeof e.code === 'string' ? e : { code: 'offline' }; }
      finally { clearTimeout(timer); }
    }
  };

  /* Copie durable en natif : iOS peut vider le stockage web d'une application peu utilisée. */
  const db = { doc: () => ({
    async set(v) { await plugins.Preferences.set({ key: STATE, value: JSON.stringify(v) }); },
    onSnapshot(cb) { plugins.Preferences.get({ key: STATE }).then(({ value }) => cb({ exists: !!value, data: () => JSON.parse(value) })).catch(() => {}); }
  }) };

  const services = { sample, db: native && plugins.Preferences ? db : null, user: { id: async () => 'local' } };
  window.claude = { use: async name => services[name] || null };

  /* Réglages de la lecture photo */
  window.reglagesPhoto = () => {
    const c = read(), d = document.createElement('dialog');
    d.setAttribute('aria-label', 'Lecture photo');
    d.innerHTML = `<form class="in"><h2 style="font-size:26px">Lecture photo</h2>
      <p>Renseignez l’adresse de votre serveur et votre code d’accès. Sans eux, la saisie manuelle fonctionne normalement.</p>
      <label>Adresse du serveur<input type="text" id="ph-url" inputmode="url" autocapitalize="off" autocorrect="off" spellcheck="false" placeholder="https://"></label>
      <label>Code d’accès<input type="text" id="ph-code" autocapitalize="off" autocorrect="off" spellcheck="false" autocomplete="off"></label>
      <p class="warn" id="ph-err" role="status"></p>
      <button class="main" type="submit">Enregistrer</button><button type="button" id="ph-x">Annuler</button></form>`;
    document.body.append(d);
    const f = d.querySelector('form'), url = d.querySelector('#ph-url'), code = d.querySelector('#ph-code');
    url.value = c.url || ''; code.value = c.code || '';
    d.querySelector('#ph-x').onclick = () => d.close();
    d.onclose = () => d.remove();
    f.onsubmit = e => {
      e.preventDefault();
      const u = url.value.trim(), k = code.value.trim();
      if ((u || k) && !(/^https:\/\/[^\s]+$/.test(u) && k)) { d.querySelector('#ph-err').textContent = 'Indiquez une adresse commençant par https:// et un code, ou laissez les deux champs vides.'; return; }
      localStorage.setItem(KEY, JSON.stringify({ url: u, code: k }));
      location.reload();
    };
    d.showModal();
  };

  /* Bouton retour d'Android */
  if (plugins.App) plugins.App.addListener('backButton', () => {
    const open = [...document.querySelectorAll('dialog[open]')], ids = ['rd', 'cf', 'cam', 'ed'];
    const top = open.find(d => !ids.includes(d.id)) || ids.map(i => open.find(d => d.id === i)).find(Boolean);
    if (top) return top.close();
    const b = document.querySelector('[data-a=back]') || document.querySelector('#hm:not([hidden])');
    if (b) b.click(); else plugins.App.exitApp();
  });

  if (!native && 'serviceWorker' in navigator && location.protocol === 'https:') navigator.serviceWorker.register('sw.js').catch(() => {});
  if (!native && navigator.storage && navigator.storage.persist) navigator.storage.persist().catch(() => {});
})();
