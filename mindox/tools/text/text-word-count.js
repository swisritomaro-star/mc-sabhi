/* MINDOX - عد الكلمات */
ToolRegistry.register('text-word-count', {
  render(c) {
    const ar = I18n.lang === 'ar';
    c.innerHTML = `${Kit.area('wc-t', ar ? 'ألصق النص هنا' : 'Text', 8)}${Kit.out('wc-out')}`;
    const calc = () => {
      const t = Kit.val('wc-t');
      if (!t.trim()) { document.getElementById('wc-out').hidden = true; return; }
      const words = t.trim().split(/\s+/).filter(Boolean);
      const sentences = t.split(/[.!?؟।…]+/).filter(s => s.trim()).length;
      const paras = t.split(/\n\s*\n/).filter(s => s.trim()).length;
      const mins = Math.ceil(words.length / 200);
      const L = ar ? ['الكلمات', 'الجمل', 'الفقرات', 'متوسط طول الكلمة', 'زمن القراءة'] :
        I18n.lang === 'fr' ? ['Mots', 'Phrases', 'Paragraphes', 'Longueur moyenne', 'Temps de lecture'] :
        ['Words', 'Sentences', 'Paragraphs', 'Avg word length', 'Reading time'];
      const avg = words.length ? (words.join('').length / words.length).toFixed(1) : 0;
      Kit.showOut('wc-out', `
        <div class="kstat"><span>${L[0]}</span><b>${words.length}</b></div>
        <div class="kstat"><span>${L[1]}</span><b>${sentences}</b></div>
        <div class="kstat"><span>${L[2]}</span><b>${paras}</b></div>
        <div class="kstat"><span>${L[3]}</span><b>${avg}</b></div>
        <div class="kstat"><span>${L[4]}</span><b>${mins} ${ar ? 'د' : 'min'}</b></div>`);
    };
    document.getElementById('wc-t').addEventListener('input', calc);
  }
});
