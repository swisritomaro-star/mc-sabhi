/* MINDOX e2e: فحص تسرب الواجهات + منطق تغيير الحجم + التنقل السريع */
const puppeteer = require('puppeteer-core');

const BASE = 'http://localhost:8611/';
let failures = 0;
const ok = (name, cond, extra) => {
  console.log((cond ? 'PASS' : 'FAIL') + ' | ' + name + (extra ? ' | ' + extra : ''));
  if (!cond) failures++;
};

(async () => {
  const b = await puppeteer.launch({ executablePath: '/usr/bin/google-chrome', headless: 'new', args: ['--no-sandbox'] });

  /* ---------- 1) كل أداة: واجهة واحدة فقط، بدون ids مكررة، محتوى حقيقي ---------- */
  {
    const p = await b.newPage();
    const errors = [];
    p.on('pageerror', e => errors.push(e.message));
    await p.goto(BASE, { waitUntil: 'networkidle0' });
    const impl = await p.evaluate(() => IMPLEMENTED);
    console.log('implemented tools:', impl.length);
    let bad = 0;
    for (const id of impl) {
      await p.evaluate(tid => Nav.go('tool/' + tid), id);
      await new Promise(r => setTimeout(r, 300));
      const st = await p.evaluate(() => {
        const pages = document.querySelectorAll('#view .toolpage').length;
        const bodies = document.querySelectorAll('#view [data-tool-body]').length;
        const seen = {}, dups = [];
        document.querySelectorAll('#view [id]').forEach(el => { seen[el.id] = (seen[el.id] || 0) + 1; });
        for (const k in seen) if (seen[k] > 1) dups.push(k);
        const body = document.querySelector('#view [data-tool-body]');
        const empty = body && (body.innerText.trim() === '…' || body.innerHTML.trim() === '');
        return { pages, bodies, dups, empty: !!empty };
      });
      if (st.pages !== 1 || st.bodies !== 1 || st.dups.length || st.empty) {
        bad++;
        console.log('  BAD', id, JSON.stringify(st));
      }
    }
    ok('all tools: single view, unique ids, rendered', bad === 0, bad + ' bad');
    ok('no pageerrors during sweep', errors.length === 0, errors.slice(0, 3).join(' ; '));
    await p.close();
  }

  /* ---------- 2) تنقل سريع أثناء تحميل سكربت الأداة (سباق) ---------- */
  {
    const p = await b.newPage();
    const errors = [];
    p.on('pageerror', e => errors.push(e.message));
    await p.setRequestInterception(true);
    p.on('request', r => {
      if (r.url().includes('/tools/')) setTimeout(() => r.continue(), 700);
      else r.continue();
    });
    await p.goto(BASE, { waitUntil: 'networkidle0' });
    const impl2 = await p.evaluate(() => IMPLEMENTED.filter(i => !i.startsWith('qr-scan')));
    const pairs = [[impl2[0], impl2[1]], [impl2[1], impl2[0]], [impl2[5], impl2[9]], [impl2[9], impl2[5]], [impl2[20], impl2[40]]];
    let bad = 0;
    for (const [a, c] of pairs) {
      await p.evaluate((x, y) => { Nav.go('tool/' + x); Nav.go('tool/' + y); }, a, c);
      await new Promise(r => setTimeout(r, 1500));
      const st = await p.evaluate(() => {
        const pages = document.querySelectorAll('#view .toolpage').length;
        const body = document.querySelector('#view [data-tool-body]');
        const hashTool = location.hash.split('/').pop();
        return { pages, bodyTool: body && body.dataset.toolBody, hashTool,
                 rendered: body && body.innerHTML.length > 50 };
      });
      if (st.pages !== 1 || st.bodyTool !== st.hashTool || !st.rendered) {
        bad++;
        console.log('  RACE BAD', a, '->', c, JSON.stringify(st));
      }
    }
    ok('fast nav during slow script load: last tool wins, no stacking', bad === 0, bad + ' bad');
    ok('no pageerrors during race test', errors.length === 0, errors.slice(0, 3).join(' ; '));
    await p.close();
  }

  /* ---------- 3) debounce قديم لا يكتب في أداة أخرى ---------- */
  {
    const p = await b.newPage();
    const errors = [];
    p.on('pageerror', e => errors.push(e.message));
    await p.goto(BASE, { waitUntil: 'networkidle0' });
    await p.evaluate(() => Nav.go('tool/qr-text'));
    await new Promise(r => setTimeout(r, 400));
    await p.evaluate(() => {
      const t = document.getElementById('qt-t') || document.querySelector('#view textarea, #view input[type=text]');
      if (t) { t.value = 'HELLO-STALE-TEST'; t.dispatchEvent(new Event('input', { bubbles: true })); }
    });
    await p.evaluate(() => Nav.go('tool/qr-wifi'));
    await new Promise(r => setTimeout(r, 800));
    const st = await p.evaluate(() => {
      const body = document.querySelector('#view [data-tool-body]');
      const imgs = body.querySelectorAll('img.kimg').length;
      const ssid = document.getElementById('qw-s');
      return { tool: body && body.dataset.toolBody, imgs, ssid: ssid ? ssid.value : null };
    });
    ok('stale QR debounce does not paint into the next tool', st.tool === 'qr-wifi' && st.imgs === 0, JSON.stringify(st));
    ok('no pageerrors during debounce test', errors.length === 0, errors.slice(0, 3).join(' ; '));
    await p.close();
  }

  /* ---------- 4) منطق تغيير الحجم: الأبعاد صحيحة + الصيغة محفوظة + النسبة ---------- */
  {
    const p = await b.newPage();
    const errors = [];
    p.on('pageerror', e => errors.push(e.message));
    await p.goto(BASE, { waitUntil: 'networkidle0' });
    await p.evaluate(() => Nav.go('tool/img-resize'));
    await new Promise(r => setTimeout(r, 400));
    const res = await p.evaluate(async () => {
      /* صورة اختبار 1800x840 JPEG */
      const cv = document.createElement('canvas');
      cv.width = 1800; cv.height = 840;
      const ctx = cv.getContext('2d');
      const g = ctx.createLinearGradient(0, 0, 1800, 840);
      g.addColorStop(0, '#123'); g.addColorStop(1, '#abc');
      ctx.fillStyle = g; ctx.fillRect(0, 0, 1800, 840);
      const blob = await new Promise(r => cv.toBlob(r, 'image/jpeg', 0.9));
      const file = new File([blob], 'photo36094.jpg', { type: 'image/jpeg' });
      Kit.openFiles = async () => [file];
      document.querySelector('#view .drop').click();
      await new Promise(r => setTimeout(r, 600));
      const w = document.getElementById('rz-w').value;
      const h = document.getElementById('rz-h').value;
      document.getElementById('rz-go').click();
      await new Promise(r => setTimeout(r, 1200));
      const img = document.querySelector('#rz-res img.kimg');
      const dl = document.querySelector('#rz-res #ir-dl');
      const afterLine = document.querySelector('#rz-res .kstat:nth-child(2) b');
      const loaded = img ? await new Promise(r => { img.complete ? r(true) : img.onload = () => r(true); }) : false;
      return {
        w, h,
        outW: img && img.naturalWidth, outH: img && img.naturalHeight,
        src: img && img.src.slice(0, 5),
        after: afterLine && afterLine.textContent,
        hasDl: !!dl
      };
    });
    ok('resize fields = natural dims (no swap)', res.w === '1800' && res.h === '840', JSON.stringify({ w: res.w, h: res.h }));
    ok('resize output dims correct', res.outW === 1800 && res.outH === 840, JSON.stringify({ outW: res.outW, outH: res.outH }));
    ok('resize keeps jpeg (no size explosion)', res.after && !res.after.includes('+'), res.after || 'no after line');
    ok('no pageerrors during resize test', errors.length === 0, errors.slice(0, 3).join(' ; '));
    await p.close();
  }

  /* ---------- 5) النسبة المئوية الموجبة تظهر +N% عند كبر الحجم ---------- */
  {
    const p = await b.newPage();
    await p.goto(BASE, { waitUntil: 'networkidle0' });
    const html = await p.evaluate(async () => {
      const cv = document.createElement('canvas');
      cv.width = 800; cv.height = 800;
      const ctx = cv.getContext('2d');
      /* ضجيج حتى يكون PNG كبيراً */
      const d = ctx.createImageData(800, 800);
      for (let i = 0; i < d.data.length; i++) d.data[i] = (i * 7) % 256;
      ctx.putImageData(d, 0, 0);
      const div = await ImgKit.showResult(cv, { before: 1000 }, 'x.png', 'image/png');
      return div.querySelector('.kstat:nth-child(2) b').innerHTML;
    });
    ok('growth shows +N%', /\+\d+%/.test(html), html);
    await p.close();
  }

  console.log(failures === 0 ? 'ALL TESTS PASSED' : failures + ' FAILURES');
  await b.close();
  process.exit(failures ? 1 : 0);
})().catch(e => { console.error('HARNESS ERROR', e); process.exit(2); });
