/* MINDOX - مولد ألوان: تدرجات وألوان متناسقة مع النسخ */
ToolRegistry.register('dev-color-gen', {
  render(c) {
    const ar = I18n.lang === 'ar';
    const ctl = document.createElement('div');
    ctl.className = 'tool-body';
    ctl.innerHTML = `
      ${Kit.field(ar ? 'اللون الأساسي' : 'Base color', '<input type="color" id="dcg-c" value="#38bdf8" style="width:100%;height:48px;border:none;background:none;cursor:pointer">')}
      <div id="dcg-res"></div>`;
    c.appendChild(ctl);
    const hex2hsl = h => {
      const n = parseInt(h.slice(1), 16);
      const r = (n >> 16) / 255, g = ((n >> 8) & 255) / 255, b = (n & 255) / 255;
      const mx = Math.max(r, g, b), mn = Math.min(r, g, b);
      let hh = 0, s = 0; const l = (mx + mn) / 2;
      if (mx !== mn) {
        const d = mx - mn;
        s = l > 0.5 ? d / (2 - mx - mn) : d / (mx + mn);
        if (mx === r) hh = ((g - b) / d + (g < b ? 6 : 0)) / 6;
        else if (mx === g) hh = ((b - r) / d + 2) / 6;
        else hh = ((r - g) / d + 4) / 6;
      }
      return [Math.round(hh * 360), Math.round(s * 100), Math.round(l * 100)];
    };
    const swatch = (h, label) =>
      `<div data-color="${h}" style="flex:1;min-width:60px;cursor:pointer;text-align:center">
        <div style="height:44px;background:${h};border-radius:8px"></div>
        <div dir="ltr" style="font-size:.75em;margin-top:4px">${h}</div>
        <div style="font-size:.7em;opacity:.6">${label || ''}</div></div>`;
    const run = () => {
      const base = Kit.val('dcg-c');
      const [h, s, l] = hex2hsl(base);
      const n = parseInt(base.slice(1), 16);
      const rgb = `${n >> 16}, ${(n >> 8) & 255}, ${n & 255}`;
      const shades = [90, 75, 60, 45, 30, 15].map(ll => swatch(hsl2hex(h, s, ll), 'L' + ll));
      const harmony = [[0, ar ? 'أساسي' : 'base'], [180, ar ? 'تكميلي' : 'comp.'], [30, 'analog.'], [-30, 'analog.']].map(([dh, lab]) => swatch(hsl2hex((h + dh + 360) % 360, s, l), lab));
      ctl.querySelector('#dcg-res').innerHTML = `<div class="kout glass">
        <div class="kstat"><span>HEX</span><b dir="ltr">${base}</b></div>
        <div class="kstat"><span>RGB</span><b dir="ltr">rgb(${rgb})</b></div>
        <div class="kstat"><span>HSL</span><b dir="ltr">hsl(${h}, ${s}%, ${l}%)</b></div>
        <div class="klabel">${ar ? 'تدرجات الإضاءة' : 'Lightness shades'}</div>
        <div style="display:flex;gap:6px;flex-wrap:wrap">${shades.join('')}</div>
        <div class="klabel">${ar ? 'ألوان متناسقة' : 'Harmony'}</div>
        <div style="display:flex;gap:6px;flex-wrap:wrap">${harmony.join('')}</div>
        <div class="klabel" id="dcg-note">${ar ? 'اضغط أي لون لنسخه' : 'Tap any color to copy'}</div></div>`;
      ctl.querySelectorAll('[data-color]').forEach(el => el.onclick = () => Kit.copyText(el.dataset.color, el));
    };
    function hsl2hex(h, s, l) {
      s /= 100; l /= 100;
      const k = n => (n + h / 30) % 12;
      const a = s * Math.min(l, 1 - l);
      const f = n => l - a * Math.max(-1, Math.min(k(n) - 3, Math.min(9 - k(n), 1)));
      return '#' + [f(0), f(8), f(4)].map(v => Math.round(v * 255).toString(16).padStart(2, '0')).join('');
    }
    ctl.querySelector('#dcg-c').addEventListener('input', run);
    run();
  }
});
