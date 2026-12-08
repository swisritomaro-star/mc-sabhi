/* MINDOX - مولّد كلمات مرور عشوائية (crypto.getRandomValues) */
ToolRegistry.register('sec-password-gen', {
  render(c) {
    const ar = I18n.lang === 'ar';
    const ctl = document.createElement('div');
    ctl.className = 'tool-body';
    ctl.innerHTML = `
      ${Kit.num('spg-len', ar ? 'الطول' : 'Length', '16', 'min="4" max="64"')}
      ${Kit.sel('spg-n', ar ? 'العدد' : 'Count', [['1', '1'], ['3', '3'], ['5', '5'], ['10', '10']], '3')}
      <div class="krow" style="flex-wrap:wrap">
        <label class="klabel"><input type="checkbox" id="spg-l" checked> a-z</label>
        <label class="klabel"><input type="checkbox" id="spg-u" checked> A-Z</label>
        <label class="klabel"><input type="checkbox" id="spg-d" checked> 0-9</label>
        <label class="klabel"><input type="checkbox" id="spg-s" checked> #$&</label>
      </div>
      ${Kit.btn('spg-go', '🎲 ' + (ar ? 'ولّد' : 'Generate'))}
      <div id="spg-res"></div>`;
    c.appendChild(ctl);
    ctl.querySelector('#spg-go').onclick = () => {
      let chars = '';
      if (ctl.querySelector('#spg-l').checked) chars += 'abcdefghijklmnopqrstuvwxyz';
      if (ctl.querySelector('#spg-u').checked) chars += 'ABCDEFGHIJKLMNOPQRSTUVWXYZ';
      if (ctl.querySelector('#spg-d').checked) chars += '0123456789';
      if (ctl.querySelector('#spg-s').checked) chars += '!@#$%^&*()-_=+[]{}';
      if (!chars) return Kit.err('spg-res', ar ? 'اختر مجموعة أحرف واحدة على الأقل' : 'Pick at least one charset');
      const len = Math.min(64, Math.max(4, Kit.numVal('spg-len') || 16));
      const n = parseInt(Kit.val('spg-n'), 10) || 1;
      const res = ctl.querySelector('#spg-res');
      res.innerHTML = '';
      const box = document.createElement('div');
      box.className = 'kout glass';
      for (let k = 0; k < n; k++) {
        const rnd = new Uint32Array(len);
        crypto.getRandomValues(rnd);
        let pw = '';
        for (let i = 0; i < len; i++) pw += chars[rnd[i] % chars.length];
        const row = document.createElement('div');
        row.className = 'krow';
        row.style.justifyContent = 'space-between';
        const code = document.createElement('code');
        code.textContent = pw;
        code.style.userSelect = 'all';
        const b = document.createElement('button');
        b.className = 'btn ghost';
        b.textContent = '📋';
        b.onclick = () => Kit.copyText(pw, b);
        row.appendChild(code); row.appendChild(b);
        box.appendChild(row);
      }
      res.appendChild(box);
    };
  }
});
