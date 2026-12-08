/* MINDOX - تلخيص النصوص: استخراجي محلي دون اتصال (عربي+إنجليزي) */
ToolRegistry.register('ai-summarize', {
  render(c) {
    const ar = I18n.lang === 'ar';
    const ctl = document.createElement('div');
    ctl.className = 'tool-body';
    ctl.innerHTML = `
      ${Kit.area('asm-in', ar ? 'النص الطويل' : 'Long text', 8, ar ? 'الصق نصاً طويلاً (مقال، تقرير…)…' : 'Paste a long text (article, report…)…')}
      <div class="kgrid2">
        ${Kit.sel('asm-ratio', ar ? 'طول الملخص' : 'Summary length', [['0.15', ar ? 'قصير جداً' : 'Very short'], ['0.3', ar ? 'متوسط' : 'Medium'], ['0.5', ar ? 'طويل' : 'Long']], '0.3')}
      </div>
      ${Kit.btn('asm-go', '📝 ' + (ar ? 'لخّص' : 'Summarize'))}
      <div class="kprog" id="asm-prog" hidden><i style="width:0%"></i></div>
      <div id="asm-res"></div>`;
    c.appendChild(ctl);

    ctl.querySelector('#asm-go').onclick = async () => {
      const t = Kit.val('asm-in');
      if (!t.trim() || t.trim().length < 60) {
        App.toast(ar ? 'النص قصير جداً' : 'Text too short');
        return;
      }
      const gen = Kit.navGen;
      const ratio = parseFloat(Kit.val('asm-ratio'));
      const res = ctl.querySelector('#asm-res');
      const prog = ctl.querySelector('#asm-prog');
      const bar = prog.querySelector('i');
      res.innerHTML = '';
      try {
        const r = AiKit.summarize(t, ratio);
        const summary = r.summary;
        const note = (ar ? 'استخراجي: ' : 'Extractive: ') + `${r.kept}/${r.total} ` + (ar ? 'جملة' : 'sentences');
        if (gen !== Kit.navGen || !ctl.isConnected) return;
        prog.hidden = true;
        res.innerHTML = `
          <div class="kout glass">
            <div class="kstat"><span>${note}</span><b>${summary.split(/\s+/).length} ${ar ? 'كلمة' : 'words'}</b></div>
            <textarea class="input" id="asm-out" rows="6" dir="auto"></textarea>
            <div class="krow" style="margin-top:8px">${Kit.btn('asm-copy', '📋 ' + (ar ? 'نسخ' : 'Copy'), 'ghost')}</div>
          </div>`;
        res.querySelector('#asm-out').value = summary;
        res.querySelector('#asm-copy').onclick = () => { navigator.clipboard.writeText(summary); App.toast('✓'); };
      } catch (e) {
        if (ctl.isConnected) { prog.hidden = true; res.innerHTML = `<div class="kout glass"><div class="kerr">⚠️ ${Kit.esc(e.message)}</div></div>`; }
      }
    };
  }
});
