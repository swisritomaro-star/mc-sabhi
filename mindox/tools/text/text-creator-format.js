/* MINDOX - تنسيق نصوص لصناع المحتوى */
ToolRegistry.register('text-creator-format', {
  render(c) {
    const ar = I18n.lang === 'ar';
    c.innerHTML = `
      ${Kit.area('cf-t', ar ? 'النص أو الكلمات المفتاحية' : 'Text or keywords', 6)}
      <div class="krow">
        ${Kit.btn('cf-1', ar ? 'هاشتاغات' : 'Hashtags')}
        ${Kit.btn('cf-2', ar ? 'قائمة مرقمة' : 'Numbered list')}
        ${Kit.btn('cf-3', ar ? 'قائمة نقطية ✦' : 'Bullet list')}
        ${Kit.btn('cf-4', ar ? 'جملة لكل سطر' : 'One sentence per line')}
      </div>
      ${Kit.out('cf-out')}`;
    const show = t => {
      Kit.showOut('cf-out', `<div dir="auto" style="white-space:pre-wrap">${Kit.esc(t)}</div>
        <div class="krow" style="margin-top:8px">${Kit.btn('cf-cp', I18n.t('copied') + ' ⧉', 'ghost')}</div>`);
      document.getElementById('cf-cp').onclick = () => Kit.copyText(t);
    };
    const v = () => Kit.val('cf-t');
    document.getElementById('cf-1').onclick = () => {
      const words = v().split(/[\s،,]+/).map(w => w.replace(/[^\p{L}\p{N}_]/gu, '')).filter(w => w.length > 2);
      show([...new Set(words)].map(w => '#' + w.replace(/\s/g, '_')).join(' '));
    };
    document.getElementById('cf-2').onclick = () => show(v().split('\n').filter(s => s.trim()).map((s, i) => `${i + 1}. ${s.trim()}`).join('\n'));
    document.getElementById('cf-3').onclick = () => show(v().split('\n').filter(s => s.trim()).map(s => `✦ ${s.trim()}`).join('\n'));
    document.getElementById('cf-4').onclick = () => show(v().replace(/([.!?؟])\s+/g, '$1\n'));
  }
});
