/* MINDOX - حاسبة المعدل (علامات وأوزان) */
ToolRegistry.register('edu-grades', {
  render(c) {
    const ar = I18n.lang === 'ar';
    const ctl = document.createElement('div');
    ctl.className = 'tool-body';
    ctl.innerHTML = `
      <div class="klabel">${ar ? 'علامة، معامل — مادة في كل سطر: 15, 2' : 'grade, weight — one per line: 15, 2'}</div>
      <textarea class="input" id="egr-t" rows="6" dir="ltr" placeholder="15, 2&#10;12.5, 3&#10;17, 1"></textarea>
      ${Kit.num('egr-max', ar ? 'العلامة القصوى' : 'Max grade', '20', 'min="1"')}
      ${Kit.btn('egr-go', I18n.t('run'))}
      <div id="egr-res"></div>`;
    c.appendChild(ctl);
    ctl.querySelector('#egr-go').onclick = () => {
      const max = Kit.numVal('egr-max') || 20;
      const rows = ctl.querySelector('#egr-t').value.split('\n')
        .map(l => l.split(',').map(x => parseFloat(x.trim())))
        .filter(p => p.length >= 1 && !isNaN(p[0]));
      if (!rows.length) return Kit.err('egr-res', ar ? 'أدخل علامة واحدة على الأقل' : 'Enter at least one grade');
      let sw = 0, sg = 0;
      rows.forEach(([g, w]) => { const wt = w || 1; sw += wt; sg += g * wt; });
      const avg = sg / sw;
      const pct = avg / max * 100;
      const mention = ar
        ? (pct >= 90 ? 'ممتاز' : pct >= 75 ? 'جيد جداً' : pct >= 65 ? 'جيد' : pct >= 50 ? 'مقبول' : 'ضعيف')
        : (pct >= 90 ? 'Excellent' : pct >= 75 ? 'Very good' : pct >= 65 ? 'Good' : pct >= 50 ? 'Pass' : 'Fail');
      Kit.showOut('egr-res', `<div class="kout glass">
        <div class="kstat"><span>${ar ? 'المعدل' : 'Average'}</span><b dir="ltr">${avg.toFixed(2)} / ${max}</b></div>
        <div class="kstat"><span>${ar ? 'النسبة' : 'Percent'}</span><b>${pct.toFixed(1)}%</b></div>
        <div class="kstat"><span>${ar ? 'التقدير' : 'Mention'}</span><b>${mention}</b></div>
        <div class="kstat"><span>${ar ? 'المواد' : 'Subjects'}</span><b>${rows.length}</b></div></div>`);
    };
  }
});
