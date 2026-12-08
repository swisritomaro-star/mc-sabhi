/* MINDOX - بصمات التجزئة SHA (نص أو ملف) عبر WebCrypto */
ToolRegistry.register('sec-sha256', {
  render(c) {
    const ar = I18n.lang === 'ar';
    const ctl = document.createElement('div');
    ctl.className = 'tool-body';
    ctl.innerHTML = `
      <div class="drop" id="ssh-drop">📄 ${ar ? 'اضغط لاختيار ملف (أو اكتب نصاً)' : 'Tap to pick a file (or type text)'}</div>
      <textarea class="input" id="ssh-t" rows="3" placeholder="${ar ? 'نص للتجزئة' : 'Text to hash'}"></textarea>
      ${Kit.sel('ssh-alg', ar ? 'الخوارزمية' : 'Algorithm', [['SHA-256', 'SHA-256'], ['SHA-1', 'SHA-1'], ['SHA-384', 'SHA-384'], ['SHA-512', 'SHA-512']], 'SHA-256')}
      ${Kit.btn('ssh-go', I18n.t('run'))}
      <div id="ssh-res"></div>`;
    c.appendChild(ctl);
    let file = null;
    ctl.querySelector('#ssh-drop').onclick = async () => {
      const fs = await Kit.openFiles('*/*', false);
      if (fs.length) { file = fs[0]; ctl.querySelector('#ssh-drop').textContent = '📄 ' + file.name; }
    };
    ctl.querySelector('#ssh-go').onclick = async () => {
      const alg = Kit.val('ssh-alg');
      let data;
      if (file) data = await file.arrayBuffer();
      else {
        const t = ctl.querySelector('#ssh-t').value;
        if (!t) return Kit.err('ssh-res', ar ? 'أدخل نصاً أو اختر ملفاً' : 'Enter text or pick a file');
        data = new TextEncoder().encode(t);
      }
      const h = await crypto.subtle.digest(alg, data);
      const hex = [...new Uint8Array(h)].map(b => b.toString(16).padStart(2, '0')).join('');
      const res = ctl.querySelector('#ssh-res');
      res.innerHTML = '';
      const box = document.createElement('div');
      box.className = 'kout glass';
      box.innerHTML = `<div class="kstat"><span>${alg}</span><b style="word-break:break-all;font-family:monospace;font-size:.85em">${hex}</b></div>
        <div class="krow">${Kit.btn('ssh-cp', '📋 ' + I18n.t('copy'))}</div>`;
      box.querySelector('#ssh-cp').onclick = e => Kit.copyText(hex, e.target);
      res.appendChild(box);
    };
  }
});
