/* MINDOX - مولّد رمز PIN عشوائي */
ToolRegistry.register('sec-pin', {
  render(c) {
    const ar = I18n.lang === 'ar';
    const ctl = document.createElement('div');
    ctl.className = 'tool-body';
    ctl.innerHTML = `
      ${Kit.sel('spin-len', ar ? 'عدد الأرقام' : 'Digits', [['4', '4'], ['6', '6'], ['8', '8'], ['12', '12']], '6')}
      ${Kit.btn('spin-go', '🎲 ' + (ar ? 'ولّد' : 'Generate'))}
      <div id="spin-res"></div>`;
    c.appendChild(ctl);
    ctl.querySelector('#spin-go').onclick = () => {
      const n = parseInt(Kit.val('spin-len'), 10) || 6;
      const rnd = new Uint32Array(n);
      crypto.getRandomValues(rnd);
      let pin = '';
      for (let i = 0; i < n; i++) pin += rnd[i] % 10;
      const res = ctl.querySelector('#spin-res');
      res.innerHTML = '';
      const box = document.createElement('div');
      box.className = 'kout glass';
      box.innerHTML = `<div class="kstat"><span>PIN</span><b style="font-size:1.6em;letter-spacing:.2em">${pin}</b></div>
        <div class="krow">${Kit.btn('spin-cp', '📋 ' + I18n.t('copy'))}</div>`;
      box.querySelector('#spin-cp').onclick = e => Kit.copyText(pin, e.target);
      res.appendChild(box);
    };
  }
});
