/* MINDOX - إنشاء عرض سعر PDF */
ToolRegistry.register('biz-quote', {
  render(c) {
    BizUI.docForm(c, {
      prefix: 'bqt', kind: 'quote',
      titleAr: 'عرض سعر', titleEn: 'QUOTATION',
      noLabel: ['رقم العرض', 'Quote no.']
    });
  }
});
