import {
  BALL_R,
  BALL_STYLES,
  CUP_R,
  MAX_PULL,
  MIN_PULL_TO_SHOOT,
  WALL_PAD,
  WORLD_H,
  WORLD_W,
  computeAimPreview,
  getMovingRectBounds,
  getSpinnerSegments,
  type BallState,
  type BallStyleId,
  type HoleConfig,
  type Vec2,
} from './miniGolfEngine';

export interface Particle {
  x: number;
  y: number;
  vx: number;
  vy: number;
  color: string;
  size: number;
  rot: number;
  vrot: number;
  life: number;
  gravity: number;
}

export interface FloatingText {
  x: number;
  y: number;
  text: string;
  color: string;
  life: number;
}

export interface RenderState {
  hole: HoleConfig;
  ball: BallState;
  trail: Vec2[];
  ghostTrail: Vec2[];
  showGhost: boolean;
  drag: { active: boolean; anchor: Vec2; current: Vec2 };
  particles: Particle[];
  floatingTexts: FloatingText[];
  bumperFlash: Record<number, number>; // index -> 0..1
  elapsedSec: number;
  ballStyle: BallStyleId;
  foamMode: boolean;
  twoPlayer: boolean;
  activePlayer: 0 | 1;
  shake: number;
}

export function renderMiniGolfScene(ctx: CanvasRenderingContext2D, state: RenderState) {
  const {
    hole,
    ball,
    trail,
    ghostTrail,
    showGhost,
    drag,
    particles,
    floatingTexts,
    bumperFlash,
    elapsedSec,
    ballStyle,
    foamMode,
    twoPlayer,
    activePlayer,
    shake,
  } = state;

  ctx.save();

  if (shake > 0.2) {
    ctx.translate((Math.random() - 0.5) * shake * 2, (Math.random() - 0.5) * shake * 2);
  }

  // 1. Timber outer frame
  const frameGrad = ctx.createLinearGradient(0, 0, WORLD_W, WORLD_H);
  frameGrad.addColorStop(0, '#B58350');
  frameGrad.addColorStop(0.5, '#9A673A');
  frameGrad.addColorStop(1, '#754A25');
  ctx.fillStyle = frameGrad;
  ctx.beginPath();
  ctx.roundRect(0, 0, WORLD_W, WORLD_H, 24);
  ctx.fill();

  // Inner bevel shadow
  ctx.fillStyle = '#09291E';
  ctx.beginPath();
  ctx.roundRect(
    WALL_PAD - 3,
    WALL_PAD - 3,
    WORLD_W - (WALL_PAD - 3) * 2,
    WORLD_H - (WALL_PAD - 3) * 2,
    12
  );
  ctx.fill();

  // 2. Emerald turf playing field
  ctx.save();
  ctx.beginPath();
  ctx.roundRect(WALL_PAD, WALL_PAD, WORLD_W - WALL_PAD * 2, WORLD_H - WALL_PAD * 2, 10);
  ctx.clip();

  const stripeW = 46;
  for (let x = WALL_PAD; x < WORLD_W - WALL_PAD; x += stripeW) {
    const idx = Math.floor((x - WALL_PAD) / stripeW);
    ctx.fillStyle = idx % 2 === 0 ? '#1F6E4A' : '#247D55';
    ctx.fillRect(x, WALL_PAD, stripeW, WORLD_H - WALL_PAD * 2);
  }

  // Subtle sunlit radial glow
  const sunGrad = ctx.createRadialGradient(
    WORLD_W * 0.28,
    WORLD_H * 0.22,
    30,
    WORLD_W * 0.5,
    WORLD_H * 0.5,
    WORLD_W * 0.72
  );
  sunGrad.addColorStop(0, 'rgba(255, 248, 220, 0.10)');
  sunGrad.addColorStop(1, 'rgba(9, 41, 30, 0.24)');
  ctx.fillStyle = sunGrad;
  ctx.fillRect(WALL_PAD, WALL_PAD, WORLD_W - WALL_PAD * 2, WORLD_H - WALL_PAD * 2);

  // 3. Water hazards
  for (const wz of hole.water) {
    const wGrad = ctx.createLinearGradient(wz.x, wz.y, wz.x, wz.y + wz.h);
    wGrad.addColorStop(0, '#1B6F8A');
    wGrad.addColorStop(1, '#124D64');
    ctx.fillStyle = wGrad;
    ctx.beginPath();
    ctx.roundRect(wz.x, wz.y, wz.w, wz.h, 8);
    ctx.fill();

    // Animated wave shimmers
    ctx.save();
    ctx.beginPath();
    ctx.roundRect(wz.x, wz.y, wz.w, wz.h, 8);
    ctx.clip();
    ctx.strokeStyle = 'rgba(255, 255, 255, 0.22)';
    ctx.lineWidth = 1.6;
    for (let wy = wz.y + 16; wy < wz.y + wz.h - 8; wy += 22) {
      const offset = Math.sin(elapsedSec * 2 + wy * 0.1) * 10;
      ctx.beginPath();
      for (let wx = wz.x - 10; wx < wz.x + wz.w + 10; wx += 26) {
        ctx.moveTo(wx + offset, wy);
        ctx.quadraticCurveTo(wx + 8 + offset, wy - 4, wx + 16 + offset, wy);
      }
      ctx.stroke();
    }
    ctx.restore();

    ctx.strokeStyle = '#0D3849';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.roundRect(wz.x, wz.y, wz.w, wz.h, 8);
    ctx.stroke();

    ctx.fillStyle = 'rgba(255,255,255,0.58)';
    ctx.font = '700 9px "JetBrains Mono", monospace';
    ctx.textAlign = 'center';
    if (wz.w < 68 && wz.h > wz.w) {
      ctx.save();
      ctx.translate(wz.x + wz.w / 2, wz.y + wz.h / 2);
      ctx.rotate(-Math.PI / 2);
      ctx.fillText('WATER +1', 0, 3);
      ctx.restore();
    } else {
      ctx.fillText('WATER +1', wz.x + wz.w / 2, wz.y + wz.h / 2 + 3);
    }
  }

  // 4. Sand traps
  for (const sz of hole.sand) {
    ctx.fillStyle = '#E6CFA0';
    ctx.beginPath();
    ctx.roundRect(sz.x, sz.y, sz.w, sz.h, 16);
    ctx.fill();
    ctx.strokeStyle = '#C4A874';
    ctx.lineWidth = 2.5;
    ctx.stroke();

    // Sand grain dots
    ctx.fillStyle = 'rgba(138, 108, 60, 0.28)';
    for (let gx = sz.x + 14; gx < sz.x + sz.w - 10; gx += 18) {
      for (let gy = sz.y + 14; gy < sz.y + sz.h - 10; gy += 16) {
        const jx = ((gx * 13 + gy * 7) % 7) - 3;
        const jy = ((gx * 5 + gy * 11) % 7) - 3;
        ctx.fillRect(gx + jx, gy + jy, 2, 2);
      }
    }

    ctx.fillStyle = 'rgba(120, 90, 44, 0.65)';
    ctx.font = '700 9px "JetBrains Mono", monospace';
    ctx.textAlign = 'center';
    ctx.fillText('SAND', sz.x + sz.w / 2, sz.y + sz.h / 2 + 3);
  }

  // 5. Ramp zones
  for (const ramp of hole.ramps) {
    ctx.fillStyle =
      ramp.direction === 'left' ? 'rgba(9, 41, 30, 0.28)' : 'rgba(232, 168, 56, 0.17)';
    ctx.fillRect(ramp.x, ramp.y, ramp.w, ramp.h);
    ctx.strokeStyle =
      ramp.direction === 'left' ? 'rgba(247, 244, 236, 0.28)' : 'rgba(232, 168, 56, 0.6)';
    ctx.lineWidth = 1.5;
    ctx.strokeRect(ramp.x + 1, ramp.y + 1, ramp.w - 2, ramp.h - 2);

    const chevrons = 3;
    ctx.strokeStyle = ramp.direction === 'left' ? 'rgba(247, 244, 236, 0.68)' : '#E8A838';
    ctx.lineWidth = 2.4;
    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';
    for (let c = 0; c < chevrons; c++) {
      const cx = ramp.x + ((c + 0.5) * ramp.w) / chevrons;
      const cy = ramp.y + ramp.h / 2;
      const dir = ramp.direction === 'left' ? -1 : 1;
      ctx.beginPath();
      ctx.moveTo(cx - 7 * dir, cy - 10);
      ctx.lineTo(cx + 5 * dir, cy);
      ctx.lineTo(cx - 7 * dir, cy + 10);
      ctx.stroke();
    }

    ctx.fillStyle = 'rgba(247, 244, 236, 0.85)';
    ctx.font = '700 9px "JetBrains Mono", monospace';
    ctx.textAlign = 'center';
    ctx.fillText(
      ramp.direction === 'left' ? 'UPHILL' : 'BOOST',
      ramp.x + ramp.w / 2,
      ramp.y + 14
    );
  }

  // 6. Portal tunnels
  for (const p of hole.portals) {
    const pulse = 0.5 + 0.5 * Math.sin(elapsedSec * 5);
    // Entry ring
    ctx.fillStyle = '#09291E';
    ctx.beginPath();
    ctx.arc(p.entry.x, p.entry.y, p.r, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = '#34D399';
    ctx.lineWidth = 3;
    ctx.stroke();
    ctx.strokeStyle = `rgba(52, 211, 153, ${0.35 + pulse * 0.45})`;
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.arc(p.entry.x, p.entry.y, p.r + 4 + pulse * 4, 0, Math.PI * 2);
    ctx.stroke();
    ctx.fillStyle = '#34D399';
    ctx.font = '800 8px "JetBrains Mono", monospace';
    ctx.textAlign = 'center';
    ctx.fillText('IN', p.entry.x, p.entry.y + 3);

    // Exit ring
    ctx.fillStyle = '#09291E';
    ctx.beginPath();
    ctx.arc(p.exit.x, p.exit.y, p.r, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = '#E8A838';
    ctx.lineWidth = 3;
    ctx.stroke();
    ctx.fillStyle = '#E8A838';
    ctx.fillText('OUT', p.exit.x, p.exit.y + 3);

    // Subtle connecting dashed arc
    ctx.save();
    ctx.strokeStyle = 'rgba(232, 168, 56, 0.22)';
    ctx.lineWidth = 1.5;
    ctx.setLineDash([5, 6]);
    ctx.beginPath();
    ctx.moveTo(p.entry.x, p.entry.y);
    ctx.lineTo(p.exit.x, p.exit.y);
    ctx.stroke();
    ctx.restore();
  }

  // 7. Tee mat
  ctx.fillStyle = 'rgba(14, 59, 44, 0.62)';
  ctx.beginPath();
  ctx.roundRect(hole.tee.x - 20, hole.tee.y - 26, 40, 52, 8);
  ctx.fill();
  ctx.strokeStyle = 'rgba(247, 244, 236, 0.35)';
  ctx.lineWidth = 1.5;
  ctx.stroke();
  ctx.fillStyle = '#F7F4EC';
  ctx.beginPath();
  ctx.arc(hole.tee.x, hole.tee.y, 2.5, 0, Math.PI * 2);
  ctx.fill();

  // 8. Cup
  ctx.fillStyle = 'rgba(9, 41, 30, 0.45)';
  ctx.beginPath();
  ctx.arc(hole.cup.x, hole.cup.y, CUP_R + 4, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#09291E';
  ctx.beginPath();
  ctx.arc(hole.cup.x, hole.cup.y, CUP_R, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = '#F7F4EC';
  ctx.lineWidth = 2;
  ctx.stroke();
  ctx.fillStyle = '#E8A838';
  ctx.beginPath();
  ctx.arc(hole.cup.x, hole.cup.y, 3.2, 0, Math.PI * 2);
  ctx.fill();

  // 9. Ghost last shot path
  if (showGhost && ghostTrail.length > 2) {
    ctx.save();
    ctx.strokeStyle = 'rgba(247, 244, 236, 0.28)';
    ctx.lineWidth = 2;
    ctx.setLineDash([4, 6]);
    ctx.beginPath();
    ghostTrail.forEach((p, idx) => {
      if (idx === 0) ctx.moveTo(p.x, p.y);
      else ctx.lineTo(p.x, p.y);
    });
    ctx.stroke();
    ctx.restore();
  }

  // 10. Static rect obstacles
  for (const r of hole.rects) {
    ctx.fillStyle = 'rgba(9, 41, 30, 0.34)';
    ctx.beginPath();
    ctx.roundRect(r.x + 4, r.y + 5, r.w, r.h, 6);
    ctx.fill();
    const obsGrad = ctx.createLinearGradient(r.x, r.y, r.x + r.w, r.y + r.h);
    obsGrad.addColorStop(0, '#C2905C');
    obsGrad.addColorStop(1, '#84542A');
    ctx.fillStyle = obsGrad;
    ctx.beginPath();
    ctx.roundRect(r.x, r.y, r.w, r.h, 6);
    ctx.fill();
    ctx.strokeStyle = '#5F3B1B';
    ctx.lineWidth = 1.5;
    ctx.stroke();
  }

  // 11. Moving sliding gates (+ faint track groove)
  for (const m of hole.movingRects) {
    // Track groove
    ctx.save();
    ctx.strokeStyle = 'rgba(9, 41, 30, 0.45)';
    ctx.lineWidth = 6;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(m.x + m.w / 2 - m.ampX, m.y + m.h / 2 - m.ampY);
    ctx.lineTo(m.x + m.w / 2 + m.ampX, m.y + m.h / 2 + m.ampY);
    ctx.stroke();
    ctx.restore();

    const b = getMovingRectBounds(m, elapsedSec);
    ctx.fillStyle = 'rgba(9, 41, 30, 0.38)';
    ctx.beginPath();
    ctx.roundRect(b.x + 4, b.y + 5, b.w, b.h, 7);
    ctx.fill();

    const mg = ctx.createLinearGradient(b.x, b.y, b.x + b.w, b.y + b.h);
    mg.addColorStop(0, '#D4A36E');
    mg.addColorStop(1, '#8B572A');
    ctx.fillStyle = mg;
    ctx.beginPath();
    ctx.roundRect(b.x, b.y, b.w, b.h, 7);
    ctx.fill();
    ctx.strokeStyle = '#E8A838';
    ctx.lineWidth = 2;
    ctx.stroke();

    // Brass end rivets
    ctx.fillStyle = '#E8A838';
    ctx.beginPath();
    ctx.arc(b.x + b.w / 2, b.y + 12, 3.2, 0, Math.PI * 2);
    ctx.arc(b.x + b.w / 2, b.y + b.h - 12, 3.2, 0, Math.PI * 2);
    ctx.fill();
  }

  // 12. Rotating spinners (windmill blades)
  for (const sp of hole.spinners) {
    // Center base shadow
    ctx.fillStyle = 'rgba(9, 41, 30, 0.30)';
    ctx.beginPath();
    ctx.arc(sp.cx + 2, sp.cy + 3, 14, 0, Math.PI * 2);
    ctx.fill();

    const segs = getSpinnerSegments(sp, elapsedSec);
    for (const seg of segs) {
      ctx.lineCap = 'round';
      ctx.strokeStyle = 'rgba(9, 41, 30, 0.32)';
      ctx.lineWidth = (seg.thickness ?? 14) + 2;
      ctx.beginPath();
      ctx.moveTo(seg.x1 + 2, seg.y1 + 3);
      ctx.lineTo(seg.x2 + 2, seg.y2 + 3);
      ctx.stroke();

      ctx.strokeStyle = '#C2905C';
      ctx.lineWidth = seg.thickness ?? 14;
      ctx.beginPath();
      ctx.moveTo(seg.x1, seg.y1);
      ctx.lineTo(seg.x2, seg.y2);
      ctx.stroke();

      ctx.strokeStyle = '#6E451F';
      ctx.lineWidth = 2;
      ctx.stroke();
    }

    // Center brass hub bolt
    ctx.fillStyle = '#E8A838';
    ctx.beginPath();
    ctx.arc(sp.cx, sp.cy, 9, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = '#0E3B2C';
    ctx.lineWidth = 2;
    ctx.stroke();
  }

  // 13. Banked 45° rails
  for (const seg of hole.segments) {
    const th = seg.thickness ?? 14;
    ctx.lineCap = 'round';
    ctx.strokeStyle = 'rgba(9, 41, 30, 0.32)';
    ctx.lineWidth = th + 2;
    ctx.beginPath();
    ctx.moveTo(seg.x1 + 3, seg.y1 + 4);
    ctx.lineTo(seg.x2 + 3, seg.y2 + 4);
    ctx.stroke();
    ctx.strokeStyle = '#B58350';
    ctx.lineWidth = th;
    ctx.beginPath();
    ctx.moveTo(seg.x1, seg.y1);
    ctx.lineTo(seg.x2, seg.y2);
    ctx.stroke();
    ctx.strokeStyle = '#D9AD7E';
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.moveTo(seg.x1, seg.y1);
    ctx.lineTo(seg.x2, seg.y2);
    ctx.stroke();
  }

  // 14. Brass pinball bumpers
  hole.bumpers.forEach((b, idx) => {
    const flash = bumperFlash[idx] ?? 0;
    if (flash > 0) {
      ctx.strokeStyle = `rgba(232, 168, 56, ${flash * 0.85})`;
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.arc(b.x, b.y, b.r + (1 - flash) * 18, 0, Math.PI * 2);
      ctx.stroke();
    }
    ctx.fillStyle = 'rgba(9, 41, 30, 0.36)';
    ctx.beginPath();
    ctx.arc(b.x + 2, b.y + 3, b.r, 0, Math.PI * 2);
    ctx.fill();

    const bg = ctx.createRadialGradient(b.x - 5, b.y - 5, 2, b.x, b.y, b.r);
    bg.addColorStop(0, flash > 0 ? '#FFE599' : '#F4C96B');
    bg.addColorStop(0.7, '#D98E26');
    bg.addColorStop(1, '#8A510A');
    ctx.fillStyle = bg;
    ctx.beginPath();
    ctx.arc(b.x, b.y, b.r + flash * 2.5, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = '#0E3B2C';
    ctx.lineWidth = 2.5;
    ctx.stroke();
    ctx.strokeStyle = '#F7F4EC';
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    ctx.arc(b.x, b.y, b.r * 0.56, 0, Math.PI * 2);
    ctx.stroke();
  });

  // 15. Active ball trail
  if (trail.length > 1) {
    for (let i = 1; i < trail.length; i++) {
      const a = i / trail.length;
      ctx.fillStyle = `rgba(255, 255, 255, ${a * 0.3})`;
      ctx.beginPath();
      ctx.arc(trail[i].x, trail[i].y, BALL_R * (0.25 + a * 0.5), 0, Math.PI * 2);
      ctx.fill();
    }
  }

  // 16. Slingshot aim preview & power gauge
  if (drag.active && !ball.moving && !ball.sunk) {
    const rawDx = drag.anchor.x - drag.current.x;
    const rawDy = drag.anchor.y - drag.current.y;
    const rawDist = Math.hypot(rawDx, rawDy);

    if (rawDist >= MIN_PULL_TO_SHOOT) {
      const pull = Math.min(rawDist, MAX_PULL);
      const dirX = rawDx / rawDist;
      const dirY = rawDy / rawDist;
      const power01 = pull / MAX_PULL;
      const previewPts = computeAimPreview(ball, dirX, dirY, power01, hole);
      const powerColor = power01 < 0.45 ? '#2CA567' : power01 < 0.78 ? '#E8A838' : '#D95D39';

      ctx.save();
      ctx.strokeStyle = 'rgba(247, 244, 236, 0.88)';
      ctx.lineWidth = 2.5;
      ctx.setLineDash([6, 8]);
      ctx.lineCap = 'round';
      ctx.beginPath();
      previewPts.forEach((p, idx) => {
        if (idx === 0) ctx.moveTo(p.x, p.y);
        else ctx.lineTo(p.x, p.y);
      });
      ctx.stroke();
      ctx.restore();

      ctx.strokeStyle = powerColor;
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.moveTo(ball.x, ball.y);
      ctx.lineTo(ball.x - dirX * pull * 0.58, ball.y - dirY * pull * 0.58);
      ctx.stroke();

      const pct = Math.round(power01 * 100);
      const bx = Math.max(WALL_PAD + 34, Math.min(WORLD_W - WALL_PAD - 34, ball.x));
      const by = ball.y > WALL_PAD + 58 ? ball.y - 30 : ball.y + 34;
      ctx.fillStyle = '#09291E';
      ctx.beginPath();
      ctx.roundRect(bx - 26, by - 11, 52, 22, 999);
      ctx.fill();
      ctx.strokeStyle = powerColor;
      ctx.lineWidth = 1.6;
      ctx.stroke();
      ctx.fillStyle = '#F7F4EC';
      ctx.font = '700 11px "JetBrains Mono", monospace';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText(`${pct}%`, bx, by + 0.5);
    } else {
      ctx.fillStyle = 'rgba(9, 41, 30, 0.85)';
      ctx.beginPath();
      ctx.roundRect(ball.x - 56, ball.y - 38, 112, 22, 999);
      ctx.fill();
      ctx.fillStyle = '#F7F4EC';
      ctx.font = '600 10px "Plus Jakarta Sans", sans-serif';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText('Drag further to aim', ball.x, ball.y - 27);
    }
  }

  // 17. Golf ball (with custom style, foam ring, & 2P tint ring)
  const styleCfg = BALL_STYLES.find((s) => s.id === ballStyle) ?? BALL_STYLES[0];
  const ballScale = ball.sunk ? 0.62 : 1;
  if (!ball.sunk) {
    ctx.fillStyle = 'rgba(9, 41, 30, 0.36)';
    ctx.beginPath();
    ctx.ellipse(ball.x + 2.5, ball.y + 3.5, BALL_R, BALL_R * 0.88, 0, 0, Math.PI * 2);
    ctx.fill();
  }

  const ballColor =
    twoPlayer && ballStyle === 'classic'
      ? activePlayer === 0
        ? '#FFFFFF'
        : '#FFE08A'
      : styleCfg.swatch;

  ctx.save();
  ctx.beginPath();
  ctx.arc(ball.x, ball.y, BALL_R * ballScale, 0, Math.PI * 2);
  ctx.fillStyle = ballColor;
  ctx.fill();
  if (styleCfg.stripe) {
    ctx.clip();
    ctx.fillStyle = styleCfg.stripe;
    ctx.fillRect(ball.x - BALL_R, ball.y - 2.4, BALL_R * 2, 4.8);
  }
  ctx.restore();

  // Subtle shine highlight
  ctx.fillStyle = 'rgba(255,255,255,0.55)';
  ctx.beginPath();
  ctx.arc(ball.x - 3 * ballScale, ball.y - 3 * ballScale, 2.8 * ballScale, 0, Math.PI * 2);
  ctx.fill();

  if (foamMode && !ball.sunk) {
    ctx.save();
    ctx.strokeStyle = 'rgba(255, 255, 255, 0.8)';
    ctx.lineWidth = 1.6;
    ctx.setLineDash([3, 3]);
    ctx.beginPath();
    ctx.arc(ball.x, ball.y, BALL_R + 2.5, 0, Math.PI * 2);
    ctx.stroke();
    ctx.restore();
  }

  // Idle pulse ring
  if (!ball.moving && !ball.sunk && !drag.active) {
    const pulse = 0.5 + 0.5 * Math.sin(elapsedSec * 5);
    ctx.strokeStyle =
      twoPlayer && activePlayer === 1
        ? `rgba(217, 93, 57, ${0.45 + pulse * 0.4})`
        : `rgba(232, 168, 56, ${0.35 + pulse * 0.4})`;
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.arc(ball.x, ball.y, BALL_R + 5 + pulse * 5, 0, Math.PI * 2);
    ctx.stroke();
  }

  // 18. Flagstick
  const distToCup = Math.hypot(ball.x - hole.cup.x, ball.y - hole.cup.y);
  const flagAlpha = ball.sunk ? 0.25 : distToCup < 58 ? Math.max(0.28, (distToCup - 18) / 40) : 1;
  ctx.save();
  ctx.globalAlpha = flagAlpha;
  const fx = hole.cup.x;
  const fy = hole.cup.y;
  ctx.strokeStyle = '#F7F4EC';
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.moveTo(fx, fy);
  ctx.lineTo(fx, fy - 42);
  ctx.stroke();
  ctx.fillStyle = '#E8A838';
  ctx.beginPath();
  ctx.moveTo(fx + 1.5, fy - 42);
  ctx.lineTo(fx + 27, fy - 33);
  ctx.lineTo(fx + 1.5, fy - 24);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = '#0E3B2C';
  ctx.font = '800 10px "JetBrains Mono", monospace';
  ctx.textAlign = 'left';
  ctx.textBaseline = 'middle';
  ctx.fillText(String(hole.id), fx + 6, fy - 32.5);
  ctx.restore();

  // 19. Particles (confetti + water splash)
  for (const p of particles) {
    ctx.save();
    ctx.translate(p.x, p.y);
    ctx.rotate(p.rot);
    ctx.globalAlpha = Math.max(0, p.life);
    ctx.fillStyle = p.color;
    ctx.fillRect(-p.size / 2, -p.size / 2, p.size, p.size * 0.65);
    ctx.restore();
  }

  // 20. Floating popups
  for (const ft of floatingTexts) {
    ctx.save();
    ctx.globalAlpha = Math.max(0, ft.life);
    ctx.font = '800 13px "JetBrains Mono", monospace';
    ctx.textAlign = 'center';
    ctx.fillStyle = '#09291E';
    ctx.fillText(ft.text, ft.x + 1, ft.y + 1);
    ctx.fillStyle = ft.color;
    ctx.fillText(ft.text, ft.x, ft.y);
    ctx.restore();
  }

  ctx.restore();
  ctx.restore();
}
