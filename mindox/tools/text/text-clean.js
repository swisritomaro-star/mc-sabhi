/* MINDOX - تنظيف النصوص */
ToolRegistry.register('text-clean', {
  render(c) {
    const ar = I18n.lang === 'ar';
    const opts = ar ? ['الروابط', 'الإيميلات', 'الإيموجي', 'الأرقام', 'وسوم HTML', 'الهاشتاغات والمنشن'] :
      I18n.lang === 'fr' ? ['Liens', 'Emails', 'Émojis', 'Chiffres', 'Balises HTML', '#hashtags et @mentions'] :
      ['URLs', 'Emails', 'Emojis', 'Digits', 'HTML tags', '#hashtags and @mentions'];
    c.innerHTML = `
      ${Kit.area('cl-t', ar ? 'النص' : 'Text', 7)}
      <div class="krow" id="cl-opts">${opts.map((o, i) => `<label class="chip"><input type="checkbox" data-i="${i}" ${i < 3 ? 'checked' : ''}> ${o}</label>`).join('')}</div>
      ${Kit.btn('cl-go', I18n.t('run'))}
      ${Kit.out('cl-out')}`;
    document.getElementById('cl-go').onclick = () => {
      let t = Kit.val('cl-t');
      const on = [...document.querySelectorAll('#cl-opts input')].map(x => x.checked);
      if (on[0]) t = t.replace(/https?:\/\/\S+|www\.\S+/g, '');
      if (on[1]) t = t.replace(/[\w.+-]+@[\w-]+\.[\w.-]+/g, '');
      if (on[2]) t = t.replace(/[\u{1F000}-\u{1FAFF}\u{2600}-\u{27BF}\u{FE0F}\u{200D}]/gu, '');
      if (on[3]) t = t.replace(/[0-9٠-٩]/g, '');
      if (on[4]) t = t.replace(/<\/?[a-zA-Z][^>]*>/g, '');
      if (on[5]) t = t.replace(/[#@]\S+/g, '');
      t = t.replace(/[ \t]{2,}/g, ' ').replace(/\n{3,}/g, '\n\n').trim();
      Kit.showOut('cl-out', `<div dir="auto" style="white-space:pre-wrap">${Kit.esc(t)}</div>
        <div class="krow" style="margin-top:8px">${Kit.btn('cl-cp', I18n.t('copied') + ' ⧉', 'ghost')}</div>`);
      document.getElementById('cl-cp').onclick = () => Kit.copyText(t);
    };
  }
});
