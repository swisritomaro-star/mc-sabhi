/* MINDOX - تدريب كتابة: اكتب النص المعروض بسرعة ودقة */
ToolRegistry.register('edu-practice', {
  render(c) {
    const ar = I18n.lang === 'ar';
    const SENTS = ar
      ? ['العلم في الصغر كالنقش على الحجر', 'من جد وجد ومن زرع حصد', 'الوقت كالسيف إن لم تقطعه قطعك', 'خير الكلام ما قل ودل', 'الصبر مفتاح الفرج']
      : ['practice makes perfect', 'the quick brown fox jumps over the lazy dog', 'time is the best teacher', 'knowledge is power'];
    const ctl = document.createElement('div');
    ctl.className = 'tool-body';
    ctl.innerHTML = `
      ${Kit.btn('epr-start', '▶ ' + (ar ? 'جملة جديدة' : 'New sentence'))}
      <div id="epr-target" style="font-size:1.2em;margin:12px 0;text-align:center"></div>
      <input class="input" id="epr-in" placeholder="${ar ? 'اكتب هنا' : 'Type here'}" autocomplete="off">
      <div id="epr-res"></div>`;
    c.appendChild(ctl);
    let target = '', t0 = 0;
    ctl.querySelector('#epr-start').onclick = () => {
      target = SENTS[Math.floor(Math.random() * SENTS.length)];
      ctl.querySelector('#epr-target').textContent = target;
      ctl.querySelector('#epr-in').value = '';
      ctl.querySelector('#epr-res').innerHTML = '';
      ctl.querySelector('#epr-in').focus();
      t0 = Date.now();
    };
    ctl.querySelector('#epr-in').oninput = e => {
      if (!target) return;
      if (e.target.value === target) {
        const secs = (Date.now() - t0) / 1000;
        const wpm = Math.round(target.split(' ').length / secs * 60);
        Kit.showOut('epr-res', `<div class="kout glass">
          <div class="kstat"><span>${ar ? 'الوقت' : 'Time'}</span><b>${secs.toFixed(1)}s</b></div>
          <div class="kstat"><span>${ar ? 'كلمة/دقيقة' : 'WPM'}</span><b>${wpm}</b></div></div>`);
        target = '';
      }
    };
  }
});
