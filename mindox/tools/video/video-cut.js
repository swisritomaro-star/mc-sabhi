/* MINDOX - قص الفيديو / قصّ مقطع (video-cut و video-clip نفس الأداة) */
(function () {
  const tool = {
    render(c) {
      const ar = I18n.lang === 'ar';
      let ld = null, name = 'video', busy = false;
      const cancelRef = { fn: null };
      Kit.onTeardown(() => { if (cancelRef.fn) cancelRef.fn(); if (ld) URL.revokeObjectURL(ld.url); });
      const ctl = document.createElement('div');
      ctl.className = 'tool-body';
      ctl.innerHTML = `
        <div class="drop" id="vcut-drop">🎬 ${ar ? 'اضغط لاختيار فيديو' : 'Tap to pick a video'}</div>
        <div class="klabel" id="vcut-dur"></div>
        ${AvKit.cutFields('vcut', 0, ar)}
        ${Kit.btn('vcut-go', I18n.t('run'))}
        <div id="vcut-res"></div>`;
      c.appendChild(ctl);
      const gen = Kit.navGen;
      ctl.querySelector('#vcut-drop').onclick = async () => {
        const files = await Kit.openFiles('video/*', false);
        if (!files.length) return;
        if (ld) URL.revokeObjectURL(ld.url);
        try { ld = await VideoKit.load(files[0]); }
        catch (e) { ld = null; return Kit.err('vcut-res', ar ? 'تعذّر فتح الفيديو' : 'Could not open the video'); }
        if (gen !== Kit.navGen) return;
        name = files[0].name.replace(/\.[^.]+$/, '');
        ctl.querySelector('#vcut-b').value = ld.dur.toFixed(1);
        ctl.querySelector('#vcut-dur').textContent = (ar ? 'المدة: ' : 'Duration: ') + AvKit.fmtTime(ld.dur);
      };
      ctl.querySelector('#vcut-go').onclick = async () => {
        if (!ld) return Kit.err('vcut-res', ar ? 'اختر فيديو أولاً' : 'Pick a video first');
        if (busy) return;
        if (!VideoKit.supported()) return Kit.err('vcut-res', ar ? 'المتصفح لا يدعم إعادة ترميز الفيديو' : 'This browser cannot re-encode video');
        const a = Kit.numVal('vcut-a') || 0, b = Kit.numVal('vcut-b');
        if (!b || b <= a) return Kit.err('vcut-res', ar ? 'أدخل مجالاً صحيحاً' : 'Enter a valid range');
        busy = true;
        const prog = VideoKit.progressBox('vcut-res', ar);
        prog.onCancel(() => { if (cancelRef.fn) cancelRef.fn(); });
        const myLoad = ld; ld = null;
        try {
          const r = await VideoKit.record({ load: myLoad, from: a, to: b, cancelRef, progress: p => prog.set(p) });
          if (gen !== Kit.navGen || !ctl.isConnected) return;
          prog.clear();
          const res = ctl.querySelector('#vcut-res');
          res.innerHTML = '';
          res.appendChild(VideoKit.showVideo(r.blob, `${name}-${a.toFixed(1)}-${b.toFixed(1)}.${VideoKit.ext(r.mime)}`));
        } catch (e) {
          if (gen === Kit.navGen && ctl.isConnected) { prog.clear(); Kit.err('vcut-res', ar ? 'أُلغيت المعالجة أو فشلت' : 'Processing canceled or failed'); }
        }
        busy = false;
      };
    }
  };
  window.VideoCutTool = tool;
  ToolRegistry.register('video-cut', tool);
})();
