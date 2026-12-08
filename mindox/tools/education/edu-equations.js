/* MINDOX - حلّال المعادلات التربيعية مع الخطوات */
ToolRegistry.register('edu-equations', {
  render(c) {
    const ar = I18n.lang === 'ar';
    const ctl = document.createElement('div');
    ctl.className = 'tool-body';
    ctl.innerHTML = `
      <div class="klabel" dir="ltr">ax² + bx + c = 0</div>
      <div class="kgrid3">
        ${Kit.num('eeq-a', 'a', '1', 'step="any"')}
        ${Kit.num('eeq-b', 'b', '-3', 'step="any"')}
        ${Kit.num('eeq-c', 'c', '2', 'step="any"')}
      </div>
      ${Kit.btn('eeq-go', I18n.t('run'))}
      <div id="eeq-res"></div>`;
    c.appendChild(ctl);
    ctl.querySelector('#eeq-go').onclick = () => {
      const a = Kit.numVal('eeq-a'), b = Kit.numVal('eeq-b'), cc = Kit.numVal('eeq-c');
      if (a == null || b == null || cc == null) return Kit.err('eeq-res', ar ? 'أدخل a و b و c' : 'Enter a, b and c');
      if (a === 0) {
        if (b === 0) return Kit.err('eeq-res', ar ? 'ليست معادلة' : 'Not an equation');
        return Kit.showOut('eeq-res', `<div class="kout glass"><div class="kstat"><span>x</span><b dir="ltr">${(-cc / b).toFixed(4)}</b></div>
          <div class="klabel" dir="ltr">bx + c = 0 → x = -c/b</div></div>`);
      }
      const d = b * b - 4 * a * cc;
      const fmt = x => parseFloat(x.toFixed(6));
      let html = `<div class="kout glass"><div class="kstat"><span>Δ = b²−4ac</span><b dir="ltr">${fmt(d)}</b></div>`;
      if (d > 0) {
        const r = Math.sqrt(d);
        html += `<div class="kstat"><span>x₁</span><b dir="ltr">${fmt((-b + r) / 2 / a)}</b></div>
          <div class="kstat"><span>x₂</span><b dir="ltr">${fmt((-b - r) / 2 / a)}</b></div>
          <div class="klabel" dir="ltr">x = (−b ± √Δ) / 2a</div>`;
      } else if (d === 0) {
        html += `<div class="kstat"><span>x</span><b dir="ltr">${fmt(-b / 2 / a)}</b></div>
          <div class="klabel" dir="ltr">x = −b / 2a</div>`;
      } else {
        const re = fmt(-b / 2 / a), im = fmt(Math.sqrt(-d) / 2 / a);
        html += `<div class="kstat"><span>x₁</span><b dir="ltr">${re} + ${Math.abs(im)}i</b></div>
          <div class="kstat"><span>x₂</span><b dir="ltr">${re} − ${Math.abs(im)}i</b></div>
          <div class="klabel">${ar ? 'حلان عقديان' : 'Two complex roots'}</div>`;
      }
      Kit.showOut('eeq-res', html + `</div>`);
    };
  }
});
