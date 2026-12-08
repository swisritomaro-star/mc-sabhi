/* MINDOX - معالجة النصوص (عمليات محلية حقيقية) */
ToolRegistry.register('ai-text-process', {
  render(c) {
    const ar = I18n.lang === 'ar';
    const ops = [
      ['trimLines', ar ? 'تنظيف أطراف الأسطر' : 'Trim lines'],
      ['removeEmpty', ar ? 'حذف الأسطر الفارغة' : 'Remove empty lines'],
      ['dedupeLines', ar ? 'حذف الأسطر المكررة' : 'Deduplicate lines'],
      ['sortAZ', ar ? 'ترتيب أبجدي' : 'Sort A-Z'],
      ['sortLen', ar ? 'ترتيب حسب الطول' : 'Sort by length'],
      ['removeDiacritics', ar ? 'إزالة التشكيل' : 'Remove Arabic diacritics'],
      ['removeTatweel', ar ? 'إزالة التطويل (ـ)' : 'Remove tatweel'],
      ['normalizeAlef', ar ? 'توحيد الألف (أإآ→ا)' : 'Normalize alef'],
      ['extractEmails', ar ? 'استخراج الإيميلات' : 'Extract emails'],
      ['extractUrls', ar ? 'استخراج الروابط' : 'Extract URLs'],
      ['extractNumbers', ar ? 'استخراج الأرقام' : 'Extract numbers'],
      ['slugify', ar ? 'تحويل إلى رابط لطيف (slug)' : 'Slugify'],
      ['upper', 'UPPERCASE'],
      ['lower', 'lowercase'],
      ['titleCase', 'Title Case'],
      ['reverseLines', ar ? 'عكس ترتيب الأسطر' : 'Reverse lines'],
      ['removeHashtags', ar ? 'إزالة الهاشتاغات' : 'Remove hashtags'],
      ['removeMentions', ar ? 'إزالة الإشارات @' : 'Remove @mentions']
    ];
    const ctl = document.createElement('div');
    ctl.className = 'tool-body';
    ctl.innerHTML = `
      ${Kit.area('atp-in', ar ? 'النص' : 'Text', 6, ar ? 'الصق النص هنا…' : 'Paste text here…')}
      ${Kit.sel('atp-op', ar ? 'العملية' : 'Operation', ops, 'trimLines')}
      ${Kit.btn('atp-go', '⚡ ' + (ar ? 'تطبيق' : 'Apply'))}
      <div id="atp-res"></div>`;
    c.appendChild(ctl);
    ctl.querySelector('#atp-go').onclick = () => {
      const t = Kit.val('atp-in');
      if (!t.trim()) return;
      const fn = AiKit.textOps[Kit.val('atp-op')];
      const out = fn(t);
      const res = ctl.querySelector('#atp-res');
      res.innerHTML = `
        <div class="kout glass">
          <div class="kstat"><span>${ar ? 'الأسطر' : 'Lines'}</span><b>${out ? out.split('\n').length : 0}</b></div>
          <textarea class="input" id="atp-out" rows="7" dir="auto"></textarea>
          <div class="krow" style="margin-top:8px">
            ${Kit.btn('atp-copy', '📋 ' + (ar ? 'نسخ' : 'Copy'), 'ghost')}
            ${Kit.btn('atp-dl', '⬇ .txt')}
          </div>
        </div>`;
      res.querySelector('#atp-out').value = out;
      res.querySelector('#atp-copy').onclick = () => { navigator.clipboard.writeText(out); App.toast('✓'); };
      res.querySelector('#atp-dl').onclick = () => Kit.download(new Blob([out], { type: 'text/plain;charset=utf-8' }), 'mindox-text.txt');
    };
  }
});
