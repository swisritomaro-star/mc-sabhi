/* MINDOX - جدول أسعار بصورة PNG قابلة للمشاركة */
ToolRegistry.register('biz-price-table', {
  render(c) {
    const ar = I18n.lang === 'ar';
    const ctl = document.createElement('div');
    ctl.className = 'tool-body';
    ctl.innerHTML = `
      ${Kit.txt('bpb-title', ar ? 'العنوان' : 'Title', ar ? 'قائمة الأسعار' : 'Price list')}
      ${Kit.area('bpb-t', ar ? 'منتج، سعر — في كل سطر' : 'product, price — one per line', 6, '')}
      ${Kit.txt('bpb-cur', ar ? 'العملة' : 'Currency', ar ? 'درهم' : 'MAD')}
      ${Kit.btn('bpb-go', I18n.t('run'))}
      <div id="bpb-prev" style="text-align:center;margin:12px 0"></div>
      <div id="bpb-res"></div>`;
    c.appendChild(ctl);
    let cv = null;
    ctl.querySelector('#bpb-go').onclick = () => {
      const rows = Kit.val('bpb-t').split('\n').map(l => l.split(',').map(x => x.trim())).filter(p => p[0] && p[1]);
      if (!rows.length) return Kit.err('bpb-res', ar ? 'أدخل منتجاً واحداً على الأقل' : 'Enter at least one product');
      const cur = Kit.val('bpb-cur');
      const rowH = 90, W = 800;
      cv = document.createElement('canvas');
      cv.width = W; cv.height = 160 + rows.length * rowH + 40;
      const x = cv.getContext('2d');
      x.fillStyle = '#0b1220'; x.fillRect(0, 0, cv.width, cv.height);
      x.fillStyle = '#38bdf8'; x.textAlign = 'center';
      x.font = 'bold 52px Cairo, sans-serif';
      x.fillText(Kit.val('bpb-title') || ' ', W / 2, 90);
      x.strokeStyle = '#38bdf8'; x.lineWidth = 2;
      x.beginPath(); x.moveTo(60, 120); x.lineTo(W - 60, 120); x.stroke();
      rows.forEach((r, i) => {
        const y = 160 + i * rowH;
        if (i % 2) { x.fillStyle = 'rgba(255,255,255,.05)'; x.fillRect(40, y - 50, W - 80, rowH); }
        x.fillStyle = '#e2e8f0';
        x.font = '36px Cairo, sans-serif';
        x.textAlign = ar ? 'right' : 'left';
        x.fillText(r[0], ar ? W - 80 : 80, y, W / 2 - 100);
        x.fillStyle = '#38bdf8';
        x.font = 'bold 40px Cairo, sans-serif';
        x.textAlign = ar ? 'left' : 'right';
        x.fillText(`${r[1]} ${cur}`, ar ? 80 : W - 80, y);
      });
      const prev = ctl.querySelector('#bpb-prev');
      prev.innerHTML = '';
      cv.style.maxWidth = '100%'; cv.style.borderRadius = '12px';
      prev.appendChild(cv);
      Kit.showOut('bpb-res', `<div class="kout glass">
        <div class="kstat"><span>${ar ? 'العناصر' : 'Items'}</span><b>${rows.length}</b></div>
        <div class="krow">${Kit.btn('bpb-dl', '⬇ PNG')}</div></div>`);
      ctl.querySelector('#bpb-dl').onclick = async () => {
        const blob = await new Promise(r2 => cv.toBlob(r2, 'image/png'));
        Kit.download(blob, 'price-table.png');
      };
    };
  }
});
