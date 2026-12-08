/* MINDOX - حساب مساحة الغرف */
ToolRegistry.register('calc-room-area', {
  render(c) {
    const ar = I18n.lang === 'ar';
    c.innerHTML = `
      <div class="kgrid2">
        ${Kit.num('rm-l', ar ? 'الطول (م)' : I18n.lang === 'fr' ? 'Longueur (m)' : 'Length (m)', '5')}
        ${Kit.num('rm-w', ar ? 'العرض (م)' : I18n.lang === 'fr' ? 'Largeur (m)' : 'Width (m)', '4')}
      </div>
      ${Kit.num('rm-h', ar ? 'الارتفاع (م، اختياري لحساب الجدران)' : I18n.lang === 'fr' ? 'Hauteur (m, murs)' : 'Height (m, for walls)', '2.8')}
      ${Kit.out('rm-out')}`;
    const calc = () => {
      const l = Kit.numVal('rm-l'), w = Kit.numVal('rm-w'), h = Kit.numVal('rm-h');
      if (l === null || w === null) return Kit.err('rm-out', ar ? 'أدخل الطول والعرض' : 'Enter length and width');
      const floor = l * w, per = 2 * (l + w);
      const L = ar ? ['مساحة الأرضية', 'محيط الغرفة', 'مساحة الجدران'] : I18n.lang === 'fr' ? ['Surface au sol', 'Périmètre', 'Surface des murs'] : ['Floor area', 'Perimeter', 'Wall area'];
      let html = `<div class="kstat"><span>${L[0]}</span><b>${+floor.toFixed(2)} m²</b></div>
        <div class="kstat"><span>${L[1]}</span><b>${+per.toFixed(2)} m</b></div>`;
      if (h !== null) html += `<div class="kstat"><span>${L[2]}</span><b>${+(per * h).toFixed(2)} m²</b></div>`;
      Kit.showOut('rm-out', html);
    };
    ['rm-l', 'rm-w', 'rm-h'].forEach(i => document.getElementById(i).addEventListener('input', calc));
    calc();
  }
});
