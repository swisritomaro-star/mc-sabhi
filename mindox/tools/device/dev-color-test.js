/* MINDOX - اختبار ألوان الشاشة (كشف البكسلات الميتة) */
ToolRegistry.register('dev-color-test', {
  render(c) {
    const ar = I18n.lang === 'ar';
    const ctl = document.createElement('div');
    ctl.className = 'tool-body';
    const colors = ['#ffffff', '#000000', '#ff0000', '#00ff00', '#0000ff', '#ffff00', '#ff00ff', '#00ffff', '#808080'];
    ctl.innerHTML = `
      <div class="klabel">${ar ? 'اضغط اللون لعرضه بملء الشاشة؛ افحص الشاشة عن قرب' : 'Tap a color for fullscreen; inspect the panel'}</div>
      <div class="krow" style="flex-wrap:wrap">` +
      colors.map((cl, i) => `<button class="btn ghost" data-i="${i}" style="background:${cl};width:44px;height:44px;border-radius:8px"></button>`).join('') +
      `</div>
      <div id="dct-full" style="position:fixed;inset:0;z-index:999;display:none"></div>
      <div class="klabel">${ar ? 'اضغط أي مكان للخروج من ملء الشاشة' : 'Tap anywhere to exit fullscreen'}</div>`;
    c.appendChild(ctl);
    const full = ctl.querySelector('#dct-full');
    let alive = true;
    Kit.onTeardown(() => { alive = false; full.style.display = 'none'; });
    ctl.querySelectorAll('button[data-i]').forEach(b => {
      b.onclick = async () => {
        full.style.background = colors[+b.dataset.i];
        full.style.display = 'block';
        try { await full.requestFullscreen(); } catch (e) {}
      };
    });
    full.onclick = () => {
      full.style.display = 'none';
      try { document.exitFullscreen(); } catch (e) {}
    };
  }
});
