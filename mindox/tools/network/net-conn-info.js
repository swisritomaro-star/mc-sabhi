/* MINDOX - معلومات الاتصال الحالية (يعمل دون إنترنت) */
ToolRegistry.register('net-conn-info', {
  render(c) {
    const ar = I18n.lang === 'ar';
    const ctl = document.createElement('div');
    ctl.className = 'tool-body';
    ctl.innerHTML = `<div id="nci-res"></div>`;
    c.appendChild(ctl);
    const show = () => {
      if (!ctl.isConnected) return;
      const con = navigator.connection || {};
      const on = navigator.onLine;
      ctl.querySelector('#nci-res').innerHTML = `<div class="kout glass">
        <div class="kstat"><span>${ar ? 'الحالة' : 'Status'}</span><b style="color:${on ? '#4ade80' : '#f87171'}">${on ? (ar ? '✓ متصل' : '✓ Online') : (ar ? '✗ غير متصل' : '✗ Offline')}</b></div>
        <div class="kstat"><span>${ar ? 'نوع الشبكة' : 'Network type'}</span><b>${con.type || (ar ? 'غير متاح' : 'n/a')}</b></div>
        <div class="kstat"><span>${ar ? 'النوع الفعلي' : 'Effective type'}</span><b dir="ltr">${con.effectiveType || 'n/a'}</b></div>
        <div class="kstat"><span>${ar ? 'السرعة التقديرية' : 'Downlink est.'}</span><b dir="ltr">${con.downlink != null ? con.downlink + ' Mbps' : 'n/a'}</b></div>
        <div class="kstat"><span>RTT</span><b dir="ltr">${con.rtt != null ? con.rtt + ' ms' : 'n/a'}</b></div>
        <div class="kstat"><span>${ar ? 'وضع توفير البيانات' : 'Data saver'}</span><b>${con.saveData ? '✓' : '✗'}</b></div></div>`;
    };
    window.addEventListener('online', show);
    window.addEventListener('offline', show);
    if (navigator.connection) navigator.connection.addEventListener('change', show);
    Kit.onTeardown(() => {
      window.removeEventListener('online', show);
      window.removeEventListener('offline', show);
      if (navigator.connection) navigator.connection.removeEventListener('change', show);
    });
    show();
  }
});
