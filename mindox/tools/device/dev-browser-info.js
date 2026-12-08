/* MINDOX - معلومات المتصفح */
ToolRegistry.register('dev-browser-info', {
  render(c) {
    const ar = I18n.lang === 'ar';
    const ctl = document.createElement('div');
    ctl.className = 'tool-body';
    const n = navigator;
    const rows = [
      ['User-Agent', n.userAgent],
      [ar ? 'اللغة' : 'Language', n.language],
      [ar ? 'المنصة' : 'Platform', n.platform || '?'],
      [ar ? 'الأنوية' : 'CPU cores', String(n.hardwareConcurrency || '?')],
      [ar ? 'الذاكرة (GB)' : 'Memory (GB)', String(n.deviceMemory || '?')],
      [ar ? 'متصل' : 'Online', n.onLine ? '✓' : '✗'],
      [ar ? 'الشاشة' : 'Screen', `${screen.width}×${screen.height} @${screen.colorDepth}bit ×${devicePixelRatio}`],
      [ar ? 'نافذة العرض' : 'Viewport', `${innerWidth}×${innerHeight}`],
      [ar ? 'المنطقة الزمنية' : 'Timezone', Intl.DateTimeFormat().resolvedOptions().timeZone]
    ];
    ctl.innerHTML = `<div class="kout glass">` +
      rows.map(([k, v]) => `<div class="kstat"><span>${Kit.esc(k)}</span><b style="word-break:break-all;font-size:.85em">${Kit.esc(String(v))}</b></div>`).join('') +
      `<div class="krow">${Kit.btn('dbi-cp', '📋 ' + I18n.t('copy'))}</div></div>`;
    ctl.querySelector('#dbi-cp').onclick = e => Kit.copyText(rows.map(r => r.join(': ')).join('\n'), e.target);
    c.appendChild(ctl);
  }
});
