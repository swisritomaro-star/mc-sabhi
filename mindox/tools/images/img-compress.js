/* MINDOX - ضغط الصور: زر تنفيذ واضح + تقدم + نتيجة قبل/بعد */
ToolRegistry.register('img-compress', {
  render(c) {
    const ar = I18n.lang === 'ar';
    let cur = null, goBtn = null;
    ImgKit.picker(c, { onload: imgs => {
      cur = imgs[0];
      if (goBtn && goBtn.isConnected) goBtn.disabled = false;
    }});
    const ctl = document.createElement('div');
    ctl.className = 'tool-body';
    ctl.innerHTML = `
      ${Kit.field(ar ? 'الجودة %' : 'Quality %', '<input type="range" id="ic-q" min="10" max="95" value="70" style="width:100%"><div style="text-align:center;font-size:13px;color:var(--text-dim)"><b id="ic-qv" style="color:var(--accent2)">70%</b></div>')}
      ${Kit.num('ic-max', ar ? 'أقصى بُعد (بكسل، اختياري)' : 'Max dimension (px, optional)', '')}
      ${Kit.sel('ic-f', ar ? 'الصيغة' : 'Format', [['image/webp', 'WebP'], ['image/jpeg', 'JPEG']])}
      ${Kit.btn('ic-go', '🗜 ' + (ar ? 'اضغط الصورة الآن' : 'Compress now'))}
      <div id="ic-prog"></div>
      <div id="ic-res"></div>`;
    c.appendChild(ctl);
    const go = ctl.querySelector('#ic-go');
    goBtn = go;
    go.disabled = true;
    go.style.opacity = '.5';
    const qv = ctl.querySelector('#ic-qv');
    ctl.querySelector('#ic-q').addEventListener('input', e => { qv.textContent = e.target.value + '%'; });
    const obs = new MutationObserver(() => { go.style.opacity = go.disabled ? '.5' : '1'; });
    obs.observe(go, { attributes: true });
    Kit.onTeardown(() => obs.disconnect());
    const prog = ctl.querySelector('#ic-prog');
    const res = ctl.querySelector('#ic-res');
    go.onclick = async () => {
      if (!cur) return;
      go.disabled = true;
      prog.innerHTML = `<div class="kprog"><i style="width:15%"></i></div>`;
      const bar = prog.querySelector('i');
      await new Promise(r => setTimeout(r, 60));
      if (!ctl.isConnected) return; /* الأداة أُغلقت أثناء المعالجة */
      bar.style.width = '45%';
      try {
        const q = +ctl.querySelector('#ic-q').value / 100;
        const max = parseFloat(ctl.querySelector('#ic-max').value) || null;
        let w = cur.img.naturalWidth, h = cur.img.naturalHeight;
        if (max && Math.max(w, h) > max) { const r = max / Math.max(w, h); w = Math.round(w * r); h = Math.round(h * r); }
        await new Promise(r => setTimeout(r, 60));
        if (!ctl.isConnected) return;
        const cv = ImgKit.draw(cur.img, w, h);
        const fmt = ctl.querySelector('#ic-f').value;
        const ext = fmt === 'image/webp' ? 'webp' : 'jpg';
        bar.style.width = '80%';
        const out = await ImgKit.showResult(cv, { before: cur.file.size, q }, `mindox-${cur.file.name.replace(/\.[^.]+$/, '')}.${ext}`, fmt);
        bar.style.width = '100%';
        setTimeout(() => { prog.innerHTML = ''; }, 350);
        res.innerHTML = '';
        res.appendChild(out);
      } catch (e) {
        prog.innerHTML = '';
        if (ctl.isConnected) res.innerHTML = `<div class="kerr">⚠️ ${Kit.esc((ar ? 'فشل الضغط: ' : 'Failed: ') + e.message)}</div>`;
      } finally {
        go.disabled = false;
      }
    };
  }
});
