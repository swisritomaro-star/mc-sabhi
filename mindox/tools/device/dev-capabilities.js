/* MINDOX - قدرات الجهاز: بطارية، حساسات، عتاد */
ToolRegistry.register('dev-capabilities', {
  render(c) {
    const ar = I18n.lang === 'ar';
    let stop = false;
    Kit.onTeardown(() => { stop = true; });
    const ctl = document.createElement('div');
    ctl.className = 'tool-body';
    ctl.innerHTML = `<div id="dcp-res">${Kit.btn('dcp-go', I18n.t('run'))}</div>`;
    c.appendChild(ctl);
    ctl.querySelector('#dcp-go').onclick = async () => {
      const rows = [];
      const n = navigator;
      rows.push([ar ? 'الأنوية' : 'CPU cores', String(n.hardwareConcurrency || '?')]);
      rows.push([ar ? 'الذاكرة (GB)' : 'Memory (GB)', String(n.deviceMemory || '?')]);
      rows.push([ar ? 'اللمس الأقصى' : 'Max touch', String(n.maxTouchPoints || 0)]);
      if (n.getBattery) {
        try {
          const bt = await n.getBattery();
          rows.push([ar ? 'البطارية' : 'Battery', Math.round(bt.level * 100) + '%' + (bt.charging ? ' ⚡' : '')]);
        } catch (e) {}
      } else rows.push([ar ? 'البطارية' : 'Battery', ar ? 'غير مكشوفة' : 'hidden']);
      if (n.connection) rows.push([ar ? 'الشبكة' : 'Network', `${n.connection.effectiveType || '?'} · ↓${n.connection.downlink || '?'} Mb/s`]);
      let sensors = [];
      for (const [cls, label] of [['Accelerometer', ar ? 'تسارع' : 'Accel'], ['Gyroscope', ar ? 'جيروسكوب' : 'Gyro'], ['AmbientLightSensor', ar ? 'إضاءة' : 'Light'], ['Magnetometer', ar ? 'بوصلة مغناطيسية' : 'Magnet']]) {
        if (typeof window[cls] !== 'undefined') {
          try { const s = new window[cls](); s.start(); s.stop(); sensors.push(label + ' ✓'); }
          catch (e) { sensors.push(label + ' 🔒'); }
        } else sensors.push(label + ' ✗');
      }
      rows.push([ar ? 'الحساسات' : 'Sensors', sensors.join(' · ')]);
      Kit.showOut('dcp-res', `<div class="kout glass">` +
        rows.map(([k, v]) => `<div class="kstat"><span>${Kit.esc(k)}</span><b>${Kit.esc(String(v))}</b></div>`).join('') + `</div>`);
    };
  }
});
