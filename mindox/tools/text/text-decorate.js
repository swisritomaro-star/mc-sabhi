/* MINDOX - زخرفة النصوص (خرائط يونيكود) */
ToolRegistry.register('text-decorate', {
  render(c) {
    const ar = I18n.lang === 'ar';
    const maps = {
      '𝐁𝐨𝐥𝐝': s => mapLetters(s, c => shift(c, 0x1D400, 0x1D41A, 0x1D7CE)),
      '𝘐𝘵𝘢𝘭𝘪𝘤': s => mapLetters(s, c => shift(c, 0x1D434, 0x1D44E, null)),
      '𝙼𝚘𝚗𝚘': s => mapLetters(s, c => shift(c, 0x1D670, 0x1D68A, 0x1D7F6)),
      'Ⓒⓘⓡⓒⓛⓔ': s => mapLetters(s, c => /[A-Z]/.test(c) ? String.fromCodePoint(0x24B6 + c.charCodeAt(0) - 65) : /[a-z]/.test(c) ? String.fromCodePoint(0x24D0 + c.charCodeAt(0) - 97) : /[0-9]/.test(c) ? String.fromCodePoint(0x2460 + c.charCodeAt(0) - 49) : c),
      'Ｆｕｌｌ': s => mapLetters(s, c => /[!-~]/.test(c) ? String.fromCodePoint(c.charCodeAt(0) + 0xFEE0) : c),
      '★ نجوم ★': s => `★彡 ${s} 彡★`,
      '◣ إطار ◢': s => `◣◢◤◣\n${s}\n◢◤◣◢`,
      '♡ قلوب ♡': s => `♡ ${[...s].join(' ♡ ')} ♡`
    };
    function shift(c, A, a, d) {
      if (/[A-Z]/.test(c) && A) return String.fromCodePoint(A + c.charCodeAt(0) - 65);
      if (/[a-z]/.test(c) && a) return String.fromCodePoint(a + c.charCodeAt(0) - 97);
      if (/[0-9]/.test(c) && d) return String.fromCodePoint(d + c.charCodeAt(0) - 48);
      return c;
    }
    function mapLetters(s, f) { return [...s].map(f).join(''); }
    c.innerHTML = `
      ${Kit.area('dc-t', ar ? 'النص' : 'Text', 4)}
      <div id="dc-styles" style="display:flex;flex-direction:column;gap:8px"></div>`;
    const box = document.getElementById('dc-styles');
    const renderAll = () => {
      const t = Kit.val('dc-t') || (ar ? 'اكتب شيئاً' : 'Type something');
      box.innerHTML = '';
      Object.entries(maps).forEach(([name, fn]) => {
        const out = fn(t);
        const row = document.createElement('div');
        row.className = 'kout glass';
        row.innerHTML = `<div dir="auto" style="font-size:17px">${Kit.esc(out)}</div>`;
        row.style.cursor = 'pointer';
        row.title = ar ? 'اضغط للنسخ' : 'Tap to copy';
        row.onclick = () => Kit.copyText(out);
        box.appendChild(row);
      });
    };
    document.getElementById('dc-t').addEventListener('input', renderAll);
    renderAll();
  }
});
