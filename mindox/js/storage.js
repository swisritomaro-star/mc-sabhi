/* MINDOX - storage.js : paramètres, favoris, historique, usage (localStorage + IndexedDB) */

const MindoxStorage = {
  KEY: 'mindox_v1',
  cache: null,

  _load() {
    if (this.cache) return this.cache;
    try { this.cache = JSON.parse(localStorage.getItem(this.KEY)) || {}; }
    catch (e) { this.cache = {}; }
    return this.cache;
  },
  _save() {
    localStorage.setItem(this.KEY, JSON.stringify(this.cache));
  },
  get(k) { return this._load()[k]; },
  set(k, v) { this._load(); this.cache[k] = v; this._save(); },

  /* Favoris */
  isFav(toolId) {
    return (this.get('favs') || []).includes(toolId);
  },
  toggleFav(toolId) {
    const favs = this.get('favs') || [];
    const i = favs.indexOf(toolId);
    if (i >= 0) favs.splice(i, 1); else favs.push(toolId);
    this.set('favs', favs);
    return i < 0;
  },
  getFavs() { return this.get('favs') || []; },

  /* Historique + usage */
  logUse(toolId) {
    const hist = this.get('history') || [];
    hist.unshift({ tool: toolId, at: Date.now() });
    this.set('history', hist.slice(0, 100));
    const usage = this.get('usage') || {};
    usage[toolId] = (usage[toolId] || 0) + 1;
    this.set('usage', usage);
  },
  getHistory() { return this.get('history') || []; },
  clearHistory() { this.set('history', []); },
  mostUsed(n) {
    const usage = this.get('usage') || {};
    return Object.entries(usage).sort((a, b) => b[1] - a[1]).slice(0, n || 8).map(e => e[0]);
  },

  /* Export / import / reset */
  exportAll() {
    return JSON.stringify({ app: 'MINDOX', version: 1, data: this._load() }, null, 2);
  },
  importAll(json) {
    const obj = JSON.parse(json);
    if (!obj || obj.app !== 'MINDOX' || typeof obj.data !== 'object') throw new Error('bad file');
    this.cache = obj.data;
    this._save();
  },
  reset() { this.cache = {}; localStorage.removeItem(this.KEY); }
};

/* IndexedDB : réservé aux fichiers utilisateur des phases suivantes (photos, projets).
   Créée dès maintenant pour que les mises à jour futures ne perdent aucune donnée. */
const MindoxDB = {
  db: null,
  open() {
    return new Promise((resolve, reject) => {
      if (this.db) return resolve(this.db);
      const req = indexedDB.open('mindox', 1);
      req.onupgradeneeded = e => {
        const db = e.target.result;
        if (!db.objectStoreNames.contains('files')) db.createObjectStore('files', { keyPath: 'id', autoIncrement: true });
        if (!db.objectStoreNames.contains('projects')) db.createObjectStore('projects', { keyPath: 'id', autoIncrement: true });
      };
      req.onsuccess = e => { this.db = e.target.result; resolve(this.db); };
      req.onerror = e => reject(e.target.error);
    });
  }
};
