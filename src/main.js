import { createScene } from './scene.js';

const $ = (id) => document.getElementById(id);

function el(tag, text, className) {
  const node = document.createElement(tag);
  if (text !== undefined) node.textContent = text;
  if (className) node.className = className;
  return node;
}

// Allow only web and email links from the config file.
function link(label, url, className) {
  const a = el('a', label, className);
  if (/^(https?:|mailto:)/i.test(url)) a.href = url;
  if (/^https?:/i.test(url)) {
    a.target = '_blank';
    a.rel = 'noopener noreferrer';
  }
  return a;
}

const DRAFT_KEY = 'voxfolio:draft';

async function loadPortfolioData() {
  const isPreview = new URLSearchParams(window.location.search).get('preview') === '1';
  if (isPreview) {
    try {
      const draft = window.localStorage.getItem(DRAFT_KEY);
      if (draft) return JSON.parse(draft);
    } catch {
      // Fall back to ./portfolio.json if draft is missing or invalid.
    }
  }
  const res = await fetch('./portfolio.json');
  if (!res.ok) throw new Error(`HTTP ${res.status}`);
  return res.json();
}

async function start() {
  const isPreview = new URLSearchParams(window.location.search).get('preview') === '1';
  if (isPreview) {
    window.addEventListener('message', (event) => {
      if (event.origin !== window.location.origin) return;
      if (event.data?.type === 'voxfolio:reload') {
        window.location.reload();
      }
    });
  }

  const data = await loadPortfolioData();

  const name = data.name || 'Voxfolio';
  const role = data.role || '';
  const headline = data.headline || name;
  const bio = data.bio || '';
  const skills = data.skills ?? [];
  const links = data.links ?? [];
  const stats = data.stats ?? [];
  const crafts = data.crafts ?? [];
  const aiSteps = data.aiSteps ?? [];
  const projects = data.projects ?? [];
  const experience = data.experience ?? [];

  // Title & header
  document.title = `${name} | Portfolio`;
  $('brand').textContent = name;
  $('hero-role').textContent = role;
  $('hero-headline').textContent = headline;
  $('hero-name').textContent = `${name}${bio ? ` — ${bio}` : ''}`;

  // Top links (max 3 concise items)
  $('top-links').append(...links.slice(0, 3).map((l) => link(l.label, l.url)));

  // About
  $('about-title').textContent = role || 'About';
  $('about-bio').textContent = bio;
  if (stats.length) {
    $('stats').append(
      ...stats.map((s) => {
        const card = el('div', undefined, 'stat-card');
        card.append(el('strong', s.value), el('span', s.label));
        return card;
      })
    );
  } else {
    $('stats').remove();
  }
  $('skills').append(...skills.map((s) => el('li', s, 'chip')));

  // Craft accordion
  if (data.craftTitle) $('craft-watermark').textContent = data.craftTitle;
  const craftItems = crafts.map((c, i) => {
    const item = el('div', undefined, `acc-item${i === 0 ? ' is-open' : ''}`);
    const btn = el('button', c.title || 'Discipline', 'acc-trigger');
    btn.type = 'button';
    btn.addEventListener('click', () => {
      craftItems.forEach((other) => other.classList.toggle('is-open', other === item));
    });
    const body = el('div', undefined, 'acc-body');
    body.append(el('p', c.description || ''));
    if (Array.isArray(c.tags) && c.tags.length) {
      const tags = el('div', undefined, 'chip-list');
      tags.append(...c.tags.map((t) => el('span', t, 'chip chip-sm')));
      body.append(tags);
    }
    item.append(btn, body);
    return item;
  });
  $('craft-list').append(...craftItems);

  // AI workflow steps
  if (data.aiTitle) $('ai-watermark').textContent = data.aiTitle;
  const aiItems = aiSteps.map((step, i) => {
    const li = el('li', undefined, `step-item${i === 0 ? ' is-active' : ''}`);
    const head = el('div', undefined, 'step-head');
    head.append(el('span', String(i + 1).padStart(2, '0'), 'step-num'), el('strong', step.title || ''));
    li.append(head, el('p', step.description || ''));
    li.addEventListener('click', () => {
      aiItems.forEach((other) => other.classList.toggle('is-active', other === li));
    });
    return li;
  });
  $('ai-list').append(...aiItems);

  // Experience / Path
  if (experience.length) {
    $('experience').append(
      ...experience.map((item, i) => {
        const li = el('li', undefined, 'timeline-item');
        const head = el('div', undefined, 'timeline-head');
        head.append(
          el('span', String(i + 1).padStart(2, '0'), 'timeline-num'),
          el('span', item.period || '', 'timeline-period')
        );
        li.append(
          head,
          el('h3', item.role || ''),
          el('p', item.company || '', 'timeline-company')
        );
        if (item.summary) li.append(el('p', item.summary, 'timeline-summary'));
        return li;
      })
    );
  } else {
    const li = el('li', undefined, 'timeline-item');
    li.append(el('h3', role || 'Builder'), el('p', bio, 'timeline-summary'));
    $('experience').append(li);
  }

  // Contact links
  $('links').append(
    ...links.map((l, i) => link(l.label, l.url, i === 0 ? 'btn btn-lime' : 'btn btn-ghost'))
  );

  // Projects list + diamond pager
  let activeProject = 0;
  let sceneCtrl = null;

  const projectItems = projects.map((p, i) => {
    const li = el('li', undefined, 'project-card');
    li.style.setProperty('--accent', p.color ?? '#7c3aed');
    const head = el('div', undefined, 'project-card-head');
    head.append(el('span', p.category || 'PROJECT', 'project-cat'));
    head.append(el('span', String(i + 1).padStart(2, '0'), 'project-num'));
    li.append(head, link(p.title, p.url, 'project-title'), el('p', p.description ?? ''));
    li.addEventListener('click', (e) => {
      if (e.target.closest('a')) return;
      selectProject(i);
    });
    return li;
  });
  $('projects').append(...projectItems);

  const pagerButtons = projects.map((p, i) => {
    const btn = document.createElement('button');
    btn.type = 'button';
    btn.className = 'diamond-btn';
    btn.style.setProperty('--accent', p.color ?? '#7c3aed');
    btn.setAttribute('aria-label', `Show project ${i + 1}: ${p.title}`);
    btn.addEventListener('click', () => selectProject(i));
    return btn;
  });
  $('work-pager').append(...pagerButtons);

  function selectProject(index) {
    if (!projects.length) return;
    activeProject = ((index % projects.length) + projects.length) % projects.length;
    projectItems.forEach((li, i) => li.classList.toggle('active', i === activeProject));
    pagerButtons.forEach((btn, i) => btn.classList.toggle('active', i === activeProject));
    $('work-counter').textContent =
      `${String(activeProject + 1).padStart(2, '0')} / ${String(projects.length).padStart(2, '0')}`;
    $('work-bg-number').textContent = String(activeProject + 1).padStart(2, '0');
    if (sceneCtrl) sceneCtrl.setProject(activeProject);
  }

  $('work-prev').addEventListener('click', () => selectProject(activeProject - 1));
  $('work-next').addEventListener('click', () => selectProject(activeProject + 1));

  // Chapter HUD markers
  const chapters = Array.from(document.querySelectorAll('.chapter'));
  const markerButtons = chapters.map((sec, i) => {
    const btn = document.createElement('button');
    btn.type = 'button';
    btn.className = 'hud-marker';
    btn.style.left = `${(i / (chapters.length - 1)) * 100}%`;
    btn.setAttribute('aria-label', `Jump to ${sec.dataset.label}`);
    btn.setAttribute('title', sec.dataset.label);
    btn.addEventListener('click', () => {
      sec.scrollIntoView({ behavior: 'smooth', block: 'start' });
    });
    return btn;
  });
  $('hud-markers').append(...markerButtons);

  function updateScroll() {
    const maxScroll = Math.max(1, document.documentElement.scrollHeight - window.innerHeight);
    const progress = Math.max(0, Math.min(1, window.scrollY / maxScroll));
    $('hud-fill').style.width = `${progress * 100}%`;
    if (sceneCtrl) sceneCtrl.setProgress(progress);

    const activeIdx = Math.min(
      chapters.length - 1,
      Math.round(progress * (chapters.length - 1))
    );
    $('hud-index').textContent = String(activeIdx + 1).padStart(2, '0');
    $('hud-label').textContent = chapters[activeIdx].dataset.label;
    markerButtons.forEach((b, i) => b.classList.toggle('is-active', i <= activeIdx));
  }

  window.addEventListener('scroll', updateScroll, { passive: true });
  window.addEventListener('resize', updateScroll);

  // Lighting mode switcher
  const modeButtons = Array.from(document.querySelectorAll('.mode-btn'));
  function applyMode(mode) {
    document.body.dataset.mode = mode;
    modeButtons.forEach((b) => b.classList.toggle('is-active', b.dataset.mode === mode));
    if (sceneCtrl) sceneCtrl.setMode(mode);
  }
  modeButtons.forEach((b) => b.addEventListener('click', () => applyMode(b.dataset.mode)));

  // Mount 3D scene
  try {
    sceneCtrl = createScene($('scene'), data, {
      onProjectSelect: (idx) => selectProject(idx),
    });
  } catch (error) {
    console.warn('3D view unavailable:', error);
    $('scene-wrap').remove();
    document.body.classList.add('no-webgl');
  }

  // Initial state
  const prefersDark = window.matchMedia('(prefers-color-scheme: dark)').matches;
  applyMode(prefersDark ? 'night' : 'day');
  selectProject(0);
  updateScroll();
}

start().catch((error) => {
  $('hero-headline').textContent = 'Could not load portfolio';
  $('hero-name').textContent = `Check public/portfolio.json. ${error.message}`;
});
