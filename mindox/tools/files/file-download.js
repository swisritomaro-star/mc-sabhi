/* MINDOX - تصدير ملفات التطبيق المخزنة إلى الجهاز */
ToolRegistry.register('file-download', {
  render(c) {
    const ar = I18n.lang === 'ar';
    c.innerHTML = `<div id="dl-list"></div>
      <div class="krow">${Kit.btn('dl-all', '⬇ ' + (ar ? 'تنزيل الكل كZIP' : 'Download all as ZIP'))}</div>`;
    let list = [];
    async function renderList() {
      list = await FileKit.list();
      const box = document.getElementById('dl-list');
      if (!list.length) {
        box.innerHTML = `<div class="empty glass">${ar ? 'لا ملفات مخزنة — أضفها من «مستكشف الملفات»' : 'No stored files — add them in the file explorer'}</div>`;
        return;
      }
      box.innerHTML = list.map(f => `
        <div class="tool glass" style="cursor:default">
          <div class="tbody"><div class="tname">${Kit.esc(f.name)}</div><div class="tmeta">${Kit.fmtBytes(f.size)}</div></div>
          <button class="fav" data-i="${f.id}" title="${I18n.t('download')}">⬇</button>
        </div>`).join('');
      box.querySelectorAll('[data-i]').forEach(b => b.onclick = async () => {
        const r = await FileKit.get(+b.dataset.i);
        if (r) Kit.download(r.blob, r.name);
      });
    }
    document.getElementById('dl-all').onclick = async () => {
      if (!list.length) return App.toast(ar ? 'لا ملفات' : 'No files');
      const zip = new JSZip();
      for (const f of list) { const r = await FileKit.get(f.id); if (r) zip.file(r.name, r.blob); }
      const blob = await zip.generateAsync({ type: 'blob' });
      Kit.download(blob, 'mindox-export.zip');
      App.toast('✓');
    };
    renderList();
  }
});
