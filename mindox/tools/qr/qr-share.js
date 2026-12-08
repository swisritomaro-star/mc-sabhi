/* MINDOX - توليد QR ومشاركته */
ToolRegistry.register('qr-share', {
  render(c) {
    const ar = I18n.lang === 'ar';
    QrKit.generator(c, Kit.area('qh-t', ar ? 'النص أو الرابط لمشاركته كـ QR' : 'Text or link to share as QR', 3),
      () => Kit.val('qh-t').trim());
  }
});
