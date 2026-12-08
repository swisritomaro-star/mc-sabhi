/* MINDOX - قياس سرعة الإنترنت (تنزيل/رفع حقيقي عبر نقطة Cloudflare المجانية — يتطلب إنترنت) */
ToolRegistry.register('net-speed', {
  render(c) {
    const ar = I18n.lang === 'ar';
    const ctl = document.createElement('div');
    ctl.className = 'tool-body';
    ctl.innerHTML = `
      <div class="kbadge">🌐 ${ar ? 'هذه الأداة تحتاج إنترنت' : 'This tool needs internet'}</div>
      ${Kit.btn('nsp-go', '▶ ' + (ar ? 'ابدأ القياس' : 'Start test'))}
      <div id="nsp-prog"></div>
      <div id="nsp-res"></div>`;
    c.appendChild(ctl);
    let running = false;
    ctl.querySelector('#nsp-go').onclick = async () => {
      if (running) return;
      running = true;
      const gen = Kit.navGen;
      const prog = ctl.querySelector('#nsp-prog');
      const res = ctl.querySelector('#nsp-res');
      res.innerHTML = '';
      try {
        /* تنزيل: 3 دفعات متزايدة مع قراءة التدفق */
        let downBytes = 0, downMs = 0;
        for (const size of [1e6, 3e6, 6e6]) {
          if (gen !== Kit.navGen || !ctl.isConnected) { running = false; return; }
          prog.innerHTML = `<div class="klabel">⬇ ${Math.round(size / 1e6)} MB…</div><div class="kprog"><i style="width:33%"></i></div>`;
          const t0 = performance.now();
          const r = await fetch(`https://speed.cloudflare.com/__down?bytes=${size}&_=${Date.now()}`, { cache: 'no-store' });
          const reader = r.body.getReader();
          for (;;) { const { done, value } = await reader.read(); if (done) break; downBytes += value.length; }
          downMs += performance.now() - t0;
        }
        /* رفع: 2 ميغابايت */
        if (gen !== Kit.navGen || !ctl.isConnected) { running = false; return; }
        prog.innerHTML = `<div class="klabel">⬆ 2 MB…</div><div class="kprog"><i style="width:66%"></i></div>`;
        const upData = new Uint8Array(2 * 1024 * 1024);
        const t1 = performance.now();
        await fetch('https://speed.cloudflare.com/__up', { method: 'POST', body: upData, cache: 'no-store' });
        const upMs = performance.now() - t1;
        prog.innerHTML = '';
        const down = downBytes * 8 / (downMs / 1000) / 1e6;
        const up = upData.length * 8 / (upMs / 1000) / 1e6;
        Kit.showOut('nsp-res', `<div class="kout glass">
          <div class="kstat"><span>⬇ ${ar ? 'التنزيل' : 'Download'}</span><b dir="ltr">${down.toFixed(2)} Mbps</b></div>
          <div class="kstat"><span>⬆ ${ar ? 'الرفع' : 'Upload'}</span><b dir="ltr">${up.toFixed(2)} Mbps</b></div>
          <div class="kstat"><span>${ar ? 'البيانات المقاسة' : 'Measured data'}</span><b dir="ltr">${(downBytes / 1e6).toFixed(1)} MB ↓ · 2 MB ↑</b></div></div>`);
      } catch (e) {
        if (ctl.isConnected) { prog.innerHTML = ''; Kit.err('nsp-res', ar ? 'فشل القياس — تحقق من الاتصال بالإنترنت' : 'Test failed — check your internet connection'); }
      }
      running = false;
    };
  }
});
