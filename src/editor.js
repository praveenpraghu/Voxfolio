const DRAFT_KEY = 'voxfolio:draft';
const $ = (id) => document.getElementById(id);

let state = {
  name: '',
  role: '',
  headline: '',
  bio: '',
  craftTitle: '',
  crafts: [],
  aiTitle: '',
  aiSteps: [],
  skills: [],
  stats: [],
  links: [],
  projects: [],
  experience: [],
};

let refreshTimer = null;

function setStatus(text) {
  $('status').textContent = text;
}

function normalize(raw = {}) {
  return {
    name: String(raw.name ?? ''),
    role: String(raw.role ?? ''),
    headline: String(raw.headline ?? ''),
    bio: String(raw.bio ?? ''),
    craftTitle: String(raw.craftTitle ?? ''),
    crafts: Array.isArray(raw.crafts) ? raw.crafts : [],
    aiTitle: String(raw.aiTitle ?? ''),
    aiSteps: Array.isArray(raw.aiSteps) ? raw.aiSteps : [],
    skills: Array.isArray(raw.skills) ? raw.skills.map(String) : [],
    stats: Array.isArray(raw.stats)
      ? raw.stats.map((s) => ({ value: String(s?.value ?? ''), label: String(s?.label ?? '') }))
      : [],
    links: Array.isArray(raw.links)
      ? raw.links.map((l) => ({ label: String(l?.label ?? ''), url: String(l?.url ?? '') }))
      : [],
    projects: Array.isArray(raw.projects)
      ? raw.projects.map((p) => ({
          title: String(p?.title ?? ''),
          category: String(p?.category ?? ''),
          description: String(p?.description ?? ''),
          url: String(p?.url ?? ''),
          image: String(p?.image ?? ''),
          color: /^#[0-9a-f]{6}$/i.test(p?.color || '') ? p.color : '#7c3aed',
        }))
      : [],
    experience: Array.isArray(raw.experience)
      ? raw.experience.map((e) => ({
          period: String(e?.period ?? ''),
          role: String(e?.role ?? ''),
          company: String(e?.company ?? ''),
          summary: String(e?.summary ?? ''),
        }))
      : [],
  };
}

function buildExportObject() {
  const out = {
    name: state.name.trim(),
    role: state.role.trim(),
  };
  if (state.headline.trim()) out.headline = state.headline.trim();
  if (state.bio.trim()) out.bio = state.bio.trim();
  const stats = state.stats.filter((s) => s.value.trim() || s.label.trim());
  if (stats.length) out.stats = stats;
  if (state.craftTitle.trim()) out.craftTitle = state.craftTitle.trim();
  if (state.crafts.length) out.crafts = state.crafts;
  if (state.aiTitle.trim()) out.aiTitle = state.aiTitle.trim();
  if (state.aiSteps.length) out.aiSteps = state.aiSteps;
  out.skills = state.skills.map((s) => s.trim()).filter(Boolean);
  out.links = state.links.filter((l) => l.label.trim() || l.url.trim());
  out.projects = state.projects.filter((p) => p.title.trim() || p.description.trim());
  const experience = state.experience.filter((e) => e.role.trim() || e.company.trim());
  if (experience.length) out.experience = experience;
  return out;
}

function reloadPreview() {
  const frame = $('preview-frame');
  if (frame.contentWindow) {
    frame.contentWindow.postMessage({ type: 'voxfolio:reload' }, window.location.origin);
  }
}

function persist({ immediate = false } = {}) {
  const json = JSON.stringify(buildExportObject(), null, 2);
  try {
    window.localStorage.setItem(DRAFT_KEY, json);
  } catch {
    // Ignore storage quota issues.
  }
  $('json-output').textContent = json;
  setStatus('Draft saved');

  clearTimeout(refreshTimer);
  if (immediate) {
    reloadPreview();
  } else if ($('auto-refresh').checked) {
    refreshTimer = setTimeout(reloadPreview, 650);
  }
}

function makeField(labelText, inputEl) {
  const wrap = document.createElement('label');
  wrap.className = 'field';
  const span = document.createElement('span');
  span.textContent = labelText;
  wrap.append(span, inputEl);
  return wrap;
}

function makeInput(type, value, placeholder, onInput) {
  const el = type === 'textarea' ? document.createElement('textarea') : document.createElement('input');
  if (type !== 'textarea') el.type = type;
  else el.rows = 2;
  el.value = value ?? '';
  if (placeholder) el.placeholder = placeholder;
  el.addEventListener('input', () => onInput(el.value));
  return el;
}

function makeToolbar(label, list, index, onChange) {
  const bar = document.createElement('div');
  bar.className = 'item-toolbar';
  const title = document.createElement('span');
  title.textContent = label;

  const actions = document.createElement('div');
  actions.className = 'item-actions';

  const mkBtn = (text, aria, cls, handler, disabled = false) => {
    const b = document.createElement('button');
    b.type = 'button';
    b.className = `btn btn-sm ${cls}`;
    b.textContent = text;
    b.setAttribute('aria-label', aria);
    b.disabled = disabled;
    b.addEventListener('click', handler);
    return b;
  };

  actions.append(
    mkBtn('↑', 'Move up', '', () => {
      if (index === 0) return;
      [list[index - 1], list[index]] = [list[index], list[index - 1]];
      onChange();
    }, index === 0),
    mkBtn('↓', 'Move down', '', () => {
      if (index >= list.length - 1) return;
      [list[index + 1], list[index]] = [list[index], list[index + 1]];
      onChange();
    }, index === list.length - 1),
    mkBtn('Remove', 'Remove item', 'btn-danger', () => {
      list.splice(index, 1);
      onChange();
    })
  );

  bar.append(title, actions);
  return bar;
}

function renderSkillsPreview() {
  const wrap = $('skills-preview');
  wrap.innerHTML = '';
  state.skills
    .map((s) => s.trim())
    .filter(Boolean)
    .forEach((skill) => {
      const chip = document.createElement('span');
      chip.className = 'chip';
      chip.textContent = skill;
      wrap.append(chip);
    });
}

function renderStats() {
  const listEl = $('stats-list');
  listEl.innerHTML = '';
  state.stats.forEach((item, i) => {
    const box = document.createElement('div');
    box.className = 'item-box';
    const row = document.createElement('div');
    row.className = 'grid-2';
    row.append(
      makeField('Value', makeInput('text', item.value, '5+', (v) => {
        item.value = v;
        persist();
      })),
      makeField('Label', makeInput('text', item.label, 'Years shipping', (v) => {
        item.label = v;
        persist();
      }))
    );
    box.append(makeToolbar(`STAT ${i + 1}`, state.stats, i, () => {
      renderStats();
      persist({ immediate: true });
    }), row);
    listEl.append(box);
  });
}

function renderLinks() {
  const listEl = $('links-list');
  listEl.innerHTML = '';
  state.links.forEach((item, i) => {
    const box = document.createElement('div');
    box.className = 'item-box';
    const row = document.createElement('div');
    row.className = 'grid-2';
    row.append(
      makeField('Label', makeInput('text', item.label, 'GitHub', (v) => {
        item.label = v;
        persist();
      })),
      makeField('URL', makeInput('text', item.url, 'https://... or mailto:...', (v) => {
        item.url = v;
        persist();
      }))
    );
    box.append(makeToolbar(`LINK ${i + 1}`, state.links, i, () => {
      renderLinks();
      persist({ immediate: true });
    }), row);
    listEl.append(box);
  });
}

function renderProjects() {
  const listEl = $('projects-list');
  listEl.innerHTML = '';
  state.projects.forEach((item, i) => {
    const box = document.createElement('div');
    box.className = 'item-box';
    const row1 = document.createElement('div');
    row1.className = 'grid-2';
    row1.append(
      makeField('Title', makeInput('text', item.title, 'Weather Now', (v) => {
        item.title = v;
        persist();
      })),
      makeField('Category', makeInput('text', item.category, 'WEB APP', (v) => {
        item.category = v;
        persist();
      }))
    );
    const row2 = document.createElement('div');
    row2.className = 'grid-2';
    row2.append(
      makeField('URL', makeInput('text', item.url, 'https://github.com/...', (v) => {
        item.url = v;
        persist();
      })),
      makeField('Accent Color', makeInput('color', item.color, '', (v) => {
        item.color = v;
        persist();
      }))
    );
    const imgRow = document.createElement('div');
    imgRow.className = 'grid-2';
    const imgInput = makeInput('text', item.image, 'https://... or upload →', (v) => {
      item.image = v;
      persist();
    });
    const uploadLabel = document.createElement('label');
    uploadLabel.className = 'btn btn-sm file-btn';
    uploadLabel.textContent = item.image ? 'Replace Image' : 'Upload Image';
    const fileInput = document.createElement('input');
    fileInput.type = 'file';
    fileInput.accept = 'image/*';
    fileInput.hidden = true;
    fileInput.addEventListener('change', () => {
      const file = fileInput.files?.[0];
      if (!file) return;
      const reader = new FileReader();
      reader.onload = () => {
        const img = new Image();
        img.onload = () => {
          const maxW = 1024;
          const scale = Math.min(1, maxW / img.width);
          const c = document.createElement('canvas');
          c.width = Math.round(img.width * scale);
          c.height = Math.round(img.height * scale);
          c.getContext('2d').drawImage(img, 0, 0, c.width, c.height);
          item.image = c.toDataURL('image/webp', 0.84);
          imgInput.value = item.image;
          uploadLabel.textContent = 'Replace Image';
          persist({ immediate: true });
        };
        img.src = reader.result;
      };
      reader.readAsDataURL(file);
    });
    uploadLabel.append(fileInput);
    imgRow.append(makeField('Showcase Image (URL or data URL)', imgInput), makeField('Local Image', uploadLabel));

    box.append(
      makeToolbar(`PROJECT ${String(i + 1).padStart(2, '0')}`, state.projects, i, () => {
        renderProjects();
        persist({ immediate: true });
      }),
      row1,
      makeField('Description', makeInput('textarea', item.description, 'Short summary of the project.', (v) => {
        item.description = v;
        persist();
      })),
      row2,
      imgRow
    );
    listEl.append(box);
  });
}

function renderExperience() {
  const listEl = $('exp-list');
  listEl.innerHTML = '';
  state.experience.forEach((item, i) => {
    const box = document.createElement('div');
    box.className = 'item-box';
    const row1 = document.createElement('div');
    row1.className = 'grid-2';
    row1.append(
      makeField('Period', makeInput('text', item.period, '2024 – NOW', (v) => {
        item.period = v;
        persist();
      })),
      makeField('Company', makeInput('text', item.company, 'Studio Nova', (v) => {
        item.company = v;
        persist();
      }))
    );
    box.append(
      makeToolbar(`MILESTONE ${String(i + 1).padStart(2, '0')}`, state.experience, i, () => {
        renderExperience();
        persist({ immediate: true });
      }),
      row1,
      makeField('Role', makeInput('text', item.role, 'Senior Frontend Engineer', (v) => {
        item.role = v;
        persist();
      })),
      makeField('Summary', makeInput('textarea', item.summary, 'Key work or outcome.', (v) => {
        item.summary = v;
        persist();
      }))
    );
    listEl.append(box);
  });
}

function renderAll() {
  $('f-name').value = state.name;
  $('f-role').value = state.role;
  $('f-headline').value = state.headline;
  $('f-bio').value = state.bio;
  $('f-skills').value = state.skills.join(', ');
  renderSkillsPreview();
  renderStats();
  renderLinks();
  renderProjects();
  renderExperience();
}

async function fetchBaseConfig() {
  const res = await fetch('./portfolio.json');
  if (!res.ok) throw new Error(`HTTP ${res.status}`);
  return normalize(await res.json());
}

async function init() {
  // Prefer existing draft, otherwise load ./portfolio.json
  try {
    const draft = window.localStorage.getItem(DRAFT_KEY);
    state = draft ? normalize(JSON.parse(draft)) : await fetchBaseConfig();
    setStatus(draft ? 'Restored draft' : 'Loaded portfolio.json');
  } catch {
    state = await fetchBaseConfig();
    setStatus('Loaded portfolio.json');
  }

  renderAll();
  $('json-output').textContent = JSON.stringify(buildExportObject(), null, 2);

  // Profile bindings
  $('f-name').addEventListener('input', (e) => { state.name = e.target.value; persist(); });
  $('f-role').addEventListener('input', (e) => { state.role = e.target.value; persist(); });
  $('f-headline').addEventListener('input', (e) => { state.headline = e.target.value; persist(); });
  $('f-bio').addEventListener('input', (e) => { state.bio = e.target.value; persist(); });
  $('f-skills').addEventListener('input', (e) => {
    state.skills = e.target.value.split(',').map((s) => s.trim()).filter(Boolean);
    renderSkillsPreview();
    persist();
  });

  // Add item buttons
  $('add-stat').addEventListener('click', () => {
    state.stats.push({ value: '', label: '' });
    renderStats();
    persist();
  });
  $('add-link').addEventListener('click', () => {
    state.links.push({ label: '', url: 'https://' });
    renderLinks();
    persist();
  });
  $('add-project').addEventListener('click', () => {
    state.projects.push({ title: 'New Project', category: 'WEB APP', description: '', url: 'https://', color: '#7c3aed' });
    renderProjects();
    persist({ immediate: true });
  });
  $('add-exp').addEventListener('click', () => {
    state.experience.push({ period: '2025 – NOW', role: '', company: '', summary: '' });
    renderExperience();
    persist({ immediate: true });
  });

  // Toolbar actions
  $('btn-refresh').addEventListener('click', () => persist({ immediate: true }));

  $('btn-copy').addEventListener('click', async () => {
    const json = JSON.stringify(buildExportObject(), null, 2);
    try {
      await navigator.clipboard.writeText(json);
      setStatus('Copied JSON!');
    } catch {
      setStatus('Copy failed — use JSON tab');
    }
  });

  $('btn-download').addEventListener('click', () => {
    const json = JSON.stringify(buildExportObject(), null, 2);
    const blob = new Blob([json], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'portfolio.json';
    a.click();
    URL.revokeObjectURL(url);
    setStatus('Downloaded portfolio.json');
  });

  $('btn-reset').addEventListener('click', async () => {
    if (!confirm('Reset all fields back to public/portfolio.json?')) return;
    window.localStorage.removeItem(DRAFT_KEY);
    state = await fetchBaseConfig();
    renderAll();
    $('json-output').textContent = JSON.stringify(buildExportObject(), null, 2);
    reloadPreview();
    setStatus('Reset to portfolio.json');
  });

  $('import-file').addEventListener('change', async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    try {
      const parsed = JSON.parse(await file.text());
      state = normalize(parsed);
      renderAll();
      persist({ immediate: true });
      setStatus(`Imported ${file.name}`);
    } catch {
      setStatus('Invalid JSON file');
    }
    e.target.value = '';
  });

  // Tabs
  const tabs = Array.from(document.querySelectorAll('.tab'));
  tabs.forEach((tab) => {
    tab.addEventListener('click', () => {
      const mode = tab.dataset.tab;
      tabs.forEach((t) => t.classList.toggle('is-active', t === tab));
      $('preview-frame').hidden = mode !== 'live';
      $('json-output').hidden = mode !== 'json';
    });
  });
}

init().catch((err) => setStatus(`Error: ${err.message}`));
