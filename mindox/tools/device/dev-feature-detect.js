/* MINDOX - كشف ميزات المتصفح */
ToolRegistry.register('dev-feature-detect', {
  render(c) {
    const ar = I18n.lang === 'ar';
    const ctl = document.createElement('div');
    ctl.className = 'tool-body';
    ctl.innerHTML = `${Kit.btn('dfd-go', I18n.t('run'))}<div id="dfd-res"></div>`;
    c.appendChild(ctl);
    ctl.querySelector('#dfd-go').onclick = () => {
      const t = [];
      const has = (name, cond) => t.push([name, !!cond]);
      has('Service Worker', 'serviceWorker' in navigator);
      has('WebAssembly', typeof WebAssembly !== 'undefined');
      has('WebGL', (() => { try { return !!document.createElement('canvas').getContext('webgl'); } catch (e) { return false; } })());
      has('WebGL2', (() => { try { return !!document.createElement('canvas').getContext('webgl2'); } catch (e) { return false; } })());
      has('WebRTC', typeof RTCPeerConnection !== 'undefined');
      has('WebSocket', typeof WebSocket !== 'undefined');
      has('Web Crypto', !!(crypto && crypto.subtle));
      has('Web Audio', typeof AudioContext !== 'undefined' || typeof webkitAudioContext !== 'undefined');
      has('MediaRecorder', typeof MediaRecorder !== 'undefined');
      has('Geolocation', 'geolocation' in navigator);
      has('Notifications', 'Notification' in window);
      has('Web Share', !!navigator.share);
      has('Clipboard', !!(navigator.clipboard && navigator.clipboard.writeText));
      has('Fullscreen', !!document.documentElement.requestFullscreen);
      has('Vibration', 'vibrate' in navigator);
      has('Battery API', !!navigator.getBattery);
      has('Bluetooth', !!navigator.bluetooth);
      has('USB', !!navigator.usb);
      has('NFC', 'NDEFReader' in window);
      has('Web Serial', !!navigator.serial);
      has('File System Access', !!window.showOpenFilePicker);
      has('Wake Lock', !!navigator.wakeLock);
      has('IndexedDB', !!window.indexedDB);
      has('OffscreenCanvas', typeof OffscreenCanvas !== 'undefined');
      has('Web Workers', typeof Worker !== 'undefined');
      has('Touch', 'ontouchstart' in window);
      const okN = t.filter(x => x[1]).length;
      Kit.showOut('dfd-res', `<div class="kout glass">
        <div class="kstat"><span>${ar ? 'المدعوم' : 'Supported'}</span><b>${okN}/${t.length}</b></div>` +
        t.map(([k, v]) => `<div class="kstat"><span>${k}</span><b style="color:${v ? '#4ade80' : '#f87171'}">${v ? '✓' : '✗'}</b></div>`).join('') + `</div>`);
    };
  }
});
