/* MINDOX - إزالة الخلفية بالذكاء الاصطناعي (خوارزمية محلية: تعبئة فيضانية من الحواف) */
ToolRegistry.register('ai-bg-remove', {
  render(c) {
    const ar = I18n.lang === 'ar';
    const ctl = document.createElement('div');
    ctl.className = 'tool-body';
    ctl.innerHTML = `
      <div class="klabel">${ar ? 'تلقائي: يكتشف لون الخلفية من الزوايا ويزيل المنطقة المتصلة بها. الأفضل للخلفيات الموحّدة.' : 'Automatic: detects the background color from the corners and removes the connected region. Works best with solid backgrounds.'}</div>
      <div id="abg-zone"></div>
      <div id="abg-opts" hidden>
        ${Kit.num('abg-tol', ar ? 'الحساسية (1-100)' : 'Tolerance (1-100)', '32', 'min="1" max="100"')}
        ${Kit.num('abg-feather', ar ? 'نعومة الحواف (0-10)' : 'Edge feather (0-10)', '1', 'min="0" max="10"')}
        ${Kit.btn('abg-go', '✂️ ' + (ar ? 'إزالة الخلفية' : 'Remove background'))}
      </div>
      <div id="abg-res"></div>`;
    c.appendChild(ctl);
    let cur = null;
    ImgKit.picker(ctl.querySelector('#abg-zone'), { onload: imgs => {
      cur = imgs[0];
      ctl.querySelector('#abg-opts').hidden = false;
      ctl.querySelector('#abg-res').innerHTML = '';
    }});
    ctl.querySelector('#abg-go').onclick = async () => {
      if (!cur) return;
      const gen = Kit.navGen;
      const cv = ImgKit.draw(cur.img, cur.img.naturalWidth, cur.img.naturalHeight);
      const tol = Kit.numVal('abg-tol');
      const feather = Kit.numVal('abg-feather');
      const r = AiKit.bgRemove(cv, { tol: tol == null ? 32 : tol, feather: feather == null ? 1 : feather });
      if (gen !== Kit.navGen || !ctl.isConnected) return;
      const res = ctl.querySelector('#abg-res');
      res.innerHTML = '';
      res.appendChild(await ImgKit.showResult(cv, { before: cur.file.size }, 'mindox-nobg.png', 'image/png'));
      const note = document.createElement('div');
      note.className = 'kout glass';
      const [br, bg, bb] = r.bgColor.map(Math.round);
      note.innerHTML = `<div class="kstat"><span>${ar ? 'لون الخلفية المكتشف' : 'Detected background'}</span><b><i style="display:inline-block;width:14px;height:14px;border-radius:4px;background:rgb(${br},${bg},${bb});vertical-align:-2px"></i> rgb(${br},${bg},${bb})</b></div>
        <div class="kstat"><span>${ar ? 'المساحة المزالة' : 'Area removed'}</span><b>${r.removedPct}%</b></div>`;
      res.appendChild(note);
    };
  }
});
