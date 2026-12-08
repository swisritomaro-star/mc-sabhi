/* MINDOX - إدارة النماذج المحلية: عرض، تنزيل بموافقة، حذف، مساحة التخزين */
ToolRegistry.register('ai-model-manager', {
  render(c) {
    const ar = I18n.lang === 'ar';
    const ctl = document.createElement('div');
    ctl.className = 'tool-body';
    c.appendChild(ctl);

    const render = async () => {
      let usage = '';
      try {
        const est = await navigator.storage.estimate();
        if (est && est.usage != null) usage = Kit.fmtBytes(est.usage) + (est.quota ? ' / ' + Kit.fmtBytes(est.quota) : '');
      } catch (e) {}
      ctl.innerHTML = `
        <div class="klabel">${ar ? 'النماذج تُنزَّل مرة واحدة بموافقتك، ثم تعمل دون اتصال. الأحجام تقريبية (~).' : 'Models download once with your consent, then work offline. Sizes are approximate (~).'}</div>
        ${AiKit.MODELS.map(m => `
          <div class="kout glass" data-mid="${m.id}">
            <div class="kstat"><span>${AiKit.modelName(m)}</span><b>~${m.mb} MB</b></div>
            <div class="kstat"><span>${ar ? 'الحالة' : 'Status'}</span><b class="mstat">${AiKit.isDownloaded(m.id) ? (ar ? '✅ منزَّل' : '✅ Downloaded') : (ar ? 'غير منزَّل' : 'Not downloaded')}</b></div>
            <div class="kprog" hidden><i style="width:0%"></i></div>
            <div class="krow">
              <button class="btn mdl" ${AiKit.isDownloaded(m.id) ? 'hidden' : ''}>⬇ ${ar ? 'تنزيل' : 'Download'}</button>
              <button class="btn ghost mdel" ${AiKit.isDownloaded(m.id) ? '' : 'hidden'}>🗑 ${ar ? 'حذف' : 'Delete'}</button>
            </div>
          </div>`).join('')}
        <div class="kout glass" style="margin-top:10px">
          <div class="kstat"><span>${ar ? 'مساحة التخزين المستخدمة (المتصفح)' : 'Storage used (browser)'}</span><b id="amm-usage">${usage || '—'}</b></div>
        </div>`;
      ctl.querySelectorAll('[data-mid]').forEach(card => {
        const id = card.dataset.mid;
        const m = AiKit.MODELS.find(x => x.id === id);
        const prog = card.querySelector('.kprog');
        const bar = prog.querySelector('i');
        card.querySelector('.mdl').onclick = async () => {
          prog.hidden = false;
          bar.style.width = '0%';
          try {
            await AiKit.downloadModel(id, p => { bar.style.width = p + '%'; });
            if (ctl.isConnected) render();
          } catch (e) {
            if (ctl.isConnected) { prog.hidden = true; App.toast('⚠️ ' + e.message); }
          }
        };
        card.querySelector('.mdel').onclick = async () => {
          await AiKit.removeModel(id);
          if (ctl.isConnected) render();
        };
      });
    };
    render();
  }
});
