/* MINDOX - عد الأحرف */
ToolRegistry.register('text-char-count', {
  render(c) {
    const ar = I18n.lang === 'ar';
    c.innerHTML = `${Kit.area('cc-t', ar ? 'ألصق النص هنا' : 'Text', 8)}${Kit.out('cc-out')}`;
    const calc = () => {
      const t = Kit.val('cc-t');
      if (!t) { document.getElementById('cc-out').hidden = true; return; }
      const noSpace = t.replace(/\s/g, '').length;
      const lines = t.split('\n').length;
      const bytes = new Blob([t]).size;
      const L = ar ? ['الأحرف (مع الفراغات)', 'الأحرف (بدون فراغات)', 'الأسطر', 'الحجم'] :
        I18n.lang === 'fr' ? ['Caractères (avec espaces)', 'Caractères (sans espaces)', 'Lignes', 'Taille'] :
        ['Chars (with spaces)', 'Chars (no spaces)', 'Lines', 'Size'];
      Kit.showOut('cc-out', `
        <div class="kstat"><span>${L[0]}</span><b>${t.length}</b></div>
        <div class="kstat"><span>${L[1]}</span><b>${noSpace}</b></div>
        <div class="kstat"><span>${L[2]}</span><b>${lines}</b></div>
        <div class="kstat"><span>${L[3]}</span><b>${Kit.fmtBytes(bytes)}</b></div>`);
    };
    document.getElementById('cc-t').addEventListener('input', calc);
  }
});
