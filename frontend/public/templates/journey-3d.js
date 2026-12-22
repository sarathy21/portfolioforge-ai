/*
 * Port of sarathy.me's public/sarathy-journey.js: the full-screen 3D journey, for the "Journey 3D" template.
 * Scenes, motion and styling are the original's. Changed: it starts from a root element (data-* attributes give the
 * chapter ids, initial and handle), skips chapters the portfolio does not have, and reads this template's markup.
 */
(() => {
  const KEYS = ['curiosity', 'build', 'stack', 'journey', 'response'];
  let pending = null, three = null;
  window.journey3dStart = root => {
    pending = root;
    // No WebGL: leave the page as it is, with every section readable.
    const probe = document.createElement('canvas');
    if (!(probe.getContext('webgl2') || probe.getContext('webgl'))) return;
    if (window.THREE) return start(window.THREE);
    if (three) return;
    three = document.createElement('script');
    three.src = 'https://cdnjs.cloudflare.com/ajax/libs/three.js/r128/three.min.js';
    three.integrity = 'sha384-CI3ELBVUz9XQO+97x6nwMDPosPR5XvsxW2ua7N1Xeygeh1IxtgqtCkGfQY9WWdHu';
    three.crossOrigin = 'anonymous';
    three.onload = () => { if (pending) start(window.THREE); };
    document.head.appendChild(three);
  };
  window.journey3dStop = () => { pending = null; window.sarathyJourney?.destroy(); };

  function start(T) {
    const root = pending;
    if (window.sarathyJourney || !root?.isConnected) return;
    const has = key => !!(root.dataset[key] && document.getElementById(root.dataset[key]));
    const PRESENT = KEYS.filter(has), IDS = PRESENT.map(k => root.dataset[k]), N = IDS.length;
    if (!N) return;
    const ROUTES = ['/' + root.dataset.handle, ...IDS.map(i => '/' + i)];
    const debug = /[?&]journey-debug\b/.test(location.search), FULL = true;
    const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
    const CELL = 12, PAD = 20, EDGE = 12, MIN = 150;

    // ---------- canvas layer: above section backgrounds, below the header (z-50) and chapter bar (z-40) ----------
    const canvas = document.createElement('canvas');
    canvas.setAttribute('aria-hidden', 'true');
    canvas.style.cssText = `position:fixed;inset:0;width:100%;height:100%;z-index:${FULL ? 0 : 30};pointer-events:none;opacity:0;transition:opacity .25s`;
    const stages = [], style = document.createElement('style');
    if (FULL) {
      // layout only: sections become translucent panels over the 3D; content is untouched
      style.textContent = `
        main, footer { position: relative; z-index: 1; }
        main > section, ${IDS.map(i => '#' + i).join(',')} { background-color: var(--r-canvas) !important; position: relative; z-index: 1; }
        main > section:first-child { background-color: color-mix(in srgb, var(--r-canvas) 55%, transparent) !important; }
        @media (max-aspect-ratio: 4/5) { main > section:first-child { background-color: var(--r-canvas) !important; } }
        ${IDS.map(i => "#" + i).join(",")} { height: 0 !important; min-height: 0 !important; padding: 0 !important; margin: 0 !important; border: 0 !important; overflow: hidden !important; }
        .sj-stage { height: 100vh; position: relative; z-index: 1; }
        .sj-stage[data-hint]::after { content: attr(data-hint); position: absolute; left: 50%; top: 96px; transform: translateX(-50%); font: 500 12px ui-monospace, monospace; letter-spacing: .08em; text-transform: uppercase; padding: 8px 14px; border-radius: 999px; background: #0E1330; color: #D6F25B; white-space: nowrap; }
        .sj-modal { position: fixed; inset: 0; z-index: 60; display: flex; align-items: center; justify-content: center; padding: 24px; background: rgba(14,19,48,.45); backdrop-filter: blur(6px); animation: sjIn .25s ease-out; }
        .sj-modal > div { position: relative; width: min(880px, 100%); max-height: 86vh; overflow: auto; background: var(--r-canvas); border-radius: 24px; padding: 56px 28px 28px; box-shadow: 0 30px 80px rgba(14,19,48,.35); animation: sjUp .35s cubic-bezier(.22,1,.36,1); }
        .sj-modal button.sj-x { position: absolute; top: 14px; right: 14px; width: 44px; height: 44px; border-radius: 50%; border: 1px solid #DCDFEC; background: #fff; font-size: 22px; cursor: pointer; }
        @keyframes sjIn { from { opacity: 0 } } @keyframes sjUp { from { opacity: 0; transform: translateY(24px) scale(.97) } }
        @media (prefers-reduced-motion: reduce) { .sj-modal, .sj-modal > div { animation: none } }
        .sj-stage + section { border-top-left-radius: 28px; border-top-right-radius: 28px; box-shadow: 0 -18px 40px rgba(17,19,28,.06); }`;
      document.head.appendChild(style);
      for (const id of IDS) { const st = document.createElement('div'); st.className = 'sj-stage'; st.setAttribute('aria-hidden', 'true'); document.getElementById(id).after(st); stages.push(st); st.dataset.hint = id === root.dataset.response ? 'Click a card to reach me' : id === root.dataset.curiosity ? 'Click the board to read my story' : 'Click any card to open it'; }
    }
    root.appendChild(canvas);
    let dbg = null;
    if (debug) { dbg = document.createElement('div'); dbg.style.cssText = 'position:fixed;z-index:31;pointer-events:none;outline:2px dashed #d6f55b'; document.body.appendChild(dbg); }

    // ---------- free-space finder ----------
    const MEDIA = new Set(['IMG', 'SVG', 'svg', 'VIDEO', 'CANVAS', 'IFRAME', 'BUTTON', 'INPUT', 'TEXTAREA', 'SELECT', 'PICTURE']);
    const SKIP = new Set(['SCRIPT', 'STYLE', 'NOSCRIPT', 'TEMPLATE', 'HEAD', 'META', 'LINK', 'BR', 'SOURCE']);
    const clear = c => !c || c === 'transparent' || /rgba\(.*,\s*0\)$/.test(c);
    let texts = [], boxes = [];
    function collect() {
      texts = []; boxes = [];
      const walker = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT);
      for (let n; (n = walker.nextNode());) if (n.nodeValue.trim() && !SKIP.has(n.parentElement?.tagName)) texts.push(n);
      for (const el of document.body.querySelectorAll('*')) {
        if (el === canvas || el === dbg || SKIP.has(el.tagName)) continue;
        if (el.closest('svg') && el.tagName.toLowerCase() !== 'svg') continue;
        if (MEDIA.has(el.tagName)) { boxes.push({ el, full: true }); continue; }
        if (el.matches('html,body,main,section')) continue;
        const cs = getComputedStyle(el);
        if (cs.visibility === 'hidden' || +cs.opacity === 0) continue;
        const secBg = getComputedStyle(el.closest('section') || document.body).backgroundColor;
        const fixed = cs.position === 'fixed' || cs.position === 'sticky';
        const paint = (!clear(cs.backgroundColor) && cs.backgroundColor !== secBg) || cs.backgroundImage !== 'none' || cs.boxShadow !== 'none';
        const sides = ['Top', 'Right', 'Bottom', 'Left'].filter(s => parseFloat(cs['border' + s + 'Width']) > 0 && !clear(cs['border' + s + 'Color']));
        if (fixed || paint) boxes.push({ el, full: true });
        else if (sides.length) boxes.push({ el, full: false, sides });
      }
    }
    let collectTimer = 0;
    const recollect = () => { clearTimeout(collectTimer); collectTimer = setTimeout(() => { collect(); dirty = true; }, 150); };
    const mo = new MutationObserver(muts => { if (!FULL && muts.some(m => m.target !== canvas && m.target !== dbg)) recollect(); });
    mo.observe(document.body, { subtree: true, childList: true, characterData: true, attributes: true, attributeFilter: ['class', 'style', 'hidden'] });

    let cols = 0, rows = 0, occ = new Uint8Array(0), heights = new Int32Array(0);
    const range = document.createRange();
    function mark(l, t, r, b) {
      const c0 = Math.max(0, Math.floor((l - PAD) / CELL)), c1 = Math.min(cols - 1, Math.floor((r + PAD) / CELL));
      const r0 = Math.max(0, Math.floor((t - PAD) / CELL)), r1 = Math.min(rows - 1, Math.floor((b + PAD) / CELL));
      for (let y = r0; y <= r1; y++) occ.fill(1, y * cols + c0, y * cols + c1 + 1);
    }
    function findSpace(prev) {
      const vw = innerWidth, vh = innerHeight;
      cols = Math.ceil(vw / CELL); rows = Math.ceil(vh / CELL);
      if (occ.length !== cols * rows) { occ = new Uint8Array(cols * rows); heights = new Int32Array(cols); }
      occ.fill(0); heights.fill(0);
      const e = Math.ceil(EDGE / CELL);
      for (let y = 0; y < rows; y++) for (let x = 0; x < cols; x++) if (y < e || y >= rows - e || x < e || x >= cols - e) occ[y * cols + x] = 1;
      const vis = (r) => r.bottom > 0 && r.top < vh && r.right > 0 && r.left < vw && r.width + r.height > 0;
      for (const n of texts) {
        const p = n.parentElement; if (!p) continue;
        const pr = p.getBoundingClientRect(); if (!vis(pr)) continue;
        range.selectNodeContents(n);
        for (const r of range.getClientRects()) if (r.width) mark(r.left, r.top, r.right, r.bottom);
      }
      for (const { el, full, sides } of boxes) {
        const r = el.getBoundingClientRect(); if (!vis(r)) continue;
        if (full) { mark(r.left, r.top, r.right, r.bottom); continue; }
        for (const s of sides) {
          if (s === 'Top') mark(r.left, r.top, r.right, r.top);
          if (s === 'Bottom') mark(r.left, r.bottom, r.right, r.bottom);
          if (s === 'Left') mark(r.left, r.top, r.left, r.bottom);
          if (s === 'Right') mark(r.right, r.top, r.right, r.bottom);
        }
      }
      // largest well-shaped empty rectangle (histogram method), preferring the current one to avoid jumping
      let best = null, bestScore = 0;
      const shape = (w, h) => { const W = Math.min(w, h * 1.6), H = Math.min(h, w * 1.6); return { W, H, s: W * H }; };
      const stack = new Int32Array(cols + 1);
      for (let y = 0; y < rows; y++) {
        for (let x = 0; x < cols; x++) heights[x] = occ[y * cols + x] ? 0 : heights[x] + 1;
        let sp = 0;
        for (let x = 0; x <= cols; x++) {
          const h = x < cols ? heights[x] : 0;
          while (sp && heights[stack[sp - 1]] >= h) {
            const H = heights[stack[--sp]], left = sp ? stack[sp - 1] + 1 : 0, w = (x - left) * CELL, hp = H * CELL;
            if (w >= MIN && hp >= MIN) {
              const sh = shape(w, hp);
              if (sh.s > bestScore) { bestScore = sh.s; best = { x: left * CELL + (w - sh.W) / 2, y: (y - H + 1) * CELL + (hp - sh.H) / 2, w: sh.W, h: sh.H }; }
            }
          }
          stack[sp++] = x;
        }
      }
      if (prev && best) {  // keep the current region while it is still free and nearly as good
        const free = (() => {
          const c0 = Math.floor(prev.x / CELL), c1 = Math.ceil((prev.x + prev.w) / CELL) - 1, r0 = Math.floor(prev.y / CELL), r1 = Math.ceil((prev.y + prev.h) / CELL) - 1;
          if (c0 < 0 || r0 < 0 || c1 >= cols || r1 >= rows) return false;
          for (let y = r0; y <= r1; y++) for (let x = c0; x <= c1; x++) if (occ[y * cols + x]) return false;
          return true;
        })();
        if (free && prev.w * prev.h >= bestScore * 0.75) return prev;
      }
      return best;
    }

    // ---------- 3D world ----------
    const BLUE = 0x3d3df5, LIME = 0xd6f55b, INK = 0x11131c;
    const pick = (sel, fb) => { const el = typeof sel === 'string' ? document.querySelector(sel) : sel; return el ? getComputedStyle(el).fontFamily : fb; };
    const monoEl = [...document.querySelectorAll('span,div,p')].find(e => e.childElementCount === 0 && /^GET \//.test(e.textContent.trim()));
    const FONT_HEAD = pick('h1', 'system-ui, sans-serif'), FONT_MONO = pick(monoEl, 'ui-monospace, monospace');

    const renderer = new T.WebGLRenderer({ canvas, antialias: true, alpha: true });
    renderer.setPixelRatio(Math.min(devicePixelRatio * 1.25, 2.5));
    const MAXANISO = renderer.capabilities.getMaxAnisotropy();
    const PORTRAIT = () => FULL && innerWidth / innerHeight < 0.8;  // phones: each scene is framed to fill the screen
    renderer.setClearColor(0x000000, 0);
    renderer.outputEncoding = T.sRGBEncoding;
    renderer.toneMapping = T.NoToneMapping;  // brand colours must come out exactly as on the site
    const scene = new T.Scene();
    const camera = new T.PerspectiveCamera(38, 1, 0.1, 80);
    const srgb = h => new T.Color(h).convertSRGBToLinear();

    { // soft studio reflections for the glossy packet
      const env = new T.Scene(), g = new T.SphereGeometry(10, 32, 16), cs = [], p = g.attributes.position;
      for (let i = 0; i < p.count; i++) { const c = srgb(0xf5f6fa).lerp(srgb(0xb9bde0), Math.max(0, -p.getY(i) / 10)); cs.push(c.r, c.g, c.b); }
      g.setAttribute('color', new T.Float32BufferAttribute(cs, 3));
      env.add(new T.Mesh(g, new T.MeshBasicMaterial({ vertexColors: true, side: T.BackSide })));
      const panel = (x, y, z, s) => { const m = new T.Mesh(new T.PlaneGeometry(s, s), new T.MeshBasicMaterial({ color: 0xffffff, side: T.DoubleSide })); m.position.set(x, y, z); m.lookAt(0, 0, 0); env.add(m); };
      panel(0, 8, 3, 7); panel(-7, 2, 5, 4); panel(7, 3, -4, 3);
      const pm = new T.PMREMGenerator(renderer);
      scene.environment = pm.fromScene(env, 0.02).texture;
      pm.dispose();
    }
    scene.add(new T.HemisphereLight(0xffffff, 0x9aa0c8, 0.8));
    const key = new T.DirectionalLight(0xffffff, 0.9); key.position.set(3, 6, 5); scene.add(key);

    const std = (c, o = {}) => new T.MeshStandardMaterial(Object.assign({ color: srgb(c), roughness: 0.45, metalness: 0.05 }, o));
    const M = { blue: std(BLUE), lime: std(LIME), white: std(0xffffff, { roughness: 0.55 }), ink: std(INK, { roughness: 0.5 }),
      blueGlow: std(BLUE, { emissive: srgb(BLUE), emissiveIntensity: 0.25 }) };
    const add = (geo, mat, x = 0, y = 0, z = 0, parent = scene) => { const m = new T.Mesh(geo, mat); m.position.set(x, y, z); parent.add(m); return m; };
    function tex(draw, w, h) {
      const c = document.createElement('canvas'); c.width = w; c.height = h;
      draw(c.getContext('2d'), w, h);
      const t = new T.CanvasTexture(c); t.encoding = T.sRGBEncoding; t.anisotropy = MAXANISO; return t;
    }
    function pill(g, w, h, r, fill) { g.fillStyle = fill; g.beginPath(); g.moveTo(r, 0); g.arcTo(w, 0, w, h, r); g.arcTo(w, h, 0, h, r); g.arcTo(0, h, 0, 0, r); g.arcTo(0, 0, w, 0, r); g.fill(); }
    function label(text, { w = 512, h = 160, bg = null, fg = '#11131c', font = `600 72px ${FONT_MONO}`, r = 28 } = {}) {
      const map = tex((g) => { if (bg) pill(g, w, h, r, bg); g.fillStyle = fg; g.font = font; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(text, w / 2, h / 2 + 4); }, w, h);
      return new T.MeshBasicMaterial({ map, transparent: true, depthWrite: false, toneMapped: false });
    }
    function roundedBox(size, radius, seg) {  // a box whose edges are rounded: push each vertex out from an inner box
      const g = new T.BoxGeometry(size, size, size, seg, seg, seg), p = g.attributes.position, v = new T.Vector3(), q = new T.Vector3(), ih = size / 2 - radius;
      for (let i = 0; i < p.count; i++) {
        v.fromBufferAttribute(p, i);
        q.set(Math.max(-ih, Math.min(ih, v.x)), Math.max(-ih, Math.min(ih, v.y)), Math.max(-ih, Math.min(ih, v.z)));
        const d = v.clone().sub(q); if (d.lengthSq() > 0) v.copy(q).add(d.normalize().multiplyScalar(radius));
        p.setXYZ(i, v.x, v.y, v.z);
      }
      g.computeVertexNormals(); return g;
    }

    // path through seven anchors: hero + six chapters
    const P = [[0, 0, 0], [3.4, 0.6, -7], [-3, 0, -14], [3, 1.2, -21], [-3, 0.4, -28], [3, -0.2, -35], [0, 0.6, -42]].map(p => new T.Vector3(...p));
    const curve = new T.CatmullRomCurve3(P, false, 'catmullrom', 0.5);
    add(new T.TubeGeometry(curve, 600, 0.018, 8, false), new T.MeshBasicMaterial({ color: srgb(BLUE), transparent: true, opacity: 0.3 }));
    const flowN = 90, flowPos = new Float32Array(flowN * 3), flowGeo = new T.BufferGeometry();
    flowGeo.setAttribute('position', new T.BufferAttribute(flowPos, 3));
    scene.add(new T.Points(flowGeo, new T.PointsMaterial({ color: srgb(BLUE), size: 0.06, transparent: true, opacity: 0.6 })));
    const stationAt = k => P[k].clone().add(new T.Vector3(1.8, 0.15, -0.7));

    // ---------- the packet: glossy rounded cube, S on four faces, lime orbit, glow, trail and a live route tag ----------
    const packet = new T.Group(); scene.add(packet);
    const body = new T.Group(); packet.add(body);
    add(roundedBox(0.6, 0.14, 6), new T.MeshPhysicalMaterial({ color: srgb(BLUE), roughness: 0.22, metalness: 0.05, clearcoat: 1, clearcoatRoughness: 0.1, envMapIntensity: 0.55 }), 0, 0, 0, body);
    const sMap = tex((g, w, h) => {
      g.fillStyle = '#ffffff'; g.font = `800 150px ${FONT_HEAD}`; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(root.dataset.initial, w / 2, h / 2 + 6);
      g.fillStyle = '#d6f55b'; g.fillRect(w / 2 - 34, h - 46, 68, 12);
    }, 256, 256);
    const sMat = new T.MeshBasicMaterial({ map: sMap, transparent: true, toneMapped: false });
    [[0, 0], [Math.PI / 2, 0], [Math.PI, 0], [-Math.PI / 2, 0]].forEach(([ry]) => {
      const f = new T.Mesh(new T.PlaneGeometry(0.42, 0.42), sMat); f.rotation.y = ry;
      f.position.set(Math.sin(ry) * 0.302, 0, Math.cos(ry) * 0.302); body.add(f);
    });
    const orbit = new T.Group(); orbit.rotation.set(1.2, 0, 0.35); packet.add(orbit);
    add(new T.TorusGeometry(0.58, 0.011, 8, 80), new T.MeshBasicMaterial({ color: srgb(LIME), toneMapped: false }), 0, 0, 0, orbit);
    const beads = [0, Math.PI].map(a => add(new T.SphereGeometry(0.035, 12, 8), new T.MeshBasicMaterial({ color: srgb(LIME), toneMapped: false }), Math.cos(a) * 0.58, Math.sin(a) * 0.58, 0, orbit));
    const glowMap = tex((g, w) => { const gr = g.createRadialGradient(w / 2, w / 2, 0, w / 2, w / 2, w / 2); gr.addColorStop(0, 'rgba(61,61,245,.16)'); gr.addColorStop(1, 'rgba(61,61,245,0)'); g.fillStyle = gr; g.fillRect(0, 0, w, w); }, 128, 128);
    const glow = new T.Sprite(new T.SpriteMaterial({ map: glowMap, depthWrite: false, toneMapped: false })); glow.scale.setScalar(1.5); packet.add(glow);
    const shadowMap = tex((g, w) => { const gr = g.createRadialGradient(w / 2, w / 2, 0, w / 2, w / 2, w / 2); gr.addColorStop(0, 'rgba(17,19,28,.28)'); gr.addColorStop(1, 'rgba(17,19,28,0)'); g.fillStyle = gr; g.fillRect(0, 0, w, w); }, 128, 128);
    const shadow = add(new T.PlaneGeometry(1.1, 1.1), new T.MeshBasicMaterial({ map: shadowMap, transparent: true, depthWrite: false, toneMapped: false }), 0, -0.75, 0, packet);
    shadow.rotation.x = -Math.PI / 2;
    const trail = [...Array(14)].map((_, i) => add(new T.SphereGeometry(0.06 * (1 - i / 16), 10, 8), new T.MeshBasicMaterial({ color: srgb(BLUE), transparent: true, opacity: 0.5 * (1 - i / 14), toneMapped: false })));
    const tagCanvas = document.createElement('canvas'); tagCanvas.width = 640; tagCanvas.height = 120;
    const tagTex = new T.CanvasTexture(tagCanvas); tagTex.encoding = T.sRGBEncoding; tagTex.anisotropy = MAXANISO;
    const tag = new T.Sprite(new T.SpriteMaterial({ map: tagTex, depthWrite: false, toneMapped: false })); tag.scale.set(1.6, 0.3, 1); tag.position.y = 0.78; packet.add(tag);
    let tagText = '';
    function setTag(t) {
      if (t === tagText) return; tagText = t;
      const g = tagCanvas.getContext('2d'); g.clearRect(0, 0, 640, 120);
      g.font = `600 46px ${FONT_MONO}`; const w = Math.min(640, g.measureText(t).width + 56), x = (640 - w) / 2;
      g.save(); g.translate(x, 18); pill(g, w, 84, 42, t.startsWith('200') ? '#d6f55b' : '#11131c'); g.restore();
      g.fillStyle = t.startsWith('200') ? '#11131c' : '#d6f55b'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(t, 320, 62);
      tagTex.needsUpdate = true;
    }
    const pLight = new T.PointLight(srgb(BLUE), 0.8, 4); packet.add(pLight);

    // ---------- read the page's own text (never retyped): each station labels itself from the live DOM ----------
    const clean = s => (s || '').replace(/\s+/g, ' ').trim();
    const sec = key => document.getElementById(root.dataset[key]);
    const heads = id => [...sec(id).querySelectorAll('h3')];
    const cardOf = h => { let c = h; while (c.parentElement && c.parentElement.querySelectorAll('h3').length === 1) c = c.parentElement; return c; };
    const leaves = root => [...root.querySelectorAll('*')].filter(e => !e.children.length && !e.closest('svg') && !e.closest('[aria-hidden="true"]')).map(e => ({ el: e, t: clean(e.textContent) })).filter(x => x.t);
    const before = (card, h) => leaves(card).filter(x => !h.contains(x.el) && (x.el.compareDocumentPosition(h) & Node.DOCUMENT_POSITION_FOLLOWING));
    const after = (card, h) => leaves(card).filter(x => !h.contains(x.el) && (x.el.compareDocumentPosition(h) & Node.DOCUMENT_POSITION_PRECEDING));
    const safe = f => { try { return f(); } catch (e) { console.warn('sarathy-journey: could not read', e); return []; } };

    const DATA = {
      words: (root.dataset.words || '').split('|').filter(Boolean),
      projects: safe(() => heads('build').map(h => {
        const meta = before(cardOf(h), h).map(x => x.t).filter(t => t !== '/' && !/^\d+$/.test(t));
        const num = before(cardOf(h), h).map(x => x.t).find(t => /^\d{2}$/.test(t));
        const desc = (after(cardOf(h), h).map(x => x.t).find(t => t.length > 60) || '').replace(/^(.{110}\S*).*$/, '$1…');
        return { el: cardOf(h), desc, title: clean(h.textContent), category: meta[meta.length - 2] || '', status: meta[meta.length - 1] || '', num: num || '' };
      })),
      labs: safe(() => heads('lab').map(h => ({ el: cardOf(h), title: clean(h.textContent), note: (after(cardOf(h), h).map(x => x.t).find(t => /^Featured/i.test(t)) || '') }))),
      stack: safe(() => heads('stack').map(h => ({ el: cardOf(h), title: clean(h.textContent), tech: after(cardOf(h), h).map(x => x.t).filter(t => !/^\d+$/.test(t) && t.length < 28) }))),
      journey: safe(() => heads('journey').map(h => {
        const b = before(cardOf(h), h).map(x => x.t), last = b[b.length - 1] || '';
        return { el: cardOf(h), title: clean(h.textContent), period: /^branch:/i.test(last) ? '' : last, branch: /work/i.test(b.find(t => /^branch:/i.test(t)) || '') ? 'build' : 'academic' };
      })),
      response: safe(() => {
        const L = leaves(sec('response')).map(x => x.t), out = [];
        for (const name of ['Email', 'LinkedIn', 'GitHub', 'Website', 'Phone']) {
          if (out.length === 3) break;
          const i = L.findIndex((t, j) => t === name && L[j + 1] && L[j + 1] !== name && (name !== 'Email' || L[j + 1].includes('@')));
          if (i >= 0) out.push({ name, value: L[i + 1], href: [...sec('response').querySelectorAll('a')].find(a => a.textContent.includes(L[i + 1]) || a.textContent.includes(name))?.href });
        }
        return out;
      }),
      ok: safe(() => leaves(sec('response')).map(x => x.t).find(t => /^200\b/.test(t)) || ''),
    };
    if (debug) console.log('sarathy-journey data', DATA);

    // ---------- clickable 3D: each entry = objects to hit, the one that grows on hover, what a click does ----------
    const hits = [];
    const hit = (objs, open, grow = objs[0]) => { if (open) hits.push({ objs, open, grow }); };
    const show = el => () => openCard(el), go = href => href && (() => { /^(https?:|mailto:|tel:)/.test(href) ? open(href, '_blank', 'noopener') : location.assign(href); });

    // ---------- text panels drawn on canvas ----------
    function rrect(g, x, y, w, h, r) { g.beginPath(); g.moveTo(x + r, y); g.arcTo(x + w, y, x + w, y + h, r); g.arcTo(x + w, y + h, x, y + h, r); g.arcTo(x, y + h, x, y, r); g.arcTo(x, y, x + w, y, r); g.closePath(); }
    function wrap(g, text, max) {
      const out = []; let line = '';
      for (const w of text.split(' ')) { const t = line ? line + ' ' + w : w; if (g.measureText(t).width > max && line) { out.push(line); line = w; } else line = t; }
      if (line) out.push(line); return out;
    }
    // rows: [{t, size, weight, font:'head'|'mono', color, pill, pillColor, gap, maxW}]
    function panel(rows, { bg = '#ffffff', border = '#DCDFEC', pad = 34, r = 26, dots = false, minW = 0 } = {}) {
      const c = document.createElement('canvas'), g = c.getContext('2d');
      const fontOf = row => `${row.weight || 600} ${row.size}px ${row.font === 'mono' ? FONT_MONO : FONT_HEAD}`;
      let w = minW; const lines = [];
      const top = dots ? 46 : 0;
      for (const row of rows) {
        g.font = fontOf(row);
        const parts = row.maxW ? wrap(g, row.t, row.maxW) : [row.t];
        for (const p of parts) { const mw = g.measureText(p).width + (row.pill ? 36 : 0); w = Math.max(w, mw); lines.push({ ...row, t: p }); }
        lines[lines.length - 1].gapAfter = row.gap || 0;
      }
      let h = top + pad;
      lines.forEach(l => { h += l.size * (l.pill ? 1.7 : 1.28) + (l.gapAfter || 0); });
      const SS = 3, cw = Math.ceil(w + pad * 2), ch = Math.ceil(h + pad * 0.8);
      c.width = cw * SS; c.height = ch * SS; g.scale(SS, SS);
      rrect(g, 2, 2, cw - 4, ch - 4, r); g.fillStyle = bg; g.fill();
      if (border) { g.lineWidth = 4; g.strokeStyle = border; g.stroke(); }
      if (dots) {
        g.fillStyle = border || '#DCDFEC'; g.fillRect(2, 44, cw - 4, 2);
        ['#ff6b6b', '#ffd34d', '#4ade80'].forEach((col, i) => { g.fillStyle = col; g.beginPath(); g.arc(pad + i * 26, 24, 8, 0, 7); g.fill(); });
      }
      let y = top + pad;
      for (const l of lines) {
        g.font = fontOf(l); g.textBaseline = 'middle';
        const lh = l.size * (l.pill ? 1.7 : 1.28);
        if (l.pill) {
          const pw = g.measureText(l.t).width + 36;
          rrect(g, pad, y, pw, lh - 6, (lh - 6) / 2); g.fillStyle = l.pillColor; g.fill();
          g.fillStyle = l.color; g.fillText(l.t, pad + 18, y + (lh - 6) / 2 + 2);
        } else { g.fillStyle = l.color; g.fillText(l.t, pad, y + lh / 2); }
        y += lh + (l.gapAfter || 0);
      }
      const map = new T.CanvasTexture(c); map.encoding = T.sRGBEncoding; map.anisotropy = MAXANISO;
      return { mat: new T.MeshBasicMaterial({ map, transparent: true, depthWrite: false, toneMapped: false, side: T.DoubleSide }), aspect: c.width / c.height };
    }
    // a panel as a plane of the given height (width capped)
    function sign(p, h, maxW = Infinity, parent = scene) {
      const hh = Math.min(h, maxW / p.aspect);
      const m = new T.Mesh(new T.PlaneGeometry(hh * p.aspect, hh), p.mat); parent.add(m); return m;
    }
    const ease3 = x => 1 - (1 - x) ** 3, clamp01 = x => Math.min(1, Math.max(0, x));
    const stagger = (a, i, n, span = 0.55) => clamp01((a - (i / Math.max(1, n)) * (1 - span)) / span);

    // ---------- stations; update(a, near, t): a = 0..1 built (stays built), near = 1 while the packet is there ----------
    const stations = [null];

    if (has('curiosity')) { // 01 Curiosity: "HARDWARE came first ... to CLOUD": a motherboard assembles part by part, then a beam rises to a cloud
      const g = new T.Group(); g.position.copy(stationAt(stations.length)); scene.add(g);
      const rig = new T.Group(); rig.position.set(-0.35, -0.55, 0); rig.rotation.set(0.55, -0.35, 0); g.add(rig);
      const boardMap = tex((c, w, h) => {
        c.fillStyle = '#11131c'; c.fillRect(0, 0, w, h);
        c.strokeStyle = '#3d3df5'; c.lineWidth = 5;
        for (let i = 0; i < 26; i++) { const y = 30 + i * 17; c.beginPath(); c.moveTo(20, y); c.lineTo(150 + (i * 37) % 200, y); c.lineTo(190 + (i * 37) % 200, y + 30); c.lineTo(w - 20, y + 30); c.stroke(); }
        c.fillStyle = '#d6f55b'; for (let i = 0; i < 40; i++) c.fillRect((i * 97) % (w - 30) + 10, (i * 53) % (h - 30) + 10, 10, 10);
      }, 512, 360);
      const boardMat = new T.MeshStandardMaterial({ map: boardMap, emissiveMap: boardMap, emissive: new T.Color(0xffffff), emissiveIntensity: 0.05, roughness: 0.6 });
      add(new T.BoxGeometry(1.7, 0.05, 1.2), [M.ink, M.ink, boardMat, M.ink, M.ink, M.ink], 0, 0, 0, rig);
      const metal = std(0xc9ccd8, { metalness: 0.6, roughness: 0.3 });
      const parts = [];
      const part = (geo, mat, home, extra) => { const m = add(geo, mat, 0, 0, 0, rig); parts.push({ m, home: new T.Vector3(...home), away: new T.Vector3(home[0] + extra[0], home[1] + 1.6, home[2] + extra[1]), spin: extra[2] }); return m; };
      part(new T.BoxGeometry(0.36, 0.05, 0.36), metal, [-0.25, 0.05, -0.1], [-0.6, 0.2, 1.4]);                       // CPU
      const fan = part(new T.CylinderGeometry(0.15, 0.15, 0.06, 28), M.blue, [-0.25, 0.11, -0.1], [-0.3, -0.4, 2.2]); // cooler
      part(new T.BoxGeometry(0.07, 0.22, 0.75), M.blue, [0.18, 0.13, -0.05], [0.4, -0.3, -1.1]);                     // RAM
      part(new T.BoxGeometry(0.07, 0.22, 0.75), M.blue, [0.3, 0.13, -0.05], [0.6, 0.1, 1.3]);
      part(new T.BoxGeometry(0.7, 0.1, 0.24), M.white, [0.2, 0.08, 0.42], [0.9, 0.5, -0.9]);                         // GPU
      const gpuFan = add(new T.CylinderGeometry(0.08, 0.08, 0.02, 20), M.lime, 0, 0.06, 0, parts[4].m);
      // beam from the board up to the cloud
      const beam = add(new T.CylinderGeometry(0.018, 0.018, 1, 8), new T.MeshBasicMaterial({ color: srgb(BLUE), transparent: true, opacity: 0.8, toneMapped: false }), -0.35, -0.3, 0, g);
      const cloud = new T.Group(); cloud.position.set(-0.35, 1.05, 0); g.add(cloud);
      [[0, 0, 0, 0.28], [0.28, -0.05, 0, 0.22], [-0.28, -0.06, 0, 0.2], [0.12, 0.14, 0, 0.2], [-0.12, 0.12, 0.05, 0.18]]
        .forEach(([x, y, z, r]) => add(new T.SphereGeometry(r, 24, 16), std(0xffffff, { roughness: 0.7 }), x, y, z, cloud));
      const pulse = add(new T.SphereGeometry(0.045, 12, 8), new T.MeshBasicMaterial({ color: srgb(LIME), toneMapped: false }), -0.35, 0, 0, g);
      // the four highlighted words from the page heading, stacked along the beam
      const words = DATA.words.map((w, i, arr) => {
        const last = i === arr.length - 1;
        const s = sign(panel([{ t: w, size: 64, weight: 700, font: 'mono', color: last ? '#11131c' : '#ffffff' }], { bg: last ? '#d6f55b' : '#11131c', border: null, pad: 22, r: 22 }), 0.27);
        s.position.set(0.55, -0.35 + (arr.length > 1 ? i / (arr.length - 1) : 0) * 1.5, 0.05); g.add(s); return s;
      });
      hit([g], show(sec('curiosity').firstElementChild || sec('curiosity')), rig);
      stations.push({ g, update(a, near, t) {
        parts.forEach((p, i) => {
          const e = ease3(stagger(clamp01(a * 1.5), i, parts.length));
          p.m.position.lerpVectors(p.away, p.home, e); p.m.rotation.y = (1 - e) * p.spin * 3; p.m.visible = e > 0.001;
        });
        fan.rotation.y += 0.25 * near; gpuFan.rotation.y -= 0.3 * near;
        boardMat.emissiveIntensity = 0.05 + 0.55 * clamp01(a * 2 - 0.9) * (0.75 + 0.25 * Math.sin(t * 4));
        const up = clamp01(a * 2 - 1.1);
        beam.scale.y = Math.max(0.001, up * 1.3); beam.position.y = -0.4 + up * 0.65;
        cloud.scale.setScalar(Math.max(0.001, ease3(clamp01(a * 2 - 1.3))));
        cloud.position.y = 1.05 + Math.sin(t * 1.2) * 0.04;
        pulse.visible = up > 0.2; pulse.position.y = -0.35 + ((t * 0.6) % 1) * 1.35 * up;
        words.forEach((s, i) => { const v = clamp01(a * 2.2 - 0.6 - i * 0.28); s.material.opacity = v; s.position.x = 0.55 + (1 - v) * 0.4; });
      } });
    }

    if (has('build')) { // 02 My Works: the real project cards deal in as app windows, each with its own category and status
      const g = new T.Group(); g.position.copy(stationAt(stations.length)).add(new T.Vector3(0.7, 0.18, 1.1)); g.rotation.y = -0.08; scene.add(g);  // forward and flat: the cards read like a real grid
      const P2 = DATA.projects, n = P2.length;
      g.scale.setScalar(0.8); g.position.x -= 0.65; if (n > 6) g.position.y += 0.05;  // shrunk and shifted left so the grid fits a 16:10 frame at any count
      const cards = P2.map((p, i) => {
        const live = /^live$/i.test(p.status);
        const cardPanel = withDesc => panel([
          { t: [p.num, p.category].filter(Boolean).join(' / '), size: 30, font: 'mono', weight: 500, color: '#55597a', gap: 8, maxW: 560 },
          { t: p.title, size: 58, weight: 700, color: '#11131c', gap: 12, maxW: 640 },
          ...(withDesc && p.desc ? [{ t: p.desc, size: 30, weight: 400, color: '#3a3f60', gap: 16, maxW: 640 }] : []),
          ...(p.status ? [{ t: p.status, size: 30, font: 'mono', weight: 600, pill: true, pillColor: live ? '#d6f55b' : '#eef0f6', color: '#11131c' }] : []),
        ], { dots: true, border: live ? '#3d3df5' : '#DCDFEC', minW: 700 });
        const holder = new T.Group(); g.add(holder);
        const face = (withDesc) => {                                           // desktop card with summary; phone card without, so it can be wider
          const f = new T.Group(); holder.add(f);
          const s = sign(cardPanel(withDesc), 0.9, 1.2, f);
          add(new T.BoxGeometry(s.geometry.parameters.width, s.geometry.parameters.height, 0.03), live ? M.blue : M.white, 0, 0, -0.025, f);
          return f;
        };
        const faceL = face(true), faceP = face(false);
        const rows = Math.ceil(n / 3), row = Math.floor(i / 3), inRow = Math.min(3, n - row * 3), col = i % 3;
        const home = new T.Vector3((col - (inRow - 1) / 2) * 1.2, (rows - 1) / 2 - row, 0);  // any count: rows of 3, last row centred
        hit([holder], show(p.el));
        return { holder, faceL, faceP, home, homeP: new T.Vector3(0, ((n - 1) / 2 - i) * 0.56, 0), live, ry: (1 - col) * 0.06 };
      });
      const from = new T.Vector3(-2.2, 0, 0.6);
      stations.push({ g, update(a, near, t) {
        cards.forEach((c, i) => {
          const e = ease3(stagger(a, i, n, 0.5));
          const pt = PORTRAIT(); c.faceL.visible = !pt; c.faceP.visible = pt; c.faceL.scale.setScalar(pt ? 1e-3 : 1); c.faceP.scale.setScalar(pt ? 1 : 1e-3);  // hidden face shrunk so it does not count in the framing box
          c.holder.position.lerpVectors(from, pt ? c.homeP : c.home, e);
          c.holder.position.y += near * Math.sin(t * 1.5 + i) * 0.02 + (c.live ? near * 0.04 : 0);
          c.holder.rotation.set(0, c.ry + (1 - e) * 1.4, (1 - e) * 0.5);
          c.holder.scale.setScalar(Math.max(0.001, e) * (c.live ? 1 + 0.03 * near * (1 + Math.sin(t * 3)) : 1));
        });
      } });
    }

    if (has('stack')) { // 04 Stack: the six technology categories as layers of one architecture, each carrying its real tools
      const g = new T.Group(); g.position.copy(stationAt(stations.length)).add(new T.Vector3(0.2, 0, 0)); g.rotation.set(0.32, -0.3, 0); scene.add(g);
      const order = ['Development Tools', 'Cloud', 'Databases', 'Backend', 'Frontend', 'AI'];       // bottom to top
      const rank = c => { const i = order.findIndex(o => c.title.startsWith(o)); return i < 0 ? 99 : i; };
      const S = [...DATA.stack].sort((x, y) => rank(x) - rank(y));
      const styles = [[M.ink, '#ffffff'], [M.white, '#3d3df5'], [M.blue, '#ffffff'], [M.white, '#11131c'], [M.blue, '#ffffff'], [M.lime, '#11131c']];
      const W = 1.9, D = 1.05, H = 0.15;
      const slabs = S.map((cat, i) => {
        const [mat] = styles[i % styles.length];
        const s = new T.Group(); g.add(s);
        add(new T.BoxGeometry(W, H, D), mat, 0, 0, 0, s);
        const front = sign(panel([{ t: cat.title, size: 46, weight: 700, font: 'mono', color: i === styles.length - 1 ? '#d6f55b' : '#ffffff' }], { bg: '#11131c', border: null, pad: 14, r: 18 }), H * 0.78, W * 0.9, s);  // dark pill reads on every layer colour
        front.position.z = D / 2 + 0.006;
        const top = tex((c, w, h) => {                                                             // tool names as chips on the top face
          c.font = `600 34px ${FONT_MONO}`; c.textBaseline = 'middle';
          let x = 24, y = 40;
          for (const name of cat.tech) {
            const pw = c.measureText(name).width + 36;
            if (x + pw > w - 20) { x = 24; y += 62; }
            if (y > h - 30) break;
            rrect(c, x, y - 24, pw, 48, 24); c.fillStyle = 'rgba(255,255,255,.92)'; c.fill(); c.strokeStyle = '#DCDFEC'; c.lineWidth = 3; c.stroke();
            c.fillStyle = '#11131c'; c.fillText(name, x + 18, y + 2); x += pw + 14;
          }
        }, 1024, 560);
        const topM = add(new T.PlaneGeometry(W * 0.96, D * 0.92), new T.MeshBasicMaterial({ map: top, transparent: true, depthWrite: false, toneMapped: false }), 0, H / 2 + 0.003, 0, s);
        topM.rotation.x = -Math.PI / 2;
        hit([s], show(cat.el));
        return { s, i, topM };
      });
      const n = slabs.length;
      stations.push({ g, update(a, near, t) {
        const gap = 0.22 + 0.2 * near;                                                              // the layers open up while the packet is here
        slabs.forEach(({ s, i, topM }) => {
          const p = stagger(a, i, n, 0.45), e = ease3(p);
          s.position.y = -0.7 + i * gap + (1 - e) * (2 + i * 0.3) + (near ? Math.sin(t * 1.6 + i) * 0.01 : 0);
          s.visible = p > 0; topM.material.opacity = clamp01(e * 2 - 1);
        });
      } });
    }

    if (has('journey')) { // 05 Journey: the page's git-log timeline as a branch graph; each commit shows its period and title in turn
      const g = new T.Group(); g.position.copy(stationAt(stations.length)).add(new T.Vector3(0.45, 0, 0)); g.rotation.y = -0.22; scene.add(g);
      const J = [...DATA.journey].reverse(), n = Math.max(1, J.length);                             // oldest on the left
      const railY = { academic: -0.45, build: 0.2 }, X0 = -1.25, X1 = 1.25;
      const xs = J.map((_, i) => X0 + (n > 1 ? i / (n - 1) : 0.5) * (X1 - X0));
      const rail = (y, mat, x0, x1) => { const r = add(new T.CylinderGeometry(0.025, 0.025, x1 - x0, 10), mat, (x0 + x1) / 2, y, 0, g); r.rotation.z = Math.PI / 2; return r; };
      const rA = rail(railY.academic, M.blue, X0 - 0.15, X1 + 0.15);
      const firstBuild = J.findIndex(e => e.branch === 'build');
      const rB = firstBuild >= 0 ? rail(railY.build, M.lime, xs[firstBuild] - 0.25, X1 + 0.15) : null;
      if (rB) {                                                                                     // the fork where building started
        const fork = new T.CatmullRomCurve3([new T.Vector3(xs[firstBuild] - 0.6, railY.academic, 0), new T.Vector3(xs[firstBuild] - 0.35, railY.academic + 0.3, 0), new T.Vector3(xs[firstBuild] - 0.25, railY.build, 0)]);
        add(new T.TubeGeometry(fork, 20, 0.022, 8, false), M.lime, 0, 0, 0, g);
      }
      const nodes = J.map((e, i) => {
        const y = railY[e.branch], m = add(new T.SphereGeometry(0.08, 18, 12), e.branch === 'build' ? M.lime : M.blue, xs[i], y, 0, g);
        add(new T.TorusGeometry(0.1, 0.012, 6, 24), M.ink, 0, 0, 0, m);
        const tag = sign(panel([{ t: e.period, size: 34, font: 'mono', weight: 600, color: '#55597a' }], { pad: 14, r: 16 }), 0.15, 0.7);
        tag.position.set(xs[i], y + (e.branch === 'build' ? 0.2 : (i % 2 ? -0.2 : -0.36)), 0.02); g.add(tag);
        const card = sign(panel([
          { t: 'branch: ' + (e.branch === 'build' ? 'work' : 'academic'), size: 28, font: 'mono', weight: 500, color: '#3d3df5', gap: 6 },
          ...(e.period ? [{ t: e.period, size: 30, font: 'mono', weight: 600, color: '#55597a', gap: 6 }] : []),
          { t: e.title, size: 46, weight: 700, color: '#11131c', maxW: 520 },
        ], { border: e.branch === 'build' ? '#d6f55b' : '#3d3df5' }), 0.62, 1.6);
        tag.visible = !!e.period;  // entries without dates get no blank pill
        card.position.set(Math.max(-0.75, Math.min(0.75, xs[i])), 0.95, 0.1); card.material.opacity = 0; g.add(card);
        hit([m, tag, card], show(e.el), m);
        return { m, tag, card };
      });
      stations.push({ g, update(a, near, t) {
        rA.scale.y = Math.max(0.001, clamp01(a * 2)); if (rB) rB.scale.y = Math.max(0.001, clamp01(a * 2 - 0.5));
        const active = Math.floor(t / 2.2) % n;                                                     // one commit at a time, newest last
        nodes.forEach(({ m, tag, card }, i) => {
          const e = ease3(stagger(a, i, n, 0.4));
          m.scale.setScalar(Math.max(0.001, e) * (i === active && near > 0.3 ? 1.35 + 0.1 * Math.sin(t * 5) : 1));
          tag.material.opacity = e;
          const on = i === active ? clamp01(near * 2) * e : 0;
          card.material.opacity += (on - card.material.opacity) * 0.15; card.visible = card.material.opacity > 0.01;
        });
      } });
    }

    if (has('response')) { // 06 Response: the request lands on the page's 200 OK, then the three real channels fan out
      const g = new T.Group(); g.position.copy(P[stations.length].clone().add(new T.Vector3(1.6, 0.35, -1.0))); scene.add(g);
      const ring = add(new T.TorusGeometry(0.72, 0.05, 16, 64), M.blue, -0.45, 0, 0, g);
      const ring2 = add(new T.TorusGeometry(0.86, 0.01, 8, 64), new T.MeshBasicMaterial({ color: srgb(BLUE), transparent: true, opacity: 0.4 }), -0.45, 0, 0, g);
      const stamp = DATA.ok ? sign(panel([{ t: DATA.ok, size: 110, weight: 700, font: 'mono', color: '#11131c' }], { bg: '#d6f55b', border: null, pad: 34, r: 34 }), 0.4, 1.1, g) : null;
      if (stamp) stamp.position.set(-0.45, 0, 0.05);
      const chans = DATA.response.map((c, i, arr) => {
        const y = (arr.length > 1 ? 0.6 - i * (1.2 / (arr.length - 1)) : 0);
        const card = sign(panel([
          { t: c.name, size: 30, font: 'mono', weight: 600, color: '#3d3df5', gap: 6 },
          { t: c.value, size: 42, weight: 700, color: '#11131c' },
        ], {}), 0.42, 1.4);
        card.position.set(0.9, y, 0.05); g.add(card);
        const geo = new T.BufferGeometry().setFromPoints([new T.Vector3(0.27, y * 0.4, 0), new T.Vector3(0.9 - 0.5, y, 0)]);
        const line = new T.Line(geo, new T.LineBasicMaterial({ color: srgb(BLUE), transparent: true, opacity: 0 })); g.add(line);
        hit([card], go(c.href));
        return { card, line, y };
      });
      stations.push({ g, update(a, near, t) {
        const p = clamp01(a * 1.6 - 0.6);
        if (stamp) { stamp.scale.setScalar(p < 1 ? 1 + 1.6 * (1 - p) ** 2 : 1); stamp.material.opacity = p; stamp.rotation.z = -0.1 * p; }
        ring.rotation.z = t * 0.2; ring2.scale.setScalar(1 + 0.04 * Math.sin(t * 2.5) * near);
        chans.forEach(({ card, line }, i) => {
          const e = ease3(clamp01((p - 0.6 - i * 0.12) / 0.3));
          card.material.opacity = e; card.position.x = 0.5 + 0.4 * e; line.material.opacity = 0.5 * e;
        });
      } });
    }

    // ---------- scroll -> chapter index: each section holds its station, the move happens in its last quarter ----------
    const hero = root.querySelector('main > section');
    const secs = [hero, ...IDS.map(id => document.getElementById(id))];
    function chapter() {
      if (FULL) {  // station i is centred while its stage fills the screen; the move to the next happens as that stage arrives
        const mid = scrollY + innerHeight * 0.5, c = el => el.getBoundingClientRect().top + scrollY + el.offsetHeight / 2;
        let k = 0;
        stages.forEach((st, i) => { const f = Math.min(1, Math.max(0, (mid - (c(st) - innerHeight * 0.9)) / (innerHeight * 0.9))); if (f > 0) k = i + f * f * (3 - 2 * f); });
        return k;
      }
      const mid = scrollY + innerHeight * 0.5;
      let k = 0;
      for (let i = 0; i < secs.length; i++) {
        const top = secs[i].getBoundingClientRect().top + scrollY, h = secs[i].offsetHeight;
        if (mid >= top) {
          const f = i < secs.length - 1 ? Math.min(1, Math.max(0, (mid - (top + h * 0.75)) / (h * 0.25))) : 0;
          k = i + f * f * (3 - 2 * f);
        }
      }
      return k;
    }

    // ---------- pointer: raycast clicks and hovers that land on a 3D stage ----------
    const ray = new T.Raycaster(), ndc = new T.Vector2();
    const shownObj = o => { for (let x = o; x; x = x.parent) if (!x.visible) return false; return !(o.material && o.material.transparent && o.material.opacity < 0.25); };
    let hov = null, modal = null, lastFocus = null;
    function pickHit(ev) {
      if (!FULL || !ev.target.closest || !ev.target.closest('.sj-stage')) return null;
      ndc.set(ev.clientX / innerWidth * 2 - 1, -(ev.clientY / innerHeight) * 2 + 1);
      ray.setFromCamera(ndc, camera);
      for (const h of ray.intersectObjects(hits.flatMap(e => e.objs), true)) {
        if (!shownObj(h.object)) continue;
        const e = hits.find(x => x.objs.some(o => { for (let y = h.object; y; y = y.parent) if (y === o) return true; return false; }));
        if (e) return e;
      }
      return null;
    }
    const onMove = ev => { hov = pickHit(ev); document.body.style.cursor = hov ? 'pointer' : ''; };
    const onClick = ev => { const e = pickHit(ev); if (e) { ev.preventDefault(); e.open(); } };
    function closeCard() { if (!modal) return; modal.remove(); modal = null; document.documentElement.style.overflow = ''; lastFocus?.focus?.(); }
    function openCard(el) {
      if (!el) return; closeCard(); lastFocus = document.activeElement;
      const c = el.cloneNode(true);
      [c, ...c.querySelectorAll('*')].forEach(n => { n.removeAttribute('id'); if (n.style) { n.style.opacity = ''; n.style.transform = ''; } });
      modal = document.createElement('div'); modal.className = 'sj-modal';
      modal.setAttribute('role', 'dialog'); modal.setAttribute('aria-modal', 'true');
      const box = document.createElement('div'), x = document.createElement('button');
      x.className = 'sj-x'; x.type = 'button'; x.setAttribute('aria-label', 'Close'); x.textContent = '×'; x.onclick = closeCard;
      box.append(x, c); modal.append(box); root.append(modal);
      const h = c.querySelector('h3'); if (h) modal.setAttribute('aria-label', clean(h.textContent));
      modal.addEventListener('click', ev => { if (ev.target === modal) closeCard(); });
      document.documentElement.style.overflow = 'hidden'; x.focus();
    }
    const onKey = ev => { if (ev.key === 'Escape') closeCard(); };
    addEventListener('pointermove', onMove, { passive: true }); addEventListener('click', onClick); addEventListener('keydown', onKey);

    const stBoxes = {};
    function stationBox(i) {
      const key = i + (PORTRAIT() ? 'p' : 'l');
      if (!stBoxes[key]) {
        const st = stations[i]; st.update(1, 0, 0); st.g.updateMatrixWorld(true);
        const b = new T.Box3().setFromObject(st.g);
        stBoxes[key] = { c: b.getCenter(new T.Vector3()), s: b.getSize(new T.Vector3()) };
      }
      return stBoxes[key];
    }

    // ---------- loop ----------
    if (!FULL) collect();
    let dirty = true, lastY = -1, lastCheck = 0, region = null, shown = 0, k = chapter();
    const onResize = () => { renderer.setSize(innerWidth, innerHeight, false); recollect(); dirty = true; };
    addEventListener('resize', onResize); onResize();
    const clock = new T.Clock();
    const camPos = new T.Vector3(), camLook = new T.Vector3(), wPos = new T.Vector3(), wLook = new T.Vector3(); let snap = true;

    function frame(now) {
      if (!secs.every(s => s.isConnected)) { window.sarathyJourney.destroy(); return; }  // left the portfolio
      raf = requestAnimationFrame(frame);
      const dt = Math.min(clock.getDelta(), 0.5), t = reduce ? 0 : clock.elapsedTime;
      if (dirty || scrollY !== lastY || now - lastCheck > 400) {  // re-measure while scrolling, and a few times a second for live changes
        const next = FULL ? { x: 0, y: 0, w: innerWidth, h: innerHeight } : findSpace(region);
        if (!next || (region && (Math.abs(next.x - region.x) > next.w * 0.5 || Math.abs(next.y - region.y) > next.h * 0.5))) { shown = 0; canvas.style.transition = 'none'; canvas.style.opacity = 0; }
        region = next; lastY = scrollY; lastCheck = now; dirty = false;
        if (dbg) Object.assign(dbg.style, region ? { display: 'block', left: region.x + 'px', top: region.y + 'px', width: region.w + 'px', height: region.h + 'px' } : { display: 'none' });
      }
      renderer.setScissorTest(false); renderer.clear();
      if (!region) return;
      if (shown < 1) { shown = 1; requestAnimationFrame(() => { canvas.style.transition = 'opacity .25s'; canvas.style.opacity = 1; }); }

      const kt = chapter();
      k += (kt - k) * (reduce ? 1 : 1 - Math.exp(-dt * 3));
      const u = k / 6, pos = curve.getPoint(u);
      packet.position.copy(pos); if (!reduce) packet.position.y += Math.sin(t * 2) * 0.05;
      body.rotation.set(reduce ? 0.3 : 0.25 + Math.sin(t * 0.7) * 0.15, reduce ? 0.6 : t * 0.6, 0);
      orbit.rotation.z = 0.35 + t * 0.9;
      beads.forEach((b, i) => b.scale.setScalar(1 + 0.3 * Math.sin(t * 4 + i * 3)));
      trail.forEach((s, i) => s.position.copy(curve.getPoint(Math.max(0, u - (i + 1) * 0.0035))));
      const n = Math.round(k); setTag(n === N ? '200 OK' : 'GET ' + ROUTES[n]);

      // frame packet + station inside the free rectangle, whatever its shape
      const aspect = region.w / region.h, side = Math.min(1, k), end = Math.max(0, k - (N - 1));
      const halfW = 1.25 + side * 1.2, halfH = FULL ? 1.85 : 1.35,  // full screen: room above for clouds and towers
        tan = Math.tan(T.MathUtils.degToRad(camera.fov / 2));
      const dist = Math.max(halfH / tan, halfW / (tan * aspect)) * 1.05;
      wLook.copy(pos).add(new T.Vector3(side * 0.9, FULL ? 0.35 : 0.2, -0.7 - end * 0.3));
      wPos.copy(wLook).add(new T.Vector3(-0.15 * dist, 0.24 * dist, dist));
      if (PORTRAIT() && k > 0.5) {
        const i0 = Math.min(N, Math.max(1, Math.floor(k))), i1 = Math.min(N, i0 + 1), fr = clamp01(k - i0);
        const A = stationBox(i0), B = stationBox(i1), c = A.c.clone().lerp(B.c, fr), sz = A.s.clone().lerp(B.s, fr);
        const usable = Math.max(0.5, (innerHeight - 230) / innerHeight);   // room for the header, hint and chapter bar
        const hw = sz.x / 2 * 1.22, hh = Math.max(sz.y, sz.z * 0.5) / 2 * 1.1 / usable;
        const d = Math.max(hh / tan, hw / (tan * aspect));
        wLook.copy(c); wPos.copy(c).add(new T.Vector3(-0.15 * d, 0.24 * d, d));
      }
      if (snap) { camPos.copy(wPos); camLook.copy(wLook); snap = false; }
      const e = reduce ? 1 : 1 - Math.exp(-dt * 4); camPos.lerp(wPos, e); camLook.lerp(wLook, e);
      camera.position.copy(camPos); camera.lookAt(camLook); camera.aspect = aspect; camera.updateProjectionMatrix();

      for (let i = 1; i <= N; i++) {
        const a = Math.min(1, Math.max(0, (k - (i - 0.85)) / 0.85)), near = Math.max(0, 1 - Math.abs(k - i));
        stations[i].g.visible = Math.abs(k - i) < 1.6;
        stations[i].update(a * a * (3 - 2 * a), near, t);
      }
      for (let i = 0; i < flowN; i++) { const p = curve.getPointAt(((i / flowN) + t * 0.015) % 1); flowPos.set([p.x, p.y, p.z], i * 3); }
      flowGeo.attributes.position.needsUpdate = true;

      const y = innerHeight - region.y - region.h;   // WebGL counts from the bottom
      renderer.setViewport(region.x, y, region.w, region.h); renderer.setScissor(region.x, y, region.w, region.h); renderer.setScissorTest(true);
      const g = hov && hov.grow; if (g) g.scale.multiplyScalar(1.12);
      renderer.render(scene, camera);
      if (g) g.scale.divideScalar(1.12);
    }
    let raf = requestAnimationFrame(frame);

    window.sarathyJourney = {
      region: () => region,
      data: () => DATA,
      destroy() { cancelAnimationFrame(raf); closeCard(); document.body.style.cursor = ''; removeEventListener('pointermove', onMove); removeEventListener('click', onClick); removeEventListener('keydown', onKey); mo.disconnect(); removeEventListener('resize', onResize); renderer.dispose(); canvas.remove(); dbg?.remove(); style.remove(); stages.forEach(st => st.remove()); delete window.sarathyJourney; },
    };
  }
})();
