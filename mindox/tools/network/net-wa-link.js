/* MINDOX - إنشاء رابط واتساب wa.me مع رسالة + QR (بدون إنترنت) */
ToolRegistry.register('net-wa-link', {
  render(c) {
    const ar = I18n.lang === 'ar';
    const ctl = document.createElement('div');
    ctl.className = 'tool-body';
    ctl.innerHTML = `
      ${Kit.txt('nwa-p', ar ? 'رقم الهاتف بالصيغة الدولية' : 'Phone in international format', '2126', 'dir="ltr" inputmode="tel"')}
      ${Kit.area('nwa-m', ar ? 'الرسالة (اختياري)' : 'Message (optional)', 3, '')}
      ${Kit.btn('nwa-go', I18n.t('run'))}
      <div id="nwa-res"></div>`;
    c.appendChild(ctl);
    ctl.querySelector('#nwa-go').onclick = () => {
      const phone = Kit.val('nwa-p').replace(/[^\d]/g, '');
      if (phone.length < 8) return Kit.err('nwa-res', ar ? 'أدخل رقماً دولياً صحيحاً' : 'Enter a valid international number');
      const msg = Kit.val('nwa-m').trim();
      const link = `https://wa.me/${phone}` + (msg ? `?text=${encodeURIComponent(msg)}` : '');
      const cv = QrKit.draw(link, { size: 320 });
      const dataUrl = cv.toDataURL('image/png');
      Kit.showOut('nwa-res', `<div class="kout glass">
        <div class="kstat"><span>${ar ? 'الرابط' : 'Link'}</span><b dir="ltr" style="word-break:break-all">${Kit.esc(link)}</b></div>
        <div style="text-align:center;margin:10px"><img class="kimg" src="${dataUrl}" style="max-width:220px;border-radius:12px"></div>
        <div class="krow">${Kit.btn('nwa-cp', '📋 ' + I18n.t('copy'))}${Kit.btn('nwa-op', '↗ ' + (ar ? 'فتح' : 'Open'), 'ghost')}</div></div>`);
      ctl.querySelector('#nwa-cp').onclick = e => Kit.copyText(link, e.target);
      ctl.querySelector('#nwa-op').onclick = () => window.open(link, '_blank');
    };
  }
});
