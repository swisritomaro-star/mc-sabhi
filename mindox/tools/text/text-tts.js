/* MINDOX - تحويل النص إلى كلام (أصوات الجهاز) */
ToolRegistry.register('text-tts', {
  render(c) {
    const ar = I18n.lang === 'ar';
    if (!('speechSynthesis' in window)) {
      c.innerHTML = `<div class="kout glass"><div class="kerr">⚠️ ${I18n.t('no_support')}</div></div>`;
      return;
    }
    c.innerHTML = `
      ${Kit.area('tt-t', ar ? 'النص' : 'Text', 6, ar ? 'اكتب ما تريد سماعه…' : 'Type something to hear…')}
      ${Kit.sel('tt-v', ar ? 'الصوت' : 'Voice', [['', ar ? 'تلقائي' : 'Auto']])}
      <div class="kgrid2">
        ${Kit.num('tt-r', ar ? 'السرعة (0.5 – 2)' : 'Rate (0.5–2)', '1', 'step="0.1" min="0.5" max="2"')}
        ${Kit.num('tt-p', ar ? 'الطبقة (0.5 – 2)' : 'Pitch (0.5–2)', '1', 'step="0.1" min="0.5" max="2"')}
      </div>
      <div class="krow">${Kit.btn('tt-play', '▶ ' + (ar ? 'استماع' : 'Speak'))}${Kit.btn('tt-stop', '⏹ ' + (ar ? 'إيقاف' : 'Stop'), 'ghost')}</div>`;
    const sel = document.getElementById('tt-v');
    const loadVoices = () => {
      const vs = speechSynthesis.getVoices();
      sel.innerHTML = `<option value="">${ar ? 'تلقائي' : 'Auto'}</option>` +
        vs.map((v, i) => `<option value="${i}">${v.name} (${v.lang})</option>`).join('');
    };
    loadVoices();
    speechSynthesis.onvoiceschanged = loadVoices;
    document.getElementById('tt-play').onclick = () => {
      const t = Kit.val('tt-t').trim();
      if (!t) return;
      speechSynthesis.cancel();
      const u = new SpeechSynthesisUtterance(t);
      const vs = speechSynthesis.getVoices();
      const vi = Kit.val('tt-v');
      if (vi !== '' && vs[+vi]) u.voice = vs[+vi];
      else u.lang = /[\u0600-\u06FF]/.test(t) ? 'ar-SA' : I18n.lang === 'fr' ? 'fr-FR' : 'en-US';
      u.rate = Math.min(2, Math.max(0.5, Kit.numVal('tt-r') || 1));
      u.pitch = Math.min(2, Math.max(0.5, Kit.numVal('tt-p') || 1));
      speechSynthesis.speak(u);
    };
    document.getElementById('tt-stop').onclick = () => speechSynthesis.cancel();
  }
});
