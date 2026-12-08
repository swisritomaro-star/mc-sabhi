/* MINDOX - دمج ملفات صوتية */
ToolRegistry.register('audio-merge', {
  render(c) {
    const ar = I18n.lang === 'ar';
    const ctl = document.createElement('div');
    ctl.className = 'tool-body';
    ctl.innerHTML = `
      <div class="drop" id="am-drop">🎵 ${ar ? 'اضغط لاختيار ملفات (بالترتيب)' : 'Tap to pick files (in order)'}</div>
      <div id="am-list"></div>
      ${Kit.btn('am-go', I18n.t('run'))}
      <div id="am-res"></div>`;
    c.appendChild(ctl);
    let files = [];
    ctl.querySelector('#am-drop').onclick = async () => {
      files = await Kit.openFiles('audio/*', true);
      const list = document.getElementById('am-list');
      list.innerHTML = files.map(f => `<div class="kout glass"><div class="kstat"><span>${Kit.esc(f.name)}</span><b>${Kit.fmtBytes(f.size)}</b></div></div>`).join('');
    };
    ctl.querySelector('#am-go').onclick = async () => {
      if (files.length < 2) return Kit.err('am-res', ar ? 'اختر ملفين على الأقل' : 'Pick at least two files');
      const res = document.getElementById('am-res');
      res.innerHTML = `<div class="kprog"><i style="width:40%"></i></div>`;
      try {
        const bufs = [];
        for (const f of files) bufs.push(await AvKit.decode(f));
        const blob = AvKit.wav(AvKit.merge(bufs));
        res.innerHTML = '';
        res.appendChild(AvKit.showAudio(blob, 'mindox-merged.wav'));
      } catch (e) { Kit.err('am-res', ar ? 'تعذّر فك ترميز أحد الملفات' : 'Could not decode one of the files'); }
    };
  }
});
