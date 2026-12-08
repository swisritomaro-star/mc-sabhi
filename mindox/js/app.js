/* MINDOX - app.js : vues, thème, rendu (Phase 1) */

const App = {
  version: '1.6.0',
  build: 'Phase 1',

  init() {
    MindoxStorage.get('theme') || MindoxStorage.set('theme', 'dark');
    MindoxStorage.get('accent') || MindoxStorage.set('accent', 'blue');
    I18n.init();
    this.applyTheme();
    MindoxDB.open().catch(() => {});
    this.registerRoutes();
    this.buildNav();
    window.addEventListener('hashchange', () => this.closeSheet());
    document.addEventListener('pointerdown', e => {
      if (e.target.closest('.btn,.fav,.calc-key,.segbtn,.drop,.bnav button,.page-link')) Kit.buzz(6);
    }, { passive: true });
    Nav.start();
    if ('serviceWorker' in navigator && location.protocol.startsWith('http')) {
      navigator.serviceWorker.register('service-worker.js').catch(() => {});
      /* عند تحديث الـ SW أعد التحميل مرة واحدة حتى لا تمتزج نسخة قديمة بجديدة */
      let reloaded = false;
      const hadController = !!navigator.serviceWorker.controller;
      navigator.serviceWorker.addEventListener('controllerchange', () => {
        if (!hadController) return; /* أول تثبيت — لا إعادة تحميل */
        if (reloaded) return;
        reloaded = true;
        location.reload();
      });
    }
  },

  applyTheme() {
    document.documentElement.dataset.theme = MindoxStorage.get('theme');
    document.documentElement.dataset.accent = MindoxStorage.get('accent');
  },

  buildNav() {
    const nav = document.getElementById('bnav');
    const IC = {
      home: '<svg viewBox="0 0 24 24"><path d="M3 10.5 12 3l9 7.5"/><path d="M5 9.5V21h5v-6h4v6h5V9.5"/></svg>',
      sections: '<svg viewBox="0 0 24 24"><rect x="3.5" y="3.5" width="7" height="7" rx="2"/><rect x="13.5" y="3.5" width="7" height="7" rx="2"/><rect x="3.5" y="13.5" width="7" height="7" rx="2"/><rect x="13.5" y="13.5" width="7" height="7" rx="2"/></svg>',
      search: '<svg viewBox="0 0 24 24"><circle cx="11" cy="11" r="7"/><path d="m20.5 20.5-4.8-4.8"/></svg>',
      history: '<svg viewBox="0 0 24 24"><path d="M3.5 12a8.5 8.5 0 1 1 2.5 6"/><path d="M3.5 12H1.8m1.7 0 1.9-2M3.5 12l1.9 2"/><path d="M12 7.5V12l3 2"/></svg>',
      pages: '<svg viewBox="0 0 24 24"><circle cx="12" cy="8" r="4"/><path d="M4.5 20.5c1.4-3.6 4.2-5.5 7.5-5.5s6.1 1.9 7.5 5.5"/></svg>',
      settings: '<svg viewBox="0 0 24 24"><circle cx="12" cy="12" r="3.2"/><path d="M19 12a7 7 0 0 0-.14-1.4l2-1.55-2-3.46-2.35.94a7 7 0 0 0-2.42-1.4L13.7 2.6h-3.4l-.4 2.53a7 7 0 0 0-2.42 1.4l-2.35-.94-2 3.46 2 1.55A7 7 0 0 0 5 12c0 .48.05.94.14 1.4l-2 1.55 2 3.46 2.35-.94a7 7 0 0 0 2.42 1.4l.39 2.53h3.4l.4-2.53a7 7 0 0 0 2.42-1.4l2.35.94 2-3.46-2-1.55c.09-.46.14-.92.14-1.4Z"/></svg>'
    };
    const items = [
      ['home', 'nav_home'], ['sections', 'nav_sections'],
      ['search', 'nav_search'], ['history', 'nav_history'],
      ['pages', 'nav_pages'], ['settings', 'nav_settings']
    ];
    nav.innerHTML = items.map(([r, k]) =>
      `<button data-route="${r}" onclick="Nav.go('${r}')"><span class="bic">${IC[r]}</span><span class="blab" data-i18n="${k}"></span></button>`
    ).join('');
  },

  /* صفحاتي + قناتي + المطوّر */
  renderPages(v) {
    const P = typeof MINDOX_PAGES !== 'undefined' ? MINDOX_PAGES : { links: [] };
    const fb = P.links.filter(l => l.type === 'facebook');
    const yt = P.links.filter(l => l.type === 'youtube');
    const ICONS = {
      facebook: '<svg viewBox="0 0 24 24"><path d="M13.5 21v-7h2.4l.4-3h-2.8V9.1c0-.9.3-1.5 1.6-1.5h1.3V4.9c-.6-.1-1.4-.2-2.2-.2-2.2 0-3.7 1.3-3.7 3.8V11H8v3h2.5v7h3Z"/></svg>',
      youtube: '<svg viewBox="0 0 24 24"><path d="M21.6 7.2a2.6 2.6 0 0 0-1.8-1.9C18.2 5 12 5 12 5s-6.2 0-7.8.3A2.6 2.6 0 0 0 2.4 7.2 27.4 27.4 0 0 0 2 12c0 1.6.1 3.2.4 4.8a2.6 2.6 0 0 0 1.8 1.9c1.6.3 7.8.3 7.8.3s6.2 0 7.8-.3a2.6 2.6 0 0 0 1.8-1.9c.3-1.6.4-3.2.4-4.8s-.1-3.2-.4-4.8ZM10 15.2V8.8L15.5 12 10 15.2Z"/></svg>',
      link: '<svg viewBox="0 0 24 24" fill="none" stroke="#fff" stroke-width="2"><path d="M10 14a5 5 0 0 0 7.1 0l3-3a5 5 0 0 0-7.1-7.1l-1.5 1.5"/><path d="M14 10a5 5 0 0 0-7.1 0l-3 3a5 5 0 0 0 7.1 7.1l1.5-1.5"/></svg>'
    };
    const BG = { facebook: '#1877f2', youtube: '#ff0033', link: '#64748b' };
    const linkRow = l => `
      <a class="page-link" href="${l.url}" target="_blank" rel="noopener">
        <span class="plic" style="background:${BG[l.type] || BG.link}">${ICONS[l.type] || ICONS.link}</span>
        <span class="plt"><b>${this.esc(l.title)}</b><span>${this.esc(l.url)}</span></span>
        <span style="color:var(--text-dim)">↗</span>
      </a>`;
    v.innerHTML = `
      ${this.header('nav_pages')}
      <div class="page-card glass">
        <h3>📄 ${I18n.t('pages_mine')}</h3>
        <p>${I18n.t('pages_mine_desc')}</p>
        ${fb.map(linkRow).join('') || `<p>${I18n.t('pages_none')}</p>`}
      </div>
      <div class="page-card glass">
        <h3>▶️ ${I18n.t('pages_channel')}</h3>
        <p>${I18n.t('pages_channel_desc')}</p>
        ${yt.map(linkRow).join('') || `<p>${I18n.t('pages_none')}</p>`}
      </div>
      <div class="page-card glass">
        <h3>👨‍💻 ${I18n.t('pages_dev')}</h3>
        <div class="dev-avatar">A</div>
        <div class="dev-sign">${this.esc(P.signature || 'عبد الرحمان صبحي')}
          <small>${this.esc(P.signature_en || 'Abderrahmane Sabhi')}</small>
        </div>
        <p style="margin-top:10px">${I18n.t('pages_dev_desc')}</p>
      </div>`;
  },

  i18nStatic(root) {
    (root || document).querySelectorAll('[data-i18n]').forEach(el => {
      el.textContent = I18n.t(el.dataset.i18n);
    });
    (root || document).querySelectorAll('[data-i18n-ph]').forEach(el => {
      el.placeholder = I18n.t(el.dataset.i18nPh);
    });
  },

  registerRoutes() {
    Nav.register('home', (v) => this.renderHome(v));
    Nav.register('sections', (v) => this.renderSections(v));
    Nav.register('section', (v, id) => this.renderSection(v, id));
    Nav.register('search', (v) => this.renderSearch(v));
    Nav.register('history', (v) => this.renderHistory(v));
    Nav.register('settings', (v) => this.renderSettings(v));
    Nav.register('tool', (v, id) => this.renderToolPage(v, id));
    Nav.register('pages', (v) => this.renderPages(v));
  },

  esc(s) { const d = document.createElement('div'); d.textContent = s; return d.innerHTML; },

  toolCard(t, opts) {
    const fav = MindoxStorage.isFav(t.id);
    return `<div class="tool glass" data-tool="${t.id}" data-sec="${t.section.id}">
      <div class="ticon" style="--hue:${t.section.hue}">${t.section.icon}</div>
      <div class="tbody">
        <div class="tname">${this.esc(I18n.toolName(t.id))}</div>
        <div class="tmeta">${this.esc(I18n.sectionName(t.section.id))} · ${typeof IMPLEMENTED !== 'undefined' && IMPLEMENTED.includes(t.id) ? I18n.t('implemented') + ' ✓' : I18n.t('phase_planned') + ' ' + t.phase}</div>
      </div>
      <button class="fav ${fav ? 'on' : ''}" data-fav="${t.id}" title="${I18n.t(fav ? 'favorite_remove' : 'favorite_add')}">${fav ? '★' : '☆'}</button>
    </div>`;
  },

  bindToolCards(root) {
    root.querySelectorAll('.tool').forEach(el => {
      el.addEventListener('click', (e) => {
        if (e.target.closest('.fav')) return;
        this.openToolSheet(el.dataset.tool);
      });
    });
    root.querySelectorAll('.fav').forEach(b => {
      b.addEventListener('click', (e) => {
        e.stopPropagation();
        const on = MindoxStorage.toggleFav(b.dataset.fav);
        b.classList.toggle('on', on);
        b.textContent = on ? '★' : '☆';
        b.title = I18n.t(on ? 'favorite_remove' : 'favorite_add');
      });
    });
  },

  openToolSheet(id) {
    const t = MindoxSearch.find(id);
    if (!t) return;
    MindoxStorage.logUse(id);
    const fav = MindoxStorage.isFav(id);
    const sheet = document.getElementById('sheet');
    sheet.innerHTML = `<div class="sheet-back" id="sheetBack"></div>
      <div class="sheet-card glass-strong">
        <div class="sheet-icon" style="--hue:${t.section.hue}">${t.section.icon}</div>
        <h2>${this.esc(I18n.toolName(id))}</h2>
        <div class="sheet-sec" onclick="App.closeSheet();Nav.go('section/${t.section.id}')">${this.esc(I18n.sectionName(t.section.id))} →</div>
        ${typeof IMPLEMENTED !== 'undefined' && IMPLEMENTED.includes(id)
          ? `<div class="phase-badge ready">${I18n.t('implemented')} ✓</div>
             <div class="sheet-actions">
               <button class="btn" id="sheetOpen">▶ ${I18n.t('open_tool')}</button>
               <button class="btn" id="sheetFav">${fav ? '★ ' : '☆ '}${I18n.t(fav ? 'favorite_remove' : 'favorite_add')}</button>
               <button class="btn ghost" id="sheetClose">${I18n.t('close')}</button>
             </div>`
          : `<div class="phase-badge">${I18n.t('phase_planned')} ${t.phase}</div>
             <p class="sheet-note">${I18n.t('phase_note')}</p>
             <div class="sheet-actions">
               <button class="btn" id="sheetFav">${fav ? '★ ' : '☆ '}${I18n.t(fav ? 'favorite_remove' : 'favorite_add')}</button>
               <button class="btn ghost" id="sheetClose">${I18n.t('close')}</button>
             </div>`}
      </div>`;
    sheet.classList.add('open');
    document.getElementById('sheetBack').onclick = () => this.closeSheet();
    document.getElementById('sheetClose').onclick = () => this.closeSheet();
    const openBtn = document.getElementById('sheetOpen');
    if (openBtn) openBtn.onclick = () => { this.closeSheet(); Nav.go('tool/' + id); };
    document.getElementById('sheetFav').onclick = (e) => {
      const on = MindoxStorage.toggleFav(id);
      e.target.textContent = (on ? '★ ' : '☆ ') + I18n.t(on ? 'favorite_remove' : 'favorite_add');
    };
  },
  closeSheet() {
    const s = document.getElementById('sheet');
    s.classList.remove('open');
    s.innerHTML = '';
  },

  header(titleKey, backTo) {
    return `<div class="page-head">
      ${backTo ? `<button class="hback" onclick="Nav.go('${backTo}')">←</button>` : ''}
      <h1>${I18n.t(titleKey)}</h1>
    </div>`;
  },

  renderHome(v) {
    const favs = MindoxStorage.getFavs().map(id => MindoxSearch.find(id)).filter(Boolean);
    const recent = [...new Set(MindoxStorage.getHistory().map(h => h.tool))]
      .slice(0, 6).map(id => MindoxSearch.find(id)).filter(Boolean);
    const used = MindoxStorage.mostUsed(6).map(id => MindoxSearch.find(id)).filter(Boolean);
    const totalTools = Object.values(TOOLS).reduce((n, l) => n + l.length, 0);

    v.innerHTML = `
      <div class="hero glass">
        <div class="logo">MIND<span>OX</span></div>
        <p class="tagline">${I18n.t('tagline')}</p>
        <div class="stat">${totalTools}+ ${I18n.t('tools')} · 15 ${I18n.t('home_sections')}</div>
      </div>
      <div class="searchbar glass" onclick="Nav.go('search')">
        <span>🔍</span><span class="shint">${I18n.t('search_hint')}</span>
      </div>
      <div class="services">
        ${['svc_offline|📡', 'svc_private|🔒', 'svc_free|🎁', 'svc_lang|🌍'].map(s => {
          const [k, ic] = s.split('|');
          return `<div class="svc glass"><span class="svc-ic">${ic}</span>${I18n.t(k)}</div>`;
        }).join('')}
      </div>
      ${used.length ? `<h2 class="sect-h">${I18n.t('home_most_used')}</h2>
        <div class="tlist">${used.map(t => this.toolCard(t)).join('')}</div>` : ''}
      ${recent.length ? `<h2 class="sect-h">${I18n.t('home_recent')}</h2>
        <div class="tlist">${recent.map(t => this.toolCard(t)).join('')}</div>` : ''}
      ${favs.length ? `<h2 class="sect-h">${I18n.t('home_favorites')}</h2>
        <div class="tlist">${favs.map(t => this.toolCard(t)).join('')}</div>` : ''}
      <h2 class="sect-h">${I18n.t('home_sections')}</h2>
      <div class="sgrid">
        ${SECTIONS.map(s => `
          <div class="scard glass" onclick="Nav.go('section/${s.id}')" style="--hue:${s.hue}">
            <div class="sic">${s.icon}</div>
            <div class="sname">${this.esc(I18n.sectionName(s.id))}</div>
            <div class="scount">${TOOLS[s.id].length} ${I18n.t('tools_count')}</div>
          </div>`).join('')}
      </div>`;
    this.bindToolCards(v);
  },

  renderSections(v) {
    v.innerHTML = this.header('nav_sections') + `<div class="slist">
      ${SECTIONS.map(s => `
        <div class="srow glass" onclick="Nav.go('section/${s.id}')" style="--hue:${s.hue}">
          <div class="sic">${s.icon}</div>
          <div class="srow-body">
            <div class="sname">${this.esc(I18n.sectionName(s.id))}</div>
            <div class="scount">${TOOLS[s.id].length} ${I18n.t('tools_count')}</div>
          </div>
          <div class="sarrow">←</div>
        </div>`).join('')}
    </div>`;
  },

  renderSection(v, id) {
    const s = SECTIONS.find(x => x.id === id);
    if (!s) return Nav.go('sections');
    const tools = TOOLS[id].map(([tid, phase]) => ({ section: s, id: tid, phase }));
    v.innerHTML = `
      <div class="page-head">
        <button class="hback" onclick="Nav.go('sections')">←</button>
        <div class="sic big" style="--hue:${s.hue}">${s.icon}</div>
        <h1>${this.esc(I18n.sectionName(id))}</h1>
      </div>
      <div class="sec-meta glass">${(() => {
        const done = tools.filter(t => typeof IMPLEMENTED !== 'undefined' && IMPLEMENTED.includes(t.id)).length;
        const pending = tools.length - done;
        let m = `${tools.length} ${I18n.t('tools_count')}`;
        if (done) m += ` · ${done} ${I18n.t('implemented')} ✓`;
        if (pending) m += ` · ${pending} ${I18n.t('coming')}: ${I18n.t('phase')} ${Math.min(...tools.filter(t => !(typeof IMPLEMENTED !== 'undefined' && IMPLEMENTED.includes(t.id))).map(t => t.phase))}`;
        return m;
      })()}</div>
      <h2 class="sect-h">${I18n.t('section_tools')}</h2>
      <div class="tlist">${tools.map(t => this.toolCard(t)).join('')}</div>`;
    this.bindToolCards(v);
  },

  renderSearch(v) {
    v.innerHTML = this.header('nav_search') + `
      <div class="searchbox glass">
        <span>🔍</span>
        <input id="sinput" type="search" data-i18n-ph="search_hint" autocomplete="off">
        <button id="sclear" class="sclr" hidden>✕</button>
      </div>
      <div id="sresults"></div>`;
    this.i18nStatic(v);
    const input = document.getElementById('sinput');
    const res = document.getElementById('sresults');
    const clr = document.getElementById('sclear');
    const run = () => {
      const q = input.value;
      clr.hidden = !q;
      if (!q.trim()) { res.innerHTML = ''; return; }
      const found = MindoxSearch.query(q);
      res.innerHTML = `<h2 class="sect-h">${I18n.t('search_results')} (${found.length})</h2>` +
        (found.length
          ? `<div class="tlist">${found.slice(0, 30).map(t => this.toolCard(t)).join('')}</div>`
          : `<div class="empty glass">${I18n.t('search_none')}</div>`);
      this.bindToolCards(res);
    };
    input.addEventListener('input', run);
    clr.onclick = () => { input.value = ''; run(); input.focus(); };
    setTimeout(() => input.focus(), 50);
  },

  renderHistory(v) {
    const hist = MindoxStorage.getHistory();
    const items = hist.map(h => ({ ...MindoxSearch.find(h.tool), at: h.at })).filter(x => x.id);
    v.innerHTML = this.header('nav_history') +
      (items.length
        ? `<button class="btn ghost wide" id="clrHist">${I18n.t('clear')}</button>
           <div class="tlist">${items.slice(0, 50).map(t => this.toolCard(t)).join('')}</div>`
        : `<div class="empty glass">${I18n.t('history_empty')}</div>`);
    this.bindToolCards(v);
    const b = document.getElementById('clrHist');
    if (b) b.onclick = () => { MindoxStorage.clearHistory(); this.renderHistory(v); };
  },

  renderToolPage(v, id) {
    const t = MindoxSearch.find(id);
    if (!t || (typeof IMPLEMENTED !== 'undefined' && !IMPLEMENTED.includes(id))) return Nav.go('sections');
    /* جيل التنقل الحالي: أي استمرار async قديم يتوقف قبل لمس DOM */
    const gen = Kit.navGen;
    const page = document.createElement('div');
    page.className = 'toolpage';
    page.innerHTML = `
      <div class="page-head">
        <button class="hback" onclick="Nav.go('section/${t.section.id}')">←</button>
        <div class="sic" style="--hue:${t.section.hue}">${t.section.icon}</div>
        <h1>${this.esc(I18n.toolName(id))}</h1>
      </div>
      <div class="tool-body" data-tool-body="${this.esc(id)}"><div class="empty glass">…</div></div>`;
    v.innerHTML = '';
    v.appendChild(page);
    const body = page.querySelector('[data-tool-body]');
    ToolRegistry.load(id).then(mod => {
      if (gen !== Kit.navGen || !body.isConnected) return; /* تنقّل المستخدم — ألغِ العرض */
      body.innerHTML = '';
      try { mod.render(body, Kit, I18n); }
      catch (e) { body.innerHTML = `<div class="kout glass"><div class="kerr">⚠️ ${Kit.esc(e.message)}</div></div>`; }
    }).catch(e => {
      if (gen !== Kit.navGen || !body.isConnected) return;
      body.innerHTML = `<div class="kout glass"><div class="kerr">⚠️ ${Kit.esc(e.message)}</div></div>`;
    });
  },

  renderSettings(v) {
    const theme = MindoxStorage.get('theme');
    const accent = MindoxStorage.get('accent');
    const accents = [['blue', '#2f6bff'], ['cyan', '#22d3ee'], ['purple', '#a855f7'], ['green', '#34d399'], ['orange', '#fb923c']];
    v.innerHTML = this.header('nav_settings') + `
      <div class="set-group glass">
        <h3>${I18n.t('settings_language')}</h3>
        <div class="seg">${LANGS.map(l =>
          `<button class="segbtn ${I18n.lang === l.id ? 'on' : ''}" data-lang="${l.id}">${l.label}</button>`).join('')}
        </div>
      </div>
      <div class="set-group glass">
        <h3>${I18n.t('settings_theme')}</h3>
        <div class="seg">
          <button class="segbtn ${theme === 'dark' ? 'on' : ''}" data-theme="dark">🌙 ${I18n.t('theme_dark')}</button>
          <button class="segbtn ${theme === 'light' ? 'on' : ''}" data-theme="light">☀️ ${I18n.t('theme_light')}</button>
        </div>
        <h3>${I18n.t('settings_accent')}</h3>
        <div class="accents">${accents.map(([a, c]) =>
          `<button class="dot ${accent === a ? 'on' : ''}" data-accent="${a}" style="background:${c}"></button>`).join('')}
        </div>
      </div>
      <div class="set-group glass">
        <h3>${I18n.t('settings_data')}</h3>
        <div class="set-actions">
          <button class="btn" id="expBtn">⬇️ ${I18n.t('settings_export')}</button>
          <button class="btn" id="impBtn">⬆️ ${I18n.t('settings_import')}</button>
          <button class="btn danger" id="rstBtn">🗑️ ${I18n.t('settings_reset')}</button>
        </div>
        <input type="file" id="impFile" accept="application/json" hidden>
      </div>
      <div class="set-group glass">
        <h3>${I18n.t('settings_privacy')}</h3>
        <p class="ptext">${I18n.t('privacy_text')}</p>
      </div>
      <div class="set-group glass">
        <h3>${I18n.t('settings_about')}</h3>
        <div class="about-logo">MIND<span>OX</span></div>
        <p class="ptext">${I18n.t('about_version')} ${this.version} · ${I18n.t('about_build')}</p>
      </div>`;

    v.querySelectorAll('[data-lang]').forEach(b => b.onclick = () => {
      I18n.set(b.dataset.lang);
      this.buildNav();
      Nav.onChange();
    });
    v.querySelectorAll('[data-theme]').forEach(b => b.onclick = () => {
      MindoxStorage.set('theme', b.dataset.theme);
      this.applyTheme();
      this.renderSettings(v);
    });
    v.querySelectorAll('[data-accent]').forEach(b => b.onclick = () => {
      MindoxStorage.set('accent', b.dataset.accent);
      this.applyTheme();
      this.renderSettings(v);
    });
    document.getElementById('expBtn').onclick = () => {
      const blob = new Blob([MindoxStorage.exportAll()], { type: 'application/json' });
      const a = document.createElement('a');
      a.href = URL.createObjectURL(blob);
      a.download = 'mindox-backup.json';
      a.click();
      URL.revokeObjectURL(a.href);
    };
    const impFile = document.getElementById('impFile');
    document.getElementById('impBtn').onclick = () => impFile.click();
    impFile.onchange = async () => {
      const f = impFile.files[0];
      if (!f) return;
      try {
        MindoxStorage.importAll(await f.text());
        I18n.init(); this.applyTheme(); this.buildNav(); Nav.onChange();
        this.toast(I18n.t('imported'));
      } catch (e) { this.toast(I18n.t('import_failed')); }
    };
    document.getElementById('rstBtn').onclick = () => {
      if (confirm(I18n.t('reset_confirm'))) {
        MindoxStorage.reset();
        location.reload();
      }
    };
  },

  toast(msg) {
    const t = document.createElement('div');
    t.className = 'toast glass-strong';
    t.textContent = msg;
    document.body.appendChild(t);
    requestAnimationFrame(() => t.classList.add('show'));
    setTimeout(() => { t.classList.remove('show'); setTimeout(() => t.remove(), 300); }, 2200);
  }
};

window.addEventListener('DOMContentLoaded', () => App.init());
