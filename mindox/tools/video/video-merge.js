/* MINDOX - دمج الفيديو: لصق عدة مقاطع في ملف واحد (إعادة ترميز متسلسلة) */
ToolRegistry.register('video-merge', {
  render(c) {
    const ar = I18n.lang === 'ar';
    let files = [], busy = false;
    let cancelFn = null;
    Kit.onTeardown(() => { if (cancelFn) cancelFn(); });
    const ctl = document.createElement('div');
    ctl.className = 'tool-body';
    ctl.innerHTML = `
      <div class="drop" id="vmg-drop">🎬 ${ar ? 'اضغط لاختيار فيديوهات (بالترتيب)' : 'Tap to pick videos (in order)'}</div>
      <div id="vmg-list"></div>
      ${Kit.btn('vmg-go', I18n.t('run'))}
      <div id="vmg-res"></div>`;
    c.appendChild(ctl);
    const gen = Kit.navGen;
    ctl.querySelector('#vmg-drop').onclick = async () => {
      const fs = await Kit.openFiles('video/*', true);
      if (!fs.length) return;
      files = fs;
      if (gen !== Kit.navGen) return;
      ctl.querySelector('#vmg-list').innerHTML = files.map((f, i) =>
        `<div class="kstat"><span>${i + 1}. ${Kit.esc(f.name)}</span><b>${Kit.fmtBytes(f.size)}</b></div>`).join('');
    };
    ctl.querySelector('#vmg-go').onclick = async () => {
      if (files.length < 2) return Kit.err('vmg-res', ar ? 'اختر فيديوهين على الأقل' : 'Pick at least two videos');
      if (busy) return;
      if (!VideoKit.supported()) return Kit.err('vmg-res', ar ? 'المتصفح لا يدعم إعادة ترميز الفيديو' : 'This browser cannot re-encode video');
      busy = true;
      const prog = VideoKit.progressBox('vmg-res', ar);
      prog.onCancel(() => { if (cancelFn) cancelFn(); });
      let stopped = false, raf = 0, ac = null, rec = null, stream = null, cur = null;
      const cleanup = () => {
        stopped = true;
        cancelAnimationFrame(raf);
        try { if (rec && rec.state !== 'inactive') rec.stop(); } catch (e) {}
        if (cur) { try { cur.v.pause(); } catch (e) {} URL.revokeObjectURL(cur.url); }
        if (stream) stream.getTracks().forEach(t => { try { t.stop(); } catch (e) {} });
        if (ac) { try { ac.close(); } catch (e) {} }
      };
      cancelFn = cleanup;
      try {
        const first = await VideoKit.load(files[0]);
        const w = Math.floor(first.w / 2) * 2, h = Math.floor(first.h / 2) * 2;
        const cv = document.createElement('canvas');
        cv.width = w; cv.height = h;
        const ctx = cv.getContext('2d');
        ctx.fillStyle = '#000'; ctx.fillRect(0, 0, w, h);
        stream = cv.captureStream(30);
        try {
          const AC = window.AudioContext || window.webkitAudioContext;
          ac = new AC();
          await ac.resume();
          const dest = ac.createMediaStreamDestination();
          ac._dest = dest;
          dest.stream.getAudioTracks().forEach(t => stream.addTrack(t));
        } catch (e) { try { ac && ac.close(); } catch (e2) {} ac = null; }
        const mime = VideoKit.mime();
        rec = new MediaRecorder(stream, { mimeType: mime || undefined, videoBitsPerSecond: 2500000 });
        const chunks = [];
        rec.ondataavailable = e => { if (e.data && e.data.size) chunks.push(e.data); };
        const done = new Promise(res => { rec.onstop = () => res(new Blob(chunks, { type: mime || 'video/webm' })); });
        rec.start(250);
        let total = 0;
        const durs = [];
        durs.push(first.dur); total += first.dur;
        const loads = [first];
        for (let i = 1; i < files.length; i++) {
          const l = await VideoKit.load(files[i]);
          if (stopped) { URL.revokeObjectURL(l.url); return; }
          loads.push(l); durs.push(l.dur); total += l.dur;
        }
        let played = 0;
        for (let i = 0; i < loads.length; i++) {
          if (stopped) return;
          cur = loads[i];
          cur.v.muted = !ac;
          if (ac) {
            try { cur.v._src = ac.createMediaElementSource(cur.v); cur.v._src.connect(ac._dest); } catch (e) { cur.v.muted = true; }
          }
          await new Promise((resolve) => {
            cur.v.onended = resolve;
            const draw = () => {
              if (stopped) return resolve();
              const vw = cur.v.videoWidth, vh = cur.v.videoHeight;
              const s = Math.min(w / vw, h / vh);
              const dw = vw * s, dh = vh * s;
              ctx.fillStyle = '#000'; ctx.fillRect(0, 0, w, h);
              ctx.drawImage(cur.v, (w - dw) / 2, (h - dh) / 2, dw, dh);
              prog.set((played + cur.v.currentTime) / total);
              if (!cur.v.ended) { raf = requestAnimationFrame(draw); }
              else resolve();
            };
            draw();
            cur.v.play().catch(() => resolve());
          });
          played += durs[i];
          URL.revokeObjectURL(loads[i].url);
          if (stopped) return;
        }
        cleanup();
        const blob = await done;
        if (!blob.size) throw new Error('empty');
        if (gen !== Kit.navGen || !ctl.isConnected) return;
        prog.clear();
        const res = ctl.querySelector('#vmg-res');
        res.innerHTML = '';
        res.appendChild(VideoKit.showVideo(blob, `merged.${VideoKit.ext(mime)}`));
      } catch (e) {
        if (gen === Kit.navGen && ctl.isConnected) { prog.clear(); Kit.err('vmg-res', ar ? 'أُلغيت المعالجة أو فشلت' : 'Processing canceled or failed'); }
      }
      cancelFn = null;
      busy = false;
    };
  }
});
