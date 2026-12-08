/* MINDOX - إنشاء باركود */
ToolRegistry.register('barcode-gen', {
  render(c) {
    const ar = I18n.lang === 'ar';
    c.innerHTML = `
      ${Kit.txt('bc-v', ar ? 'المحتوى' : 'Content', '123456789012', 'dir="ltr"')}
      ${Kit.sel('bc-f', ar ? 'الصيغة' : 'Format', [['CODE128', 'CODE128 (نص حر)'], ['EAN13', 'EAN-13 (13 رقم)'], ['EAN8', 'EAN-8 (8 أرقام)'], ['UPC', 'UPC-A (12 رقم)'], ['CODE39', 'CODE39'], ['ITF14', 'ITF-14 (14 رقم)'], ['MSI', 'MSI'], ['pharmacode', 'Pharmacode']])}
      ${Kit.out('bc-out')}`;
    const run = () => {
      const val = Kit.val('bc-v').trim();
      if (!val) { document.getElementById('bc-out').hidden = true; return; }
      try {
        const svg = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
        JsBarcode(svg, val, { format: Kit.val('bc-f'), displayValue: true, margin: 12, background: '#ffffff', lineColor: '#000000' });
        const xml = new XMLSerializer().serializeToString(svg);
        const img = new Image();
        img.onload = async () => {
          const cv = document.createElement('canvas');
          cv.width = img.width * 2;
          cv.height = img.height * 2;
          const ctx = cv.getContext('2d');
          ctx.fillStyle = '#ffffff';
          ctx.fillRect(0, 0, cv.width, cv.height);
          ctx.drawImage(img, 0, 0, cv.width, cv.height);
          const out = await ImgKit.showResult(cv, null, 'mindox-barcode.png', 'image/png');
          const box = document.getElementById('bc-out');
          box.hidden = false;
          box.innerHTML = '';
          box.appendChild(out);
        };
        img.src = 'data:image/svg+xml;base64,' + btoa(unescape(encodeURIComponent(xml)));
      } catch (e) { Kit.err('bc-out', ar ? 'المحتوى لا يطابق صيغة الباركود المختارة' : 'Content does not match the chosen barcode format'); }
    };
    ['bc-v', 'bc-f'].forEach(i => document.getElementById(i).addEventListener('input', run));
    run();
  }
});
