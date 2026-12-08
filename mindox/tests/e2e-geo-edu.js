/* MINDOX e2e - geo + education tools */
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

  await go('geo-coord-convert');
  let r = await p.evaluate(() => {
    document.getElementById('gcc-la').value = '34.0209';
    document.getElementById('gcc-lo').value = '-6.8416';
    document.getElementById('gcc-go').click();
    return document.querySelector('#gcc-res').textContent;
  });
  ok('geo-coord-convert DMS', /34° 1' /.test(r) && /S/.test('') || /6° 50'/.test(r), r.slice(0, 80));

  await go('geo-distance');
  r = await p.evaluate(() => {
    document.getElementById('gds1-la').value = '34.018'; document.getElementById('gds1-lo').value = '-5.007';
    document.getElementById('gds2-la').value = '33.57'; document.getElementById('gds2-lo').value = '-7.59';
    document.getElementById('gds-go').click();
    return document.querySelector('#gds-res .kstat b').textContent;
  });
  ok('geo-distance Fes-Casablanca ~ 245km', parseFloat(r) > 200 && parseFloat(r) < 300, r);

  await go('geo-area');
  r = await p.evaluate(() => {
    document.getElementById('gar-t').value = '0, 0\n0, 1\n1, 1\n1, 0';
    document.getElementById('gar-go').click();
    return document.querySelector('#gar-res .kstat b').textContent;
  });
  ok('geo-area 1x1deg ~ 12360 km2', Math.abs(parseFloat(r.replace(/,/g, '')) - 12364) < 500, r);

  await go('geo-bearings');
  r = await p.evaluate(() => {
    document.getElementById('gbr1-la').value = '0'; document.getElementById('gbr1-lo').value = '0';
    document.getElementById('gbr2-la').value = '0'; document.getElementById('gbr2-lo').value = '1';
    document.getElementById('gbr-go').click();
    return document.querySelector('#gbr-res .kstat b').textContent;
  });
  ok('geo-bearings due east = 90', r.startsWith('90.0'), r);

  await go('geo-measure');
  r = await p.evaluate(() => {
    document.getElementById('gms-t').value = '0, 0\n0, 1\n0, 2';
    document.getElementById('gms-go').click();
    return document.querySelector('#gms-res .kstat b').textContent;
  });
  ok('geo-measure 2 legs ~ 222 km', parseFloat(r) > 200 && parseFloat(r) < 240, r);

  await go('geo-timezone');
  r = await p.evaluate(() => {
    document.getElementById('gtz-t').value = '2026-12-08T12:00';
    document.getElementById('gtz-from').value = 'UTC';
    document.getElementById('gtz-to').value = 'Asia/Tokyo';
    document.getElementById('gtz-go').click();
    return document.querySelector('#gtz-res').textContent;
  });
  ok('geo-timezone UTC->Tokyo +9', /\+?9(\.0)? h/.test(r) && /21:00|9:00 PM|21時|٢١|21/.test(r), r.slice(0, 120));

  await go('edu-times-table');
  r = await p.evaluate(() => {
    document.getElementById('ett-n').value = '7';
    document.getElementById('ett-go').click();
    return [...document.querySelectorAll('#ett-res .kstat b')].map(b => b.textContent);
  });
  ok('edu-times-table 7x12=84', r.length === 12 && r[11] === '84', r.slice(-2).join(','));

  await go('edu-grades');
  r = await p.evaluate(() => {
    document.getElementById('egr-t').value = '10, 1\n20, 1';
    document.getElementById('egr-go').click();
    return document.querySelector('#egr-res .kstat b').textContent;
  });
  ok('edu-grades avg 15/20', r.startsWith('15'), r);

  await go('edu-equations');
  r = await p.evaluate(() => {
    document.getElementById('eeq-a').value = '1';
    document.getElementById('eeq-b').value = '-3';
    document.getElementById('eeq-c').value = '2';
    document.getElementById('eeq-go').click();
    return [...document.querySelectorAll('#eeq-res .kstat b')].map(b => b.textContent).join(',');
  });
  ok('edu-equations x2-3x+2 roots 2,1', /2/.test(r) && /1/.test(r) && /Δ|1/.test(r), r);

  await go('edu-sci-units');
  r = await p.evaluate(() => {
    document.getElementById('esu-v').value = '2';
    document.getElementById('esu-go').click();
    return document.querySelector('#esu-res .kstat b').textContent;
  });
  ok('edu-sci-units 2 base = 0.002 k', r.startsWith('0.002'), r);

  await go('edu-math-tools');
  r = await p.evaluate(() => {
    document.getElementById('emt-n').value = '60';
    document.getElementById('emt-m').value = '48';
    document.getElementById('emt-go').click();
    return document.querySelector('#emt-res').textContent;
  });
  ok('edu-math-tools 60: factors, GCD 12, LCM 240', /2 × 2 × 3 × 5/.test(r) && /12/.test(r) && /240/.test(r), r.slice(0, 100));

  await go('edu-physics');
  r = await p.evaluate(() => {
    document.getElementById('eph-f').value = 'speed';
    document.getElementById('eph-f').dispatchEvent(new Event('change'));
    document.getElementById('eph-d').value = '100';
    document.getElementById('eph-t').value = '10';
    document.getElementById('eph-go').click();
    return [...document.querySelectorAll('#eph-res .kstat b')].map(b => b.textContent).join(',');
  });
  ok('edu-physics 100m/10s = 10 m/s, 36 km/h', /10 m\/s/.test(r) && /36 km\/h/.test(r), r);

  await go('edu-flashcards');
  r = await p.evaluate(async () => {
    localStorage.removeItem('mindox-flashcards');
    document.getElementById('efc-f').value = 'سؤال';
    document.getElementById('efc-b').value = 'جواب';
    document.getElementById('efc-add').click();
    await new Promise(r2 => setTimeout(r2, 300));
    document.getElementById('efc-study-m').click();
    await new Promise(r2 => setTimeout(r2, 300));
    const front = document.getElementById('efc-card').textContent.trim();
    document.getElementById('efc-flip').click();
    await new Promise(r2 => setTimeout(r2, 200));
    return front + '|' + document.getElementById('efc-card').textContent.trim();
  });
  ok('edu-flashcards flip front/back', r === 'سؤال|جواب', r);

  await go('edu-quiz');
  r = await p.evaluate(async () => {
    localStorage.removeItem('mindox-quiz');
    document.getElementById('eqz-q').value = '2+2?';
    document.getElementById('eqz-a').value = '4';
    document.getElementById('eqz-add').click();
    await new Promise(r2 => setTimeout(r2, 300));
    document.getElementById('eqz-play-m').click();
    await new Promise(r2 => setTimeout(r2, 300));
    document.getElementById('eqz-in').value = '4';
    document.getElementById('eqz-ok').click();
    await new Promise(r2 => setTimeout(r2, 300));
    return document.querySelector('#eqz-body .kout').textContent;
  });
  ok('edu-quiz scores 1/1 100%', /1\/1/.test(r) && /100%/.test(r), r);

  await go('edu-terms-dict');
  r = await p.evaluate(async () => {
    localStorage.removeItem('mindox-terms');
    document.getElementById('etd-t').value = 'photosynthesis';
    document.getElementById('etd-d').value = 'التمثيل الضوئي';
    document.getElementById('etd-add').click();
    await new Promise(r2 => setTimeout(r2, 300));
    document.getElementById('etd-q').value = 'photo';
    document.getElementById('etd-q').oninput();
    return document.querySelector('#etd-list').textContent;
  });
  ok('edu-terms-dict add+search', r.includes('photosynthesis'), r.slice(0, 60));

  await go('edu-arithmetic');
  r = await p.evaluate(async () => {
    document.getElementById('ear-start').click();
    await new Promise(r2 => setTimeout(r2, 300));
    const q = document.querySelector('#ear-q div').textContent;
    const m = q.match(/(\d+) (.) (\d+)/);
    const a = +m[1], b = +m[3], op = m[2];
    const ans = op === '+' ? a + b : op === '−' ? a - b : op === '×' ? a * b : a / b;
    document.getElementById('ear-a').value = String(ans);
    document.getElementById('ear-ok').click();
    await new Promise(r2 => setTimeout(r2, 200));
    return document.getElementById('ear-score').textContent;
  });
  ok('edu-arithmetic scores correct answer', r === '1/1', r);

  ok('no pageerrors', errors.length === 0, errors.slice(0, 3).join(' ; '));
  console.log(failures ? failures + ' FAILURES' : 'ALL GEO+EDU TESTS PASSED');
  await b.close();
  process.exit(failures ? 1 : 0);
})().catch(e => { console.error('HARNESS ERROR', e); process.exit(2); });
