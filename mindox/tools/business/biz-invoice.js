/* MINDOX - إنشاء فاتورة PDF احترافية */
ToolRegistry.register('biz-invoice', {
  render(c) {
    BizUI.docForm(c, {
      prefix: 'binv', kind: 'invoice',
      titleAr: 'فاتورة', titleEn: 'INVOICE',
      noLabel: ['رقم الفاتورة', 'Invoice no.']
    });
  }
});
