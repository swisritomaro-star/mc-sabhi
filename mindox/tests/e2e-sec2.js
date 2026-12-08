/* MINDOX e2e - security batch 2 + device tools */
const puppeteer = require('puppeteer-core');
const BASE = 'http://localhost:8611/';
let failures = 0;
const ok = (n, c, x) => { console.log((c ? 'PASS' : 'FAIL') + ' | ' + n + (x ? ' | ' + x : '')); if (!c) failures++; };

(async () => {
  const b = await puppeteer.launch({ executablePath: '/usr/bin/google-chrome', headless: 'new', args: ['--no-sandbox', '--autoplay-policy=no-user-gesture-required'] });
  const p = await b.newPage();
  const errors = [];
  p.on('pageerror', e => errors.push(e.message));
  await p.goto(BASE, { waitUntil: 'networkidle0' });
  const go = async id => { await p.evaluate(t => Nav.go('tool/' + t), id); await new Promise(r => setTimeout(r, 300)); };

  await go('sec-totp');
  let r = await p.evaluate(async () => {
    document.getElementById('stotp-k').value = 'GEZDGNBVGY3TQOJQGEZDGNBVGY3TQOJQ';
    document.getElementById('stotp-go').click();
    await new Promise(r2 => setTimeout(r2, 700));
    return document.querySelector('#stotp-res .kstat b').textContent.replace(' ', '');
  });
  ok('sec-totp renders 6-digit code', /^\d{6}$/.test(r), r);

  await go('sec-lock-notes');
  r = await p.evaluate(async () => {
    localStorage.removeItem('mindox-locknotes');
    document.getElementById('sln-t').value = 'ملاحظة سرية ١٢٣';
    document.getElementById('sln-p').value = 'pw';
    document.getElementById('sln-save').click();
    await new Promise(r2 => setTimeout(r2, 600));
    document.getElementById('sln-open').click();
    await new Promise(r2 => setTimeout(r2, 600));
    const d = document.querySelector('#sln-res div[style]');
    return d ? d.textContent : document.querySelector('#sln-res').textContent;
  });
  ok('sec-lock-notes roundtrip', r.includes('ملاحظة سرية'), r);

  await go('sec-redact');
  r = await p.evaluate(async () => {
    const cv = document.createElement('canvas');
    cv.width = cv.height = 40;
    const x = cv.getContext('2d');
    x.fillStyle = '#fff'; x.fillRect(0, 0, 40, 40);
    const blob = await new Promise(res => cv.toBlob(res, 'image/png'));
    const f = new File([blob], 't.png', { type: 'image/png' });
    Kit.openFiles = async () => [f];
    document.getElementById('srd-drop').click();
    await new Promise(r2 => setTimeout(r2, 500));
    const c2 = document.getElementById('srd-cv');
    if (c2.hidden) return 'canvas hidden';
    const r2 = c2.getBoundingClientRect();
    const x0 = r2.left + r2.width * 0.25, y0 = r2.top + r2.height * 0.25;
    const x1 = r2.left + r2.width * 0.75, y1 = r2.top + r2.height * 0.75;
    const opts = { bubbles: true, clientX: x0, clientY: y0, pointerId: 1 };
    c2.dispatchEvent(new PointerEvent('pointerdown', opts));
    c2.dispatchEvent(new PointerEvent('pointermove', { ...opts, clientX: x1, clientY: y1 }));
    c2.dispatchEvent(new PointerEvent('pointerup', { ...opts, clientX: x1, clientY: y1 }));
    const px = c2.getContext('2d').getImageData(c2.width / 2, c2.height / 2, 1, 1).data;
    return px[0] === 0 && px[1] === 0 && px[2] === 0 ? 'black-rect-ok' : `px=${px[0]},${px[1]},${px[2]}`;
  });
  ok('sec-redact draws black rectangle', r === 'black-rect-ok', r);

  await go('sec-privacy-tools');
  r = await p.evaluate(async () => {
    document.getElementById('spv-go').click();
    await new Promise(r2 => setTimeout(r2, 800));
    return document.querySelectorAll('#spv-res .kstat').length;
  });
  ok('sec-privacy-tools lists rows', r >= 8, 'rows=' + r);

  await go('dev-feature-detect');
  r = await p.evaluate(() => {
    document.getElementById('dfd-go').click();
    return document.querySelector('#dfd-res .kstat b').textContent;
  });
  ok('dev-feature-detect counts support', /^\d+\/\d+$/.test(r), r);

  await go('dev-storage');
  r = await p.evaluate(async () => {
    document.getElementById('dst-go').click();
    await new Promise(r2 => setTimeout(r2, 600));
    return [...document.querySelectorAll('#dst-res .kstat b')].map(b => b.textContent).join(',');
  });
  ok('dev-storage checks pass', r.includes('✓'), r);

  await go('dev-audio-test');
  r = await p.evaluate(async () => {
    document.getElementById('dat-play').click();
    await new Promise(r2 => setTimeout(r2, 400));
    const badge = document.querySelector('#dat-res .kbadge');
    document.getElementById('dat-stop').click();
    return badge ? badge.textContent : 'NO-BADGE';
  });
  ok('dev-audio-test plays tone', /440/.test(r), r);

  await go('dev-capabilities');
  r = await p.evaluate(async () => {
    document.getElementById('dcp-go').click();
    await new Promise(r2 => setTimeout(r2, 800));
    return document.querySelectorAll('#dcp-res .kstat').length;
  });
  ok('dev-capabilities lists rows', r >= 4, 'rows=' + r);

  await go('dev-browser-info');
  r = await p.evaluate(() => document.querySelectorAll('#view .kstat').length);
  ok('dev-browser-info renders table', r >= 8, 'rows=' + r);

  ok('no pageerrors', errors.length === 0, errors.slice(0, 3).join(' ; '));
  console.log(failures ? failures + ' FAILURES' : 'ALL SEC2+DEVICE TESTS PASSED');
  await b.close();
  process.exit(failures ? 1 : 0);
})().catch(e => { console.error('HARNESS ERROR', e); process.exit(2); });
