/* MINDOX - محرر Markdown بمعاينة حية وتصدير HTML */
ToolRegistry.register('dev-markdown', {
  render(c) {
    const ar = I18n.lang === 'ar';
    const ctl = document.createElement('div');
    ctl.className = 'tool-body';
    ctl.innerHTML = `
      ${Kit.area('dmd-t', 'Markdown', 10, '')}
      <div class="krow">${Kit.btn('dmd-dl', '⬇ HTML', 'ghost')}</div>
      <div class="klabel">${ar ? 'المعاينة' : 'Preview'}</div>
      <div id="dmd-prev" class="kout glass" style="min-height:120px"></div>`;
    c.appendChild(ctl);
    ctl.querySelector('#dmd-t').value = '# MINDOX\n\n**' + (ar ? 'نص غامق' : 'Bold') + '** · *italic* · `code`\n\n- item 1\n- item 2\n\n[MINDOX](https://example.com)';
    const inline = s => Kit.esc(s)
      .replace(/`([^`]+)`/g, '<code dir="ltr">$1</code>')
      .replace(/\*\*([^*]+)\*\*/g, '<b>$1</b>')
      .replace(/\*([^*]+)\*/g, '<i>$1</i>')
      .replace(/\[([^\]]+)\]\((https?:[^)\s]+)\)/g, '<a href="$2" target="_blank" rel="noopener" dir="ltr">$1</a>');
    const md = src => {
      const lines = src.split('\n');
      let html = '', inList = false, inCode = false;
      for (const line of lines) {
        if (/^```/.test(line)) { html += inCode ? '</code></pre>' : '<pre dir="ltr"><code>'; inCode = !inCode; continue; }
        if (inCode) { html += Kit.esc(line) + '\n'; continue; }
        let m;
        if ((m = line.match(/^(#{1,4})\s+(.*)/))) html += `<h${m[1].length}>${inline(m[2])}</h${m[1].length}>`;
        else if ((m = line.match(/^\s*[-*]\s+(.*)/))) { if (!inList) { html += '<ul>'; inList = true; } html += `<li>${inline(m[1])}</li>`; }
        else {
          if (inList) { html += '</ul>'; inList = false; }
          html += line.trim() ? `<p>${inline(line)}</p>` : '';
        }
      }
      if (inList) html += '</ul>';
      if (inCode) html += '</code></pre>';
      return html;
    };
    const run = () => { ctl.querySelector('#dmd-prev').innerHTML = md(Kit.val('dmd-t')); };
    ctl.querySelector('#dmd-t').addEventListener('input', run);
    ctl.querySelector('#dmd-dl').onclick = () => {
      const body = md(Kit.val('dmd-t'));
      Kit.download(new Blob([`<!doctype html><html dir="${ar ? 'rtl' : 'ltr'}"><meta charset="utf-8"><body style="font-family:sans-serif;max-width:700px;margin:auto;padding:20px">${body}</body>`], { type: 'text/html' }), 'mindox-markdown.html');
    };
    run();
  }
});
