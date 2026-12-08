/* MINDOX - إزالة خلفية الصور: تلقائي (زوايا) أو لون يدوي تلتقطه من الصورة (chroma key) */
ToolRegistry.register('img-bg-remove', {
  render(c) {
    const ar = I18n.lang === 'ar';
    const ctl = document.createElement('div');
    ctl.className = 'tool-body';
    ctl.innerHTML = `
      <div id="ibr-zone"></div>
      <div id="ibr-opts" hidden>
        ${Kit.sel('ibr-mode', ar ? 'الوضع' : 'Mode', [['auto', ar ? 'تلقائي (من الزوايا)' : 'Auto (from corners)'], ['pick', ar ? 'لون أختاره من الصورة' : 'Color I pick from the image']], 'auto')}
        <div id="ibr-pick" hidden>
          <div class="klabel">${ar ? 'اضغط على لون الخلفية في الصورة' : 'Tap the background color in the image'}</div>
          <canvas id="ibr-cv" style="max-width:100%;border-radius:12px;cursor:crosshair"></canvas>
          <div class="kstat"><span>${ar ? 'اللون المختار' : 'Picked color'}</span><b id="ibr-color">—</b></div>
        </div>
        ${Kit.num('ibr-tol', ar ? 'الحساسية (1-100)' : 'Tolerance (1-100)', '32', 'min="1" max="100"')}
        ${Kit.num('ibr-feather', ar ? 'نعومة الحواف (0-10)' : 'Edge feather (0-10)', '1', 'min="0" max="10"')}
        ${Kit.btn('ibr-go', '✂️ ' + (ar ? 'إزالة الخلفية' : 'Remove background'))}
      </div>
      <div id="ibr-res"></div>`;
    c.appendChild(ctl);
    let cur = null, picked = null;
    ImgKit.picker(ctl.querySelector('#ibr-zone'), { onload: imgs => {
      cur = imgs[0];
      picked = null;
      ctl.querySelector('#ibr-opts').hidden = false;
      ctl.querySelector('#ibr-res').innerHTML = '';
      if (Kit.val('ibr-mode') === 'pick') drawPick();
    }});
    const drawPick = () => {
      if (!cur) return;
      const cv = ctl.querySelector('#ibr-cv');
      const scale = Math.min(1, 480 / cur.img.naturalWidth);
      cv.width = cur.img.naturalWidth * scale;
      cv.height = cur.img.naturalHeight * scale;
      cv.getContext('2d').drawImage(cur.img, 0, 0, cv.width, cv.height);
    };
    ctl.querySelector('#ibr-mode').addEventListener('change', () => {
      const pick = Kit.val('ibr-mode') === 'pick';
      ctl.querySelector('#ibr-pick').hidden = !pick;
      if (pick) drawPick();
    });
    ctl.querySelector('#ibr-cv').onclick = e => {
      const cv = ctl.querySelector('#ibr-cv');
      const r = cv.getBoundingClientRect();
      const x = Math.floor((e.clientX - r.left) * cv.width / r.width);
      const y = Math.floor((e.clientY - r.top) * cv.height / r.height);
      const d = cv.getContext('2d').getImageData(x, y, 1, 1).data;
      picked = [d[0], d[1], d[2]];
      ctl.querySelector('#ibr-color').innerHTML = `<i style="display:inline-block;width:14px;height:14px;border-radius:4px;background:rgb(${d[0]},${d[1]},${d[2]});vertical-align:-2px"></i> rgb(${d[0]},${d[1]},${d[2]})`;
    };
    ctl.querySelector('#ibr-go').onclick = async () => {
      if (!cur) return;
      const mode = Kit.val('ibr-mode');
      if (mode === 'pick' && !picked) { App.toast(ar ? 'اختر لوناً من الصورة أولاً' : 'Pick a color from the image first'); return; }
      const gen = Kit.navGen;
      const cv = ImgKit.draw(cur.img, cur.img.naturalWidth, cur.img.naturalHeight);
      const r = AiKit.bgRemove(cv, {
        tol: Kit.numVal('ibr-tol') == null ? 32 : Kit.numVal('ibr-tol'),
        feather: Kit.numVal('ibr-feather') == null ? 1 : Kit.numVal('ibr-feather'),
        color: mode === 'pick' ? picked : undefined
      });
      if (gen !== Kit.navGen || !ctl.isConnected) return;
      const res = ctl.querySelector('#ibr-res');
      res.innerHTML = '';
      res.appendChild(await ImgKit.showResult(cv, { before: cur.file.size }, 'mindox-nobg.png', 'image/png'));
      const note = document.createElement('div');
      note.className = 'kout glass';
      note.innerHTML = `<div class="kstat"><span>${ar ? 'المساحة المزالة' : 'Area removed'}</span><b>${r.removedPct}%</b></div>`;
      res.appendChild(note);
    };
  }
});
