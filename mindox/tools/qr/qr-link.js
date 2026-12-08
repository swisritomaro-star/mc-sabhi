/* MINDOX - QR لرابط */
ToolRegistry.register('qr-link', {
  render(c) {
    const ar = I18n.lang === 'ar';
    QrKit.generator(c, Kit.txt('ql-u', ar ? 'الرابط' : 'URL', '', 'dir="ltr" placeholder="https://"'), () => {
      let u = Kit.val('ql-u').trim();
      if (u && !/^https?:\/\//i.test(u)) u = 'https://' + u;
      return u;
    });
  }
});
