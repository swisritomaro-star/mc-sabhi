/* MINDOX - حساب تكلفة منتج وسعره المقترح */
ToolRegistry.register('biz-product-cost', {
  render(c) {
    const ar = I18n.lang === 'ar';
    const ctl = document.createElement('div');
    ctl.className = 'tool-body';
    ctl.innerHTML = `
      ${Kit.num('bpc-mat', ar ? 'تكلفة المواد' : 'Materials cost', '50', 'step="any" min="0"')}
      <div class="kgrid2">
        ${Kit.num('bpc-hrs', ar ? 'ساعات العمل' : 'Labor hours', '2', 'step="any" min="0"')}
        ${Kit.num('bpc-rate', ar ? 'أجر الساعة' : 'Hourly rate', '20', 'step="any" min="0"')}
      </div>
      <div class="kgrid2">
        ${Kit.num('bpc-oh', ar ? 'مصاريف أخرى ٪' : 'Overhead %', '10', 'step="any" min="0"')}
        ${Kit.num('bpc-mg', ar ? 'هامش الربح ٪' : 'Margin %', '25', 'step="any" min="0" max="99"')}
      </div>
      ${Kit.btn('bpc-go', I18n.t('run'))}
      <div id="bpc-res"></div>`;
    c.appendChild(ctl);
    ctl.querySelector('#bpc-go').onclick = () => {
      const mat = Kit.numVal('bpc-mat') || 0;
      const hrs = Kit.numVal('bpc-hrs') || 0, rate = Kit.numVal('bpc-rate') || 0;
      const oh = Kit.numVal('bpc-oh') || 0, mg = Kit.numVal('bpc-mg') || 0;
      if (mg >= 100) return Kit.err('bpc-res', ar ? 'الهامش يجب أن يكون أقل من 100' : 'Margin must be under 100');
      const labor = hrs * rate;
      const sub = mat + labor;
      const overhead = sub * oh / 100;
      const cost = sub + overhead;
      const price = cost / (1 - mg / 100);
      Kit.showOut('bpc-res', `<div class="kout glass">
        <div class="kstat"><span>${ar ? 'المواد' : 'Materials'}</span><b dir="ltr">${mat.toFixed(2)}</b></div>
        <div class="kstat"><span>${ar ? 'العمل' : 'Labor'}</span><b dir="ltr">${labor.toFixed(2)}</b></div>
        <div class="kstat"><span>${ar ? 'مصاريف أخرى' : 'Overhead'}</span><b dir="ltr">${overhead.toFixed(2)}</b></div>
        <div class="kstat"><span>${ar ? 'التكلفة الكلية' : 'Total cost'}</span><b dir="ltr">${cost.toFixed(2)}</b></div>
        <div class="kstat"><span>${ar ? 'السعر المقترح' : 'Suggested price'}</span><b dir="ltr" style="color:#4ade80">${price.toFixed(2)}</b></div>
        <div class="kstat"><span>${ar ? 'الربح' : 'Profit'}</span><b dir="ltr">${(price - cost).toFixed(2)}</b></div></div>`);
    };
  }
});
