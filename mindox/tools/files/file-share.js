/* MINDOX - مشاركة ملف عبر تطبيقات الهاتف */
ToolRegistry.register('file-share', {
  render(c) {
    const ar = I18n.lang === 'ar';
    c.innerHTML = `${Kit.btn('sh-pick', '📂 ' + I18n.t('choose_files'))}<div id="sh-res"></div>
      <div class="knote">${ar ? 'يستخدم مشاركة الهاتف الأصلية (واتساب، تيليجرام…) على الأجهزة الداعمة' : 'Uses native phone share on supporting devices'}</div>`;
    document.getElementById('sh-pick').onclick = async () => {
      const files = await Kit.openFiles('*/*', true);
      if (!files.length) return;
      const res = document.getElementById('sh-res');
      if (navigator.canShare && navigator.canShare({ files })) {
        try { await navigator.share({ files }); return; }
        catch (e) { if (e.name === 'AbortError') return; }
      }
      res.innerHTML = `<div class="kout glass"><div class="kerr">${ar ? 'المشاركة الأصلية غير مدعومة هنا — نزّل الملف بدلاً منها' : 'Native share unsupported here — download instead'}</div>
        <div class="krow" style="margin-top:8px">${Kit.btn('sh-dl', '⬇ ' + I18n.t('download'), 'ghost')}</div></div>`;
      document.getElementById('sh-dl').onclick = () => files.forEach(f => Kit.download(f, f.name));
    };
  }
});
