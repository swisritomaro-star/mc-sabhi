/* MINDOX - تحويل روابط المشاركة (Drive/Dropbox/OneDrive) إلى روابط تحميل مباشرة (بدون إنترنت) */
ToolRegistry.register('net-direct-link', {
  render(c) {
    const ar = I18n.lang === 'ar';
    const ctl = document.createElement('div');
    ctl.className = 'tool-body';
    ctl.innerHTML = `
      ${Kit.area('ndl-in', ar ? 'رابط المشاركة' : 'Share link', 3, 'https://drive.google.com/file/d/…  ·  https://www.dropbox.com/s/…  ·  https://1drv.ms/…')}
      ${Kit.btn('ndl-go', I18n.t('run'))}
      <div id="ndl-res"></div>`;
    c.appendChild(ctl);
    ctl.querySelector('#ndl-go').onclick = async () => {
      const u = Kit.val('ndl-in').trim();
      if (!u) return Kit.err('ndl-res', ar ? 'ألصق رابطاً' : 'Paste a link');
      let out = null, service = '';
      let m = u.match(/drive\.google\.com\/file\/d\/([-\w]+)/) || u.match(/drive\.google\.com\/open\?id=([-\w]+)/) || u.match(/docs\.google\.com\/\w+\/d\/([-\w]+)/);
      if (m) { out = `https://drive.google.com/uc?export=download&id=${m[1]}`; service = 'Google Drive'; }
      else if (/dropbox\.com/.test(u)) { out = u.replace('www.dropbox.com', 'dl.dropboxusercontent.com').replace(/[?&]dl=\d/, '').replace(/[?&]raw=\d/, '') + (u.includes('?') ? '&raw=1' : '?raw=1'); service = 'Dropbox'; }
      else if (/1drv\.ms|onedrive\.live\.com/.test(u)) {
        service = 'OneDrive';
        try {
          const b64 = btoa(unescape(encodeURIComponent(u))).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
          out = `https://api.onedrive.com/v1.0/shares/u!${b64}/root/content`;
        } catch (e) { out = null; }
      }
      if (!out) return Kit.err('ndl-res', ar ? 'رابط غير مدعوم — يعمل مع Google Drive وDropbox وOneDrive' : 'Unsupported link — works with Google Drive, Dropbox, OneDrive');
      Kit.showOut('ndl-res', `<div class="kout glass">
        <div class="kstat"><span>${service}</span><b dir="ltr" style="word-break:break-all">${Kit.esc(out)}</b></div>
        <div class="krow">${Kit.btn('ndl-cp', '📋 ' + I18n.t('copy'))}</div></div>`);
      ctl.querySelector('#ndl-cp').onclick = e => Kit.copyText(out, e.target);
    };
  }
});
