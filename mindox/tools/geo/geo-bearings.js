/* MINDOX - الاتجاه (الزاوية) بين نقطتين */
ToolRegistry.register('geo-bearings', {
  render(c) {
    const ar = I18n.lang === 'ar';
    const ctl = document.createElement('div');
    ctl.className = 'tool-body';
    ctl.innerHTML = `
      <div class="klabel">${ar ? 'من' : 'From'}</div>
      ${GeoKit.latlon('gbr1', 'P1')}
      <div class="klabel">${ar ? 'إلى' : 'To'}</div>
      ${GeoKit.latlon('gbr2', 'P2')}
      ${Kit.btn('gbr-go', I18n.t('run'))}
      <div id="gbr-res"></div>`;
    c.appendChild(ctl);
    const cards = ar
      ? ['شمال', 'شمال شرق', 'شرق', 'جنوب شرق', 'جنوب', 'جنوب غرب', 'غرب', 'شمال غرب']
      : ['N', 'NE', 'E', 'SE', 'S', 'SW', 'W', 'NW'];
    ctl.querySelector('#gbr-go').onclick = () => {
      const a = GeoKit.getLL('gbr1'), b = GeoKit.getLL('gbr2');
      if (!a || !b) return Kit.err('gbr-res', ar ? 'أدخل إحداثيات صحيحة' : 'Enter valid coordinates');
      const h = GeoKit.bearing(a[0], a[1], b[0], b[1]);
      const back = (h + 180) % 360;
      Kit.showOut('gbr-res', `<div class="kout glass">
        <div class="kstat"><span>${ar ? 'الاتجاه' : 'Bearing'}</span><b>${h.toFixed(1)}° ${cards[Math.round(h / 45) % 8]}</b></div>
        <div class="kstat"><span>${ar ? 'الاتجاه العكسي' : 'Back bearing'}</span><b>${back.toFixed(1)}° ${cards[Math.round(back / 45) % 8]}</b></div>
        <div class="kstat"><span>${ar ? 'المسافة' : 'Distance'}</span><b>${GeoKit.fmtKm(GeoKit.haversine(a[0], a[1], b[0], b[1]), ar)}</b></div></div>`);
    };
  }
});
