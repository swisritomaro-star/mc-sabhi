/* MINDOX - البادئات العلمية SI: تحويل بين نانو وجيجا */
ToolRegistry.register('edu-sci-units', {
  render(c) {
    const ar = I18n.lang === 'ar';
    const P = [['p', 'pico ×10⁻¹²', 1e-12], ['n', 'nano ×10⁻⁹', 1e-9], ['µ', 'micro ×10⁻⁶', 1e-6], ['m', 'milli ×10⁻³', 1e-3], ['', ar ? 'الأساس ×1' : 'base ×1', 1], ['k', 'kilo ×10³', 1e3], ['M', 'mega ×10⁶', 1e6], ['G', 'giga ×10⁹', 1e9]];
    const ctl = document.createElement('div');
    ctl.className = 'tool-body';
    ctl.innerHTML = `
      ${Kit.num('esu-v', ar ? 'القيمة' : 'Value', '1', 'step="any"')}
      ${Kit.sel('esu-from', ar ? 'من' : 'From', P.map(x => [x[0], x[1]]), '')}
      ${Kit.sel('esu-to', ar ? 'إلى' : 'To', P.map(x => [x[0], x[1]]), 'k')}
      ${Kit.btn('esu-go', I18n.t('run'))}
      <div id="esu-res"></div>`;
    c.appendChild(ctl);
    ctl.querySelector('#esu-go').onclick = () => {
      const v = Kit.numVal('esu-v');
      if (v == null) return Kit.err('esu-res', ar ? 'أدخل قيمة' : 'Enter a value');
      const f = P.find(x => x[0] === Kit.val('esu-from'))[2];
      const t = P.find(x => x[0] === Kit.val('esu-to'))[2];
      const r = v * f / t;
      Kit.showOut('esu-res', `<div class="kout glass"><div class="kstat"><span dir="ltr">${v} ${Kit.val('esu-from') || '×1'}</span><b dir="ltr">${parseFloat(r.toPrecision(6))} ${Kit.val('esu-to') || '×1'}</b></div></div>`);
    };
  }
});
