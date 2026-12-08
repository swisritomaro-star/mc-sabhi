/* MINDOX - مقارنة النصوص (فرق الأسطر) */
ToolRegistry.register('text-compare', {
  render(c) {
    const ar = I18n.lang === 'ar';
    c.innerHTML = `
      ${Kit.area('cp-a', ar ? 'النص الأول' : I18n.lang === 'fr' ? 'Texte 1' : 'Text 1', 6)}
      ${Kit.area('cp-b', ar ? 'النص الثاني' : I18n.lang === 'fr' ? 'Texte 2' : 'Text 2', 6)}
      ${Kit.btn('cp-go', I18n.t('run'))}
      ${Kit.out('cp-out')}`;
    document.getElementById('cp-go').onclick = () => {
      const A = Kit.val('cp-a').split('\n'), B = Kit.val('cp-b').split('\n');
      const setA = new Set(A), setB = new Set(B);
      const onlyA = A.filter(l => !setB.has(l)), onlyB = B.filter(l => !setA.has(l));
      const common = A.filter(l => setB.has(l));
      const L = ar ? [`أسطر مشتركة: ${common.length}`, `فقط في الأول: ${onlyA.length}`, `فقط في الثاني: ${onlyB.length}`] :
        [`Common lines: ${common.length}`, `Only in 1: ${onlyA.length}`, `Only in 2: ${onlyB.length}`];
      const block = (title, lines, color) => lines.length ?
        `<h3 class="sect-h" style="color:${color}">${title}</h3><pre class="kcode" dir="auto" style="text-align:start">${Kit.esc(lines.join('\n'))}</pre>` : '';
      Kit.showOut('cp-out', `
        <div class="kstat"><span>${L[0]}</span></div>
        <div class="kstat"><span style="color:#f87171">${L[1]}</span></div>
        <div class="kstat"><span style="color:#34d399">${L[2]}</span></div>
        ${block('− ' + (ar ? 'الأول' : '1'), onlyA, '#f87171')}
        ${block('+ ' + (ar ? 'الثاني' : '2'), onlyB, '#34d399')}`);
    };
  }
});
