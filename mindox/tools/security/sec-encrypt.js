/* MINDOX - تشفير نص بكلمة مرور (AES-GCM) */
ToolRegistry.register('sec-encrypt', {
  render(c) {
    const ar = I18n.lang === 'ar';
    const ctl = document.createElement('div');
    ctl.className = 'tool-body';
    ctl.innerHTML = `
      <textarea class="input" id="senc-t" rows="4" placeholder="${ar ? 'النص المراد تشفيره' : 'Text to encrypt'}"></textarea>
      ${Kit.field(ar ? 'كلمة المرور' : 'Password', `<input class="input" id="senc-p" type="password" autocomplete="off">`)}
      ${Kit.btn('senc-go', '🔒 ' + (ar ? 'شفّر' : 'Encrypt'))}
      <div id="senc-res"></div>`;
    c.appendChild(ctl);
    ctl.querySelector('#senc-go').onclick = async () => {
      const t = ctl.querySelector('#senc-t').value, p = ctl.querySelector('#senc-p').value;
      if (!t || !p) return Kit.err('senc-res', ar ? 'أدخل النص وكلمة المرور' : 'Enter text and password');
      const out = await SecKit.encryptText(t, p);
      const res = ctl.querySelector('#senc-res');
      res.innerHTML = '';
      const box = document.createElement('div');
      box.className = 'kout glass';
      box.innerHTML = `<div class="kstat"><span>AES-GCM</span><b style="word-break:break-all;font-family:monospace;font-size:.8em">${out.slice(0, 80)}…</b></div>
        <div class="krow">${Kit.btn('senc-cp', '📋 ' + I18n.t('copy'))}${Kit.btn('senc-dl', '⬇ ' + I18n.t('download'), 'ghost')}</div>`;
      box.querySelector('#senc-cp').onclick = e => Kit.copyText(out, e.target);
      box.querySelector('#senc-dl').onclick = () => Kit.download(new Blob([out], { type: 'text/plain' }), 'encrypted.txt');
      res.appendChild(box);
    };
  }
});
