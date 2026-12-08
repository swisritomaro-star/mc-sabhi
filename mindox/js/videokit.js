/* MINDOX - VideoKit: إعادة ترميز الفيديو محلياً عبر canvas.captureStream + MediaRecorder (بدون إنترنت) */
const VideoKit = {
  supported() {
    return typeof MediaRecorder !== 'undefined' && !!HTMLCanvasElement.prototype.captureStream;
  },

  mime() {
    const list = ['video/webm;codecs=vp9,opus', 'video/webm;codecs=vp8,opus', 'video/webm', 'video/mp4'];
    for (const m of list) { try { if (MediaRecorder.isTypeSupported(m)) return m; } catch (e) {} }
    return '';
  },

  ext(mime) { return (mime || '').indexOf('mp4') >= 0 ? 'mp4' : 'webm'; },

  /* عنصر فيديو جاهز من ملف */
  load(file) {
    return new Promise((res, rej) => {
      const url = URL.createObjectURL(file);
      const v = document.createElement('video');
      v.preload = 'auto';
      v.playsInline = true;
      v.onloadedmetadata = () => res({ v, url, w: v.videoWidth, h: v.videoHeight, dur: v.duration });
      v.onerror = () => { URL.revokeObjectURL(url); rej(new Error('load')); };
      v.src = url;
    });
  },

  /*
   * تسجيل مقطع معاد ترميزه من فيديو واحد.
   * opts: {load, from, to, rate, scale, vbits, abits, audio, fps, progress(p)}
   * يعيد {blob, mime, w, h, dur}. cleanup يرجع دالة إيقاف فوري (إلغاء/مغادرة الأداة).
   */
  async record(opts) {
    const { v, url } = opts.load;
    const from = Math.max(0, opts.from || 0);
    const to = Math.min(opts.load.dur, (opts.to != null ? opts.to : opts.load.dur));
    const rate = opts.rate || 1;
    const scale = opts.scale || 1;
    const w = Math.max(2, Math.round(opts.load.w * scale / 2) * 2);
    const h = Math.max(2, Math.round(opts.load.h * scale / 2) * 2);
    const cv = document.createElement('canvas');
    cv.width = w; cv.height = h;
    const ctx = cv.getContext('2d');
    const stream = cv.captureStream(opts.fps || 30);
    let ac = null;
    v.muted = true;
    if (opts.audio !== false) {
      try {
        const AC = window.AudioContext || window.webkitAudioContext;
        ac = new AC();
        await ac.resume();
        const src = ac.createMediaElementSource(v);
        const dest = ac.createMediaStreamDestination();
        src.connect(dest);
        dest.stream.getAudioTracks().forEach(t => stream.addTrack(t));
        v.muted = false;
      } catch (e) { try { ac && ac.close(); } catch (e2) {} ac = null; }
    }
    const mime = VideoKit.mime();
    const rec = new MediaRecorder(stream, {
      mimeType: mime || undefined,
      videoBitsPerSecond: opts.vbits || 2500000,
      audioBitsPerSecond: opts.abits || 128000
    });
    const chunks = [];
    rec.ondataavailable = e => { if (e.data && e.data.size) chunks.push(e.data); };
    let raf = 0, stopped = false;
    const cleanup = () => {
      if (stopped) return;
      stopped = true;
      if (opts.cancelRef) opts.cancelRef.fn = null;
      cancelAnimationFrame(raf);
      try { if (rec.state !== 'inactive') rec.stop(); } catch (e) {}
      try { v.pause(); } catch (e) {}
      stream.getTracks().forEach(t => { try { t.stop(); } catch (e) {} });
      if (ac) { try { ac.close(); } catch (e) {} }
      URL.revokeObjectURL(url);
    };
    const done = new Promise((res, rej) => {
      rec.onstop = () => res(new Blob(chunks, { type: mime || 'video/webm' }));
      rec.onerror = e => rej(e.error || new Error('rec'));
    });
    const draw = () => {
      if (stopped) return;
      ctx.drawImage(v, 0, 0, w, h);
      raf = requestAnimationFrame(draw);
    };
    if (opts.cancelRef) opts.cancelRef.fn = cleanup;
    v.currentTime = from;
    await new Promise(r => { v.onseeked = r; });
    v.playbackRate = rate;
    rec.start(250);
    draw();
    const watch = () => {
      if (stopped) return;
      const p = (v.currentTime - from) / Math.max(0.01, to - from);
      opts.progress && opts.progress(Math.min(1, Math.max(0, p)));
      if (v.currentTime >= to - 0.05 || v.ended) { cleanup(); return; }
      setTimeout(watch, 100);
    };
    await v.play();
    watch();
    const blob = await done;
    if (!blob.size) throw new Error('empty');
    return { blob, mime, w, h, dur: (to - from) / rate };
  },

  /* بطاقة نتيجة فيديو: مشغّل + حجم + تنزيل/مشاركة */
  showVideo(blob, name, info) {
    const url = URL.createObjectURL(blob);
    const ar = I18n.lang === 'ar';
    const div = document.createElement('div');
    div.className = 'kout glass';
    let delta = '';
    if (info && info.before) {
      const d = (blob.size - info.before) / info.before * 100;
      const col = d > 0 ? '#f87171' : '#4ade80';
      delta = ` <span style="color:${col}">(${d > 0 ? '+' : ''}${d.toFixed(0)}%)</span>`;
    }
    div.innerHTML = `
      <div class="kstat"><span>${Kit.esc(name)}</span><b>${Kit.fmtBytes(blob.size)}${delta}</b></div>
      ${info && info.before ? `<div class="kstat"><span>${ar ? 'الأصل' : 'Original'}</span><b>${Kit.fmtBytes(info.before)}</b></div>` : ''}
      ${info && info.dims ? `<div class="kstat"><span>${ar ? 'الأبعاد' : 'Size'}</span><b>${info.dims}</b></div>` : ''}
      <video controls playsinline src="${url}" style="width:100%;margin:8px 0;border-radius:8px"></video>
      <div class="krow">${Kit.btn('vv-dl', '⬇ ' + I18n.t('download'))}${Kit.btn('vv-sh', '📤 ' + I18n.t('share'), 'ghost')}</div>`;
    div.querySelector('#vv-dl').onclick = () => Kit.download(blob, name);
    div.querySelector('#vv-sh').onclick = () => Kit.share(blob, name, name);
    return div;
  },

  /* شريط تقدّم + زر إلغاء داخل حاوية نتيجة */
  progressBox(resId, ar) {
    const box = document.getElementById(resId);
    box.innerHTML = `<div class="kprog"><i style="width:0%"></i></div>
      <div class="krow"><button class="btn ghost" data-vk-cancel>✖ ${ar ? 'إلغاء' : 'Cancel'}</button>
      <span class="klabel" data-vk-pct>0%</span></div>`;
    const bar = box.querySelector('.kprog i');
    const pct = box.querySelector('[data-vk-pct]');
    const cancelBtn = box.querySelector('[data-vk-cancel]');
    return {
      set(p) { const x = Math.round(p * 100); bar.style.width = x + '%'; pct.textContent = x + '%'; },
      onCancel(fn) { cancelBtn.onclick = fn; },
      clear() { box.innerHTML = ''; }
    };
  }
};
