/* MINDOX - محوّل المناطق الزمنية */
ToolRegistry.register('geo-timezone', {
  render(c) {
    const ar = I18n.lang === 'ar';
    const zones = ['Africa/Casablanca', 'Africa/Cairo', 'Asia/Riyadh', 'Asia/Dubai', 'Europe/Paris', 'Europe/London', 'America/New_York', 'America/Los_Angeles', 'Asia/Tokyo', 'Australia/Sydney', 'UTC'];
    const ctl = document.createElement('div');
    ctl.className = 'tool-body';
    ctl.innerHTML = `
      ${Kit.sel('gtz-from', ar ? 'من' : 'From', zones.concat([Intl.DateTimeFormat().resolvedOptions().timeZone]).filter((v, i, a2) => a2.indexOf(v) === i).map(z => [z, z]), Intl.DateTimeFormat().resolvedOptions().timeZone)}
      ${Kit.sel('gtz-to', ar ? 'إلى' : 'To', zones.map(z => [z, z]), 'UTC')}
      <input class="input" id="gtz-t" type="datetime-local">
      ${Kit.btn('gtz-go', I18n.t('run'))}
      <div id="gtz-res"></div>`;
    c.appendChild(ctl);
    const now = new Date();
    now.setMinutes(now.getMinutes() - now.getTimezoneOffset());
    ctl.querySelector('#gtz-t').value = now.toISOString().slice(0, 16);
    ctl.querySelector('#gtz-go').onclick = () => {
      const v = ctl.querySelector('#gtz-t').value;
      if (!v) return Kit.err('gtz-res', ar ? 'اختر وقتاً' : 'Pick a time');
      const from = Kit.val('gtz-from'), to = Kit.val('gtz-to');
      /* احسب فرق التوقيت بين المنطقتين عند ذلك التاريخ */
      const approx = new Date(v + ':00');
      const offsetAt = (tz, d) => {
        const utc = new Date(d.toLocaleString('en-US', { timeZone: 'UTC' }));
        const loc = new Date(d.toLocaleString('en-US', { timeZone: tz }));
        return (loc - utc) / 60000;
      };
      const guess = new Date(approx.getTime() - offsetAt(from, approx) * 60000);
      /* صحّح التقدير مرة ثانية */
      const utcMs = approx.getTime() - offsetAt(from, guess) * 60000;
      const d = new Date(utcMs);
      const fmt = (tz) => d.toLocaleString(ar ? 'ar-MA' : 'en-GB', { timeZone: tz, weekday: 'long', year: 'numeric', month: 'short', day: 'numeric', hour: '2-digit', minute: '2-digit' });
      Kit.showOut('gtz-res', `<div class="kout glass">
        <div class="kstat"><span>${from}</span><b>${fmt(from)}</b></div>
        <div class="kstat"><span>${to}</span><b>${fmt(to)}</b></div>
        <div class="kstat"><span>${ar ? 'الفرق' : 'Offset'}</span><b dir="ltr">${((offsetAt(to, d) - offsetAt(from, d)) / 60).toFixed(1)} h</b></div></div>`);
    };
  }
});
