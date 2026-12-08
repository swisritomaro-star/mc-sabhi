/* MINDOX - ترميز وفك ترميز URL و Base64 */
ToolRegistry.register('dev-url-codec', {
  render(c) {
    const ar = I18n.lang === 'ar';
    const ctl = document.createElement('div');
    ctl.className = 'tool-body';
    ctl.innerHTML = `
      ${Kit.area('duc-t', ar ? 'النص' : 'Text', 5, '')}
      <div class="krow">
        ${Kit.btn('duc-e', 'encodeURIComponent')}
        ${Kit.btn('duc-d', 'decodeURIComponent', 'ghost')}
        ${Kit.btn('duc-b64e', 'Base64 ←', 'ghost')}
        ${Kit.btn('duc-b64d', 'Base64 →', 'ghost')}
      </div>
      <div id="duc-res"></div>`;
    c.appendChild(ctl);
    ctl.querySelector('#duc-t').value = "https://example.com/?q=مرحبا بالعالم";
    const run = fn => {
      const t = Kit.val('duc-t');
      if (!t) return;
      try {
        const out = fn(t);
        Kit.showOut('duc-res', `<div class="kout glass"><pre dir="ltr" style="white-space:pre-wrap;word-break:break-all;margin:0">${Kit.esc(out)}</pre>
          <div class="krow">${Kit.btn('duc-cp', '📋 ' + I18n.t('copy'))}</div></div>`);
        ctl.querySelector('#duc-cp').onclick = e => Kit.copyText(out, e.target);
      } catch (e) { Kit.err('duc-res', (ar ? 'تعذّر: ' : 'Failed: ') + e.message); }
    };
    ctl.querySelector('#duc-e').onclick = () => run(encodeURIComponent);
    ctl.querySelector('#duc-d').onclick = () => run(decodeURIComponent);
    ctl.querySelector('#duc-b64e').onclick = () => run(t => btoa(unescape(encodeURIComponent(t))));
    ctl.querySelector('#duc-b64d').onclick = () => run(t => decodeURIComponent(escape(atob(t))));
  }
});
