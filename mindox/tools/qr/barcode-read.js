/* MINDOX - قراءة الباركود من صورة (BarcodeDetector الأصيل) */
ToolRegistry.register('barcode-read', {
  render(c) {
    const ar = I18n.lang === 'ar';
    if (!('BarcodeDetector' in window)) {
      c.innerHTML = `<div class="kout glass"><div class="kerr">⚠️ ${I18n.t('no_support')}</div>
        <p class="ptext">${ar ? 'هذه الأداة تستخدم قارئ الباركود المدمج في الجهاز (BarcodeDetector API) وهو غير متوفر في هذا المتصفح. جرّب أداة قراءة QR من صورة.' : 'This tool uses the built-in BarcodeDetector API, unavailable in this browser. Try the QR-from-image tool instead.'}</p></div>`;
      return;
    }
    ImgKit.picker(c, { onload: async imgs => {
      const res = document.createElement('div');
      res.className = 'kout glass';
      try {
        const det = new BarcodeDetector({ formats: ['qr_code', 'ean_13', 'ean_8', 'code_128', 'code_39', 'upc_a', 'upc_e', 'itf', 'codabar', 'data_matrix', 'aztec', 'pdf417'] });
        const found = await det.detect(imgs[0].img);
        if (!found.length) res.innerHTML = `<div class="kerr">⚠️ ${ar ? 'لم يُعثر على باركود' : 'No barcode found'}</div>`;
        else res.innerHTML = found.map(b => `
          <div class="kstat"><span>${b.format}</span><b dir="ltr">${Kit.esc(b.rawValue)}</b></div>`).join('') +
          `<div class="krow" style="margin-top:8px">${Kit.btn('br-cp', I18n.t('copied') + ' ⧉', 'ghost')}</div>`;
        const cp = res.querySelector('#br-cp');
        if (cp) cp.onclick = () => Kit.copyText(found.map(b => b.rawValue).join('\n'));
      } catch (e) {
        res.innerHTML = `<div class="kerr">⚠️ ${Kit.esc(e.message)}</div>`;
      }
      c.appendChild(res);
    }});
  }
});
