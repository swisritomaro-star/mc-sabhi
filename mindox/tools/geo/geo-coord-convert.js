/* MINDOX - تحويل الإحداثيات: عشري ↔ درجات/دقائق/ثوانٍ */
ToolRegistry.register('geo-coord-convert', {
  render(c) {
    const ar = I18n.lang === 'ar';
    const ctl = document.createElement('div');
    ctl.className = 'tool-body';
    ctl.innerHTML = `
      <div class="klabel">${ar ? 'أدخل بالصيغة العشرية' : 'Enter decimal degrees'}</div>
      ${GeoKit.latlon('gcc', 'DD')}
      ${Kit.btn('gcc-go', I18n.t('run'))}
      <div id="gcc-res"></div>`;
    c.appendChild(ctl);
    const toDMS = dd => {
      const sign = dd < 0 ? -1 : 1;
      let a = Math.abs(dd);
      const d = Math.floor(a);
      const m = Math.floor((a - d) * 60);
      const s = ((a - d - m / 60) * 3600).toFixed(2);
      return `${sign * d}° ${m}' ${s}"`;
    };
    ctl.querySelector('#gcc-go').onclick = () => {
      const ll = GeoKit.getLL('gcc');
      if (!ll) return Kit.err('gcc-res', ar ? 'أدخل إحداثيات صحيحة' : 'Enter valid coordinates');
      const [la, lo] = ll;
      Kit.showOut('gcc-res', `<div class="kout glass">
        <div class="kstat"><span>DD</span><b dir="ltr">${la.toFixed(6)}, ${lo.toFixed(6)}</b></div>
        <div class="kstat"><span>DMS</span><b dir="ltr">${toDMS(la)} ${la >= 0 ? 'N' : 'S'} · ${toDMS(lo)} ${lo >= 0 ? 'E' : 'W'}</b></div>
        <div class="kstat"><span>${ar ? 'درجات+دقائق' : 'DDM'}</span><b dir="ltr">${Math.floor(Math.abs(la))}° ${(Math.abs(la) % 1 * 60).toFixed(4)}' ${la >= 0 ? 'N' : 'S'} · ${Math.floor(Math.abs(lo))}° ${(Math.abs(lo) % 1 * 60).toFixed(4)}' ${lo >= 0 ? 'E' : 'W'}</b></div>
        <div class="krow">${Kit.btn('gcc-cp', '📋 ' + I18n.t('copy'))}</div></div>`);
      ctl.querySelector('#gcc-cp').onclick = e => Kit.copyText(`${la.toFixed(6)}, ${lo.toFixed(6)}`, e.target);
    };
  }
});
