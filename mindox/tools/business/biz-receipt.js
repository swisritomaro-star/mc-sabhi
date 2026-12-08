/* MINDOX - إنشاء إيصال دفع PDF */
ToolRegistry.register('biz-receipt', {
  render(c) {
    const ar = I18n.lang === 'ar';
    const ctl = document.createElement('div');
    ctl.className = 'tool-body';
    ctl.innerHTML = `
      ${Kit.txt('brc-from', ar ? 'استلمنا من' : 'Received from', '')}
      ${Kit.num('brc-amt', ar ? 'المبلغ' : 'Amount', '', 'step="any" min="0"')}
      ${Kit.txt('brc-cur', ar ? 'العملة' : 'Currency', ar ? 'درهم' : 'MAD')}
      ${Kit.txt('brc-for', ar ? 'وذلك عن' : 'For', '')}
      ${Kit.txt('brc-no', ar ? 'رقم الإيصال' : 'Receipt no.', '1', 'dir="ltr"')}
      ${Kit.btn('brc-go', '📄 ' + (ar ? 'إنشاء PDF' : 'Create PDF'))}
      <div id="brc-res"></div>`;
    c.appendChild(ctl);
    ctl.querySelector('#brc-go').onclick = async () => {
      const from = Kit.val('brc-from').trim();
      const amt = Kit.numVal('brc-amt');
      if (!from || amt == null) return Kit.err('brc-res', ar ? 'أدخل الاسم والمبلغ' : 'Enter name and amount');
      const gen = Kit.navGen;
      try {
        const cur = Kit.val('brc-cur').trim() || (ar ? 'درهم' : 'MAD');
        const bytes = await BizKit.downloadDoc({
          title: ar ? 'إيصال استلام' : 'RECEIPT',
          meta: [
            [ar ? 'رقم' : 'No.', Kit.val('brc-no') || '1'],
            [ar ? 'التاريخ' : 'Date', new Date().toLocaleDateString(ar ? 'ar-MA' : 'en-GB')],
            [ar ? 'استلمنا من' : 'Received from', from],
            [ar ? 'وذلك عن' : 'For', Kit.val('brc-for') || '—']
          ],
          totals: [[ar ? 'المبلغ' : 'Amount', `${amt.toFixed(2)} ${cur}`]],
          filename: `receipt-${Kit.val('brc-no') || '1'}.pdf`
        });
        if (gen !== Kit.navGen || !ctl.isConnected) return;
        BizKit.addRecord({ kind: 'receipt', no: Kit.val('brc-no'), total: amt, currency: cur });
        Kit.showOut('brc-res', `<div class="kout glass"><div class="kstat"><span>PDF</span><b>✓ ${bytes.length} B</b></div></div>`);
      } catch (e) { if (ctl.isConnected) Kit.err('brc-res', (ar ? 'فشل: ' : 'Failed: ') + e.message); }
    };
  }
});
