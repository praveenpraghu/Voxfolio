import * as THREE from 'three';

const MODES = {
  day: {
    hemiSky: 0xffffff,
    hemiGround: 0xc7d2fe,
    hemiIntensity: 1.55,
    sunColor: 0xfff8eb,
    sunIntensity: 1.45,
    sunPos: [10, 14, 12],
    rimColor: 0x8b5cf6,
    rimIntensity: 0.65,
    fog: 0xe6eaf6,
    floor: 0xdce2f2,
  },
  dusk: {
    hemiSky: 0xfed7aa,
    hemiGround: 0x3b2f63,
    hemiIntensity: 1.05,
    sunColor: 0xff8a65,
    sunIntensity: 1.5,
    sunPos: [-12, 8, 8],
    rimColor: 0xa78bfa,
    rimIntensity: 0.9,
    fog: 0x2b2448,
    floor: 0x231d3d,
  },
  night: {
    hemiSky: 0x6366f1,
    hemiGround: 0x0f172a,
    hemiIntensity: 0.85,
    sunColor: 0xc4b5fd,
    sunIntensity: 1.1,
    sunPos: [8, 12, 10],
    rimColor: 0xa3e635,
    rimIntensity: 0.85,
    fog: 0x0f1324,
    floor: 0x13182e,
  },
};

function makeKeycapTexture(letter, bg, fg) {
  const canvas = document.createElement('canvas');
  canvas.width = 256;
  canvas.height = 256;
  const ctx = canvas.getContext('2d');

  ctx.fillStyle = bg;
  ctx.fillRect(0, 0, 256, 256);

  ctx.strokeStyle = 'rgba(255,255,255,0.22)';
  ctx.lineWidth = 10;
  ctx.strokeRect(14, 14, 228, 228);

  ctx.fillStyle = fg;
  ctx.font = '800 132px system-ui, -apple-system, sans-serif';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText(letter.toUpperCase(), 128, 134);

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = 4;
  return tex;
}

/**
 * Renders a crisp inline SVG path icon onto a rounded-square 3D tile texture.
 */
function makeIconTile(bgHex, accentHex, svgInner, label = '') {
  const group = new THREE.Group();
  const sideMat = new THREE.MeshStandardMaterial({ color: bgHex, roughness: 0.4, metalness: 0.05 });

  const canvas = document.createElement('canvas');
  canvas.width = 256;
  canvas.height = 256;
  const ctx = canvas.getContext('2d');
  ctx.fillStyle = bgHex;
  ctx.fillRect(0, 0, 256, 256);
  ctx.strokeStyle = accentHex;
  ctx.lineWidth = 12;
  ctx.strokeRect(12, 12, 232, 232);

  if (label) {
    ctx.fillStyle = accentHex;
    ctx.font = '800 28px ui-monospace, monospace';
    ctx.textAlign = 'center';
    ctx.fillText(label, 128, 218);
  }

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = 4;

  // Rasterize crisp inline SVG onto the same canvas asynchronously
  const svgStr = `<svg xmlns="http://www.w3.org/2000/svg" width="160" height="160" viewBox="0 0 24 24" fill="none" stroke="${accentHex}" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">${svgInner}</svg>`;
  const img = new Image();
  img.onload = () => {
    ctx.drawImage(img, 48, label ? 26 : 48, 160, 160);
    tex.needsUpdate = true;
  };
  img.src = `data:image/svg+xml;charset=utf-8,${encodeURIComponent(svgStr)}`;

  const frontMat = new THREE.MeshBasicMaterial({ map: tex });
  const tile = new THREE.Mesh(
    new THREE.BoxGeometry(1.35, 1.35, 0.24),
    [sideMat, sideMat, sideMat, sideMat, frontMat, sideMat]
  );
  tile.castShadow = true;
  tile.receiveShadow = true;
  group.add(tile);
  return group;
}

function makeScreenTexture(title = 'METRICS • LIVE', accent = '#7c3aed') {
  const canvas = document.createElement('canvas');
  canvas.width = 512;
  canvas.height = 320;
  const ctx = canvas.getContext('2d');

  const grad = ctx.createLinearGradient(0, 0, 512, 320);
  grad.addColorStop(0, '#1e1b4b');
  grad.addColorStop(1, '#312e81');
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, 512, 320);

  ctx.strokeStyle = 'rgba(255,255,255,0.08)';
  ctx.lineWidth = 1.5;
  for (let x = 32; x < 512; x += 48) {
    ctx.beginPath(); ctx.moveTo(x, 0); ctx.lineTo(x, 320); ctx.stroke();
  }
  for (let y = 32; y < 320; y += 48) {
    ctx.beginPath(); ctx.moveTo(0, y); ctx.lineTo(512, y); ctx.stroke();
  }

  ctx.fillStyle = 'rgba(255,255,255,0.12)';
  ctx.fillRect(28, 24, 160, 16);
  ctx.fillStyle = '#a3e635';
  ctx.fillRect(28, 52, 84, 8);

  const pts = [
    [32, 230], [100, 195], [168, 212], [236, 145],
    [304, 168], [372, 108], [440, 128], [484, 78],
  ];
  ctx.strokeStyle = accent;
  ctx.lineWidth = 8;
  ctx.lineJoin = 'round';
  ctx.lineCap = 'round';
  ctx.beginPath();
  pts.forEach(([x, y], i) => (i === 0 ? ctx.moveTo(x, y) : ctx.lineTo(x, y)));
  ctx.stroke();

  ctx.strokeStyle = '#ffffff';
  ctx.lineWidth = 3.5;
  ctx.beginPath();
  pts.forEach(([x, y], i) => (i === 0 ? ctx.moveTo(x, y) : ctx.lineTo(x, y)));
  ctx.stroke();

  pts.forEach(([x, y]) => {
    ctx.fillStyle = '#a3e635';
    ctx.beginPath(); ctx.arc(x, y, 5, 0, Math.PI * 2); ctx.fill();
  });

  ctx.fillStyle = 'rgba(255,255,255,0.72)';
  ctx.font = '700 18px ui-monospace, monospace';
  ctx.fillText(title, 28, 290);

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = 4;
  return tex;
}

function wrapText(ctx, text, x, y, maxWidth, lineHeight, maxLines = 3) {
  const words = (text || '').split(/\s+/);
  let line = '';
  let lineCount = 0;

  for (let i = 0; i < words.length; i++) {
    const test = line ? `${line} ${words[i]}` : words[i];
    if (ctx.measureText(test).width > maxWidth && line) {
      ctx.fillText(line, x, y + lineCount * lineHeight);
      line = words[i];
      lineCount++;
      if (lineCount >= maxLines - 1) break;
    } else {
      line = test;
    }
  }
  if (line && lineCount < maxLines) {
    ctx.fillText(line, x, y + lineCount * lineHeight);
  }
}

function drawProjectCard(canvas, project, index, total, img = null) {
  const ctx = canvas.getContext('2d');
  const w = canvas.width;
  const h = canvas.height;
  const accent = project?.color ?? '#7c3aed';

  ctx.fillStyle = '#181a24';
  ctx.fillRect(0, 0, w, h);

  if (img && img.complete && img.naturalWidth > 0) {
    const iw = img.naturalWidth;
    const ih = img.naturalHeight;
    const scale = Math.max(w / iw, h / ih);
    const dw = iw * scale;
    const dh = ih * scale;
    ctx.drawImage(img, (w - dw) / 2, (h - dh) / 2, dw, dh);

    const scrim = ctx.createLinearGradient(0, h * 0.48, 0, h);
    scrim.addColorStop(0, 'rgba(15, 19, 36, 0)');
    scrim.addColorStop(1, 'rgba(15, 19, 36, 0.88)');
    ctx.fillStyle = scrim;
    ctx.fillRect(0, h * 0.48, w, h * 0.52);

    ctx.fillStyle = accent;
    ctx.fillRect(0, 0, 14, h);

    ctx.textAlign = 'left';
    ctx.textBaseline = 'top';
    const cat = (project?.category || 'PROJECT').toUpperCase();
    ctx.font = '700 20px ui-monospace, monospace';
    const pillW = Math.min(w - 140, ctx.measureText(cat).width + 34);
    ctx.fillStyle = accent;
    ctx.fillRect(46, h - 148, pillW, 36);
    ctx.fillStyle = '#0f172a';
    ctx.fillText(cat, 63, h - 139);

    ctx.fillStyle = '#ffffff';
    ctx.font = '800 50px system-ui, -apple-system, sans-serif';
    ctx.fillText(project?.title || 'Untitled Project', 46, h - 96);

    ctx.textAlign = 'right';
    ctx.fillStyle = 'rgba(255,255,255,0.8)';
    ctx.font = '700 22px ui-monospace, monospace';
    ctx.fillText(`${String(index + 1).padStart(2, '0')} / ${String(total).padStart(2, '0')}`, w - 42, 34);
    return;
  }

  const glow = ctx.createRadialGradient(w * 0.85, h * 0.2, 20, w * 0.85, h * 0.2, w * 0.65);
  glow.addColorStop(0, `${accent}55`);
  glow.addColorStop(1, 'rgba(24,26,36,0)');
  ctx.fillStyle = glow;
  ctx.fillRect(0, 0, w, h);

  ctx.strokeStyle = 'rgba(255,255,255,0.05)';
  ctx.lineWidth = 2;
  for (let x = 64; x < w; x += 64) {
    ctx.beginPath(); ctx.moveTo(x, 0); ctx.lineTo(x, h); ctx.stroke();
  }
  for (let y = 64; y < h; y += 64) {
    ctx.beginPath(); ctx.moveTo(0, y); ctx.lineTo(w, y); ctx.stroke();
  }

  ctx.fillStyle = accent;
  ctx.fillRect(0, 0, 18, h);

  const idxLabel = String(index + 1).padStart(2, '0');
  ctx.fillStyle = 'rgba(255,255,255,0.06)';
  ctx.font = '900 280px system-ui, -apple-system, sans-serif';
  ctx.textAlign = 'right';
  ctx.textBaseline = 'bottom';
  ctx.fillText(idxLabel, w - 40, h + 10);

  ctx.textAlign = 'left';
  ctx.textBaseline = 'top';
  const cat = (project?.category || 'PROJECT').toUpperCase();
  ctx.font = '700 22px ui-monospace, monospace';
  const pillW = Math.min(w - 140, ctx.measureText(cat).width + 38);
  ctx.fillStyle = accent;
  ctx.fillRect(58, 56, pillW, 42);
  ctx.fillStyle = '#0f172a';
  ctx.fillText(cat, 77, 65);

  ctx.textAlign = 'right';
  ctx.fillStyle = 'rgba(255,255,255,0.65)';
  ctx.font = '700 24px ui-monospace, monospace';
  ctx.fillText(`${idxLabel} / ${String(total).padStart(2, '0')}`, w - 54, 66);

  ctx.textAlign = 'left';
  ctx.fillStyle = '#ffffff';
  ctx.font = '800 68px system-ui, -apple-system, sans-serif';
  wrapText(ctx, project?.title || 'Untitled Project', 58, 138, w - 120, 76, 2);

  ctx.fillStyle = 'rgba(235,238,255,0.82)';
  ctx.font = '400 32px system-ui, -apple-system, sans-serif';
  wrapText(ctx, project?.description || '', 58, 300, w - 160, 46, 3);

  ctx.fillStyle = '#a3e635';
  ctx.fillRect(58, h - 66, 160, 10);
  ctx.fillStyle = 'rgba(255,255,255,0.55)';
  ctx.font = '600 22px ui-monospace, monospace';
  ctx.fillText('OPEN PROJECT →', 58, h - 104);
}

function createKeycap(letter, colorHex, textHex, size = 1.15) {
  const group = new THREE.Group();
  const bodyMat = new THREE.MeshStandardMaterial({
    color: colorHex,
    roughness: 0.42,
    metalness: 0.04,
  });

  const base = new THREE.Mesh(new THREE.BoxGeometry(size, size * 0.36, size), bodyMat);
  base.castShadow = true;
  base.receiveShadow = true;
  group.add(base);

  const topTex = makeKeycapTexture(letter, colorHex, textHex);
  const topMat = new THREE.MeshStandardMaterial({
    map: topTex,
    roughness: 0.35,
    metalness: 0.02,
  });
  const cap = new THREE.Mesh(
    new THREE.BoxGeometry(size * 0.86, size * 0.34, size * 0.86),
    [bodyMat, bodyMat, topMat, bodyMat, bodyMat, bodyMat]
  );
  cap.position.y = size * 0.33;
  cap.castShadow = true;
  cap.receiveShadow = true;
  group.add(cap);

  return group;
}

// Inline SVG icon definitions
const SVG_ICONS = {
  code: '<polyline points="16 18 22 12 16 6"/><polyline points="8 6 2 12 8 18"/>',
  pen: '<path d="M12 19l7-7 3 3-7 7-3-3z"/><path d="M18 13l-1.5-7.5L2 2l3.5 14.5L13 18l5-5z"/><path d="M2 2l7.586 7.586"/><circle cx="11" cy="11" r="2"/>',
  play: '<polygon points="6 4 20 12 6 20 6 4"/>',
  bot: '<rect x="3" y="11" width="18" height="10" rx="2"/><circle cx="12" cy="5" r="2"/><path d="M12 7v4"/><line x1="8" y1="16" x2="8.01" y2="16"/><line x1="16" y1="16" x2="16.01" y2="16"/>',
  search: '<circle cx="11" cy="11" r="8"/><line x1="21" y1="21" x2="16.65" y2="16.65"/>',
  bolt: '<polygon points="13 2 3 14 12 14 11 22 21 10 12 10 13 2"/>',
  target: '<circle cx="12" cy="12" r="10"/><circle cx="12" cy="12" r="6"/><circle cx="12" cy="12" r="2"/>',
  rocket: '<path d="M4.5 16.5c-1.5 1.26-2 5-2 5s3.74-.5 5-2c.71-.84.7-2.13-.09-2.91a2.18 2.18 0 0 0-2.91-.09z"/><path d="M12 15l-3-3a22 22 0 0 1 2-3.95A12.88 12.88 0 0 1 22 2c0 2.72-.78 7.5-6 11a22.35 22.35 0 0 1-4 2z"/>',
  shield: '<path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z"/><polyline points="9 12 11 14 15 10"/>',
  mail: '<path d="M4 4h16c1.1 0 2 .9 2 2v12c0 1.1-.9 2-2 2H4c-1.1 0-2-.9-2-2V6c0-1.1.9-2 2-2z"/><polyline points="22,6 12,13 2,6"/>',
  spark: '<path d="M12 2l2.4 7.2L22 12l-7.6 2.8L12 22l-2.4-7.2L2 12l7.6-2.8z"/>',
};

export function createScene(container, data, callbacks = {}) {
  const { onProjectSelect } = callbacks;
  const projects = data.projects?.length
    ? data.projects
    : [{ title: 'Your Project', description: 'Add projects in public/portfolio.json.', color: '#7c3aed' }];
  const experience = data.experience?.length
    ? data.experience
    : [{ period: 'NOW', role: data.role || 'Creator', company: data.name || 'Portfolio' }];

  const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true });
  renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = THREE.PCFSoftShadowMap;
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.05;
  container.append(renderer.domElement);

  const scene = new THREE.Scene();
  const fog = new THREE.Fog(MODES.day.fog, 28, 78);
  scene.fog = fog;

  const camera = new THREE.PerspectiveCamera(40, 1, 0.1, 180);

  // Lights
  const hemi = new THREE.HemisphereLight(MODES.day.hemiSky, MODES.day.hemiGround, MODES.day.hemiIntensity);
  scene.add(hemi);

  const sun = new THREE.DirectionalLight(MODES.day.sunColor, MODES.day.sunIntensity);
  sun.position.set(...MODES.day.sunPos);
  sun.castShadow = true;
  sun.shadow.mapSize.set(1024, 1024);
  sun.shadow.camera.near = 2;
  sun.shadow.camera.far = 110;
  sun.shadow.camera.left = -24;
  sun.shadow.camera.right = 24;
  sun.shadow.camera.top = 24;
  sun.shadow.camera.bottom = -24;
  sun.shadow.bias = -0.0005;
  scene.add(sun);

  const rim = new THREE.DirectionalLight(MODES.day.rimColor, MODES.day.rimIntensity);
  rim.position.set(-10, 6, -10);
  scene.add(rim);

  // Studio floor spanning all 7 chapters
  const floorMat = new THREE.MeshStandardMaterial({
    color: MODES.day.floor,
    roughness: 0.92,
    transparent: true,
    opacity: 0.55,
  });
  const floor = new THREE.Mesh(new THREE.PlaneGeometry(140, 220), floorMat);
  floor.rotation.x = -Math.PI / 2;
  floor.position.set(0, -1.6, -54);
  floor.receiveShadow = true;
  scene.add(floor);

  const floatingProps = [];
  const registerFloat = (obj, speed = 1, amp = 0.22, rotSpeed = 0.2) => {
    floatingProps.push({ obj, baseY: obj.position.y, phase: Math.random() * Math.PI * 2, speed, amp, rotSpeed });
  };

  const keycaps = [];

  // ---------------------------------------------------------------------------
  // 01 HERO (z = 0) — Name Mechanical Keycaps + Floating SVG Spark/Code Tiles
  // ---------------------------------------------------------------------------
  const heroGroup = new THREE.Group();
  heroGroup.position.set(2.1, 0, 0);
  scene.add(heroGroup);

  const nameWords = (data.name || 'VOXFOLIO')
    .trim()
    .split(/\s+/)
    .slice(0, 2)
    .map((w) => w.slice(0, 8));
  const palette = [['#7c3aed', '#ffffff'], ['#f6f4ef', '#1a1b20'], ['#1a1b20', '#ffffff'], ['#f6f4ef', '#1a1b20'], ['#a3e635', '#17233f']];

  nameWords.forEach((word, row) => {
    const chars = word.split('');
    const spacing = 1.22;
    const wTotal = (chars.length - 1) * spacing;
    chars.forEach((ch, col) => {
      let [bg, fg] = palette[(col + row * 2) % palette.length];
      if (row === 0 && col === 0) [bg, fg] = ['#7c3aed', '#ffffff'];
      if (row === nameWords.length - 1 && col === chars.length - 1) [bg, fg] = ['#a3e635', '#17233f'];
      const key = createKeycap(ch, bg, fg, 1.08);
      key.position.set(col * spacing - wTotal / 2, row === 0 ? 0.55 : -0.35, row === 0 ? -0.4 : 0.9);
      key.rotation.y = (col - chars.length / 2) * 0.04;
      key.userData = { baseY: key.position.y, press: 0, isKeycap: true };
      key.traverse((c) => (c.userData.keycap = key));
      heroGroup.add(key);
      keycaps.push(key);
    });
  });

  const heroCode = makeIconTile('#1a1b20', '#a3e635', SVG_ICONS.code, 'BUILD');
  heroCode.position.set(-2.9, 2.15, -0.8);
  heroCode.scale.setScalar(0.85);
  heroCode.rotation.y = 0.25;
  heroGroup.add(heroCode);
  registerFloat(heroCode, 1.1, 0.24, 0.08);

  const heroSpark = makeIconTile('#7c3aed', '#ffffff', SVG_ICONS.spark, '3D');
  heroSpark.position.set(3.0, 2.25, -0.2);
  heroSpark.scale.setScalar(0.8);
  heroSpark.rotation.y = -0.25;
  heroGroup.add(heroSpark);
  registerFloat(heroSpark, 1.3, 0.22, -0.08);

  // ---------------------------------------------------------------------------
  // 02 ABOUT (z = -18) — Minimalist Desk & Glowing Chart Monitor
  // ---------------------------------------------------------------------------
  const aboutGroup = new THREE.Group();
  aboutGroup.position.set(-2.5, 0, -18);
  aboutGroup.rotation.y = 0.28;
  scene.add(aboutGroup);

  const deskMat = new THREE.MeshStandardMaterial({ color: 0xf6f4ef, roughness: 0.55 });
  const legMat = new THREE.MeshStandardMaterial({ color: 0x1a1b20, roughness: 0.5 });

  const deskTop = new THREE.Mesh(new THREE.BoxGeometry(5.5, 0.26, 2.7), deskMat);
  deskTop.position.set(0, -0.2, 0);
  deskTop.castShadow = true;
  deskTop.receiveShadow = true;
  aboutGroup.add(deskTop);

  [[-2.35, -0.9, -0.95], [2.35, -0.9, -0.95], [-2.35, -0.9, 0.95], [2.35, -0.9, 0.95]].forEach(([x, y, z]) => {
    const leg = new THREE.Mesh(new THREE.BoxGeometry(0.22, 1.4, 0.22), legMat);
    leg.position.set(x, y, z);
    leg.castShadow = true;
    aboutGroup.add(leg);
  });

  const monitor = new THREE.Mesh(new THREE.BoxGeometry(3.4, 2.15, 0.22), legMat);
  monitor.position.set(0, 1.5, -0.62);
  monitor.castShadow = true;
  aboutGroup.add(monitor);

  const screen = new THREE.Mesh(
    new THREE.PlaneGeometry(3.12, 1.88),
    new THREE.MeshBasicMaterial({ map: makeScreenTexture('METRICS • LIVE', '#7c3aed') })
  );
  screen.position.set(0, 1.5, -0.5);
  aboutGroup.add(screen);

  const kb = new THREE.Mesh(new THREE.BoxGeometry(2.1, 0.12, 0.7), legMat);
  kb.position.set(0, 0.0, 0.5);
  kb.castShadow = true;
  aboutGroup.add(kb);

  const mug = new THREE.Mesh(
    new THREE.CylinderGeometry(0.22, 0.2, 0.44, 16),
    new THREE.MeshStandardMaterial({ color: 0xff7a59, roughness: 0.4 })
  );
  mug.position.set(1.85, 0.16, 0.38);
  mug.castShadow = true;
  aboutGroup.add(mug);

  // ---------------------------------------------------------------------------
  // 03 CRAFT (z = -36) — Floating SVG Icon Tiles (Code, Design, Motion)
  // ---------------------------------------------------------------------------
  const craftGroup = new THREE.Group();
  craftGroup.position.set(-2.3, 0.7, -36);
  scene.add(craftGroup);

  const craftTiles = [
    makeIconTile('#1e1b4b', '#c4b5fd', SVG_ICONS.code, 'DEV'),
    makeIconTile('#f6f4ef', '#7c3aed', SVG_ICONS.pen, 'UX / UI'),
    makeIconTile('#171923', '#a3e635', SVG_ICONS.play, 'MOTION'),
  ];
  const craftPos = [
    [-2.05, 0.55, 0.2, 0.22],
    [0.0, 1.45, -0.45, 0],
    [2.05, 0.45, 0.25, -0.22],
  ];
  craftTiles.forEach((tile, i) => {
    const [x, y, z, ry] = craftPos[i];
    tile.position.set(x, y, z);
    tile.rotation.y = ry;
    tile.scale.setScalar(1.22);
    craftGroup.add(tile);
    registerFloat(tile, 0.95 + i * 0.18, 0.24, 0.06 * (i % 2 ? -1 : 1));
  });

  // ---------------------------------------------------------------------------
  // 04 AI (z = -54) — Floating SVG AI Workflow Icon Grid
  // ---------------------------------------------------------------------------
  const aiGroup = new THREE.Group();
  aiGroup.position.set(-2.3, 0.65, -54);
  scene.add(aiGroup);

  const aiDefs = [
    ['#1a1b20', '#38bdf8', SVG_ICONS.search, 'RESEARCH'],
    ['#1a1b20', '#fbbf24', SVG_ICONS.bolt, 'SPEED'],
    ['#7c3aed', '#ffffff', SVG_ICONS.bot, 'AI'],
    ['#f6f4ef', '#ff7a59', SVG_ICONS.target, 'PRECISION'],
    ['#1e1b4b', '#c4b5fd', SVG_ICONS.rocket, 'DEPLOY'],
    ['#171923', '#a3e635', SVG_ICONS.shield, 'SECURITY'],
  ];
  aiDefs.forEach(([bg, acc, svg, lbl], i) => {
    const tile = makeIconTile(bg, acc, svg, lbl);
    const col = i % 3;
    const row = Math.floor(i / 3);
    tile.position.set((col - 1) * 1.95, row === 0 ? 1.15 : -0.7, row === 0 ? -0.35 : 0.25);
    tile.rotation.y = (col - 1) * -0.16;
    tile.scale.setScalar(1.0);
    aiGroup.add(tile);
    registerFloat(tile, 0.85 + i * 0.12, 0.18, 0.05 * (i % 2 ? -1 : 1));
  });

  // ---------------------------------------------------------------------------
  // 05 WORK (z = -72) — Cream Showcase Frame w/ Swappable Project Images
  // ---------------------------------------------------------------------------
  const workGroup = new THREE.Group();
  workGroup.position.set(-2.3, 0.55, -72);
  workGroup.rotation.y = 0.22;
  scene.add(workGroup);

  const frameMat = new THREE.MeshStandardMaterial({ color: 0xf6f4ef, roughness: 0.45 });
  const showcaseFrame = new THREE.Mesh(new THREE.BoxGeometry(6.1, 3.8, 0.42), frameMat);
  showcaseFrame.castShadow = true;
  showcaseFrame.receiveShadow = true;
  workGroup.add(showcaseFrame);

  const innerBevel = new THREE.Mesh(new THREE.BoxGeometry(5.75, 3.45, 0.45), legMat);
  workGroup.add(innerBevel);

  const cardCanvas = document.createElement('canvas');
  cardCanvas.width = 1024;
  cardCanvas.height = 620;
  let activeProject = 0;
  const imageCache = new Map();

  const cardTex = new THREE.CanvasTexture(cardCanvas);
  cardTex.colorSpace = THREE.SRGBColorSpace;
  cardTex.anisotropy = 4;

  function renderActiveProjectCard() {
    const p = projects[activeProject];
    const url = (p?.image || '').trim();
    if (!url) {
      drawProjectCard(cardCanvas, p, activeProject, projects.length, null);
      cardTex.needsUpdate = true;
      return;
    }
    if (imageCache.has(url)) {
      drawProjectCard(cardCanvas, p, activeProject, projects.length, imageCache.get(url));
      cardTex.needsUpdate = true;
      return;
    }
    drawProjectCard(cardCanvas, p, activeProject, projects.length, null);
    cardTex.needsUpdate = true;
    const img = new Image();
    img.crossOrigin = 'anonymous';
    img.onload = () => {
      imageCache.set(url, img);
      if (projects[activeProject]?.image?.trim() === url) {
        drawProjectCard(cardCanvas, projects[activeProject], activeProject, projects.length, img);
        cardTex.needsUpdate = true;
      }
    };
    img.onerror = () => imageCache.set(url, null);
    img.src = url;
  }
  renderActiveProjectCard();

  const showcaseScreen = new THREE.Mesh(
    new THREE.PlaneGeometry(5.5, 3.22),
    new THREE.MeshBasicMaterial({ map: cardTex })
  );
  showcaseScreen.position.z = 0.24;
  workGroup.add(showcaseScreen);

  const workBase = new THREE.Mesh(new THREE.BoxGeometry(3.1, 0.32, 1.25), legMat);
  workBase.position.set(0, -2.05, 0);
  workBase.castShadow = true;
  workGroup.add(workBase);

  const accentBadge = new THREE.Mesh(
    new THREE.OctahedronGeometry(0.42, 0),
    new THREE.MeshStandardMaterial({ color: projects[0].color || '#7c3aed', roughness: 0.3 })
  );
  accentBadge.position.set(3.35, 1.7, 0.35);
  accentBadge.castShadow = true;
  workGroup.add(accentBadge);
  registerFloat(accentBadge, 1.2, 0.26, 0.55);

  let cardPop = 0;

  // ---------------------------------------------------------------------------
  // 06 PATH (z = -90) — Purple Timeline Rail & Diamond Pedestals + Moving Orb
  // ---------------------------------------------------------------------------
  const pathGroup = new THREE.Group();
  pathGroup.position.set(-2.2, -0.35, -90);
  pathGroup.rotation.y = 0.18;
  scene.add(pathGroup);

  const railLen = Math.max(6.5, experience.length * 2.5);
  const rail = new THREE.Mesh(
    new THREE.BoxGeometry(railLen, 0.26, 0.72),
    new THREE.MeshStandardMaterial({ color: 0x7c3aed, roughness: 0.35 })
  );
  rail.position.y = -1.1;
  rail.castShadow = true;
  rail.receiveShadow = true;
  pathGroup.add(rail);

  const badgeColors = [0x38bdf8, 0xff7a59, 0xa3e635, 0x8b5cf6];
  experience.forEach((_, i) => {
    const t = experience.length === 1 ? 0.5 : i / (experience.length - 1);
    const x = (t - 0.5) * (railLen - 1.6);

    const sphere = new THREE.Mesh(
      new THREE.SphereGeometry(0.22, 14, 14),
      new THREE.MeshStandardMaterial({ color: 0xffffff, roughness: 0.25 })
    );
    sphere.position.set(x, -0.88, 0);
    pathGroup.add(sphere);

    const h = 1.6 + (i % 3) * 0.6;
    const ped = new THREE.Mesh(
      new THREE.BoxGeometry(0.68, h, 0.68),
      new THREE.MeshStandardMaterial({ color: 0xf6f4ef, roughness: 0.5 })
    );
    ped.position.set(x, -0.95 + h / 2, -0.85);
    ped.castShadow = true;
    pathGroup.add(ped);

    const diamond = new THREE.Mesh(
      new THREE.OctahedronGeometry(0.42, 0),
      new THREE.MeshStandardMaterial({ color: badgeColors[i % badgeColors.length], roughness: 0.28 })
    );
    diamond.position.set(x, -0.95 + h + 0.78, -0.85);
    diamond.castShadow = true;
    pathGroup.add(diamond);
    registerFloat(diamond, 1.0 + i * 0.15, 0.18, 0.55);
  });

  // Glowing marker orb sliding along the rail as you scroll
  const pathOrb = new THREE.Mesh(
    new THREE.OctahedronGeometry(0.44, 0),
    new THREE.MeshStandardMaterial({ color: 0xa3e635, roughness: 0.25, metalness: 0.1 })
  );
  pathOrb.position.set(0, -0.3, 0.35);
  pathOrb.castShadow = true;
  pathGroup.add(pathOrb);

  // ---------------------------------------------------------------------------
  // 07 CONTACT (z = -108) — Giant Lime Keycap + Floating Mail SVG Badge
  // ---------------------------------------------------------------------------
  const contactGroup = new THREE.Group();
  contactGroup.position.set(2.3, -0.15, -108);
  contactGroup.rotation.y = -0.3;
  scene.add(contactGroup);

  const hiKey = createKeycap('HI', '#a3e635', '#17233f', 2.55);
  hiKey.position.y = -0.25;
  hiKey.userData = { baseY: -0.25, press: 0, isKeycap: true };
  hiKey.traverse((c) => (c.userData.keycap = hiKey));
  contactGroup.add(hiKey);
  keycaps.push(hiKey);

  const mailTile = makeIconTile('#7c3aed', '#ffffff', SVG_ICONS.mail, 'SAY HI');
  mailTile.position.set(-1.95, 1.9, -0.35);
  mailTile.rotation.y = 0.25;
  mailTile.scale.setScalar(0.95);
  contactGroup.add(mailTile);
  registerFloat(mailTile, 1.05, 0.26, 0.08);

  [0x7c3aed, 0xff7a59, 0xf6f4ef].forEach((c, i) => {
    const book = new THREE.Mesh(
      new THREE.BoxGeometry(0.95, 0.2, 0.68),
      new THREE.MeshStandardMaterial({ color: c, roughness: 0.5 })
    );
    book.position.set(1.9, -1.25 + i * 0.21, 0.4);
    book.rotation.y = -i * 0.14;
    book.castShadow = true;
    contactGroup.add(book);
  });

  // ---------------------------------------------------------------------------
  // Camera Waypoints for all 7 Chapters
  // ---------------------------------------------------------------------------
  const waypoints = [
    { pos: new THREE.Vector3(0.0, 2.3, 9.8), look: new THREE.Vector3(0.6, 0.4, 0) },
    { pos: new THREE.Vector3(0.8, 2.4, -9.0), look: new THREE.Vector3(-0.8, 0.8, -18) },
    { pos: new THREE.Vector3(0.6, 1.9, -26.8), look: new THREE.Vector3(-0.8, 0.8, -36) },
    { pos: new THREE.Vector3(0.6, 1.8, -44.6), look: new THREE.Vector3(-0.8, 0.8, -54) },
    { pos: new THREE.Vector3(0.8, 1.3, -62.2), look: new THREE.Vector3(-0.9, 0.55, -72) },
    { pos: new THREE.Vector3(0.6, 2.0, -79.8), look: new THREE.Vector3(-0.9, 0.3, -90) },
    { pos: new THREE.Vector3(-0.5, 2.0, -98.6), look: new THREE.Vector3(0.8, 0.65, -108) },
  ];

  let targetProgress = 0;
  let currentProgress = 0;
  let pointerX = 0;
  let pointerY = 0;
  let targetMode = MODES.day;

  const tmpPos = new THREE.Vector3();
  const tmpLook = new THREE.Vector3();
  const tmpColor = new THREE.Color();
  const still = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  const raycaster = new THREE.Raycaster();
  window.addEventListener('pointermove', (e) => {
    pointerX = (e.clientX / window.innerWidth) * 2 - 1;
    pointerY = -(e.clientY / window.innerHeight) * 2 + 1;
  });

  window.addEventListener('click', (e) => {
    if (e.target.closest('a, button, input, .panel, .hud, .topbar')) return;
    const ndc = new THREE.Vector2(
      (e.clientX / window.innerWidth) * 2 - 1,
      -(e.clientY / window.innerHeight) * 2 + 1
    );
    raycaster.setFromCamera(ndc, camera);
    const keyHits = raycaster.intersectObjects(keycaps, true);
    if (keyHits.length) {
      const k = keyHits[0].object.userData.keycap;
      if (k) k.userData.press = 1;
      return;
    }
    const screenHit = raycaster.intersectObject(showcaseScreen);
    if (screenHit.length && onProjectSelect) {
      onProjectSelect((activeProject + 1) % projects.length);
    }
  });

  const updateSize = () => {
    const w = container.clientWidth || window.innerWidth;
    const h = container.clientHeight || window.innerHeight;
    renderer.setSize(w, h);
    camera.aspect = w / h;
    camera.zoom = w < 720 ? 0.78 : 1;
    camera.updateProjectionMatrix();
  };
  new ResizeObserver(updateSize).observe(container);
  updateSize();

  function setProgress(p) {
    targetProgress = Math.max(0, Math.min(1, p));
  }
  function setMode(modeName) {
    if (MODES[modeName]) targetMode = MODES[modeName];
  }
  function setProject(index) {
    if (!projects.length) return;
    activeProject = ((index % projects.length) + projects.length) % projects.length;
    renderActiveProjectCard();
    accentBadge.material.color.set(projects[activeProject].color || '#7c3aed');
    cardPop = 1;
  }

  renderer.setAnimationLoop((time) => {
    const t = time * 0.001;
    currentProgress += (targetProgress - currentProgress) * (still ? 1 : 0.08);

    const segCount = waypoints.length - 1;
    const scaled = currentProgress * segCount;
    const idx = Math.min(segCount - 1, Math.floor(scaled));
    const localT = scaled - idx;
    const smoothT = localT * localT * (3 - 2 * localT);

    tmpPos.lerpVectors(waypoints[idx].pos, waypoints[idx + 1].pos, smoothT);
    tmpLook.lerpVectors(waypoints[idx].look, waypoints[idx + 1].look, smoothT);

    if (!still) {
      tmpPos.x += pointerX * 0.6;
      tmpPos.y += pointerY * 0.3;
    }

    camera.position.copy(tmpPos);
    camera.lookAt(tmpLook);

    hemi.color.lerp(tmpColor.setHex(targetMode.hemiSky), 0.08);
    hemi.groundColor.lerp(tmpColor.setHex(targetMode.hemiGround), 0.08);
    hemi.intensity += (targetMode.hemiIntensity - hemi.intensity) * 0.08;
    sun.color.lerp(tmpColor.setHex(targetMode.sunColor), 0.08);
    sun.intensity += (targetMode.sunIntensity - sun.intensity) * 0.08;
    rim.color.lerp(tmpColor.setHex(targetMode.rimColor), 0.08);
    rim.intensity += (targetMode.rimIntensity - rim.intensity) * 0.08;
    fog.color.lerp(tmpColor.setHex(targetMode.fog), 0.08);
    floorMat.color.lerp(tmpColor.setHex(targetMode.floor), 0.08);

    // Slide the lime path orb along the timeline rail
    const pathCenter = 5 / segCount;
    const pathOffset = Math.max(-1, Math.min(1, (currentProgress - pathCenter) * 4));
    pathOrb.position.x = pathOffset * (railLen * 0.38);
    if (!still) {
      pathOrb.rotation.y += 0.025;
      pathOrb.position.y = -0.3 + Math.sin(t * 2.2) * 0.14;
    }

    keycaps.forEach((k, i) => {
      k.userData.press = k.userData.press > 0.01 ? k.userData.press * 0.85 : 0;
      const idle = still ? 0 : Math.sin(t * 1.6 + i * 0.45) * 0.05;
      k.position.y = k.userData.baseY + idle - k.userData.press * 0.22;
    });

    if (cardPop > 0.005) {
      cardPop *= 0.86;
      const s = 1 + cardPop * 0.055;
      workGroup.scale.set(s, s, s);
    } else {
      workGroup.scale.set(1, 1, 1);
    }

    if (!still) {
      floatingProps.forEach((item) => {
        item.obj.position.y = item.baseY + Math.sin(t * item.speed + item.phase) * item.amp;
        item.obj.rotation.y += item.rotSpeed * 0.01;
      });
    }

    renderer.render(scene, camera);
  });

  return { setProgress, setMode, setProject };
}
