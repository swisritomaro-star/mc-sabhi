/* MINDOX - تحويل PNG إلى JPG */
ToolRegistry.register('png2jpg', {
  render(c) {
    let cur = null;
    ImgKit.picker(c, { onload: async imgs => {
      cur = imgs[0];
      const res = document.createElement('div');
      c.appendChild(res);
      res.innerHTML = '';
      res.appendChild(await ImgKit.convert(cur.file, cur.img, 'image/jpeg', 0.92));
    }});
  }
});
