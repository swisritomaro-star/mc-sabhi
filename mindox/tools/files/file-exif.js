/* MINDOX - قراءة بيانات EXIF من صور JPEG */
ToolRegistry.register('file-exif', {
  render(c) {
    const ar = I18n.lang === 'ar';
    c.innerHTML = `${Kit.btn('ex-pick', '📷 ' + (ar ? 'اختيار صورة JPEG' : 'Pick a JPEG'))}<div id="ex-res"></div>`;
    document.getElementById('ex-pick').onclick = async () => {
      const f = await Kit.openFiles('image/jpeg,image/jpg');
      if (!f.length) return;
      const res = document.getElementById('ex-res');
      try {
        const buf = await f[0].arrayBuffer();
        const bytes = new Uint8Array(buf);
        let binary = '';
        for (let i = 0; i < bytes.length; i += 8192) binary += String.fromCharCode.apply(null, bytes.subarray(i, i + 8192));
        const exif = piexif.load(binary);
        const rows = [];
        const NAMES = { Make: ar ? 'الشركة' : 'Make', Model: ar ? 'الموديل' : 'Model', DateTime: ar ? 'التاريخ' : 'Date', ExposureTime: ar ? 'التعريض' : 'Exposure', FNumber: 'F', ISOSpeedRatings: 'ISO', FocalLength: ar ? 'البعد البؤري' : 'Focal', Orientation: ar ? 'الاتجاه' : 'Orientation', Software: ar ? 'البرنامج' : 'Software', XResolution: 'X-Res', YResolution: 'Y-Res' };
        for (const ifd of ['0th', 'Exif']) {
          for (const tag in exif[ifd]) {
            const name = piexif.TAGS[ifd][tag] ? piexif.TAGS[ifd][tag].name : tag;
            let v = exif[ifd][tag];
            if (Array.isArray(v) && v.length === 2 && typeof v[0] === 'number') v = v[1] ? (v[0] / v[1]).toFixed(3) : v[0];
            if (typeof v === 'object') continue;
            rows.push([NAMES[name] || name, String(v)]);
          }
        }
        if (exif.GPS && exif.GPS[piexif.GPSIFD.GPSLatitude]) {
          const dms = exif.GPS[piexif.GPSIFD.GPSLatitude], ref = exif.GPS[piexif.GPSIFD.GPSLatitudeRef];
          const lat = (dms[0][0]/dms[0][1] + dms[1][0]/dms[1][1]/60 + dms[2][0]/dms[2][1]/3600) * (ref === 'S' ? -1 : 1);
          const dms2 = exif.GPS[piexif.GPSIFD.GPSLongitude], ref2 = exif.GPS[piexif.GPSIFD.GPSLongitudeRef];
          const lon = (dms2[0][0]/dms2[0][1] + dms2[1][0]/dms2[1][1]/60 + dms2[2][0]/dms2[2][1]/3600) * (ref2 === 'W' ? -1 : 1);
          rows.push(['GPS', `${lat.toFixed(5)}, ${lon.toFixed(5)}`]);
        }
        if (!rows.length) { res.innerHTML = `<div class="kout glass"><div class="kerr">${ar ? 'لا بيانات EXIF في هذه الصورة' : 'No EXIF data'}</div></div>`; return; }
        res.innerHTML = `<div class="kout glass"><table class="ktable">${rows.map(([k, v]) =>
          `<tr><td>${Kit.esc(k)}</td><td dir="ltr" style="text-align:end">${Kit.esc(v)}</td></tr>`).join('')}</table></div>`;
      } catch (e) {
        res.innerHTML = `<div class="kout glass"><div class="kerr">${ar ? 'تعذّرت القراءة (ليست JPEG بEXIF؟)' : 'Could not read EXIF (not a JPEG?)'}</div></div>`;
      }
    };
  }
});
