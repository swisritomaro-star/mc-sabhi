/* MINDOX - مولّد مفاتيح ورموز عشوائية (hex / base64 / uuid) */
ToolRegistry.register('sec-random-keys', {
  render(c) {
    const ar = I18n.lang === 'ar';
    const ctl = document.createElement('div');
    ctl.className = 'tool-body';
    ctl.innerHTML = `
      ${Kit.sel('srk-t', ar ? 'النوع' : 'Type', [['hex', 'Hex'], ['b64', 'Base64'], ['uuid', 'UUID'], ['num', ar ? 'أرقام' : 'Digits']], 'hex')}
      ${Kit.num('srk-len', ar ? 'الطول (بايت/أرقام)' : 'Length (bytes/digits)', '32', 'min="4" max="128"')}
      ${Kit.btn('srk-go', '🎲 ' + (ar ? 'ولّد' : 'Generate'))}
      <div id="srk-res"></div>`;
    c.appendChild(ctl);
    ctl.querySelector('#srk-go').onclick = () => {
      const t = Kit.val('srk-t');
      const len = Math.min(128, Math.max(4, Kit.numVal('srk-len') || 32));
      let out;
      if (t === 'uuid') out = crypto.randomUUID();
      else if (t === 'num') {
        const r = new Uint32Array(len); crypto.getRandomValues(r);
        out = [...r].map(x => x % 10).join('');
      } else {
        const r = new Uint8Array(len); crypto.getRandomValues(r);
        out = t === 'hex' ? [...r].map(b => b.toString(16).padStart(2, '0')).join('')
          : btoa(String.fromCharCode(...r));
      }
      const res = ctl.querySelector('#srk-res');
      res.innerHTML = '';
      const box = document.createElement('div');
      box.className = 'kout glass';
      box.innerHTML = `<div class="kstat"><span>${t}</span><b style="word-break:break-all;font-family:monospace;font-size:.85em">${Kit.esc(out)}</b></div>
        <div class="krow">${Kit.btn('srk-cp', '📋 ' + I18n.t('copy'))}</div>`;
      box.querySelector('#srk-cp').onclick = e => Kit.copyText(out, e.target);
      res.appendChild(box);
    };
  }
});
