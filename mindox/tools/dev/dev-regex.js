/* MINDOX - مختبر Regex مع إبراز المطابقات والمجموعات */
ToolRegistry.register('dev-regex', {
  render(c) {
    const ar = I18n.lang === 'ar';
    const ctl = document.createElement('div');
    ctl.className = 'tool-body';
    ctl.innerHTML = `
      ${Kit.txt('drx-p', 'Pattern', '\\b\\w+@\\w+\\.\\w+\\b', 'dir="ltr"')}
      ${Kit.txt('drx-f', 'Flags', 'g', 'dir="ltr" maxlength="6"')}
      ${Kit.area('drx-t', ar ? 'النص' : 'Text', 6, '')}
      <div id="drx-res"></div>`;
    c.appendChild(ctl);
    ctl.querySelector('#drx-t').value = "contact: hello@mindox.app or admin@example.com";
    const run = () => {
      const res = ctl.querySelector('#drx-res');
      const pat = Kit.val('drx-p'), text = Kit.val('drx-t');
      if (!pat || !text) { res.innerHTML = ''; return; }
      try {
        const re = new RegExp(pat, Kit.val('drx-f').replace(/[^dgimsuy]/g, ''));
        const matches = [];
        let hi = '', last = 0, m;
        if (re.global) {
          while ((m = re.exec(text)) && matches.length < 200) {
            matches.push(m);
            hi += Kit.esc(text.slice(last, m.index)) + '<mark>' + Kit.esc(m[0]) + '</mark>';
            last = m.index + m[0].length;
            if (m[0] === '') re.lastIndex++;
          }
        } else if ((m = re.exec(text))) {
          matches.push(m);
          hi += Kit.esc(text.slice(0, m.index)) + '<mark>' + Kit.esc(m[0]) + '</mark>';
          last = m.index + m[0].length;
        }
        hi += Kit.esc(text.slice(last));
        res.innerHTML = `<div class="kout glass">
          <div class="kstat"><span>${ar ? 'المطابقات' : 'Matches'}</span><b dir="ltr">${matches.length}</b></div>
          <div dir="ltr" style="white-space:pre-wrap;word-break:break-all;font-size:.9em">${hi}</div>
          ${matches.slice(0, 10).map((m2, i) => `<div class="kstat"><span dir="ltr">#${i + 1}</span><b dir="ltr" style="font-weight:400">${Kit.esc(m2[0])}${m2.length > 1 ? ' · ' + m2.slice(1).map(g => '(' + Kit.esc(g ?? '∅') + ')').join(' ') : ''}</b></div>`).join('')}
          ${matches.length > 10 ? `<div class="klabel">… ${matches.length - 10} more</div>` : ''}</div>`;
      } catch (e) {
        res.innerHTML = `<div class="kout glass"><div class="kerr">⚠️ ${Kit.esc(e.message)}</div></div>`;
      }
    };
    ctl.querySelectorAll('input,textarea').forEach(el => el.addEventListener('input', run));
    run();
  }
});
