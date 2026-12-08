/* MINDOX - محرر أكواد بأرقام أسطر وحفظ الملف */
ToolRegistry.register('dev-code-editor', {
  render(c) {
    const ar = I18n.lang === 'ar';
    const ctl = document.createElement('div');
    ctl.className = 'tool-body';
    ctl.innerHTML = `
      <div class="kgrid2">
        ${Kit.txt('dxe-name', ar ? 'اسم الملف' : 'File name', 'script.js', 'dir="ltr"')}
        <div class="kstat"><span>${ar ? 'الأسطر' : 'Lines'}</span><b id="dxe-count">1</b></div>
      </div>
      <div style="display:flex;border:1px solid rgba(255,255,255,.12);border-radius:12px;overflow:hidden;background:rgba(0,0,0,.25)">
        <pre id="dxe-nums" dir="ltr" style="margin:0;padding:10px 8px;text-align:right;opacity:.45;user-select:none;font:13px/1.5 monospace;overflow:hidden">1</pre>
        <textarea id="dxe-t" dir="ltr" spellcheck="false" style="flex:1;background:transparent;border:none;color:inherit;font:13px/1.5 monospace;padding:10px;min-height:300px;resize:vertical;outline:none"></textarea>
      </div>
      <div class="krow">${Kit.btn('dxe-dl', '⬇ ' + I18n.t('download'))}</div>`;
    c.appendChild(ctl);
    const ta = ctl.querySelector('#dxe-t'), nums = ctl.querySelector('#dxe-nums');
    ta.value = '// MINDOX code editor\nfunction hello() {\n  return "world";\n}';
    const sync = () => {
      const n = ta.value.split('\n').length;
      nums.textContent = Array.from({ length: n }, (_, i) => i + 1).join('\n');
      ctl.querySelector('#dxe-count').textContent = n;
      nums.scrollTop = ta.scrollTop;
    };
    ta.addEventListener('input', sync);
    ta.addEventListener('scroll', () => { nums.scrollTop = ta.scrollTop; });
    ta.addEventListener('keydown', e => {
      if (e.key === 'Tab') {
        e.preventDefault();
        const { selectionStart: s, selectionEnd: en } = ta;
        ta.value = ta.value.slice(0, s) + '  ' + ta.value.slice(en);
        ta.selectionStart = ta.selectionEnd = s + 2;
        sync();
      }
    });
    ctl.querySelector('#dxe-dl').onclick = () =>
      Kit.download(new Blob([ta.value], { type: 'text/plain' }), Kit.val('dxe-name').trim() || 'code.txt');
    sync();
  }
});
