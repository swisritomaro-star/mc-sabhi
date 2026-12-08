/* MINDOX - حاسبة النسب المئوية (3 أوضاع) */
ToolRegistry.register('calc-percentage', {
  render(c) {
    const L = I18n.lang === 'ar' ? ['ما هي X% من Y؟', 'X كم % من Y؟', 'التغيّر من X إلى Y'] :
      I18n.lang === 'fr' ? ['Combien font X% de Y ?', 'X est quel % de Y ?', 'Variation de X à Y'] :
      ['What is X% of Y?', 'X is what % of Y?', 'Change from X to Y'];
    c.innerHTML = `
      ${Kit.sel('pc-mode', '', L.map((l, i) => [i, l]))}
      <div class="kgrid2">${Kit.num('pc-x', 'X', '')}${Kit.num('pc-y', 'Y', '')}</div>
      ${Kit.out('pc-out')}`;
    const calc = () => {
      const x = Kit.numVal('pc-x'), y = Kit.numVal('pc-y'), m = +Kit.val('pc-mode');
      if (x === null || y === null) return Kit.err('pc-out', I18n.lang === 'ar' ? 'أدخل الرقمين' : 'Enter both numbers');
      let r, txt;
      if (m === 0) { r = x * y / 100; txt = `${x}% × ${y} = <b>${+r.toFixed(4)}</b>`; }
      else if (m === 1) { if (y === 0) return Kit.err('pc-out', 'Y ≠ 0'); r = x / y * 100; txt = `${x} = <b>${+r.toFixed(4)}%</b> ${I18n.lang === 'ar' ? 'من' : 'of'} ${y}`; }
      else { if (x === 0) return Kit.err('pc-out', 'X ≠ 0'); r = (y - x) / x * 100; txt = `${x} → ${y} : <b>${r >= 0 ? '+' : ''}${+r.toFixed(4)}%</b>`; }
      Kit.showOut('pc-out', `<div class="kstat"><span dir="ltr">${txt}</span></div>`);
    };
    ['pc-x', 'pc-y', 'pc-mode'].forEach(i => document.getElementById(i).addEventListener('input', calc));
  }
});
