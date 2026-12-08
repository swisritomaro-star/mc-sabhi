/* MINDOX - تنسيق JSON (تجميل/ضغط) */
ToolRegistry.register('dev-json-format', {
  render(c) {
    const ar = I18n.lang === 'ar';
    const ctl = document.createElement('div');
    ctl.className = 'tool-body';
    ctl.innerHTML = `
      ${Kit.area('djf-t', 'JSON', 10, '')}
      <div class="krow">
        ${Kit.btn('djf-b2', '{} 2')}
        ${Kit.btn('djf-b4', '{} 4')}
        ${Kit.btn('djf-min', ar ? 'ضغط' : 'Minify', 'ghost')}
      </div>
      <div id="djf-res"></div>`;
    c.appendChild(ctl);
    ctl.querySelector('#djf-t').value = "{\"a\":1,\"b\":[1,2,3],\"c\":{\"d\":true}}";
    const fmt = ind => {
      try {
        const j = JSON.parse(Kit.val('djf-t'));
        const out = JSON.stringify(j, null, ind);
        Kit.showOut('djf-res', `<div class="kout glass"><pre dir="ltr" style="white-space:pre-wrap;word-break:break-all;margin:0;max-height:320px;overflow:auto">${Kit.esc(out)}</pre>
          <div class="krow">${Kit.btn('djf-cp', '📋 ' + I18n.t('copy'))}${Kit.btn('djf-dl', '⬇ ' + I18n.t('download'), 'ghost')}</div></div>`);
        ctl.querySelector('#djf-cp').onclick = e => Kit.copyText(out, e.target);
        ctl.querySelector('#djf-dl').onclick = () => Kit.download(new Blob([out], { type: 'application/json' }), 'mindox.json');
      } catch (e) { Kit.err('djf-res', (ar ? 'JSON غير صحيح: ' : 'Invalid JSON: ') + e.message); }
    };
    ctl.querySelector('#djf-b2').onclick = () => fmt(2);
    ctl.querySelector('#djf-b4').onclick = () => fmt(4);
    ctl.querySelector('#djf-min').onclick = () => fmt(0);
  }
});
