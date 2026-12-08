/* MINDOX - عرض ترويسات استجابة HTTP لرابط (يتطلب إنترنت؛ بعض المواقع تمنع القراءة) */
ToolRegistry.register('net-http-headers', {
  render(c) {
    const ar = I18n.lang === 'ar';
    const ctl = document.createElement('div');
    ctl.className = 'tool-body';
    ctl.innerHTML = `
      <div class="kbadge">🌐 ${ar ? 'هذه الأداة تحتاج إنترنت' : 'This tool needs internet'}</div>
      ${Kit.txt('nhh-u', 'URL', 'https://example.com', 'dir="ltr"')}
      ${Kit.btn('nhh-go', I18n.t('run'))}
      <div id="nhh-res"></div>`;
    c.appendChild(ctl);
    ctl.querySelector('#nhh-go').onclick = async () => {
      let u = Kit.val('nhh-u').trim();
      if (!u) return Kit.err('nhh-res', ar ? 'أدخل رابطاً' : 'Enter a URL');
      if (!/^https?:\/\//i.test(u)) u = 'https://' + u;
      const gen = Kit.navGen;
      Kit.showOut('nhh-res', `<div class="kprog"><i style="width:50%"></i></div>`);
      try {
        const r = await fetch(u, { cache: 'no-store', redirect: 'follow' });
        if (gen !== Kit.navGen || !ctl.isConnected) return;
        const rows = [];
        r.headers.forEach((v, k) => rows.push([k, v]));
        Kit.showOut('nhh-res', `<div class="kout glass" dir="ltr">
          <div class="kstat"><span>Status</span><b>${r.status} ${r.statusText}</b></div>
          ${rows.map(([k, v]) => `<div class="kstat"><span>${Kit.esc(k)}</span><b style="font-weight:400;word-break:break-all">${Kit.esc(v)}</b></div>`).join('')}</div>`);
      } catch (e) {
        if (ctl.isConnected) Kit.err('nhh-res', ar ? 'تعذّرت القراءة — الموقع يمنع الوصول (CORS) أو لا يوجد اتصال. جرّب موقعاً يسمح بالوصول.' : 'Could not read — the site blocks cross-origin access (CORS) or no connection. Try a site that allows it.');
      }
    };
  }
});
