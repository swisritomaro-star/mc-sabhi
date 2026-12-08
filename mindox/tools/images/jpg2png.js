/* MINDOX - تحويل JPG إلى PNG */
ToolRegistry.register('jpg2png', {
  render(c) {
    ImgKit.picker(c, { onload: async imgs => {
      const res = document.createElement('div');
      c.appendChild(res);
      res.appendChild(await ImgKit.convert(imgs[0].file, imgs[0].img, 'image/png'));
    }});
  }
});
