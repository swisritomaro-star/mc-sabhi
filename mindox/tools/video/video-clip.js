/* MINDOX - قصّ مقطع (مرادف لأداة قص الفيديو video-cut) */
ToolRegistry.register('video-clip', {
  render(c) {
    if (window.VideoCutTool) return window.VideoCutTool.render(c);
    const s = document.createElement('script');
    s.src = 'tools/video/video-cut.js';
    s.onload = () => window.VideoCutTool.render(c);
    document.head.appendChild(s);
  }
});
