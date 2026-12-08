/* MINDOX - فحص حالة موقع: متاح أم لا مع التوقيت (يتطلب إنترنت) */
ToolRegistry.register('net-site-check', {
  render(c) {
    const ar = I18n.lang === 'ar';
    const ctl = document.createElement('div');
    ctl.className = 'tool-body';
    ctl.innerHTML = `
      <div class="kbadge">🌐 ${ar ? 'هذه الأداة تحتاج إنترنت' : 'This tool needs internet'}</div>
      ${Kit.txt('nsc-u', 'URL', 'https://example.com', 'dir="ltr"')}
      ${Kit.btn('nsc-go', I18n.t('run'))}
      <div id="nsc-res"></div>`;
    c.appendChild(ctl);
    ctl.querySelector('#nsc-go').onclick = async () => {
      let u = Kit.val('nsc-u').trim();
      if (!u) return Kit.err('nsc-res', ar ? 'أدخل رابطاً' : 'Enter a URL');
      if (!/^https?:\/\//i.test(u)) u = 'https://' + u;
      const gen = Kit.navGen;
      Kit.showOut('nsc-res', `<div class="kprog"><i style="width:50%"></i></div>`);
      const t0 = performance.now();
      try {
        const ctrl = new AbortController();
        setTimeout(() => ctrl.abort(), 12000);
        await fetch(u, { method: 'HEAD', mode: 'no-cors', cache: 'no-store', signal: ctrl.signal });
        if (gen !== Kit.navGen || !ctl.isConnected) return;
        const ms = Math.round(performance.now() - t0);
        Kit.showOut('nsc-res', `<div class="kout glass">
          <div class="kstat"><span>${ar ? 'الحالة' : 'Status'}</span><b style="color:#4ade80">✓ ${ar ? 'يعمل' : 'Up'}</b></div>
          <div class="kstat"><span>${ar ? 'زمن الاستجابة' : 'Response'}</span><b dir="ltr">${ms} ms</b></div></div>`);
      } catch (e) {
        if (!ctl.isConnected) return;
        Kit.showOut('nsc-res', `<div class="kout glass">
          <div class="kstat"><span>${ar ? 'الحالة' : 'Status'}</span><b style="color:#f87171">✗ ${ar ? 'لا يستجيب' : 'Down or blocked'}</b></div>
          <div class="kstat"><span>${ar ? 'بعد' : 'After'}</span><b dir="ltr">${Math.round(performance.now() - t0)} ms</b></div></div>`);
      }
    };
  }
});
