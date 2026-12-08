/* MINDOX - فك تشفير نص بكلمة مرور (AES-GCM) */
ToolRegistry.register('sec-decrypt', {
  render(c) {
    const ar = I18n.lang === 'ar';
    const ctl = document.createElement('div');
    ctl.className = 'tool-body';
    ctl.innerHTML = `
      <textarea class="input" id="sdec-t" rows="4" placeholder="${ar ? 'النص المشفّر (base64)' : 'Encrypted text (base64)'}"></textarea>
      ${Kit.field(ar ? 'كلمة المرور' : 'Password', `<input class="input" id="sdec-p" type="password" autocomplete="off">`)}
      ${Kit.btn('sdec-go', '🔓 ' + (ar ? 'فك التشفير' : 'Decrypt'))}
      <div id="sdec-res"></div>`;
    c.appendChild(ctl);
    ctl.querySelector('#sdec-go').onclick = async () => {
      const t = ctl.querySelector('#sdec-t').value, p = ctl.querySelector('#sdec-p').value;
      if (!t || !p) return Kit.err('sdec-res', ar ? 'أدخل النص المشفّر وكلمة المرور' : 'Enter encrypted text and password');
      try {
        const out = await SecKit.decryptText(t, p);
        const res = ctl.querySelector('#sdec-res');
        res.innerHTML = '';
        const box = document.createElement('div');
        box.className = 'kout glass';
        box.innerHTML = `<div style="white-space:pre-wrap;word-break:break-word">${Kit.esc(out)}</div>
          <div class="krow">${Kit.btn('sdec-cp', '📋 ' + I18n.t('copy'))}</div>`;
        box.querySelector('#sdec-cp').onclick = e => Kit.copyText(out, e.target);
        res.appendChild(box);
      } catch (e) {
        Kit.err('sdec-res', ar ? 'فشل فك التشفير — تحقق من النص وكلمة المرور' : 'Decryption failed — check text and password');
      }
    };
  }
});
