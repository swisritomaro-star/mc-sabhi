/* MINDOX - قياس قوة كلمة المرور (تقدير الإنتروبيا وزمن الكسر) */
ToolRegistry.register('sec-password-strength', {
  render(c) {
    const ar = I18n.lang === 'ar';
    const ctl = document.createElement('div');
    ctl.className = 'tool-body';
    ctl.innerHTML = `
      ${Kit.field(ar ? 'كلمة المرور' : 'Password', `<input class="input" id="sps-p" type="text" autocomplete="off" placeholder="${ar ? 'اكتب كلمة المرور' : 'Type a password'}">`)}
      <div id="sps-res"></div>`;
    c.appendChild(ctl);
    const inp = ctl.querySelector('#sps-p');
    inp.oninput = () => {
      const pw = inp.value;
      const res = ctl.querySelector('#sps-res');
      if (!pw) { res.innerHTML = ''; return; }
      let pool = 0;
      if (/[a-z]/.test(pw)) pool += 26;
      if (/[A-Z]/.test(pw)) pool += 26;
      if (/[0-9]/.test(pw)) pool += 10;
      if (/[^a-zA-Z0-9]/.test(pw)) pool += 33;
      const bits = pw.length * Math.log2(Math.max(1, pool));
      const guesses = Math.pow(2, bits);
      const secs = guesses / 2 / 1e10; /* 10 مليار محاولة/ثانية */
      const levels = ar
        ? ['ضعيفة جداً', 'ضعيفة', 'متوسطة', 'قوية', 'قوية جداً']
        : ['Very weak', 'Weak', 'Fair', 'Strong', 'Very strong'];
      const lvl = Math.min(4, Math.floor(bits / 20));
      const colors = ['#f87171', '#fb923c', '#facc15', '#4ade80', '#22c55e'];
      const fmt = s => {
        if (s < 1) return ar ? 'أقل من ثانية' : '< 1s';
        const units = [[60, ar ? 'ثانية' : 's'], [60, ar ? 'دقيقة' : 'min'], [24, ar ? 'ساعة' : 'h'], [365, ar ? 'يوم' : 'd'], [1e9, ar ? 'سنة' : 'yr']];
        let v = s, u = units[0][1], i = 0;
        while (i < units.length - 1 && v >= units[i][0]) { v /= units[i][0]; u = units[i + 1][1]; i++; }
        return (v >= 100 ? Math.round(v) : v.toFixed(1)) + ' ' + u;
      };
      res.innerHTML = `<div class="kout glass">
        <div class="kprog"><i style="width:${Math.min(100, bits)}%;background:${colors[lvl]}"></i></div>
        <div class="kstat"><span>${ar ? 'التقييم' : 'Rating'}</span><b style="color:${colors[lvl]}">${levels[lvl]}</b></div>
        <div class="kstat"><span>${ar ? 'الإنتروبيا' : 'Entropy'}</span><b>${bits.toFixed(0)} ${ar ? 'بت' : 'bits'}</b></div>
        <div class="kstat"><span>${ar ? 'زمن الكسر التقديري (10 مليار/ث)' : 'Est. crack time (10B/s)'}</span><b>${fmt(secs)}</b></div>
      </div>`;
    };
  }
});
