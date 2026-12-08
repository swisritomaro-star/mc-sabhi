/* MINDOX - PdfKit: تشغيل PDF محلياً بالكامل (pdf-lib للإنشاء/التعديل، pdf.js للعرض)
   مع تشكيل عربي حقيقي (Presentation Forms) وخط Amiri مضمّن */
if (typeof pdfjsLib !== 'undefined') pdfjsLib.GlobalWorkerOptions.workerSrc = 'js/lib/pdf.worker.min.js';

const PdfKit = {
  _font: null,
  async fontBytes() {
    if (!this._font) this._font = await (await fetch('assets/fonts/amiri.ttf')).arrayBuffer();
    return this._font;
  },
  async embedFont(doc) {
    doc.registerFontkit(fontkit);
    return doc.embedFont(await this.fontBytes(), { subset: false });
  },

  /* ===== تشكيل عربي: تحويل إلى Presentation Forms-B وعكس اتجاه السطر ===== */
  _join: (() => {
    /* [isolated, final, initial, medial] — 0 تعني لا يوجد */
    const M = {
      0x621: [0xFE80, 0, 0, 0], 0x622: [0xFE81, 0xFE82, 0, 0], 0x623: [0xFE83, 0xFE84, 0, 0],
      0x624: [0xFE85, 0xFE86, 0, 0], 0x625: [0xFE87, 0xFE88, 0, 0], 0x626: [0xFE89, 0xFE8A, 0xFE8B, 0xFE8C],
      0x627: [0xFE8D, 0xFE8E, 0, 0], 0x628: [0xFE8F, 0xFE90, 0xFE91, 0xFE92], 0x629: [0xFE93, 0xFE94, 0, 0],
      0x62A: [0xFE95, 0xFE96, 0xFE97, 0xFE98], 0x62B: [0xFE99, 0xFE9A, 0xFE9B, 0xFE9C],
      0x62C: [0xFE9D, 0xFE9E, 0xFE9F, 0xFEA0], 0x62D: [0xFEA1, 0xFEA2, 0xFEA3, 0xFEA4],
      0x62E: [0xFEA5, 0xFEA6, 0xFEA7, 0xFEA8], 0x62F: [0xFEA9, 0xFEAA, 0, 0],
      0x630: [0xFEAB, 0xFEAC, 0, 0], 0x631: [0xFEAD, 0xFEAE, 0, 0], 0x632: [0xFEAF, 0xFEB0, 0, 0],
      0x633: [0xFEB1, 0xFEB2, 0xFEB3, 0xFEB4], 0x634: [0xFEB5, 0xFEB6, 0xFEB7, 0xFEB8],
      0x635: [0xFEB9, 0xFEBA, 0xFEBB, 0xFEBC], 0x636: [0xFEBD, 0xFEBE, 0xFEBF, 0xFEC0],
      0x637: [0xFEC1, 0xFEC2, 0xFEC3, 0xFEC4], 0x638: [0xFEC5, 0xFEC6, 0xFEC7, 0xFEC8],
      0x639: [0xFEC9, 0xFECA, 0xFECB, 0xFECC], 0x63A: [0xFECD, 0xFECE, 0xFECF, 0xFED0],
      0x640: [0, 0, 0, 0], /* tatweel يُدار خصوصاً */
      0x641: [0xFED1, 0xFED2, 0xFED3, 0xFED4], 0x642: [0xFED5, 0xFED6, 0xFED7, 0xFED8],
      0x643: [0xFED9, 0xFEDA, 0xFEDB, 0xFEDC], 0x644: [0xFEDD, 0xFEDE, 0xFEDF, 0xFEE0],
      0x645: [0xFEE1, 0xFEE2, 0xFEE3, 0xFEE4], 0x646: [0xFEE5, 0xFEE6, 0xFEE7, 0xFEE8],
      0x647: [0xFEE9, 0xFEEA, 0xFEEB, 0xFEEC], 0x648: [0xFEED, 0xFEEE, 0, 0],
      0x649: [0xFEEF, 0xFEF0, 0, 0], 0x64A: [0xFEF1, 0xFEF2, 0xFEF3, 0xFEF4],
      0x67E: [0xFB56, 0xFB57, 0xFB58, 0xFB59], /* پ */
      0x686: [0xFB7A, 0xFB7B, 0xFB7C, 0xFB7D], /* چ */
      0x698: [0xFB8A, 0xFB8B, 0, 0], /* ژ */
      0x6A9: [0xFB8E, 0xFB8F, 0xFB90, 0xFB91], /* ک */
      0x6AF: [0xFB92, 0xFB93, 0xFB94, 0xFB95], /* گ */
      0x6CC: [0xFBFC, 0xFBFD, 0xFBFE, 0xFBFF] /* ی */
    };
    /* lam-alef */
    const LA = { 0x622: [0xFEF5, 0xFEF6], 0x623: [0xFEF7, 0xFEF8], 0x625: [0xFEF9, 0xFEFA], 0x627: [0xFEFB, 0xFEFC] };
    const joinsPrev = c => { const m = M[c]; return m && (m[1] || m[3]); };
    const joinsNext = c => { const m = M[c]; return m && (m[2] || m[3]); };
    const isDiacritic = c => c >= 0x64B && c <= 0x65F;
    function shape(s) {
      const chars = [...s].map(ch => ch.codePointAt(0));
      const out = [];
      let prevJoinsNext = false;
      for (let i = 0; i < chars.length; i++) {
        const c = chars[i];
        if (isDiacritic(c)) { out.push(c); continue; }
        const m = M[c];
        if (!m) { out.push(c); prevJoinsNext = false; continue; }
        if (c === 0x640) { out.push(0x640); prevJoinsNext = true; continue; } /* tatweel */
        /* lam + alef ligature */
        if (c === 0x644 && i + 1 < chars.length && LA[chars[i + 1]]) {
          let next2 = false;
          for (let j = i + 2; j < chars.length; j++) {
            if (isDiacritic(chars[j])) continue;
            next2 = joinsPrev(chars[j]); break;
          }
          const la = LA[chars[i + 1]];
          out.push(prevJoinsNext && next2 ? la[1] : prevJoinsNext ? la[1] : next2 ? la[0] : la[0]);
          if (prevJoinsNext || next2) out[out.length - 1] = (prevJoinsNext && next2) ? la[1] : prevJoinsNext ? la[1] : la[0];
          prevJoinsNext = next2;
          i++;
          continue;
        }
        let nextJoinsPrev = false;
        for (let j = i + 1; j < chars.length; j++) {
          if (isDiacritic(chars[j])) continue;
          nextJoinsPrev = joinsPrev(chars[j]); break;
        }
        let idx;
        if (prevJoinsNext && nextJoinsPrev && m[3]) idx = 3;
        else if (prevJoinsNext && m[1]) idx = 1;
        else if (nextJoinsPrev && m[2]) idx = 2;
        else idx = 0;
        out.push(m[idx] || m[0]);
        prevJoinsNext = joinsNext(c) && (idx === 2 || idx === 3) || (joinsNext(c) && idx !== 0 && idx !== 1) ? joinsNext(c) : (m[2] ? (idx === 2 || idx === 3) : false);
        prevJoinsNext = m[2] ? (idx === 2 || idx === 3) : false;
      }
      return out.map(cp => String.fromCodePoint(cp)).join('');
    }
    const AR = /[\u0600-\u06FF\uFB50-\uFDFF\uFE70-\uFEFF]/;
    /* عكس تشغيلات RTL: نقسم إلى مقاطع (عربي/غير عربي) ثم نعكس ترتيب المقاطع مع قلب العربي */
    function bidi(line) {
      if (!AR.test(line)) return line;
      const parts = [];
      let cur = '', curAr = AR.test(line[0]);
      for (const ch of line) {
        const a = AR.test(ch) || (/\s/.test(ch) && curAr);
        if (a !== curAr && !/\s/.test(ch)) { parts.push({ t: cur, ar: curAr }); cur = ''; curAr = a; }
        cur += ch;
      }
      parts.push({ t: cur, ar: curAr });
      return parts.reverse().map(p => p.ar ? shape(p.t) : p.t).join('');
    }
    return { shape, bidi, isAr: t => AR.test(t) };
  })(),
  shapeAr(line) { return this._join.bidi(line); },

  /* ===== pdf.js ===== */
  async openJs(bytes) {
    return pdfjsLib.getDocument({ data: bytes.slice(0) }).promise;
  },
  async thumb(jsDoc, pageNo, w) {
    const page = await jsDoc.getPage(pageNo);
    const vp0 = page.getViewport({ scale: 1 });
    const scale = (w || 120) / vp0.width;
    const vp = page.getViewport({ scale });
    const cv = document.createElement('canvas');
    cv.width = vp.width; cv.height = vp.height;
    await page.render({ canvasContext: cv.getContext('2d'), viewport: vp }).promise;
    return cv;
  },
  async renderPage(jsDoc, pageNo, scale) {
    const page = await jsDoc.getPage(pageNo);
    const vp = page.getViewport({ scale: scale || 2 });
    const cv = document.createElement('canvas');
    cv.width = vp.width; cv.height = vp.height;
    await page.render({ canvasContext: cv.getContext('2d'), viewport: vp }).promise;
    return cv;
  },

  /* اختيار ملف PDF */
  async pickPdf(multiple) {
    const files = await Kit.openFiles('application/pdf,.pdf', multiple);
    return files;
  },

  /* شبكة مصغرات الصفحات */
  async pageGrid(container, jsDoc, opts) {
    const grid = document.createElement('div');
    grid.className = 'pdf-grid';
    const marks = new Set((opts && opts.selected) || []);
    for (let i = 1; i <= jsDoc.numPages; i++) {
      const cell = document.createElement('div');
      cell.className = 'pdf-cell' + (marks.has(i) ? ' sel' : '');
      cell.dataset.page = i;
      const cv = await this.thumb(jsDoc, i, 110);
      cell.appendChild(cv);
      const lab = document.createElement('span');
      lab.className = 'pdf-lab';
      lab.textContent = i;
      cell.appendChild(lab);
      if (opts && opts.onPick) cell.onclick = () => opts.onPick(i, cell);
      grid.appendChild(cell);
    }
    container.appendChild(grid);
    return grid;
  },

  download(bytes, name) {
    Kit.download(new Blob([bytes], { type: 'application/pdf' }), name);
  },
  base(name) { return name.replace(/\.pdf$/i, ''); }
};
