/* MINDOX - آلة حاسبة علمية (محلل تعبيرات آمن، بدون eval)
   شاشة عرض منفصلة للنتيجة، صف الدوال فوق الأرقام، ألوان مميزة للعمليات */
ToolRegistry.register('calc-scientific', {
  render(c) {
    const ar = I18n.lang === 'ar';
    c.innerHTML = `
      <div class="calc-display glass">
        <input type="text" id="sc-expr" dir="ltr" placeholder="2 + 3 × (4 − 1)" autocomplete="off">
        <div class="calc-result" id="sc-res" dir="ltr">0</div>
      </div>
      <div class="calc-funcs" id="sc-fns"></div>
      <div class="calc-pad" id="sc-pad"></div>`;
    const inp = document.getElementById('sc-expr');
    const res = document.getElementById('sc-res');
    /* الدوال فوق الأرقام */
    const fns = ['sin', 'cos', 'tan', 'ln', 'log', '√', 'π', 'e', '^', '%', '(', ')'];
    const fpad = document.getElementById('sc-fns');
    fns.forEach(k => {
      const b = document.createElement('button');
      b.className = 'calc-key fn';
      b.textContent = k;
      b.onclick = () => { press(k); };
      fpad.appendChild(b);
    });
    /* الأرقام والعمليات */
    const keys = [
      ['7', 'd'], ['8', 'd'], ['9', 'd'], ['⌫', 'x'], ['C', 'x'],
      ['4', 'd'], ['5', 'd'], ['6', 'd'], ['×', 'o'], ['÷', 'o'],
      ['1', 'd'], ['2', 'd'], ['3', 'd'], ['+', 'o'], ['−', 'o'],
      ['0', 'd'], ['.', 'd'], ['00', 'd'], ['=', 'eq']
    ];
    const pad = document.getElementById('sc-pad');
    keys.forEach(([k, cls]) => {
      const b = document.createElement('button');
      b.className = 'calc-key ' + cls;
      b.textContent = k;
      b.onclick = () => press(k);
      pad.appendChild(b);
    });
    function press(k) {
      Kit.buzz(6);
      if (k === 'C') { inp.value = ''; res.textContent = '0'; res.className = 'calc-result'; return; }
      if (k === '⌫') { inp.value = inp.value.slice(0, -1); return; }
      if (k === '=') { calcExpr(); return; }
      inp.value += { '×': '*', '÷': '/', '−': '-', '√': 'sqrt(', 'π': 'pi', '%': '/100' }[k]
        || k + (['sin', 'cos', 'tan', 'ln', 'log'].includes(k) ? '(' : '');
      inp.scrollLeft = inp.scrollWidth;
    }
    function tokenize(s) {
      const t = []; let i = 0;
      while (i < s.length) {
        const ch = s[i];
        if (/\s/.test(ch)) { i++; continue; }
        if (/[0-9.]/.test(ch)) { let n = ''; while (i < s.length && /[0-9.]/.test(s[i])) n += s[i++]; t.push({ t: 'n', v: parseFloat(n) }); continue; }
        const m = s.slice(i).match(/^(sqrt|sin|cos|tan|ln|log|pi|e\b)/);
        if (m) { t.push({ t: 'f', v: m[1] }); i += m[1].length; continue; }
        if ('+-*/^()'.includes(ch)) { t.push({ t: ch }); i++; continue; }
        throw new Error('؟');
      }
      return t;
    }
    function parse(tokens) {
      let pos = 0;
      const peek = () => tokens[pos];
      const eat = () => tokens[pos++];
      function expr() {
        let v = term();
        while (peek() && (peek().t === '+' || peek().t === '-')) { const o = eat().t; const r = term(); v = o === '+' ? v + r : v - r; }
        return v;
      }
      function term() {
        let v = pow();
        while (peek() && (peek().t === '*' || peek().t === '/')) { const o = eat().t; const r = pow(); v = o === '*' ? v * r : v / r; }
        return v;
      }
      function pow() {
        let v = unary();
        if (peek() && peek().t === '^') { eat(); v = Math.pow(v, pow()); }
        return v;
      }
      function unary() {
        if (peek() && peek().t === '-') { eat(); return -unary(); }
        return atom();
      }
      function atom() {
        const tk = eat();
        if (!tk) throw new Error('؟');
        if (tk.t === 'n') return tk.v;
        if (tk.t === 'f') {
          if (tk.v === 'pi') return Math.PI;
          if (tk.v === 'e') return Math.E;
          const x = atom();
          const fns = { sqrt: Math.sqrt, sin: x => Math.sin(x * Math.PI / 180), cos: x => Math.cos(x * Math.PI / 180), tan: x => Math.tan(x * Math.PI / 180), ln: Math.log, log: Math.log10 };
          return fns[tk.v](x);
        }
        if (tk.t === '(') { const v = expr(); if (!peek() || eat().t !== ')') throw new Error(')'); return v; }
        throw new Error('؟');
      }
      const v = expr();
      if (pos < tokens.length) throw new Error('؟');
      return v;
    }
    function calcExpr() {
      try {
        const r = parse(tokenize(inp.value.replace(/[×]/g, '*').replace(/[÷]/g, '/').replace(/[−–]/g, '-').replace(/[٠-٩]/g, d => '٠١٢٣٤٥٦٧٨٩'.indexOf(d))));
        if (!isFinite(r) || isNaN(r)) throw new Error('∞');
        res.textContent = '= ' + (+r.toPrecision(12));
        res.className = 'calc-result ok';
        Kit.buzz(15);
      } catch (e) {
        res.textContent = ar ? 'تعبير غير صالح' : 'Invalid expression';
        res.className = 'calc-result bad';
      }
    }
    inp.addEventListener('keydown', e => { if (e.key === 'Enter') calcExpr(); });
  }
});
