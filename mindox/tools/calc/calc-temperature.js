/* MINDOX - محوّل درجات الحرارة */
ToolRegistry.register('calc-temperature', {
  render(c) {
    const conv = (from, to, v) => {
      let cel = from === 'C' ? v : from === 'F' ? (v - 32) * 5 / 9 : v - 273.15;
      return to === 'C' ? cel : to === 'F' ? cel * 9 / 5 + 32 : cel + 273.15;
    };
    const names = { ar: { C: 'مئوية °C', F: 'فهرنهايت °F', K: 'كلفن K' }, fr: { C: 'Celsius °C', F: 'Fahrenheit °F', K: 'Kelvin K' }, en: { C: 'Celsius °C', F: 'Fahrenheit °F', K: 'Kelvin K' } };
    const n = names[I18n.lang] || names.en;
    const opts = [['C', n.C], ['F', n.F], ['K', n.K]];
    c.innerHTML = `
      ${Kit.num('tc-v', I18n.t('value'), '0')}
      <div class="kgrid2">${Kit.sel('tc-f', I18n.t('from'), opts)}${Kit.sel('tc-t', I18n.t('to'), opts, 'F')}</div>
      ${Kit.out('tc-out')}`;
    const calc = () => {
      const v = Kit.numVal('tc-v');
      if (v === null) return Kit.err('tc-out', I18n.lang === 'ar' ? 'أدخل رقماً' : 'Enter a number');
      const r = conv(Kit.val('tc-f'), Kit.val('tc-t'), v);
      Kit.showOut('tc-out', `<div class="kstat"><span>${v} ${n[Kit.val('tc-f')]}</span><b>= ${+r.toFixed(4)} ${n[Kit.val('tc-t')]}</b></div>`);
    };
    ['tc-v', 'tc-f', 'tc-t'].forEach(i => document.getElementById(i).addEventListener('input', calc));
    calc();
  }
});
