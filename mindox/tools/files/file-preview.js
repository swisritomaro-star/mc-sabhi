/* MINDOX - معاينة الملفات */
ToolRegistry.register('file-preview', {
  render(c) {
    const ar = I18n.lang === 'ar';
    c.innerHTML = `${Kit.btn('pv-pick', '📄 ' + I18n.t('choose_file'))}<div id="pv-res"></div>`;
    document.getElementById('pv-pick').onclick = async () => {
      const f = await Kit.openFiles('*/*');
      if (!f.length) return;
      const file = f[0], res = document.getElementById('pv-res');
      const url = URL.createObjectURL(file);
      res.innerHTML = `<div class="kout glass"><div class="kstat"><span>${Kit.esc(file.name)}</span><b>${Kit.fmtBytes(file.size)}</b></div><div id="pv-body" style="margin-top:8px"></div></div>`;
      const body = document.getElementById('pv-body');
      if (file.type.startsWith('image/')) body.innerHTML = `<img class="kimg" src="${url}">`;
      else if (file.type.startsWith('audio/')) body.innerHTML = `<audio controls style="width:100%" src="${url}"></audio>`;
      else if (file.type.startsWith('video/')) body.innerHTML = `<video controls class="kvideo" src="${url}"></video>`;
      else if (FileKit.isText(file.name, file.type)) {
        let t = await file.text();
        if (t.length > 200000) t = t.slice(0, 200000) + '\n…';
        if (/\.json$/i.test(file.name)) { try { t = JSON.stringify(JSON.parse(t), null, 2); } catch (e) {} }
        body.innerHTML = `<pre class="kcode" dir="auto">${Kit.esc(t)}</pre>`;
      } else body.innerHTML = `<div class="kerr">${ar ? 'لا معاينة لهذا النوع — نزّله لفتحه' : 'No preview for this type — download it'}</div>
        <div class="krow" style="margin-top:8px">${Kit.btn('pv-dl', '⬇ ' + I18n.t('download'), 'ghost')}</div>`;
      const dl = document.getElementById('pv-dl');
      if (dl) dl.onclick = () => Kit.download(file, file.name);
    };
  }
});
