/* MINDOX - تحسين جودة الصور: تباين تلقائي، حدة، تقليل ضوضاء، سطوع/تشبع (كانفس محلي) */
ToolRegistry.register('img-enhance', {
  render(c) {
    const ar = I18n.lang === 'ar';
    const ctl = document.createElement('div');
    ctl.className = 'tool-body';
    ctl.innerHTML = `
      <div id="ien-zone"></div>
      <div id="ien-opts" hidden>
        ${Kit.btn('ien-auto', '✨ ' + (ar ? 'تحسين تلقائي' : 'Auto enhance'))}
        <div class="kgrid2">
          ${Kit.num('ien-bright', ar ? 'السطوع %' : 'Brightness %', '100', 'min="20" max="200"')}
          ${Kit.num('ien-contrast', ar ? 'التباين %' : 'Contrast %', '100', 'min="20" max="200"')}
        </div>
        <div class="kgrid2">
          ${Kit.num('ien-sat', ar ? 'التشبع %' : 'Saturation %', '100', 'min="0" max="300"')}
          ${Kit.num('ien-sharp', ar ? 'الحدة (0-2)' : 'Sharpen (0-2)', '0', 'step="0.1" min="0" max="2"')}
        </div>
        ${Kit.num('ien-denoise', ar ? 'تقليل الضوضاء (0-1)' : 'Denoise (0-1)', '0', 'step="0.1" min="0" max="1"')}
        ${Kit.btn('ien-apply', '🎨 ' + (ar ? 'تطبيق' : 'Apply'), 'ghost')}
        ${Kit.btn('ien-reset', '↺ ' + (ar ? 'إعادة' : 'Reset'), 'ghost')}
      </div>
      <div id="ien-res"></div>`;
    c.appendChild(ctl);
    let cur = null, base = null;

    const fresh = () => {
      const cv = ImgKit.draw(cur.img, cur.img.naturalWidth, cur.img.naturalHeight);
      base = cv.getContext('2d').getImageData(0, 0, cv.width, cv.height);
      return cv;
    };
    const apply = async auto => {
      if (!cur) return;
      const gen = Kit.navGen;
      const cv = document.createElement('canvas');
      cv.width = cur.img.naturalWidth; cv.height = cur.img.naturalHeight;
      cv.getContext('2d').putImageData(base, 0, 0);
      if (auto) {
        AiKit.enhance.autoContrast(cv);
        AiKit.enhance.sharpen(cv, 0.4);
        AiKit.enhance.adjust(cv, { brightness: 1.02, contrast: 1.05, saturate: 1.15 });
      } else {
        const dn = Kit.numVal('ien-denoise') || 0;
        if (dn > 0) AiKit.enhance.denoise(cv, dn);
        AiKit.enhance.adjust(cv, {
          brightness: (Kit.numVal('ien-bright') || 100) / 100,
          contrast: (Kit.numVal('ien-contrast') || 100) / 100,
          saturate: (Kit.numVal('ien-sat') || 100) / 100
        });
        const sh = Kit.numVal('ien-sharp') || 0;
        if (sh > 0) AiKit.enhance.sharpen(cv, sh);
      }
      if (gen !== Kit.navGen || !ctl.isConnected) return;
      const res = ctl.querySelector('#ien-res');
      res.innerHTML = '';
      res.appendChild(await ImgKit.showResult(cv, { before: cur.file.size }, 'mindox-enhanced.png', 'image/png'));
    };

    ImgKit.picker(ctl.querySelector('#ien-zone'), { onload: imgs => {
      cur = imgs[0];
      fresh();
      ctl.querySelector('#ien-opts').hidden = false;
      ctl.querySelector('#ien-res').innerHTML = '';
    }});
    ctl.querySelector('#ien-auto').onclick = () => apply(true);
    ctl.querySelector('#ien-apply').onclick = () => apply(false);
    ctl.querySelector('#ien-reset').onclick = () => { if (cur) { fresh(); ctl.querySelector('#ien-res').innerHTML = ''; App.toast('↺'); } };
  }
});
