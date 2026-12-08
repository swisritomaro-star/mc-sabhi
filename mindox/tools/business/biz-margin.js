/* MINDOX - حساب هامش الربح والزيادة */
ToolRegistry.register('biz-margin', {
  render(c) {
    const ar = I18n.lang === 'ar';
    const ctl = document.createElement('div');
    ctl.className = 'tool-body';
    ctl.innerHTML = `
      <div class="klabel">${ar ? 'من التكلفة والسعر' : 'From cost and price'}</div>
      <div class="kgrid2">
        ${Kit.num('bmg-cost', ar ? 'التكلفة' : 'Cost', '100', 'step="any" min="0"')}
        ${Kit.num('bmg-price', ar ? 'سعر البيع' : 'Sell price', '150', 'step="any" min="0"')}
      </div>
      ${Kit.btn('bmg-go', I18n.t('run'))}
      <div id="bmg-res"></div>
      <hr style="opacity:.2;margin:14px 0">
      <div class="klabel">${ar ? 'عكسياً: سعر البيع من هامش مستهدف' : 'Reverse: price from target margin'}</div>
      <div class="kgrid2">
        ${Kit.num('bmg-rcost', ar ? 'التكلفة' : 'Cost', '100', 'step="any" min="0"')}
        ${Kit.num('bmg-rmargin', ar ? 'الهامش المستهدف ٪' : 'Target margin %', '30', 'step="any" min="0" max="99"')}
      </div>
      ${Kit.btn('bmg-rgo', I18n.t('run'))}
      <div id="bmg-rres"></div>`;
    c.appendChild(ctl);
    ctl.querySelector('#bmg-go').onclick = () => {
      const cost = Kit.numVal('bmg-cost'), price = Kit.numVal('bmg-price');
      if (cost == null || price == null || cost < 0) return Kit.err('bmg-res', ar ? 'أدخل قيماً صحيحة' : 'Enter valid values');
      const profit = price - cost;
      Kit.showOut('bmg-res', `<div class="kout glass">
        <div class="kstat"><span>${ar ? 'الربح' : 'Profit'}</span><b dir="ltr">${profit.toFixed(2)}</b></div>
        <div class="kstat"><span>${ar ? 'هامش الربح (من السعر)' : 'Margin (of price)'}</span><b dir="ltr">${price ? (profit / price * 100).toFixed(2) + ' %' : '—'}</b></div>
        <div class="kstat"><span>${ar ? 'الزيادة (على التكلفة)' : 'Markup (on cost)'}</span><b dir="ltr">${cost ? (profit / cost * 100).toFixed(2) + ' %' : '—'}</b></div></div>`);
    };
    ctl.querySelector('#bmg-rgo').onclick = () => {
      const cost = Kit.numVal('bmg-rcost'), mg = Kit.numVal('bmg-rmargin');
      if (cost == null || mg == null || mg >= 100 || mg < 0) return Kit.err('bmg-rres', ar ? 'أدخل قيماً صحيحة (الهامش أقل من 100)' : 'Enter valid values (margin < 100)');
      const price = cost / (1 - mg / 100);
      Kit.showOut('bmg-rres', `<div class="kout glass">
        <div class="kstat"><span>${ar ? 'سعر البيع المطلوب' : 'Required price'}</span><b dir="ltr">${price.toFixed(2)}</b></div>
        <div class="kstat"><span>${ar ? 'الربح' : 'Profit'}</span><b dir="ltr">${(price - cost).toFixed(2)}</b></div></div>`);
    };
  }
});
