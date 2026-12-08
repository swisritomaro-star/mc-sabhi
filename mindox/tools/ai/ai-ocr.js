/* MINDOX - استخراج النص من الصور OCR (محلي تماماً: tesseract مدمج، عربي+إنجليزي) */
ToolRegistry.register('ai-ocr', {
  render(c) {
    const ar = I18n.lang === 'ar';
    const ctl = document.createElement('div');
    ctl.className = 'tool-body';
    ctl.innerHTML = `
      <div class="klabel">${ar ? 'اللغة' : 'Language'}</div>
      ${Kit.sel('aocr-lang', '', [['ara', ar ? 'العربية' : 'Arabic'], ['eng', ar ? 'الإنجليزية' : 'English'], ['ara+eng', ar ? 'العربية + الإنجليزية' : 'Arabic + English']], ar ? 'ara' : 'eng')}
      <div id="aocr-zone"></div>
      <div class="kprog" id="aocr-prog" hidden><i style="width:0%"></i></div>
      <div id="aocr-res"></div>`;
    c.appendChild(ctl);
    const zone = ctl.querySelector('#aocr-zone');
    ImgKit.picker(zone, { multiple: true, onload: async imgs => {
      const res = ctl.querySelector('#aocr-res');
      const prog = ctl.querySelector('#aocr-prog');
      const bar = prog.querySelector('i');
      res.innerHTML = '';
      prog.hidden = false;
      const gen = Kit.navGen;
      const langs = ctl.querySelector('#aocr-lang').value;
      let all = [];
      try {
        for (let k = 0; k < imgs.length; k++) {
          if (gen !== Kit.navGen || !ctl.isConnected) return;
          bar.style.width = '0%';
          const data = await AiKit.ocr(imgs[k].url, langs, p => { bar.style.width = p + '%'; });
          all.push({ name: imgs[k].file.name, text: data.text.trim(), conf: Math.round(data.confidence) });
        }
        if (gen !== Kit.navGen || !ctl.isConnected) return;
        prog.hidden = true;
        const full = all.map(x => x.text).join('\n\n');
        res.innerHTML = `
          ${all.map(x => `<div class="kout glass"><div class="kstat"><span>${Kit.esc(x.name)}</span><b>${ar ? 'دقة' : 'conf'} ${x.conf}%</b></div></div>`).join('')}
          <div class="kout glass">
            <textarea class="input" id="aocr-text" rows="8" dir="auto"></textarea>
            <div class="krow" style="margin-top:8px">
              ${Kit.btn('aocr-copy', '📋 ' + (ar ? 'نسخ' : 'Copy'), 'ghost')}
              ${Kit.btn('aocr-dl', '⬇ ' + (ar ? 'تنزيل .txt' : 'Download .txt'))}
            </div>
          </div>`;
        res.querySelector('#aocr-text').value = full;
        res.querySelector('#aocr-copy').onclick = () => { navigator.clipboard.writeText(res.querySelector('#aocr-text').value); App.toast('✓'); };
        res.querySelector('#aocr-dl').onclick = () => Kit.download(new Blob([res.querySelector('#aocr-text').value], { type: 'text/plain;charset=utf-8' }), 'mindox-ocr.txt');
      } catch (e) {
        if (ctl.isConnected) { prog.hidden = true; res.innerHTML = `<div class="kout glass"><div class="kerr">⚠️ ${Kit.esc(e.message)}</div></div>`; }
      }
    }});
  }
});
