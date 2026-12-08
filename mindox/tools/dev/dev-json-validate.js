/* MINDOX - فحص صحة JSON مع موضع الخطأ */
ToolRegistry.register('dev-json-validate', {
  render(c) {
    const ar = I18n.lang === 'ar';
    const ctl = document.createElement('div');
    ctl.className = 'tool-body';
    ctl.innerHTML = `
      ${Kit.area('djv-t', 'JSON', 8, '')}
      <div id="djv-res"></div>`;
    c.appendChild(ctl);
    const check = () => {
      const t = Kit.val('djv-t');
      const res = ctl.querySelector('#djv-res');
      if (!t.trim()) { res.innerHTML = ''; return; }
      try {
        const j = JSON.parse(t);
        const type = Array.isArray(j) ? `array[${j.length}]` : typeof j;
        res.innerHTML = `<div class="kout glass"><div class="kstat"><span>${ar ? 'الحالة' : 'Status'}</span><b style="color:#4ade80">✓ ${ar ? 'صحيح' : 'Valid'}</b></div>
          <div class="kstat"><span>${ar ? 'النوع' : 'Type'}</span><b dir="ltr">${type}</b></div>
          <div class="kstat"><span>${ar ? 'المفاتيح' : 'Keys'}</span><b dir="ltr">${j && typeof j === 'object' ? Object.keys(j).length : '—'}</b></div></div>`;
      } catch (e) {
        let pos = (e.message.match(/position (\d+)/) || [])[1];
        let loc = '';
        if (pos != null) {
          const upto = t.slice(0, +pos);
          const line = upto.split('\n').length;
          const col = upto.length - upto.lastIndexOf('\n');
          loc = `<div class="kstat"><span>${ar ? 'الموضع' : 'Location'}</span><b dir="ltr">line ${line}, col ${col}</b></div>`;
        }
        res.innerHTML = `<div class="kout glass"><div class="kstat"><span>${ar ? 'الحالة' : 'Status'}</span><b style="color:#f87171">✗ ${ar ? 'غير صحيح' : 'Invalid'}</b></div>
          <div class="kstat"><span>${ar ? 'الخطأ' : 'Error'}</span><b dir="ltr" style="font-weight:400">${Kit.esc(e.message)}</b></div>${loc}</div>`;
      }
    };
    ctl.querySelector('#djv-t').addEventListener('input', check);
  }
});
