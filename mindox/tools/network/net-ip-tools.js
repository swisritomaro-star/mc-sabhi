/* MINDOX - أدوات IP: عنوانك العام (إنترنت) + فحص وتحويل IP محلياً */
ToolRegistry.register('net-ip-tools', {
  render(c) {
    const ar = I18n.lang === 'ar';
    const ctl = document.createElement('div');
    ctl.className = 'tool-body';
    ctl.innerHTML = `
      ${Kit.btn('nip-pub', '🌐 ' + (ar ? 'أظهر عنواني العام' : 'Show my public IP'))}
      <div id="nip-pubres"></div>
      <hr style="opacity:.2;margin:14px 0">
      ${Kit.txt('nip-ip', ar ? 'افحص عنوان IP' : 'Check an IP address', '192.168.1.1', 'dir="ltr"')}
      ${Kit.btn('nip-go', I18n.t('run'))}
      <div id="nip-res"></div>`;
    c.appendChild(ctl);
    ctl.querySelector('#nip-pub').onclick = async () => {
      const gen = Kit.navGen;
      Kit.showOut('nip-pubres', `<div class="kprog"><i style="width:50%"></i></div>`);
      try {
        const r = await fetch('https://api.ipify.org?format=json');
        const j = await r.json();
        if (gen !== Kit.navGen || !ctl.isConnected) return;
        Kit.showOut('nip-pubres', `<div class="kout glass"><div class="kstat"><span>${ar ? 'عنوانك العام' : 'Your public IP'}</span><b dir="ltr">${Kit.esc(j.ip)}</b></div>
          <div class="krow">${Kit.btn('nip-cp', '📋 ' + I18n.t('copy'))}</div></div>`);
        ctl.querySelector('#nip-cp').onclick = e => Kit.copyText(j.ip, e.target);
      } catch (e) {
        if (ctl.isConnected) Kit.err('nip-pubres', ar ? 'تعذّر الجلب — لا يوجد إنترنت' : 'Fetch failed — no internet');
      }
    };
    ctl.querySelector('#nip-go').onclick = () => {
      const ip = Kit.val('nip-ip').trim();
      const v4 = ip.match(/^(\d{1,3})\.(\d{1,3})\.(\d{1,3})\.(\d{1,3})$/);
      if (v4 && v4.slice(1).every(p => +p <= 255)) {
        const [a, b] = [+v4[1], +v4[2]];
        const priv = a === 10 || (a === 172 && b >= 16 && b <= 31) || (a === 192 && b === 168);
        const loop = a === 127;
        const int = ((a << 24) | (+v4[2] << 16) | (+v4[3] << 8) | +v4[4]) >>> 0;
        return Kit.showOut('nip-res', `<div class="kout glass" dir="ltr">
          <div class="kstat"><span>Type</span><b>IPv4 ✓</b></div>
          <div class="kstat"><span>Class</span><b>${a < 128 ? 'A' : a < 192 ? 'B' : a < 224 ? 'C' : a < 240 ? 'D' : 'E'}</b></div>
          <div class="kstat"><span>Scope</span><b>${loop ? 'Loopback' : priv ? 'Private' : 'Public'}</b></div>
          <div class="kstat"><span>Integer</span><b>${int}</b></div>
          <div class="kstat"><span>Hex</span><b>0x${int.toString(16).toUpperCase()}</b></div></div>`);
      }
      const v6 = /^([0-9a-f]{0,4}:){2,7}[0-9a-f]{0,4}$/i.test(ip) || ip === '::1';
      if (v6) return Kit.showOut('nip-res', `<div class="kout glass" dir="ltr">
        <div class="kstat"><span>Type</span><b>IPv6 ✓</b></div>
        <div class="kstat"><span>Scope</span><b>${ip === '::1' ? 'Loopback' : /^f[cd]/i.test(ip) ? 'Unique local' : /^fe80/i.test(ip) ? 'Link-local' : 'Global'}</b></div></div>`);
      Kit.err('nip-res', ar ? 'عنوان IP غير صحيح' : 'Invalid IP address');
    };
  }
});
