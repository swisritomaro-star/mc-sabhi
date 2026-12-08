/* MINDOX - مقارنة ملفين (بصمة + حجم + فرق نصي) */
ToolRegistry.register('file-compare', {
  render(c) {
    const ar = I18n.lang === 'ar';
    const files = [null, null];
    c.innerHTML = `
      <div class="kgrid2">
        ${Kit.btn('fc-a', ar ? 'الملف الأول' : 'File 1')}
        ${Kit.btn('fc-b', ar ? 'الملف الثاني' : 'File 2')}
      </div>
      <div id="fc-res"></div>`;
    const hash = async f => {
      const buf = await crypto.subtle.digest('SHA-256', await f.arrayBuffer());
      return [...new Uint8Array(buf)].map(b => b.toString(16).padStart(2, '0')).join('');
    };
    const pick = i => async () => {
      const f = await Kit.openFiles('*/*');
      if (!f.length) return;
      files[i] = f[0];
      document.getElementById(i ? 'fc-b' : 'fc-a').textContent = f[0].name;
      run();
    };
    document.getElementById('fc-a').onclick = pick(0);
    document.getElementById('fc-b').onclick = pick(1);
    async function run() {
      if (!files[0] || !files[1]) return;
      const [h1, h2] = await Promise.all([hash(files[0]), hash(files[1])]);
      const same = h1 === h2;
      let html = `<div class="kout glass">
        <div class="kstat"><span>${ar ? 'متطابقان تماماً؟' : 'Identical?'}</span><b style="color:${same ? '#34d399' : '#f87171'}">${same ? '✓ ' + (ar ? 'نعم' : 'Yes') : '✗ ' + (ar ? 'لا' : 'No')}</b></div>
        <div class="kstat"><span>${Kit.esc(files[0].name)}</span><b>${Kit.fmtBytes(files[0].size)}</b></div>
        <div class="kstat"><span>${Kit.esc(files[1].name)}</span><b>${Kit.fmtBytes(files[1].size)}</b></div>
        <div style="font-size:11px;direction:ltr;color:var(--text-dim);word-break:break-all">SHA-256 A: ${h1.slice(0, 32)}…<br>SHA-256 B: ${h2.slice(0, 32)}…</div>`;
      if (!same && FileKit.isText(files[0].name, files[0].type) && FileKit.isText(files[1].name, files[1].type)) {
        const A = (await files[0].text()).split('\n'), B = (await files[1].text()).split('\n');
        const setB = new Set(B), setA = new Set(A);
        const onlyA = A.filter(l => !setB.has(l)).slice(0, 50), onlyB = B.filter(l => !setA.has(l)).slice(0, 50);
        if (onlyA.length || onlyB.length) html += `<h3 class="sect-h" style="color:#f87171">− A (${onlyA.length})</h3><pre class="kcode" dir="auto">${Kit.esc(onlyA.join('\n'))}</pre>
          <h3 class="sect-h" style="color:#34d399">+ B (${onlyB.length})</h3><pre class="kcode" dir="auto">${Kit.esc(onlyB.join('\n'))}</pre>`;
      }
      document.getElementById('fc-res').innerHTML = html + '</div>';
    }
  }
});
