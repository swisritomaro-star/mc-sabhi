/* MINDOX - تحويل الملفات (JSON⇄CSV, TXT⇄HTML, صور) */
ToolRegistry.register('file-convert', {
  render(c) {
    const ar = I18n.lang === 'ar';
    let file = null;
    c.innerHTML = `
      ${Kit.btn('cv-pick', '📂 ' + I18n.t('choose_file'))}
      <div id="cv-info"></div>
      ${Kit.sel('cv-mode', ar ? 'التحويل' : 'Conversion', [
        ['json2csv', 'JSON → CSV'], ['csv2json', 'CSV → JSON'],
        ['txt2html', 'TXT → HTML'], ['html2txt', 'HTML → TXT'],
        ['img2png', ar ? 'صورة → PNG' : 'Image → PNG'], ['img2jpg', ar ? 'صورة → JPG' : 'Image → JPG'], ['img2webp', ar ? 'صورة → WebP' : 'Image → WebP']
      ])}
      ${Kit.btn('cv-go', I18n.t('run'))}`;
    document.getElementById('cv-pick').onclick = async () => {
      const f = await Kit.openFiles('*/*');
      if (!f.length) return;
      file = f[0];
      document.getElementById('cv-info').innerHTML = `<div class="kstat"><span>${Kit.esc(file.name)}</span><b>${Kit.fmtBytes(file.size)}</b></div>`;
    };
    document.getElementById('cv-go').onclick = async () => {
      if (!file) return App.toast(ar ? 'اختر ملفاً أولاً' : 'Pick a file first');
      const mode = Kit.val('cv-mode');
      const base = file.name.replace(/\.[^.]+$/, '');
      try {
        if (mode.startsWith('img2')) {
          const { img } = await Kit.loadImage(file);
          const type = { img2png: 'image/png', img2jpg: 'image/jpeg', img2webp: 'image/webp' }[mode];
          const cv = ImgKit.draw(img, img.naturalWidth, img.naturalHeight);
          if (type === 'image/jpeg') {
            const x = cv.getContext('2d');
            x.globalCompositeOperation = 'destination-over';
            x.fillStyle = '#fff';
            x.fillRect(0, 0, cv.width, cv.height);
          }
          const blob = await Kit.canvasToBlob(cv, type, 0.92);
          Kit.download(blob, base + '.' + mode.slice(4));
          return App.toast('✓');
        }
        const text = await file.text();
        let out, name, mime;
        if (mode === 'json2csv') {
          const data = JSON.parse(text);
          const arr = Array.isArray(data) ? data : [data];
          const keys = [...new Set(arr.flatMap(o => Object.keys(o)))];
          const esc = v => `"${String(v ?? '').replace(/"/g, '""')}"`;
          out = [keys.join(','), ...arr.map(o => keys.map(k => esc(typeof o[k] === 'object' ? JSON.stringify(o[k]) : o[k])).join(','))].join('\n');
          name = base + '.csv'; mime = 'text/csv';
        } else if (mode === 'csv2json') {
          const lines = text.split(/\r?\n/).filter(l => l.trim());
          const parseRow = l => { const r = []; let cur = '', q = false; for (let i = 0; i < l.length; i++) { const ch = l[i]; if (q) { if (ch === '"' && l[i+1] === '"') { cur += '"'; i++; } else if (ch === '"') q = false; else cur += ch; } else { if (ch === '"') q = true; else if (ch === ',') { r.push(cur); cur = ''; } else cur += ch; } } r.push(cur); return r; };
          const head = parseRow(lines[0]);
          out = JSON.stringify(lines.slice(1).map(l => { const row = parseRow(l); const o = {}; head.forEach((h, i) => o[h] = row[i] ?? ''); return o; }), null, 2);
          name = base + '.json'; mime = 'application/json';
        } else if (mode === 'txt2html') {
          out = `<!DOCTYPE html>\n<html dir="auto">\n<head><meta charset="utf-8"><title>${Kit.esc(base)}</title></head>\n<body>\n${text.split(/\n{2,}/).map(p => `<p>${Kit.esc(p).replace(/\n/g, '<br>')}</p>`).join('\n')}\n</body>\n</html>`;
          name = base + '.html'; mime = 'text/html';
        } else {
          const d = new DOMParser().parseFromString(text, 'text/html');
          out = d.body.innerText;
          name = base + '.txt'; mime = 'text/plain';
        }
        Kit.download(new Blob([out], { type: mime + ';charset=utf-8' }), name);
        App.toast('✓');
      } catch (e) { Kit.err('cv-info', (ar ? 'فشل التحويل: ' : 'Failed: ') + e.message); }
    };
  }
});
