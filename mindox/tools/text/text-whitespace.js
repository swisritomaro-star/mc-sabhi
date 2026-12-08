/* MINDOX - إزالة المسافات الزائدة */
ToolRegistry.register('text-whitespace', {
  render(c) {
    const ar = I18n.lang === 'ar';
    c.innerHTML = `
      ${Kit.area('ws-t', ar ? 'النص' : 'Text', 7)}
      <div class="krow">
        ${Kit.btn('ws-1', ar ? 'مسافات مفردة' : 'Single spaces')}
        ${Kit.btn('ws-2', ar ? 'سطر واحد' : 'One line')}
        ${Kit.btn('ws-3', ar ? 'حذف كل الفراغات' : 'Remove all spaces')}
      </div>
      ${Kit.out('ws-out')}`;
    const show = t => {
      Kit.showOut('ws-out', `<div dir="auto" style="white-space:pre-wrap">${Kit.esc(t)}</div>
        <div class="kstat"><span>${ar ? 'الأحرف' : 'Chars'}</span><b>${t.length}</b></div>
        <div class="krow" style="margin-top:8px">${Kit.btn('ws-cp', I18n.t('copied') + ' ⧉', 'ghost')}</div>`);
      document.getElementById('ws-cp').onclick = () => Kit.copyText(t);
    };
    document.getElementById('ws-1').onclick = () => show(Kit.val('ws-t').replace(/[ \t]+/g, ' ').replace(/ ?\n ?/g, '\n').trim());
    document.getElementById('ws-2').onclick = () => show(Kit.val('ws-t').replace(/\s+/g, ' ').trim());
    document.getElementById('ws-3').onclick = () => show(Kit.val('ws-t').replace(/\s+/g, ''));
  }
});
