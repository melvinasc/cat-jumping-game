/* ============================================
   draw.js — All canvas drawing functions
   ============================================ */

const Draw = (() => {
  function isDark() {
    return (
      window.matchMedia('(prefers-color-scheme: dark)').matches ||
      document.documentElement.getAttribute('data-mode') === 'dark'
    );
  }

  /* ── Orange Cat ─────────────────────────────── */
  function cat(ctx, x, y, { running = false, dead = false, frame = 0, legFrame = 0 }) {
    ctx.save();
    const dk = isDark();
    const BODY   = '#E87722';
    const STRIPE = '#C45C10';
    const INNER  = '#F4A460';
    const EYE    = dk ? '#1a1a18' : '#2c2c2a';

    // --- tail ---
    ctx.beginPath();
    ctx.strokeStyle = BODY;
    ctx.lineWidth = 3;
    ctx.lineCap = 'round';
    if (dead) {
      ctx.moveTo(x - 2, y - 12);
      ctx.quadraticCurveTo(x - 18, y - 8, x - 16, y - 2);
    } else {
      const wag = running ? Math.sin(frame * 0.25) * 6 : Math.sin(frame * 0.08) * 3;
      ctx.moveTo(x - 2, y - 12);
      ctx.quadraticCurveTo(x - 18, y - 18 + wag, x - 14, y - 28 + wag);
    }
    ctx.stroke();

    // --- body ---
    ctx.fillStyle = BODY;
    ctx.beginPath();
    ctx.ellipse(x + 2, y - 14, 13, 9, 0, 0, Math.PI * 2);
    ctx.fill();

    // belly
    ctx.fillStyle = INNER;
    ctx.beginPath();
    ctx.ellipse(x + 4, y - 13, 7, 5, 0.1, 0, Math.PI * 2);
    ctx.fill();

    // stripes
    ctx.strokeStyle = STRIPE;
    ctx.lineWidth = 1.5;
    [x - 3, x + 5, x + 11].forEach(sx => {
      ctx.beginPath();
      ctx.moveTo(sx, y - 22);
      ctx.lineTo(sx, y - 12);
      ctx.stroke();
    });

    // --- legs ---
    ctx.fillStyle = BODY;
    const phase = Math.floor(legFrame / 5) % 4;
    const legSets = running ? [
      [[-8,0,5,7],[-2,0,5,7],[3,0,5,5],[8,0,5,5]],
      [[-8,-3,5,10],[-2,3,5,4],[3,-2,5,8],[8,2,5,4]],
      [[-8,0,5,7],[-2,0,5,7],[3,0,5,5],[8,0,5,5]],
      [[-8,3,5,4],[-2,-3,5,10],[3,2,5,4],[8,-2,5,8]]
    ] : [[[-8,0,5,7],[-2,0,5,7],[3,0,5,5],[8,0,5,5]]];
    (running ? legSets[phase] : legSets[0]).forEach(([dx, dy, lw, lh]) => {
      ctx.fillRect(x + dx, y - 6 + dy, lw, lh);
    });

    // --- head ---
    ctx.fillStyle = BODY;
    ctx.beginPath();
    ctx.ellipse(x + 13, y - 19, 9, 8, 0.15, 0, Math.PI * 2);
    ctx.fill();

    // head stripes
    ctx.strokeStyle = STRIPE;
    ctx.lineWidth = 1.2;
    [[x+11,y-27,x+13,y-20],[x+16,y-27,x+15,y-20]].forEach(([x1,y1,x2,y2]) => {
      ctx.beginPath(); ctx.moveTo(x1,y1); ctx.lineTo(x2,y2); ctx.stroke();
    });

    // ears outer
    ctx.fillStyle = BODY;
    [[x+8,y-25,x+5,y-33,x+13,y-27],[x+18,y-25,x+23,y-32,x+21,y-24]].forEach(pts => {
      ctx.beginPath();
      ctx.moveTo(pts[0],pts[1]); ctx.lineTo(pts[2],pts[3]); ctx.lineTo(pts[4],pts[5]);
      ctx.closePath(); ctx.fill();
    });
    // ears inner
    ctx.fillStyle = '#e8b4b8';
    [[x+9,y-26,x+7,y-31,x+13,y-27],[x+18,y-25,x+22,y-30,x+20,y-25]].forEach(pts => {
      ctx.beginPath();
      ctx.moveTo(pts[0],pts[1]); ctx.lineTo(pts[2],pts[3]); ctx.lineTo(pts[4],pts[5]);
      ctx.closePath(); ctx.fill();
    });

    // --- face ---
    if (dead) {
      ctx.fillStyle = EYE;
      ctx.font = 'bold 8px sans-serif';
      ctx.fillText('x', x + 9, y - 18);
      ctx.fillText('x', x + 15, y - 18);
    } else {
      ctx.fillStyle = EYE;
      [x+11, x+17].forEach(ex => {
        ctx.beginPath(); ctx.arc(ex, y - 19, 1.8, 0, Math.PI * 2); ctx.fill();
      });
      ctx.fillStyle = 'white';
      [[x+11.5,y-19.5],[x+17.5,y-19.5]].forEach(([ex,ey]) => {
        ctx.beginPath(); ctx.arc(ex, ey, 0.7, 0, Math.PI * 2); ctx.fill();
      });
    }

    // nose
    ctx.fillStyle = '#e08080';
    ctx.beginPath(); ctx.arc(x + 14, y - 16, 1.5, 0, Math.PI * 2); ctx.fill();

    // whiskers
    ctx.strokeStyle = dk ? '#aaa' : '#888';
    ctx.lineWidth = 0.8;
    [[-9,-1],[-9,0],[-9,1],[9,-1],[9,0],[9,1]].forEach(([dx, dy], i) => {
      ctx.beginPath();
      const dir = i < 3 ? -1 : 1;
      ctx.moveTo(x + 14, y - 16 + dy);
      ctx.lineTo(x + 14 + dir * 10 + dx, y - 16 + dy * 2);
      ctx.stroke();
    });

    ctx.restore();
  }

  /* ── Christmas Tree ─────────────────────────── */
  function tree(ctx, obs, groundY) {
    ctx.save();
    const cx = obs.x + obs.w / 2;
    const h = obs.h, w = obs.w;

    // trunk
    ctx.fillStyle = '#8B5E3C';
    ctx.fillRect(cx - 4, groundY - 10, 8, 10);

    // 3 green layers
    const layerColors = ['#2d6a2d', '#3a8a3a', '#4ca04c'];
    for (let i = 0; i < 3; i++) {
      const layerH = ((h - 10) / 3) + 7;
      const layerW = (w * 0.95) * (1 - i * 0.22);
      const layerY = groundY - 10 - ((h - 10) / 3) * (i + 1);
      ctx.fillStyle = layerColors[i % layerColors.length];
      ctx.beginPath();
      ctx.moveTo(cx, layerY);
      ctx.lineTo(cx - layerW / 2, layerY + layerH);
      ctx.lineTo(cx + layerW / 2, layerY + layerH);
      ctx.closePath();
      ctx.fill();
    }

    // star on top
    ctx.fillStyle = '#FFD700';
    ctx.beginPath();
    ctx.arc(cx, groundY - h - 2, 4.5, 0, Math.PI * 2);
    ctx.fill();

    // ornaments
    const ornColors = ['#e74c3c', '#3498db', '#f39c12', '#9b59b6', '#e91e63'];
    const ornPos = [
      [cx - 6, groundY - 18], [cx + 7, groundY - 22],
      [cx - 4, groundY - 30], [cx + 5, groundY - 34],
      [cx,     groundY - 26]
    ];
    ornPos.forEach(([ox, oy], i) => {
      ctx.fillStyle = ornColors[i % ornColors.length];
      ctx.beginPath(); ctx.arc(ox, oy, 2.8, 0, Math.PI * 2); ctx.fill();
    });

    ctx.restore();
  }

  /* ── Dog ────────────────────────────────────── */
  function dog(ctx, obs, groundY, frame) {
    ctx.save();
    const x = obs.x;
    const dk = isDark();
    const BODY = dk ? '#c8a87a' : '#d4a96a';
    const DARK = dk ? '#8a6840' : '#a07840';
    const phase = Math.floor(frame / 4) % 4;

    // wagging tail
    const wag = Math.sin(frame * 0.3) * 12;
    ctx.beginPath();
    ctx.strokeStyle = BODY; ctx.lineWidth = 3; ctx.lineCap = 'round';
    ctx.moveTo(x + 28, groundY - 14);
    ctx.quadraticCurveTo(x + 42, groundY - 18 + wag / 2, x + 40, groundY - 26 + wag);
    ctx.stroke();

    // body
    ctx.fillStyle = BODY;
    ctx.beginPath();
    ctx.ellipse(x + 16, groundY - 12, 15, 9, 0, 0, Math.PI * 2);
    ctx.fill();

    // saddle marking
    ctx.fillStyle = DARK;
    ctx.beginPath();
    ctx.ellipse(x + 22, groundY - 14, 6, 4, 0, 0, Math.PI * 2);
    ctx.fill();

    // 4 legs with animation
    ctx.fillStyle = BODY;
    const legFrames = [
      [[0,0,5,8],[8,2,5,5],[14,0,5,8],[22,2,5,5]],
      [[0,2,5,5],[8,0,5,8],[14,2,5,5],[22,0,5,8]],
      [[0,0,5,8],[8,2,5,5],[14,0,5,8],[22,2,5,5]],
      [[0,2,5,5],[8,0,5,8],[14,2,5,5],[22,0,5,8]]
    ];
    legFrames[phase].forEach(([dx, dy, lw, lh]) => {
      ctx.fillRect(x + dx, groundY - 6 + dy, lw, lh);
    });

    // head
    ctx.fillStyle = BODY;
    ctx.beginPath();
    ctx.ellipse(x + 3, groundY - 18, 9, 7, -0.2, 0, Math.PI * 2);
    ctx.fill();

    // snout
    ctx.fillStyle = '#e8c89a';
    ctx.beginPath();
    ctx.ellipse(x - 2, groundY - 15, 5, 4, 0, 0, Math.PI * 2);
    ctx.fill();

    // nose
    ctx.fillStyle = '#1a1a18';
    ctx.beginPath(); ctx.arc(x - 4, groundY - 16, 2, 0, Math.PI * 2); ctx.fill();

    // floppy ears
    ctx.fillStyle = DARK;
    ctx.beginPath(); ctx.ellipse(x + 8, groundY - 23, 5, 8, 0.4, 0, Math.PI * 2); ctx.fill();
    ctx.beginPath(); ctx.ellipse(x - 2, groundY - 23, 4, 7, -0.4, 0, Math.PI * 2); ctx.fill();

    // eye
    ctx.fillStyle = '#1a1a18';
    ctx.beginPath(); ctx.arc(x + 1, groundY - 20, 2, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = 'white';
    ctx.beginPath(); ctx.arc(x + 1.5, groundY - 20.5, 0.8, 0, Math.PI * 2); ctx.fill();

    // panting tongue
    if (Math.sin(frame * 0.1) > 0) {
      ctx.fillStyle = '#e06080';
      ctx.beginPath();
      ctx.ellipse(x - 4, groundY - 11, 2.5, 3.5, 0.1, 0, Math.PI * 2);
      ctx.fill();
    }

    ctx.restore();
  }

  /* ── Ground ─────────────────────────────────── */
  function ground(ctx, W, groundY, frame, speed) {
    ctx.save();
    const dk = isDark();
    ctx.fillStyle = dk ? '#555' : '#ccc';
    for (let i = 0; i < 10; i++) {
      const tx = ((frame * speed * 0.3 + i * 80) % W);
      ctx.fillRect(tx, groundY + 3, 28, 1);
      ctx.fillRect(tx + 35, groundY + 7, 10, 1);
    }
    ctx.restore();
  }

  /* ── Clouds & Snow ───────────────────────────── */
  function sky(ctx, W, frame) {
    ctx.save();
    const dk = isDark();

    // clouds
    ctx.fillStyle = dk ? '#444' : '#dde8ee';
    [[80, 18], [300, 30], [540, 14]].forEach(([bx, by]) => {
      const ox = ((bx - frame * 0.4) % W + W) % W;
      [0, 15, 30].forEach((dx, i) => {
        ctx.beginPath();
        ctx.arc(ox + dx, by - (i === 1 ? 6 : 0), i === 1 ? 14 : 11, 0, Math.PI * 2);
        ctx.fill();
      });
    });

    // snowflakes
    ctx.fillStyle = dk ? '#88aacc' : '#b8d4e8';
    for (let i = 0; i < 14; i++) {
      const sx = ((frame * 0.8 + i * 52) % W);
      const sy = (frame * 0.6 + i * 19) % (frame > 0 ? 90 : 1);
      ctx.beginPath();
      ctx.arc(sx, sy, 1.5, 0, Math.PI * 2);
      ctx.fill();
    }

    ctx.restore();
  }

  return { cat, tree, dog, ground, sky };
})();
