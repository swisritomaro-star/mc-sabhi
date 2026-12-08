/* MINDOX - استخراج الصوت من الفيديو (مرادف لأداة video2audio) */
ToolRegistry.register('video-extract-audio', {
  render(c) {
    if (window.Video2AudioTool) return window.Video2AudioTool.render(c);
    const s = document.createElement('script');
    s.src = 'tools/video/video2audio.js';
    s.onload = () => window.Video2AudioTool.render(c);
    document.head.appendChild(s);
  }
});
