/* MINDOX - حماية PDF بكلمة سر (تشفير RC4-128 حقيقي، Standard V2 R3) */
ToolRegistry.register('pdf-protect', {
  render(c) {
    const ar = I18n.lang === 'ar';
    let file = null;
    c.innerHTML = `
      ${Kit.btn('pp-pick', '📄 ' + (ar ? 'اختيار PDF' : 'Pick a PDF'))}
      <div id="pp-info"></div>
      ${Kit.txt('pp-pass', ar ? 'كلمة السر' : 'Password', '', 'type="password" dir="ltr"')}
      ${Kit.txt('pp-pass2', ar ? 'تأكيد كلمة السر' : 'Confirm password', '', 'type="password" dir="ltr"')}
      ${Kit.btn('pp-go', '🔒 ' + (ar ? 'تشفير وتنزيل' : 'Encrypt & download'))}
      <div id="pp-res"></div>`;
    document.getElementById('pp-pick').onclick = async () => {
      const f = await PdfKit.pickPdf();
      if (!f.length) return;
      file = f[0];
      document.getElementById('pp-info').innerHTML = `<div class="kstat"><span>${Kit.esc(file.name)}</span><b>${Kit.fmtBytes(file.size)}</b></div>`;
    };
    document.getElementById('pp-go').onclick = async () => {
      const p1 = Kit.val('pp-pass'), p2 = Kit.val('pp-pass2');
      if (!file) return App.toast(ar ? 'اختر ملفاً أولاً' : 'Pick a PDF first');
      if (!p1) return App.toast(ar ? 'اكتب كلمة سر' : 'Enter a password');
      if (p1 !== p2) return Kit.err('pp-res', ar ? 'كلمتا السر غير متطابقتين' : 'Passwords do not match');
      try {
        const bytes = await PdfCrypto.protect(await file.arrayBuffer(), p1);
        PdfKit.download(bytes, PdfKit.base(file.name) + '-protected.pdf');
        Kit.showOut('pp-res', `<div class="kstat"><span>🔒</span><b>${ar ? 'مشفّر RC4-128 — يُطلب فتحه بكلمة السر' : 'Encrypted RC4-128'}</b></div>`);
      } catch (e) { Kit.err('pp-res', (ar ? 'فشل: ' : 'Failed: ') + e.message); }
    };
  }
});
