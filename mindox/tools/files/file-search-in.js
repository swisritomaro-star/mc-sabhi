/* MINDOX - البحث داخل ملفات نصية */
ToolRegistry.register('file-search-in', {
  render(c) {
    const ar = I18n.lang === 'ar';
    let files = [];
    c.innerHTML = `
      ${Kit.btn('si-pick', '📂 ' + (ar ? 'اختيار ملفات نصية' : 'Pick text files'))}
      <div id="si-info"></div>
      ${Kit.txt('si-q', ar ? 'النص المطلوب' : 'Search text', ar ? 'كلمة…' : 'word…')}
      ${Kit.sel('si-mode', ar ? 'النمط' : 'Mode', [['plain', ar ? 'نص عادي' : 'Plain text'], ['regex', 'RegEx']])}
      ${Kit.btn('si-go', I18n.t('run'))}
      <div id="si-res"></div>`;
    document.getElementById('si-pick').onclick = async () => {
      files = (await Kit.openFiles('*/*', true)).filter(f => FileKit.isText(f.name, f.type));
      document.getElementById('si-info').innerHTML = `<div class="kstat"><span>${ar ? 'ملفات نصية' : 'Text files'}</span><b>${files.length}</b></div>`;
    };
    document.getElementById('si-go').onclick = async () => {
      if (!files.length) return App.toast(ar ? 'اختر ملفات أولاً' : 'Pick files first');
      const q = Kit.val('si-q');
      if (!q) return App.toast('…');
      let rx;
      try { rx = Kit.val('si-mode') === 'regex' ? new RegExp(q, 'gi') : new RegExp(q.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'), 'gi'); }
      catch (e) { return Kit.err('si-res', (ar ? 'تعبير غير صالح: ' : 'Invalid regex: ') + e.message); }
      let out = '', found = 0;
      for (const f of files) {
        const lines = (await f.text()).split('\n');
        const hits = [];
        lines.forEach((l, i) => { if (rx.test(l)) { hits.push({ n: i + 1, l: l.trim().slice(0, 300) }); } rx.lastIndex = 0; });
        if (hits.length) {
          found += hits.length;
          out += `<div class="sect-h">${Kit.esc(f.name)} — ${hits.length}</div><pre class="kcode" dir="auto">${hits.map(h => `<b>${h.n}</b>: ${Kit.esc(h.l)}`).join('\n')}</pre>`;
        }
      }
      document.getElementById('si-res').innerHTML = out || `<div class="kout glass"><div class="kerr">${ar ? 'لا نتائج' : 'No matches'}</div></div>`;
      if (found) App.toast(`✓ ${found}`);
    };
  }
});
