/* MINDOX - اختبار Ping لموقع (زمن الاستجابة — يتطلب إنترنت) */
ToolRegistry.register('net-ping', {
  render(c) {
    const ar = I18n.lang === 'ar';
    const ctl = document.createElement('div');
    ctl.className = 'tool-body';
    ctl.innerHTML = `
      <div class="kbadge">🌐 ${ar ? 'هذه الأداة تحتاج إنترنت' : 'This tool needs internet'}</div>
      ${Kit.txt('np-h', ar ? 'الموقع' : 'Host', 'cloudflare.com', 'dir="ltr"')}
      ${Kit.num('np-n', ar ? 'عدد المحاولات' : 'Attempts', '5', 'min="2" max="20"')}
      ${Kit.btn('np-go', I18n.t('run'))}
      <div id="np-res"></div>`;
    c.appendChild(ctl);
    ctl.querySelector('#np-go').onclick = async () => {
      let h = Kit.val('np-h').trim();
      if (!h) return Kit.err('np-res', ar ? 'أدخل موقعاً' : 'Enter a host');
      if (!/^https?:\/\//i.test(h)) h = 'https://' + h;
      const n = Math.max(2, Math.min(20, Kit.numVal('np-n') || 5));
      const gen = Kit.navGen;
      const times = [];
      let fails = 0;
      Kit.showOut('np-res', `<div class="kprog"><i style="width:20%"></i></div>`);
      for (let i = 0; i < n; i++) {
        if (gen !== Kit.navGen || !ctl.isConnected) return;
        const t0 = performance.now();
        try {
          const ctrl = new AbortController();
          setTimeout(() => ctrl.abort(), 8000);
          await fetch(h, { method: 'HEAD', mode: 'no-cors', cache: 'no-store', signal: ctrl.signal });
          times.push(Math.round(performance.now() - t0));
        } catch (e) { fails++; }
      }
      if (!times.length) return Kit.err('np-res', ar ? 'كل المحاولات فشلت — الموقع غير متاح أو لا يوجد إنترنت' : 'All attempts failed — host unreachable or no internet');
      const avg = times.reduce((a, b) => a + b, 0) / times.length;
      Kit.showOut('np-res', `<div class="kout glass">
        <div class="kstat"><span>${ar ? 'الأدنى' : 'Min'}</span><b dir="ltr">${Math.min(...times)} ms</b></div>
        <div class="kstat"><span>${ar ? 'المتوسط' : 'Avg'}</span><b dir="ltr">${avg.toFixed(1)} ms</b></div>
        <div class="kstat"><span>${ar ? 'الأقصى' : 'Max'}</span><b dir="ltr">${Math.max(...times)} ms</b></div>
        <div class="kstat"><span>${ar ? 'ناجحة/فاشلة' : 'OK/Failed'}</span><b dir="ltr">${times.length}/${fails}</b></div>
        <div class="kstat"><span>${ar ? 'القياسات' : 'Samples'}</span><b dir="ltr">${times.join(', ')}</b></div></div>`);
    };
  }
});
