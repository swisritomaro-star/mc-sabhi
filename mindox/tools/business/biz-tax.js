/* MINDOX - حاسبة الضريبة التجارية (إضافة/استخراج) */
ToolRegistry.register('biz-tax', {
  render(c) {
    const ar = I18n.lang === 'ar';
    const ctl = document.createElement('div');
    ctl.className = 'tool-body';
    ctl.innerHTML = `
      ${Kit.num('btx-amt', ar ? 'المبلغ' : 'Amount', '1000', 'step="any" min="0"')}
      ${Kit.num('btx-rate', ar ? 'نسبة الضريبة ٪' : 'Tax rate %', '20', 'step="any" min="0"')}
      <div class="krow">
        ${Kit.btn('btx-add', ar ? 'أضف الضريبة' : 'Add tax')}
        ${Kit.btn('btx-ext', ar ? 'استخرج الضريبة' : 'Extract tax', 'ghost')}
      </div>
      <div id="btx-res"></div>`;
    c.appendChild(ctl);
    const run = mode => {
      const amt = Kit.numVal('btx-amt'), rate = Kit.numVal('btx-rate');
      if (amt == null || rate == null) return Kit.err('btx-res', ar ? 'أدخل قيماً صحيحة' : 'Enter valid values');
      let base, tax, total;
      if (mode === 'add') { base = amt; tax = amt * rate / 100; total = amt + tax; }
      else { total = amt; base = amt / (1 + rate / 100); tax = total - base; }
      Kit.showOut('btx-res', `<div class="kout glass">
        <div class="kstat"><span>${ar ? 'قبل الضريبة' : 'Excl. tax'}</span><b dir="ltr">${base.toFixed(2)}</b></div>
        <div class="kstat"><span>${ar ? 'الضريبة' : 'Tax'} (${rate}%)</span><b dir="ltr">${tax.toFixed(2)}</b></div>
        <div class="kstat"><span>${ar ? 'الإجمالي' : 'Incl. tax'}</span><b dir="ltr">${total.toFixed(2)}</b></div></div>`);
    };
    ctl.querySelector('#btx-add').onclick = () => run('add');
    ctl.querySelector('#btx-ext').onclick = () => run('ext');
  }
});
