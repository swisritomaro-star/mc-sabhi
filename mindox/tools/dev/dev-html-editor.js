/* MINDOX - محرر HTML بمعاينة حية فورية */
ToolRegistry.register('dev-html-editor', {
  render(c) {
    const ar = I18n.lang === 'ar';
    const ctl = document.createElement('div');
    ctl.className = 'tool-body';
    ctl.innerHTML = `
      ${Kit.area('dhe-t', 'HTML', 10, '<h1>مرحبا</h1>\n<p style="color:teal">MINDOX</p>')}
      <div class="krow">
        ${Kit.btn('dhe-run', '▶ ' + (ar ? 'معاينة' : 'Preview'))}
        ${Kit.btn('dhe-dl', '⬇ ' + I18n.t('download'), 'ghost')}
      </div>
      <div id="dhe-frame"></div>`;
    c.appendChild(ctl);
    ctl.querySelector('#dhe-t').value = '<h1 style="font-family:sans-serif">MINDOX</h1>\n<p style="color:#38bdf8">' + (ar ? 'مرحباً بالعالم' : 'Hello world') + '</p>';
    const show = () => {
      const f = ctl.querySelector('#dhe-frame');
      f.innerHTML = '';
      const ifr = document.createElement('iframe');
      ifr.style.cssText = 'width:100%;height:280px;border:1px solid rgba(255,255,255,.15);border-radius:12px;background:#fff';
      ifr.sandbox = 'allow-same-origin';
      f.appendChild(ifr);
      ifr.srcdoc = Kit.val('dhe-t');
    };
    ctl.querySelector('#dhe-run').onclick = show;
    ctl.querySelector('#dhe-dl').onclick = () =>
      Kit.download(new Blob([Kit.val('dhe-t')], { type: 'text/html' }), 'mindox-page.html');
    show();
  }
});
