/* MINDOX - قص الصوت */
ToolRegistry.register('audio-cut', {
  render(c) {
    const ar = I18n.lang === 'ar';
    let buf = null, name = 'audio';
    AvKit.picker(c, 'audio', async f => {
      name = f.name.replace(/\.[^.]+$/, '');
      try { buf = await AvKit.decode(f); } catch (e) { return Kit.err('ac-res', ar ? 'تعذّر فك ترميز الملف' : 'Could not decode the file'); }
      document.getElementById('ac-b').value = buf.duration.toFixed(1);
      const dur = document.getElementById('ac-dur');
      if (dur) dur.textContent = (ar ? 'المدة: ' : 'Duration: ') + AvKit.fmtTime(buf.duration);
      Kit.showOut('ac-res', `<div class="kbadge">✓ ${AvKit.fmtTime(buf.duration)}</div>`);
    });
    const ctl = document.createElement('div');
    ctl.className = 'tool-body';
    ctl.innerHTML = `
      <div class="klabel" id="ac-dur"></div>
      ${AvKit.cutFields('ac', 0, ar)}
      ${Kit.btn('ac-go', I18n.t('run'))}
      <div id="ac-res"></div>`;
    c.appendChild(ctl);
    ctl.querySelector('#ac-go').onclick = () => {
      if (!buf) return Kit.err('ac-res', ar ? 'اختر ملفاً أولاً' : 'Pick a file first');
      const a = Kit.numVal('ac-a') || 0, b = Kit.numVal('ac-b');
      if (!b || b <= a) return Kit.err('ac-res', ar ? 'أدخل مجالاً صحيحاً' : 'Enter a valid range');
      const out = AvKit.slice(buf, a, b);
      const blob = AvKit.wav(out);
      const res = document.getElementById('ac-res');
      res.innerHTML = '';
      res.appendChild(AvKit.showAudio(blob, `${name}-${a.toFixed(1)}-${b.toFixed(1)}.wav`));
    };
  }
});
