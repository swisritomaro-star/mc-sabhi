/* MINDOX - حساب أحجام الملفات */
ToolRegistry.register('file-sizes', {
  render(c) {
    const ar = I18n.lang === 'ar';
    c.innerHTML = `${Kit.btn('sz-pick', '📂 ' + I18n.t('choose_files'))}<div id="sz-res"></div>`;
    document.getElementById('sz-pick').onclick = async () => {
      const files = await Kit.openFiles('*/*', true);
      if (!files.length) return;
      const total = files.reduce((s, f) => s + f.size, 0);
      document.getElementById('sz-res').innerHTML = `<div class="kout glass">
        <table class="ktable">${files.map(f => `<tr><td>${Kit.esc(f.name)}</td><td style="text-align:end"><b>${Kit.fmtBytes(f.size)}</b></td></tr>`).join('')}
        <tr><td><b>${ar ? 'المجموع' : 'Total'} (${files.length})</b></td><td style="text-align:end"><b style="color:var(--accent2)">${Kit.fmtBytes(total)}</b></td></tr></table>
      </div>`;
    };
  }
});
