/* MINDOX - تحويل الصور إلى WebP */
ToolRegistry.register('to-webp', {
  render(c) {
    ImgKit.picker(c, { onload: async imgs => {
      const res = document.createElement('div');
      c.appendChild(res);
      res.appendChild(await ImgKit.convert(imgs[0].file, imgs[0].img, 'image/webp', 0.85));
    }});
  }
});
