/* MINDOX - تحويل الصوت إلى WAV */
ToolRegistry.register('audio-convert', {
  render(c) {
    const ar = I18n.lang === 'ar';
    let buf = null, name = 'audio';
    AvKit.picker(c, 'audio', async f => {
      name = f.name.replace(/\.[^.]+$/, '');
      try {
        buf = await AvKit.decode(f);
        const blob = AvKit.wav(buf);
        const res = document.getElementById('acv-res');
        res.innerHTML = '';
        res.appendChild(AvKit.showAudio(blob, `${name}.wav`));
      } catch (e) { Kit.err('acv-res', ar ? 'تعذّر فك ترميز الملف' : 'Could not decode the file'); }
    });
    const ctl = document.createElement('div');
    ctl.className = 'tool-body';
    ctl.innerHTML = `<div id="acv-res"></div>`;
    c.appendChild(ctl);
  }
});
