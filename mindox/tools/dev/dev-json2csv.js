/* MINDOX - تحويل مصفوفة JSON إلى CSV وتنزيلها */
ToolRegistry.register('dev-json2csv', {
  render(c) {
    const ar = I18n.lang === 'ar';
    const ctl = document.createElement('div');
    ctl.className = 'tool-body';
    ctl.innerHTML = `
      ${Kit.area('djc-t', 'JSON', 10, '')}
      ${Kit.btn('djc-go', I18n.t('run'))}
      <div id="djc-res"></div>`;
    c.appendChild(ctl);
    ctl.querySelector('#djc-t').value = "[{\"name\":\"a\",\"price\":10},{\"name\":\"b\",\"price\":20}]";
    ctl.querySelector('#djc-go').onclick = () => {
      try {
        const j = JSON.parse(Kit.val('djc-t'));
        if (!Array.isArray(j) || !j.length || typeof j[0] !== 'object')
          return Kit.err('djc-res', ar ? 'أدخل مصفوفة من الكائنات' : 'Enter an array of objects');
        const cols = [...new Set(j.flatMap(o => Object.keys(o)))];
        const cell = v => {
          if (v == null) return '';
          v = typeof v === 'object' ? JSON.stringify(v) : String(v);
          return /[",\n]/.test(v) ? '"' + v.replace(/"/g, '""') + '"' : v;
        };
        const csv = '﻿' + [cols.join(','), ...j.map(o => cols.map(k => cell(o[k])).join(','))].join('\n');
        Kit.showOut('djc-res', `<div class="kout glass">
          <div class="kstat"><span>${ar ? 'الصفوف' : 'Rows'}</span><b dir="ltr">${j.length}</b></div>
          <div class="kstat"><span>${ar ? 'الأعمدة' : 'Columns'}</span><b dir="ltr">${cols.join(', ')}</b></div>
          <pre dir="ltr" style="white-space:pre-wrap;max-height:200px;overflow:auto;font-size:.85em">${Kit.esc(csv.slice(1, 800))}${csv.length > 800 ? '…' : ''}</pre>
          <div class="krow">${Kit.btn('djc-dl', '⬇ CSV')}</div></div>`);
        ctl.querySelector('#djc-dl').onclick = () => Kit.download(new Blob([csv], { type: 'text/csv' }), 'mindox.csv');
      } catch (e) { Kit.err('djc-res', (ar ? 'JSON غير صحيح: ' : 'Invalid JSON: ') + e.message); }
    };
  }
});
