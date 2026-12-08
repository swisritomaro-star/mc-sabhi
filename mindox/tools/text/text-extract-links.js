/* MINDOX - استخراج الروابط */
ToolRegistry.register('text-extract-links', {
  render(c) {
    const ar = I18n.lang === 'ar';
    c.innerHTML = `${Kit.area('xl-t', ar ? 'النص' : 'Text', 7)}${Kit.btn('xl-go', I18n.t('run'))}${Kit.out('xl-out')}`;
    document.getElementById('xl-go').onclick = () => {
      const found = Kit.val('xl-t').match(/https?:\/\/[^\s<>"')]+|www\.[^\s<>"')]+/gi) || [];
      if (!found.length) return Kit.err('xl-out', ar ? 'لا روابط في النص' : 'No links found');
      Kit.showOut('xl-out', `<div class="kstat"><span>${ar ? 'الروابط' : 'Links'}</span><b>${found.length}</b></div>` +
        found.map(u => `<div style="padding:6px 0;border-bottom:1px solid var(--card-border)" dir="ltr"><a href="${u.startsWith('http') ? u : 'https://' + u}" target="_blank" rel="noopener" style="color:var(--accent2)">${Kit.esc(u)}</a></div>`).join('') +
        `<div class="krow" style="margin-top:8px">${Kit.btn('xl-cp', I18n.t('copied') + ' ⧉', 'ghost')}</div>`);
      document.getElementById('xl-cp').onclick = () => Kit.copyText(found.join('\n'));
    };
  }
});
