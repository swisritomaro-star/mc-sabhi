/* MINDOX - مراقبة الاتصال المباشرة + إرشادات إعدادات الشبكة (بدون إنترنت) */
ToolRegistry.register('net-conn-settings', {
  render(c) {
    const ar = I18n.lang === 'ar';
    const ctl = document.createElement('div');
    ctl.className = 'tool-body';
    ctl.innerHTML = `
      <div class="kstat"><span>${ar ? 'الحالة الآن' : 'Current status'}</span><b id="ncs-st">—</b></div>
      <div class="klabel">${ar ? 'سجل تغيّرات الاتصال (أثناء بقاء الصفحة مفتوحة)' : 'Connection change log (while this page is open)'}</div>
      <div id="ncs-log"></div>
      <div class="klabel">${ar ? 'لفتح إعدادات الشبكة على هاتفك:' : 'To open network settings on your phone:'}</div>
      <div class="kout glass">
        <div class="kstat"><span>Wi-Fi</span><b style="font-weight:400">${ar ? 'الإعدادات ← الشبكة والإنترنت ← Wi-Fi' : 'Settings → Network & internet → Wi-Fi'}</b></div>
        <div class="kstat"><span>${ar ? 'بيانات الهاتف' : 'Mobile data'}</span><b style="font-weight:400">${ar ? 'الإعدادات ← الشبكة والإنترنت ← شبكة الجوال' : 'Settings → Network & internet → Mobile network'}</b></div>
        <div class="kstat"><span>${ar ? 'وضع الطيران' : 'Airplane mode'}</span><b style="font-weight:400">${ar ? 'مركز التحكم / الإعدادات السريعة' : 'Quick settings panel'}</b></div>
      </div>`;
    c.appendChild(ctl);
    const log = ctl.querySelector('#ncs-log');
    const st = ctl.querySelector('#ncs-st');
    const fmt = () => new Date().toLocaleTimeString();
    const update = (ev) => {
      const on = navigator.onLine;
      st.textContent = on ? (ar ? '✓ متصل' : '✓ Online') : (ar ? '✗ غير متصل' : '✗ Offline');
      st.style.color = on ? '#4ade80' : '#f87171';
      if (ev) {
        const d = document.createElement('div');
        d.className = 'kstat';
        d.innerHTML = `<span>${fmt()}</span><b>${on ? (ar ? 'اتصل' : 'online') : (ar ? 'انقطع' : 'offline')}</b>`;
        log.prepend(d);
      }
    };
    window.addEventListener('online', update);
    window.addEventListener('offline', update);
    Kit.onTeardown(() => {
      window.removeEventListener('online', update);
      window.removeEventListener('offline', update);
    });
    update(false);
  }
});
