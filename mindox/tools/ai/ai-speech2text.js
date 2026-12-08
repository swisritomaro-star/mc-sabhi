/* MINDOX - تحويل الكلام إلى نص: (1) Web Speech API المجانية، (2) Whisper Tiny محلي ~39MB بموافقة */
ToolRegistry.register('ai-speech2text', {
  render(c) {
    const ar = I18n.lang === 'ar';
    const SR = window.SpeechRecognition || window.webkitSpeechRecognition;
    const M = AiKit.MODELS.find(m => m.id === 'whisper-tiny');
    const ctl = document.createElement('div');
    ctl.className = 'tool-body';
    ctl.innerHTML = `
      <div class="kout glass">
        <div class="sect-h">${ar ? '1) تسجيل مباشر' : '1) Live recording'}</div>
        ${SR ? `
          ${Kit.sel('s2t-lang', ar ? 'اللغة' : 'Language', [['ar-MA', ar ? 'العربية (المغرب)' : 'Arabic (MA)'], ['ar-SA', ar ? 'العربية (السعودية)' : 'Arabic (SA)'], ['en-US', 'English (US)'], ['fr-FR', 'Français']], ar ? 'ar-MA' : 'en-US')}
          ${Kit.btn('s2t-rec', '🎙 ' + (ar ? 'بدء التسجيل' : 'Start recording'))}
          <div class="klabel">${ar ? 'يستخدم خدمة التعرف الصوتي في المتصفح (قد يتطلب اتصالاً).' : 'Uses the browser speech recognition service (may need internet).'}</div>
        ` : `<div class="kerr">⚠️ ${ar ? 'التسجيل المباشر غير مدعوم في هذا المتصفح — استخدم الخيار 2' : 'Live recording not supported in this browser — use option 2'}</div>`}
      </div>
      <div class="kout glass" style="margin-top:10px">
        <div class="sect-h">${ar ? '2) ملف صوتي → نص (دون اتصال)' : '2) Audio file → text (offline)'}</div>
        <div class="kstat"><span>${AiKit.modelName(M)}</span><b>~${M.mb} MB</b></div>
        <div id="s2t-file-zone"></div>
        <div class="kprog" id="s2t-prog" hidden><i style="width:0%"></i></div>
      </div>
      <div class="kout glass" style="margin-top:10px" id="s2t-out-box" hidden>
        <textarea class="input" id="s2t-out" rows="6" dir="auto"></textarea>
        <div class="krow" style="margin-top:8px">
          ${Kit.btn('s2t-copy', '📋 ' + (ar ? 'نسخ' : 'Copy'), 'ghost')}
          ${Kit.btn('s2t-dl', '⬇ .txt')}
        </div>
      </div>`;
    c.appendChild(ctl);

    const setOut = txt => {
      const box = ctl.querySelector('#s2t-out-box');
      box.hidden = false;
      ctl.querySelector('#s2t-out').value = txt;
    };
    ctl.querySelector('#s2t-copy').onclick = () => { navigator.clipboard.writeText(ctl.querySelector('#s2t-out').value); App.toast('✓'); };
    ctl.querySelector('#s2t-dl').onclick = () => Kit.download(new Blob([ctl.querySelector('#s2t-out').value], { type: 'text/plain;charset=utf-8' }), 'mindox-speech.txt');

    if (SR) {
      let rec = null, recording = false;
      ctl.querySelector('#s2t-rec').onclick = () => {
        const btn = ctl.querySelector('#s2t-rec');
        if (recording && rec) { rec.stop(); return; }
        rec = new SR();
        rec.lang = ctl.querySelector('#s2t-lang').value;
        rec.interimResults = true;
        rec.continuous = true;
        let final = '';
        rec.onresult = e => {
          let interim = '';
          for (let i = e.resultIndex; i < e.results.length; i++) {
            if (e.results[i].isFinal) final += e.results[i][0].transcript + ' ';
            else interim += e.results[i][0].transcript;
          }
          setOut((final + interim).trim());
        };
        rec.onend = () => { recording = false; btn.textContent = '🎙 ' + (ar ? 'بدء التسجيل' : 'Start recording'); };
        rec.onerror = e => { recording = false; btn.textContent = '🎙 ' + (ar ? 'بدء التسجيل' : 'Start recording'); App.toast('⚠️ ' + e.error); };
        rec.start();
        recording = true;
        btn.textContent = '⏹ ' + (ar ? 'إيقاف' : 'Stop');
        Kit.onTeardown(() => { try { rec.stop(); } catch (e) {} });
      };
    }

    /* ملف صوتي → Whisper */
    const zone = ctl.querySelector('#s2t-file-zone');
    const drop = document.createElement('div');
    drop.className = 'drop';
    drop.textContent = '🎵 ' + (ar ? 'اضغط لاختيار ملف صوتي' : 'Tap to pick an audio file');
    zone.appendChild(drop);
    drop.onclick = async () => {
      const files = await Kit.openFiles('audio/*,video/*');
      if (!files.length) return;
      const gen = Kit.navGen;
      const prog = ctl.querySelector('#s2t-prog');
      const bar = prog.querySelector('i');
      prog.hidden = false;
      bar.style.width = '0%';
      try {
        let pipe = await AiKit.getModel('whisper-tiny');
        if (!pipe) {
          const ok = confirm((ar ? 'يحتاج هذا إلى تنزيل نموذج ~' : 'This needs a one-time model download of ~') + M.mb + 'MB. ' + (ar ? 'متابعة؟' : 'Continue?'));
          if (!ok) { prog.hidden = true; return; }
          pipe = await AiKit.downloadModel('whisper-tiny', p => { bar.style.width = Math.round(p * 0.7) + '%'; });
        }
        if (gen !== Kit.navGen || !ctl.isConnected) return;
        const audio = await AiKit.audioTo16k(files[0]);
        bar.style.width = '75%';
        const out = await pipe(audio, { task: 'transcribe' });
        if (gen !== Kit.navGen || !ctl.isConnected) return;
        bar.style.width = '100%';
        prog.hidden = true;
        setOut((out.text || '').trim());
      } catch (e) {
        if (ctl.isConnected) { prog.hidden = true; App.toast('⚠️ ' + e.message); }
      }
    };
  }
});
