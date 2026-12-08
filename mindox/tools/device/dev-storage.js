/* MINDOX - فحص التخزين المحلي */
ToolRegistry.register('dev-storage', {
  render(c) {
    const ar = I18n.lang === 'ar';
    const ctl = document.createElement('div');
    ctl.className = 'tool-body';
    ctl.innerHTML = `${Kit.btn('dst-go', I18n.t('run'))}<div id="dst-res"></div>`;
    c.appendChild(ctl);
    ctl.querySelector('#dst-go').onclick = async () => {
      const rows = [];
      try {
        const est = await navigator.storage.estimate();
        rows.push([ar ? 'المستخدم' : 'Used', Kit.fmtBytes(est.usage || 0)]);
        rows.push([ar ? 'الحصة' : 'Quota', Kit.fmtBytes(est.quota || 0)]);
        rows.push([ar ? 'التخزين الدائم' : 'Persistent', await navigator.storage.persisted() ? '✓' : '✗']);
      } catch (e) { rows.push(['storage.estimate', '✗']); }
      try {
        localStorage.setItem('__t', '1'); localStorage.removeItem('__t');
        rows.push(['localStorage', '✓']);
      } catch (e) { rows.push(['localStorage', '✗']); }
      try {
        const db = await new Promise((res, rej) => {
          const r = indexedDB.open('__t');
          r.onsuccess = () => res(r.result); r.onerror = rej;
        });
        db.close(); indexedDB.deleteDatabase('__t');
        rows.push(['IndexedDB', '✓']);
      } catch (e) { rows.push(['IndexedDB', '✗']); }
      rows.push([ar ? 'ذاكرة التخزين المؤقت (SW)' : 'Cache storage', ('caches' in window) ? '✓' : '✗']);
      Kit.showOut('dst-res', `<div class="kout glass">` +
        rows.map(([k, v]) => `<div class="kstat"><span>${Kit.esc(k)}</span><b>${Kit.esc(String(v))}</b></div>`).join('') + `</div>`);
    };
  }
});
