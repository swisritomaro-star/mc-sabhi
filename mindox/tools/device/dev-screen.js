/* MINDOX - معلومات الشاشة واختبارها */
ToolRegistry.register('dev-screen', {
  render(c) {
    const ar = I18n.lang === 'ar';
    const ctl = document.createElement('div');
    ctl.className = 'tool-body';
    ctl.innerHTML = `<div class="kout glass">
      <div class="kstat"><span>${ar ? 'الدقة الفعلية' : 'Physical'}</span><b>${screen.width}×${screen.height}</b></div>
      <div class="kstat"><span>${ar ? 'المتاحة' : 'Available'}</span><b>${screen.availWidth}×${screen.availHeight}</b></div>
      <div class="kstat"><span>${ar ? 'عمق الألوان' : 'Color depth'}</span><b>${screen.colorDepth} bit</b></div>
      <div class="kstat"><span>${ar ? 'نسبة البكسل' : 'Pixel ratio'}</span><b>${devicePixelRatio}</b></div>
      <div class="kstat"><span>${ar ? 'الاتجاه' : 'Orientation'}</span><b>${(screen.orientation || {}).type || '?'}</b></div>
      <div class="kstat"><span>${ar ? 'معدل التحديث التقريبي' : 'Approx. refresh'}</span><b id="dsc-fps">…</b></div>
      </div>`;
    c.appendChild(ctl);
    let frames = 0, alive = true;
    Kit.onTeardown(() => { alive = false; });
    const t0 = performance.now();
    const loop = () => {
      if (!alive || !ctl.isConnected) return;
      frames++;
      const el = ctl.querySelector('#dsc-fps');
      if (el) el.textContent = Math.round(frames / (performance.now() - t0) * 1000) + ' Hz';
      requestAnimationFrame(loop);
    };
    requestAnimationFrame(loop);
  }
});
