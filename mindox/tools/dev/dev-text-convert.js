/* MINDOX - تحويلات النصوص البرمجية: حالات، Base64، Hex */
ToolRegistry.register('dev-text-convert', {
  render(c) {
    const ar = I18n.lang === 'ar';
    const ctl = document.createElement('div');
    ctl.className = 'tool-body';
    ctl.innerHTML = `
      ${Kit.area('dtc-t', ar ? 'النص' : 'Text', 4, 'hello mindox world')}
      <div id="dtc-res"></div>`;
    c.appendChild(ctl);
    const words = s => s.replace(/([a-z])([A-Z])/g, '$1 $2').split(/[\s\-_]+/).filter(Boolean);
    const run = () => {
      const t = Kit.val('dtc-t');
      if (!t.trim()) { ctl.querySelector('#dtc-res').innerHTML = ''; return; }
      const w = words(t);
      const camel = w.map((x, i) => i ? x[0].toUpperCase() + x.slice(1).toLowerCase() : x.toLowerCase()).join('');
      const pascal = w.map(x => x[0].toUpperCase() + x.slice(1).toLowerCase()).join('');
      const snake = w.map(x => x.toLowerCase()).join('_');
      const kebab = w.map(x => x.toLowerCase()).join('-');
      const b64 = (() => { try { return btoa(unescape(encodeURIComponent(t))); } catch (e) { return '—'; } })();
      const hex = [...new TextEncoder().encode(t)].map(b => b.toString(16).padStart(2, '0')).join(' ');
      const rows = [
        ['camelCase', camel], ['PascalCase', pascal], ['snake_case', snake], ['kebab-case', kebab],
        ['UPPER', t.toUpperCase()], ['lower', t.toLowerCase()],
        ['Base64', b64], ['Hex (UTF-8)', hex], [ar ? 'معكوس' : 'Reversed', [...t].reverse().join('')]
      ];
      ctl.querySelector('#dtc-res').innerHTML = `<div class="kout glass">` +
        rows.map(([k, v], i) => `<div class="kstat"><span dir="ltr">${k}</span><b dir="ltr" data-dtc="${i}" style="font-weight:400;word-break:break-all;cursor:pointer" title="copy">${Kit.esc(v)}</b></div>`).join('') +
        `<div class="klabel">${ar ? 'اضغط أي قيمة لنسخها' : 'Tap any value to copy'}</div></div>`;
      ctl.querySelectorAll('[data-dtc]').forEach((el, i) => el.onclick = () => Kit.copyText(rows[+el.dataset.dtc][1], el));
    };
    ctl.querySelector('#dtc-t').addEventListener('input', run);
    run();
  }
});
