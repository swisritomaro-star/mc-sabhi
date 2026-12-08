/* MINDOX - تدريب حساب: أسئلة عشوائية ونتيجة */
ToolRegistry.register('edu-arithmetic', {
  render(c) {
    const ar = I18n.lang === 'ar';
    const ctl = document.createElement('div');
    ctl.className = 'tool-body';
    ctl.innerHTML = `
      ${Kit.sel('ear-op', ar ? 'العملية' : 'Operation', [['+', '+'], ['-', '−'], ['*', '×'], ['/', '÷'], ['mix', ar ? 'مختلط' : 'Mixed']], 'mix')}
      ${Kit.sel('ear-d', ar ? 'الصعوبة' : 'Difficulty', [['10', ar ? 'سهل' : 'Easy'], ['100', ar ? 'متوسط' : 'Medium'], ['1000', ar ? 'صعب' : 'Hard']], '10')}
      ${Kit.btn('ear-start', '▶ ' + (ar ? 'ابدأ' : 'Start'))}
      <div id="ear-q"></div>
      <div class="kstat"><span>${ar ? 'النتيجة' : 'Score'}</span><b id="ear-score">0/0</b></div>
      <div id="ear-res"></div>`;
    c.appendChild(ctl);
    let good = 0, tot = 0, ans = 0;
    const rnd = n => Math.floor(Math.random() * n);
    const ask = () => {
      const max = +Kit.val('ear-d');
      let op = Kit.val('ear-op');
      if (op === 'mix') op = ['+', '-', '*', '/'][rnd(4)];
      let a = rnd(max) + 1, b = rnd(max) + 1;
      if (op === '-') { if (b > a) [a, b] = [b, a]; ans = a - b; }
      if (op === '+') ans = a + b;
      if (op === '*') { b = rnd(12) + 1; a = rnd(12) + 1; ans = a * b; }
      if (op === '/') { b = rnd(12) + 1; ans = a; a = ans * b; }
      const sym = { '+': '+', '-': '−', '*': '×', '/': '÷' }[op];
      ctl.querySelector('#ear-q').innerHTML = `
        <div style="font-size:2em;text-align:center;margin:12px" dir="ltr">${a} ${sym} ${b} = ?</div>
        <input class="input" id="ear-a" type="number" inputmode="numeric" dir="ltr" style="text-align:center">
        ${Kit.btn('ear-ok', '✓')}`;
      const inp = ctl.querySelector('#ear-a');
      inp.focus();
      const check = () => {
        const v = parseFloat(inp.value);
        if (isNaN(v)) return;
        tot++;
        if (v === ans) { good++; App.toast(ar ? 'صحيح ✓' : 'Correct ✓'); }
        else App.toast((ar ? 'خطأ: ' : 'Wrong: ') + ans);
        ctl.querySelector('#ear-score').textContent = `${good}/${tot}`;
        ask();
      };
      ctl.querySelector('#ear-ok').onclick = check;
      inp.onkeydown = e => { if (e.key === 'Enter') check(); };
    };
    ctl.querySelector('#ear-start').onclick = () => { good = tot = 0; ctl.querySelector('#ear-score').textContent = '0/0'; ask(); };
  }
});
