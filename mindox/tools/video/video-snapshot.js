/* MINDOX - لقطة من الفيديو */
ToolRegistry.register('video-snapshot', {
  render(c) {
    const ar = I18n.lang === 'ar';
    const ctl = document.createElement('div');
    ctl.className = 'tool-body';
    ctl.innerHTML = `
      <div class="drop" id="vs-drop">🎬 ${ar ? 'اضغط لاختيار فيديو' : 'Tap to pick a video'}</div>
      <video id="vs-v" class="kvideo" controls playsinline hidden></video>
      ${Kit.num('vs-t', ar ? 'الزمن (ثانية)' : 'Time (s)', '0', 'min="0" step="0.1"')}
      ${Kit.btn('vs-go', '📸 ' + (ar ? 'التقط' : 'Capture'))}
      <div id="vs-res"></div>`;
    c.appendChild(ctl);
    const v = ctl.querySelector('#vs-v');
    let name = 'video';
    ctl.querySelector('#vs-drop').onclick = async () => {
      const files = await Kit.openFiles('video/*', false);
      if (!files.length) return;
      name = files[0].name.replace(/\.[^.]+$/, '');
      v.src = URL.createObjectURL(files[0]);
      v.hidden = false;
    };
    ctl.querySelector('#vs-go').onclick = async () => {
      if (!v.src) return Kit.err('vs-res', ar ? 'اختر فيديو أولاً' : 'Pick a video first');
      const t = Kit.numVal('vs-t') || 0;
      v.currentTime = t;
      await new Promise(r => { v.onseeked = r; });
      const cv = document.createElement('canvas');
      cv.width = v.videoWidth; cv.height = v.videoHeight;
      cv.getContext('2d').drawImage(v, 0, 0);
      const out = await ImgKit.showResult(cv, null, `${name}-${t.toFixed(1)}s.png`, 'image/png');
      const res = document.getElementById('vs-res');
      res.innerHTML = '';
      res.appendChild(out);
    };
  }
});
