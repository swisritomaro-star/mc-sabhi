/* MINDOX - قياس مسار: مسافات تراكمية عبر نقاط متعددة */
ToolRegistry.register('geo-measure', {
  render(c) {
    const ar = I18n.lang === 'ar';
    const ctl = document.createElement('div');
    ctl.className = 'tool-body';
    ctl.innerHTML = `
      <div class="klabel">${ar ? 'نقاط المسار، نقطة في كل سطر: lat, lon' : 'Path points, one per line: lat, lon'}</div>
      <textarea class="input" id="gms-t" rows="6" dir="ltr" placeholder="34.02, -6.83&#10;34.03, -6.84&#10;34.04, -6.82"></textarea>
      ${Kit.btn('gms-go', I18n.t('run'))}
      <div id="gms-res"></div>`;
    c.appendChild(ctl);
    ctl.querySelector('#gms-go').onclick = () => {
      const pts = ctl.querySelector('#gms-t').value.split('\n')
        .map(l => l.split(',').map(x => parseFloat(x.trim())))
        .filter(p => p.length === 2 && p.every(x => !isNaN(x)));
      if (pts.length < 2) return Kit.err('gms-res', ar ? 'أدخل نقطتين على الأقل' : 'Enter at least 2 points');
      let total = 0;
      const legs = [];
      for (let i = 1; i < pts.length; i++) {
        const d = GeoKit.haversine(pts[i - 1][0], pts[i - 1][1], pts[i][0], pts[i][1]);
        total += d;
        legs.push(d);
      }
      Kit.showOut('gms-res', `<div class="kout glass">
        <div class="kstat"><span>${ar ? 'المسار الكامل' : 'Total path'}</span><b>${GeoKit.fmtKm(total, ar)}</b></div>
        <div class="kstat"><span>${ar ? 'خط مستقيم (أول-آخر)' : 'Straight (first-last)'}</span><b>${GeoKit.fmtKm(GeoKit.haversine(pts[0][0], pts[0][1], pts[pts.length - 1][0], pts[pts.length - 1][1]), ar)}</b></div>
        <div class="kstat"><span>${ar ? 'الأرجل' : 'Legs'}</span><b>${legs.length}</b></div>` +
        legs.map((d, i) => `<div class="kstat"><span>${i + 1}→${i + 2}</span><b>${GeoKit.fmtKm(d, ar)}</b></div>`).join('') + `</div>`);
    };
  }
});
