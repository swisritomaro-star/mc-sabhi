/* MINDOX - استخراج الإيميلات */
ToolRegistry.register('text-extract-emails', {
  render(c) {
    const ar = I18n.lang === 'ar';
    c.innerHTML = `${Kit.area('xe-t', ar ? 'النص' : 'Text', 7)}${Kit.btn('xe-go', I18n.t('run'))}${Kit.out('xe-out')}`;
    document.getElementById('xe-go').onclick = () => {
      const found = [...new Set(Kit.val('xe-t').match(/[\w.+-]+@[\w-]+\.[\w.-]+/g) || [])];
      if (!found.length) return Kit.err('xe-out', ar ? 'لا إيميلات في النص' : 'No emails found');
      Kit.showOut('xe-out', `<div class="kstat"><span>${ar ? 'الإيميلات' : 'Emails'}</span><b>${found.length}</b></div>` +
        found.map(m => `<div style="padding:6px 0;border-bottom:1px solid var(--card-border)" dir="ltr"><a href="mailto:${m}" style="color:var(--accent2)">${Kit.esc(m)}</a></div>`).join('') +
        `<div class="krow" style="margin-top:8px">${Kit.btn('xe-cp', I18n.t('copied') + ' ⧉', 'ghost')}</div>`);
      document.getElementById('xe-cp').onclick = () => Kit.copyText(found.join('\n'));
    };
  }
});
