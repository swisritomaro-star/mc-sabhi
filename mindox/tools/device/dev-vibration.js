/* MINDOX - اختبار الاهتزاز بأنماط مختلفة */
ToolRegistry.register('dev-vibration', {
  render(c) {
    const ar = I18n.lang === 'ar';
    const ctl = document.createElement('div');
    ctl.className = 'tool-body';
    const patterns = [
      [[200], ar ? 'قصير' : 'Short'],
      [[500], ar ? 'طويل' : 'Long'],
      [[100, 100, 100], ar ? 'مزدوج' : 'Double'],
      [[100, 50, 100, 50, 300], ar ? 'متصاعد' : 'Rising'],
      [[400, 100, 400], 'SOS'],
      [[50, 50, 50, 50, 50, 50, 50, 50], ar ? 'نبضات' : 'Pulses']
    ];
    ctl.innerHTML = ('vibrate' in navigator)
      ? `<div class="krow" style="flex-wrap:wrap">` +
        patterns.map((p, i) => `<button class="btn ghost" data-i="${i}">${p[1]}</button>`).join('') +
        `</div><div class="krow">${Kit.btn('dvb-stop', '⏹ ' + (ar ? 'إيقاف' : 'Stop'), 'ghost')}</div><div id="dvb-res"></div>`
      : `<div class="kerr">⚠️ ${ar ? 'الاهتزاز غير مدعوم على هذا الجهاز' : 'Vibration not supported on this device'}</div>`;
    c.appendChild(ctl);
    ctl.querySelectorAll('button[data-i]').forEach(b => {
      b.onclick = () => {
        navigator.vibrate(patterns[+b.dataset.i][0]);
        Kit.showOut('dvb-res', `<div class="kbadge">📳 ${patterns[+b.dataset.i][1]}</div>`);
      };
    });
    const st = ctl.querySelector('#dvb-stop');
    if (st) st.onclick = () => navigator.vibrate(0);
  }
});
