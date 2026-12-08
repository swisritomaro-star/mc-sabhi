/* MINDOX e2e - phase 3 video re-encode tools */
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

  /* فيديو اختباري قصير (1.5 ثانية) */
  await p.evaluate(async () => {
    window.__mkVid = async (name) => {
      const cv = document.createElement('canvas');
      cv.width = 320; cv.height = 240;
      const ctx = cv.getContext('2d');
      const stream = cv.captureStream(10);
      const rec = new MediaRecorder(stream, { mimeType: 'video/webm' });
      const chunks = [];
      rec.ondataavailable = e => chunks.push(e.data);
      const done = new Promise(r => rec.onstop = r);
      rec.start();
      for (let i = 0; i < 15; i++) {
        ctx.fillStyle = `hsl(${i * 24},70%,50%)`;
        ctx.fillRect(0, 0, 320, 240);
        ctx.fillStyle = '#fff'; ctx.font = '30px sans-serif'; ctx.fillText(String(i), 10, 40);
        await new Promise(r => setTimeout(r, 100));
      }
      rec.stop();
      await done;
      return new File(chunks, name || 'clip.webm', { type: 'video/webm' });
    };
    window.__vidFile = await window.__mkVid();
  });

  const runTool = async (id, ids, prep, timeoutMs) => {
    await p.evaluate(t => Nav.go('tool/' + t), id);
    await new Promise(r => setTimeout(r, 400));
    return p.evaluate(async (idsSrc, prepSrc, tmo) => {
      const ids = JSON.parse(idsSrc);
      Kit.openFiles = async () => [window.__vidFile];
      const drop = document.querySelector('#view [id$=-drop]') || document.querySelector('#view .drop');
      if (drop) drop.click();
      await new Promise(r => setTimeout(r, 700));
      if (prepSrc) await eval(prepSrc);
      const go = document.querySelector('#view [id$=-go]');
      if (go) go.click();
      const t0 = Date.now();
      while (Date.now() - t0 < tmo) {
        await new Promise(r => setTimeout(r, 500));
        const v = document.querySelector('#view ' + ids.res + ' video');
        const g = document.querySelector('#view ' + ids.res + ' img.kimg');
        const err = document.querySelector('#view ' + ids.res + ' .kerr');
        if (v || g) return { out: v ? 'video' : 'gif', err: null };
        if (err) return { out: null, err: err.textContent };
      }
      return { out: null, err: 'TIMEOUT' };
    }, JSON.stringify(ids), prep || '', timeoutMs || 25000);
  };

  let r = await runTool('video-cut', { res: '#vcut-res' }, "document.getElementById('vcut-a').value='0.2';document.getElementById('vcut-b').value='0.7';");
  ok('video-cut records segment', r.out === 'video', JSON.stringify(r));

  r = await runTool('video-clip', { res: '#vcut-res' }, "document.getElementById('vcut-a').value='0';document.getElementById('vcut-b').value='0.5';");
  ok('video-clip (alias) records segment', r.out === 'video', JSON.stringify(r));

  r = await runTool('video-speed', { res: '#vsp-res' }, "document.getElementById('vsp-r').value='4';");
  ok('video-speed re-encodes at 4x', r.out === 'video', JSON.stringify(r));

  r = await runTool('video-compress', { res: '#vcp-res' }, "document.getElementById('vcp-q').value='low';");
  ok('video-compress re-encodes low quality', r.out === 'video', JSON.stringify(r));

  /* merge: ملفان */
  await p.evaluate(t => Nav.go('tool/video-merge'));
  await new Promise(r2 => setTimeout(r2, 400));
  r = await p.evaluate(async () => {
    Kit.openFiles = async () => [window.__vidFile, await window.__mkVid('b.webm')];
    document.getElementById('vmg-drop').click();
    await new Promise(r2 => setTimeout(r2, 2500));
    document.getElementById('vmg-go').click();
    const t0 = Date.now();
    while (Date.now() - t0 < 30000) {
      await new Promise(r2 => setTimeout(r2, 500));
      if (document.querySelector('#vmg-res video')) return { out: 'video' };
      const err = document.querySelector('#vmg-res .kerr');
      if (err) return { out: null, err: err.textContent };
    }
    return { out: null, err: 'TIMEOUT' };
  });
  ok('video-merge concatenates two clips', r.out === 'video', JSON.stringify(r));

  r = await runTool('video-to-gif', { res: '#vg-res' }, "document.getElementById('vg-fps').value='5';document.getElementById('vg-w').value='240';document.getElementById('vg-a').value='0';document.getElementById('vg-b').value='1';");
  ok('video-to-gif renders gif', r.out === 'gif', JSON.stringify(r));

  r = await runTool('video-extract-audio', { res: '#v2a-res' }, '', 10000);
  ok('video-extract-audio (alias) runs, clean error for silent clip', r.out === 'video' || r.out === 'gif' || /مسار صوتي|audio track/.test(r.err || ''), JSON.stringify(r));

  ok('no pageerrors in video tools tests', errors.length === 0, errors.slice(0, 3).join(' ; '));
  console.log(failures ? failures + ' FAILURES' : 'ALL VIDEO TESTS PASSED');
  await b.close();
  process.exit(failures ? 1 : 0);
})().catch(e => { console.error('HARNESS ERROR', e); process.exit(2); });
