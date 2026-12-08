/* MINDOX - قوالب مستندات تجارية جاهزة (خطاب رسمي، إشعار، تأكيد طلب) PDF */
ToolRegistry.register('biz-docs', {
  render(c) {
    const ar = I18n.lang === 'ar';
    const TPLS = ar ? [
      ['letter', 'خطاب رسمي', 'المرسل', 'المستلم', 'الموضوع', 'نص الخطاب'],
      ['notice', 'إشعار', 'الجهة', 'المعني', 'الموضوع', 'نص الإشعار'],
      ['confirm', 'تأكيد طلب', 'البائع', 'الزبون', 'الطلب', 'التفاصيل والسعر']
    ] : [
      ['letter', 'Formal letter', 'Sender', 'Recipient', 'Subject', 'Letter body'],
      ['notice', 'Notice', 'Entity', 'Concerned', 'Subject', 'Notice body'],
      ['confirm', 'Order confirmation', 'Seller', 'Customer', 'Order', 'Details and price']
    ];
    const ctl = document.createElement('div');
    ctl.className = 'tool-body';
    ctl.innerHTML = `
      ${Kit.sel('bdc-t', ar ? 'القالب' : 'Template', TPLS.map(t => [t[0], t[1]]), 'letter')}
      ${Kit.txt('bdc-f', TPLS[0][2], '')}
      ${Kit.txt('bdc-to', TPLS[0][3], '')}
      ${Kit.txt('bdc-s', TPLS[0][4], '')}
      ${Kit.area('bdc-b', TPLS[0][5], 6, '')}
      ${Kit.btn('bdc-go', '📄 ' + (ar ? 'إنشاء PDF' : 'Create PDF'))}
      <div id="bdc-res"></div>`;
    c.appendChild(ctl);
    ctl.querySelector('#bdc-t').addEventListener('change', () => {
      const t = TPLS.find(x => x[0] === Kit.val('bdc-t'));
      const labels = [t[2], t[3], t[4], t[5]];
      ctl.querySelectorAll('.kfield .klabel').forEach((el, i) => { if (labels[i]) el.textContent = labels[i]; });
    });
    ctl.querySelector('#bdc-go').onclick = async () => {
      const f = Kit.val('bdc-f').trim(), to = Kit.val('bdc-to').trim(), s = Kit.val('bdc-s').trim(), body = Kit.val('bdc-b').trim();
      if (!body) return Kit.err('bdc-res', ar ? 'اكتب نص المستند' : 'Write the document body');
      const gen = Kit.navGen;
      try {
        const t = TPLS.find(x => x[0] === Kit.val('bdc-t'));
        const bytes = await BizKit.downloadDoc({
          title: t[1],
          meta: [
            [t[2], f || '—'], [t[3], to || '—'], [t[4], s || '—'],
            [ar ? 'التاريخ' : 'Date', new Date().toLocaleDateString(ar ? 'ar-MA' : 'en-GB')]
          ],
          table: { cols: [ar ? 'المحتوى' : 'Content'], rows: body.split('\n').filter(Boolean).map(l => [l]) },
          filename: `${t[0]}.pdf`
        });
        if (gen !== Kit.navGen || !ctl.isConnected) return;
        BizKit.addRecord({ kind: t[0], subject: s });
        Kit.showOut('bdc-res', `<div class="kout glass"><div class="kstat"><span>PDF</span><b>✓ ${bytes.length} B</b></div></div>`);
      } catch (e) { if (ctl.isConnected) Kit.err('bdc-res', (ar ? 'فشل: ' : 'Failed: ') + e.message); }
    };
  }
});
