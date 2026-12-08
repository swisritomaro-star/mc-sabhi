/* MINDOX - QR بألوان مخصصة */
ToolRegistry.register('qr-colors', {
  render(c) {
    const ar = I18n.lang === 'ar';
    QrKit.generator(c, `
      ${Kit.area('qc2-t', ar ? 'النص أو الرابط' : 'Text or link', 3)}
      <div class="kgrid2">
        ${Kit.field(ar ? 'لون النقاط' : 'Dots', '<input type="color" id="qc2-fg" value="#0b1930">')}
        ${Kit.field(ar ? 'لون الخلفية' : 'Background', '<input type="color" id="qc2-bg" value="#ffffff">')}
      </div>`,
      () => Kit.val('qc2-t').trim(),
      () => ({ fg: Kit.val('qc2-fg'), bg: Kit.val('qc2-bg') }));
  }
});
