/* MINDOX - تحويل حالة الأحرف */
ToolRegistry.register('text-case', {
  render(c) {
    const ar = I18n.lang === 'ar';
    c.innerHTML = `
      ${Kit.area('cs-t', ar ? 'النص (للنصوص اللاتينية)' : 'Text', 6)}
      <div class="krow" id="cs-btns"></div>
      ${Kit.out('cs-out')}`;
    const modes = [
      ['UPPER', t => t.toUpperCase()], ['lower', t => t.toLowerCase()],
      ['Title Case', t => t.replace(/\b\p{L}/gu, m => m.toUpperCase())],
      ['Sentence case', t => t.toLowerCase().replace(/(^\s*\p{L}|[.!?؟]\s+\p{L})/gu, m => m.toUpperCase())],
      ['camelCase', t => t.toLowerCase().replace(/[\s_-]+(\p{L})/gu, m => m.toUpperCase()).replace(/[\s_-]+/g, '')],
      ['snake_case', t => t.trim().toLowerCase().replace(/[\s-]+/g, '_')],
      ['kebab-case', t => t.trim().toLowerCase().replace(/[\s_]+/g, '-')],
      ['aLtErNaTe', t => [...t].map((ch, i) => i % 2 ? ch.toUpperCase() : ch.toLowerCase()).join('')]
    ];
    const show = t => {
      Kit.showOut('cs-out', `<div dir="auto" style="white-space:pre-wrap">${Kit.esc(t)}</div>
        <div class="krow" style="margin-top:8px">${Kit.btn('cs-cp', I18n.t('copied') + ' ⧉', 'ghost')}</div>`);
      document.getElementById('cs-cp').onclick = () => Kit.copyText(t);
    };
    const box = document.getElementById('cs-btns');
    modes.forEach(([label, fn]) => {
      const b = document.createElement('button');
      b.className = 'btn ghost';
      b.textContent = label;
      b.dir = 'ltr';
      b.onclick = () => show(fn(Kit.val('cs-t')));
      box.appendChild(b);
    });
  }
});
