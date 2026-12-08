/* MINDOX - بوصلة الجهاز (حساس الاتجاه) */
ToolRegistry.register('geo-compass', {
  render(c) {
    const ar = I18n.lang === 'ar';
    let handler = null;
    Kit.onTeardown(() => { if (handler) window.removeEventListener('deviceorientationabsolute', handler); if (handler) window.removeEventListener('deviceorientation', handler); });
    const ctl = document.createElement('div');
    ctl.className = 'tool-body';
    ctl.innerHTML = `
      <div style="text-align:center;padding:20px">
        <div id="gcp-arrow" style="font-size:64px;display:inline-block;transition:transform .2s">🧭</div>
        <div class="kstat"><span>${ar ? 'الاتجاه' : 'Heading'}</span><b id="gcp-deg">—</b></div>
        <div class="kstat"><span>${ar ? 'الجهة' : 'Cardinal'}</span><b id="gcp-card">—</b></div>
      </div>
      <div id="gcp-res"></div>`;
    c.appendChild(ctl);
    const cards = ar
      ? ['شمال', 'شمال شرق', 'شرق', 'جنوب شرق', 'جنوب', 'جنوب غرب', 'غرب', 'شمال غرب']
      : ['N', 'NE', 'E', 'SE', 'S', 'SW', 'W', 'NW'];
    handler = e => {
      let h = e.webkitCompassHeading != null ? e.webkitCompassHeading : (e.alpha != null ? 360 - e.alpha : null);
      if (h == null || !ctl.isConnected) return;
      h = (h + 360) % 360;
      ctl.querySelector('#gcp-deg').textContent = h.toFixed(0) + '°';
      ctl.querySelector('#gcp-card').textContent = cards[Math.round(h / 45) % 8];
      ctl.querySelector('#gcp-arrow').style.transform = `rotate(${-h}deg)`;
    };
    if ('ondeviceorientationabsolute' in window) window.addEventListener('deviceorientationabsolute', handler);
    else if ('ondeviceorientation' in window) window.addEventListener('deviceorientation', handler);
    else Kit.err('gcp-res', ar ? 'حساس الاتجاه غير متوفر' : 'Orientation sensor unavailable');
  }
});
