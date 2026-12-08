/* MINDOX - حاسبة استهلاك الوقود */
ToolRegistry.register('calc-fuel', {
  render(c) {
    const ar = I18n.lang === 'ar';
    c.innerHTML = `
      ${Kit.num('fl-dist', ar ? 'المسافة (كم)' : I18n.lang === 'fr' ? 'Distance (km)' : 'Distance (km)', '300')}
      ${Kit.num('fl-lit', ar ? 'الوقود المستهلك (لتر)' : I18n.lang === 'fr' ? 'Carburant (L)' : 'Fuel used (L)', '20')}
      ${Kit.num('fl-price', ar ? 'ثمن اللتر (اختياري)' : I18n.lang === 'fr' ? 'Prix/L (optionnel)' : 'Price per L (optional)', '')}
      ${Kit.out('fl-out')}`;
    const calc = () => {
      const d = Kit.numVal('fl-dist'), l = Kit.numVal('fl-lit'), p = Kit.numVal('fl-price');
      if (d === null || l === null || l === 0 || d === 0) return Kit.err('fl-out', ar ? 'أدخل المسافة واللترات' : 'Enter distance and liters');
      const per100 = l / d * 100, kml = d / l;
      let html = `<div class="kstat"><span>L/100km</span><b>${+per100.toFixed(2)}</b></div>
        <div class="kstat"><span>km/L</span><b>${+kml.toFixed(2)}</b></div>`;
      if (p !== null) html += `<div class="kstat"><span>${ar ? 'تكلفة الرحلة' : 'Trip cost'}</span><b>${+(l * p).toFixed(2)}</b></div>
        <div class="kstat"><span>${ar ? 'التكلفة لكل كم' : 'Cost per km'}</span><b>${+(l * p / d).toFixed(3)}</b></div>`;
      Kit.showOut('fl-out', html);
    };
    ['fl-dist', 'fl-lit', 'fl-price'].forEach(i => document.getElementById(i).addEventListener('input', calc));
    calc();
  }
});
