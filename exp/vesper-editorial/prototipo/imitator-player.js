/* ============================================================================
   Imitator — Interactive Keypoint & Pipeline Player
   Reads real clip 1660 keypoints from ../assets/imitator-1660.bin
   (122 frames × 111 RTMPose WholeBody keypoints, uint16 LE normalized [0,1]).
   Honest methodology note: teacher-forced subtokens (free-running exact: 7.4%).
   ========================================================================== */

(() => {
  const canvas = document.getElementById('signer-canvas');
  if (!canvas) return;

  const ctx = canvas.getContext('2d');
  const FRAMES = 122;
  const POINTS = 111;
  const RH = 91;

  // Topology matching repo/site/src/scripts/signer.ts
  const POSE = [
    [1, 13],
    [1, 2],
    [2, 3],
    [3, 4],
    [4, RH],
    [1, 5],
  ];

  const HAND_EDGES = [
    [0, 1], [1, 2], [2, 3], [3, 4],
    [5, 6], [6, 7], [7, 8],
    [9, 10], [10, 11], [11, 12],
    [13, 14], [14, 15], [15, 16],
    [17, 18], [18, 19],
    [1, 5], [5, 9], [9, 13], [13, 17],
    [0, 5], [0, 9], [0, 13], [0, 17],
  ].map(([a, b]) => [RH + a, RH + b]);

  const FACE_EDGES = [];
  for (let j = 7; j < 19; j++) FACE_EDGES.push([j, j + 1]);
  for (let j = 20; j < 24; j++) FACE_EDGES.push([j, j + 1]);
  for (let j = 25; j < 29; j++) FACE_EDGES.push([j, j + 1]);
  for (let j = 30; j < 33; j++) FACE_EDGES.push([j, j + 1]);
  for (let j = 34; j < 38; j++) FACE_EDGES.push([j, j + 1]);
  for (let j = 39; j < 44; j++) FACE_EDGES.push([j, j + 1]);
  FACE_EDGES.push([44, 39]);
  for (let j = 45; j < 50; j++) FACE_EDGES.push([j, j + 1]);
  FACE_EDGES.push([50, 45]);
  for (let j = 51; j < 62; j++) FACE_EDGES.push([j, j + 1]);
  FACE_EDGES.push([62, 51]);

  // Controls
  const playBtn = document.getElementById('im-play');
  const scrubber = document.getElementById('im-scrubber');
  const frameReadout = document.getElementById('im-frame');
  const stageBtns = [...document.querySelectorAll('[data-stage]')];

  const pipeNodes = {
    clip: document.querySelector('[data-pipe="clip"]'),
    stgcn: document.querySelector('[data-pipe="stgcn"]'),
    rope: document.querySelector('[data-pipe="rope"]'),
    q: document.querySelector('[data-pipe="q"]'),
    tokBox: document.querySelector('[data-pipe="tokens"]'),
    word: document.querySelector('[data-pipe="word"]'),
  };

  // Timeline: 0..1 normalized progress across 4 conceptual stages
  const STAGE_WINDOWS = [
    { id: 'sign', start: 0, end: 0.38 },
    { id: 'arch', start: 0.38, end: 0.68 },
    { id: 'tokens', start: 0.68, end: 0.86 },
    { id: 'word', start: 0.86, end: 1.0 },
  ];

  let kp = null;
  let progress = 0.48; // great initial screenshot frame: mid-sign & arch active!
  let playing = !window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  let lastTs = 0;
  let dpr = 1;
  let w = 480;
  let h = 360;

  function resize() {
    const rect = canvas.parentElement.getBoundingClientRect();
    w = Math.max(260, Math.floor(rect.width));
    h = Math.max(260, Math.floor(rect.height));
    dpr = Math.min(window.devicePixelRatio || 1, 2);
    canvas.width = w * dpr;
    canvas.height = h * dpr;
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    render();
  }

  function currentStage(p) {
    for (const s of STAGE_WINDOWS) {
      if (p >= s.start && p <= s.end) return s.id;
    }
    return 'word';
  }

  function syncUI(p) {
    const st = currentStage(p);
    if (scrubber) scrubber.value = String(Math.round(p * 1000));
    stageBtns.forEach((b) => {
      b.setAttribute('aria-pressed', String(b.getAttribute('data-stage') === st));
    });

    const fIdx = Math.min(FRAMES - 1, Math.max(0, Math.round(p * (FRAMES - 1))));
    if (frameReadout) {
      frameReadout.textContent = `frame ${String(fIdx + 1).padStart(3, '0')}/${FRAMES}`;
    }

    // Highlight pipeline blocks
    Object.values(pipeNodes).forEach((el) => el && el.classList.remove('is-active'));
    if (st === 'sign') {
      pipeNodes.clip?.classList.add('is-active');
    } else if (st === 'arch') {
      pipeNodes.clip?.classList.add('is-active');
      const local = (p - 0.38) / 0.30;
      pipeNodes.stgcn?.classList.add('is-active');
      if (local > 0.25) pipeNodes.rope?.classList.add('is-active');
      if (local > 0.55) pipeNodes.q?.classList.add('is-active');
    } else if (st === 'tokens') {
      pipeNodes.q?.classList.add('is-active');
      pipeNodes.tokBox?.classList.add('is-active');
    } else {
      pipeNodes.tokBox?.classList.add('is-active');
      pipeNodes.word?.classList.add('is-active');
    }

    if (playBtn) {
      const lang = document.documentElement.getAttribute('data-lang') === 'en' ? 'en' : 'es';
      playBtn.textContent = playing
        ? lang === 'en' ? '❚❚ Pause' : '❚❚ Pausa'
        : lang === 'en' ? '▶ Play' : '▶ Reproducir';
      playBtn.setAttribute('aria-pressed', String(!playing));
    }
  }

  function mapPt(f, idx) {
    const o = (f * POINTS + idx) * 2;
    const rawX = kp[o];
    const rawY = kp[o + 1];
    // Active region of clip 1660: X ~ [0.00, 0.93], Y ~ [0.02, 0.62]
    const scale = Math.min(w * 0.72, h * 1.00);
    const x = w * 0.50 + (rawX - 0.49) * scale;
    const y = h * 0.56 + (rawY - 0.31) * scale;
    return [x, y];
  }

  function drawEdges(f, edges, stroke, lineWidth) {
    ctx.strokeStyle = stroke;
    ctx.lineWidth = lineWidth;
    ctx.beginPath();
    for (const [a, b] of edges) {
      const [x1, y1] = mapPt(f, a);
      const [x2, y2] = mapPt(f, b);
      if (kp[(f * POINTS + a) * 2] < 0.001 && kp[(f * POINTS + a) * 2 + 1] < 0.001) continue;
      if (kp[(f * POINTS + b) * 2] < 0.001 && kp[(f * POINTS + b) * 2 + 1] < 0.001) continue;
      ctx.moveTo(x1, y1);
      ctx.lineTo(x2, y2);
    }
    ctx.stroke();
  }

  function render() {
    ctx.clearRect(0, 0, w, h);

    // Subtle concentric reticle behind signer
    ctx.save();
    ctx.strokeStyle = 'rgba(237, 239, 238, 0.045)';
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.arc(w * 0.48, h * 0.48, Math.min(w, h) * 0.34, 0, Math.PI * 2);
    ctx.stroke();
    ctx.restore();

    if (!kp) {
      ctx.fillStyle = '#a0a9a6';
      ctx.font = '12px JetBrains Mono, monospace';
      ctx.fillText('Cargando clip 1660…', 20, h - 24);
      return;
    }

    const f = Math.min(FRAMES - 1, Math.max(0, Math.round(progress * (FRAMES - 1))));

    // Motion trails for active right hand (last 6 frames)
    for (let lag = 6; lag >= 1; lag--) {
      const fl = Math.max(0, f - lag * 2);
      const alpha = (1 - lag / 7) * 0.24;
      drawEdges(fl, HAND_EDGES, `rgba(139, 123, 255, ${alpha.toFixed(3)})`, 1.2);
    }

    // Soft glow for main pose & hand
    ctx.save();
    ctx.shadowColor = 'rgba(59, 224, 166, 0.45)';
    ctx.shadowBlur = 10;
    drawEdges(f, POSE, 'rgba(59, 224, 166, 0.78)', 2.1);
    drawEdges(f, HAND_EDGES, 'rgba(139, 243, 205, 0.92)', 1.75);
    ctx.restore();

    // Crisp face contours
    drawEdges(f, FACE_EDGES, 'rgba(205, 214, 212, 0.42)', 1.05);

    // Keypoint nodes: face (violet hint), pose (emerald), hand (bright mint)
    for (let k = 7; k <= 70; k++) {
      const [x, y] = mapPt(f, k);
      ctx.fillStyle = k >= 51 ? 'rgba(176, 165, 255, 0.75)' : 'rgba(212, 218, 216, 0.45)';
      ctx.beginPath();
      ctx.arc(x, y, 1.35, 0, Math.PI * 2);
      ctx.fill();
    }

    for (const k of [1, 2, 3, 4, 5]) {
      const [x, y] = mapPt(f, k);
      if (kp[(f * POINTS + k) * 2] < 0.001) continue;
      ctx.fillStyle = '#3be0a6';
      ctx.beginPath();
      ctx.arc(x, y, 3.6, 0, Math.PI * 2);
      ctx.fill();
      ctx.strokeStyle = 'rgba(59, 224, 166, 0.35)';
      ctx.lineWidth = 4;
      ctx.beginPath();
      ctx.arc(x, y, 4.6, 0, Math.PI * 2);
      ctx.stroke();
    }

    for (let k = RH; k < RH + 20; k++) {
      const [x, y] = mapPt(f, k);
      ctx.fillStyle = k === RH ? '#ffffff' : '#96f6d2';
      ctx.beginPath();
      ctx.arc(x, y, k === RH ? 3.2 : 2.1, 0, Math.PI * 2);
      ctx.fill();
    }

    syncUI(progress);
  }

  function tick(ts) {
    if (!lastTs) lastTs = ts;
    const dt = Math.min(0.05, (ts - lastTs) / 1000);
    lastTs = ts;
    if (playing && kp) {
      progress = (progress + dt / 10.5) % 1;
      render();
    }
    requestAnimationFrame(tick);
  }

  // Event bindings
  playBtn?.addEventListener('click', () => {
    playing = !playing;
    syncUI(progress);
  });

  scrubber?.addEventListener('input', () => {
    playing = false;
    progress = Number(scrubber.value) / 1000;
    render();
  });

  stageBtns.forEach((btn) => {
    btn.addEventListener('click', () => {
      const id = btn.getAttribute('data-stage');
      playing = false;
      const target = { sign: 0.22, arch: 0.50, tokens: 0.77, word: 0.94 }[id] ?? 0.5;
      progress = target;
      render();
    });
  });

  // Expose deterministic frame jump for screenshot validation
  window.__setImitatorProgress = (p) => {
    playing = false;
    progress = Math.min(1, Math.max(0, Number(p)));
    render();
  };

  window.addEventListener('resize', resize);

  // Load binary keypoints
  fetch('../assets/imitator-1660.bin')
    .then((r) => {
      if (!r.ok) throw new Error('HTTP ' + r.status);
      return r.arrayBuffer();
    })
    .then((buf) => {
      const u16 = new Uint16Array(buf);
      kp = new Float32Array(u16.length);
      for (let i = 0; i < u16.length; i++) kp[i] = u16[i] / 65535;
      resize();
      requestAnimationFrame(tick);
    })
    .catch(() => {
      resize();
    });
})();
