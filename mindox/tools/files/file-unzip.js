/* MINDOX - فك ضغط ZIP */
ToolRegistry.register('file-unzip', {
  render(c) {
    const ar = I18n.lang === 'ar';
    c.innerHTML = `${Kit.btn('uz-pick', '🗜 ' + (ar ? 'اختيار ملف ZIP' : 'Pick a ZIP file'))}<div id="uz-list"></div>`;
    document.getElementById('uz-pick').onclick = async () => {
      const f = await Kit.openFiles('.zip,application/zip');
      if (!f.length) return;
      let zip;
      try { zip = await JSZip.loadAsync(f[0]); }
      catch (e) { return App.toast(ar ? 'ملف ZIP غير صالح' : 'Invalid ZIP'); }
      const entries = Object.values(zip.files).filter(e => !e.dir);
      const box = document.getElementById('uz-list');
      box.innerHTML = `<div class="kstat"><span>${f[0].name}</span><b>${entries.length} ${ar ? 'ملف' : 'files'}</b></div>` + entries.map((e, i) => `
        <div class="tool glass" style="cursor:default">
          <div class="tbody"><div class="tname">${Kit.esc(e.name)}</div>
          <div class="tmeta">${Kit.fmtBytes(e._data ? e._data.uncompressedSize : 0)}</div></div>
          <button class="fav" data-i="${i}" title="${I18n.t('download')}">⬇</button>
          <button class="fav" data-s="${i}" title="${ar ? 'حفظ في التطبيق' : 'Keep in app'}">📥</button>
        </div>`).join('') + `<div class="krow">${Kit.btn('uz-all', '⬇ ' + (ar ? 'تنزيل الكل' : 'Download all'))}</div>`;
      const get = i => entries[i].async('blob');
      box.querySelectorAll('[data-i]').forEach(b => b.onclick = async () => {
        const e = entries[+b.dataset.i];
        Kit.download(await e.async('blob'), e.name.split('/').pop());
      });
      box.querySelectorAll('[data-s]').forEach(b => b.onclick = async () => {
        const e = entries[+b.dataset.s];
        await FileKit.put(e.name.split('/').pop(), await e.async('blob'));
        App.toast('✓ 📥');
      });
      document.getElementById('uz-all').onclick = async () => {
        for (const e of entries) Kit.download(await e.async('blob'), e.name.split('/').pop());
      };
    };
  }
});
