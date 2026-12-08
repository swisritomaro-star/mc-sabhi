/* MINDOX - اختبار اللمس المتعدد */
ToolRegistry.register('dev-touch-test', {
  render(c) {
    const ar = I18n.lang === 'ar';
    const ctl = document.createElement('div');
    ctl.className = 'tool-body';
    ctl.innerHTML = `
      <div class="klabel">${ar ? 'المس اللوح بعدة أصابع' : 'Touch the pad with multiple fingers'}</div>
      <canvas id="dtt-cv" style="width:100%;height:320px;background:rgba(255,255,255,.06);border-radius:12px;touch-action:none"></canvas>
      <div class="kstat"><span>${ar ? 'نقاط اللمس' : 'Active touches'}</span><b id="dtt-n">0</b></div>
      <div class="kstat"><span>${ar ? 'الحد الأقصى' : 'Max seen'}</span><b id="dtt-max">0</b></div>`;
    c.appendChild(ctl);
    const cv = ctl.querySelector('#dtt-cv');
    const ctx = cv.getContext('2d');
    const fit = () => { cv.width = cv.clientWidth * devicePixelRatio; cv.height = cv.clientHeight * devicePixelRatio; };
    fit();
    let max = 0;
    const touches = new Map();
    const colors = ['#4ade80', '#60a5fa', '#f472b6', '#facc15', '#fb923c', '#a78bfa', '#34d399', '#f87171', '#22d3ee', '#e879f9'];
    const draw = () => {
      ctx.clearRect(0, 0, cv.width, cv.height);
      let i = 0;
      for (const [id, p] of touches) {
        ctx.beginPath();
        ctx.arc(p[0] * devicePixelRatio, p[1] * devicePixelRatio, 28 * devicePixelRatio, 0, 7);
        ctx.fillStyle = colors[i++ % colors.length];
        ctx.fill();
      }
      ctl.querySelector('#dtt-n').textContent = touches.size;
      max = Math.max(max, touches.size);
      ctl.querySelector('#dtt-max').textContent = max;
    };
    const upd = e => {
      e.preventDefault();
      const r = cv.getBoundingClientRect();
      touches.clear();
      for (const t of e.touches) touches.set(t.identifier, [t.clientX - r.left, t.clientY - r.top]);
      draw();
    };
    cv.addEventListener('touchstart', upd);
    cv.addEventListener('touchmove', upd);
    cv.addEventListener('touchend', upd);
    cv.addEventListener('touchcancel', upd);
    /* دعم الفأرة للاختبار */
    let mdown = false;
    cv.addEventListener('pointerdown', e => { mdown = true; touches.set('m', [e.offsetX, e.offsetY]); draw(); });
    cv.addEventListener('pointermove', e => { if (mdown) { touches.set('m', [e.offsetX, e.offsetY]); draw(); } });
    cv.addEventListener('pointerup', () => { mdown = false; touches.delete('m'); draw(); });
  }
});
