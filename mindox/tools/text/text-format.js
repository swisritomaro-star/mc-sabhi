/* MINDOX - تنسيق النصوص */
ToolRegistry.register('text-format', {
  render(c) {
    const ar = I18n.lang === 'ar';
    c.innerHTML = `
      ${Kit.area('fm-t', ar ? 'النص' : 'Text', 7)}
      <div class="krow">
        ${Kit.btn('fm-1', ar ? 'تنظيف الأسطر الفارغة' : 'Remove empty lines')}
        ${Kit.btn('fm-2', ar ? 'تنسيق علامات الترقيم' : 'Fix punctuation')}
        ${Kit.btn('fm-3', ar ? 'تنسيق الجمل (حرف كبير)' : 'Sentence case')}
      </div>
      ${Kit.out('fm-out')}`;
    const show = t => {
      Kit.showOut('fm-out', `<div dir="auto" style="white-space:pre-wrap">${Kit.esc(t)}</div>
        <div class="krow" style="margin-top:8px">${Kit.btn('fm-cp', I18n.t('copied') + ' ⧉', 'ghost')}</div>`);
      document.getElementById('fm-cp').onclick = () => Kit.copyText(t);
    };
    document.getElementById('fm-1').onclick = () => show(Kit.val('fm-t').split('\n').map(s => s.trim()).filter(Boolean).join('\n'));
    document.getElementById('fm-2').onclick = () => show(Kit.val('fm-t').replace(/\s+([,.!?؟،؛:])/g, '$1').replace(/([,.!?؟،؛:])(?=\S)/g, '$1 '));
    document.getElementById('fm-3').onclick = () => show(Kit.val('fm-t').toLowerCase().replace(/(^\s*[a-zàâéèêëîïôùûç]|[.!?؟]\s+[a-zàâéèêëîïôùûç])/g, m => m.toUpperCase()));
  }
});
