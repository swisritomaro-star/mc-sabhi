/* MINDOX e2e - phase 3 audio/video tools */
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

  /* ملف WAV اختباري 3 ثوانٍ داخل الصفحة */
  await p.evaluate(() => {
    window.__mkWav = () => {
      const sr = 8000, n = sr * 3;
      const ab = new ArrayBuffer(44 + n * 2), v = new DataView(ab);
      const ws = (o, s) => { for (let i = 0; i < s.length; i++) v.setUint8(o + i, s.charCodeAt(i)); };
      ws(0, 'RIFF'); v.setUint32(4, 36 + n * 2, true); ws(8, 'WAVE'); ws(12, 'fmt ');
      v.setUint32(16, 16, true); v.setUint16(20, 1, true); v.setUint16(22, 1, true);
      v.setUint32(24, sr, true); v.setUint32(28, sr * 2, true); v.setUint16(32, 2, true); v.setUint16(34, 16, true);
      ws(36, 'data'); v.setUint32(40, n * 2, true);
      for (let i = 0; i < n; i++) v.setInt16(44 + i * 2, Math.sin(i / 10) * 12000, true);
      return new File([ab], 'tone.wav', { type: 'audio/wav' });
    };
  });

  const audioTool = async (id, prep, nameRe) => {
    await p.evaluate(t => Nav.go('tool/' + t), id);
    await new Promise(r => setTimeout(r, 350));
    return p.evaluate(async (prepSrc, reSrc) => {
      const f = window.__mkWav();
      Kit.openFiles = async () => [f];
      document.querySelector('#view .drop').click();
      await new Promise(r => setTimeout(r, 1200));
      if (prepSrc) await eval(prepSrc);
      const go = document.querySelector('#view [id$=-go]');
      if (go) { go.click(); await new Promise(r => setTimeout(r, 1200)); }
      const link = document.querySelector('#view audio');
      const dl = [...document.querySelectorAll('#view .kstat b')].map(b => b.textContent).join(' ');
      const names = [...document.querySelectorAll('#view .kstat span')].map(s => s.textContent);
      const err = document.querySelector('#view .kerr');
      return { hasAudio: !!link, err: err && err.textContent, names: names.join('|'), dl, match: names.some(n => new RegExp(reSrc).test(n)) };
    }, prep || '', nameRe);
  };

  let r = await audioTool('audio-cut', "document.getElementById('ac-a').value='0.5';document.getElementById('ac-b').value='2.0';", 'tone-0\\.5-2\\.0\\.wav');
  ok('audio-cut produces trimmed wav', r.hasAudio && r.match && !r.err, JSON.stringify(r));
  r = await audioTool('audio-volume', '', 'vol150\\.wav');
  ok('audio-volume produces wav', r.hasAudio && r.match && !r.err, JSON.stringify(r));
  r = await audioTool('audio-ringtone', "document.getElementById('rng-a').value='0';document.getElementById('rng-b').value='1.5';", 'ringtone\\.wav');
  ok('audio-ringtone produces wav', r.hasAudio && r.match && !r.err, JSON.stringify(r));
  r = await audioTool('audio-convert', null, 'tone\\.wav');
  ok('audio-convert produces wav', r.hasAudio && r.match && !r.err, JSON.stringify(r));

  /* merge: ملفان */
  await p.evaluate(() => Nav.go('tool/audio-merge'));
  await new Promise(r2 => setTimeout(r2, 350));
  r = await p.evaluate(async () => {
    Kit.openFiles = async () => [window.__mkWav(), window.__mkWav()];
    document.getElementById('am-drop').click();
    await new Promise(r2 => setTimeout(r2, 600));
    document.getElementById('am-go').click();
    await new Promise(r2 => setTimeout(r2, 1500));
    return { audio: !!document.querySelector('#am-res audio'), err: (document.querySelector('#am-res .kerr') || {}).textContent };
  });
  ok('audio-merge merges two files', r.audio && !r.err, JSON.stringify(r));

  /* فيديو اختباري: webm قصير عبر MediaRecorder */
  await p.evaluate(async () => {
    const cv = document.createElement('canvas');
    cv.width = 320; cv.height = 240;
    const ctx = cv.getContext('2d');
    const stream = cv.captureStream(10);
    const rec = new MediaRecorder(stream, { mimeType: 'video/webm' });
    const chunks = [];
    rec.ondataavailable = e => chunks.push(e.data);
    const done = new Promise(r2 => rec.onstop = r2);
    rec.start();
    for (let i = 0; i < 20; i++) {
      ctx.fillStyle = `hsl(${i * 18},70%,50%)`;
      ctx.fillRect(0, 0, 320, 240);
      ctx.fillStyle = '#fff'; ctx.font = '30px sans-serif'; ctx.fillText(String(i), 10, 40);
      await new Promise(r2 => setTimeout(r2, 100));
    }
    rec.stop();
    await done;
    window.__vidFile = new File(chunks, 'clip.webm', { type: 'video/webm' });
  });

  await p.evaluate(() => Nav.go('tool/video-snapshot'));
  await new Promise(r2 => setTimeout(r2, 350));
  r = await p.evaluate(async () => {
    Kit.openFiles = async () => [window.__vidFile];
    document.getElementById('vs-drop').click();
    await new Promise(r2 => setTimeout(r2, 800));
    document.getElementById('vs-t').value = '0.5';
    document.getElementById('vs-go').click();
    await new Promise(r2 => setTimeout(r2, 2000));
    const img = document.querySelector('#vs-res img.kimg');
    return { img: !!img, w: img && img.naturalWidth, err: (document.querySelector('#vs-res .kerr') || {}).textContent };
  });
  ok('video-snapshot captures a frame', r.img && r.w === 320, JSON.stringify(r));

  await p.evaluate(() => Nav.go('tool/video-extract-frames'));
  await new Promise(r2 => setTimeout(r2, 350));
  r = await p.evaluate(async () => {
    Kit.openFiles = async () => [window.__vidFile];
    document.getElementById('vf-drop').click();
    await new Promise(r2 => setTimeout(r2, 500));
    document.getElementById('vf-n').value = '3';
    document.getElementById('vf-go').click();
    for (let i = 0; i < 30; i++) {
      await new Promise(r2 => setTimeout(r2, 500));
      if (document.querySelector('#vf-res .kout') || document.querySelector('#vf-res .kerr')) break;
    }
    const st = document.querySelector('#vf-res .kstat b');
    return { ok: !!st, size: st && st.textContent, err: (document.querySelector('#vf-res .kerr') || {}).textContent };
  });
  ok('video-extract-frames produces zip', r.ok && !r.err, JSON.stringify(r));

  await p.evaluate(() => Nav.go('tool/video2audio'));
  await new Promise(r2 => setTimeout(r2, 350));
  r = await p.evaluate(async () => {
    Kit.openFiles = async () => [window.__vidFile];
    document.querySelector('#view .drop').click();
    await new Promise(r2 => setTimeout(r2, 2500));
    return { audio: !!document.querySelector('#v2a-res audio'), err: (document.querySelector('#v2a-res .kerr') || {}).textContent };
  });
  ok('video2audio extracts audio track (or clean error for silent clip)', r.audio || /audio track|مسار صوتي/.test(r.err || ''), JSON.stringify(r));

  ok('no pageerrors in phase-3 tests', errors.length === 0, errors.slice(0, 3).join(' ; '));
  console.log(failures ? failures + ' FAILURES' : 'ALL PHASE-3 TESTS PASSED');
  await b.close();
  process.exit(failures ? 1 : 0);
})().catch(e => { console.error('HARNESS ERROR', e); process.exit(2); });
