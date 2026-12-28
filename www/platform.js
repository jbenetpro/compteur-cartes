/* Remplace les services fournis par Claude quand l'application tourne seule.
   - sauvegarde : dans le téléphone (Preferences en natif, localStorage sur le web)
   - lecture photo : dans l'appareil, sans serveur */
(() => {
  const cap = window.Capacitor, native = !!(cap && cap.isNativePlatform && cap.isNativePlatform());
  const plugins = native ? { Preferences: window.capacitorPreferences.Preferences, App: window.capacitorApp.App } : {};
  const STATE = 'compteur-partie';

  /* Lecture photo : lecteur.js et le modèle du jeu, chargés à la première photo. Tout reste dans l'appareil. */
  window.PHOTO_JEUX = ['classic', 'flip', 'six'];
  const CARTES = { classic: ['0', '1', '2', '3', '4', '5', '6', '7', '8', '9', 'passe', 'inverse', '+2', 'joker', '+4', 'special'], flip: ['1', '2', '3', '4', '5', '6', '7', '8', '9', '+1', 'passe', 'inverse', 'flip', 'joker', 'joker2'] };
  const script = src => new Promise((ok, no) => { const s = document.createElement('script'); s.src = src; s.onload = ok; s.onerror = () => { s.remove(); no(new Error('lecteur')); }; document.head.append(s); });
  const MODELES = { six: ['modele-six.js', 'modeleSix'] }, lecteurs = {};
  let moteur = null;
  const charger = jeu => {
    const [f, n] = MODELES[jeu] || ['modele.js', 'modeleUno'];
    moteur = moteur || script('lecteur.js').catch(e => { moteur = null; throw e; });
    return lecteurs[n] = lecteurs[n] || Promise.all([moteur, script(f)]).then(() => window.lecteurCartes(window[n])).catch(e => { delete lecteurs[n]; throw e; });
  };
  const sample = {
    async limits() { return { images: true }; },
    async json(_, o) {
      const lire = await charger(o.jeu), cartes = [];
      for (const b of o.images) {
        const u = URL.createObjectURL(b), i = new Image();
        try { i.src = u; await i.decode(); for (const c of await lire(i, i.naturalWidth, i.naturalHeight, { ok: CARTES[o.jeu] })) cartes.push({ v: c.v, c: c.c, barre: c.v === 'passe', net: true, sur: c.sur }); }
        finally { URL.revokeObjectURL(u); }
      }
      return { cartes };
    }
  };

  /* Copie durable en natif : iOS peut vider le stockage web d'une application peu utilisée. */
  const db = { doc: () => ({
    async set(v) { await plugins.Preferences.set({ key: STATE, value: JSON.stringify(v) }); },
    onSnapshot(cb) { plugins.Preferences.get({ key: STATE }).then(({ value }) => cb({ exists: !!value, data: () => JSON.parse(value) })).catch(() => {}); }
  }) };

  const services = { sample, db: native && plugins.Preferences ? db : null, user: { id: async () => 'local' } };
  window.claude = { use: async name => services[name] || null };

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
