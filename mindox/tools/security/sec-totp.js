/* MINDOX - مولّد رموز TOTP (RFC 6238، HMAC-SHA1) يعمل دون إنترنت */
ToolRegistry.register('sec-totp', {
  render(c) {
    const ar = I18n.lang === 'ar';
    let timer = null, secret = null;
    Kit.onTeardown(() => { if (timer) clearInterval(timer); });
    const ctl = document.createElement('div');
    ctl.className = 'tool-body';
    ctl.innerHTML = `
      ${Kit.field(ar ? 'المفتاح السري (Base32)' : 'Secret key (Base32)', `<input class="input" id="stotp-k" type="text" autocomplete="off" placeholder="JBSWY3DPEHPK3PXP">`)}
      ${Kit.btn('stotp-go', '🔑 ' + (ar ? 'ابدأ' : 'Start'))}
      <div id="stotp-res"></div>`;
    c.appendChild(ctl);
    const b32 = s => {
      const A = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ234567';
      s = s.toUpperCase().replace(/[^A-Z2-7]/g, '');
      let bits = 0, val = 0; const out = [];
      for (const ch of s) {
        val = (val << 5) | A.indexOf(ch);
        bits += 5;
        if (bits >= 8) { out.push((val >> (bits - 8)) & 255); bits -= 8; }
      }
      return new Uint8Array(out);
    };
    const totp = async (keyBytes, counter) => {
      const key = await crypto.subtle.importKey('raw', keyBytes, { name: 'HMAC', hash: 'SHA-1' }, false, ['sign']);
      const msg = new Uint8Array(8);
      let n = counter;
      for (let i = 7; i >= 0; i--) { msg[i] = n & 255; n = Math.floor(n / 256); }
      const h = new Uint8Array(await crypto.subtle.sign('HMAC', key, msg));
      const off = h[19] & 0xf;
      const code = ((h[off] & 0x7f) << 24 | h[off + 1] << 16 | h[off + 2] << 8 | h[off + 3]) % 1000000;
      return String(code).padStart(6, '0');
    };
    ctl.querySelector('#stotp-go').onclick = () => {
      try { secret = b32(ctl.querySelector('#stotp-k').value); } catch (e) { secret = null; }
      if (!secret || !secret.length) return Kit.err('stotp-res', ar ? 'مفتاح Base32 غير صالح' : 'Invalid Base32 key');
      if (timer) clearInterval(timer);
      const tick = async () => {
        const now = Math.floor(Date.now() / 1000);
        const left = 30 - (now % 30);
        const code = await totp(secret, Math.floor(now / 30));
        const res = ctl.querySelector('#stotp-res');
        if (!ctl.isConnected) { clearInterval(timer); return; }
        res.innerHTML = `<div class="kout glass">
          <div class="kstat"><span>TOTP</span><b style="font-size:1.8em;letter-spacing:.15em">${code.slice(0, 3)} ${code.slice(3)}</b></div>
          <div class="kprog"><i style="width:${left / 30 * 100}%"></i></div>
          <div class="krow">${Kit.btn('stotp-cp', '📋 ' + I18n.t('copy'))}</div></div>`;
        const b = res.querySelector('#stotp-cp');
        if (b) b.onclick = e => Kit.copyText(code, e.target);
      };
      tick();
      timer = setInterval(tick, 1000);
    };
  }
});
