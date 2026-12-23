// Keerthivasan portfolio design: a cursor "crew" that builds the page as you scroll, and a small
// WebGL2 viewer for the stack model. window.crewStart(root) runs it; window.crewStop() undoes it.
(() => {
  let controller, cleanups = [];

  function crew(root, signal) {
  const $ = (id) => root.querySelector(`[data-crew="${id}"]`);

  // Highlight the current section in the nav.
  const navLinks = [...root.querySelectorAll('.nav a:not(.logo)')];
  const navObserver = new IntersectionObserver((entries) => {
    for (const e of entries) {
      if (!e.isIntersecting) continue;
      for (const a of navLinks) {
        if (a.hash === '#' + e.target.id) a.setAttribute('aria-current', 'true');
        else a.removeAttribute('aria-current');
      }
    }
  }, { rootMargin: '-45% 0px -50%' });
  root.querySelectorAll('main > section[id]').forEach((el) => navObserver.observe(el));
  cleanups.push(() => navObserver.disconnect());

  if (matchMedia('(prefers-reduced-motion: reduce)').matches) return;

  const CREW = [
    ['Copy', '#4fd1e8'], ['Layout', '#ffd83d'], ['Deploy', '#ff9142'], ['Motion', '#ff8fc0'],
    ['Type', '#a99bff'], ['Test', '#52d98a'], ['Palette', '#f2c14e'], ['Lint', '#e8e6e1'],
    ['Grid', '#6cb4ff'], ['Review', '#ff7a6b'], ['Image', '#8ee06a'], ['Ship', '#c58bff'],
  ].slice(0, innerWidth < 700 ? 6 : 12);
  const DRAW = 350;
  const layer = $('layer');
  const items = [...root.querySelectorAll('[data-build]')];
  const queue = [];
  let mode = 'live'; // live | paused | off
  let last = performance.now();

  const agents = CREW.map(([name, color]) => {
    const el = document.createElement('div');
    el.className = 'agent';
    el.style.setProperty('--c', color);
    el.innerHTML = '<svg viewBox="0 0 16 16"><path d="M1 1l5 14 2.500-6L15 6.500z" fill="currentColor" stroke="#0a0a0f"/></svg><span></span>';
    el.lastChild.textContent = name;
    layer.append(el);
    return { name, el, x: Math.random() * innerWidth, y: Math.random() * innerHeight, tx: 0, ty: 0, wait: 0, job: null };
  });

  function show(el) {
    if (!el.classList.contains('pending')) return;
    el.classList.remove('pending');
    observer.unobserve(el);
  }

  // Keep the untyped text in place but invisible, so the layout never jumps.
  function startTyping(job) {
    job.text = job.item.textContent;
    job.rest = document.createElement('span');
    job.rest.style.visibility = 'hidden';
    job.item.replaceChildren(document.createTextNode(''), job.rest);
  }

  function finish(agent) {
    const { item, text, box } = agent.job;
    if (text !== undefined) item.textContent = text;
    show(item);
    box.remove();
    agent.job = null;
    agent.wait = 0;
  }

  const observer = new IntersectionObserver((entries) => {
    for (const { target, isIntersecting, boundingClientRect } of entries) {
      if (isIntersecting && mode === 'live') {
        if (!queue.includes(target) && !agents.some((a) => a.job?.item === target)) queue.push(target);
      } else if (isIntersecting || boundingClientRect.bottom < 0) {
        show(target); // paused, or already scrolled past
      }
    }
  }, { threshold: 0.1 });

  function assign() {
    while (queue.length) {
      const free = agents.filter((a) => !a.job);
      if (!free.length) return;
      const item = queue.shift();
      if (!item.classList.contains('pending')) continue;
      const r = item.getBoundingClientRect();
      const dist = (a) => Math.hypot(a.x - r.left, a.y - r.top);
      const agent = free.reduce((a, b) => (dist(b) < dist(a) ? b : a));
      const box = document.createElement('div');
      box.className = 'box';
      box.hidden = true;
      box.append(document.createElement('b'));
      layer.append(box);
      agent.job = { item, box, phase: 'move', t: 0 };
    }
  }

  function work(agent, dt) {
    const job = agent.job;
    const r = job.item.getBoundingClientRect();
    job.t += dt;
    if (r.bottom < -50 || r.top > innerHeight + 50) return finish(agent);

    if (job.phase === 'move') {
      agent.tx = r.left; agent.ty = r.top;
      if (Math.hypot(agent.x - r.left, agent.y - r.top) < 14 || job.t > 900) { job.phase = 'draw'; job.t = 0; job.box.hidden = false; }
      return;
    }
    const p = job.phase === 'draw' ? Math.min(job.t / DRAW, 1) : 1;
    const w = r.width * p, h = r.height * p;
    agent.tx = r.left + w; agent.ty = r.top + h;
    job.box.style.cssText = `transform:translate(${r.left}px,${r.top}px);width:${w}px;height:${h}px`;
    job.box.firstChild.textContent = `${agent.name} ${Math.round(w)} × ${Math.round(h)}`;

    if (job.phase === 'draw' && p === 1) {
      job.phase = 'fill'; job.t = 0;
      if (job.item.dataset.build === 'type') startTyping(job);
      else {
        job.item.classList.add('wipe');
        job.item.addEventListener('animationend', () => job.item.classList.remove('wipe'), { once: true });
      }
      show(job.item);
    } else if (job.phase === 'fill') {
      const total = job.text ? Math.min(job.text.length * 14, 1300) : 500;
      if (job.text) {
        const n = Math.floor(job.text.length * Math.min(job.t / total, 1));
        job.item.firstChild.data = job.text.slice(0, n);
        job.rest.textContent = job.text.slice(n);
      }
      if (job.t > total + 200) finish(agent);
    }
  }

  function wander(agent, dt, i) {
    const dock = $('dock')?.getBoundingClientRect();
    if (dock && dock.top + 260 < innerHeight && dock.bottom > 0) { // gather in a loose pile at the end
      agent.tx = dock.left + 10 + (i * 53) % Math.max(dock.width - 90, 60);
      agent.ty = dock.top + 125 + (i * 37) % 150;
      return;
    }
    agent.wait -= dt;
    if (agent.wait > 0) return;
    agent.wait = 1500 + Math.random() * 3000;
    agent.tx = 20 + Math.random() * (innerWidth - 120);
    agent.ty = 80 + Math.random() * (innerHeight - 180);
  }

  // The visitor joins the crew: a "You" tag follows the pointer, and a click calls the nearest agents over.
  if (matchMedia('(hover: hover)').matches) {
    const you = document.createElement('div');
    you.className = 'agent you';
    you.innerHTML = '<svg></svg><span>You</span>';
    layer.append(you);
    addEventListener('pointermove', (e) => {
      you.classList.add('here');
      you.style.transform = `translate(${e.clientX}px,${e.clientY}px)`;
    }, { passive: true, signal });
    root.addEventListener('pointerleave', () => you.classList.remove('here'), { signal });
  }
  addEventListener('click', (e) => {
    if (mode !== 'live' || !e.clientX || e.target.closest('a, button, canvas')) return;
    const near = (a) => Math.hypot(a.x - e.clientX, a.y - e.clientY);
    agents.filter((a) => !a.job).sort((a, b) => near(a) - near(b)).slice(0, 5).forEach((a, i) => {
      a.tx = e.clientX + Math.cos(i * 1.26) * 80 - 25;
      a.ty = e.clientY + Math.sin(i * 1.26) * 55 - 10;
      a.wait = 2200;
    });
  }, { signal });

  function frame(now) {
    if (mode !== 'live') return;
    const dt = Math.min(now - last, 50);
    last = now;
    assign();
    agents.forEach((a, i) => {
      a.el.classList.toggle('idle', !a.job);
      if (a.job) work(a, dt); else wander(a, dt, i);
      const k = 1 - Math.exp(-dt / (a.job ? 90 : 420));
      a.x += (a.tx - a.x) * k;
      a.y += (a.ty - a.y) * k;
      a.el.style.transform = `translate(${a.x}px,${a.y}px)`;
    });
    requestAnimationFrame(frame);
  }

  function setMode(next) {
    const wasLive = mode === 'live';
    mode = next;
    root.classList.toggle('paused', mode === 'paused');
    root.classList.toggle('off', mode === 'off');
    layer.hidden = mode === 'off';
    $('status').textContent = { live: `${agents.length} agents live`, paused: 'Agents paused', off: 'Agents off' }[mode];
    $('pause').textContent = mode === 'paused' ? 'Resume' : 'Pause';
    $('stop').textContent = mode === 'off' ? 'Rebuild' : 'Stop';
    if (mode !== 'live') {
      // Never leave content hidden while nobody is working on it.
      agents.forEach((a) => a.job && finish(a));
      queue.splice(0).forEach(show);
      if (mode === 'off') items.forEach(show);
    } else if (!wasLive) {
      last = performance.now();
      requestAnimationFrame(frame);
    }
  }

  function build() {
    items.forEach((el) => { el.classList.add('pending'); observer.observe(el); });
  }

  $('pause').onclick = () => setMode(mode === 'paused' ? 'live' : 'paused');
  $('stop').onclick = () => {
    if (mode === 'off') { setMode('live'); build(); } else setMode('off');
  };
  // Keyboard users must always see what they focus.
  root.addEventListener('focusin', (e) => { const el = e.target.closest('[data-build]'); if (el) show(el); }, { signal });
  addEventListener('beforeprint', () => setMode('off'), { signal });

  $('bar').hidden = false;
  setMode('live');
  build();
  requestAnimationFrame(frame);
  cleanups.push(() => { setMode('off'); observer.disconnect(); layer.replaceChildren(); $('bar').hidden = true; });
  }

  function scene(root, signal) {
  const still = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v));
  const VERT = `#version 300 es
    in vec3 p; in vec3 n; uniform mat3 rot; uniform vec3 off, mid; uniform vec4 lens; out vec3 N, V;
    void main() {
      vec3 w = rot * (p + off - mid); N = rot * n; V = vec3(0, 0, lens.z) - w;
      float z = lens.z - w.z;
      gl_Position = vec4(w.x * lens.x, w.y * lens.y, (z - lens.w) * 1.02 - lens.w, z);
    }`;
  const FRAG = `#version 300 es
    precision highp float; in vec3 N, V; uniform vec4 base; uniform float rough, lit; out vec4 o;
    float light(vec3 n, vec3 v, vec3 l, out float s) {
      vec3 h = normalize(l + v); float g = mix(120., 12., rough);
      s = pow(max(dot(n, h), 0.), g) * (g + 8.) / 40.; return max(dot(n, l), 0.);
    }
    void main() {
      vec3 n = normalize(N), v = normalize(V); float s1, s2;
      float key = light(n, v, normalize(vec3(-.55, .8, .75)), s1);
      float red = light(n, v, normalize(vec3(.95, .15, -.1)), s2);
      vec3 ember = vec3(1., .13, .03);
      float edge = pow(1. - max(dot(n, v), 0.), 3.);
      vec3 c = base.rgb * (.16 + .12 * n.y + .8 * key) + base.rgb * ember * red * 1.1;
      c += .10 * s1 + ember * (s2 * .22 + red * .035) + edge * mix(vec3(.05), ember * .35, step(0., n.x));
      c *= lit;
      o = vec4(pow(clamp(c, 0., 1.), vec3(1. / 2.2)), 1.);
    }`;

  async function loadModel(url) {
    const res = await fetch(url);
    if (!res.ok) throw new Error(`${url}: ${res.status}`);
    const buf = await res.arrayBuffer();
    const jsonLength = new DataView(buf).getUint32(12, true);
    const gltf = JSON.parse(new TextDecoder().decode(new Uint8Array(buf, 20, jsonLength)));
    const read = (i, size) => {
      const a = gltf.accessors[i];
      const start = 28 + jsonLength + (gltf.bufferViews[a.bufferView].byteOffset || 0) + (a.byteOffset || 0);
      const Type = { 5126: Float32Array, 5123: Uint16Array, 5125: Uint32Array }[a.componentType];
      return new Type(buf.slice(start, start + a.count * size * Type.BYTES_PER_ELEMENT));
    };
    const parts = [];
    for (const node of gltf.nodes) {
      if (node.mesh === undefined) continue;
      // Repeated shapes share one mesh, moved into place by the node.
      const at = node.translation || [0, 0, 0];
      const shift = (a) => a.map((x, i) => x + at[i % 3]);
      for (const prim of gltf.meshes[node.mesh].primitives) {
        const { min, max } = gltf.accessors[prim.attributes.POSITION];
        const { baseColorFactor, roughnessFactor = 1 } = gltf.materials[prim.material].pbrMetallicRoughness;
        parts.push({
          name: node.name, min: shift(min), max: shift(max), base: baseColorFactor, rough: roughnessFactor, off: [0, 0, 0], lit: 1,
          p: read(prim.attributes.POSITION, 3).map((x, i) => x + at[i % 3]), n: read(prim.attributes.NORMAL, 3), index: read(prim.indices, 1),
        });
      }
    }
    return parts;
  }

  function program(gl) {
    const pr = gl.createProgram();
    [[gl.VERTEX_SHADER, VERT], [gl.FRAGMENT_SHADER, FRAG]].forEach(([type, src]) => {
      const sh = gl.createShader(type);
      gl.shaderSource(sh, src); gl.compileShader(sh); gl.attachShader(pr, sh);
    });
    gl.bindAttribLocation(pr, 0, 'p'); gl.bindAttribLocation(pr, 1, 'n');
    gl.linkProgram(pr);
    if (!gl.getProgramParameter(pr, gl.LINK_STATUS)) throw new Error(gl.getProgramInfoLog(pr) || 'shader failed');
    const u = {};
    for (const k of ['rot', 'off', 'mid', 'lens', 'base', 'rough', 'lit']) u[k] = gl.getUniformLocation(pr, k);
    gl.useProgram(pr);
    return u;
  }

  // pose(parts, view, seconds) moves the parts and sets the angle, and returns true while still moving.
  async function mount(canvas, pose, view) {
    // Wait until the canvas is about to scroll into view.
    await new Promise((go) => {
      const io = new IntersectionObserver(([e]) => { if (e.isIntersecting) { io.disconnect(); go(); } }, { rootMargin: '900px' });
      io.observe(canvas);
    });
    const parts = await loadModel(canvas.dataset.model);
    const gl = canvas.getContext('webgl2', { antialias: true, alpha: true });
    if (!gl) throw new Error('WebGL2 unavailable');
    const u = program(gl);
    for (const part of parts) {
      part.vao = gl.createVertexArray();
      gl.bindVertexArray(part.vao);
      [part.p, part.n].forEach((data, i) => {
        gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer());
        gl.bufferData(gl.ARRAY_BUFFER, data, gl.STATIC_DRAW);
        gl.enableVertexAttribArray(i); gl.vertexAttribPointer(i, 3, gl.FLOAT, false, 0, 0);
      });
      gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, gl.createBuffer());
      gl.bufferData(gl.ELEMENT_ARRAY_BUFFER, part.index, gl.STATIC_DRAW);
      part.type = part.index instanceof Uint32Array ? gl.UNSIGNED_INT : gl.UNSIGNED_SHORT;
    }
    const mid = [0, 1, 2].map((i) => (Math.min(...parts.map((q) => q.min[i])) + Math.max(...parts.map((q) => q.max[i]))) / 2);
    view.mid = mid;
    gl.enable(gl.DEPTH_TEST);

    let visible = false, running = false, last = 0;
    const draw = () => {
      const w = canvas.width, h = canvas.height;
      gl.viewport(0, 0, w, h);
      gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT);
      const [cy, sy, cp, sp] = [Math.cos(view.yaw), Math.sin(view.yaw), Math.cos(view.pitch), Math.sin(view.pitch)];
      gl.uniformMatrix3fv(u.rot, false, [cy, sp * sy, -cp * sy, 0, cp, sp, sy, -sp * cy, cp * cy]);
      // Fit the model's radius inside the shorter side.
      const f = 4.2, near = 0.5, scale = f / Math.min(1, w / h / view.wide);
      const dist = view.radius * f;
      gl.uniform4f(u.lens, f * f / scale * h / w, f * f / scale, dist, near);
      gl.uniform3fv(u.mid, view.mid);
      for (const part of parts) {
        gl.uniform3fv(u.off, part.off); gl.uniform4fv(u.base, part.base);
        gl.uniform1f(u.rough, part.rough); gl.uniform1f(u.lit, part.lit);
        gl.bindVertexArray(part.vao);
        gl.drawElements(gl.TRIANGLES, part.index.length, part.type, 0);
      }
    };
    const tick = (now) => {
      const dt = Math.min((now - last) / 1000, 0.05);
      last = now;
      const moving = pose(parts, view, dt);
      draw();
      running = visible && moving;
      if (running) requestAnimationFrame(tick);
    };
    const wake = () => { if (visible && !running) { running = true; last = performance.now(); requestAnimationFrame(tick); } };
    const sizer = new ResizeObserver(() => {
      const dpr = Math.min(devicePixelRatio, 2);
      canvas.width = Math.max(1, canvas.clientWidth * dpr);
      canvas.height = Math.max(1, canvas.clientHeight * dpr);
      wake();
    });
    sizer.observe(canvas);
    cleanups.push(() => sizer.disconnect());
    const seen = new IntersectionObserver(([e]) => { visible = e.isIntersecting; wake(); });
    seen.observe(canvas);
    cleanups.push(() => { visible = false; seen.disconnect(); });
    canvas.addEventListener('webglcontextlost', () => { canvas.closest('figure').hidden = true; });
    return wake;
  }


  // Hero depth: the title and the portrait shift against each other with the pointer.
  const hero = root.querySelector('.hero');
  if (!still && matchMedia('(hover: hover)').matches) {
    hero.addEventListener('pointermove', (e) => {
      hero.style.setProperty('--mx', (e.clientX / innerWidth - 0.5).toFixed(3));
      hero.style.setProperty('--my', (e.clientY / innerHeight - 0.5).toFixed(3));
    }, { signal });
  }

  // Full stack: scrolling separates the layers and lights up the one being described.
  const section = root.querySelector('.stack');
  if (!section) return;
  const canvas = section.querySelector('canvas');
  const steps = [...section.querySelectorAll('.layers li')];
  const LAYERS = ['frontend', 'backend', 'database', 'deploy'];
  let spread = still ? 1 : 0, wakeStack = () => {};
  const glow = [1, 1, 1, 1];
  const view = { yaw: 0.6, pitch: 0.5, radius: 3.1, wide: 1.15 };
  const progress = () => {
    const r = section.getBoundingClientRect();
    return clamp(-r.top / Math.max(r.height - innerHeight, 1));
  };
  let active = -1;
  const poseStack = (parts, v, dt) => {
    const p = progress();
    const next = still || p < 0.08 ? -1 : Math.min(steps.length - 1, Math.floor((p - 0.08) / 0.23));
    if (next !== active) {
      active = next;
      steps.forEach((li, i) => li.classList.toggle('on', i === active));
    }
    const k = 1 - Math.exp(-dt * 6);
    const goal = still ? 1 : clamp(p / 0.2);
    spread += (goal - spread) * k;
    const yaw = still ? 0.6 : 0.75 - p * 0.75;
    v.yaw += (yaw - v.yaw) * k;
    v.radius = 2.55 + 0.6 * spread;
    let moving = Math.abs(goal - spread) + Math.abs(yaw - v.yaw) > 0.002;
    LAYERS.forEach((_, i) => {
      const g = active < 0 || active === i ? 1 : 0.3;
      glow[i] += (g - glow[i]) * k;
      moving ||= Math.abs(g - glow[i]) > 0.005;
    });
    for (const part of parts) {
      const i = LAYERS.indexOf(part.name.split('_')[0]);
      part.off = [0, (1.5 - i) * 0.72 * spread, 0];
      part.lit = glow[i];
    }
    return moving;
  };
  if (!still) section.classList.add('pinned');
  cleanups.push(() => section.classList.remove('pinned'));
  mount(canvas, poseStack, view).then((w) => {
    wakeStack = w; w();
    addEventListener('scroll', () => wakeStack(), { passive: true, signal });
  }, (err) => { console.warn(err); section.classList.remove('pinned'); canvas.closest('figure').hidden = true; });

  }

  window.crewStop = () => {
    controller?.abort();
    cleanups.splice(0).reverse().forEach((done) => done());
  };
  window.crewStart = (root) => {
    window.crewStop();
    controller = new AbortController();
    crew(root, controller.signal);
    scene(root, controller.signal);
  };
})();
