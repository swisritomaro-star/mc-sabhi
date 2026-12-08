/* MINDOX - المسافة بين نقطتين (هافرساين) */
ToolRegistry.register('geo-distance', {
  render(c) {
    const ar = I18n.lang === 'ar';
    const ctl = document.createElement('div');
    ctl.className = 'tool-body';
    ctl.innerHTML = `
      <div class="klabel">${ar ? 'النقطة 1' : 'Point 1'}</div>
      ${GeoKit.latlon('gds1', 'P1')}
      <div class="klabel">${ar ? 'النقطة 2' : 'Point 2'}</div>
      ${GeoKit.latlon('gds2', 'P2')}
      ${Kit.btn('gds-go', I18n.t('run'))}
      <div id="gds-res"></div>`;
    c.appendChild(ctl);
    ctl.querySelector('#gds-go').onclick = () => {
      const a = GeoKit.getLL('gds1'), b = GeoKit.getLL('gds2');
      if (!a || !b) return Kit.err('gds-res', ar ? 'أدخل إحداثيات صحيحة للنقطتين' : 'Enter valid coordinates for both points');
      const d = GeoKit.haversine(a[0], a[1], b[0], b[1]);
      Kit.showOut('gds-res', `<div class="kout glass">
        <div class="kstat"><span>${ar ? 'المسافة' : 'Distance'}</span><b>${GeoKit.fmtKm(d, ar)}</b></div>
        <div class="kstat"><span>${ar ? 'بالميل' : 'In miles'}</span><b>${(d * 0.621371).toFixed(2)} mi</b></div></div>`);
    };
  }
});
