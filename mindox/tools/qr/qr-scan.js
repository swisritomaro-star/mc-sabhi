/* MINDOX - مسح QR بالكاميرا */
ToolRegistry.register('qr-scan', {
  render(c) {
    const ar = I18n.lang === 'ar';
    c.innerHTML = `
      <div class="krow">${Kit.btn('scan-go', '📷 ' + I18n.t('camera_start'))}${Kit.btn('scan-stop', '⏹ ' + I18n.t('camera_stop'), 'ghost')}</div>
      <video id="scan-v" class="kvideo" playsinline muted hidden></video>
      ${Kit.out('scan-out')}`;
    let stream = null, timer = null;
    const v = document.getElementById('scan-v');
    const stop = () => {
      if (timer) clearInterval(timer);
      timer = null;
      if (stream) stream.getTracks().forEach(t => t.stop());
      stream = null;
      v.hidden = true;
    };
    window.addEventListener('hashchange', stop, { once: true });
    Kit.onTeardown(stop);
    document.getElementById('scan-stop').onclick = stop;
    document.getElementById('scan-go').onclick = async () => {
      try {
        stream = await navigator.mediaDevices.getUserMedia({ video: { facingMode: 'environment' } });
      } catch (e) {
        return Kit.err('scan-out', ar ? 'تعذّر الوصول للكاميرا — تحقق من الإذن' : 'Camera unavailable — check permission');
      }
      v.srcObject = stream;
      v.hidden = false;
      await v.play();
      const cv = document.createElement('canvas');
      const ctx = cv.getContext('2d');
      timer = setInterval(() => {
        if (!v.videoWidth) return;
        cv.width = v.videoWidth;
        cv.height = v.videoHeight;
        ctx.drawImage(v, 0, 0);
        const d = ctx.getImageData(0, 0, cv.width, cv.height);
        const code = jsQR(d.data, d.width, d.height, { inversionAttempts: 'dontInvert' });
        if (code && code.data) {
          stop();
          const isUrl = /^https?:\/\//i.test(code.data);
          Kit.showOut('scan-out', `<div class="kbadge">QR ✓</div>
            <div dir="auto" style="white-space:pre-wrap;margin:8px 0">${Kit.esc(code.data)}</div>
            <div class="krow">
              ${Kit.btn('scan-cp', I18n.t('copied') + ' ⧉', 'ghost')}
              ${isUrl ? `<a class="btn" href="${Kit.esc(code.data)}" target="_blank" rel="noopener" style="text-decoration:none;display:inline-flex;align-items:center;justify-content:center">${ar ? 'فتح الرابط ↗' : 'Open link ↗'}</a>` : ''}
            </div>`);
          document.getElementById('scan-cp').onclick = () => Kit.copyText(code.data);
        }
      }, 350);
    };
  }
});
