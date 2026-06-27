/* ============================================
   game.js — Main game loop & logic
   ============================================ */

(() => {
  // ── DOM refs ──────────────────────────────────
  const canvas   = document.getElementById('canvas');
  const ctx      = canvas.getContext('2d');
  const scoreEl  = document.getElementById('score');
  const bestEl   = document.getElementById('best');
  const msgEl    = document.getElementById('msg');
  const startBtn = document.getElementById('start-btn');
  const jumpBar  = document.getElementById('jump-bar');

  // ── Constants ─────────────────────────────────
  const W      = canvas.width;
  const H      = canvas.height;
  const GROUND = Math.floor(H * 0.76);
  const CAT_X  = 80;

  // ── Speed curve ───────────────────────────────
  // Score 0–999  → very gentle, 2.2 → 3.0
  // Score 1000+  → ramps hard, 3.0 → 9.5
  function getSpeed(s) {
    if (s < 1000) return 2.2 + (s / 1000) * 0.8;
    return Math.min(3.0 + (s - 1000) * 0.004, 9.5);
  }

  // ── Spawn chance (per frame) ──────────────────
  // Score 0–999  → very rare (0.008 → 0.018)
  // Score 1000+  → ramps to 0.05
  function getSpawnChance(s) {
    if (s < 1000) return 0.008 + (s / 1000) * 0.01;
    return Math.min(0.018 + (s - 1000) * 0.00002, 0.05);
  }

  // ── Minimum gap between obstacles ────────────
  // Score 0–999  → huge gap (220 → 140px)
  // Score 1000+  → shrinks to 55px minimum
  function getMinGap(s) {
    if (s < 1000) return 220 - (s / 1000) * 80;
    return Math.max(140 - (s - 1000) * 0.03, 55);
  }

  // ── State ─────────────────────────────────────
  let state           = 'idle';
  let score           = 0;
  let best            = 0;
  let frame           = 0;
  let speed           = 2.2;
  let scoreTimer      = 0;
  let score1000Played = false;

  const cat = {
    x: CAT_X,
    y: GROUND,
    vy: 0,
    onGround: true,
    jumpsLeft: 2,
    legFrame: 0,
  };

  const obstacles = [];

  // ── Helpers ───────────────────────────────────
  function updateJumpBar() {
    const j = cat.jumpsLeft;
    jumpBar.textContent = 'jumps: ' + (j >= 2 ? '●●' : j === 1 ? '●○' : '○○');
  }

  function phaseLabel(s) {
    if (s < 1000) return '🐢 easy mode · speed up at 1000';
    return '🔥 hard mode — good luck!';
  }

  function resetGame() {
    cat.y = GROUND; cat.vy = 0; cat.onGround = true;
    cat.jumpsLeft = 2; cat.legFrame = 0;
    obstacles.length = 0;
    score = 0; frame = 0; speed = 2.2;
    scoreTimer = 0; score1000Played = false;
    scoreEl.textContent = '0';
    updateJumpBar();
  }

  // ── Jump ──────────────────────────────────────
  function jump() {
    if (state === 'running' && cat.jumpsLeft > 0) {
      const isDouble = !cat.onGround;
      cat.vy = -11;
      cat.onGround = false;
      cat.jumpsLeft--;
      updateJumpBar();
      isDouble ? Audio.doubleJump() : Audio.jump();
    }
    if (state === 'idle') {
      state = 'running';
      msgEl.textContent = phaseLabel(0);
      startBtn.style.display = 'none';
    }
    if (state === 'dead') {
      resetGame();
      state = 'running';
      msgEl.textContent = phaseLabel(0);
      startBtn.style.display = 'none';
    }
  }

  // ── Input ─────────────────────────────────────
  document.addEventListener('keydown', e => {
    if (e.code === 'Space') { e.preventDefault(); jump(); }
  });
  canvas.addEventListener('click', jump);
  canvas.addEventListener('touchstart', e => { e.preventDefault(); jump(); }, { passive: false });
  startBtn.addEventListener('click', jump);

  // ── Obstacle spawning ─────────────────────────
  function spawnObstacle() {
    if (Math.random() < 0.35) {
      obstacles.push({ type: 'dog', x: W + 10, w: 36, h: 24 });
    } else {
      obstacles.push({
        type: 'tree',
        x: W + 10,
        w: 22 + Math.random() * 10,
        h: 30 + Math.random() * 22
      });
    }
  }

  // ── Collision detection ───────────────────────
  function checkCollision() {
    const cb = { x: cat.x - 2, y: cat.y - 30, w: 22, h: 30 };
    for (const obs of obstacles) {
      if (obs.type === 'dog') {
        const ob = { x: obs.x + 4, y: GROUND - 22, w: obs.w - 8, h: 20 };
        if (cb.x + cb.w > ob.x && cb.x < ob.x + ob.w && cb.y + cb.h > ob.y) return true;
      } else {
        if (cb.x + cb.w > obs.x + 4 && cb.x < obs.x + obs.w - 4 &&
            cb.y + cb.h > GROUND - obs.h + 5) return true;
      }
    }
    return false;
  }

  // ── Main loop ─────────────────────────────────
  function tick() {
    ctx.clearRect(0, 0, W, H);
    Draw.sky(ctx, W, frame);
    Draw.ground(ctx, W, GROUND, frame, speed);

    if (state === 'running') {
      frame++;
      speed = getSpeed(score);

      // Gravity
      cat.vy += 0.62;
      cat.y  += cat.vy;
      if (cat.y >= GROUND) {
        cat.y = GROUND; cat.vy = 0;
        if (!cat.onGround) { cat.onGround = true; cat.jumpsLeft = 2; updateJumpBar(); }
      }
      if (cat.onGround) cat.legFrame++;

      // Score
      scoreTimer++;
      if (scoreTimer >= 7) {
        score++;
        scoreTimer = 0;
        scoreEl.textContent = score;
        msgEl.textContent = phaseLabel(score);
        if (score === 1000 && !score1000Played) {
          score1000Played = true;
          Audio.score1000();
        }
      }

      // Spawn
      const last = obstacles[obstacles.length - 1];
      const minGap = getMinGap(score);
      if (!last || W - last.x > minGap + Math.random() * 160) {
        if (Math.random() < getSpawnChance(score)) spawnObstacle();
      }

      // Move & cull
      for (const obs of obstacles) obs.x -= speed;
      for (let i = obstacles.length - 1; i >= 0; i--) {
        if (obstacles[i].x + obstacles[i].w < 0) obstacles.splice(i, 1);
      }

      // Collision
      if (checkCollision()) {
        state = 'dead';
        Audio.die();
        if (score > best) { best = score; bestEl.textContent = best; }
        msgEl.textContent = 'oh no! press space or tap to try again';
        startBtn.textContent = 'try again';
        startBtn.style.display = '';
      }
    }

    if (state === 'idle') cat.y = GROUND + Math.sin(Date.now() / 700) * 1.5;

    for (const obs of obstacles) {
      if (obs.type === 'tree') Draw.tree(ctx, obs, GROUND);
      else                     Draw.dog(ctx, obs, GROUND, frame);
    }
    Draw.cat(ctx, cat.x, cat.y, {
      running:  state === 'running' && cat.onGround,
      dead:     state === 'dead',
      frame,
      legFrame: cat.legFrame,
    });

    requestAnimationFrame(tick);
  }

  tick();
})();
