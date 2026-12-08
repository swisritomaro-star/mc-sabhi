/* MINDOX - أدوات رياضية: أولي، ق.م.أ/م.م.أ، عاملي، تحويل أسس */
ToolRegistry.register('edu-math-tools', {
  render(c) {
    const ar = I18n.lang === 'ar';
    const ctl = document.createElement('div');
    ctl.className = 'tool-body';
    ctl.innerHTML = `
      ${Kit.num('emt-n', ar ? 'عدد صحيح' : 'Integer', '60', 'step="1"')}
      ${Kit.num('emt-m', ar ? 'عدد ثانٍ (للق.م.أ/م.م.أ)' : 'Second int (GCD/LCM)', '48', 'step="1"')}
      ${Kit.btn('emt-go', I18n.t('run'))}
      <div id="emt-res"></div>`;
    c.appendChild(ctl);
    const gcd = (a, b) => b === 0 ? a : gcd(b, a % b);
    ctl.querySelector('#emt-go').onclick = () => {
      const n = Math.abs(Math.trunc(Kit.numVal('emt-n') || 0));
      const m = Math.abs(Math.trunc(Kit.numVal('emt-m') || 0));
      if (!n) return Kit.err('emt-res', ar ? 'أدخل عدداً' : 'Enter a number');
      let prime = n > 1;
      for (let i = 2; i * i <= n; i++) if (n % i === 0) { prime = false; break; }
      const facts = [];
      let x = n;
      for (let i = 2; i * i <= x; i++) while (x % i === 0) { facts.push(i); x /= i; }
      if (x > 1) facts.push(x);
      let fact = 1;
      if (n <= 170) for (let i = 2; i <= n; i++) fact *= i;
      const g = m ? gcd(n, m) : null;
      Kit.showOut('emt-res', `<div class="kout glass">
        <div class="kstat"><span>${ar ? 'أولي؟' : 'Prime?'}</span><b>${prime ? '✓' : '✗'}</b></div>
        <div class="kstat"><span>${ar ? 'التحليل' : 'Factors'}</span><b dir="ltr">${n > 1 ? facts.join(' × ') : '—'}</b></div>
        <div class="kstat"><span>n!</span><b dir="ltr">${n <= 170 ? parseFloat(fact.toPrecision(8)) : (ar ? 'كبير جداً' : 'too big')}</b></div>
        <div class="kstat"><span>√n</span><b dir="ltr">${parseFloat(Math.sqrt(n).toPrecision(8))}</b></div>
        <div class="kstat"><span>n²</span><b dir="ltr">${n * n}</b></div>
        ${m ? `<div class="kstat"><span>GCD(${n},${m})</span><b dir="ltr">${g}</b></div>
        <div class="kstat"><span>LCM(${n},${m})</span><b dir="ltr">${n * m / g}</b></div>` : ''}
        <div class="kstat"><span>bin / hex</span><b dir="ltr">${n.toString(2)} · 0x${n.toString(16).toUpperCase()}</b></div></div>`);
    };
  }
});
