/* MINDOX - تغيير مستوى الصوت */
ToolRegistry.register('audio-volume', {
  render(c) {
    const ar = I18n.lang === 'ar';
    let buf = null, name = 'audio';
    AvKit.picker(c, 'audio', async f => {
      name = f.name.replace(/\.[^.]+$/, '');
      try { buf = await AvKit.decode(f); } catch (e) { return Kit.err('av-res', ar ? 'تعذّر فك ترميز الملف' : 'Could not decode the file'); }
      App.toast('✓ ' + AvKit.fmtTime(buf.duration));
    });
    const ctl = document.createElement('div');
    ctl.className = 'tool-body';
    ctl.innerHTML = `
      ${Kit.field(ar ? 'مستوى الصوت %' : 'Volume %', '<input type="range" id="av-g" min="10" max="400" value="150" style="width:100%"><div style="text-align:center;font-size:13px;color:var(--text-dim)"><b id="av-gv" style="color:var(--accent2)">150%</b></div>')}
      ${Kit.btn('av-go', I18n.t('run'))}
      <div id="av-res"></div>`;
    c.appendChild(ctl);
    ctl.querySelector('#av-g').addEventListener('input', e => { ctl.querySelector('#av-gv').textContent = e.target.value + '%'; });
    ctl.querySelector('#av-go').onclick = () => {
      if (!buf) return Kit.err('av-res', ar ? 'اختر ملفاً أولاً' : 'Pick a file first');
      const g = (+ctl.querySelector('#av-g').value || 100) / 100;
      const blob = AvKit.wav(AvKit.gain(buf, g));
      const res = document.getElementById('av-res');
      res.innerHTML = '';
      res.appendChild(AvKit.showAudio(blob, `${name}-vol${Math.round(g * 100)}.wav`));
    };
  }
});
