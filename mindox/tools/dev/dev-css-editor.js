/* MINDOX - محرر CSS مع معاينة مباشرة على صفحة تجريبية */
ToolRegistry.register('dev-css-editor', {
  render(c) {
    const ar = I18n.lang === 'ar';
    const ctl = document.createElement('div');
    ctl.className = 'tool-body';
    const sample = `<h1>MINDOX</h1><p>Sample paragraph — نص تجريبي</p><button class="btn">Button</button><div class="box" style="padding:14px;border:2px solid #999;border-radius:8px;margin-top:8px">Box</div>`;
    ctl.innerHTML = `
      ${Kit.area('dce-t', 'CSS', 10, '')}
      <div class="krow">
        ${Kit.btn('dce-run', '▶ ' + (ar ? 'طبّق' : 'Apply'))}
        ${Kit.btn('dce-dl', '⬇ ' + I18n.t('download'), 'ghost')}
      </div>
      <div id="dce-frame"></div>`;
    c.appendChild(ctl);
    ctl.querySelector('#dce-t').value = 'body { font-family: sans-serif; background: #0b1220; color: #e2e8f0; padding: 16px; }\nh1 { color: #38bdf8; }\n.box { border-color: #38bdf8 !important; }';
    const show = () => {
      const f = ctl.querySelector('#dce-frame');
      f.innerHTML = '';
      const ifr = document.createElement('iframe');
      ifr.style.cssText = 'width:100%;height:280px;border:1px solid rgba(255,255,255,.15);border-radius:12px;background:#fff';
      ifr.sandbox = 'allow-same-origin';
      f.appendChild(ifr);
      ifr.srcdoc = `<style>${Kit.val('dce-t')}</style>${sample}`;
    };
    ctl.querySelector('#dce-run').onclick = show;
    ctl.querySelector('#dce-dl').onclick = () =>
      Kit.download(new Blob([Kit.val('dce-t')], { type: 'text/css' }), 'mindox-style.css');
    show();
  }
});
