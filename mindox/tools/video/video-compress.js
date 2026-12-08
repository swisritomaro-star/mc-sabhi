/* MINDOX - ضغط الفيديو (إعادة ترميز بمعدل بت أقل، بدون إنترنت) */
ToolRegistry.register('video-compress', {
  render(c) {
    const ar = I18n.lang === 'ar';
    let ld = null, file = null, name = 'video', busy = false;
    const cancelRef = { fn: null };
    Kit.onTeardown(() => { if (cancelRef.fn) cancelRef.fn(); if (ld) URL.revokeObjectURL(ld.url); });
    const ctl = document.createElement('div');
    ctl.className = 'tool-body';
    ctl.innerHTML = `
      <div class="drop" id="vcp-drop">🎬 ${ar ? 'اضغط لاختيار فيديو' : 'Tap to pick a video'}</div>
      <div class="klabel" id="vcp-dur"></div>
      ${Kit.sel('vcp-q', ar ? 'الجودة' : 'Quality', [
        ['high', ar ? 'عالية (حجم أكبر)' : 'High (larger)'],
        ['med', ar ? 'متوسطة' : 'Medium'],
        ['low', ar ? 'منخفضة (أصغر حجم)' : 'Low (smallest)']], 'med')}
      ${Kit.btn('vcp-go', I18n.t('run'))}
      <div id="vcp-res"></div>`;
    c.appendChild(ctl);
    const gen = Kit.navGen;
    const PRESETS = { high: { scale: 1, vbits: 4000000 }, med: { scale: 0.75, vbits: 1500000 }, low: { scale: 0.5, vbits: 600000 } };
    ctl.querySelector('#vcp-drop').onclick = async () => {
      const files = await Kit.openFiles('video/*', false);
      if (!files.length) return;
      if (ld) URL.revokeObjectURL(ld.url);
      file = files[0];
      try { ld = await VideoKit.load(file); }
      catch (e) { ld = null; return Kit.err('vcp-res', ar ? 'تعذّر فتح الفيديو' : 'Could not open the video'); }
      if (gen !== Kit.navGen) return;
      name = file.name.replace(/\.[^.]+$/, '');
      ctl.querySelector('#vcp-dur').textContent = `${Kit.fmtBytes(file.size)} · ${AvKit.fmtTime(ld.dur)} · ${ld.w}×${ld.h}`;
    };
    ctl.querySelector('#vcp-go').onclick = async () => {
      if (!ld) return Kit.err('vcp-res', ar ? 'اختر فيديو أولاً' : 'Pick a video first');
      if (busy) return;
      if (!VideoKit.supported()) return Kit.err('vcp-res', ar ? 'المتصفح لا يدعم إعادة ترميز الفيديو' : 'This browser cannot re-encode video');
      const p = PRESETS[Kit.val('vcp-q')] || PRESETS.med;
      busy = true;
      const prog = VideoKit.progressBox('vcp-res', ar);
      prog.onCancel(() => { if (cancelRef.fn) cancelRef.fn(); });
      const myLoad = ld; ld = null;
      try {
        const r = await VideoKit.record({ load: myLoad, scale: p.scale, vbits: p.vbits, cancelRef, progress: x => prog.set(x) });
        if (gen !== Kit.navGen || !ctl.isConnected) return;
        prog.clear();
        const res = ctl.querySelector('#vcp-res');
        res.innerHTML = '';
        const card = VideoKit.showVideo(r.blob, `${name}-compressed.${VideoKit.ext(r.mime)}`, { before: file.size, dims: r.w + '×' + r.h });
        res.appendChild(card);
        if (r.blob.size >= file.size) {
          const warn = document.createElement('div');
          warn.className = 'kerr';
          warn.textContent = ar ? 'الناتج ليس أصغر من الأصل — جرّب جودة أقل' : 'Output is not smaller — try lower quality';
          res.insertBefore(warn, card);
        }
      } catch (e) {
        if (gen === Kit.navGen && ctl.isConnected) { prog.clear(); Kit.err('vcp-res', ar ? 'أُلغيت المعالجة أو فشلت' : 'Processing canceled or failed'); }
      }
      busy = false;
    };
  }
});
