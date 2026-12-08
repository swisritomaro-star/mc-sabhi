/* MINDOX - جدول الضرب */
ToolRegistry.register('edu-times-table', {
  render(c) {
    const ar = I18n.lang === 'ar';
    const ctl = document.createElement('div');
    ctl.className = 'tool-body';
    ctl.innerHTML = `
      ${Kit.num('ett-n', ar ? 'الرقم' : 'Number', '7', 'min="1" max="999"')}
      ${Kit.num('ett-up', ar ? 'حتى' : 'Up to', '12', 'min="5" max="100"')}
      ${Kit.btn('ett-go', I18n.t('run'))}
      <div id="ett-res"></div>`;
    c.appendChild(ctl);
    ctl.querySelector('#ett-go').onclick = () => {
      const n = Kit.numVal('ett-n') || 7, up = Math.min(100, Kit.numVal('ett-up') || 12);
      Kit.showOut('ett-res', `<div class="kout glass" dir="ltr">` +
        Array.from({ length: up }, (_, i) =>
          `<div class="kstat"><span>${n} × ${i + 1}</span><b>${n * (i + 1)}</b></div>`).join('') + `</div>`);
    };
  }
});
