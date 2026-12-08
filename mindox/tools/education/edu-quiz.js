/* MINDOX - اختبار قصير: أنشئ أسئلة وأجب واحصل على نتيجة */
ToolRegistry.register('edu-quiz', {
  render(c) {
    const ar = I18n.lang === 'ar';
    const KEY = 'mindox-quiz';
    const read = () => { try { return JSON.parse(localStorage.getItem(KEY) || '[]'); } catch (e) { return []; } };
    const write = l => localStorage.setItem(KEY, JSON.stringify(l));
    let qs = [], idx = 0, good = 0;
    const ctl = document.createElement('div');
    ctl.className = 'tool-body';
    ctl.innerHTML = `
      <div class="krow">
        ${Kit.btn('eqz-add-m', '➕ ' + (ar ? 'أضف أسئلة' : 'Add'), 'ghost')}
        ${Kit.btn('eqz-play-m', '▶ ' + (ar ? 'ابدأ الاختبار' : 'Take quiz'), 'ghost')}
      </div>
      <div id="eqz-body"></div>`;
    c.appendChild(ctl);
    const body = ctl.querySelector('#eqz-body');
    const addMode = () => {
      body.innerHTML = `
        <input class="input" id="eqz-q" placeholder="${ar ? 'السؤال' : 'Question'}">
        <input class="input" id="eqz-a" placeholder="${ar ? 'الجواب الصحيح' : 'Correct answer'}">
        ${Kit.btn('eqz-add', '💾 ' + (ar ? 'احفظ' : 'Save'))}
        <div class="kstat"><span>${ar ? 'الأسئلة' : 'Questions'}</span><b>${read().length}</b></div>
        <div class="krow">${Kit.btn('eqz-clear', '🗑 ' + (ar ? 'امسح الكل' : 'Clear all'), 'ghost')}</div>`;
      body.querySelector('#eqz-add').onclick = () => {
        const q = body.querySelector('#eqz-q').value.trim(), a = body.querySelector('#eqz-a').value.trim();
        if (!q || !a) return;
        const l = read(); l.push({ q, a }); write(l);
        body.querySelector('#eqz-q').value = ''; body.querySelector('#eqz-a').value = '';
        addMode();
      };
      body.querySelector('#eqz-clear').onclick = () => { write([]); addMode(); };
    };
    const askQ = () => {
      if (idx >= qs.length) {
        body.innerHTML = `<div class="kout glass" style="text-align:center;font-size:1.4em;padding:20px">
          ${ar ? 'النتيجة' : 'Score'}: ${good}/${qs.length} (${Math.round(good / qs.length * 100)}%)</div>`;
        return;
      }
      const q = qs[idx];
      body.innerHTML = `
        <div class="kstat"><span>${ar ? 'سؤال' : 'Q'}</span><b>${idx + 1}/${qs.length}</b></div>
        <div style="font-size:1.2em;margin:12px 0">${Kit.esc(q.q)}</div>
        <input class="input" id="eqz-in" placeholder="${ar ? 'جوابك' : 'Your answer'}">
        ${Kit.btn('eqz-ok', '✓')}`;
      const inp = body.querySelector('#eqz-in');
      inp.focus();
      const check = () => {
        const norm = s => s.trim().toLowerCase();
        if (norm(inp.value) === norm(q.a)) { good++; App.toast('✓'); }
        else App.toast((ar ? 'الجواب: ' : 'Answer: ') + q.a);
        idx++;
        askQ();
      };
      body.querySelector('#eqz-ok').onclick = check;
      inp.onkeydown = e => { if (e.key === 'Enter') check(); };
    };
    ctl.querySelector('#eqz-add-m').onclick = addMode;
    ctl.querySelector('#eqz-play-m').onclick = () => {
      qs = read();
      if (!qs.length) { body.innerHTML = `<div class="klabel">${ar ? 'أضف أسئلة أولاً' : 'Add questions first'}</div>`; return; }
      idx = 0; good = 0;
      askQ();
    };
    addMode();
  }
});
