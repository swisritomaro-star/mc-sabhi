/* MINDOX - تسريع/إبطاء الفيديو */
ToolRegistry.register('video-speed', {
  render(c) {
    const ar = I18n.lang === 'ar';
    let ld = null, name = 'video', busy = false;
    const cancelRef = { fn: null };
    Kit.onTeardown(() => { if (cancelRef.fn) cancelRef.fn(); if (ld) URL.revokeObjectURL(ld.url); });
    const ctl = document.createElement('div');
    ctl.className = 'tool-body';
    ctl.innerHTML = `
      <div class="drop" id="vsp-drop">🎬 ${ar ? 'اضغط لاختيار فيديو' : 'Tap to pick a video'}</div>
      <div class="klabel" id="vsp-dur"></div>
      ${Kit.sel('vsp-r', ar ? 'السرعة' : 'Speed', [['0.25', '0.25×'], ['0.5', '0.5×'], ['0.75', '0.75×'], ['1.25', '1.25×'], ['1.5', '1.5×'], ['2', '2×'], ['4', '4×']], '2')}
      ${Kit.btn('vsp-go', I18n.t('run'))}
      <div id="vsp-res"></div>`;
    c.appendChild(ctl);
    const gen = Kit.navGen;
    ctl.querySelector('#vsp-drop').onclick = async () => {
      const files = await Kit.openFiles('video/*', false);
      if (!files.length) return;
      if (ld) URL.revokeObjectURL(ld.url);
      try { ld = await VideoKit.load(files[0]); }
      catch (e) { ld = null; return Kit.err('vsp-res', ar ? 'تعذّر فتح الفيديو' : 'Could not open the video'); }
      if (gen !== Kit.navGen) return;
      name = files[0].name.replace(/\.[^.]+$/, '');
      ctl.querySelector('#vsp-dur').textContent = (ar ? 'المدة: ' : 'Duration: ') + AvKit.fmtTime(ld.dur);
    };
    ctl.querySelector('#vsp-go').onclick = async () => {
      if (!ld) return Kit.err('vsp-res', ar ? 'اختر فيديو أولاً' : 'Pick a video first');
      if (busy) return;
      if (!VideoKit.supported()) return Kit.err('vsp-res', ar ? 'المتصفح لا يدعم إعادة ترميز الفيديو' : 'This browser cannot re-encode video');
      const rate = parseFloat(Kit.val('vsp-r')) || 2;
      busy = true;
      const prog = VideoKit.progressBox('vsp-res', ar);
      prog.onCancel(() => { if (cancelRef.fn) cancelRef.fn(); });
      const myLoad = ld; ld = null;
      try {
        const r = await VideoKit.record({ load: myLoad, rate, cancelRef, progress: p => prog.set(p) });
        if (gen !== Kit.navGen || !ctl.isConnected) return;
        prog.clear();
        const res = ctl.querySelector('#vsp-res');
        res.innerHTML = '';
        res.appendChild(VideoKit.showVideo(r.blob, `${name}-${rate}x.${VideoKit.ext(r.mime)}`));
      } catch (e) {
        if (gen === Kit.navGen && ctl.isConnected) { prog.clear(); Kit.err('vsp-res', ar ? 'أُلغيت المعالجة أو فشلت' : 'Processing canceled or failed'); }
      }
      busy = false;
    };
  }
});
