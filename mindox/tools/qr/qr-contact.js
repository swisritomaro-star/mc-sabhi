/* MINDOX - QR لبطاقة اتصال vCard */
ToolRegistry.register('qr-contact', {
  render(c) {
    const ar = I18n.lang === 'ar';
    QrKit.generator(c, `
      ${Kit.txt('qc-n', ar ? 'الاسم' : 'Name', '')}
      ${Kit.txt('qc-p', ar ? 'الهاتف' : 'Phone', '', 'dir="ltr"')}
      ${Kit.txt('qc-e', ar ? 'البريد (اختياري)' : 'Email (optional)', '', 'dir="ltr"')}
      ${Kit.txt('qc-o', ar ? 'العمل/الملاحظة (اختياري)' : 'Org/note (optional)', '')}`,
      () => {
        const n = Kit.val('qc-n').trim(), p = Kit.val('qc-p').trim();
        if (!n && !p) return '';
        let v = 'BEGIN:VCARD\nVERSION:3.0\n';
        if (n) v += `FN:${n}\n`;
        if (p) v += `TEL:${p}\n`;
        if (Kit.val('qc-e').trim()) v += `EMAIL:${Kit.val('qc-e').trim()}\n`;
        if (Kit.val('qc-o').trim()) v += `NOTE:${Kit.val('qc-o').trim()}\n`;
        return v + 'END:VCARD';
      });
  }
});
