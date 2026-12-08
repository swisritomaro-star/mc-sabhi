/* MINDOX - QR لروابط خاصة: ويب، اتصال، SMS، بريد، موقع */
ToolRegistry.register('dev-qr-links', {
  render(c) {
    const ar = I18n.lang === 'ar';
    const ctl = document.createElement('div');
    ctl.className = 'tool-body';
    ctl.innerHTML = `
      ${Kit.sel('dql-k', ar ? 'النوع' : 'Type', [
        ['url', ar ? 'رابط ويب' : 'Web link'], ['tel', ar ? 'اتصال' : 'Call'],
        ['sms', 'SMS'], ['mailto', ar ? 'بريد' : 'Email'], ['geo', ar ? 'موقع جغرافي' : 'Geo location']], 'url')}
      <div id="dql-f"></div>
      <div id="dql-res"></div>`;
    c.appendChild(ctl);
    const res = ctl.querySelector('#dql-res');
    let deb;
    const payload = () => {
      const k = Kit.val('dql-k');
      const v = Kit.val('dql-v');
      if (!v || !v.trim()) return null;
      if (k === 'url') return /^https?:\/\//i.test(v) ? v : 'https://' + v;
      if (k === 'tel') return 'tel:' + v.replace(/[^\d+]/g, '');
      if (k === 'sms') return 'sms:' + v.replace(/[^\d+]/g, '') + (Kit.val('dql-x') ? '?body=' + encodeURIComponent(Kit.val('dql-x')) : '');
      if (k === 'mailto') return 'mailto:' + v.trim() + (Kit.val('dql-x') ? '?subject=' + encodeURIComponent(Kit.val('dql-x')) : '');
      if (k === 'geo') { const m = v.match(/^\s*(-?[\d.]+)\s*,\s*(-?[\d.]+)\s*$/); return m ? `geo:${m[1]},${m[2]}` : null; }
      return v;
    };
    const run = async () => {
      if (!ctl.isConnected) return;
      const text = payload();
      if (!text) { res.innerHTML = ''; return; }
      const cv = QrKit.draw(text, { size: 320 });
      const dataUrl = cv.toDataURL('image/png');
      res.innerHTML = `<div class="kout glass">
        <div class="kstat"><span>${ar ? 'المحتوى' : 'Payload'}</span><b dir="ltr" style="word-break:break-all;font-weight:400">${Kit.esc(text)}</b></div>
        <div style="text-align:center;margin:10px"><img class="kimg" src="${dataUrl}" style="max-width:220px;border-radius:12px;background:#fff"></div>
        <div class="krow">${Kit.btn('dql-dl', '⬇ PNG', 'ghost')}</div></div>`;
      res.querySelector('#dql-dl').onclick = async () => {
        const blob = await new Promise(r2 => cv.toBlob(r2, 'image/png'));
        Kit.download(blob, 'mindox-qr-link.png');
      };
    };
    const schedule = () => { clearTimeout(deb); deb = setTimeout(run, 250); };
    const draw = () => {
      const k = Kit.val('dql-k');
      const ph = { url: 'example.com', tel: '+2126…', sms: '+2126…', mailto: 'name@mail.com', geo: '34.02, -6.83' }[k];
      ctl.querySelector('#dql-f').innerHTML = Kit.txt('dql-v', ar ? 'القيمة' : 'Value', '', `dir="ltr" placeholder="${ph}"`) +
        (k === 'sms' || k === 'mailto' ? Kit.txt('dql-x', k === 'sms' ? (ar ? 'نص الرسالة' : 'Message') : (ar ? 'الموضوع' : 'Subject'), '', '') : '');
      ctl.querySelectorAll('#dql-f input').forEach(el => el.addEventListener('input', schedule));
      run();
    };
    ctl.querySelector('#dql-k').addEventListener('change', draw);
    draw();
  }
});
