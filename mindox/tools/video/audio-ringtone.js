/* MINDOX - صنع نغمة رنين (قص + تلاشي) */
ToolRegistry.register('audio-ringtone', {
  render(c) {
    const ar = I18n.lang === 'ar';
    let buf = null, name = 'ringtone';
    AvKit.picker(c, 'audio', async f => {
      name = f.name.replace(/\.[^.]+$/, '');
      try { buf = await AvKit.decode(f); } catch (e) { return Kit.err('rng-res', ar ? 'تعذّر فك ترميز الملف' : 'Could not decode the file'); }
      document.getElementById('rng-a').value = '0';
      document.getElementById('rng-b').value = Math.min(30, buf.duration).toFixed(1);
      App.toast('✓ ' + AvKit.fmtTime(buf.duration));
    });
    const ctl = document.createElement('div');
    ctl.className = 'tool-body';
    ctl.innerHTML = `
      ${AvKit.cutFields('rng', 30, ar)}
      <label class="chip"><input type="checkbox" id="rng-fade" checked> ${ar ? 'تلاشي في البداية والنهاية' : 'Fade in & out'}</label>
      ${Kit.btn('rng-go', I18n.t('run'))}
      <div id="rng-res"></div>`;
    c.appendChild(ctl);
    ctl.querySelector('#rng-fade').parentElement.style.width = 'fit-content';
    ctl.querySelector('#rng-go').onclick = () => {
      if (!buf) return Kit.err('rng-res', ar ? 'اختر ملفاً أولاً' : 'Pick a file first');
      const a = Kit.numVal('rng-a') || 0, b = Kit.numVal('rng-b');
      if (!b || b <= a) return Kit.err('rng-res', ar ? 'أدخل مجالاً صحيحاً' : 'Enter a valid range');
      let out = AvKit.slice(buf, a, b);
      if (document.getElementById('rng-fade').checked) out = AvKit.fade(out, 1.5, 2.5);
      const blob = AvKit.wav(out);
      const res = document.getElementById('rng-res');
      res.innerHTML = '';
      res.appendChild(AvKit.showAudio(blob, `${name}-ringtone.wav`));
    };
  }
});
