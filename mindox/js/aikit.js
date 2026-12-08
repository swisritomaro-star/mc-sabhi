/* MINDOX - AiKit: ذكاء محلي حقيقي — OCR مدمج (tesseract), نماذج اختيارية قابلة للتنزيل
   (transformers.js)، إزالة خلفية خوارزمية، تحسين صور، تلخيص استخراجي، معالجة نصوص.
   لا مفاتيح API، لا خوادم؛ النماذج الكبيرة تُنزَّل فقط بموافقة المستخدم مع عرض الحجم. */
const AiKit = {
  /* ================= transformers.js (تحميل كسول) ================= */
  _tfP: null,
  tf() {
    if (!this._tfP) {
      this._tfP = import('./lib/transformers.min.js').then(T => {
        T.env.allowLocalModels = false;   /* النماذج من HF فقط، وتُخزَّن في Cache Storage */
        T.env.useBrowserCache = true;
        return T;
      });
    }
    return this._tfP;
  },

  /* ================= سجل النماذج القابلة للتنزيل ================= */
  /* الأحجام تقريبية (~) وتُعرض للمستخدم قبل الموافقة */
  MODELS: [
    { id: 'vit-classify', task: 'image-classification', hf: 'Xenova/vit-base-patch16-224', mb: 88,
      ar: 'تصنيف الصور (ViT)', en: 'Image classification (ViT)', fr: "Classification d'images (ViT)" },
    { id: 'whisper-tiny', task: 'automatic-speech-recognition', hf: 'Xenova/whisper-tiny', mb: 41,
      ar: 'تحويل الكلام إلى نص دون اتصال (Whisper Tiny)', en: 'Offline speech to text (Whisper Tiny)', fr: 'Parole en texte hors ligne (Whisper Tiny)' }
  ],
  modelName(m) { return m[I18n.lang] || m.en; },
  _dlKey(id) { return 'mindox-model-' + id; },
  isDownloaded(id) { return localStorage.getItem(this._dlKey(id)) === '1'; },
  _pipes: {},

  /* تنزيل نموذج بموافقة المستخدم، مع تقدم حقيقي */
  async downloadModel(id, onProgress) {
    const m = this.MODELS.find(x => x.id === id);
    if (!m) throw new Error('unknown model');
    const T = await this.tf();
    const pipe = await T.pipeline(m.task, m.hf, {
      quantized: true,
      progress_callback: p => {
        if (onProgress && p.status === 'progress' && p.total) {
          onProgress(Math.round(p.loaded / p.total * 100), p.file || '');
        } else if (onProgress && p.status === 'done') onProgress(100, p.file || '');
      }
    });
    localStorage.setItem(this._dlKey(id), '1');
    this._pipes[id] = pipe;
    return pipe;
  },
  /* الحصول على النموذج إن كان منزَّلاً (بدون تنزيل صامت) */
  async getModel(id) {
    if (this._pipes[id]) return this._pipes[id];
    if (!this.isDownloaded(id)) return null;
    const m = this.MODELS.find(x => x.id === id);
    const T = await this.tf();
    this._pipes[id] = await T.pipeline(m.task, m.hf, { quantized: true });
    return this._pipes[id];
  },
  async removeModel(id) {
    delete this._pipes[id];
    localStorage.removeItem(this._dlKey(id));
    const m = this.MODELS.find(x => x.id === id);
    if (!m || !('caches' in window)) return;
    try {
      const keys = await caches.keys();
      for (const k of keys) {
        const c = await caches.open(k);
        const reqs = await c.keys();
        for (const r of reqs) if (r.url.includes(m.hf)) await c.delete(r);
      }
    } catch (e) {}
  },

  /* ================= OCR محلي مدمج (tesseract) ================= */
  _tessW: null, _tessLangs: '',
  async ocrWorker(langs, logger) {
    langs = langs || 'eng';
    if (this._tessW && this._tessLangs === langs) return this._tessW;
    if (this._tessW) { try { await this._tessW.terminate(); } catch (e) {} this._tessW = null; }
    this._tessW = await Tesseract.createWorker(langs.split('+'), 1, {
      workerPath: 'js/lib/worker.min.js',
      corePath: 'js/lib/tcore',
      langPath: 'js/lib/tessdata',
      gzip: true,
      cacheMethod: 'write',
      logger: logger || (() => {})
    });
    this._tessLangs = langs;
    Kit.onTeardown(() => this.terminateOcr());
    return this._tessW;
  },
  async terminateOcr() {
    if (this._tessW) { try { await this._tessW.terminate(); } catch (e) {} this._tessW = null; this._tessLangs = ''; }
  },
  async ocr(input, langs, onProgress) {
    const w = await this.ocrWorker(langs, m => {
      if (onProgress && m.status === 'recognizing text') onProgress(Math.round((m.progress || 0) * 100));
    });
    const { data } = await w.recognize(input);
    return data;
  },

  /* ================= إزالة الخلفية الخوارزمية =================
     تعبئة فيضانية من الحدود بلون الزوايا؛ فعّالة مع الخلفيات الموحّدة.
     opts: { tol (0-100), feather (px), color [r,g,b] يدوي اختياري } */
  bgRemove(canvas, opts = {}) {
    const tol = opts.tol != null ? opts.tol : 32;
    const ctx = canvas.getContext('2d');
    const { width: W, height: H } = canvas;
    const img = ctx.getImageData(0, 0, W, H);
    const d = img.data;
    const bg = opts.color || (() => {
      /* متوسط ألوان الزوايا الأربع (عينة 8×8) */
      const pts = [[0, 0], [W - 8, 0], [0, H - 8], [W - 8, H - 8]];
      let r = 0, g = 0, b = 0, n = 0;
      for (const [px, py] of pts) {
        for (let y = py; y < py + 8; y++) for (let x = px; x < px + 8; x++) {
          const i = (y * W + x) * 4; r += d[i]; g += d[i + 1]; b += d[i + 2]; n++;
        }
      }
      return [r / n, g / n, b / n];
    })();
    const t2 = tol * tol * 3;
    const close = i => {
      const dr = d[i] - bg[0], dg = d[i + 1] - bg[1], db = d[i + 2] - bg[2];
      return dr * dr + dg * dg + db * db <= t2;
    };
    /* BFS من كل بكسلات الحدود */
    const mask = new Uint8Array(W * H);
    const qx = new Int32Array(W * H), qy = new Int32Array(W * H);
    let qh = 0, qt = 0;
    const push = (x, y) => {
      const p = y * W + x;
      if (mask[p]) return;
      const i = p * 4;
      if (!close(i)) return;
      mask[p] = 1; qx[qt] = x; qy[qt] = y; qt++;
    };
    for (let x = 0; x < W; x++) { push(x, 0); push(x, H - 1); }
    for (let y = 0; y < H; y++) { push(0, y); push(W - 1, y); }
    while (qh < qt) {
      const x = qx[qh], y = qy[qh]; qh++;
      if (x > 0) push(x - 1, y);
      if (x < W - 1) push(x + 1, y);
      if (y > 0) push(x, y - 1);
      if (y < H - 1) push(x, y + 1);
    }
    /* تنعيم حواف القناع (ريشة) */
    const f = Math.max(0, Math.min(10, opts.feather != null ? opts.feather : 1));
    let alpha = mask;
    if (f > 0) {
      const a2 = new Float32Array(W * H);
      for (let i = 0; i < mask.length; i++) a2[i] = mask[i];
      for (let pass = 0; pass < f; pass++) {
        const src = Float32Array.from(a2);
        for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) {
          let s = 0, n = 0;
          for (let dy = -1; dy <= 1; dy++) for (let dx = -1; dx <= 1; dx++) {
            const xx = x + dx, yy = y + dy;
            if (xx < 0 || yy < 0 || xx >= W || yy >= H) continue;
            s += src[yy * W + xx]; n++;
          }
          a2[y * W + x] = s / n;
        }
      }
      alpha = a2;
    }
    let removed = 0;
    for (let p = 0; p < W * H; p++) {
      const a = alpha[p];
      if (a > 0) { d[p * 4 + 3] = Math.round(d[p * 4 + 3] * (1 - a)); if (a > 0.5) removed++; }
    }
    ctx.putImageData(img, 0, 0);
    return { bgColor: bg, removedPct: Math.round(removed / (W * H) * 100) };
  },

  /* ================= تحسين الصور (كانفس) ================= */
  enhance: {
    autoContrast(canvas) {
      const ctx = canvas.getContext('2d');
      const { width: W, height: H } = canvas;
      const img = ctx.getImageData(0, 0, W, H);
      const d = img.data;
      const hist = new Uint32Array(256);
      for (let i = 0; i < d.length; i += 4) {
        const l = (d[i] * 299 + d[i + 1] * 587 + d[i + 2] * 114) / 1000 | 0;
        hist[l]++;
      }
      const total = d.length / 4;
      let lo = 0, hi = 255, acc = 0;
      const cut = total * 0.01;
      for (let i = 0; i < 256; i++) { acc += hist[i]; if (acc > cut) { lo = i; break; } }
      acc = 0;
      for (let i = 255; i >= 0; i--) { acc += hist[i]; if (acc > cut) { hi = i; break; } }
      if (hi <= lo + 10) return { lo, hi, changed: false };
      const k = 255 / (hi - lo);
      for (let i = 0; i < d.length; i += 4) {
        d[i] = Math.max(0, Math.min(255, (d[i] - lo) * k));
        d[i + 1] = Math.max(0, Math.min(255, (d[i + 1] - lo) * k));
        d[i + 2] = Math.max(0, Math.min(255, (d[i + 2] - lo) * k));
      }
      ctx.putImageData(img, 0, 0);
      return { lo, hi, changed: true };
    },
    sharpen(canvas, amount = 0.6) {
      const ctx = canvas.getContext('2d');
      const { width: W, height: H } = canvas;
      const src = ctx.getImageData(0, 0, W, H);
      const out = ctx.createImageData(W, H);
      const s = src.data, o = out.data;
      const k = [0, -amount, 0, -amount, 1 + 4 * amount, -amount, 0, -amount, 0];
      for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) {
        const p = (y * W + x) * 4;
        for (let ch = 0; ch < 3; ch++) {
          let v = 0;
          for (let dy = -1; dy <= 1; dy++) for (let dx = -1; dx <= 1; dx++) {
            const xx = Math.min(W - 1, Math.max(0, x + dx));
            const yy = Math.min(H - 1, Math.max(0, y + dy));
            v += s[(yy * W + xx) * 4 + ch] * k[(dy + 1) * 3 + (dx + 1)];
          }
          o[p + ch] = Math.max(0, Math.min(255, v));
        }
        o[p + 3] = s[p + 3];
      }
      ctx.putImageData(out, 0, 0);
    },
    denoise(canvas, amount = 0.5) {
      const ctx = canvas.getContext('2d');
      const { width: W, height: H } = canvas;
      const src = ctx.getImageData(0, 0, W, H);
      const out = ctx.createImageData(W, H);
      const s = src.data, o = out.data;
      for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) {
        const p = (y * W + x) * 4;
        for (let ch = 0; ch < 3; ch++) {
          let sum = 0, n = 0;
          for (let dy = -1; dy <= 1; dy++) for (let dx = -1; dx <= 1; dx++) {
            const xx = Math.min(W - 1, Math.max(0, x + dx));
            const yy = Math.min(H - 1, Math.max(0, y + dy));
            sum += s[(yy * W + xx) * 4 + ch]; n++;
          }
          o[p + ch] = s[p + ch] * (1 - amount) + (sum / n) * amount;
        }
        o[p + 3] = s[p + 3];
      }
      ctx.putImageData(out, 0, 0);
    },
    /* سطوع/تباين/تشبع عبر مرشح الكانفس الأصلي */
    adjust(canvas, { brightness = 1, contrast = 1, saturate = 1 }) {
      const tmp = document.createElement('canvas');
      tmp.width = canvas.width; tmp.height = canvas.height;
      const tc = tmp.getContext('2d');
      tc.filter = `brightness(${brightness}) contrast(${contrast}) saturate(${saturate})`;
      tc.drawImage(canvas, 0, 0);
      const ctx = canvas.getContext('2d');
      ctx.clearRect(0, 0, canvas.width, canvas.height);
      ctx.drawImage(tmp, 0, 0);
    }
  },

  /* ================= تلخيص استخراجي (تكرار الكلمات) ================= */
  AR_STOPS: ('في من على إلى عن أن إن كان ما لا لم لن هذا هذه ذلك التي الذي هو هي أو ثم قد كل بعض غير بين عند بعد قبل أيضا كما حيث إذ إذا لكن بل حتى لقد وقد هناك هنا أي لها له لهم منها منه فيها فيه عليها عليه إليها إليه عندما بينما لأن لأنها بأن كأن مثل مثلما ذو ذات أولئك تلك هؤلاء أنا نحن أنت هو هي هم هن يكون تكون كانت يتم تم يكونون أكثر أقل جدا فقط الآن دون لدى لديه عبر ضد نحو خلال حول أمام خلف تحت فوق داخل خارج مع لديهم' ).split(' '),
  EN_STOPS: 'the a an and or but if then else of to in on at for with from by is are was were be been it its this that these those as not no so such more most other some any each you your we our they their he she his her'.split(' '),
  summarize(text, ratio = 0.3) {
    const norm = s => s.replace(/[أإآ]/g, 'ا').replace(/ة/g, 'ه').replace(/ى/g, 'ي').replace(/ـ/g, '').toLowerCase();
    const stops = new Set([...this.AR_STOPS.map(norm), ...this.EN_STOPS]);
    const sents = text.split(/(?<=[.!؟?؛\n])/).map(s => s.trim()).filter(s => s.length > 15);
    if (sents.length <= 2) return { summary: text.trim(), kept: sents.length, total: sents.length, algo: 'extractive' };
    const freq = {};
    sents.forEach(s => norm(s).split(/[^\p{L}\p{N}]+/u).forEach(w => {
      if (w.length < 3 || stops.has(w) || /^\d+$/.test(w)) return;
      freq[w] = (freq[w] || 0) + 1;
    }));
    const scored = sents.map((s, i) => {
      const words = norm(s).split(/[^\p{L}\p{N}]+/u).filter(w => w.length >= 3 && !stops.has(w));
      let sc = 0;
      words.forEach(w => sc += freq[w] || 0);
      sc = words.length ? sc / Math.sqrt(words.length) : 0;
      if (i === 0) sc *= 1.15; /* الجملة الأولى غالباً افتتاحية */
      return { s, sc, i };
    });
    const keep = Math.max(1, Math.round(sents.length * Math.min(0.9, Math.max(0.1, ratio))));
    const top = scored.slice().sort((a, b) => b.sc - a.sc).slice(0, keep).sort((a, b) => a.i - b.i);
    return { summary: top.map(x => x.s).join(' '), kept: top.length, total: sents.length, algo: 'extractive' };
  },

  /* ================= معالجة النصوص ================= */
  textOps: {
    trimLines: t => t.split('\n').map(l => l.trim()).join('\n'),
    removeEmpty: t => t.split('\n').filter(l => l.trim()).join('\n'),
    dedupeLines: t => [...new Set(t.split('\n'))].join('\n'),
    sortAZ: t => t.split('\n').sort((a, b) => a.localeCompare(b, 'ar')).join('\n'),
    sortLen: t => t.split('\n').sort((a, b) => a.length - b.length).join('\n'),
    removeDiacritics: t => t.replace(/[ً-ٰٟ]/g, ''),
    removeTatweel: t => t.replace(/ـ/g, ''),
    normalizeAlef: t => t.replace(/[أإآ]/g, 'ا'),
    extractEmails: t => (t.match(/[\w.+-]+@[\w-]+\.[\w.-]+/g) || []).join('\n'),
    extractUrls: t => (t.match(/https?:\/\/[^\s<>"']+/g) || []).join('\n'),
    extractNumbers: t => (t.match(/-?\d[\d,]*\.?\d*/g) || []).join('\n'),
    slugify: t => t.toLowerCase().trim().replace(/[أإآ]/g, 'a').replace(/[^\p{L}\p{N}]+/gu, '-').replace(/^-+|-+$/g, ''),
    upper: t => t.toUpperCase(),
    lower: t => t.toLowerCase(),
    titleCase: t => t.replace(/(^|\s)[a-z]/g, m => m.toUpperCase()),
    reverseLines: t => t.split('\n').reverse().join('\n'),
    removeHashtags: t => t.replace(/#[^\s#]+/g, '').replace(/[ \t]{2,}/g, ' '),
    removeMentions: t => t.replace(/@[^\s@]+/g, '').replace(/[ \t]{2,}/g, ' ')
  },

  /* ================= أدوات صناع المحتوى (قوالب حقيقية) ================= */
  creator: {
    titles(topic, ar) {
      const t = topic.trim();
      const pat = ar ? [
        `${t}: الدليل الشامل للمبتدئين`,
        `7 أخطاء شائعة في ${t} وكيف تتجنبها`,
        `كيف تبدأ في ${t} من الصفر؟`,
        `${t} ببساطة: شرح خطوة بخطوة`,
        `أسرار ${t} التي لا يخبرك بها أحد`,
        `قبل أن تبدأ في ${t}، شاهد هذا`,
        `${t} في ${new Date().getFullYear()}: كل ما تحتاج معرفته`
      ] : [
        `${t}: The Complete Beginner's Guide`,
        `7 Common ${t} Mistakes (and How to Avoid Them)`,
        `How to Start ${t} From Scratch`,
        `${t} Explained Simply, Step by Step`,
        `${t} Secrets Nobody Tells You`,
        `Watch This Before Starting ${t}`,
        `${t} in ${new Date().getFullYear()}: Everything You Need`
      ];
      return pat.join('\n');
    },
    hashtags(keywords) {
      const words = keywords.split(/[\s,،]+/).map(w => w.trim()).filter(Boolean);
      const tags = new Set();
      words.forEach(w => tags.add('#' + w.replace(/[^\p{L}\p{N}_]/gu, '')));
      if (words.length > 1) tags.add('#' + words.join('').replace(/[^\p{L}\p{N}_]/gu, ''));
      words.slice(0, 3).forEach(w => tags.add('#' + w.replace(/[^\p{L}\p{N}_]/gu, '') + '_tips'));
      return [...tags].filter(t => t.length > 1).join(' ');
    },
    productDesc(name, features, ar) {
      const feats = features.split('\n').map(f => f.trim()).filter(Boolean);
      if (ar) {
        return `✨ ${name}\n\n${feats.map(f => `✔️ ${f}`).join('\n')}\n\n🚚 توصيل سريع | 💯 جودة مضمونة\n📩 للطلب راسلنا في الخاص`;
      }
      return `✨ ${name}\n\n${feats.map(f => `✔️ ${f}`).join('\n')}\n\n🚚 Fast delivery | 💯 Quality guaranteed\n📩 DM to order`;
    },
    bio(name, field, ar) {
      return ar
        ? `👋 ${name}\n💼 ${field}\n📍 المغرب\n📩 للتواصل: الرسائل الخاصة`
        : `👋 ${name}\n💼 ${field}\n📍 Morocco\n📩 Contact: DM`;
    },
    ideas(topic, ar) {
      const t = topic.trim();
      const pats = ar ? [
        `فيديو: جولة في يوم عملك في ${t}`,
        `منشور: قبل/بعد — نتيجة حقيقية في ${t}`,
        `فيديو قصير: 3 نصائح سريعة عن ${t}`,
        `منشور سؤال: ما أكبر تحدٍ واجهك في ${t}؟`,
        `فيديو: أدواتك المفضلة في ${t}`,
        `قصة: كيف بدأت في ${t}`,
        `منشور: خرافات شائعة عن ${t}`,
        `بث مباشر: أسئلة وأجوبة عن ${t}`
      ] : [
        `Video: a day in your ${t} work life`,
        `Post: before/after — a real ${t} result`,
        `Short: 3 quick ${t} tips`,
        `Question post: what's your biggest ${t} challenge?`,
        `Video: your favorite ${t} tools`,
        `Story: how you got started in ${t}`,
        `Post: common ${t} myths`,
        `Live: ${t} Q&A`
      ];
      return pats.join('\n');
    }
  },

  /* ================= صوت → نص: تجهيز الصوت لـ Whisper ================= */
  async audioTo16k(file) {
    const AC = window.AudioContext || window.webkitAudioContext;
    const ac = new AC();
    const buf = await ac.decodeAudioData(await file.arrayBuffer());
    const src = buf.getChannelData(0);
    const rate = buf.sampleRate;
    const target = 16000;
    const ratio = rate / target;
    const out = new Float32Array(Math.floor(src.length / ratio));
    for (let i = 0; i < out.length; i++) out[i] = src[Math.floor(i * ratio)];
    ac.close();
    return out;
  }
};
