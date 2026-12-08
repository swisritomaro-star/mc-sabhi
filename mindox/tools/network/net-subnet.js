/* MINDOX - حاسبة الشبكات الفرعية IPv4 (بدون إنترنت) */
ToolRegistry.register('net-subnet', {
  render(c) {
    const ar = I18n.lang === 'ar';
    const ctl = document.createElement('div');
    ctl.className = 'tool-body';
    ctl.innerHTML = `
      ${Kit.txt('ns-ip', 'IP', '192.168.1.10', 'dir="ltr"')}
      ${Kit.num('ns-c', 'CIDR', '24', 'min="0" max="32"')}
      ${Kit.btn('ns-go', I18n.t('run'))}
      <div id="ns-res"></div>`;
    c.appendChild(ctl);
    ctl.querySelector('#ns-go').onclick = () => {
      const parts = Kit.val('ns-ip').trim().split('.').map(Number);
      const cid = Kit.numVal('ns-c');
      if (parts.length !== 4 || parts.some(p => isNaN(p) || p < 0 || p > 255) || cid == null || cid < 0 || cid > 32)
        return Kit.err('ns-res', ar ? 'أدخل IP و CIDR صحيحين' : 'Enter a valid IP and CIDR');
      const ip = ((parts[0] << 24) | (parts[1] << 16) | (parts[2] << 8) | parts[3]) >>> 0;
      const mask = cid === 0 ? 0 : (0xFFFFFFFF << (32 - cid)) >>> 0;
      const net = (ip & mask) >>> 0;
      const bc = (net | ~mask) >>> 0;
      const s = n => [24, 16, 8, 0].map(sh => (n >>> sh) & 255).join('.');
      const hosts = cid >= 31 ? (cid === 31 ? 2 : 1) : Math.max(0, 2 ** (32 - cid) - 2);
      Kit.showOut('ns-res', `<div class="kout glass" dir="ltr">
        <div class="kstat"><span>Mask</span><b>${s(mask)}</b></div>
        <div class="kstat"><span>Network</span><b>${s(net)}/${cid}</b></div>
        <div class="kstat"><span>Broadcast</span><b>${s(bc)}</b></div>
        <div class="kstat"><span>${ar ? 'أول مضيف' : 'First host'}</span><b>${cid >= 31 ? s(net) : s(net + 1)}</b></div>
        <div class="kstat"><span>${ar ? 'آخر مضيف' : 'Last host'}</span><b>${cid >= 31 ? s(bc) : s(bc - 1)}</b></div>
        <div class="kstat"><span>${ar ? 'المضيفون' : 'Hosts'}</span><b>${hosts.toLocaleString()}</b></div></div>`);
    };
  }
});
