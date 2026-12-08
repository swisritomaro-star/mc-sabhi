/* MINDOX - AvKit: بنية مشتركة لأدوات الصوت والفيديو (Web Audio — بدون إنترنت) */
const AvKit = {
  /* زر اختيار ملف صوت/فيديو + معلوماته */
  picker(c, accept, onload) {
    const ar = I18n.lang === 'ar';
    const drop = document.createElement('div');
    drop.className = 'drop';
    drop.textContent = (accept.startsWith('audio') ? '🎵 ' : '🎬 ') + (ar ? 'اضغط لاختيار ملف' : 'Tap to pick a file');
    c.appendChild(drop);
    const info = document.createElement('div');
    info.className = 'tool-body';
    c.appendChild(info);
    drop.onclick = async () => {
      const files = await Kit.openFiles(accept + '/*', false);
      if (!files.length) return;
      const f = files[0];
      info.innerHTML = `<div class="kout glass"><div class="kstat"><span>${Kit.esc(f.name)}</span><b>${Kit.fmtBytes(f.size)}</b></div></div>`;
      onload(f, info);
    };
    return info;
  },

  /* فك ترميز ملف صوتي (أو المسار الصوتي لفيديو) إلى AudioBuffer */
  decode(file) {
    return new Promise((res, rej) => {
      const r = new FileReader();
      r.onload = () => {
        const AC = window.AudioContext || window.webkitAudioContext;
        const ctx = new AC();
        ctx.decodeAudioData(r.result).then(b => { ctx.close && ctx.close(); res(b); }, () => rej(new Error('decode')));
      };
      r.onerror = () => rej(new Error('read'));
      r.readAsArrayBuffer(file);
    });
  },

  fmtTime(s) {
    s = Math.max(0, s || 0);
    const m = Math.floor(s / 60), x = s - m * 60;
    return m + ':' + x.toFixed(1).padStart(4, '0');
  },

  /* AudioBuffer -> WAV (PCM16) */
  wav(buffer) {
    const ch = Math.min(2, buffer.numberOfChannels), sr = buffer.sampleRate, n = buffer.length;
    const bytes = 44 + n * ch * 2;
    const ab = new ArrayBuffer(bytes), v = new DataView(ab);
    const ws = (o, s) => { for (let i = 0; i < s.length; i++) v.setUint8(o + i, s.charCodeAt(i)); };
    ws(0, 'RIFF'); v.setUint32(4, bytes - 8, true); ws(8, 'WAVE'); ws(12, 'fmt ');
    v.setUint32(16, 16, true); v.setUint16(20, 1, true); v.setUint16(22, ch, true);
    v.setUint32(24, sr, true); v.setUint32(28, sr * ch * 2, true); v.setUint16(32, ch * 2, true); v.setUint16(34, 16, true);
    ws(36, 'data'); v.setUint32(40, n * ch * 2, true);
    const d = []; for (let c = 0; c < ch; c++) d.push(buffer.getChannelData(c));
    let o = 44;
    for (let i = 0; i < n; i++) for (let c = 0; c < ch; c++) {
      let s = Math.max(-1, Math.min(1, d[c][i]));
      v.setInt16(o, s < 0 ? s * 0x8000 : s * 0x7FFF, true); o += 2;
    }
    return new Blob([ab], { type: 'audio/wav' });
  },

  /* قصّ buffer */
  slice(buffer, from, to) {
    const sr = buffer.sampleRate;
    const a = Math.max(0, Math.floor(from * sr)), b = Math.min(buffer.length, Math.ceil(to * sr));
    const AC = window.AudioContext || window.webkitAudioContext;
    const ctx = new AC();
    const out = ctx.createBuffer(buffer.numberOfChannels, Math.max(1, b - a), sr);
    for (let c = 0; c < buffer.numberOfChannels; c++)
      out.getChannelData(c).set(buffer.getChannelData(c).subarray(a, b));
    ctx.close && ctx.close();
    return out;
  },

  /* دمج */
  merge(buffers) {
    const sr = buffers[0].sampleRate;
    const ch = Math.max(...buffers.map(b => b.numberOfChannels));
    const len = buffers.reduce((n, b) => n + b.length, 0);
    const AC = window.AudioContext || window.webkitAudioContext;
    const ctx = new AC();
    const out = ctx.createBuffer(ch, len, sr);
    let off = 0;
    for (const b of buffers) {
      for (let c = 0; c < ch; c++) out.getChannelData(c).set(b.getChannelData(Math.min(c, b.numberOfChannels - 1)), off);
      off += b.length;
    }
    ctx.close && ctx.close();
    return out;
  },

  /* تضخيم/تلطيف */
  gain(buffer, g) {
    for (let c = 0; c < buffer.numberOfChannels; c++) {
      const d = buffer.getChannelData(c);
      for (let i = 0; i < d.length; i++) d[i] = Math.max(-1, Math.min(1, d[i] * g));
    }
    return buffer;
  },

  fade(buffer, fadeIn, fadeOut) {
    const sr = buffer.sampleRate;
    const ni = Math.min(buffer.length, Math.floor(fadeIn * sr)), no = Math.min(buffer.length, Math.floor(fadeOut * sr));
    for (let c = 0; c < buffer.numberOfChannels; c++) {
      const d = buffer.getChannelData(c);
      for (let i = 0; i < ni; i++) d[i] *= i / ni;
      for (let i = 0; i < no; i++) d[buffer.length - 1 - i] *= i / no;
    }
    return buffer;
  },

  /* بطاقة نتيجة صوتية: مشغّل + تنزيل/مشاركة */
  showAudio(blob, name) {
    const url = URL.createObjectURL(blob);
    const div = document.createElement('div');
    div.className = 'kout glass';
    div.innerHTML = `
      <div class="kstat"><span>${Kit.esc(name)}</span><b>${Kit.fmtBytes(blob.size)}</b></div>
      <audio controls src="${url}" style="width:100%;margin:8px 0"></audio>
      <div class="krow">${Kit.btn('av-dl', '⬇ ' + I18n.t('download'))}${Kit.btn('av-sh', '📤 ' + I18n.t('share'), 'ghost')}</div>`;
    div.querySelector('#av-dl').onclick = () => Kit.download(blob, name);
    div.querySelector('#av-sh').onclick = () => Kit.share(blob, name, name);
    return div;
  },

  /* حقول قصّ زمني مع أزرار نسب */
  cutFields(id, dur, ar) {
    return `<div class="kgrid2">
      ${Kit.num(id + '-a', ar ? 'من (ثانية)' : 'From (s)', 0, 'min="0" step="0.1"')}
      ${Kit.num(id + '-b', ar ? 'إلى (ثانية)' : 'To (s)', dur ? dur.toFixed(1) : '', 'min="0" step="0.1"')}
    </div>`;
  }
};
