/* MINDOX - قاموس مصطلحات شخصي (حفظ وبحث محلي) */
ToolRegistry.register('edu-terms-dict', {
  render(c) {
    const ar = I18n.lang === 'ar';
    const KEY = 'mindox-terms';
    const read = () => { try { return JSON.parse(localStorage.getItem(KEY) || '[]'); } catch (e) { return []; } };
    const write = l => localStorage.setItem(KEY, JSON.stringify(l));
    const ctl = document.createElement('div');
    ctl.className = 'tool-body';
    ctl.innerHTML = `
      <div class="kgrid2">
        <input class="input" id="etd-t" placeholder="${ar ? 'المصطلح' : 'Term'}">
        <input class="input" id="etd-d" placeholder="${ar ? 'التعريف' : 'Definition'}">
      </div>
      ${Kit.btn('etd-add', '💾 ' + (ar ? 'أضف' : 'Add'))}
      <input class="input" id="etd-q" placeholder="🔍 ${ar ? 'بحث' : 'Search'}">
      <div id="etd-list"></div>`;
    c.appendChild(ctl);
    const render = () => {
      const q = (ctl.querySelector('#etd-q').value || '').toLowerCase();
      const l = read().filter(x => !q || x.t.toLowerCase().includes(q) || x.d.toLowerCase().includes(q));
      ctl.querySelector('#etd-list').innerHTML = l.length
        ? `<div class="kout glass">` + l.map(x => `<div class="kstat"><span>${Kit.esc(x.t)}</span><b style="font-weight:400">${Kit.esc(x.d)}</b></div>`).join('') + `</div>`
        : `<div class="klabel">${ar ? 'لا نتائج' : 'No results'}</div>`;
    };
    ctl.querySelector('#etd-add').onclick = () => {
      const t = ctl.querySelector('#etd-t').value.trim(), d = ctl.querySelector('#etd-d').value.trim();
      if (!t || !d) return;
      const l = read(); l.unshift({ t, d }); write(l);
      ctl.querySelector('#etd-t').value = ''; ctl.querySelector('#etd-d').value = '';
      render();
    };
    ctl.querySelector('#etd-q').oninput = render;
    render();
  }
});
