/* MINDOX - اختبار الصوت: نغمة اختبارية بقناة وتردد */
ToolRegistry.register('dev-audio-test', {
  render(c) {
    const ar = I18n.lang === 'ar';
    let ac = null, osc = null, pan = null;
    Kit.onTeardown(() => { try { osc && osc.stop(); } catch (e) {} try { ac && ac.close(); } catch (e) {} });
    const ctl = document.createElement('div');
    ctl.className = 'tool-body';
    ctl.innerHTML = `
      ${Kit.sel('dat-f', ar ? 'التردد' : 'Frequency', [['220', '220 Hz'], ['440', '440 Hz'], ['1000', '1 kHz'], ['5000', '5 kHz'], ['10000', '10 kHz'], ['15000', '15 kHz']], '440')}
      ${Kit.sel('dat-ch', ar ? 'القناة' : 'Channel', [['0', ar ? 'الكل' : 'Both'], ['-1', ar ? 'يسار' : 'Left'], ['1', ar ? 'يمين' : 'Right']], '0')}
      <div class="krow">${Kit.btn('dat-play', '▶ ' + (ar ? 'تشغيل' : 'Play'))}${Kit.btn('dat-stop', '⏹ ' + (ar ? 'إيقاف' : 'Stop'), 'ghost')}</div>
      <div id="dat-res"></div>`;
    c.appendChild(ctl);
    const stop = () => { try { osc && osc.stop(); } catch (e) {} osc = null; };
    ctl.querySelector('#dat-play').onclick = async () => {
      stop();
      try {
        if (!ac) ac = new (window.AudioContext || window.webkitAudioContext)();
        await ac.resume();
        osc = ac.createOscillator();
        osc.frequency.value = +Kit.val('dat-f');
        pan = ac.createStereoPanner ? ac.createStereoPanner() : null;
        if (pan) { pan.pan.value = +Kit.val('dat-ch'); osc.connect(pan).connect(ac.destination); }
        else osc.connect(ac.destination);
        osc.start();
        Kit.showOut('dat-res', `<div class="kbadge">▶ ${Kit.val('dat-f')} Hz</div>`);
      } catch (e) { Kit.err('dat-res', ar ? 'تعذّر تشغيل الصوت' : 'Could not play audio'); }
    };
    ctl.querySelector('#dat-stop').onclick = () => { stop(); ctl.querySelector('#dat-res').innerHTML = ''; };
  }
});
