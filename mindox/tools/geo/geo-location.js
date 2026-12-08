/* MINDOX - موقعي الحالي (GPS) */
ToolRegistry.register('geo-location', {
  render(c) {
    const ar = I18n.lang === 'ar';
    let watch = null;
    Kit.onTeardown(() => { if (watch != null) navigator.geolocation.clearWatch(watch); });
    const ctl = document.createElement('div');
    ctl.className = 'tool-body';
    ctl.innerHTML = `
      ${Kit.btn('glc-go', '📍 ' + (ar ? 'حدّد موقعي' : 'Locate me'))}
      <div id="glc-res"></div>`;
    c.appendChild(ctl);
    ctl.querySelector('#glc-go').onclick = () => {
      if (!navigator.geolocation) return Kit.err('glc-res', ar ? 'GPS غير مدعوم' : 'Geolocation unsupported');
      Kit.showOut('glc-res', `<div class="kprog"><i style="width:50%"></i></div>`);
      navigator.geolocation.getCurrentPosition(pos => {
        if (!ctl.isConnected) return;
        const { latitude: la, longitude: lo, accuracy, altitude, speed } = pos.coords;
        const ll = `${la.toFixed(6)}, ${lo.toFixed(6)}`;
        Kit.showOut('glc-res', `<div class="kout glass">
          <div class="kstat"><span>${ar ? 'الإحداثيات' : 'Coordinates'}</span><b dir="ltr">${ll}</b></div>
          <div class="kstat"><span>${ar ? 'الدقة' : 'Accuracy'}</span><b>±${Math.round(accuracy)} m</b></div>
          ${altitude != null ? `<div class="kstat"><span>${ar ? 'الارتفاع' : 'Altitude'}</span><b>${Math.round(altitude)} m</b></div>` : ''}
          ${speed != null ? `<div class="kstat"><span>${ar ? 'السرعة' : 'Speed'}</span><b>${(speed * 3.6).toFixed(1)} km/h</b></div>` : ''}
          <div class="krow">${Kit.btn('glc-cp', '📋 ' + I18n.t('copy'))}</div></div>`);
        ctl.querySelector('#glc-cp').onclick = e => Kit.copyText(ll, e.target);
      }, err => {
        if (ctl.isConnected) Kit.err('glc-res', ar ? 'تعذّر تحديد الموقع — تحقق من الإذن' : 'Could not locate — check permission');
      }, { enableHighAccuracy: true, timeout: 15000 });
    };
  }
});
