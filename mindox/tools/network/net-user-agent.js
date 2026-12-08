/* MINDOX - معلومات المتصفح وتحليل User-Agent (بدون إنترنت) */
ToolRegistry.register('net-user-agent', {
  render(c) {
    const ar = I18n.lang === 'ar';
    const ctl = document.createElement('div');
    ctl.className = 'tool-body';
    ctl.innerHTML = `<div id="nua-res"></div>`;
    c.appendChild(ctl);
    const ua = navigator.userAgent;
    const guess = (re, name) => { const m = ua.match(re); return m ? name + ' ' + (m[1] || '') : null; };
    const browser = guess(/Edg\/([\d.]+)/, 'Edge') || guess(/Chrome\/([\d.]+)/, 'Chrome') ||
      guess(/Firefox\/([\d.]+)/, 'Firefox') || guess(/Version\/([\d.]+).*Safari/, 'Safari') || guess(/SamsungBrowser\/([\d.]+)/, 'Samsung Internet') || (ar ? 'غير معروف' : 'Unknown');
    const os = guess(/Android ([\d.]+)/, 'Android') || guess(/Windows NT ([\d.]+)/, 'Windows') ||
      guess(/CPU OS ([\d_]+)/, 'iOS') || guess(/Mac OS X ([\d_]+)/, 'macOS') || (/Linux/.test(ua) ? 'Linux' : (ar ? 'غير معروف' : 'Unknown'));
    ctl.querySelector('#nua-res').innerHTML = `<div class="kout glass">
      <div class="kstat"><span>${ar ? 'المتصفح' : 'Browser'}</span><b dir="ltr">${browser}</b></div>
      <div class="kstat"><span>${ar ? 'النظام' : 'OS'}</span><b dir="ltr">${os}</b></div>
      <div class="kstat"><span>${ar ? 'اللغة' : 'Language'}</span><b dir="ltr">${navigator.language}</b></div>
      <div class="kstat"><span>${ar ? 'الأنوية' : 'CPU cores'}</span><b dir="ltr">${navigator.hardwareConcurrency || 'n/a'}</b></div>
      <div class="kstat"><span>${ar ? 'الذاكرة' : 'Memory'}</span><b dir="ltr">${navigator.deviceMemory ? '~' + navigator.deviceMemory + ' GB' : 'n/a'}</b></div>
      <div class="kstat"><span>${ar ? 'نقطة الاتصال' : 'Touch points'}</span><b dir="ltr">${navigator.maxTouchPoints}</b></div>
      <div class="kstat"><span>Cookies</span><b>${navigator.cookieEnabled ? '✓' : '✗'}</b></div>
      <div class="kstat"><span>User-Agent</span><b dir="ltr" style="word-break:break-all;font-weight:400;font-size:.85em">${Kit.esc(ua)}</b></div>
      <div class="krow">${Kit.btn('nua-cp', '📋 ' + I18n.t('copy'))}</div></div>`;
    ctl.querySelector('#nua-cp').onclick = e => Kit.copyText(ua, e.target);
  }
});
