/* MINDOX - فحص رابط: هل الموقع متاح وكم يستغرق (يتطلب إنترنت) */
ToolRegistry.register('sec-link-check', {
  render(c) {
    const ar = I18n.lang === 'ar';
    const ctl = document.createElement('div');
    ctl.className = 'tool-body';
    ctl.innerHTML = `
      <div class="kbadge">🌐 ${ar ? 'هذه الأداة تحتاج إنترنت' : 'This tool needs internet'}</div>
      ${Kit.field('URL', `<input class="input" id="slc-u" type="url" placeholder="https://example.com" dir="ltr">`)}
      ${Kit.btn('slc-go', I18n.t('run'))}
      <div id="slc-res"></div>`;
    c.appendChild(ctl);
    ctl.querySelector('#slc-go').onclick = async () => {
      let u = ctl.querySelector('#slc-u').value.trim();
      if (!u) return Kit.err('slc-res', ar ? 'أدخل رابطاً' : 'Enter a URL');
      if (!/^https?:\/\//i.test(u)) u = 'https://' + u;
      const t0 = performance.now();
      try {
        const ctrl = new AbortController();
        const to = setTimeout(() => ctrl.abort(), 12000);
        await fetch(u, { method: 'HEAD', mode: 'no-cors', signal: ctrl.signal });
        clearTimeout(to);
        const ms = Math.round(performance.now() - t0);
        Kit.showOut('slc-res', `<div class="kout glass">
          <div class="kstat"><span>${ar ? 'الحالة' : 'Status'}</span><b style="color:#4ade80">✓ ${ar ? 'متاح' : 'Reachable'}</b></div>
          <div class="kstat"><span>${ar ? 'زمن الاستجابة' : 'Response time'}</span><b>${ms} ms</b></div></div>`);
      } catch (e) {
        Kit.err('slc-res', (ar ? 'تعذّر الوصول — الموقع محجوب أو غير موجود أو يمنع الفحص' : 'Unreachable — site down, blocked, or refuses checks') + ` (${Math.round(performance.now() - t0)} ms)`);
      }
    };
  }
});
