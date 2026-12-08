/* MINDOX - تنسيق الأكواد: تجميل JS/CSS/HTML + ضغط CSS */
ToolRegistry.register('dev-code-format', {
  render(c) {
    const ar = I18n.lang === 'ar';
    const ctl = document.createElement('div');
    ctl.className = 'tool-body';
    ctl.innerHTML = `
      ${Kit.sel('dcf-k', ar ? 'النوع' : 'Kind', [['js', 'JavaScript'], ['css', 'CSS'], ['html', 'HTML']], 'js')}
      ${Kit.area('dcf-t', ar ? 'الكود' : 'Code', 8, '')}
      <div class="krow">
        ${Kit.btn('dcf-b', '✨ ' + (ar ? 'جمّل' : 'Beautify'))}
        ${Kit.btn('dcf-m', ar ? 'اضغط (CSS)' : 'Minify (CSS)', 'ghost')}
      </div>
      <div id="dcf-res"></div>`;
    c.appendChild(ctl);
    ctl.querySelector('#dcf-t').value = "function x(){return {a:1,b:[1,2,3]};}";
    /* تجميل عام بإعادة المسافات البادئة — يحترم النصوص داخل علامات الاقتباس */
    const beautify = (code, kind) => {
      const tokens = kind === 'html'
        ? code.replace(/>\s*</g, '>\n<').split('\n')
        : code.replace(/([{};])/g, '$1\n').split('\n');
      let depth = 0;
      const out = [];
      for (let raw of tokens) {
        let line = raw.trim();
        if (!line) continue;
        if (kind === 'html') {
          if (/^<\//.test(line)) depth = Math.max(0, depth - 1);
          out.push('  '.repeat(depth) + line);
          if (/^<[^/!][^>]*[^/]>$/.test(line) && !/^<(input|br|hr|img|meta|link)\b/.test(line) && !/<\/\w+>$/.test(line)) depth++;
          if (/^<[^/!].*<\/\w+>$/.test(line)) { /* سطر مكتمل */ }
        } else {
          const closes = (line.match(/^[}\])]/) || []);
          if (closes.length) depth = Math.max(0, depth - 1);
          out.push('  '.repeat(depth) + line);
          let inStr = null, esc = false;
          for (const ch of line) {
            if (esc) { esc = false; continue; }
            if (ch === '\\') { esc = true; continue; }
            if (inStr) { if (ch === inStr) inStr = null; continue; }
            if (ch === '"' || ch === "'" || ch === '`') inStr = ch;
            else if (ch === '{') depth++;
            else if (ch === '}') depth = Math.max(0, depth - 1);
          }
        }
      }
      return out.join('\n');
    };
    const minifyCss = code => code
      .replace(/\/\*[\s\S]*?\*\//g, '')
      .replace(/\s+/g, ' ')
      .replace(/\s*([{}:;,>])\s*/g, '$1')
      .replace(/;}/g, '}')
      .trim();
    const show = out => {
      Kit.showOut('dcf-res', `<div class="kout glass"><pre dir="ltr" style="white-space:pre-wrap;word-break:break-all;margin:0;max-height:320px;overflow:auto">${Kit.esc(out)}</pre>
        <div class="kstat"><span>${ar ? 'الأسطر' : 'Lines'}</span><b dir="ltr">${out.split('\n').length}</b></div>
        <div class="krow">${Kit.btn('dcf-cp', '📋 ' + I18n.t('copy'))}</div></div>`);
      ctl.querySelector('#dcf-cp').onclick = e => Kit.copyText(out, e.target);
    };
    ctl.querySelector('#dcf-b').onclick = () => {
      const t = Kit.val('dcf-t');
      if (t.trim()) show(beautify(t, Kit.val('dcf-k')));
    };
    ctl.querySelector('#dcf-m').onclick = () => {
      const t = Kit.val('dcf-t');
      if (t.trim()) show(minifyCss(t));
    };
  }
});
