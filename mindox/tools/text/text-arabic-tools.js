/* MINDOX - أدوات اللغة العربية */
ToolRegistry.register('text-arabic-tools', {
  render(c) {
    c.innerHTML = `
      ${Kit.area('at-t', 'النص العربي', 7)}
      <div class="krow">
        ${Kit.btn('at-1', 'إزالة التشكيل')}
        ${Kit.btn('at-2', 'إزالة التطويل ـ')}
        ${Kit.btn('at-3', 'توحيد الحروف')}
        ${Kit.btn('at-4', 'أرقام ٠١٢ → 012')}
        ${Kit.btn('at-5', 'أرقام 012 → ٠١٢')}
      </div>
      ${Kit.out('at-out')}`;
    const show = t => {
      const letters = (t.match(/[\u0621-\u064A]/g) || []).length;
      Kit.showOut('at-out', `<div dir="rtl" style="white-space:pre-wrap">${Kit.esc(t)}</div>
        <div class="kstat"><span>الحروف العربية</span><b>${letters}</b></div>
        <div class="krow" style="margin-top:8px">${Kit.btn('at-cp', 'نسخ ⧉', 'ghost')}</div>`);
      document.getElementById('at-cp').onclick = () => Kit.copyText(t);
    };
    const v = () => Kit.val('at-t');
    document.getElementById('at-1').onclick = () => show(v().replace(/[ً-ْٰـ]/g, ''));
    document.getElementById('at-2').onclick = () => show(v().replace(/ـ/g, ''));
    document.getElementById('at-3').onclick = () => show(v().replace(/[أإآٱ]/g, 'ا').replace(/ة/g, 'ه').replace(/ى/g, 'ي').replace(/ؤ/g, 'و').replace(/ئ/g, 'ي'));
    document.getElementById('at-4').onclick = () => show(v().replace(/[٠-٩]/g, d => '٠١٢٣٤٥٦٧٨٩'.indexOf(d)).replace(/[۰-۹]/g, d => '۰۱۲۳۴۵۶۷۸۹'.indexOf(d)));
    document.getElementById('at-5').onclick = () => show(v().replace(/[0-9]/g, d => '٠١٢٣٤٥٦٧٨٩'[+d]));
  }
});
