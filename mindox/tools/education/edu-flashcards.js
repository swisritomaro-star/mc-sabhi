/* MINDOX - بطاقات تعليمية (إنشاء ومراجعة، حفظ محلي) */
ToolRegistry.register('edu-flashcards', {
  render(c) {
    const ar = I18n.lang === 'ar';
    const KEY = 'mindox-flashcards';
    const read = () => { try { return JSON.parse(localStorage.getItem(KEY) || '[]'); } catch (e) { return []; } };
    const write = l => localStorage.setItem(KEY, JSON.stringify(l));
    let deck = [], idx = 0, flipped = false;
    const ctl = document.createElement('div');
    ctl.className = 'tool-body';
    ctl.innerHTML = `
      <div class="krow">
        ${Kit.btn('efc-add-m', '➕ ' + (ar ? 'إضافة' : 'Add'), 'ghost')}
        ${Kit.btn('efc-study-m', '📖 ' + (ar ? 'مراجعة' : 'Study'), 'ghost')}
      </div>
      <div id="efc-body"></div>`;
    c.appendChild(ctl);
    const body = ctl.querySelector('#efc-body');
    const addMode = () => {
      body.innerHTML = `
        <input class="input" id="efc-f" placeholder="${ar ? 'الوجه (سؤال)' : 'Front (question)'}">
        <textarea class="input" id="efc-b" rows="2" placeholder="${ar ? 'الظهر (جواب)' : 'Back (answer)'}"></textarea>
        ${Kit.btn('efc-add', '💾 ' + (ar ? 'احفظ' : 'Save'))}
        <div class="kstat"><span>${ar ? 'البطاقات' : 'Cards'}</span><b>${read().length}</b></div>
        <div class="krow">${Kit.btn('efc-clear', '🗑 ' + (ar ? 'امسح الكل' : 'Clear all'), 'ghost')}</div>
        <div id="efc-res"></div>`;
      body.querySelector('#efc-add').onclick = () => {
        const f = body.querySelector('#efc-f').value.trim(), b = body.querySelector('#efc-b').value.trim();
        if (!f || !b) return Kit.err('efc-res', ar ? 'املأ الوجهين' : 'Fill both sides');
        const l = read(); l.push({ f, b }); write(l);
        body.querySelector('#efc-f').value = ''; body.querySelector('#efc-b').value = '';
        Kit.showOut('efc-res', `<div class="kbadge">✓ ${l.length}</div>`);
      };
      body.querySelector('#efc-clear').onclick = () => { write([]); addMode(); };
    };
    const showCard = () => {
      if (!deck.length) { body.innerHTML = `<div class="klabel">${ar ? 'لا بطاقات — أضف بعضاً أولاً' : 'No cards — add some first'}</div>`; return; }
      const card = deck[idx];
      body.innerHTML = `
        <div class="kstat"><span>${ar ? 'بطاقة' : 'Card'}</span><b>${idx + 1}/${deck.length}</b></div>
        <div id="efc-card" style="min-height:120px;display:flex;align-items:center;justify-content:center;text-align:center;padding:20px;border-radius:12px;background:rgba(255,255,255,.06);cursor:pointer;font-size:1.2em">
          ${Kit.esc(flipped ? card.b : card.f)}
        </div>
        <div class="krow">
          ${Kit.btn('efc-prev', '←', 'ghost')}
          ${Kit.btn('efc-flip', '🔄 ' + (ar ? 'اقلب' : 'Flip'))}
          ${Kit.btn('efc-next', '→', 'ghost')}
        </div>`;
      body.querySelector('#efc-card').onclick = () => { flipped = !flipped; showCard(); };
      body.querySelector('#efc-flip').onclick = () => { flipped = !flipped; showCard(); };
      body.querySelector('#efc-prev').onclick = () => { idx = (idx - 1 + deck.length) % deck.length; flipped = false; showCard(); };
      body.querySelector('#efc-next').onclick = () => { idx = (idx + 1) % deck.length; flipped = false; showCard(); };
    };
    ctl.querySelector('#efc-add-m').onclick = addMode;
    ctl.querySelector('#efc-study-m').onclick = () => { deck = read(); idx = 0; flipped = false; showCard(); };
    addMode();
  }
});
