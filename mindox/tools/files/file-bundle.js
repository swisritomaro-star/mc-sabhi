/* MINDOX - دمج ملفات في حزمة ZIP مع سجل محتويات */
ToolRegistry.register('file-bundle', {
  render(c) {
    const ar = I18n.lang === 'ar';
    let files = [];
    c.innerHTML = `
      ${Kit.btn('bd-pick', '📂 ' + I18n.t('choose_files'))}
      <div id="bd-list"></div>
      ${Kit.txt('bd-name', ar ? 'اسم الحزمة' : 'Bundle name', 'mindox-bundle')}
      ${Kit.btn('bd-go', '📦 ' + (ar ? 'إنشاء الحزمة' : 'Create bundle'))}`;
    document.getElementById('bd-pick').onclick = async () => {
      files = files.concat(await Kit.openFiles('*/*', true));
      document.getElementById('bd-list').innerHTML = files.map(f =>
        `<div class="kstat"><span>${Kit.esc(f.name)}</span><b>${Kit.fmtBytes(f.size)}</b></div>`).join('');
    };
    document.getElementById('bd-go').onclick = async () => {
      if (!files.length) return App.toast(ar ? 'اختر ملفات أولاً' : 'Pick files first');
      const zip = new JSZip();
      const manifest = { app: 'MINDOX', created: new Date().toISOString(), count: files.length, files: files.map(f => ({ name: f.name, size: f.size, type: f.type })) };
      zip.file('manifest.json', JSON.stringify(manifest, null, 2));
      for (const f of files) zip.file('files/' + f.name, f);
      const blob = await zip.generateAsync({ type: 'blob', compression: 'DEFLATE' });
      Kit.download(blob, (Kit.val('bd-name').trim() || 'mindox-bundle') + '.zip');
      App.toast(`✓ ${files.length} + manifest · ${Kit.fmtBytes(blob.size)}`);
    };
  }
});
