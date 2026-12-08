/* MINDOX - توليد QR وحفظه كصورة */
ToolRegistry.register('qr-save', {
  render(c) {
    const ar = I18n.lang === 'ar';
    QrKit.generator(c, `
      ${Kit.area('qs-t', ar ? 'النص أو الرابط' : 'Text or link', 3)}
      ${Kit.sel('qs-s', ar ? 'الحجم' : 'Size', [['256', '256px'], ['512', '512px'], ['1024', '1024px']], '512')}`,
      () => Kit.val('qs-t').trim(),
      () => ({ size: +Kit.val('qs-s') }));
  }
});
