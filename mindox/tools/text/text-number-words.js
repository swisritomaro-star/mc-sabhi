/* MINDOX - تحويل الأرقام إلى كلمات (عربي/فرنسي/إنجليزي) */
ToolRegistry.register('text-number-words', {
  render(c) {
    const AR1 = ['', 'واحد', 'اثنان', 'ثلاثة', 'أربعة', 'خمسة', 'ستة', 'سبعة', 'ثمانية', 'تسعة', 'عشرة', 'أحد عشر', 'اثنا عشر', 'ثلاثة عشر', 'أربعة عشر', 'خمسة عشر', 'ستة عشر', 'سبعة عشر', 'ثمانية عشر', 'تسعة عشر'];
    const AR10 = ['', 'عشرة', 'عشرون', 'ثلاثون', 'أربعون', 'خمسون', 'ستون', 'سبعون', 'ثمانون', 'تسعون'];
    const AR100 = ['', 'مائة', 'مائتان', 'ثلاثمائة', 'أربعمائة', 'خمسمائة', 'ستمائة', 'سبعمائة', 'ثمانمائة', 'تسعمائة'];
    const EN1 = ['', 'one', 'two', 'three', 'four', 'five', 'six', 'seven', 'eight', 'nine', 'ten', 'eleven', 'twelve', 'thirteen', 'fourteen', 'fifteen', 'sixteen', 'seventeen', 'eighteen', 'nineteen'];
    const EN10 = ['', 'ten', 'twenty', 'thirty', 'forty', 'fifty', 'sixty', 'seventy', 'eighty', 'ninety'];
    const FR1 = ['', 'un', 'deux', 'trois', 'quatre', 'cinq', 'six', 'sept', 'huit', 'neuf', 'dix', 'onze', 'douze', 'treize', 'quatorze', 'quinze', 'seize', 'dix-sept', 'dix-huit', 'dix-neuf'];
    const FR10 = ['', 'dix', 'vingt', 'trente', 'quarante', 'cinquante', 'soixante', 'soixante', 'quatre-vingt', 'quatre-vingt'];
    function ar999(n) {
      const p = [];
      const h = Math.floor(n / 100), r = n % 100;
      if (h) p.push(AR100[h]);
      if (r) {
        if (r < 20) p.push(AR1[r]);
        else { const u = r % 10, t = Math.floor(r / 10); p.push(u ? AR1[u] + ' و' + AR10[t] : AR10[t]); }
      }
      return p.join(' ');
    }
    function arNum(n) {
      if (n === 0) return 'صفر';
      const scales = [[1e9, 'مليار', 'ملياران', 'مليارات'], [1e6, 'مليون', 'مليونان', 'ملايين'], [1e3, 'ألف', 'ألفان', 'آلاف']];
      const p = [];
      for (const [v, s1, s2, sp] of scales) {
        const q = Math.floor(n / v);
        if (q) {
          if (q === 1) p.push(s1); else if (q === 2) p.push(s2);
          else if (q <= 10) p.push(ar999(q) + ' ' + sp);
          else p.push(ar999(q) + ' ' + s1);
          n %= v;
        }
      }
      if (n) p.push(ar999(n));
      return p.join(' و');
    }
    function en999(n) {
      const p = [];
      const h = Math.floor(n / 100), r = n % 100;
      if (h) p.push(EN1[h] + ' hundred');
      if (r) { if (r < 20) p.push(EN1[r]); else { const u = r % 10; p.push(EN10[Math.floor(r / 10)] + (u ? '-' + EN1[u] : '')); } }
      return p.join(' ');
    }
    function enNum(n) {
      if (n === 0) return 'zero';
      const p = [];
      for (const [v, s] of [[1e9, 'billion'], [1e6, 'million'], [1e3, 'thousand']]) {
        const q = Math.floor(n / v);
        if (q) { p.push(en999(q) + ' ' + s); n %= v; }
      }
      if (n) p.push(en999(n));
      return p.join(' ');
    }
    function fr999(n) {
      const p = [];
      const h = Math.floor(n / 100), r = n % 100;
      if (h) p.push(h === 1 ? 'cent' : FR1[h] + ' cent' + (r === 0 && h > 1 ? 's' : ''));
      if (r) {
        if (r < 20) p.push(FR1[r]);
        else if (r < 70) { const u = r % 10, t = Math.floor(r / 10); p.push(FR10[t] + (u === 1 && t !== 8 ? ' et un' : u ? '-' + FR1[u] : t === 8 ? 's' : '')); }
        else if (r < 80) p.push('soixante-' + (r === 71 ? 'et onze' : FR1[r - 60]));
        else { const u = r - 80; p.push('quatre-vingt' + (u === 0 ? 's' : '-' + FR1[u])); }
      }
      return p.join(' ');
    }
    function frNum(n) {
      if (n === 0) return 'zéro';
      const p = [];
      for (const [v, s] of [[1e9, 'milliard'], [1e6, 'million'], [1e3, 'mille']]) {
        const q = Math.floor(n / v);
        if (q) { p.push((q === 1 && v === 1e3 ? '' : fr999(q) + ' ') + s + (q > 1 && v !== 1e3 ? 's' : '')); n %= v; }
      }
      if (n) p.push(fr999(n));
      return p.join(' ').trim();
    }
    c.innerHTML = `${Kit.num('nw-n', I18n.lang === 'ar' ? 'الرقم' : 'Number', '2026', 'min="0" max="999999999999"')}${Kit.out('nw-out')}`;
    const calc = () => {
      const n = Math.floor(Kit.numVal('nw-n'));
      if (n === null || isNaN(n) || n < 0 || n > 999999999999) return Kit.err('nw-out', '0 … 999,999,999,999');
      Kit.showOut('nw-out', ['ar', 'fr', 'en'].map(l => {
        const t = l === 'ar' ? arNum(n) : l === 'fr' ? frNum(n) : enNum(n);
        return `<div class="kstat"><span>${{ ar: 'العربية', fr: 'Français', en: 'English' }[l]}</span></div><div dir="${l === 'ar' ? 'rtl' : 'ltr'}" style="padding:2px 2px 10px;font-weight:700">${Kit.esc(t)}</div>`;
      }).join('') + `<div class="krow">${Kit.btn('nw-cp', I18n.t('copied') + ' ⧉', 'ghost')}</div>`);
      document.getElementById('nw-cp').onclick = () => Kit.copyText([arNum(n), frNum(n), enNum(n)].join('\n'));
    };
    document.getElementById('nw-n').addEventListener('input', calc);
    calc();
  }
});
