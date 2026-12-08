/* MINDOX - QR لنص */
ToolRegistry.register('qr-text', {
  render(c) {
    const ar = I18n.lang === 'ar';
    QrKit.generator(c, Kit.area('qt-t', ar ? 'النص' : 'Text', 4), () => Kit.val('qt-t').trim());
  }
});
