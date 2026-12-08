/* MINDOX - اختبار لوحة المفاتيح */
ToolRegistry.register('dev-keyboard-test', {
  render(c) {
    const ar = I18n.lang === 'ar';
    const ctl = document.createElement('div');
    ctl.className = 'tool-body';
    ctl.innerHTML = `
      <input class="input" id="dkb-i" placeholder="${ar ? 'اضغط أي زر هنا' : 'Press any key here'}" autocomplete="off">
      <div class="kout glass">
        <div class="kstat"><span>key</span><b id="dkb-k">—</b></div>
        <div class="kstat"><span>code</span><b id="dkb-c">—</b></div>
        <div class="kstat"><span>keyCode</span><b id="dkb-kc">—</b></div>
        <div class="kstat"><span>${ar ? 'المفاتيح المضغوطة' : 'Keys pressed'}</span><b id="dkb-n">0</b></div>
      </div>`;
    c.appendChild(ctl);
    let n = 0;
    ctl.querySelector('#dkb-i').addEventListener('keydown', e => {
      ctl.querySelector('#dkb-k').textContent = e.key;
      ctl.querySelector('#dkb-c').textContent = e.code;
      ctl.querySelector('#dkb-kc').textContent = e.keyCode;
      ctl.querySelector('#dkb-n').textContent = ++n;
    });
  }
});
