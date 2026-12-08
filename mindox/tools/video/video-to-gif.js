/* MINDOX - تحويل الفيديو إلى GIF (ترميز محلي عبر gif.js) */
ToolRegistry.register('video-to-gif', {
  render(c) {
    const ar = I18n.lang === 'ar';
    let ld = null, name = 'video', busy = false, gif = null;
    Kit.onTeardown(() => { if (gif) { try { gif.abort(); } catch (e) {} } if (ld) URL.revokeObjectURL(ld.url); });
    const ctl = document.createElement('div');
    ctl.className = 'tool-body';
    ctl.innerHTML = `
      <div class="drop" id="vg-drop">🎬 ${ar ? 'اضغط لاختيار فيديو' : 'Tap to pick a video'}</div>
      <div class="klabel" id="vg-dur"></div>
      <div class="kgrid2">
        ${Kit.sel('vg-fps', ar ? 'الإطارات/ثانية' : 'FPS', [['5', '5'], ['10', '10'], ['15', '15']], '10')}
        ${Kit.sel('vg-w', ar ? 'العرض' : 'Width', [['240', '240px'], ['320', '320px'], ['480', '480px']], '320')}
      </div>
      ${AvKit.cutFields('vg', 0, ar)}
      ${Kit.btn('vg-go', I18n.t('run'))}
      <div id="vg-res"></div>`;
    c.appendChild(ctl);
    const gen = Kit.navGen;
    ctl.querySelector('#vg-drop').onclick = async () => {
      const files = await Kit.openFiles('video/*', false);
      if (!files.length) return;
      if (ld) URL.revokeObjectURL(ld.url);
      try { ld = await VideoKit.load(files[0]); }
      catch (e) { ld = null; return Kit.err('vg-res', ar ? 'تعذّر فتح الفيديو' : 'Could not open the video'); }
      if (gen !== Kit.navGen) return;
      name = files[0].name.replace(/\.[^.]+$/, '');
      ctl.querySelector('#vg-b').value = Math.min(ld.dur, 10).toFixed(1);
      ctl.querySelector('#vg-dur').textContent = (ar ? 'المدة: ' : 'Duration: ') + AvKit.fmtTime(ld.dur);
    };
    ctl.querySelector('#vg-go').onclick = async () => {
      if (!ld) return Kit.err('vg-res', ar ? 'اختر فيديو أولاً' : 'Pick a video first');
      if (busy) return;
      if (typeof GIF === 'undefined') return Kit.err('vg-res', ar ? 'مكتبة GIF غير محمّلة' : 'GIF library not loaded');
      const fps = parseInt(Kit.val('vg-fps'), 10) || 10;
      const outW = parseInt(Kit.val('vg-w'), 10) || 320;
      const a = Kit.numVal('vg-a') || 0;
      let b = Kit.numVal('vg-b');
      if (!b || b <= a) b = Math.min(ld.dur, a + 10);
      b = Math.min(b, ld.dur);
      busy = true;
      const prog = VideoKit.progressBox('vg-res', ar);
      prog.onCancel(() => { if (gif) { try { gif.abort(); } catch (e) {} } });
      const myLoad = ld; ld = null;
      const v = myLoad.v;
      v.muted = true;
      try {
        const scale = outW / myLoad.w;
        const w = outW, h = Math.max(2, Math.round(myLoad.h * scale / 2) * 2);
        const cv = document.createElement('canvas');
        cv.width = w; cv.height = h;
        const ctx = cv.getContext('2d');
        gif = new GIF({ workers: 2, quality: 10, width: w, height: h, workerScript: 'js/lib/gif.worker.js' });
        for (let t = a; t < b; t += 1 / fps) {
          if (gen !== Kit.navGen || !ctl.isConnected) { URL.revokeObjectURL(myLoad.url); return; }
          v.currentTime = t;
          await new Promise(r => { v.onseeked = r; });
          ctx.drawImage(v, 0, 0, w, h);
          gif.addFrame(ctx, { copy: true, delay: Math.round(1000 / fps) });
          prog.set((t - a) / Math.max(0.01, b - a) * 0.6);
        }
        URL.revokeObjectURL(myLoad.url);
        gif.on('progress', p => prog.set(0.6 + p * 0.4));
        const blob = await new Promise((res, rej) => {
          gif.on('finished', res);
          gif.on('abort', () => rej(new Error('abort')));
          gif.render();
        });
        gif = null;
        if (gen !== Kit.navGen || !ctl.isConnected) return;
        prog.clear();
        const res = ctl.querySelector('#vg-res');
        res.innerHTML = '';
        const url = URL.createObjectURL(blob);
        const div = document.createElement('div');
        div.className = 'kout glass';
        div.innerHTML = `
          <div class="kstat"><span>${Kit.esc(name)}.gif</span><b>${Kit.fmtBytes(blob.size)}</b></div>
          <img class="kimg" src="${url}" alt="gif">
          <div class="krow">${Kit.btn('vg-dl', '⬇ ' + I18n.t('download'))}${Kit.btn('vg-sh', '📤 ' + I18n.t('share'), 'ghost')}</div>`;
        div.querySelector('#vg-dl').onclick = () => Kit.download(blob, name + '.gif');
        div.querySelector('#vg-sh').onclick = () => Kit.share(blob, name + '.gif', name);
        res.appendChild(div);
      } catch (e) {
        URL.revokeObjectURL(myLoad.url);
        gif = null;
        if (gen === Kit.navGen && ctl.isConnected) { prog.clear(); Kit.err('vg-res', ar ? 'أُلغيت المعالجة أو فشلت' : 'Processing canceled or failed'); }
      }
      busy = false;
    };
  }
});
