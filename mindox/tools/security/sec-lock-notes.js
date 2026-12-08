/* MINDOX - ملاحظات مقفلة: تشفير ملاحظة بكلمة مرور وحفظها محلياً (AES-GCM) */
ToolRegistry.register('sec-lock-notes', {
  render(c) {
    const ar = I18n.lang === 'ar';
    const KEY = 'mindox-locknotes';
    const read = () => { try { return JSON.parse(localStorage.getItem(KEY) || '[]'); } catch (e) { return []; } };
    const write = l => localStorage.setItem(KEY, JSON.stringify(l));
    const ctl = document.createElement('div');
    ctl.className = 'tool-body';
    ctl.innerHTML = `
      <textarea class="input" id="sln-t" rows="4" placeholder="${ar ? 'اكتب ملاحظة سرية' : 'Write a secret note'}"></textarea>
      ${Kit.field(ar ? 'كلمة المرور' : 'Password', `<input class="input" id="sln-p" type="password" autocomplete="off">`)}
      <div class="krow">
        ${Kit.btn('sln-save', '🔒 ' + (ar ? 'شفّر واحفظ' : 'Encrypt & save'))}
        ${Kit.btn('sln-open', '🔓 ' + (ar ? 'افتح المحدد' : 'Unlock selected'), 'ghost')}
      </div>
      <div id="sln-list"></div>
      <div id="sln-res"></div>`;
    c.appendChild(ctl);
    const renderList = () => {
      const list = read();
      ctl.querySelector('#sln-list').innerHTML = list.length
        ? list.map((n, i) => `<div class="kstat"><span><input type="radio" name="sln-sel" value="${i}" ${i === 0 ? 'checked' : ''}> 🔒 ${Kit.esc(n.title)}</span><b>${n.date}</b></div>`).join('')
        : `<div class="klabel">${ar ? 'لا ملاحظات محفوظة' : 'No saved notes'}</div>`;
    };
    renderList();
    ctl.querySelector('#sln-save').onclick = async () => {
      const t = ctl.querySelector('#sln-t').value, p = ctl.querySelector('#sln-p').value;
      if (!t || !p) return Kit.err('sln-res', ar ? 'أدخل الملاحظة وكلمة المرور' : 'Enter note and password');
      const ct = await SecKit.encryptText(t, p);
      const list = read();
      list.unshift({ title: t.slice(0, 20).replace(/</g, '') + (t.length > 20 ? '…' : ''), ct, date: new Date().toISOString().slice(0, 10) });
      write(list);
      ctl.querySelector('#sln-t').value = '';
      renderList();
      Kit.showOut('sln-res', `<div class="kbadge">✓ ${ar ? 'حُفظت مشفّرة' : 'Saved encrypted'}</div>`);
    };
    ctl.querySelector('#sln-open').onclick = async () => {
      const sel = ctl.querySelector('input[name=sln-sel]:checked');
      const p = ctl.querySelector('#sln-p').value;
      if (!sel) return Kit.err('sln-res', ar ? 'لا ملاحظة محددة' : 'No note selected');
      if (!p) return Kit.err('sln-res', ar ? 'أدخل كلمة المرور' : 'Enter the password');
      const n = read()[+sel.value];
      try {
        const t = await SecKit.decryptText(n.ct, p);
        Kit.showOut('sln-res', `<div class="kout glass"><div style="white-space:pre-wrap;word-break:break-word">${Kit.esc(t)}</div></div>`);
      } catch (e) {
        Kit.err('sln-res', ar ? 'كلمة مرور خاطئة' : 'Wrong password');
      }
    };
  }
});
