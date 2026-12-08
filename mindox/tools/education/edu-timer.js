/* MINDOX - مؤقت دراسة (بومودورو) */
ToolRegistry.register('edu-timer', {
  render(c) {
    const ar = I18n.lang === 'ar';
    let timer = null, left = 0, phase = 'work';
    Kit.onTeardown(() => { if (timer) clearInterval(timer); });
    const ctl = document.createElement('div');
    ctl.className = 'tool-body';
    ctl.innerHTML = `
      <div class="kgrid2">
        ${Kit.num('etm-w', ar ? 'عمل (د)' : 'Work (min)', '25', 'min="1" max="120"')}
        ${Kit.num('etm-b', ar ? 'راحة (د)' : 'Break (min)', '5', 'min="1" max="60"')}
      </div>
      <div class="krow">${Kit.btn('etm-start', '▶ ' + (ar ? 'ابدأ' : 'Start'))}${Kit.btn('etm-stop', '⏹', 'ghost')}</div>
      <div style="text-align:center;font-size:3em;margin:16px" id="etm-disp">25:00</div>
      <div class="kstat"><span>${ar ? 'المرحلة' : 'Phase'}</span><b id="etm-phase">—</b></div>
      <div class="kstat"><span>${ar ? 'دورات مكتملة' : 'Cycles'}</span><b id="etm-cycles">0</b></div>`;
    c.appendChild(ctl);
    let cycles = 0;
    const disp = () => {
      ctl.querySelector('#etm-disp').textContent = `${Math.floor(left / 60)}:${String(left % 60).padStart(2, '0')}`;
      ctl.querySelector('#etm-phase').textContent = phase === 'work' ? (ar ? '📚 عمل' : '📚 Work') : (ar ? '☕ راحة' : '☕ Break');
    };
    const beep = () => {
      try {
        const ac = new (window.AudioContext || window.webkitAudioContext)();
        const o = ac.createOscillator();
        o.frequency.value = 880;
        o.connect(ac.destination);
        o.start();
        setTimeout(() => { o.stop(); ac.close(); }, 400);
      } catch (e) {}
    };
    const startPhase = ph => {
      phase = ph;
      left = (ph === 'work' ? (Kit.numVal('etm-w') || 25) : (Kit.numVal('etm-b') || 5)) * 60;
      disp();
    };
    ctl.querySelector('#etm-start').onclick = () => {
      if (timer) clearInterval(timer);
      startPhase('work');
      timer = setInterval(() => {
        if (!ctl.isConnected) { clearInterval(timer); return; }
        left--;
        if (left <= 0) {
          beep();
          if (navigator.vibrate) navigator.vibrate(300);
          if (phase === 'work') { cycles++; ctl.querySelector('#etm-cycles').textContent = cycles; startPhase('break'); }
          else startPhase('work');
        }
        disp();
      }, 1000);
    };
    ctl.querySelector('#etm-stop').onclick = () => { if (timer) clearInterval(timer); timer = null; };
  }
});
