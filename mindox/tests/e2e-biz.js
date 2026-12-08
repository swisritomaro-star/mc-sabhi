/* MINDOX e2e: اختبار وظيفي لأدوات الأعمال (12) */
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

  await go('biz-margin');
  await set('#bmg-cost', '100'); await set('#bmg-price', '150');
  await click('#bmg-go');
  let t = await out('#bmg-res');
  ok('biz-margin 100->150', t && t.includes('50.00') && t.includes('33.33') && t.includes('50.00 %'), t && t.slice(0, 90));
  await set('#bmg-rcost', '100'); await set('#bmg-rmargin', '30');
  await click('#bmg-rgo');
  t = await out('#bmg-rres');
  ok('biz-margin reverse 30% -> 142.86', t && t.includes('142.86'), t && t.slice(0, 60));

  await go('biz-tax');
  await set('#btx-amt', '1000'); await set('#btx-rate', '20');
  await click('#btx-add');
  t = await out('#btx-res');
  ok('biz-tax add 20% -> 1200', t && t.includes('1000.00') && t.includes('200.00') && t.includes('1200.00'), t && t.slice(0, 70));
  await click('#btx-ext');
  t = await out('#btx-res');
  ok('biz-tax extract from 1000', t && t.includes('833.33') && t.includes('166.67'), t && t.slice(0, 70));

  await go('biz-product-cost');
  await set('#bpc-mat', '50'); await set('#bpc-hrs', '2'); await set('#bpc-rate', '20');
  await set('#bpc-oh', '10'); await set('#bpc-mg', '25');
  await click('#bpc-go');
  t = await out('#bpc-res');
  ok('biz-product-cost cost 99 price 132', t && t.includes('99.00') && t.includes('132.00') && t.includes('33.00'), t && t.slice(0, 90));

  await go('biz-product-list');
  await set('#bpl-n', 'TestProduct'); await set('#bpl-p', '25'); await set('#bpl-q', '4');
  await click('#bpl-add');
  await new Promise(r => setTimeout(r, 200));
  t = await out('#bpl-list');
  ok('biz-product-list add + total 100', t && t.includes('TestProduct') && t.includes('100.00'), t && t.slice(0, 60));

  await go('biz-invoice');
  await set('#binv-seller', 'My Shop'); await set('#binv-client', 'Client A');
  await set('#binv-items', 'تصميم شعار, 1, 500\nاستضافة, 2, 400');
  await set('#binv-tax', '20');
  await click('#binv-go');
  await new Promise(r => setTimeout(r, 5000));
  t = await out('#binv-res');
  ok('biz-invoice PDF total 1560', t && t.includes('1560.00') && t.includes('✓'), t && t.slice(0, 80));

  await go('biz-quote');
  await set('#bqt-items', 'خدمة, 1, 300');
  await click('#bqt-go');
  await new Promise(r => setTimeout(r, 5000));
  t = await out('#bqt-res');
  ok('biz-quote PDF total 300', t && t.includes('300.00') && t.includes('✓'), t && t.slice(0, 80));

  await go('biz-receipt');
  await set('#brc-from', 'Zaid'); await set('#brc-amt', '750');
  await click('#brc-go');
  await new Promise(r => setTimeout(r, 5000));
  t = await out('#brc-res');
  ok('biz-receipt PDF', t && t.includes('✓'), t && t.slice(0, 60));

  await go('biz-docs');
  await set('#bdc-f', 'شركة X'); await set('#bdc-to', 'السيد Y');
  await set('#bdc-s', 'موضوع تجريبي'); await set('#bdc-b', 'هذا نص الخطاب التجريبي.');
  await click('#bdc-go');
  await new Promise(r => setTimeout(r, 5000));
  t = await out('#bdc-res');
  ok('biz-docs PDF letter', t && t.includes('✓'), t && t.slice(0, 60));

  await go('biz-business-card');
  await new Promise(r => setTimeout(r, 300));
  let ok2 = await p.evaluate(() => {
    const cv = document.querySelector('#view #bbc-prev canvas');
    if (!cv) return false;
    const x = cv.getContext('2d');
    const d = x.getImageData(10, 300, 1, 1).data;
    return d[0] === 11 && d[1] === 18 && d[2] === 32; /* خلفية #0b1220 */
  });
  ok('biz-business-card canvas rendered', ok2 === true);

  await go('biz-price-tags');
  await set('#bpt-t', 'خبز, 5\nحليب, 7\nجبن, 25');
  await click('#bpt-go');
  await new Promise(r => setTimeout(r, 300));
  t = await out('#bpt-res');
  ok2 = await p.evaluate(() => !!document.querySelector('#view #bpt-prev canvas'));
  ok('biz-price-tags 3 tags canvas', t && t.includes('3') && ok2, t && t.slice(0, 50));

  await go('biz-price-table');
  await set('#bpb-t', 'منتج أ, 100\nمنتج ب, 200');
  await click('#bpb-go');
  await new Promise(r => setTimeout(r, 300));
  t = await out('#bpb-res');
  ok2 = await p.evaluate(() => !!document.querySelector('#view #bpb-prev canvas'));
  ok('biz-price-table 2 rows canvas', t && t.includes('2') && ok2, t && t.slice(0, 50));

  await go('biz-export');
  t = await out('#bex-stats');
  ok('biz-export stats (1 product, docs recorded)', t && /[1-9]/.test(t), t && t.slice(0, 60));

  ok('no pageerrors in biz tests', errors.length === 0, errors.slice(0, 3).join(' ; '));

  await b.close();
  console.log(failures === 0 ? 'ALL BIZ TESTS PASSED' : failures + ' FAILURES');
  process.exit(failures === 0 ? 0 : 1);
})().catch(e => { console.error('CRASH', e); process.exit(1); });
