/* MINDOX - search.js : recherche globale sur tous les outils, toutes langues */

const MindoxSearch = {
  norm(s) {
    return (s || '').toLowerCase()
      .replace(/[أإآ]/g, 'ا').replace(/ة/g, 'ه').replace(/ى/g, 'ي')
      .normalize('NFD').replace(/[̀-ͯ]/g, '');
  },
  all() {
    const out = [];
    for (const sec of SECTIONS) {
      for (const [tid, phase] of TOOLS[sec.id]) out.push({ section: sec, id: tid, phase });
    }
    return out;
  },
  find(id) {
    for (const sec of SECTIONS) {
      for (const [tid, phase] of TOOLS[sec.id]) {
        if (tid === id) return { section: sec, id: tid, phase };
      }
    }
    return null;
  },
  query(q) {
    const nq = this.norm(q).trim();
    if (!nq) return [];
    const words = nq.split(/\s+/);
    const scored = [];
    for (const t of this.all()) {
      let hay = '';
      for (const lang of ['ar', 'fr', 'en']) {
        hay += ' ' + this.norm(NAMES[lang]['tool_' + t.id] || '');
        hay += ' ' + this.norm(NAMES[lang]['sec_' + t.section.id] || '');
      }
      hay += ' ' + this.norm(t.id);
      let score = 0, ok = true;
      for (const w of words) {
        if (!hay.includes(w)) { ok = false; break; }
        if (this.norm(I18n.toolName(t.id)).startsWith(w)) score += 3; else score += 1;
      }
      if (ok) scored.push({ t, score });
    }
    return scored.sort((a, b) => b.score - a.score).map(s => s.t);
  }
};
