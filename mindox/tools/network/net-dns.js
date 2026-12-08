/* MINDOX - استعلام DNS عبر HTTPS (Cloudflare DoH المجاني — يتطلب إنترنت) */
ToolRegistry.register('net-dns', {
  render(c) {
    const ar = I18n.lang === 'ar';
    const ctl = document.createElement('div');
    ctl.className = 'tool-body';
    ctl.innerHTML = `
      <div class="kbadge">🌐 ${ar ? 'هذه الأداة تحتاج إنترنت' : 'This tool needs internet'}</div>
      ${Kit.txt('nd-d', ar ? 'النطاق' : 'Domain', 'example.com', 'dir="ltr"')}
      ${Kit.sel('nd-t', ar ? 'نوع السجل' : 'Record type', [['A', 'A'], ['AAAA', 'AAAA'], ['CNAME', 'CNAME'], ['MX', 'MX'], ['TXT', 'TXT'], ['NS', 'NS']], 'A')}
      ${Kit.btn('nd-go', I18n.t('run'))}
      <div id="nd-res"></div>`;
    c.appendChild(ctl);
    ctl.querySelector('#nd-go').onclick = async () => {
      const d = Kit.val('nd-d').trim().replace(/^https?:\/\//, '').split('/')[0];
      if (!d || !/^[a-z0-9.-]+\.[a-z]{2,}$/i.test(d)) return Kit.err('nd-res', ar ? 'أدخل نطاقاً صحيحاً' : 'Enter a valid domain');
      const gen = Kit.navGen;
      Kit.showOut('nd-res', `<div class="kprog"><i style="width:50%"></i></div>`);
      try {
        const r = await fetch(`https://cloudflare-dns.com/dns-query?name=${encodeURIComponent(d)}&type=${Kit.val('nd-t')}`, { headers: { accept: 'application/dns-json' } });
        const j = await r.json();
        if (gen !== Kit.navGen || !ctl.isConnected) return;
        const ans = j.Answer || [];
        if (!ans.length) return Kit.err('nd-res', ar ? 'لا سجلات من هذا النوع' : 'No records of this type');
        Kit.showOut('nd-res', `<div class="kout glass">` + ans.map(a =>
          `<div class="kstat"><span dir="ltr">${a.name} · TTL ${a.TTL}</span><b dir="ltr">${Kit.esc(a.data)}</b></div>`).join('') + `</div>`);
      } catch (e) {
        if (ctl.isConnected) Kit.err('nd-res', ar ? 'فشل الاستعلام — تحقق من الاتصال' : 'Query failed — check connection');
      }
    };
  }
});
