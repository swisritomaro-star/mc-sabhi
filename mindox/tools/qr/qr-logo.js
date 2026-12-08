/* MINDOX - QR مع شعار في الوسط */
ToolRegistry.register('qr-logo', {
  render(c) {
    const ar = I18n.lang === 'ar';
    let logo = null, text = '';
    const wrap = document.createElement('div');
    wrap.className = 'tool-body';
    wrap.innerHTML = `
      ${Kit.area('ql2-t', ar ? 'النص أو الرابط' : 'Text or link', 3)}
      ${Kit.btn('ql2-img', '🖼 ' + (ar ? 'اختيار شعار' : 'Pick logo'), 'ghost')}
      <div id="ql2-res"></div>`;
    c.appendChild(wrap);
    wrap.querySelector('#ql2-img').onclick = async () => {
      const f = await Kit.openFiles('image/*');
      if (!f.length) return;
      try { logo = await Kit.loadImage(f[0]); run(); } catch (e) { App.toast('⚠️'); }
    };
    wrap.querySelector('#ql2-t').addEventListener('input', () => { text = Kit.val('ql2-t').trim(); run(); });
    async function run() {
      const res = document.getElementById('ql2-res');
      res.innerHTML = '';
      if (!text) return;
      const cv = QrKit.draw(text, { ec: 'H' });
      if (logo) await QrKit.addLogo(cv, logo.file, logo.img);
      res.appendChild(await QrKit.result(cv));
    }
  }
});
