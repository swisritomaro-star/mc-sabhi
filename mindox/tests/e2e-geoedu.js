/* MINDOX e2e: اختبار وظيفي لأدوات الجغرافيا والتعليم (20 أداة) */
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
  const errors = [];
  p.on('pageerror', e => errors.push(e.message));
  await p.goto(BASE, { waitUntil: 'networkidle0' });
  await p.evaluate(() => localStorage.clear());

  const go = async id => {
    await p.evaluate(t => Nav.go('tool/' + t), id);
    await new Promise(r => setTimeout(r, 350));
  };
  const set = (sel, v) => p.evaluate((s, val) => {
    const el = document.querySelector('#view [data-tool-body] ' + s) || document.querySelector('#view ' + s);
    el.value = val;
    el.dispatchEvent(new Event('input', { bubbles: true }));
    el.dispatchEvent(new Event('change', { bubbles: true }));
  }, sel, String(v));
  const click = sel => p.evaluate(s => { document.querySelector('#view ' + s).click(); }, sel);
  const out = sel => p.evaluate(s => {
    const el = document.querySelector('#view ' + s);
    return el ? el.innerText : null;
  }, sel);

  /* ---------- geo ---------- */
  await go('geo-coord-convert');
  await set('#gcc-la', '34.020882'); await set('#gcc-lo', '-6.84165');
  await click('#gcc-go');
  let t = await out('#gcc-res');
  ok('geo-coord-convert DD+DMS', t && t.includes('34.020882') && t.includes('°') && t.includes('N'), t && t.slice(0, 60));

  await go('geo-distance');
  await set('#gds1-la', '34.0181'); await set('#gds1-lo', '-5.0078');
  await set('#gds2-la', '33.5731'); await set('#gds2-lo', '-7.5898');
  await click('#gds-go');
  t = await out('#gds-res');
  const dist = t && parseFloat((t.match(/([\d.]+)/) || [])[1]);
  ok('geo-distance Fes-Casa ~247km', dist > 240 && dist < 255, 'got ' + dist);

  await go('geo-area');
  await set('#gar-t', '0, 0\n0, 0.1\n0.1, 0.1\n0.1, 0');
  await click('#gar-go');
  t = await out('#gar-res');
  const area = t && parseFloat((t.match(/([\d.]+)/) || [])[1]);
  ok('geo-area 0.1deg square ~123km2', area > 110 && area < 135, 'got ' + area);

  await go('geo-compass');
  await p.evaluate(() => {
    for (const type of ['deviceorientationabsolute', 'deviceorientation']) {
      const e = new Event(type);
      e.alpha = 90;
      window.dispatchEvent(e);
    }
  });
  await new Promise(r => setTimeout(r, 200));
  t = await out('#gcp-deg');
  const card = await out('#gcp-card');
  ok('geo-compass synthetic event -> 270 W', t === '270°' && (card === 'W' || card === 'غرب'), t + ' / ' + card);

  await go('geo-location');
  await p.evaluate(() => {
    navigator.geolocation.getCurrentPosition = cb => cb({
      coords: { latitude: 34.020882, longitude: -6.84165, accuracy: 12, altitude: 75, speed: null }
    });
  });
  await click('#glc-go');
  await new Promise(r => setTimeout(r, 300));
  t = await out('#glc-res');
  ok('geo-location mocked GPS', t && t.includes('34.020882') && t.includes('-6.84165') && t.includes('12'), t && t.slice(0, 60));

  await go('geo-timezone');
  await set('#gtz-t', '2026-12-08T12:00');
  await click('#gtz-go');
  t = await out('#gtz-res');
  ok('geo-timezone converts', t && t.includes('UTC') && t.includes('h'), t && t.slice(0, 80));

  await go('geo-measure');
  await set('#gms-t', '34.02, -6.83\n34.03, -6.84\n34.04, -6.82');
  await click('#gms-go');
  t = await out('#gms-res');
  const legs = t && (t.match(/الأرجل\s*\n?\s*(\d+)/) || [])[1];
  ok('geo-measure 2 legs', legs === '2' && t.includes('كم'), t && t.slice(0, 60));

  await go('geo-bearings');
  await set('#gbr1-la', '0'); await set('#gbr1-lo', '0');
  await set('#gbr2-la', '0'); await set('#gbr2-lo', '1');
  await click('#gbr-go');
  t = await out('#gbr-res');
  ok('geo-bearings due east 90', t && t.includes('90.0°'), t && t.slice(0, 60));

  /* ---------- education ---------- */
  await go('edu-arithmetic');
  await click('#ear-start');
  await new Promise(r => setTimeout(r, 200));
  const q = await out('#ear-q');
  const m = q && q.match(/([\d.]+)\s*([+−×÷])\s*([\d.]+)\s*=/);
  if (m) {
    const a = +m[1], bb = +m[3];
    const ans = { '+': a + bb, '−': a - bb, '×': a * bb, '÷': a / bb }[m[2]];
    await set('#ear-a', ans);
    await click('#ear-ok');
    await new Promise(r => setTimeout(r, 200));
  }
  t = await out('#ear-score');
  ok('edu-arithmetic answer scored 1/1', t === '1/1', 'q=' + q + ' score=' + t);

  await go('edu-times-table');
  await set('#ett-n', '7'); await set('#ett-up', '12');
  await click('#ett-go');
  t = await out('#ett-res');
  ok('edu-times-table 7x12=84', t && t.includes('84') && t.includes('7 × 12'), t && t.slice(-30));

  await go('edu-grades');
  await set('#egr-t', '10, 1\n20, 1');
  await click('#egr-go');
  t = await out('#egr-res');
  ok('edu-grades avg of 10,20 = 15', t && /15/.test(t), t && t.slice(0, 60));

  await go('edu-sci-units');
  await set('#esu-v', '1');
  await p.evaluate(() => {
    const s = document.querySelector('#view #esu-from'); s.value = 'k'; s.dispatchEvent(new Event('change'));
    const s2 = document.querySelector('#view #esu-to'); s2.value = ''; s2.dispatchEvent(new Event('change'));
  });
  await click('#esu-go');
  t = await out('#esu-res');
  ok('edu-sci-units 1k = 1000', t && t.includes('1000'), t);

  await go('edu-equations');
  await set('#eeq-a', '1'); await set('#eeq-b', '-3'); await set('#eeq-c', '2');
  await click('#eeq-go');
  t = await out('#eeq-res');
  ok('edu-equations roots 2 and 1', t && t.includes('Δ') && /\b2\b/.test(t) && /\b1\b/.test(t), t && t.slice(0, 80));

  await go('edu-flashcards');
  await set('#efc-f', 'capital of Morocco'); await set('#efc-b', 'Rabat');
  await click('#efc-add');
  await new Promise(r => setTimeout(r, 150));
  await click('#efc-study-m');
  await new Promise(r => setTimeout(r, 150));
  let fcard = await out('#efc-card');
  const front = fcard && fcard.includes('capital of Morocco');
  await click('#efc-flip');
  await new Promise(r => setTimeout(r, 150));
  fcard = await out('#efc-card');
  ok('edu-flashcards add+study+flip', front && fcard && fcard.includes('Rabat'), fcard);

  await go('edu-terms-dict');
  await set('#etd-t', 'photosynthesis'); await set('#etd-d', 'plants make food from light');
  await click('#etd-add');
  await set('#etd-q', 'photo');
  await new Promise(r => setTimeout(r, 150));
  t = await out('#etd-list');
  ok('edu-terms-dict add+search', t && t.includes('photosynthesis') && t.includes('light'), t && t.slice(0, 60));

  await go('edu-quiz');
  await set('#eqz-q', '2+2?'); await set('#eqz-a', '4');
  await click('#eqz-add');
  await new Promise(r => setTimeout(r, 150));
  await click('#eqz-play-m');
  await new Promise(r => setTimeout(r, 150));
  await set('#eqz-in', '4');
  await click('#eqz-ok');
  await new Promise(r => setTimeout(r, 150));
  t = await out('#eqz-body');
  ok('edu-quiz play correct -> 100%', t && t.includes('1/1') && t.includes('100%'), t && t.slice(0, 60));

  await go('edu-practice');
  await click('#epr-start');
  await new Promise(r => setTimeout(r, 150));
  const target = await out('#epr-target');
  await p.evaluate(tg => {
    const el = document.querySelector('#view #epr-in');
    el.value = tg;
    el.dispatchEvent(new Event('input', { bubbles: true }));
  }, target);
  await new Promise(r => setTimeout(r, 150));
  t = await out('#epr-res');
  ok('edu-practice WPM result', t && (t.includes('WPM') || t.includes('كلمة')), t);

  await go('edu-timer');
  await set('#etm-w', '1');
  await click('#etm-start');
  await new Promise(r => setTimeout(r, 1200));
  t = await out('#etm-disp');
  const phase = await out('#etm-phase');
  await click('#etm-stop');
  ok('edu-timer counts down from 1:00', t && /^0:5\d|^1:00/.test(t) && phase && phase.length > 1, t + ' / ' + phase);

  await go('edu-math-tools');
  await set('#emt-n', '60'); await set('#emt-m', '48');
  await click('#emt-go');
  t = await out('#emt-res');
  ok('edu-math-tools gcd12 lcm240 factors', t && t.includes('GCD(60,48)') && t.includes('12') && t.includes('240') && t.includes('2 × 2 × 3 × 5'), t && t.slice(0, 100));

  await go('edu-physics');
  await set('#eph-I', '2'); await set('#eph-R', '3');
  await click('#eph-go');
  t = await out('#eph-res');
  ok('edu-physics ohm V=6', t && t.includes('6') && t.includes('V'), t);

  ok('no pageerrors in geo/edu functional tests', errors.length === 0, errors.slice(0, 3).join(' ; '));

  await b.close();
  console.log(failures === 0 ? 'ALL GEO/EDU TESTS PASSED' : failures + ' FAILURES');
  process.exit(failures === 0 ? 0 : 1);
})().catch(e => { console.error('CRASH', e); process.exit(1); });
