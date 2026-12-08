/* MINDOX - تصنيف الصور (نموذج ViT قابل للتنزيل ~23MB بموافقة المستخدم، يعمل بعدها دون اتصال) */
ToolRegistry.register('ai-classify', {
  render(c) {
    const ar = I18n.lang === 'ar';
    const M = AiKit.MODELS.find(m => m.id === 'vit-classify');
    const ctl = document.createElement('div');
    ctl.className = 'tool-body';
    c.appendChild(ctl);

    const renderGate = () => {
      ctl.innerHTML = `
        <div class="kout glass">
          <div class="kstat"><span>${AiKit.modelName(M)}</span><b>~${M.mb} MB</b></div>
          <div class="klabel">${ar ? 'يُنزَّل النموذج مرة واحدة ثم يعمل دون اتصال. لا يُرسل أي شيء إلى خادم.' : 'The model downloads once, then works offline. Nothing is sent to a server.'}</div>
          <div class="kprog" id="acl-prog" hidden><i style="width:0%"></i></div>
          ${Kit.btn('acl-dl', '⬇ ' + (ar ? `تنزيل النموذج (~${M.mb}MB)` : `Download model (~${M.mb}MB)`))}
        </div>`;
      ctl.querySelector('#acl-dl').onclick = async () => {
        const prog = ctl.querySelector('#acl-prog');
        const bar = prog.querySelector('i');
        prog.hidden = false;
        try {
          await AiKit.downloadModel('vit-classify', p => { bar.style.width = p + '%'; });
          if (ctl.isConnected) renderMain();
        } catch (e) {
          if (ctl.isConnected) { prog.hidden = true; App.toast('⚠️ ' + e.message); }
        }
      };
    };

    const renderMain = () => {
      ctl.innerHTML = `<div id="acl-zone"></div><div id="acl-res"></div>`;
      ImgKit.picker(ctl.querySelector('#acl-zone'), { onload: async imgs => {
        const res = ctl.querySelector('#acl-res');
        res.innerHTML = `<div class="kout glass"><div class="kprog"><i style="width:40%"></i></div></div>`;
        const gen = Kit.navGen;
        try {
          const pipe = await AiKit.getModel('vit-classify');
          const out = await pipe(imgs[0].url);
          if (gen !== Kit.navGen || !ctl.isConnected) return;
          res.innerHTML = `<div class="kout glass">${out.slice(0, 5).map(o => `
            <div class="kstat"><span dir="ltr">${Kit.esc(o.label)}</span><b>${Math.round(o.score * 100)}%</b></div>`).join('')}
            <div class="klabel">${ar ? 'التسميات بالإنجليزية (ImageNet)' : 'Labels in English (ImageNet)'}</div></div>`;
        } catch (e) {
          if (ctl.isConnected) res.innerHTML = `<div class="kout glass"><div class="kerr">⚠️ ${Kit.esc(e.message)}</div></div>`;
        }
      }});
    };

    if (AiKit.isDownloaded('vit-classify')) renderMain(); else renderGate();
  }
});
