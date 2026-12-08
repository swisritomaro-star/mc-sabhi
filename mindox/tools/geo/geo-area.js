/* MINDOX - مساحة مضلع من إحداثيات */
ToolRegistry.register('geo-area', {
  render(c) {
    const ar = I18n.lang === 'ar';
    const ctl = document.createElement('div');
    ctl.className = 'tool-body';
    ctl.innerHTML = `
      <div class="klabel">${ar ? 'إحداثيات الرؤوس، نقطة في كل سطر: lat, lon' : 'Vertex coordinates, one per line: lat, lon'}</div>
      <textarea class="input" id="gar-t" rows="6" dir="ltr" placeholder="34.02, -6.83&#10;34.03, -6.83&#10;34.03, -6.82"></textarea>
      ${Kit.btn('gar-go', I18n.t('run'))}
      <div id="gar-res"></div>`;
    c.appendChild(ctl);
    ctl.querySelector('#gar-go').onclick = () => {
      const pts = ctl.querySelector('#gar-t').value.split('\n')
        .map(l => l.split(',').map(x => parseFloat(x.trim())))
        .filter(p => p.length === 2 && p.every(x => !isNaN(x)));
      if (pts.length < 3) return Kit.err('gar-res', ar ? 'أدخل 3 نقاط صحيحة على الأقل' : 'Enter at least 3 valid points');
      const a = GeoKit.area(pts);
      Kit.showOut('gar-res', `<div class="kout glass">
        <div class="kstat"><span>${ar ? 'المساحة' : 'Area'}</span><b>${a >= 1 ? a.toFixed(3) + (ar ? ' كم²' : ' km²') : Math.round(a * 1e6).toLocaleString() + (ar ? ' م²' : ' m²')}</b></div>
        <div class="kstat"><span>${ar ? 'بالهكتار' : 'Hectares'}</span><b>${(a * 100).toFixed(2)} ha</b></div>
        <div class="kstat"><span>${ar ? 'النقاط' : 'Vertices'}</span><b>${pts.length}</b></div></div>`);
    };
  }
});
