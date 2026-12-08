/* MINDOX - بطاقات أسعار قابلة للطباعة (PNG) */
ToolRegistry.register('biz-price-tags', {
  render(c) {
    const ar = I18n.lang === 'ar';
    const ctl = document.createElement('div');
    ctl.className = 'tool-body';
    ctl.innerHTML = `
      ${Kit.area('bpt-t', ar ? 'منتج، سعر — في كل سطر' : 'product, price — one per line', 6, ar ? 'خبز، 5\nحليب، 7\nجبن، 25' : 'Bread, 5\nMilk, 7\nCheese, 25')}
      ${Kit.txt('bpt-cur', ar ? 'العملة' : 'Currency', ar ? 'درهم' : 'MAD')}
      ${Kit.btn('bpt-go', I18n.t('run'))}
      <div id="bpt-prev" style="text-align:center;margin:12px 0"></div>
      <div id="bpt-res"></div>`;
    c.appendChild(ctl);
    let cv = null;
    ctl.querySelector('#bpt-go').onclick = () => {
      const rows = Kit.val('bpt-t').split('\n')
        .map(l => l.split(',').map(x => x.trim()))
        .filter(p => p[0] && p[1] != null && p[1] !== '');
      if (!rows.length) return Kit.err('bpt-res', ar ? 'أدخل منتجاً واحداً على الأقل' : 'Enter at least one product');
      const cur = Kit.val('bpt-cur');
      const cols = 2, cellW = 500, cellH = 280;
      const rowsN = Math.ceil(rows.length / cols);
      cv = document.createElement('canvas');
      cv.width = cols * cellW + 40; cv.height = rowsN * cellH + 40;
      const x = cv.getContext('2d');
      x.fillStyle = '#ffffff'; x.fillRect(0, 0, cv.width, cv.height);
      rows.forEach((r, i) => {
        const cx = 20 + (i % cols) * cellW, cy = 20 + Math.floor(i / cols) * cellH;
        x.strokeStyle = '#0b1220'; x.lineWidth = 3;
        x.strokeRect(cx + 10, cy + 10, cellW - 20, cellH - 20);
        x.fillStyle = '#0b1220'; x.textAlign = 'center';
        x.font = 'bold 44px Cairo, sans-serif';
        x.fillText(r[0], cx + cellW / 2, cy + 110, cellW - 60);
        x.fillStyle = '#0284c7';
        x.font = 'bold 64px Cairo, sans-serif';
        x.fillText(`${r[1]} ${cur}`, cx + cellW / 2, cy + 210, cellW - 60);
      });
      const prev = ctl.querySelector('#bpt-prev');
      prev.innerHTML = '';
      cv.style.maxWidth = '100%'; cv.style.borderRadius = '12px';
      prev.appendChild(cv);
      Kit.showOut('bpt-res', `<div class="kout glass">
        <div class="kstat"><span>${ar ? 'البطاقات' : 'Tags'}</span><b>${rows.length}</b></div>
        <div class="krow">${Kit.btn('bpt-dl', '⬇ PNG')}</div></div>`);
      ctl.querySelector('#bpt-dl').onclick = async () => {
        const blob = await new Promise(r2 => cv.toBlob(r2, 'image/png'));
        Kit.download(blob, 'price-tags.png');
      };
    };
  }
});
