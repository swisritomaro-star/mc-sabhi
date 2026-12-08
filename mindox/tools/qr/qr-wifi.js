/* MINDOX - QR لشبكة WiFi */
ToolRegistry.register('qr-wifi', {
  render(c) {
    const ar = I18n.lang === 'ar';
    QrKit.generator(c, `
      ${Kit.txt('qw-s', 'SSID (' + (ar ? 'اسم الشبكة' : 'network') + ')', '')}
      ${Kit.txt('qw-p', ar ? 'كلمة المرور' : 'Password', '')}
      ${Kit.sel('qw-e', ar ? 'التشفير' : 'Security', [['WPA', 'WPA/WPA2'], ['WEP', 'WEP'], ['nopass', ar ? 'بدون' : 'Open']])}`,
      () => {
        const s = Kit.val('qw-s').trim();
        if (!s) return '';
        const e = Kit.val('qw-e'), p = Kit.val('qw-p');
        return `WIFI:T:${e};S:${QrKit.escapeWifi(s)};${e === 'nopass' ? '' : 'P:' + QrKit.escapeWifi(p) + ';'};`;
      });
  }
});
