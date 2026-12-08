/* MINDOX e2e - security tools batch 1 */
const puppeteer = require('puppeteer-core');
const BASE = 'http://localhost:8611/';
let failures = 0;
const ok = (n, c, x) => { console.log((c ? 'PASS' : 'FAIL') + ' | ' + n + (x ? ' | ' + x : '')); if (!c) failures++; };

(async () => {
  const b = await puppeteer.launch({ executablePath: '/usr/bin/google-chrome', headless: 'new', args: ['--no-sandbox'] });
  const p = await b.newPage();
  const errors = [];
  p.on('pageerror', e => errors.push(e.message));
  await p.goto(BASE, { waitUntil: 'networkidle0' });

  const go = async id => { await p.evaluate(t => Nav.go('tool/' + t), id); await new Promise(r => setTimeout(r, 300)); };

  await go('sec-password-gen');
  let r = await p.evaluate(() => {
    document.getElementById('spg-go').click();
    return [...document.querySelectorAll('#spg-res code')].map(c => c.textContent);
  });
  ok('sec-password-gen makes 3 passwords len 16', r.length === 3 && r.every(x => x.length === 16), JSON.stringify(r));

  await go('sec-password-strength');
  r = await p.evaluate(() => {
    const i = document.getElementById('sps-p');
    i.value = 'X9$kLm2#pQrT8wZ!';
    i.oninput();
    return document.querySelector('#sps-res .kstat b').textContent;
  });
  ok('sec-password-strength rates strong password', /قوية جداً|Very strong/.test(r), r);

  await go('sec-pin');
  r = await p.evaluate(() => {
    document.getElementById('spin-go').click();
    return document.querySelector('#spin-res .kstat b').textContent;
  });
  ok('sec-pin makes 6 digits', /^\d{6}$/.test(r), r);

  await go('sec-sha256');
  r = await p.evaluate(async () => {
    document.getElementById('ssh-t').value = 'abc';
    document.getElementById('ssh-go').click();
    await new Promise(r2 => setTimeout(r2, 400));
    return document.querySelector('#ssh-res .kstat b').textContent;
  });
  ok('sec-sha256 hashes "abc" correctly', r === 'ba7816bf8f01cfea414140de5dae2223b00361a396177a9cb410ff61f20015ad', r);

  await go('sec-random-keys');
  r = await p.evaluate(() => {
    document.getElementById('srk-go').click();
    return document.querySelector('#srk-res .kstat b').textContent;
  });
  ok('sec-random-keys makes 64-char hex', /^[0-9a-f]{64}$/.test(r), r);

  /* encrypt -> decrypt roundtrip */
  await go('sec-encrypt');
  const enc = await p.evaluate(async () => {
    document.getElementById('senc-t').value = 'سرّي للغاية secret';
    document.getElementById('senc-p').value = 'pw123';
    document.getElementById('senc-go').click();
    await new Promise(r2 => setTimeout(r2, 800));
    return window.__lastEnc = document.querySelector('#senc-res .kstat b').textContent.replace('…', '');
  });
  ok('sec-encrypt produces base64', typeof enc === 'string' && enc.length > 40, (enc || '').slice(0, 30));
  const full = await p.evaluate(async () => {
    /* النص الكامل من زر النسخ: أعد التشفير بنفس الإدخال واستخرج الكامل */
    const t = document.getElementById('senc-t').value, pw = document.getElementById('senc-p').value;
    return await SecKit.encryptText(t, pw);
  });
  await go('sec-decrypt');
  r = await p.evaluate(async ct => {
    document.getElementById('sdec-t').value = ct;
    document.getElementById('sdec-p').value = 'pw123';
    document.getElementById('sdec-go').click();
    await new Promise(r2 => setTimeout(r2, 800));
    const d = document.querySelector('#sdec-res div[style]');
    const err = document.querySelector('#sdec-res .kerr');
    return d ? d.textContent : ('ERR: ' + (err && err.textContent));
  }, full);
  ok('sec-decrypt roundtrips arabic+latin', r === 'سرّي للغاية secret', r);

  ok('no pageerrors in security tests', errors.length === 0, errors.slice(0, 3).join(' ; '));
  console.log(failures ? failures + ' FAILURES' : 'ALL SECURITY TESTS PASSED');
  await b.close();
  process.exit(failures ? 1 : 0);
})().catch(e => { console.error('HARNESS ERROR', e); process.exit(2); });
