/* MINDOX - استخراج الصوت من الفيديو */
(function () {
  const tool = {
  render(c) {
    const ar = I18n.lang === 'ar';
    AvKit.picker(c, 'video', async f => {
      const res = document.getElementById('v2a-res');
      res.innerHTML = `<div class="kprog"><i style="width:50%"></i></div>`;
      try {
        const buf = await AvKit.decode(f);
        const blob = AvKit.wav(buf);
        res.innerHTML = '';
        res.appendChild(AvKit.showAudio(blob, f.name.replace(/\.[^.]+$/, '') + '.wav'));
      } catch (e) { Kit.err('v2a-res', ar ? 'تعذّر استخراج الصوت — ربما لا يوجد مسار صوتي' : 'Could not extract audio — maybe no audio track'); }
    });
    const ctl = document.createElement('div');
    ctl.className = 'tool-body';
    ctl.innerHTML = `<div id="v2a-res"></div>`;
    c.appendChild(ctl);
  }
  };
  window.Video2AudioTool = tool;
  ToolRegistry.register('video2audio', tool);
})();
