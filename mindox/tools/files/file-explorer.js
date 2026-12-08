/* MINDOX - مستكشف الملفات المحلي (مخزن التطبيق) */
ToolRegistry.register('file-explorer', {
  async render(c) {
    const ar = I18n.lang === 'ar';
    c.innerHTML = `
      <div class="krow">${Kit.btn('fx-add', '📥 ' + (ar ? 'إضافة ملفات' : 'Import files'))}</div>
      <div id="fx-list"></div>`;
    document.getElementById('fx-add').onclick = async () => {
      const files = await Kit.openFiles('*/*', true);
      for (const f of files) await FileKit.put(f.name, f);
      if (files.length) App.toast('✓ ' + files.length);
      renderList();
    };
    async function renderList() {
      const list = await FileKit.list();
      const box = document.getElementById('fx-list');
      if (!list.length) {
        box.innerHTML = `<div class="empty glass">${ar ? 'لا ملفات بعد — أضف ملفات لتخزينها داخل التطبيق' : 'No files yet'}</div>`;
        return;
      }
      box.innerHTML = list.map(f => `
        <div class="tool glass" style="cursor:default">
          <div class="ticon" style="--hue:40">📄</div>
          <div class="tbody">
            <div class="tname">${Kit.esc(f.name)}</div>
            <div class="tmeta">${Kit.fmtBytes(f.size)} · ${new Date(f.at).toLocaleDateString()}</div>
          </div>
          <button class="fav" data-dl="${f.id}" title="${I18n.t('download')}">⬇</button>
          <button class="fav" data-del="${f.id}" title="🗑">✕</button>
        </div>`).join('');
      box.querySelectorAll('[data-dl]').forEach(b => b.onclick = async () => {
        const r = await FileKit.get(+b.dataset.dl);
        if (r) Kit.download(r.blob, r.name);
      });
      box.querySelectorAll('[data-del]').forEach(b => b.onclick = async () => {
        await FileKit.del(+b.dataset.del);
        renderList();
      });
    }
    renderList();
  }
});
