/* MINDOX - محرر JavaScript مع تشغيل والتقاط console */
ToolRegistry.register('dev-js-editor', {
  render(c) {
    const ar = I18n.lang === 'ar';
    const ctl = document.createElement('div');
    ctl.className = 'tool-body';
    ctl.innerHTML = `
      ${Kit.area('dje-t', 'JavaScript', 10, '')}
      <div class="krow">
        ${Kit.btn('dje-run', '▶ ' + (ar ? 'شغّل' : 'Run'))}
        ${Kit.btn('dje-dl', '⬇ ' + I18n.t('download'), 'ghost')}
      </div>
      <div id="dje-res"></div>`;
    c.appendChild(ctl);
    ctl.querySelector('#dje-t').value = '// ' + (ar ? 'اكتب كوداً وشغّله' : 'Write code and run it') + '\nconst nums = [1, 2, 3, 4, 5];\nconsole.log("sum =", nums.reduce((a, b) => a + b, 0));\n';
    ctl.querySelector('#dje-run').onclick = () => {
      const logs = [];
      const fake = { log: (...a) => logs.push(a.map(x => typeof x === 'object' ? JSON.stringify(x) : String(x)).join(' ')),
        warn: (...a) => logs.push('⚠ ' + a.join(' ')), error: (...a) => logs.push('✗ ' + a.join(' ')) };
      try {
        const fn = new Function('console', '"use strict";\n' + Kit.val('dje-t'));
        fn(fake);
        Kit.showOut('dje-res', `<div class="kout glass" dir="ltr">${logs.length ? logs.map(l => `<div>${Kit.esc(l)}</div>`).join('') : '<div style="opacity:.6">(no output)</div>'}</div>`);
      } catch (e) {
        Kit.showOut('dje-res', `<div class="kout glass" dir="ltr">${logs.map(l => `<div>${Kit.esc(l)}</div>`).join('')}<div style="color:#f87171">✗ ${Kit.esc(e.message)}</div></div>`);
      }
    };
    ctl.querySelector('#dje-dl').onclick = () =>
      Kit.download(new Blob([Kit.val('dje-t')], { type: 'text/javascript' }), 'mindox-script.js');
  }
});
