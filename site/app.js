const payloadEl = document.getElementById('skills-payload');
const DATA = JSON.parse(payloadEl.textContent);

const CASES = [
  {
    id: 'tabs',
    aspect: '16 / 9',
    restPos: 64,
    before: '/assets/img/cheaters-tabs-before.webp',
    after: '/assets/img/cheaters-tabs-after.webp',
    tab: { ru: 'Cheaters · Табы', en: 'Cheaters · Tabs' },
    tag: 'anti-neuroslop + ux-declutter',
    callout: { ru: 'Смотри на полосу табов ↑', en: 'Watch the tabs strip ↑' },
    beforeLabel: { ru: 'коробки в коробках', en: 'nested boxes' },
    afterLabel: { ru: 'хронология эпох', en: 'chronicle rail' },
    note: {
      ru: '<strong>Было:</strong> две рамки-матрёшки спорят за&nbsp;вес → <em>Стало:</em> ровный таймлайн 1890–2026 по&nbsp;сетке карточек',
      en: '<strong>Before:</strong> two nested tab boxes compete equally → <em>After:</em> clean 1890–2026 rail aligned to squad cards',
    },
  },
  {
    id: 'kaiju',
    aspect: '16 / 10',
    restPos: 46,
    before: '/assets/img/kaiju-case-before.webp',
    after: '/assets/img/kaiju-case-after.webp',
    tab: { ru: 'Kaiju Words', en: 'Kaiju Words' },
    tag: 'anti-neuroslop + ux-text-wrap',
    callout: { ru: 'Смотри на шапку и рамку ↑', en: 'Watch header and frame ↑' },
    beforeLabel: { ru: 'шумный первый экран', en: 'crowded hero' },
    afterLabel: { ru: 'единое полотно', en: 'calm canvas' },
    note: {
      ru: '<strong>Было:</strong> 4&nbsp;обёртки вокруг боя и&nbsp;жирный заголовок → <em>Стало:</em> единый тёмный фон и&nbsp;спокойный гротеск',
      en: '<strong>Before:</strong> 4 wrappers around combat and heavy bold title → <em>After:</em> calm single canvas and clean grid',
    },
  },
  {
    id: 'play',
    aspect: '16 / 9',
    restPos: 42,
    before: '/assets/img/cheaters-play-before.webp',
    after: '/assets/img/cheaters-play-after.webp',
    tab: { ru: 'Cheaters · Бой', en: 'Cheaters · Combat' },
    tag: 'anti-neuroslop + game-progressive-ux',
    callout: { ru: 'Смотри на наезд текста ↑', en: 'Watch the text overlap ↑' },
    beforeLabel: { ru: 'наложение текста', en: 'overlapping text' },
    afterLabel: { ru: 'ясная сцена боя', en: 'clear tactical board' },
    note: {
      ru: '<strong>Было:</strong> титр перекрывает карты и&nbsp;перегруз до&nbsp;хода → <em>Стало:</em> чистое поле и&nbsp;одна главная кнопка «ХОД»',
      en: '<strong>Before:</strong> title overlaps cards before turn one → <em>After:</em> readable grid and one primary Turn button',
    },
  },
];

const AGENTS = [
  {
    id: 'cli',
    label: 'CLI (npx)',
    cmd: 'npx skills add akronim-studio/appnul-skills',
    desc: {
      ru: 'Поставит сразу все 6&nbsp;скиллов и&nbsp;подключит их&nbsp;в&nbsp;выбранные AI&#8209;агенты (нужен Node.js)',
      en: 'Installs all 6&nbsp;skills at&nbsp;once into your selected AI&nbsp;agents (requires Node.js)',
    },
  },
  {
    id: 'cursor',
    label: 'Cursor',
    cmd: 'mkdir -p .cursor/skills/anti-neuroslop && curl -fsSL https://appnul-skills.pages.dev/raw/anti-neuroslop/SKILL.md -o .cursor/skills/anti-neuroslop/SKILL.md',
    desc: {
      ru: 'Или без терминала: скачайте файл ниже и&nbsp;положите в&nbsp;папку <code>.cursor/skills/anti-neuroslop/SKILL.md</code>',
      en: 'Or without a&nbsp;terminal: download the file below into <code>.cursor/skills/anti-neuroslop/SKILL.md</code>',
    },
  },
  {
    id: 'claude',
    label: 'Claude Code',
    cmd: 'mkdir -p ~/.claude/skills/anti-neuroslop && curl -fsSL https://appnul-skills.pages.dev/raw/anti-neuroslop/SKILL.md -o ~/.claude/skills/anti-neuroslop/SKILL.md',
    desc: {
      ru: 'Работает глобально во&nbsp;всех проектах. Можно также положить в&nbsp;<code>.claude/skills/</code> внутри репозитория',
      en: 'Works globally across projects. You can also save it inside <code>.claude/skills/</code> per&nbsp;repository',
    },
  },
  {
    id: 'codex',
    label: 'Codex',
    cmd: 'mkdir -p .agents/skills/anti-neuroslop && curl -fsSL https://appnul-skills.pages.dev/raw/anti-neuroslop/SKILL.md -o .agents/skills/anti-neuroslop/SKILL.md',
    desc: {
      ru: 'Стандартная папка <code>.agents/skills/</code> — читается Codex и&nbsp;другими совместимыми агентами',
      en: 'Standard <code>.agents/skills/</code> folder read by&nbsp;Codex and&nbsp;other compatible agents',
    },
  },
  {
    id: 'antigravity',
    label: 'Antigravity',
    cmd: 'mkdir -p ~/.gemini/config/skills/anti-neuroslop && curl -fsSL https://appnul-skills.pages.dev/raw/anti-neuroslop/SKILL.md -o ~/.gemini/config/skills/anti-neuroslop/SKILL.md',
    desc: {
      ru: 'Или скачайте <code>anti-neuroslop.md</code> вручную и&nbsp;переименуйте в&nbsp;<code>SKILL.md</code> внутри этой папки',
      en: 'Or download <code>anti-neuroslop.md</code> and save it as <code>SKILL.md</code> inside this folder',
    },
  },
];

const I18N = {
  ru: {
    back: '← David Akronim',
    mobInstall: 'Установить',
    heroTitle: 'Скажи агенту «нейрослоп»&nbsp;—<br />и&nbsp;он переделает&nbsp;UI сам',
    heroSub: '6&nbsp;открытых скиллов для&nbsp;Cursor, Claude&nbsp;Code, Codex и&nbsp;Antigravity — чистят интерфейс, типографику и&nbsp;звук в&nbsp;играх',
    steps: [
      ['01', 'Установить', '1&nbsp;команда или файл .md'],
      ['02', 'Сказать «нейрослоп»', '3–4&nbsp;варианта на&nbsp;1440&nbsp;/&nbsp;390'],
      ['03', 'Выбрать 1–4', 'точечный перенос в&nbsp;код'],
    ],
    dragHint: 'Потяните шторку ⇄',
    instTitle: 'Установка за&nbsp;30&nbsp;секунд',
    instTip: 'Нет Node.js? Нажмите «Скачать anti&#8209;neuroslop.md» и&nbsp;положите файл в&nbsp;папку скиллов вашего агента под&nbsp;именем <code>SKILL.md</code>',
    dlFlagship: 'Скачать anti-neuroslop.md ↓',
    dlShort: 'Скачать .md ↓',
    all: 'Все',
    catUi: 'UI',
    catCopy: 'Тексты',
    catGame: 'Игры',
    flagship: 'Флагман',
    copy: 'Копировать',
    copied: 'Скопировано',
    copyCli: 'Копировать CLI',
    openSkill: 'Открыть SKILL.md →',
    copyRaw: 'Копировать SKILL.md',
    close: 'Закрыть ×',
    triggers: 'Триггеры',
    commTitle: 'Новые скиллы выходят в&nbsp;роликах @appnul',
    commSub: 'В&nbsp;Telegram&nbsp;— короткая инструкция по&nbsp;установке, обновления коллекции и&nbsp;обсуждение идей для&nbsp;новых выпусков',
    commTg: 'Telegram @appnul ↗',
    commSuggest: 'Предложить скилл →',
    commPortfolio: 'Портфолио David Akronim ↗',
    ruModalNote: 'Инструкция написана на английском — так AI-агенты выполняют правила точнее. Русские триггеры («нейрослоп», «бардак») работают из коробки.',
  },
  en: {
    back: '← David Akronim',
    mobInstall: 'Install',
    heroTitle: 'Tell your agent “neuroslop”&nbsp;—<br />get 3–4&nbsp;redesigns before&nbsp;code',
    heroSub: '6&nbsp;open-source skills for&nbsp;Cursor, Claude&nbsp;Code, Codex, and&nbsp;Antigravity — clean UI, sharper typography, and&nbsp;real game audio',
    steps: [
      ['01', 'Install', '1&nbsp;command or raw .md file'],
      ['02', 'Say “neuroslop”', '3–4&nbsp;options at&nbsp;1440&nbsp;/&nbsp;390'],
      ['03', 'Pick 1–4', 'surgical port to&nbsp;production'],
    ],
    dragHint: 'Drag to compare ⇄',
    instTitle: 'Install in&nbsp;30&nbsp;seconds',
    instTip: 'No Node.js? Click “Download anti&#8209;neuroslop.md” and drop it into your agent’s skills folder as&nbsp;<code>SKILL.md</code>',
    dlFlagship: 'Download anti-neuroslop.md ↓',
    dlShort: 'Download .md ↓',
    all: 'All',
    catUi: 'UI',
    catCopy: 'Copy',
    catGame: 'Game',
    flagship: 'Flagship',
    copy: 'Copy',
    copied: 'Copied',
    copyCli: 'Copy CLI',
    openSkill: 'View SKILL.md →',
    copyRaw: 'Copy SKILL.md',
    close: 'Close ×',
    triggers: 'Triggers',
    commTitle: 'New skills drop alongside @appnul episodes',
    commSub: 'Follow Telegram for&nbsp;quick setup notes, new releases, and&nbsp;open suggestions for&nbsp;upcoming skills',
    commTg: 'Telegram @appnul ↗',
    commSuggest: 'Suggest a skill →',
    commPortfolio: 'David Akronim Portfolio ↗',
    ruModalNote: '',
  },
};

function parseInitialState() {
  const qp = new URLSearchParams(window.location.search || '');
  const hash = (window.location.hash || '').replace(/^#/, '');
  const lang = qp.get('lang') === 'en' || hash === 'en' ? 'en' : 'ru';
  const caseParam = qp.get('case');
  const caseId = CASES.some((c) => c.id === caseParam) ? caseParam : 'tabs';
  const targetSlug = hash.startsWith('skill-') ? hash.slice(6) : null;
  const validTarget = DATA.catalog.skills.some((s) => s.slug === targetSlug) ? targetSlug : null;
  return {
    lang,
    caseId,
    agentId: 'cli',
    filter: 'all',
    openSlug: null,
    activeSlug: validTarget || DATA.catalog.skills[0]?.slug || null,
    targetSlug: validTarget,
    pct: (CASES.find((c) => c.id === caseId) || CASES[0]).restPos,
    calloutDismissed: false,
    sweptOnce: false,
  };
}

const state = parseInitialState();

function track(action, extra = {}) {
  try {
    if (typeof window.akTrack === 'function') {
      window.akTrack('core_action', { action, ...extra });
    }
  } catch (_) {}
}

function syncUrl() {
  try {
    const url = new URL(window.location.href);
    if (state.lang === 'en') url.searchParams.set('lang', 'en');
    else url.searchParams.delete('lang');
    if (state.caseId !== 'tabs') url.searchParams.set('case', state.caseId);
    else url.searchParams.delete('case');
    if (url.hash === '#en' || url.hash === '#ru') url.hash = '';
    window.history.replaceState(null, '', url.pathname + url.search + url.hash);
  } catch (_) {}
}

function esc(s) {
  return String(s)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

function catName(cat) {
  const t = I18N[state.lang];
  if (cat === 'ui') return t.catUi;
  if (cat === 'copy') return t.catCopy;
  return t.catGame;
}

function flashCopied(btn) {
  if (!btn) return;
  const t = I18N[state.lang];
  if (!btn.dataset.origLabel) btn.dataset.origLabel = btn.textContent;
  btn.textContent = t.copied;
  btn.classList.add('is-copied');
  clearTimeout(btn._tm);
  btn._tm = setTimeout(() => {
    btn.textContent = btn.dataset.origLabel;
    btn.classList.remove('is-copied');
    delete btn.dataset.origLabel;
  }, 1500);
}

function copyText(text, btn) {
  if (navigator.clipboard && navigator.clipboard.writeText) {
    navigator.clipboard.writeText(text).then(() => flashCopied(btn)).catch(() => fallbackCopy(text, btn));
  } else {
    fallbackCopy(text, btn);
  }
}

function fallbackCopy(text, btn) {
  const ta = document.createElement('textarea');
  ta.value = text;
  ta.style.position = 'fixed';
  ta.style.opacity = '0';
  document.body.appendChild(ta);
  ta.select();
  try { document.execCommand('copy'); } catch (_) {}
  document.body.removeChild(ta);
  flashCopied(btn);
}

function bindDownloadLink(el, slug) {
  if (!el) return;
  const fileName = `${slug}-SKILL.md`;
  el.setAttribute('href', `/raw/${slug}/SKILL.md`);
  el.setAttribute('download', fileName);
  el.addEventListener('click', (e) => {
    track('md_download', { skill: slug });
    if (window.location.protocol === 'file:' || window.__APPNUL_INLINE_MODE__) {
      e.preventDefault();
      const raw = DATA.rawSkills[slug] || '';
      const blob = new Blob([raw], { type: 'text/markdown;charset=utf-8' });
      const url = URL.createObjectURL(blob);
      const tmp = document.createElement('a');
      tmp.href = url;
      tmp.download = fileName;
      document.body.appendChild(tmp);
      tmp.click();
      document.body.removeChild(tmp);
      setTimeout(() => URL.revokeObjectURL(url), 1000);
    }
  });
}

function getPortfolioUrl() {
  return state.lang === 'en' ? DATA.catalog.socials.portfolioEn : DATA.catalog.socials.portfolioRu;
}

function renderStaticCopy() {
  const t = I18N[state.lang];
  document.documentElement.lang = state.lang;

  document.querySelectorAll('[data-lang]').forEach((b) => {
    const on = b.dataset.lang === state.lang;
    b.classList.toggle('on', on);
    b.setAttribute('aria-pressed', String(on));
  });

  const pUrl = getPortfolioUrl();
  document.getElementById('rail-back').textContent = t.back;
  document.getElementById('rail-back').href = pUrl;
  document.getElementById('mob-back').href = pUrl;
  document.getElementById('mob-install-cta').textContent = t.mobInstall;
  document.getElementById('rail-copy').textContent = t.copy;

  document.getElementById('hero-title').innerHTML = t.heroTitle;
  document.getElementById('hero-sub').innerHTML = t.heroSub;
  document.getElementById('hero-steps').innerHTML = t.steps
    .map(
      ([n, ttl, desc]) =>
        `<div class="step-item"><span class="step-num">${n}</span><strong class="step-title">${ttl}</strong><span class="step-desc">${desc}</span></div>`
    )
    .join('');

  document.getElementById('inst-title').innerHTML = t.instTitle;
  document.getElementById('inst-tip').innerHTML = t.instTip;

  document.getElementById('comm-title').innerHTML = t.commTitle;
  document.getElementById('comm-sub').innerHTML = t.commSub;
  document.getElementById('comm-tg').textContent = t.commTg;
  document.getElementById('comm-suggest').textContent = t.commSuggest;
  document.getElementById('comm-portfolio').textContent = t.commPortfolio;
  document.getElementById('comm-portfolio').href = pUrl;
}

let sweepRaf = 0;
function stopSweep() {
  if (sweepRaf) {
    cancelAnimationFrame(sweepRaf);
    sweepRaf = 0;
  }
}

function maybeRunRevealSweep(stage, range, restPos) {
  if (state.sweptOnce || state.calloutDismissed) return;
  if (window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
    state.sweptOnce = true;
    return;
  }
  const run = () => {
    if (state.sweptOnce || state.calloutDismissed) return;
    state.sweptOnce = true;
    const keyframes = [
      { t: 0, v: restPos },
      { t: 0.25, v: 22 },
      { t: 0.68, v: 78 },
      { t: 1, v: restPos },
    ];
    const duration = 1400;
    const start = performance.now();
    const tick = (now) => {
      if (state.calloutDismissed) {
        stopSweep();
        return;
      }
      const p = Math.min(1, (now - start) / duration);
      let cur = restPos;
      for (let i = 0; i < keyframes.length - 1; i++) {
        const a = keyframes[i];
        const b = keyframes[i + 1];
        if (p >= a.t && p <= b.t) {
          const k = (p - a.t) / (b.t - a.t);
          const eased = 0.5 - 0.5 * Math.cos(k * Math.PI);
          cur = a.v + (b.v - a.v) * eased;
          break;
        }
      }
      state.pct = cur;
      stage.style.setProperty('--pos', `${cur}%`);
      range.value = String(Math.round(cur));
      if (p < 1) sweepRaf = requestAnimationFrame(tick);
      else sweepRaf = 0;
    };
    sweepRaf = requestAnimationFrame(tick);
  };

  if (typeof IntersectionObserver !== 'undefined') {
    const io = new IntersectionObserver(
      (entries) => {
        if (entries.some((e) => e.isIntersecting)) {
          io.disconnect();
          setTimeout(run, 320);
        }
      },
      { threshold: 0.35 }
    );
    io.observe(stage);
  }
}

function renderCompare() {
  const t = I18N[state.lang];
  const c = CASES.find((x) => x.id === state.caseId) || CASES[0];
  const shell = document.getElementById('ba-shell');

  shell.innerHTML = `
    <div class="ba-head">
      <div class="ba-tabs" role="tablist" aria-label="Comparison cases">
        ${CASES.map(
          (x) =>
            `<button type="button" role="tab" aria-selected="${x.id === c.id}" class="ba-tab ${x.id === c.id ? 'on' : ''}" data-ba-case="${x.id}">${esc(x.tab[state.lang])}</button>`
        ).join('')}
      </div>
      <span class="ba-hint">${t.dragHint}</span>
    </div>
    <div class="ba-stage" style="aspect-ratio:${c.aspect};--pos:${state.pct}%">
      <img src="${c.before}" alt="${esc(c.beforeLabel[state.lang])}" decoding="async" />
      <div class="ba-after-wrap"><img src="${c.after}" alt="${esc(c.afterLabel[state.lang])}" decoding="async" /></div>
      <span class="ba-callout ${state.calloutDismissed ? 'is-hidden' : ''}">${esc(c.callout[state.lang])}</span>
      <div class="ba-divider"><div class="ba-handle" aria-hidden="true">⇄</div></div>
      <input class="ba-range" type="range" min="0" max="100" value="${Math.round(state.pct)}" aria-label="${esc(t.dragHint)}" />
    </div>
    <div class="ba-note">
      <span class="ba-note-text">${c.note[state.lang]}</span>
      <span class="ba-note-tag">${esc(c.tag)}</span>
    </div>
  `;

  shell.querySelectorAll('[data-ba-case]').forEach((btn) => {
    btn.addEventListener('click', () => {
      const next = CASES.find((x) => x.id === btn.dataset.baCase);
      if (!next) return;
      stopSweep();
      state.caseId = next.id;
      state.pct = next.restPos;
      state.calloutDismissed = false;
      syncUrl();
      track('ba_case_switch', { ba_case: next.id });
      renderCompare();
    });
  });

  const stage = shell.querySelector('.ba-stage');
  const range = shell.querySelector('.ba-range');
  const callout = shell.querySelector('.ba-callout');

  const dismissCallout = () => {
    stopSweep();
    if (!state.calloutDismissed) {
      state.calloutDismissed = true;
      callout.classList.add('is-hidden');
    }
  };

  const apply = (pct, fromUser) => {
    if (fromUser) dismissCallout();
    const clamped = Math.max(0, Math.min(100, Number(pct)));
    state.pct = clamped;
    stage.style.setProperty('--pos', `${clamped}%`);
    range.value = String(Math.round(clamped));
  };

  range.addEventListener('input', (e) => apply(e.target.value, true));

  let dragging = false;
  const moveAt = (clientX) => {
    const rect = stage.getBoundingClientRect();
    if (!rect.width) return;
    apply(((clientX - rect.left) / rect.width) * 100, true);
  };
  stage.addEventListener('pointerdown', (e) => {
    dragging = true;
    stage.setPointerCapture?.(e.pointerId);
    moveAt(e.clientX);
  });
  stage.addEventListener('pointermove', (e) => {
    if (!dragging) return;
    moveAt(e.clientX);
  });
  stage.addEventListener('pointerup', () => { dragging = false; });
  stage.addEventListener('pointercancel', () => { dragging = false; });

  maybeRunRevealSweep(stage, range, c.restPos);
}

function renderInstall() {
  const t = I18N[state.lang];
  const tabsEl = document.getElementById('agent-tabs');
  const panelEl = document.getElementById('install-panel');
  const active = AGENTS.find((a) => a.id === state.agentId) || AGENTS[0];

  tabsEl.innerHTML = AGENTS.map(
    (a) =>
      `<button type="button" role="tab" aria-selected="${a.id === active.id}" class="atab ${a.id === active.id ? 'on' : ''}" data-agent="${a.id}">${esc(a.label)}</button>`
  ).join('');

  tabsEl.querySelectorAll('[data-agent]').forEach((b) => {
    b.addEventListener('click', () => {
      state.agentId = b.dataset.agent;
      track('agent_tab_switch', { agent: state.agentId });
      renderInstall();
    });
  });

  panelEl.innerHTML = `
    <div class="inst-cmd-row">
      <code title="${esc(active.cmd)}">${esc(active.cmd)}</code>
      <button type="button" class="btn-primary" id="inst-copy-btn">${t.copy}</button>
    </div>
    <p class="install-desc">${active.desc[state.lang]}</p>
    <div class="inst-actions">
      <a class="btn-outline" id="inst-dl-btn" href="/raw/anti-neuroslop/SKILL.md" download="anti-neuroslop-SKILL.md">${t.dlFlagship}</a>
    </div>
  `;

  panelEl.querySelector('#inst-copy-btn').addEventListener('click', (e) => {
    copyText(active.cmd, e.currentTarget);
    track('cli_copy', { scope: `agent_${active.id}` });
  });
  bindDownloadLink(panelEl.querySelector('#inst-dl-btn'), 'anti-neuroslop');
}

function renderFilters() {
  const t = I18N[state.lang];
  const counts = {
    all: DATA.catalog.skills.length,
    ui: DATA.catalog.skills.filter((s) => s.category === 'ui').length,
    copy: DATA.catalog.skills.filter((s) => s.category === 'copy').length,
    game: DATA.catalog.skills.filter((s) => s.category === 'game').length,
  };
  const markup = [
    ['all', t.all],
    ['ui', t.catUi],
    ['copy', t.catCopy],
    ['game', t.catGame],
  ]
    .map(
      ([k, lbl]) =>
        `<button type="button" class="fbtn ${state.filter === k ? 'on' : ''}" data-filter="${k}" aria-pressed="${state.filter === k}">${lbl} ${counts[k]}</button>`
    )
    .join('');

  ['rail-filters', 'mob-filters'].forEach((id) => {
    const el = document.getElementById(id);
    if (!el) return;
    el.innerHTML = markup;
    el.querySelectorAll('[data-filter]').forEach((b) => {
      b.addEventListener('click', () => {
        state.filter = b.dataset.filter;
        track('filter_change', { filter: state.filter });
        renderFilters();
        renderCatalog();
      });
    });
  });
}

let scrollSpy = null;
function renderCatalog() {
  const t = I18N[state.lang];
  const shown = DATA.catalog.skills.filter((s) => state.filter === 'all' || s.category === state.filter);

  const jumpEl = document.getElementById('jump-list');
  jumpEl.innerHTML = shown
    .map((s) => {
      const num = String(DATA.catalog.skills.indexOf(s) + 1).padStart(2, '0');
      const active = state.activeSlug === s.slug ? 'is-active' : '';
      return `<a class="jump-item ${active}" href="#skill-${s.slug}" data-jump="${s.slug}"><b>${esc(s.slug)}</b><span>S.${num}</span></a>`;
    })
    .join('');

  const dossiersEl = document.getElementById('dossiers');
  dossiersEl.innerHTML = shown
    .map((s) => {
      const num = String(DATA.catalog.skills.indexOf(s) + 1).padStart(2, '0');
      const badge = s.flagship ? `★ ${t.flagship}` : catName(s.category);
      const triggers = s.triggers[state.lang].slice(0, 3).map((x) => `«${esc(x)}»`).join(', ');
      return `
        <article class="dossier" id="skill-${esc(s.slug)}">
          <div class="d-num">[ S.${num} ]<strong>${badge}</strong></div>
          <div class="d-body">
            <h3>${esc(s.slug)}</h3>
            <p class="d-tagline">${esc(s.tagline[state.lang])}</p>
            <p class="d-sum">${esc(s.summary[state.lang])}</p>
            <ul class="d-hl">${s.highlights[state.lang].map((h) => `<li>${esc(h)}</li>`).join('')}</ul>
            <div class="d-triggers">${t.triggers}: <code>${triggers}</code></div>
            <div class="d-actions">
              <button type="button" class="btn-outline" data-copy-cmd="${esc(s.installCmd)}" data-skill="${esc(s.slug)}">${t.copyCli}</button>
              <button type="button" class="btn-outline" data-open="${esc(s.slug)}">${t.openSkill}</button>
              <a class="quiet-dl" data-dl-slug="${esc(s.slug)}" href="/raw/${esc(s.slug)}/SKILL.md" download="${esc(s.slug)}-SKILL.md">${t.dlShort}</a>
            </div>
          </div>
        </article>`;
    })
    .join('');

  dossiersEl.querySelectorAll('[data-copy-cmd]').forEach((b) => {
    b.addEventListener('click', () => {
      copyText(b.dataset.copyCmd, b);
      track('cli_copy', { scope: b.dataset.skill });
    });
  });
  dossiersEl.querySelectorAll('[data-open]').forEach((b) => {
    b.addEventListener('click', () => openModal(b.dataset.open));
  });
  dossiersEl.querySelectorAll('[data-dl-slug]').forEach((a) => {
    bindDownloadLink(a, a.dataset.dlSlug);
  });

  if (scrollSpy) scrollSpy.disconnect();
  if (typeof IntersectionObserver !== 'undefined') {
    scrollSpy = new IntersectionObserver(
      (entries) => {
        const vis = entries
          .filter((e) => e.isIntersecting)
          .sort((a, b) => a.boundingClientRect.top - b.boundingClientRect.top);
        if (!vis.length) return;
        const slug = vis[0].target.id.replace(/^skill-/, '');
        state.activeSlug = slug;
        jumpEl.querySelectorAll('[data-jump]').forEach((el) => {
          el.classList.toggle('is-active', el.dataset.jump === slug);
        });
      },
      { rootMargin: '-18% 0px -65% 0px', threshold: 0 }
    );
    dossiersEl.querySelectorAll('.dossier').forEach((el) => scrollSpy.observe(el));
  }
}

function openModal(slug) {
  const t = I18N[state.lang];
  state.openSlug = slug;
  document.getElementById('modal-title').textContent = `skills/${slug}/SKILL.md`;
  document.getElementById('modal-code').textContent = DATA.rawSkills[slug] || '';
  document.getElementById('modal-copy').textContent = t.copyRaw;
  document.getElementById('modal-close').textContent = t.close;

  const dl = document.getElementById('modal-dl');
  dl.textContent = t.dlShort;
  const freshDl = dl.cloneNode(true);
  dl.replaceWith(freshDl);
  bindDownloadLink(freshDl, slug);

  const note = document.getElementById('modal-ru-note');
  if (state.lang === 'ru' && t.ruModalNote) {
    note.textContent = t.ruModalNote;
    note.hidden = false;
  } else {
    note.hidden = true;
  }

  document.getElementById('modal-bg').hidden = false;
  document.getElementById('modal-close').focus();
  track('skill_open', { skill: slug });
}

function closeModal() {
  state.openSlug = null;
  document.getElementById('modal-bg').hidden = true;
}

function renderAll() {
  renderStaticCopy();
  renderCompare();
  renderInstall();
  renderFilters();
  renderCatalog();
}

document.getElementById('rail-copy').addEventListener('click', (e) => {
  copyText(DATA.catalog.installAll, e.currentTarget);
  track('cli_copy', { scope: 'rail_all' });
});

document.querySelectorAll('[data-lang]').forEach((b) => {
  b.addEventListener('click', () => {
    state.lang = b.dataset.lang;
    syncUrl();
    renderAll();
    if (state.openSlug) openModal(state.openSlug);
  });
});

document.getElementById('modal-copy').addEventListener('click', (e) => {
  copyText(DATA.rawSkills[state.openSlug] || '', e.currentTarget);
  track('md_copy', { skill: state.openSlug || '' });
});
document.getElementById('modal-close').addEventListener('click', closeModal);
document.getElementById('modal-bg').addEventListener('click', (e) => {
  if (e.target.id === 'modal-bg') closeModal();
});
document.addEventListener('keydown', (e) => {
  if (e.key === 'Escape' && state.openSlug) closeModal();
});

renderAll();

if (state.targetSlug) {
  const el = document.getElementById(`skill-${state.targetSlug}`);
  if (el) {
    el.classList.add('is-targeted');
    setTimeout(() => {
      el.scrollIntoView({ behavior: 'auto', block: 'start' });
    }, 60);
    setTimeout(() => el.classList.remove('is-targeted'), 2600);
  }
}
