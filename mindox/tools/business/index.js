/* MINDOX - module de la section « business » (Phase 1 : enregistrement).
   Les outils sont déclarés dans js/data.js ; chaque outil deviendra ici
   un module indépendant à sa phase (voir feuille de route MINDOX). */
(function () {
  const section = SECTIONS.find(s => s.id === 'business');
  if (!section) return;
  section.module = {
    tools: TOOLS['business'].map(([id, phase]) => ({ id, phase })),
    /* Phase >= 2 : chaque outil ajoute ici render(container) et sa logique. */
    render(toolId, container) {
      return false; /* aucun outil actif en Phase 1 */
    }
  };
})();
