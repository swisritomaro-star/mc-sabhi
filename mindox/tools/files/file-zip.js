/* MINDOX - ضغط ملفات إلى ZIP */
ToolRegistry.register('file-zip', {
  render(c) {
    const ar = I18n.lang === 'ar';
    let files = [];
    c.innerHTML = `
      ${Kit.btn('zp-pick', '📂 ' + I18n.t('choose_files'))}
      <div id="zp-list"></div>
      ${Kit.txt('zp-name', ar ? 'اسم الملف' : 'Archive name', 'mindox-files')}
      ${Kit.btn('zp-go', '🗜 ' + (ar ? 'ضغط وتنزيل' : 'Zip & download'))}`;
    document.getElementById('zp-pick').onclick = async () => {
      files = files.concat(await Kit.openFiles('*/*', true));
      document.getElementById('zp-list').innerHTML = files.map(f =>
        `<div class="kstat"><span>${Kit.esc(f.name)}</span><b>${Kit.fmtBytes(f.size)}</b></div>`).join('');
    };
    document.getElementById('zp-go').onclick = async () => {
      if (!files.length) return App.toast(ar ? 'اختر ملفات أولاً' : 'Pick files first');
      const zip = new JSZip();
      for (const f of files) zip.file(f.name, f);
      const blob = await zip.generateAsync({ type: 'blob', compression: 'DEFLATE' });
      Kit.download(blob, (Kit.val('zp-name').trim() || 'mindox-files') + '.zip');
      App.toast(`✓ ${Kit.fmtBytes(blob.size)}`);
    };
  }
});
