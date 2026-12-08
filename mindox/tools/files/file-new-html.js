/* MINDOX - إنشاء ملف HTML */
ToolRegistry.register('file-new-html', {
  render(c) {
    const ar = I18n.lang === 'ar';
    const PH = '<!DOCTYPE html>\n<html>\n  <body>\n    \n  </body>\n</html>';
    c.innerHTML = `
      ${Kit.txt('nf-name', ar ? 'اسم الملف' : 'File name', 'mindox-new')
      }
      ${Kit.area('nf-t', ar ? 'المحتوى' : 'Content', 12, PH)}
      <div id="nf-msg"></div>
      <div class="krow">
        ${Kit.btn('nf-dl', '⬇ ' + I18n.t('download'))}
        ${Kit.btn('nf-save', '📥 ' + (ar ? 'حفظ في التطبيق' : 'Keep in app'), 'ghost')}
      </div>`;
    const make = () => new Blob([Kit.val('nf-t')], { type: 'text/html;charset=utf-8' });
    const name = () => (Kit.val('nf-name').trim() || 'mindox-new') + '.html';
    document.getElementById('nf-dl').onclick = () => {
      
      Kit.download(make(), name());
    };
    document.getElementById('nf-save').onclick = async () => {
      
      await FileKit.put(name(), make());
      App.toast('✓ 📥');
    };
  }
});
