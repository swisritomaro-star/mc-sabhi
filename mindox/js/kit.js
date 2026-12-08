/* MINDOX - kit.js : أدوات مشتركة لكل الأدوات (ملفات، تنزيل، مشاركة، كانفس، نماذج) */

const Kit = {
  /* جيل التنقل: يُزاد عند كل فتح أداة؛ الاستمرارات القديمة تتحقق منه */
  navGen: 0,
  /* عمليات تنظيف تُنفَّذ عند مغادرة الأداة (كاميرا، مؤقتات، مراقبون) */
  _teardowns: [],
  onTeardown(fn) { this._teardowns.push(fn); },
  runTeardowns() {
    const list = this._teardowns;
    this._teardowns = [];
    list.forEach(fn => { try { fn(); } catch (e) {} });
  },

  /* فتح ملفات من الجهاز */
  openFiles(accept, multiple) {
    return new Promise(resolve => {
      const inp = document.createElement('input');
      inp.type = 'file';
      if (accept) inp.accept = accept;
      if (multiple) inp.multiple = true;
      inp.onchange = () => resolve([...inp.files]);
      inp.click();
    });
  },

  /* هل نعمل داخل تطبيق أندرويد؟ (جسر native) */
  native() { return typeof window.MindoxBridge !== 'undefined'; },

  /* تحويل Blob إلى base64 للجسر */
  blobToBase64(blob) {
    return new Promise((res, rej) => {
      const r = new FileReader();
      r.onload = () => res(String(r.result).split(',')[1] || '');
      r.onerror = () => rej(r.error);
      r.readAsDataURL(blob);
    });
  },

  /* تنزيل ملف: عبر الجسر داخل التطبيق (يحفظ في Downloads/MINDOX)، وإلا متصفح عادي */
  async download(blob, filename) {
    if (this.native()) {
      const b64 = await this.blobToBase64(blob);
      window.MindoxBridge.saveFile(b64, filename, blob.type || 'application/octet-stream');
      App.toast('✓ ' + (I18n.lang === 'ar' ? 'حُفظ في التنزيلات' : I18n.lang === 'fr' ? 'Enregistré dans Téléchargements' : 'Saved to Downloads'));
      return;
    }
    const a = document.createElement('a');
    a.href = URL.createObjectURL(blob);
    a.download = filename;
    a.click();
    setTimeout(() => URL.revokeObjectURL(a.href), 5000);
  },

  /* مشاركة: جسر التطبيق > مشاركة الويب > تنزيل */
  async share(blob, filename, title) {
    if (this.native()) {
      const b64 = await this.blobToBase64(blob);
      window.MindoxBridge.shareFile(b64, filename, blob.type || 'application/octet-stream');
      return true;
    }
    const file = new File([blob], filename, { type: blob.type });
    if (navigator.canShare && navigator.canShare({ files: [file] })) {
      try { await navigator.share({ files: [file], title: title || filename }); return true; }
      catch (e) { if (e.name === 'AbortError') return true; }
    }
    this.download(blob, filename);
    return false;
  },

  /* اهتزاز خفيف عند الضغط (حيث يدعم) */
  buzz(ms) { try { if (navigator.vibrate) navigator.vibrate(ms || 8); } catch (e) {} },

  /* تحميل صورة من ملف */
  loadImage(file) {
    return new Promise((res, rej) => {
      const url = URL.createObjectURL(file);
      const img = new Image();
      img.onload = () => res({ img, url });
      img.onerror = () => { URL.revokeObjectURL(url); rej(new Error('bad image')); };
      img.src = url;
    });
  },

  canvasToBlob(canvas, type, q) {
    return new Promise(res => canvas.toBlob(b => res(b), type || 'image/png', q));
  },

  fmtBytes(n) {
    if (n < 1024) return n + ' B';
    if (n < 1048576) return (n / 1024).toFixed(1) + ' KB';
    if (n < 1073741824) return (n / 1048576).toFixed(2) + ' MB';
    return (n / 1073741824).toFixed(2) + ' GB';
  },

  esc(s) { const d = document.createElement('div'); d.textContent = s; return d.innerHTML; },

  /* عناصر واجهة */
  field(label, inner) {
    return `<label class="kfield"><span class="klabel">${label}</span>${inner}</label>`;
  },
  num(id, label, def, attrs) {
    return this.field(label, `<input type="number" inputmode="decimal" id="${id}" value="${def}" ${attrs || ''}>`);
  },
  txt(id, label, def, attrs) {
    return this.field(label, `<input type="text" id="${id}" value="${def || ''}" ${attrs || ''}>`);
  },
  area(id, label, rows, ph) {
    return this.field(label, `<textarea id="${id}" rows="${rows || 6}" placeholder="${ph || ''}"></textarea>`);
  },
  sel(id, label, options, def) {
    return this.field(label, `<select id="${id}">` + options.map(([v, l]) =>
      `<option value="${v}" ${v === def ? 'selected' : ''}>${l}</option>`).join('') + '</select>');
  },
  btn(id, label, cls) { return `<button class="btn ${cls || ''}" id="${id}">${label}</button>`; },
  out(id) { return `<div class="kout glass" id="${id}" hidden></div>`; },

  showOut(id, html) {
    const o = document.getElementById(id);
    o.hidden = false;
    o.innerHTML = html;
    o.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
  },
  err(id, msg) { this.showOut(id, `<div class="kerr">⚠️ ${this.esc(msg)}</div>`); },

  val(id) { return document.getElementById(id).value; },
  numVal(id) { const v = parseFloat(this.val(id)); return isNaN(v) ? null : v; },

  copyText(text, btn) {
    const done = () => App.toast(I18n.t('copied'));
    if (navigator.clipboard && navigator.clipboard.writeText) {
      navigator.clipboard.writeText(text).then(done).catch(() => this._copyOld(text, done));
    } else this._copyOld(text, done);
  },
  _copyOld(text, done) {
    const ta = document.createElement('textarea');
    ta.value = text;
    document.body.appendChild(ta);
    ta.select();
    try { document.execCommand('copy'); done(); } catch (e) {}
    ta.remove();
  }
};

/* سجل تسجيل الأدوات */
const ToolRegistry = {
  mods: {},
  register(id, mod) { this.mods[id] = mod; },
  has(id) { return !!this.mods[id]; },
  loaded: {},
  load(id) {
    return new Promise((resolve, reject) => {
      if (this.mods[id]) return resolve(this.mods[id]);
      if (this.loaded[id]) return this.loaded[id].then(resolve, reject);
      const t = MindoxSearch.find(id);
      if (!t) return reject(new Error('unknown tool'));
      const p = new Promise((res, rej) => {
        const s = document.createElement('script');
        s.src = `tools/${t.section.id}/${id}.js`;
        s.onload = () => this.mods[id] ? res(this.mods[id]) : rej(new Error('no register'));
        s.onerror = () => rej(new Error('load failed'));
        document.head.appendChild(s);
      });
      this.loaded[id] = p;
      p.then(resolve, reject);
    });
  }
};

/* جداول وحدات التحويل (الأساس: متر، غرام، م²، بايت، لتر) */
const UNITS = {
  length: { base: 'm', units: { mm: 0.001, cm: 0.01, m: 1, km: 1000, in: 0.0254, ft: 0.3048, yd: 0.9144, mi: 1609.344 } },
  weight: { base: 'g', units: { mg: 0.001, g: 1, kg: 1000, t: 1e6, oz: 28.349523125, lb: 453.59237 } },
  area: { base: 'm2', units: { cm2: 1e-4, m2: 1, km2: 1e6, ha: 1e4, ft2: 0.09290304, ac: 4046.8564224 } },
  data: { base: 'B', units: { B: 1, KB: 1024, MB: 1048576, GB: 1073741824, TB: 1099511627776, Kb: 128, Mb: 131072, Gb: 134217728 } },
  volume: { base: 'L', units: { mL: 0.001, L: 1, m3: 1000, gal: 3.785411784, cup: 0.2365882365, ft3: 28.316846592 } }
};
const UNIT_NAMES = {
  ar: { mm:'ملم', cm:'سم', m:'متر', km:'كم', in:'بوصة', ft:'قدم', yd:'ياردة', mi:'ميل',
    mg:'ملغ', g:'غرام', kg:'كغ', t:'طن', oz:'أونصة', lb:'رطل',
    cm2:'سم²', m2:'م²', km2:'كم²', ha:'هكتار', ft2:'قدم²', ac:'فدان',
    B:'بايت', KB:'كيلوبايت', MB:'ميغابايت', GB:'غيغابايت', TB:'تيرابايت', Kb:'كيلوبت', Mb:'ميغابت', Gb:'غيغابت',
    mL:'مل', L:'لتر', m3:'م³', gal:'غالون', cup:'كوب', ft3:'قدم³' },
  fr: { mm:'mm', cm:'cm', m:'m', km:'km', in:'po', ft:'pi', yd:'yd', mi:'mi',
    mg:'mg', g:'g', kg:'kg', t:'t', oz:'oz', lb:'lb',
    cm2:'cm²', m2:'m²', km2:'km²', ha:'ha', ft2:'pi²', ac:'acre',
    B:'o', KB:'Ko', MB:'Mo', GB:'Go', TB:'To', Kb:'Kbit', Mb:'Mbit', Gb:'Gbit',
    mL:'mL', L:'L', m3:'m³', gal:'gal', cup:'tasse', ft3:'pi³' },
  en: { mm:'mm', cm:'cm', m:'m', km:'km', in:'in', ft:'ft', yd:'yd', mi:'mi',
    mg:'mg', g:'g', kg:'kg', t:'t', oz:'oz', lb:'lb',
    cm2:'cm²', m2:'m²', km2:'km²', ha:'ha', ft2:'ft²', ac:'acre',
    B:'B', KB:'KB', MB:'MB', GB:'GB', TB:'TB', Kb:'Kbit', Mb:'Mbit', Gb:'Gbit',
    mL:'mL', L:'L', m3:'m³', gal:'gal', cup:'cup', ft3:'ft³' }
};

/* قالب أداة محوّل وحدات جاهز */
function renderUnitConverter(c, kind, extra) {
  const U = UNITS[kind], names = UNIT_NAMES[I18n.lang] || UNIT_NAMES.en;
  const keys = Object.keys(U.units);
  const opts = keys.map(k => [k, names[k] || k]);
  c.innerHTML = `
    ${Kit.num('uc-val', I18n.t('value') || '', '1')}
    <div class="kgrid2">
      ${Kit.sel('uc-from', I18n.t('from') || '', opts)}
      ${Kit.sel('uc-to', I18n.t('to') || '', opts, keys[2] || keys[0])}
    </div>
    ${Kit.out('uc-out')}`;
  const calc = () => {
    const v = Kit.numVal('uc-val');
    if (v === null) return Kit.err('uc-out', I18n.lang === 'ar' ? 'أدخل رقماً' : 'Enter a number');
    let r;
    if (kind === 'temp') r = extra(Kit.val('uc-from'), Kit.val('uc-to'), v);
    else r = v * U.units[Kit.val('uc-from')] / U.units[Kit.val('uc-to')];
    const fmt = x => Math.abs(x) >= 1e9 || (Math.abs(x) < 1e-6 && x !== 0) ? x.toExponential(4) : +x.toFixed(6);
    Kit.showOut('uc-out', `<div class="kstat"><span>${v} ${names[Kit.val('uc-from')]}</span><b>= ${fmt(r)} ${names[Kit.val('uc-to')]}</b></div>`);
  };
  ['uc-val', 'uc-from', 'uc-to'].forEach(i => document.getElementById(i).addEventListener('input', calc));
  calc();
}

/* ===== ImgKit: بنية مشتركة لأدوات الصور ===== */
const ImgKit = {
  /* زر اختيار صورة + معاينة أصلية */
  picker(c, { multiple, onload } = {}) {
    const ar = I18n.lang === 'ar';
    const drop = document.createElement('div');
    drop.className = 'drop';
    drop.innerHTML = `📷 ${ar ? (multiple ? 'اضغط لاختيار صور' : 'اضغط لاختيار صورة') : (multiple ? 'Tap to pick images' : 'Tap to pick an image')}`;
    c.appendChild(drop);
    const prev = document.createElement('div');
    prev.className = 'tool-body';
    c.appendChild(prev);
    drop.onclick = async () => {
      const files = await Kit.openFiles('image/*', multiple);
      if (!files.length) return;
      const imgs = [];
      for (const f of files) {
        try { const { img, url } = await Kit.loadImage(f); imgs.push({ img, url, file: f }); }
        catch (e) { App.toast(ar ? 'ملف غير صالح: ' + f.name : 'Invalid file: ' + f.name); }
      }
      if (!imgs.length) return;
      prev.innerHTML = imgs.map((x, i) => `
        <div class="kout glass">
          <div class="kstat"><span>${Kit.esc(x.file.name)}</span><b>${x.img.naturalWidth}×${x.img.naturalHeight} · ${Kit.fmtBytes(x.file.size)}</b></div>
        </div>`).join('');
      onload(imgs, prev);
    };
    return prev;
  },

  /* عرض نتيجة كانفس مع أزرار التنزيل والمشاركة */
  async showResult(canvas, info, filename, type) {
    type = type || 'image/png';
    const blob = await Kit.canvasToBlob(canvas, type, info && info.q);
    const url = URL.createObjectURL(blob);
    const ar = I18n.lang === 'ar';
    let delta = '';
    if (info && info.before) {
      const d = Math.round((1 - blob.size / info.before) * 100);
      delta = d > 0 ? ` (−${d}%)` : d < 0 ? ` <span style="color:#f87171">(+${-d}%)</span>` : ' (0%)';
    }
    const div = document.createElement('div');
    div.className = 'kout glass';
    div.innerHTML = `
      ${info && info.before ? `<div class="kstat"><span>${ar ? 'قبل' : 'Before'}</span><b>${Kit.fmtBytes(info.before)}</b></div>` : ''}
      <div class="kstat"><span>${ar ? 'بعد' : 'After'}</span><b>${Kit.fmtBytes(blob.size)}${delta}</b></div>
      <img class="kimg" src="${url}">
      <div class="krow" style="margin-top:8px">
        ${Kit.btn('ir-dl', '⬇ ' + I18n.t('download'))}
        ${Kit.btn('ir-sh', '📤 ' + I18n.t('share'), 'ghost')}
      </div>`;
    div.querySelector('#ir-dl').onclick = () => Kit.download(blob, filename);
    div.querySelector('#ir-sh').onclick = () => Kit.share(blob, filename, filename);
    const now = Date.now();
    if (!ImgKit._lastToast || now - ImgKit._lastToast > 1500) {
      ImgKit._lastToast = now;
      App.toast('✓ ' + (ar ? 'جاهز' : 'Ready'));
    }
    return div;
  },

  /* عرض Blob جاهز (بدون إعادة ترميز) مع أزرار التنزيل والمشاركة */
  async showBlob(blob, info, filename) {
    const url = URL.createObjectURL(blob);
    const ar = I18n.lang === 'ar';
    let delta = '';
    if (info && info.before) {
      const d = Math.round((1 - blob.size / info.before) * 100);
      delta = d > 0 ? ` (−${d}%)` : d < 0 ? ` <span style="color:#f87171">(+${-d}%)</span>` : ' (0%)';
    }
    const div = document.createElement('div');
    div.className = 'kout glass';
    div.innerHTML = `
      ${info && info.before ? `<div class="kstat"><span>${ar ? 'قبل' : 'Before'}</span><b>${Kit.fmtBytes(info.before)}</b></div>` : ''}
      <div class="kstat"><span>${ar ? 'بعد' : 'After'}</span><b>${Kit.fmtBytes(blob.size)}${delta}</b></div>
      <img class="kimg" src="${url}">
      <div class="krow" style="margin-top:8px">
        ${Kit.btn('ir-dl', '⬇ ' + I18n.t('download'))}
        ${Kit.btn('ir-sh', '📤 ' + I18n.t('share'), 'ghost')}
      </div>`;
    div.querySelector('#ir-dl').onclick = () => Kit.download(blob, filename);
    div.querySelector('#ir-sh').onclick = () => Kit.share(blob, filename, filename);
    return div;
  },

  /* رسم صورة على كانفس بأبعاد محددة */
  draw(img, w, h) {
    const cv = document.createElement('canvas');
    cv.width = w; cv.height = h;
    cv.getContext('2d').drawImage(img, 0, 0, w, h);
    return cv;
  },

  /* تحويل صيغة (مع خلفية بيضاء لـ JPEG) */
  async convert(file, img, type, q, name) {
    const cv = this.draw(img, img.naturalWidth, img.naturalHeight);
    if (type === 'image/jpeg') {
      const ctx = cv.getContext('2d');
      ctx.globalCompositeOperation = 'destination-over';
      ctx.fillStyle = '#ffffff';
      ctx.fillRect(0, 0, cv.width, cv.height);
      ctx.globalCompositeOperation = 'source-over';
    }
    const base = (file.name || 'image').replace(/\.[^.]+$/, '');
    const ext = { 'image/jpeg': 'jpg', 'image/png': 'png', 'image/webp': 'webp' }[type];
    return this.showResult(cv, { before: file.size, q }, `${base}.${ext}`, type);
  }
};

/* ===== QrKit: توليد وقراءة QR ===== */
const QrKit = {
  matrix(text, ec) {
    const q = qrcode(0, ec || 'M');
    q.addData(text);
    q.make();
    return q;
  },
  draw(text, { size, fg, bg, ec } = {}) {
    size = size || 512;
    const q = this.matrix(text, ec || (fg !== '#000000' ? 'H' : 'M'));
    const n = q.getModuleCount();
    const cell = Math.floor(size / (n + 8));
    const S = cell * (n + 8);
    const cv = document.createElement('canvas');
    cv.width = cv.height = S;
    const ctx = cv.getContext('2d');
    ctx.fillStyle = bg || '#ffffff';
    ctx.fillRect(0, 0, S, S);
    ctx.fillStyle = fg || '#000000';
    for (let r = 0; r < n; r++)
      for (let cc = 0; cc < n; cc++)
        if (q.isDark(r, cc)) ctx.fillRect((cc + 4) * cell, (r + 4) * cell, cell, cell);
    return cv;
  },
  async addLogo(cv, file, img) {
    const ctx = cv.getContext('2d');
    const S = cv.width, r = S * 0.11;
    ctx.fillStyle = '#ffffff';
    const cx = S / 2, cy = S / 2;
    ctx.beginPath();
    ctx.arc(cx, cy, r * 1.25, 0, 7);
    ctx.fill();
    const side = Math.min(img.naturalWidth, img.naturalHeight);
    ctx.save();
    ctx.beginPath();
    ctx.arc(cx, cy, r, 0, 7);
    ctx.clip();
    ctx.drawImage(img, (img.naturalWidth - side) / 2, (img.naturalHeight - side) / 2, side, side, cx - r, cy - r, r * 2, r * 2);
    ctx.restore();
  },
  result(cv, name) {
    return ImgKit.showResult(cv, null, name || 'mindox-qr.png', 'image/png');
  },
  /* واجهة مولد موحّدة: حقول + توليد مباشر */
  generator(c, fieldsHtml, buildPayload, opts) {
    const ar = I18n.lang === 'ar';
    const wrap = document.createElement('div');
    wrap.className = 'tool-body';
    wrap.innerHTML = fieldsHtml + `<div data-qg-res></div>`;
    c.appendChild(wrap);
    const res = wrap.querySelector('[data-qg-res]');
    let deb;
    const run = async () => {
      if (!wrap.isConnected) return; /* الأداة أُغلقت */
      const text = buildPayload();
      if (!text) { res.innerHTML = ''; return; }
      const cv = QrKit.draw(text, opts && opts());
      res.innerHTML = '';
      res.appendChild(await QrKit.result(cv));
    };
    wrap.querySelectorAll('input,select,textarea').forEach(el => el.addEventListener('input', () => {
      clearTimeout(deb);
      deb = setTimeout(run, 250);
    }));
    run();
  },
  escapeWifi(s) { return s.replace(/([\\;,:"'])/g, '\\$1'); }
};

/* ===== FileKit: مخزن ملفات محلي (IndexedDB) ===== */
const FileKit = {
  async put(name, blob) {
    const db = await MindoxDB.open();
    return new Promise((res, rej) => {
      const tx = db.transaction('files', 'readwrite');
      const req = tx.objectStore('files').put({ name, type: blob.type || '', size: blob.size, blob, at: Date.now() });
      req.onsuccess = () => res(req.result);
      req.onerror = () => rej(req.error);
    });
  },
  async list() {
    const db = await MindoxDB.open();
    return new Promise((res, rej) => {
      const out = [];
      const cur = db.transaction('files').objectStore('files').openCursor();
      cur.onsuccess = e => {
        const c = e.target.result;
        if (c) { out.push({ id: c.key, name: c.value.name, type: c.value.type, size: c.value.size, at: c.value.at }); c.continue(); }
        else res(out.sort((a, b) => b.at - a.at));
      };
      cur.onerror = () => rej(cur.error);
    });
  },
  async get(id) {
    const db = await MindoxDB.open();
    return new Promise((res, rej) => {
      const req = db.transaction('files').objectStore('files').get(id);
      req.onsuccess = () => res(req.result);
      req.onerror = () => rej(req.error);
    });
  },
  async del(id) {
    const db = await MindoxDB.open();
    return new Promise((res, rej) => {
      const tx = db.transaction('files', 'readwrite');
      tx.objectStore('files').delete(id);
      tx.oncomplete = res;
      tx.onerror = () => rej(tx.error);
    });
  },
  isText(name, type) {
    return (type && (type.startsWith('text/') || type === 'application/json')) || /\.(txt|md|json|csv|html|css|js|xml|log)$/i.test(name);
  }
};
