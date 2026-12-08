/* MINDOX e2e: اختبار وظيفي لأدوات الشبكات (12) والمطورين (15) */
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

  /* ---------- network (offline-capable parts) ---------- */
  await go('net-subnet');
  await set('#ns-ip', '192.168.1.10'); await set('#ns-c', '24');
  await click('#ns-go');
  let t = await out('#ns-res');
  ok('net-subnet /24', t && t.includes('192.168.1.0/24') && t.includes('255.255.255.0') && t.includes('254'), t && t.slice(0, 80));

  await go('net-direct-link');
  await set('#ndl-in', 'https://drive.google.com/file/d/1AbC_dEf-123/view?usp=sharing');
  await click('#ndl-go');
  t = await out('#ndl-res');
  ok('net-direct-link drive', t && t.includes('uc?export=download&id=1AbC_dEf-123'), t && t.slice(0, 90));

  await go('net-wa-link');
  await set('#nwa-p', '212600000000'); await set('#nwa-m', 'سلام عليكم');
  await click('#nwa-go');
  t = await out('#nwa-res');
  const qr = await p.evaluate(() => !!document.querySelector('#view #nwa-res img.kimg'));
  ok('net-wa-link wa.me + QR', t && t.includes('wa.me/212600000000') && t.includes('text=') && qr, t && t.slice(0, 70));

  await go('net-user-agent');
  t = await out('#nua-res');
  ok('net-user-agent shows browser+UA', t && t.includes('Chrome') && t.includes('Mozilla'), t && t.slice(0, 50));

  await go('net-ip-tools');
  await set('#nip-ip', '192.168.1.1');
  await click('#nip-go');
  t = await out('#nip-res');
  ok('net-ip-tools v4 private', t && t.includes('IPv4') && t.includes('Private') && t.includes('3232235777'), t && t.slice(0, 60));

  await go('net-conn-info');
  t = await out('#nci-res');
  ok('net-conn-info status shown', t && (t.includes('متصل') || t.includes('Online')), t && t.slice(0, 40));

  await go('net-conn-settings');
  t = await out('#ncs-st');
  ok('net-conn-settings status + guidance', t && t.length > 0, t);

  /* network tools against the LOCAL test server (no internet needed) */
  await go('net-ping');
  await set('#np-h', 'http://localhost:8611');
  await set('#np-n', '3');
  await click('#np-go');
  await new Promise(r => setTimeout(r, 6000));
  t = await out('#np-res');
  ok('net-ping localhost', t && /ms/.test(t) && t.includes('3/0'), t && t.slice(0, 80));

  await go('net-site-check');
  await set('#nsc-u', 'http://localhost:8611');
  await click('#nsc-go');
  await new Promise(r => setTimeout(r, 3000));
  t = await out('#nsc-res');
  ok('net-site-check localhost up', t && (t.includes('يعمل') || t.includes('Up')), t && t.slice(0, 60));

  await go('net-http-headers');
  await set('#nhh-u', 'http://localhost:8611/index.html');
  await click('#nhh-go');
  await new Promise(r => setTimeout(r, 3000));
  t = await out('#nhh-res');
  ok('net-http-headers localhost 200', t && t.includes('200') && t.toLowerCase().includes('content-type'), t && t.slice(0, 80));

  /* ---------- dev ---------- */
  await go('dev-html-editor');
  await set('#dhe-t', '<h1>TITLE42</h1>');
  await click('#dhe-run');
  await new Promise(r => setTimeout(r, 400));
  let ok2 = await p.evaluate(() => {
    const f = document.querySelector('#view #dhe-frame iframe');
    return f && f.srcdoc.includes('TITLE42') && f.contentDocument && f.contentDocument.querySelector('h1') && f.contentDocument.querySelector('h1').textContent === 'TITLE42';
  });
  ok('dev-html-editor iframe render', ok2 === true);

  await go('dev-css-editor');
  await click('#dce-run');
  await new Promise(r => setTimeout(r, 400));
  ok2 = await p.evaluate(() => {
    const f = document.querySelector('#view #dce-frame iframe');
    return f && f.srcdoc.includes('<style>') && f.contentDocument && getComputedStyle(f.contentDocument.querySelector('h1')).color === 'rgb(56, 189, 248)';
  });
  ok('dev-css-editor styles applied', ok2 === true);

  await go('dev-js-editor');
  await click('#dje-run');
  t = await out('#dje-res');
  ok('dev-js-editor runs console.log', t && t.includes('sum = 15'), t);

  await go('dev-json-format');
  await click('#djf-b2');
  t = await out('#djf-res');
  ok('dev-json-format beautify', t && t.includes('"a": 1'), t && t.slice(0, 40));

  await go('dev-json-validate');
  await set('#djv-t', '{"a":}');
  await new Promise(r => setTimeout(r, 200));
  t = await out('#djv-res');
  const inv = t && (t.includes('غير صحيح') || t.includes('Invalid'));
  await set('#djv-t', '{"a":[1,2,3]}');
  await new Promise(r => setTimeout(r, 200));
  t = await out('#djv-res');
  ok('dev-json-validate invalid->valid', inv && t && (t.includes('صحيح') || t.includes('Valid')) && t.includes('object'), t && t.slice(0, 60));

  await go('dev-json2csv');
  await click('#djc-go');
  t = await out('#djc-res');
  ok('dev-json2csv rows+cols', t && t.includes('name') && t.includes('price'), t && t.slice(0, 50));

  await go('dev-url-codec');
  await click('#duc-e');
  t = await out('#duc-res');
  ok('dev-url-codec encodes', t && t.includes('https%3A%2F%2Fexample.com') && t.includes('%D9%85'), t && t.slice(0, 70));

  await go('dev-regex');
  await new Promise(r => setTimeout(r, 300));
  t = await out('#drx-res');
  ok('dev-regex 2 email matches', t && /2/.test(t) && t.includes('hello@mindox.app'), t && t.slice(0, 60));

  await go('dev-color-gen');
  t = await out('#dcg-res');
  const swatches = await p.evaluate(() => document.querySelectorAll('#view [data-color]').length);
  ok('dev-color-gen hex/rgb/hsl + 10 swatches', t && t.includes('#38bdf8') && t.includes('rgb(56, 189, 248)') && t.match(/hsl\(19[89]/) && swatches === 10, 'sw=' + swatches);

  await go('dev-markdown');
  await new Promise(r => setTimeout(r, 200));
  ok2 = await p.evaluate(() => {
    const d = document.querySelector('#view #dmd-prev');
    return d.querySelector('h1') && d.querySelector('b') && d.querySelector('ul li') && d.querySelector('a[href]');
  });
  ok('dev-markdown renders h1/b/li/a', !!ok2);

  await go('dev-code-editor');
  t = await out('#dxe-count');
  ok2 = await p.evaluate(() => {
    const ta = document.querySelector('#view #dxe-t');
    ta.focus();
    ta.setSelectionRange(0, 0);
    ta.dispatchEvent(new KeyboardEvent('keydown', { key: 'Tab', bubbles: true, cancelable: true }));
    return ta.value.startsWith('  ');
  });
  ok('dev-code-editor lines + tab indent', t === '4' && ok2 === true, 'lines=' + t + ' tab=' + ok2);

  await go('dev-html-preview');
  await click('#dhp-run');
  await new Promise(r => setTimeout(r, 300));
  ok2 = await p.evaluate(() => {
    const f = document.querySelector('#view #dhp-frame iframe');
    return f && f.srcdoc.includes('Preview');
  });
  ok('dev-html-preview iframe', ok2 === true);

  await go('dev-code-format');
  await click('#dcf-b');
  t = await out('#dcf-res');
  const lines1 = t ? (t.match(/\n/g) || []).length : 0;
  ok('dev-code-format beautify js multiline', lines1 > 2, 'lines=' + lines1);

  await go('dev-text-convert');
  await set('#dtc-t', 'hello mindox world');
  await new Promise(r => setTimeout(r, 200));
  t = await out('#dtc-res');
  ok('dev-text-convert camel/snake/kebab', t && t.includes('helloMindoxWorld') && t.includes('hello_mindox_world') && t.includes('hello-mindox-world'), t && t.slice(0, 80));

  await go('dev-qr-links');
  await set('#dql-v', 'example.com');
  await new Promise(r => setTimeout(r, 500));
  t = await out('#dql-res');
  ok2 = await p.evaluate(() => !!document.querySelector('#view #dql-res img'));
  ok('dev-qr-links payload+qr', t && t.includes('https://example.com') && ok2, t && t.slice(0, 50));

  /* ---------- online-only network tools (real internet) ---------- */
  await go('net-dns');
  await set('#nd-d', 'example.com');
  await click('#nd-go');
  await new Promise(r => setTimeout(r, 5000));
  t = await out('#nd-res');
  ok('net-dns example.com A records', t && t.includes('example.com') && t.includes('TTL'), t && t.slice(0, 70));

  await go('net-ip-tools');
  await click('#nip-pub');
  await new Promise(r => setTimeout(r, 5000));
  t = await out('#nip-pubres');
  ok('net-ip-tools public IP', t && /\d+\.\d+\.\d+\.\d+/.test(t), t && t.slice(0, 60));

  await go('net-speed');
  await click('#nsp-go');
  let speedOk = false, speedTxt = '';
  for (let i = 0; i < 30; i++) {
    await new Promise(r => setTimeout(r, 3000));
    speedTxt = await out('#nsp-res');
    if (speedTxt && (speedTxt.includes('Mbps') || speedTxt.includes('فشل') || speedTxt.includes('failed'))) break;
  }
  ok('net-speed real measurement', speedTxt && speedTxt.includes('Mbps'), speedTxt && speedTxt.slice(0, 90));

  ok('no pageerrors in net/dev tests', errors.length === 0, errors.slice(0, 3).join(' ; '));

  await b.close();
  console.log(failures === 0 ? 'ALL NET/DEV TESTS PASSED' : failures + ' FAILURES');
  process.exit(failures === 0 ? 0 : 1);
})().catch(e => { console.error('CRASH', e); process.exit(1); });
