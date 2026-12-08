/* MINDOX - حاسبة استهلاك الكهرباء */
ToolRegistry.register('calc-electricity', {
  render(c) {
    const ar = I18n.lang === 'ar';
    c.innerHTML = `
      ${Kit.num('el-w', ar ? 'قدرة الجهاز (واط)' : I18n.lang === 'fr' ? 'Puissance (W)' : 'Device power (W)', '100')}
      ${Kit.num('el-h', ar ? 'ساعات التشغيل يومياً' : I18n.lang === 'fr' ? 'Heures par jour' : 'Hours per day', '5')}
      ${Kit.num('el-days', ar ? 'عدد الأيام' : I18n.lang === 'fr' ? 'Jours' : 'Days', '30')}
      ${Kit.num('el-price', ar ? 'ثمن الكيلوواط/ساعة (اختياري)' : I18n.lang === 'fr' ? 'Prix du kWh (optionnel)' : 'Price per kWh (optional)', '')}
      ${Kit.out('el-out')}`;
    const calc = () => {
      const w = Kit.numVal('el-w'), h = Kit.numVal('el-h'), d = Kit.numVal('el-days'), p = Kit.numVal('el-price');
      if (w === null || h === null || d === null) return Kit.err('el-out', ar ? 'أكمل الواط والساعات والأيام' : 'Fill W, hours and days');
      const kwh = w * h * d / 1000;
      let html = `<div class="kstat"><span>${ar ? 'الاستهلاك' : 'Consumption'}</span><b>${+kwh.toFixed(2)} kWh</b></div>`;
      if (p !== null) html += `<div class="kstat"><span>${ar ? 'التكلفة' : 'Cost'}</span><b>${+(kwh * p).toFixed(2)}</b></div>`;
      Kit.showOut('el-out', html);
    };
    ['el-w', 'el-h', 'el-days', 'el-price'].forEach(i => document.getElementById(i).addEventListener('input', calc));
    calc();
  }
});
