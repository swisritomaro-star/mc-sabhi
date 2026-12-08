/* MINDOX - أدوات الخصوصية: ما الذي يكشفه متصفحك عنك */
ToolRegistry.register('sec-privacy-tools', {
  render(c) {
    const ar = I18n.lang === 'ar';
    const ctl = document.createElement('div');
    ctl.className = 'tool-body';
    ctl.innerHTML = `${Kit.btn('spv-go', I18n.t('run'))}<div id="spv-res"></div>`;
    c.appendChild(ctl);
    ctl.querySelector('#spv-go').onclick = async () => {
      const n = navigator;
      const rows = [];
      const yes = ar ? 'نعم' : 'Yes', no = ar ? 'لا' : 'No';
      rows.push([ar ? 'ملفات تعريف الارتباط مفعّلة' : 'Cookies enabled', n.cookieEnabled ? yes : no]);
      rows.push(['Do Not Track', n.doNotTrack === '1' ? yes : (n.doNotTrack === '0' ? no : (ar ? 'غير محدد' : 'Unset'))]);
      rows.push([ar ? 'اللغات المكشوفة' : 'Languages exposed', (n.languages || [n.language]).join(', ')]);
      rows.push([ar ? 'المنصة' : 'Platform', n.platform || '?']);
      rows.push([ar ? 'عدد الأنوية المكشوف' : 'CPU cores exposed', String(n.hardwareConcurrency || '?')]);
      rows.push([ar ? 'ذاكرة الجهاز المكشوفة (GB)' : 'Device memory exposed (GB)', String(n.deviceMemory || (ar ? 'غير مكشوفة' : 'hidden'))]);
      rows.push([ar ? 'نقاط اللمس' : 'Touch points', String(n.maxTouchPoints || 0)]);
      rows.push([ar ? 'الاتصال' : 'Connection', n.connection ? `${n.connection.effectiveType || '?'} · ${n.connection.downlink || '?'} Mb/s` : (ar ? 'غير مكشوف' : 'hidden')]);
      try {
        const est = await navigator.storage.estimate();
        rows.push([ar ? 'مساحة التخزين المستخدمة' : 'Storage used', Kit.fmtBytes(est.usage || 0) + ' / ' + Kit.fmtBytes(est.quota || 0)]);
      } catch (e) {}
      for (const perm of ['geolocation', 'notifications', 'camera', 'microphone']) {
        try {
          const s = await navigator.permissions.query({ name: perm });
          rows.push([perm, s.state]);
        } catch (e) {}
      }
      Kit.showOut('spv-res', `<div class="kout glass">` +
        rows.map(([k, v]) => `<div class="kstat"><span>${Kit.esc(k)}</span><b>${Kit.esc(String(v))}</b></div>`).join('') +
        `<div class="klabel">${ar ? 'كل هذه المعلومات متاحة لأي موقع تزوره.' : 'All of this is visible to any site you visit.'}</div></div>`);
    };
  }
});
