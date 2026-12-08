/* MINDOX - تصميم بطاقة أعمال وتنزيلها PNG */
ToolRegistry.register('biz-business-card', {
  render(c) {
    const ar = I18n.lang === 'ar';
    const ctl = document.createElement('div');
    ctl.className = 'tool-body';
    ctl.innerHTML = `
      ${Kit.txt('bbc-n', ar ? 'الاسم' : 'Name', ar ? 'عبد الرحمان صبحي' : 'Abderrahmane Sabhi')}
      ${Kit.txt('bbc-t', ar ? 'المسمى' : 'Title', ar ? 'صانع محتوى' : 'Content creator')}
      ${Kit.txt('bbc-p', ar ? 'الهاتف' : 'Phone', '', 'dir="ltr"')}
      ${Kit.txt('bbc-e', ar ? 'البريد / الموقع' : 'Email / site', '', 'dir="ltr"')}
      <div class="kgrid2">
        ${Kit.field(ar ? 'الخلفية' : 'Background', '<input type="color" id="bbc-bg" value="#0b1220" style="width:100%;height:40px;border:none;background:none">')}
        ${Kit.field(ar ? 'اللون' : 'Accent', '<input type="color" id="bbc-ac" value="#38bdf8" style="width:100%;height:40px;border:none;background:none">')}
      </div>
      <div id="bbc-prev" style="text-align:center;margin:12px 0"></div>
      <div class="krow">${Kit.btn('bbc-dl', '⬇ PNG')}</div>`;
    c.appendChild(ctl);
    let cv = null;
    const draw = () => {
      cv = document.createElement('canvas');
      cv.width = 1050; cv.height = 600;
      const x = cv.getContext('2d');
      x.fillStyle = Kit.val('bbc-bg'); x.fillRect(0, 0, 1050, 600);
      x.fillStyle = Kit.val('bbc-ac'); x.fillRect(0, 560, 1050, 40);
      x.fillRect(0, 0, 1050, 12);
      x.textAlign = 'center';
      x.fillStyle = Kit.val('bbc-ac');
      x.font = 'bold 64px Cairo, sans-serif';
      x.fillText(Kit.val('bbc-n') || ' ', 525, 240);
      x.fillStyle = '#e2e8f0';
      x.font = '34px Cairo, sans-serif';
      x.fillText(Kit.val('bbc-t') || ' ', 525, 320);
      x.font = '28px Cairo, sans-serif';
      const p = Kit.val('bbc-p'), e = Kit.val('bbc-e');
      if (p) x.fillText(p, 525, 420);
      if (e) x.fillText(e, 525, 470);
      const prev = ctl.querySelector('#bbc-prev');
      prev.innerHTML = '';
      cv.style.maxWidth = '100%'; cv.style.borderRadius = '12px';
      prev.appendChild(cv);
    };
    ctl.querySelectorAll('input').forEach(el => el.addEventListener('input', draw));
    ctl.querySelector('#bbc-dl').onclick = async () => {
      const blob = await new Promise(r => cv.toBlob(r, 'image/png'));
      Kit.download(blob, 'business-card.png');
    };
    draw();
  }
});
