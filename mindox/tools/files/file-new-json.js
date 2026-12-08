/* MINDOX - إنشاء ملف JSON */
ToolRegistry.register('file-new-json', {
  render(c) {
    const ar = I18n.lang === 'ar';
    const PH = '{\n  \n}';
    c.innerHTML = `
      ${Kit.txt('nf-name', ar ? 'اسم الملف' : 'File name', 'mindox-new')
      }
      ${Kit.area('nf-t', ar ? 'المحتوى' : 'Content', 12, PH)}
      <div id="nf-msg"></div>
      <div class="krow">
        ${Kit.btn('nf-dl', '⬇ ' + I18n.t('download'))}
        ${Kit.btn('nf-save', '📥 ' + (ar ? 'حفظ في التطبيق' : 'Keep in app'), 'ghost')}
      </div>`;
    const make = () => new Blob([Kit.val('nf-t')], { type: 'application/json;charset=utf-8' });
    const name = () => (Kit.val('nf-name').trim() || 'mindox-new') + '.json';
    document.getElementById('nf-dl').onclick = () => {
      try { JSON.parse(Kit.val('nf-t') || '{}'); } catch (e) { document.getElementById('nf-msg').innerHTML = '<div class="kerr">JSON ✗ ' + Kit.esc(e.message) + '</div>'; return; }
      document.getElementById('nf-msg').innerHTML = '<div class="kbadge">JSON ✓</div>';
      Kit.download(make(), name());
    };
    document.getElementById('nf-save').onclick = async () => {
      try { JSON.parse(Kit.val('nf-t') || '{}'); } catch (e) { document.getElementById('nf-msg').innerHTML = '<div class="kerr">JSON ✗ ' + Kit.esc(e.message) + '</div>'; return; }
      document.getElementById('nf-msg').innerHTML = '<div class="kbadge">JSON ✓</div>';
      await FileKit.put(name(), make());
      App.toast('✓ 📥');
    };
  }
});
