/* MINDOX e2e: اختبار وظيفي لأدوات الذكاء الاصطناعي والصور والـOCR (المرحلة 5، 11 أداة)
   يشمل تنزيلات حقيقية للنماذج (إنترنت) ومعالجة محلية حقيقية */
const puppeteer = require('puppeteer-core');

const BASE = 'http://localhost:8611/';
let failures = 0;
const ok = (name, cond, extra) => {
  console.log((cond ? 'PASS' : 'FAIL') + ' | ' + name + (extra ? ' | ' + extra : ''));
  if (!cond) failures++;
};

(async () => {
  const b = await puppeteer.launch({ executablePath: '/usr/bin/google-chrome', headless: 'new', args: ['--no-sandbox'] });
  const p = await b.newPage();
  p.on('pageerror', e => console.log('  pageerror:', e.message.slice(0, 120)));
  await p.goto(BASE, { waitUntil: 'networkidle0' });
  await p.evaluate(() => { localStorage.clear(); });
  await p.setBypassCSP(true);

  const go = async id => {
    await p.evaluate(t => Nav.go('tool/' + t), id);
    await new Promise(r => setTimeout(r, 400));
  };
  const set = (sel, v) => p.evaluate((s, val) => {
    const el = document.querySelector('#view ' + s);
    el.value = val;
    el.dispatchEvent(new Event('input', { bubbles: true }));
    el.dispatchEvent(new Event('change', { bubbles: true }));
  }, sel, String(v));
  const click = sel => p.evaluate(s => { document.querySelector('#view ' + s).click(); }, sel);
  const out = sel => p.evaluate(s => {
    const el = document.querySelector('#view ' + s);
    return el ? el.innerText : null;
  }, sel);
  const waitOut = async (sel, pred, ms) => {
    const t0 = Date.now();
    while (Date.now() - t0 < (ms || 15000)) {
      const t = await out(sel);
      if (pred(t)) return t;
      await new Promise(r => setTimeout(r, 400));
    }
    return await out(sel);
  };
  /* حقن ملف صورة مرسوم في الصفحة عبر Kit.openFiles */
  const stubImageFile = (drawFn, name) => p.evaluate((src, fname) => {
    const cv = document.createElement('canvas');
    cv.width = 480; cv.height = 240;
    const x = cv.getContext('2d');
    eval(src)(x, cv);
    return new Promise(res => cv.toBlob(blob => {
      const file = new File([blob], fname, { type: 'image/png' });
      Kit.openFiles = async () => [file];
      res(true);
    }, 'image/png'));
  }, drawFn.toString(), name || 'test.png');

  /* ---------- ai-ocr: صورة نص إنجليزي ---------- */
  await go('ai-ocr');
  await set('#aocr-lang', 'eng');
  await stubImageFile((x, cv) => {
    x.fillStyle = '#fff'; x.fillRect(0, 0, cv.width, cv.height);
    x.fillStyle = '#000'; x.font = 'bold 44px sans-serif';
    x.fillText('MINDOX OCR TEST 42', 20, 120);
  });
  await click('.drop');
  let t = await waitOut('#aocr-text', v => v && v.trim().length > 5, 30000);
  /* textarea: القيمة ليست في innerText */
  t = await p.evaluate(() => (document.querySelector('#view #aocr-text') || {}).value || '');
  ok('ai-ocr eng reads text', /MINDOX/.test(t) && /42/.test(t), JSON.stringify(t.slice(0, 60)));

  /* ---------- ai-ocr: عربي ---------- */
  await go('ai-ocr');
  await set('#aocr-lang', 'ara');
  await stubImageFile((x, cv) => {
    x.fillStyle = '#fff'; x.fillRect(0, 0, cv.width, cv.height);
    x.fillStyle = '#000'; x.font = 'bold 48px serif';
    x.fillText('مين دوكس', 140, 120);
  });
  await click('.drop');
  await waitOut('#aocr-text', () => false, 20000);
  t = await p.evaluate(() => (document.querySelector('#view #aocr-text') || {}).value || '');
  ok('ai-ocr ara returns arabic chars', /[؀-ۿ]/.test(t) && t.trim().length >= 4, JSON.stringify(t.slice(0, 40)));

  /* ---------- ai-bg-remove ---------- */
  await go('ai-bg-remove');
  await stubImageFile((x, cv) => {
    x.fillStyle = '#ffffff'; x.fillRect(0, 0, cv.width, cv.height);
    x.fillStyle = '#e74c3c'; x.beginPath(); x.arc(240, 120, 60, 0, 7); x.fill();
  });
  await click('.drop');
  await new Promise(r => setTimeout(r, 400));
  await click('#abg-go');
  await waitOut('#abg-res .kimg', v => v !== null, 8000).catch(() => {});
  let st = await p.evaluate(() => {
    const img = document.querySelector('#view #abg-res img.kimg');
    const note = document.querySelector('#view #abg-res .kout:last-child');
    return { hasImg: !!img, note: note ? note.innerText : '' };
  });
  ok('ai-bg-remove result + pct', st.hasImg && /\d+%/.test(st.note), st.note.slice(0, 50));
  const removedPct = parseInt((st.note.match(/(\d+)%/) || [0, 0])[1]);
  ok('ai-bg-remove removed most of white bg', removedPct > 60, removedPct + '%');

  /* ---------- img-bg-remove: وضع اختيار اللون ---------- */
  await go('img-bg-remove');
  await stubImageFile((x, cv) => {
    x.fillStyle = '#2ecc71'; x.fillRect(0, 0, cv.width, cv.height);
    x.fillStyle = '#34495e'; x.fillRect(180, 80, 120, 80);
  });
  await click('.drop');
  await new Promise(r => setTimeout(r, 400));
  await set('#ibr-mode', 'pick');
  await p.evaluate(() => {
    const cv = document.querySelector('#view #ibr-cv');
    const r = cv.getBoundingClientRect();
    const ev = new MouseEvent('click', { clientX: r.left + 10, clientY: r.top + 10, bubbles: true });
    cv.dispatchEvent(ev);
  });
  const picked = await out('#ibr-color');
  ok('img-bg-remove picked color', picked && picked.includes('46,204,113'), picked);
  await click('#ibr-go');
  await new Promise(r => setTimeout(r, 1200));
  st = await p.evaluate(() => {
    const note = document.querySelector('#view #ibr-res .kout:last-child');
    return note ? note.innerText : '';
  });
  const pct2 = parseInt((st.match(/(\d+)%/) || [0, 0])[1]);
  ok('img-bg-remove chroma key removes green', pct2 > 60, pct2 + '%');

  /* ---------- img-enhance ---------- */
  await go('img-enhance');
  await stubImageFile((x, cv) => {
    const g = x.createLinearGradient(0, 0, cv.width, 0);
    g.addColorStop(0, '#404040'); g.addColorStop(1, '#808080');
    x.fillStyle = g; x.fillRect(0, 0, cv.width, cv.height);
  });
  await click('.drop');
  await new Promise(r => setTimeout(r, 400));
  const spreadBefore = await p.evaluate(() => {
    const file = null;
    /* حساب مدى الإضاءة من الصورة الأصلية المعروضة */
    return null;
  });
  await click('#ien-auto');
  await new Promise(r => setTimeout(r, 1500));
  st = await p.evaluate(() => {
    const img = document.querySelector('#view #ien-res img.kimg');
    if (!img) return { ok: false };
    const cv = document.createElement('canvas');
    cv.width = img.naturalWidth; cv.height = img.naturalHeight;
    const x = cv.getContext('2d');
    x.drawImage(img, 0, 0);
    const d = x.getImageData(0, 0, cv.width, cv.height).data;
    let mn = 255, mx = 0;
    for (let i = 0; i < d.length; i += 4) { const l = d[i]; if (l < mn) mn = l; if (l > mx) mx = l; }
    return { ok: true, mn, mx };
  });
  ok('img-enhance auto stretches contrast', st.ok && st.mn < 20 && st.mx > 230, JSON.stringify(st));

  /* ---------- ai-text-process ---------- */
  await go('ai-text-process');
  await set('#atp-in', 'b\na\nb\n\na\n');
  await set('#atp-op', 'dedupeLines');
  await click('#atp-go');
  t = await p.evaluate(() => (document.querySelector('#view #atp-out') || {}).value || '');
  ok('text-process dedupe', t === 'b\na\n' || t === 'b\na', JSON.stringify(t));
  await set('#atp-op', 'sortAZ');
  await click('#atp-go');
  t = await p.evaluate(() => (document.querySelector('#view #atp-out') || {}).value || '');
  ok('text-process sortAZ', t.trim() === 'a\na\nb\nb', JSON.stringify(t));
  await set('#atp-in', 'راسلني على test@example.com أو زر https://example.com/x');
  await set('#atp-op', 'extractEmails');
  await click('#atp-go');
  t = await p.evaluate(() => (document.querySelector('#view #atp-out') || {}).value || '');
  ok('text-process emails', t.includes('test@example.com'), JSON.stringify(t));
  await set('#atp-op', 'removeDiacritics');
  await set('#atp-in', 'السَّلَامُ عَلَيْكُمْ');
  await click('#atp-go');
  t = await p.evaluate(() => (document.querySelector('#view #atp-out') || {}).value || '');
  ok('text-process removeDiacritics', t.trim() === 'السلام عليكم', JSON.stringify(t));

  /* ---------- ai-creator-tools ---------- */
  await go('ai-creator-tools');
  await set('#act-a', 'الطبخ');
  await click('#act-go');
  t = await p.evaluate(() => (document.querySelector('#view #act-out') || {}).value || '');
  ok('creator titles ar', t.split('\n').length >= 5 && t.includes('الطبخ'), t.slice(0, 40));
  await set('#act-kind', 'hashtags');
  await set('#act-a', 'cooking food morocco');
  await click('#act-go');
  t = await p.evaluate(() => (document.querySelector('#view #act-out') || {}).value || '');
  ok('creator hashtags', t.includes('#cooking') && t.includes('#morocco'), t.slice(0, 60));
  await set('#act-kind', 'product');
  await set('#act-a', 'ساعة ذكية');
  await set('#act-b', 'بطارية 7 أيام\nمقاومة للماء');
  await click('#act-go');
  t = await p.evaluate(() => (document.querySelector('#view #act-out') || {}).value || '');
  ok('creator product desc', t.includes('ساعة ذكية') && t.includes('✔️') && t.includes('مقاومة للماء'), t.slice(0, 50));

  /* ---------- ai-summarize: استخراجي ---------- */
  await go('ai-summarize');
  const para = 'Solar energy is the most abundant energy source on Earth. Solar panels convert sunlight into electricity through photovoltaic cells. The cost of solar power has dropped dramatically over the past decade. Many countries now build large solar farms in deserts. Wind energy is also growing but solar remains cheaper in sunny regions. Batteries store solar energy for use at night. Governments offer subsidies to encourage rooftop solar installations. Experts predict solar will dominate electricity generation by 2050. Installing panels usually pays for itself within seven years. Maintenance costs for solar systems are very low.';
  await set('#asm-in', para);
  await set('#asm-ratio', '0.3');
  await click('#asm-go');
  await new Promise(r => setTimeout(r, 500));
  t = await p.evaluate(() => (document.querySelector('#view #asm-out') || {}).value || '');
  ok('summarize extractive shorter', t.length > 40 && t.length < para.length * 0.7, t.length + ' vs ' + para.length);
  ok('summarize keeps key sentence', /solar/i.test(t), t.slice(0, 70));

  /* ---------- ai-model-manager: الحالة الابتدائية ---------- */
  await go('ai-model-manager');
  t = await out('#view .klabel');
  const mstats = await p.evaluate(() => [...document.querySelectorAll('#view .mstat')].map(e => e.innerText));
  ok('model-manager lists 2 models, none downloaded', mstats.length === 2 && mstats.every(s => !s.includes('✅')), JSON.stringify(mstats));

  /* ---------- ai-classify: تنزيل حقيقي + تصنيف ---------- */
  await go('ai-classify');
  const gate = await out('.klabel');
  ok('ai-classify shows consent gate with size', gate && (gate.includes('88') || (await out('#acl-dl') || '').includes('88')), (gate || '').slice(0, 50));
  await click('#acl-dl');
  await waitOut('#acl-zone .drop', v => v !== null, 120000);
  const dlDone = await p.evaluate(() => !!document.querySelector('#view #acl-zone .drop'));
  ok('ai-classify model downloaded', dlDone);
  await stubImageFile((x, cv) => {
    x.fillStyle = '#c0392b'; x.fillRect(0, 0, cv.width, cv.height);
    x.fillStyle = '#f1c40f'; x.beginPath(); x.arc(240, 120, 70, 0, 7); x.fill();
  });
  await click('.drop');
  t = await waitOut('#acl-res', v => v && v.includes('%'), 60000);
  ok('ai-classify returns labels', t && /[a-z]/i.test(t) && t.includes('%'), (t || '').slice(0, 60));

  /* ---------- ai-speech2text: whisper حقيقي على مقطع JFK ---------- */
  await go('ai-speech2text');
  await p.evaluate(async () => {
    const r = await fetch('https://huggingface.co/datasets/Xenova/transformers.js-docs/resolve/main/jfk.wav');
    const blob = await r.blob();
    const file = new File([blob], 'jfk.wav', { type: 'audio/wav' });
    Kit.openFiles = async () => [file];
    window.confirm = () => true; /* موافقة التنزيل */
  });
  await click('#s2t-file-zone .drop');
  t = await waitOut('#s2t-out', () => false, 180000);
  t = await p.evaluate(() => (document.querySelector('#view #s2t-out') || {}).value || '');
  ok('whisper transcribes JFK', /country/i.test(t) || /ask/i.test(t), JSON.stringify(t.slice(0, 80)));

  /* ---------- ai-model-manager: بعد التنزيل ---------- */
  await go('ai-model-manager');
  const mstats2 = await p.evaluate(() => [...document.querySelectorAll('#view .mstat')].map(e => e.innerText));
  ok('model-manager shows 2 downloaded', mstats2.filter(s => s.includes('✅')).length === 2, JSON.stringify(mstats2));
  /* حذف نموذج */
  await p.evaluate(() => { document.querySelector('#view [data-mid="vit-classify"] .mdel').click(); });
  await new Promise(r => setTimeout(r, 800));
  const mstats3 = await p.evaluate(() => [...document.querySelectorAll('#view .mstat')].map(e => e.innerText));
  ok('model-manager delete works', mstats3.filter(s => s.includes('✅')).length === 1, JSON.stringify(mstats3));

  /* ---------- pdf-ocr: PDF ممسوح (صفحة = صورة نص) ---------- */
  await go('pdf-ocr');
  await p.evaluate(async () => {
    const cv = document.createElement('canvas');
    cv.width = 1240; cv.height = 1754;
    const x = cv.getContext('2d');
    x.fillStyle = '#fff'; x.fillRect(0, 0, cv.width, cv.height);
    x.fillStyle = '#000'; x.font = 'bold 90px sans-serif';
    x.fillText('SCANNED PAGE HELLO 777', 60, 300);
    const png = await new Promise(r => cv.toBlob(r, 'image/png'));
    const doc = await PDFLib.PDFDocument.create();
    const img = await doc.embedPng(await png.arrayBuffer());
    const page = doc.addPage([595.28, 841.89]);
    page.drawImage(img, { x: 0, y: 0, width: 595.28, height: 841.89 });
    const bytes = await doc.save();
    const file = new File([bytes], 'scan.pdf', { type: 'application/pdf' });
    Kit.openFiles = async () => [file];
  });
  await set('#pocr-lang', 'eng');
  await click('#pocr-drop');
  await waitOut('#pocr-text', () => false, 60000);
  t = await p.evaluate(() => (document.querySelector('#view #pocr-text') || {}).value || '');
  ok('pdf-ocr reads scanned page', /HELLO/.test(t) && /7{2,}/.test(t), JSON.stringify(t.slice(0, 60)));
  /* توليد PDF بالنص */
  await p.evaluate(() => {
    window._dl = null;
    Kit.download = async (blob, name) => { window._dl = { size: blob.size, name }; };
  });
  await click('#pocr-pdf');
  await new Promise(r => setTimeout(r, 4000));
  const dl = await p.evaluate(() => window._dl);
  ok('pdf-ocr text PDF generated', dl && dl.size > 1000 && /ocr\.pdf$/.test(dl.name), JSON.stringify(dl));

  console.log(failures === 0 ? 'ALL PASS' : failures + ' FAILURES');
  await b.close();
  process.exit(failures ? 1 : 0);
})().catch(e => { console.error('FATAL', e); process.exit(1); });
