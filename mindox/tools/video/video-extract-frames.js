/* MINDOX - استخراج إطارات الفيديو كصور (ZIP) */
ToolRegistry.register('video-extract-frames', {
  render(c) {
    const ar = I18n.lang === 'ar';
    const ctl = document.createElement('div');
    ctl.className = 'tool-body';
    ctl.innerHTML = `
      <div class="drop" id="vf-drop">🎬 ${ar ? 'اضغط لاختيار فيديو' : 'Tap to pick a video'}</div>
      ${Kit.num('vf-n', ar ? 'عدد الإطارات' : 'Frame count', '10', 'min="1" max="100"')}
      ${Kit.btn('vf-go', I18n.t('run'))}
      <div id="vf-prog"></div><div id="vf-res"></div>`;
    c.appendChild(ctl);
    const v = document.createElement('video');
    v.muted = true; v.playsInline = true;
    let file = null;
    ctl.querySelector('#vf-drop').onclick = async () => {
      const files = await Kit.openFiles('video/*', false);
      if (!files.length) return;
      file = files[0];
      App.toast('✓ ' + file.name);
    };
    ctl.querySelector('#vf-go').onclick = async () => {
      if (!file) return Kit.err('vf-res', ar ? 'اختر فيديو أولاً' : 'Pick a video first');
      const N = Math.max(1, Math.min(100, Kit.numVal('vf-n') || 10));
      const prog = document.getElementById('vf-prog');
      prog.innerHTML = `<div class="kprog"><i style="width:5%"></i></div>`;
      const bar = prog.querySelector('i');
      try {
        v.src = URL.createObjectURL(file);
        await new Promise((r, j) => { v.onloadedmetadata = r; v.onerror = j; });
        const cv = document.createElement('canvas');
        cv.width = v.videoWidth; cv.height = v.videoHeight;
        const ctx = cv.getContext('2d');
        const zip = new JSZip();
        for (let i = 0; i < N; i++) {
          const t = (v.duration * i) / N;
          v.currentTime = t;
          await new Promise(r => { v.onseeked = r; });
          ctx.drawImage(v, 0, 0);
          const blob = await Kit.canvasToBlob(cv, 'image/png');
          zip.file(`frame-${String(i + 1).padStart(3, '0')}.png`, blob);
          bar.style.width = (5 + 85 * (i + 1) / N) + '%';
        }
        const zb = await zip.generateAsync({ type: 'blob' });
        prog.innerHTML = '';
        const base = file.name.replace(/\.[^.]+$/, '');
        const div = document.createElement('div');
        div.className = 'kout glass';
        div.innerHTML = `<div class="kstat"><span>${N} ${ar ? 'إطاراً' : 'frames'}</span><b>${Kit.fmtBytes(zb.size)}</b></div>
          <div class="krow" style="margin-top:8px">${Kit.btn('vf-dl', '⬇ ' + I18n.t('download'))}</div>`;
        div.querySelector('#vf-dl').onclick = () => Kit.download(zb, `${base}-frames.zip`);
        const res = document.getElementById('vf-res');
        res.innerHTML = '';
        res.appendChild(div);
      } catch (e) {
        prog.innerHTML = '';
        Kit.err('vf-res', ar ? 'تعذّر قراءة الفيديو' : 'Could not read the video');
      }
    };
  }
});
