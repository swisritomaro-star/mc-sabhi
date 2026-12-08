/* MINDOX - أدوات صناع المحتوى (قوالب جاهزة محلية — عناوين، هاشتاغات، أوصاف، أفكار) */
ToolRegistry.register('ai-creator-tools', {
  render(c) {
    const ar = I18n.lang === 'ar';
    const kinds = [
      ['titles', ar ? 'عناوين جذابة' : 'Catchy titles'],
      ['hashtags', ar ? 'هاشتاغات' : 'Hashtags'],
      ['product', ar ? 'وصف منتج' : 'Product description'],
      ['bio', ar ? 'نبذة (بايو)' : 'Bio'],
      ['ideas', ar ? 'أفكار محتوى' : 'Content ideas']
    ];
    const ctl = document.createElement('div');
    ctl.className = 'tool-body';
    ctl.innerHTML = `
      <div class="klabel">${ar ? 'قوالب ذكية جاهزة — اكتب موضوعك واختر النوع' : 'Ready smart templates — enter your topic and pick a type'}</div>
      ${Kit.sel('act-kind', ar ? 'النوع' : 'Type', kinds, 'titles')}
      <div id="act-fields"></div>
      ${Kit.btn('act-go', '✨ ' + (ar ? 'توليد' : 'Generate'))}
      <div id="act-res"></div>`;
    c.appendChild(ctl);

    const fields = ctl.querySelector('#act-fields');
    const renderFields = () => {
      const k = Kit.val('act-kind');
      if (k === 'product') {
        fields.innerHTML = Kit.txt('act-a', ar ? 'اسم المنتج' : 'Product name') +
          Kit.area('act-b', ar ? 'المميزات (كل سطر ميزة)' : 'Features (one per line)', 4, '');
      } else if (k === 'bio') {
        fields.innerHTML = Kit.txt('act-a', ar ? 'الاسم' : 'Name') + Kit.txt('act-b', ar ? 'المجال/المهنة' : 'Field/Job');
      } else {
        fields.innerHTML = Kit.txt('act-a', ar ? 'الموضوع / الكلمات المفتاحية' : 'Topic / keywords', '', ar ? 'مثال: الطبخ، العناية بالبشرة' : 'e.g. cooking, skincare');
      }
    };
    ctl.querySelector('#act-kind').addEventListener('change', renderFields);
    renderFields();

    ctl.querySelector('#act-go').onclick = () => {
      const k = Kit.val('act-kind');
      const a = (document.getElementById('act-a') || {}).value || '';
      if (!a.trim()) return Kit.err ? App.toast(ar ? 'أدخل الموضوع' : 'Enter a topic') : null;
      const b = (document.getElementById('act-b') || {}).value || '';
      let out = '';
      if (k === 'titles') out = AiKit.creator.titles(a, ar);
      else if (k === 'hashtags') out = AiKit.creator.hashtags(a);
      else if (k === 'product') out = AiKit.creator.productDesc(a, b, ar);
      else if (k === 'bio') out = AiKit.creator.bio(a, b, ar);
      else out = AiKit.creator.ideas(a, ar);
      const res = ctl.querySelector('#act-res');
      res.innerHTML = `
        <div class="kout glass">
          <textarea class="input" id="act-out" rows="8" dir="auto"></textarea>
          <div class="krow" style="margin-top:8px">${Kit.btn('act-copy', '📋 ' + (ar ? 'نسخ' : 'Copy'), 'ghost')}</div>
        </div>`;
      res.querySelector('#act-out').value = out;
      res.querySelector('#act-copy').onclick = () => { navigator.clipboard.writeText(out); App.toast('✓'); };
    };
  }
});
