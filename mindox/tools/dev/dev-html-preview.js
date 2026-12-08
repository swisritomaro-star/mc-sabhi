/* MINDOX - معاينة صفحة HTML كاملة داخل إطار آمن */
ToolRegistry.register('dev-html-preview', {
  render(c) {
    const ar = I18n.lang === 'ar';
    const ctl = document.createElement('div');
    ctl.className = 'tool-body';
    ctl.innerHTML = `
      ${Kit.area('dhp-t', 'HTML', 8, '<!doctype html>\n<html>\n<body style="font-family:sans-serif;background:#111;color:#eee">\n<h1>Preview</h1>\n</body>\n</html>')}
      ${Kit.btn('dhp-run', '▶ ' + (ar ? 'معاينة' : 'Preview'))}
      <div id="dhp-frame"></div>`;
    c.appendChild(ctl);
    ctl.querySelector('#dhp-t').value = "<!doctype html>\n<html>\n<body style=\"font-family:sans-serif;background:#111;color:#eee\">\n<h1>Preview</h1>\n</body>\n</html>";
    ctl.querySelector('#dhp-run').onclick = () => {
      const f = ctl.querySelector('#dhp-frame');
      f.innerHTML = '';
      const ifr = document.createElement('iframe');
      ifr.style.cssText = 'width:100%;height:400px;border:1px solid rgba(255,255,255,.15);border-radius:12px;background:#fff';
      ifr.sandbox = 'allow-same-origin';
      f.appendChild(ifr);
      ifr.srcdoc = Kit.val('dhp-t');
    };
  }
});
