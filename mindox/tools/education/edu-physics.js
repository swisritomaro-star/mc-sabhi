/* MINDOX - حاسبة فيزياء: قانون أوم والحركة والطاقة */
ToolRegistry.register('edu-physics', {
  render(c) {
    const ar = I18n.lang === 'ar';
    const ctl = document.createElement('div');
    ctl.className = 'tool-body';
    ctl.innerHTML = `
      ${Kit.sel('eph-f', ar ? 'القانون' : 'Formula', [
        ['ohm', ar ? 'أوم: V = I × R' : 'Ohm: V = I × R'],
        ['speed', ar ? 'السرعة: v = d / t' : 'Speed: v = d / t'],
        ['ke', ar ? 'الحركية: E = ½mv²' : 'Kinetic: E = ½mv²'],
        ['power', ar ? 'القدرة: P = V × I' : 'Power: P = V × I']], 'ohm')}
      <div class="kgrid2" id="eph-in"></div>
      ${Kit.btn('eph-go', I18n.t('run'))}
      <div id="eph-res"></div>`;
    c.appendChild(ctl);
    const FORMS = {
      ohm: { ins: [['I', ar ? 'التيار (A)' : 'Current (A)'], ['R', ar ? 'المقاومة (Ω)' : 'Resistance (Ω)']], f: (I, R) => [['V', 'V', I * R]] },
      speed: { ins: [['d', ar ? 'المسافة (m)' : 'Distance (m)'], ['t', ar ? 'الزمن (s)' : 'Time (s)']], f: (d, t) => [['v', 'm/s', d / t], ['v', 'km/h', d / t * 3.6]] },
      ke: { ins: [['m', ar ? 'الكتلة (kg)' : 'Mass (kg)'], ['v', ar ? 'السرعة (m/s)' : 'Speed (m/s)']], f: (m, v) => [['E', 'J', 0.5 * m * v * v]] },
      power: { ins: [['V', ar ? 'الجهد (V)' : 'Voltage (V)'], ['I', ar ? 'التيار (A)' : 'Current (A)']], f: (V, I) => [['P', 'W', V * I]] }
    };
    const renderIns = () => {
      const f = FORMS[Kit.val('eph-f')];
      ctl.querySelector('#eph-in').innerHTML = f.ins.map(([id, l]) => Kit.num('eph-' + id, l, '', 'step="any"')).join('');
    };
    ctl.querySelector('#eph-f').addEventListener('change', renderIns);
    renderIns();
    ctl.querySelector('#eph-go').onclick = () => {
      const f = FORMS[Kit.val('eph-f')];
      const vals = f.ins.map(([id]) => Kit.numVal('eph-' + id));
      if (vals.some(v => v == null)) return Kit.err('eph-res', ar ? 'أدخل كل القيم' : 'Enter all values');
      const outs = f.f(...vals);
      Kit.showOut('eph-res', `<div class="kout glass">` +
        outs.map(([s, u, v]) => `<div class="kstat"><span>${s}</span><b dir="ltr">${parseFloat(v.toPrecision(6))} ${u}</b></div>`).join('') + `</div>`);
    };
  }
});
