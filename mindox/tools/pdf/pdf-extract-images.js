/* MINDOX - استخراج الصور المضمّنة من PDF */
ToolRegistry.register('pdf-extract-images', {
  render(c) {
    const ar = I18n.lang === 'ar';
    let file = null;
    c.innerHTML = `
      ${Kit.btn('ei-pick', '📄 ' + (ar ? 'اختيار PDF' : 'Pick a PDF'))}
      <div id="ei-info"></div>
      ${Kit.btn('ei-go', '🖼 ' + (ar ? 'استخراج الصور' : 'Extract images'))}
      <div id="ei-prog"></div><div id="ei-res"></div>`;
    document.getElementById('ei-pick').onclick = async () => {
      const f = await PdfKit.pickPdf();
      if (!f.length) return;
      file = f[0];
      document.getElementById('ei-info').innerHTML = `<div class="kstat"><span>${Kit.esc(file.name)}</span><b>${Kit.fmtBytes(file.size)}</b></div>`;
    };
    document.getElementById('ei-go').onclick = async () => {
      if (!file) return App.toast(ar ? 'اختر ملفاً أولاً' : 'Pick a PDF first');
      const prog = document.getElementById('ei-prog');
      try {
        const bytes = await file.arrayBuffer();
        const doc = await PDFLib.PDFDocument.load(bytes, { ignoreEncryption: true });
        const { PDFRawStream, PDFName, PDFNumber, PDFHexString, PDFString } = PDFLib;
        const zip = new JSZip();
        let n = 0, skipped = 0;
        for (const [ref, obj] of doc.context.enumerateIndirectObjects()) {
          if (!(obj instanceof PDFRawStream)) continue;
          const subtype = obj.dict.get(PDFName.of('Subtype'));
          if (!subtype || subtype.toString() !== '/Image') continue;
          const filter = obj.dict.get(PDFName.of('Filter'));
          const fname = filter ? filter.toString() : '';
          const data = obj.contents;
          if (fname === '/DCTDecode') {
            n++;
            zip.file(`image-${n}.jpg`, data);
          } else if (fname === '/JPXDecode') {
            n++;
            zip.file(`image-${n}.jp2`, data);
          } else if (fname === '/FlateDecode' || fname === '') {
            /* raw/flate RGB 8bpc → PNG عبر canvas */
            try {
              const w = obj.dict.get(PDFName.of('Width')).numberValue;
              const h = obj.dict.get(PDFName.of('Height')).numberValue;
              const cs = obj.dict.get(PDFName.of('ColorSpace'));
              if (!cs || cs.toString() !== '/DeviceRGB') { skipped++; continue; }
              const ds = new DecompressionStream('deflate');
              const inflated = new Uint8Array(await new Response(
                new Blob([data]).stream().pipeThrough(ds)).arrayBuffer());
              if (inflated.length !== w * h * 3) { skipped++; continue; }
              const cv = document.createElement('canvas');
              cv.width = w; cv.height = h;
              const ctx = cv.getContext('2d');
              const id = ctx.createImageData(w, h);
              for (let i = 0, j = 0; i < inflated.length; i += 3, j += 4) {
                id.data[j] = inflated[i]; id.data[j + 1] = inflated[i + 1]; id.data[j + 2] = inflated[i + 2]; id.data[j + 3] = 255;
              }
              ctx.putImageData(id, 0, 0);
              n++;
              zip.file(`image-${n}.png`, await Kit.canvasToBlob(cv, 'image/png'));
            } catch (e) { skipped++; }
          } else skipped++;
        }
        prog.innerHTML = '';
        if (!n) {
          return Kit.err('ei-res', ar
            ? `لم تُوجد صور قابلة للاستخراج${skipped ? ` (${skipped} بصيغة غير مدعومة)` : ''}`
            : `No extractable images${skipped ? ` (${skipped} unsupported)` : ''}`);
        }
        const blob = await zip.generateAsync({ type: 'blob' });
        Kit.download(blob, PdfKit.base(file.name) + '-images.zip');
        Kit.showOut('ei-res', `<div class="kstat"><span>${ar ? 'استُخرجت' : 'Extracted'}</span><b>${n}</b></div>
          ${skipped ? `<div class="kstat"><span>${ar ? 'تجاوز (صيغة غير مدعومة)' : 'Skipped (unsupported)'}</span><b>${skipped}</b></div>` : ''}`);
      } catch (e) { prog.innerHTML = ''; Kit.err('ei-res', (ar ? 'فشل: ' : 'Failed: ') + e.message); }
    };
  }
});
