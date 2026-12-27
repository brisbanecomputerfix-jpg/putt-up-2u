import { useCallback, useEffect, useRef, useState } from 'react';
import {
  ArrowRight,
  Check,
  Flag,
  RotateCcw,
  Share2,
  Trophy,
  Volume2,
  VolumeX,
} from 'lucide-react';
import {
  BALL_R,
  CUP_R,
  GAME_HOLES,
  MAX_LAUNCH_SPEED,
  MAX_PULL,
  MIN_PULL_TO_SHOOT,
  TOTAL_PAR,
  WALL_PAD,
  WORLD_H,
  WORLD_W,
  computeAimPreview,
  createBallAtTee,
  formatScoreDiff,
  getHoleScoreLabel,
  stepPhysics,
  type BallState,
  type HoleConfig,
  type Vec2,
} from '../lib/miniGolfEngine';
import { golfAudio } from '../lib/golfAudio';
import { trackEvent } from '../lib/analytics';

const BEST_SCORE_KEY = 'puttup2u_best_score';

interface ConfettiParticle {
  x: number;
  y: number;
  vx: number;
  vy: number;
  color: string;
  size: number;
  rot: number;
  vrot: number;
  life: number;
}

export interface ChampPayload {
  totalStrokes: number;
  par: number;
  holeInOnes: number;
  isChamp: boolean;
}

interface MiniGolfGameSectionProps {
  onClaimChamp: (payload: ChampPayload) => void;
}

export function MiniGolfGameSection({ onClaimChamp }: MiniGolfGameSectionProps) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const rafRef = useRef<number | null>(null);
  const lastTimeRef = useRef<number>(0);

  const [holeIndex, setHoleIndex] = useState(0);
  const [scores, setScores] = useState<(number | null)[]>([null, null, null]);
  const [currentStrokes, setCurrentStrokes] = useState(0);
  const [holeSunk, setHoleSunk] = useState(false);
  const [lipOutToast, setLipOutToast] = useState(false);
  const [muted, setMuted] = useState(false);
  const [copiedChallenge, setCopiedChallenge] = useState(false);
  const [bestScore, setBestScore] = useState<number | null>(() => {
    try {
      const saved = window.localStorage.getItem(BEST_SCORE_KEY);
      const parsed = saved ? Number(saved) : NaN;
      return Number.isFinite(parsed) && parsed > 0 ? parsed : null;
    } catch {
      return null;
    }
  });

  // Mutable simulation refs for 60fps loop
  const holeIndexRef = useRef(holeIndex);
  const strokesRef = useRef(0);
  const hasStartedRef = useRef(false);
  const ballRef = useRef<BallState>(createBallAtTee(GAME_HOLES[0]));
  const trailRef = useRef<Vec2[]>([]);
  const confettiRef = useRef<ConfettiParticle[]>([]);
  const dragRef = useRef<{
    active: boolean;
    pointerId: number | null;
    anchor: Vec2;
    current: Vec2;
  }>({ active: false, pointerId: null, anchor: { x: 0, y: 0 }, current: { x: 0, y: 0 } });

  holeIndexRef.current = holeIndex;
  const activeHole = GAME_HOLES[holeIndex];
  const allComplete = scores.every((s) => s !== null);
  const completedTotal = allComplete ? scores.reduce<number>((sum, s) => sum + (s ?? 0), 0) : 0;
  const holeInOnes = scores.filter((s) => s === 1).length;
  const isChamp = allComplete && (completedTotal <= TOTAL_PAR || holeInOnes > 0);

  const runningTotal = scores.reduce<number>((sum, s) => sum + (s ?? 0), 0);
  const runningPar = scores.reduce<number>(
    (sum, s, i) => sum + (s !== null ? GAME_HOLES[i].par : 0),
    0
  );

  const spawnConfetti = useCallback((x: number, y: number, count: number) => {
    const palette = ['#E8A838', '#F7F4EC', '#2CA567', '#D95D39', '#FFD166'];
    for (let i = 0; i < count; i++) {
      const angle = Math.random() * Math.PI * 2;
      const speed = 75 + Math.random() * 210;
      confettiRef.current.push({
        x,
        y,
        vx: Math.cos(angle) * speed,
        vy: Math.sin(angle) * speed - 80,
        color: palette[i % palette.length],
        size: 4 + Math.random() * 5,
        rot: Math.random() * Math.PI * 2,
        vrot: (Math.random() - 0.5) * 10,
        life: 1.0,
      });
    }
  }, []);

  const drawScene = useCallback((ctx: CanvasRenderingContext2D, hole: HoleConfig) => {
    ctx.save();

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
    ctx.roundRect(WALL_PAD - 3, WALL_PAD - 3, WORLD_W - (WALL_PAD - 3) * 2, WORLD_H - (WALL_PAD - 3) * 2, 12);
    ctx.fill();

    // 2. Emerald turf playing field with mowed stripes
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

    // Subtle sunlit vignette
    const sunGrad = ctx.createRadialGradient(
      WORLD_W * 0.28,
      WORLD_H * 0.22,
      30,
      WORLD_W * 0.5,
      WORLD_H * 0.5,
      WORLD_W * 0.72
    );
    sunGrad.addColorStop(0, 'rgba(255, 248, 220, 0.10)');
    sunGrad.addColorStop(1, 'rgba(9, 41, 30, 0.22)');
    ctx.fillStyle = sunGrad;
    ctx.fillRect(WALL_PAD, WALL_PAD, WORLD_W - WALL_PAD * 2, WORLD_H - WALL_PAD * 2);

    // 3. Ramp zones
    for (const ramp of hole.ramps) {
      ctx.fillStyle =
        ramp.direction === 'left'
          ? 'rgba(9, 41, 30, 0.28)'
          : 'rgba(232, 168, 56, 0.16)';
      ctx.fillRect(ramp.x, ramp.y, ramp.w, ramp.h);
      ctx.strokeStyle =
        ramp.direction === 'left'
          ? 'rgba(247, 244, 236, 0.24)'
          : 'rgba(232, 168, 56, 0.55)';
      ctx.lineWidth = 1.5;
      ctx.strokeRect(ramp.x + 1, ramp.y + 1, ramp.w - 2, ramp.h - 2);

      // Directional chevrons
      const chevrons = 3;
      ctx.strokeStyle = ramp.direction === 'left' ? 'rgba(247, 244, 236, 0.65)' : '#E8A838';
      ctx.lineWidth = 2.4;
      ctx.lineCap = 'round';
      ctx.lineJoin = 'round';
      for (let c = 0; c < chevrons; c++) {
        const cx = ramp.x + ((c + 0.5) * ramp.w) / chevrons;
        const cy = ramp.y + ramp.h / 2;
        const dir = ramp.direction === 'left' ? -1 : 1;
        ctx.beginPath();
        ctx.moveTo(cx - 7 * dir, cy - 11);
        ctx.lineTo(cx + 5 * dir, cy);
        ctx.lineTo(cx - 7 * dir, cy + 11);
        ctx.stroke();
      }

      // Label
      ctx.fillStyle = 'rgba(247, 244, 236, 0.85)';
      ctx.font = '600 10px "JetBrains Mono", monospace';
      ctx.textAlign = 'center';
      ctx.fillText(
        ramp.direction === 'left' ? 'UPHILL' : 'BOOST',
        ramp.x + ramp.w / 2,
        ramp.y + 16
      );
    }

    // 4. Tee mat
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

    // 5. Cup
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

    // Brass cup pin ring
    ctx.fillStyle = '#E8A838';
    ctx.beginPath();
    ctx.arc(hole.cup.x, hole.cup.y, 3.2, 0, Math.PI * 2);
    ctx.fill();

    // 6. Rect timber obstacles
    for (const r of hole.rects) {
      // Shadow
      ctx.fillStyle = 'rgba(9, 41, 30, 0.34)';
      ctx.beginPath();
      ctx.roundRect(r.x + 4, r.y + 5, r.w, r.h, 6);
      ctx.fill();

      // Timber body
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

    // 7. Banked 45-degree timber rails
    for (const seg of hole.segments) {
      const th = seg.thickness ?? 14;
      ctx.lineCap = 'round';
      // Shadow
      ctx.strokeStyle = 'rgba(9, 41, 30, 0.32)';
      ctx.lineWidth = th + 2;
      ctx.beginPath();
      ctx.moveTo(seg.x1 + 3, seg.y1 + 4);
      ctx.lineTo(seg.x2 + 3, seg.y2 + 4);
      ctx.stroke();

      // Rail core
      ctx.strokeStyle = '#B58350';
      ctx.lineWidth = th;
      ctx.beginPath();
      ctx.moveTo(seg.x1, seg.y1);
      ctx.lineTo(seg.x2, seg.y2);
      ctx.stroke();

      // Highlight edge
      ctx.strokeStyle = '#D9AD7E';
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.moveTo(seg.x1, seg.y1);
      ctx.lineTo(seg.x2, seg.y2);
      ctx.stroke();
    }

    // 8. Ball trail
    const trail = trailRef.current;
    if (trail.length > 1) {
      for (let i = 1; i < trail.length; i++) {
        const a = i / trail.length;
        ctx.fillStyle = `rgba(255, 255, 255, ${a * 0.28})`;
        ctx.beginPath();
        ctx.arc(trail[i].x, trail[i].y, BALL_R * (0.25 + a * 0.5), 0, Math.PI * 2);
        ctx.fill();
      }
    }

    const ball = ballRef.current;
    const drag = dragRef.current;

    // 9. Slingshot aim preview & power indicator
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
        const powerColor =
          power01 < 0.45 ? '#2CA567' : power01 < 0.78 ? '#E8A838' : '#D95D39';

        // Dotted bounce preview line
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

        // Pull-back tether
        ctx.strokeStyle = powerColor;
        ctx.lineWidth = 3;
        ctx.beginPath();
        ctx.moveTo(ball.x, ball.y);
        ctx.lineTo(ball.x - dirX * pull * 0.58, ball.y - dirY * pull * 0.58);
        ctx.stroke();

        // Power badge near ball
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

    // 10. Golf ball (with subtle drop shadow)
    const ballScale = ball.sunk ? 0.62 : 1;
    if (!ball.sunk) {
      ctx.fillStyle = 'rgba(9, 41, 30, 0.35)';
      ctx.beginPath();
      ctx.ellipse(ball.x + 2.5, ball.y + 3.5, BALL_R, BALL_R * 0.88, 0, 0, Math.PI * 2);
      ctx.fill();
    }

    const ballGrad = ctx.createRadialGradient(
      ball.x - 3 * ballScale,
      ball.y - 3 * ballScale,
      1.5,
      ball.x,
      ball.y,
      BALL_R * ballScale
    );
    ballGrad.addColorStop(0, '#FFFFFF');
    ballGrad.addColorStop(0.75, '#F2EFE6');
    ballGrad.addColorStop(1, '#CFCBC0');
    ctx.fillStyle = ballGrad;
    ctx.beginPath();
    ctx.arc(ball.x, ball.y, BALL_R * ballScale, 0, Math.PI * 2);
    ctx.fill();

    // Subtle idle pulse ring before first putt
    if (!ball.moving && !ball.sunk && !drag.active) {
      const pulse = 0.5 + 0.5 * Math.sin(performance.now() * 0.005);
      ctx.strokeStyle = `rgba(232, 168, 56, ${0.35 + pulse * 0.4})`;
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.arc(ball.x, ball.y, BALL_R + 5 + pulse * 5, 0, Math.PI * 2);
      ctx.stroke();
    }

    // 11. Flagstick (fades softly when ball gets close to cup)
    const distToCup = Math.hypot(ball.x - hole.cup.x, ball.y - hole.cup.y);
    const flagAlpha = ball.sunk ? 0.25 : distToCup < 58 ? Math.max(0.28, (distToCup - 18) / 40) : 1;
    ctx.save();
    ctx.globalAlpha = flagAlpha;
    const fx = hole.cup.x;
    const fy = hole.cup.y;
    // Flag pole
    ctx.strokeStyle = '#F7F4EC';
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.moveTo(fx, fy);
    ctx.lineTo(fx, fy - 42);
    ctx.stroke();
    // Marigold flag pennant
    ctx.fillStyle = '#E8A838';
    ctx.beginPath();
    ctx.moveTo(fx + 1.5, fy - 42);
    ctx.lineTo(fx + 27, fy - 33);
    ctx.lineTo(fx + 1.5, fy - 24);
    ctx.closePath();
    ctx.fill();
    // Hole number on flag
    ctx.fillStyle = '#0E3B2C';
    ctx.font = '800 10px "JetBrains Mono", monospace';
    ctx.textAlign = 'left';
    ctx.textBaseline = 'middle';
    ctx.fillText(String(hole.id), fx + 6, fy - 32.5);
    ctx.restore();

    // 12. Celebratory confetti
    for (const p of confettiRef.current) {
      ctx.save();
      ctx.translate(p.x, p.y);
      ctx.rotate(p.rot);
      ctx.globalAlpha = Math.max(0, p.life);
      ctx.fillStyle = p.color;
      ctx.fillRect(-p.size / 2, -p.size / 2, p.size, p.size * 0.65);
      ctx.restore();
    }

    ctx.restore();
    ctx.restore();
  }, []);

  const handleHoleSunk = useCallback(
    (idx: number, strokes: number) => {
      const hole = GAME_HOLES[idx];
      golfAudio.playSink(strokes === 1);
      spawnConfetti(hole.cup.x, hole.cup.y, strokes === 1 ? 55 : 32);
      setHoleSunk(true);

      trackEvent('mini_golf_hole_sunk', {
        hole: hole.id,
        strokes,
        par: hole.par,
        holeInOne: strokes === 1,
      });

      setScores((prev) => {
        const next = [...prev];
        next[idx] = strokes;

        if (next.every((s) => s !== null)) {
          const total = next.reduce<number>((sum, s) => sum + (s ?? 0), 0);
          const hios = next.filter((s) => s === 1).length;
          trackEvent('mini_golf_completed', {
            totalStrokes: total,
            par: TOTAL_PAR,
            holeInOnes: hios,
            isChamp: total <= TOTAL_PAR || hios > 0,
          });
          setBestScore((prevBest) => {
            if (prevBest === null || total < prevBest) {
              try {
                window.localStorage.setItem(BEST_SCORE_KEY, String(total));
              } catch {
                // ignore storage errors
              }
              return total;
            }
            return prevBest;
          });
        }
        return next;
      });
    },
    [spawnConfetti]
  );

  // Main HiDPI animation loop
  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const resize = () => {
      const rect = canvas.getBoundingClientRect();
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      const targetW = Math.max(1, Math.round(rect.width * dpr));
      const targetH = Math.max(1, Math.round(rect.height * dpr));
      if (canvas.width !== targetW || canvas.height !== targetH) {
        canvas.width = targetW;
        canvas.height = targetH;
      }
      ctx.setTransform(canvas.width / WORLD_W, 0, 0, canvas.height / WORLD_H, 0, 0);
    };

    resize();
    window.addEventListener('resize', resize);

    lastTimeRef.current = performance.now();
    const tick = (now: number) => {
      const dt = Math.min((now - lastTimeRef.current) / 1000, 0.033);
      lastTimeRef.current = now;

      const hole = GAME_HOLES[holeIndexRef.current];
      const ball = ballRef.current;
      const step = stepPhysics(ball, hole, dt);

      if (step.bounces.length > 0) {
        const maxImpact = Math.max(...step.bounces);
        golfAudio.playBounce(maxImpact);
      }
      if (step.lipOut) {
        golfAudio.playLipOut();
        setLipOutToast(true);
        window.setTimeout(() => setLipOutToast(false), 1100);
      }
      if (step.sunkNow) {
        handleHoleSunk(holeIndexRef.current, strokesRef.current);
      }

      if (ball.moving) {
        trailRef.current.push({ x: ball.x, y: ball.y });
        if (trailRef.current.length > 18) trailRef.current.shift();
      } else if (trailRef.current.length > 0 && !ball.sunk) {
        trailRef.current.shift();
      }

      // Update confetti
      if (confettiRef.current.length > 0) {
        confettiRef.current = confettiRef.current
          .map((p) => ({
            ...p,
            x: p.x + p.vx * dt,
            y: p.y + p.vy * dt,
            vy: p.vy + 260 * dt,
            rot: p.rot + p.vrot * dt,
            life: p.life - dt * 0.85,
          }))
          .filter((p) => p.life > 0);
      }

      drawScene(ctx, hole);
      rafRef.current = requestAnimationFrame(tick);
    };

    rafRef.current = requestAnimationFrame(tick);
    return () => {
      window.removeEventListener('resize', resize);
      if (rafRef.current !== null) cancelAnimationFrame(rafRef.current);
    };
  }, [drawScene, handleHoleSunk]);

  const toWorldPoint = (e: React.PointerEvent<HTMLCanvasElement>): Vec2 => {
    const rect = e.currentTarget.getBoundingClientRect();
    return {
      x: ((e.clientX - rect.left) / rect.width) * WORLD_W,
      y: ((e.clientY - rect.top) / rect.height) * WORLD_H,
    };
  };

  const handlePointerDown = (e: React.PointerEvent<HTMLCanvasElement>) => {
    const ball = ballRef.current;
    if (ball.moving || ball.sunk) return;
    const pt = toWorldPoint(e);
    e.currentTarget.setPointerCapture(e.pointerId);
    dragRef.current = {
      active: true,
      pointerId: e.pointerId,
      anchor: pt,
      current: pt,
    };
  };

  const handlePointerMove = (e: React.PointerEvent<HTMLCanvasElement>) => {
    if (!dragRef.current.active || dragRef.current.pointerId !== e.pointerId) return;
    dragRef.current.current = toWorldPoint(e);
  };

  const handlePointerUp = (e: React.PointerEvent<HTMLCanvasElement>) => {
    if (!dragRef.current.active || dragRef.current.pointerId !== e.pointerId) return;
    const pt = toWorldPoint(e);
    const dx = dragRef.current.anchor.x - pt.x;
    const dy = dragRef.current.anchor.y - pt.y;
    const dist = Math.hypot(dx, dy);

    dragRef.current.active = false;
    dragRef.current.pointerId = null;

    if (dist < MIN_PULL_TO_SHOOT || ballRef.current.moving || ballRef.current.sunk) return;

    const pull = Math.min(dist, MAX_PULL);
    const power01 = pull / MAX_PULL;
    const speed = power01 * MAX_LAUNCH_SPEED;
    ballRef.current.vx = (dx / dist) * speed;
    ballRef.current.vy = (dy / dist) * speed;
    ballRef.current.moving = true;

    if (!hasStartedRef.current) {
      hasStartedRef.current = true;
      trackEvent('mini_golf_started');
    }

    strokesRef.current += 1;
    setCurrentStrokes(strokesRef.current);
    golfAudio.playPutt(power01);
  };

  const handlePointerCancel = () => {
    dragRef.current.active = false;
    dragRef.current.pointerId = null;
  };

  const switchHole = (idx: number) => {
    setHoleIndex(idx);
    holeIndexRef.current = idx;
    ballRef.current = createBallAtTee(GAME_HOLES[idx]);
    trailRef.current = [];
    confettiRef.current = [];
    strokesRef.current = 0;
    setCurrentStrokes(0);
    setHoleSunk(false);
    setLipOutToast(false);
    dragRef.current.active = false;
  };

  const resetHole = () => {
    switchHole(holeIndex);
  };

  const playAgain = () => {
    setScores([null, null, null]);
    switchHole(0);
  };

  const toggleMute = () => {
    setMuted((prev) => {
      const next = !prev;
      golfAudio.setMuted(next);
      return next;
    });
  };

  const handleCopyChallenge = async () => {
    const shareText = `I just sank PUTT UP 2U's 3-hole pop-up mini golf challenge in ${completedTotal} strokes (Par ${TOTAL_PAR})! Bet you can't beat me on Hole 2: https://puttup2u.4pxl.com/#play-demo`;
    try {
      await navigator.clipboard.writeText(shareText);
      setCopiedChallenge(true);
      trackEvent('mini_golf_shared', { totalStrokes: completedTotal });
      setTimeout(() => setCopiedChallenge(false), 2400);
    } catch {
      setCopiedChallenge(false);
    }
  };

  const handleClaim = () => {
    trackEvent('mini_golf_champ_claimed', {
      totalStrokes: completedTotal,
      holeInOnes,
      isChamp,
    });
    onClaimChamp({
      totalStrokes: completedTotal,
      par: TOTAL_PAR,
      holeInOnes,
      isChamp,
    });
  };

  return (
    <section
      id="play-demo"
      className="fairway-stripes relative overflow-hidden border-t border-[#0E3B2C]/15 bg-[#0E3B2C] py-20 text-[#F7F4EC] sm:py-24"
    >
      <div className="mx-auto max-w-6xl px-5 sm:px-8">
        {/* Header */}
        <div className="flex flex-col gap-5 lg:flex-row lg:items-end lg:justify-between">
          <div className="max-w-2xl">
            <p className="inline-flex items-center gap-2 font-[var(--font-mono)] text-xs font-semibold uppercase tracking-[0.18em] text-[#E8A838]">
              <Flag className="h-3.5 w-3.5" />
              Interactive Mini-Game • Sink It on the Page
            </p>
            <h2 className="mt-3 text-3xl font-extrabold text-[#F7F4EC] sm:text-4xl lg:text-[2.65rem]">
              Take a 3-Hole Warm-Up Putt
            </h2>
            <p className="mt-2.5 text-sm leading-relaxed text-[#F7F4EC]/80 sm:text-base">
              Drag back anywhere on the green and release to putt. Bank off timber rails, clear the ramp, and finish at or under par ({TOTAL_PAR}) to unlock the <strong className="text-[#E8A838]">Clubhouse Champ</strong> tag on your quote.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={resetHole}
              className="inline-flex items-center gap-1.5 rounded-full border border-white/20 bg-white/10 px-4 py-2 text-xs font-bold text-[#F7F4EC] transition hover:bg-white/20 cursor-pointer"
            >
              <RotateCcw className="h-3.5 w-3.5" />
              <span>Reset Hole</span>
            </button>
            <button
              type="button"
              onClick={toggleMute}
              aria-pressed={!muted}
              className="inline-flex items-center gap-1.5 rounded-full border border-white/20 bg-white/10 px-4 py-2 text-xs font-bold text-[#F7F4EC] transition hover:bg-white/20 cursor-pointer"
            >
              {muted ? <VolumeX className="h-3.5 w-3.5 text-[#D95D39]" /> : <Volume2 className="h-3.5 w-3.5 text-[#2CA567]" />}
              <span>{muted ? 'Muted' : 'Sound On'}</span>
            </button>
          </div>
        </div>

        {/* Hole Selector Pills & Current HUD */}
        <div className="mt-8 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <div className="flex flex-wrap gap-2" role="tablist" aria-label="Select mini golf hole">
            {GAME_HOLES.map((hole, idx) => {
              const active = idx === holeIndex;
              const holeScore = scores[idx];
              return (
                <button
                  key={hole.id}
                  type="button"
                  role="tab"
                  aria-selected={active}
                  onClick={() => switchHole(idx)}
                  className={`inline-flex items-center gap-2 rounded-full px-4 py-2 text-xs font-bold transition cursor-pointer ${
                    active
                      ? 'bg-[#E8A838] text-[#0E3B2C] shadow-sm'
                      : 'border border-white/15 bg-white/8 text-[#F7F4EC]/85 hover:bg-white/15'
                  }`}
                >
                  <span>Hole {hole.id}</span>
                  <span className={`font-[var(--font-mono)] text-[11px] ${active ? 'text-[#0E3B2C]/80' : 'text-[#E8A838]'}`}>
                    Par {hole.par}
                  </span>
                  {holeScore !== null && (
                    <span
                      className={`rounded-full px-1.5 py-0.5 font-[var(--font-mono)] text-[10px] ${
                        active ? 'bg-[#0E3B2C] text-[#F7F4EC]' : 'bg-[#2CA567]/30 text-[#F7F4EC]'
                      }`}
                    >
                      {holeScore}
                    </span>
                  )}
                </button>
              );
            })}
          </div>

          <div className="flex items-center gap-3 rounded-full border border-white/15 bg-[#09291E] px-4 py-2 text-xs">
            <span className="font-bold text-[#F7F4EC]">
              Hole {activeHole.id} • {activeHole.name}
            </span>
            <span className="text-white/25">|</span>
            <span className="font-[var(--font-mono)] font-semibold text-[#E8A838]">
              Strokes: {currentStrokes}
            </span>
          </div>
        </div>

        {/* Canvas Container */}
        <div className="relative mt-4 overflow-hidden rounded-[1.75rem] border border-white/15 bg-[#09291E] p-2 shadow-[0_28px_60px_-24px_rgba(0,0,0,0.55)] sm:p-3">
          <canvas
            ref={canvasRef}
            onPointerDown={handlePointerDown}
            onPointerMove={handlePointerMove}
            onPointerUp={handlePointerUp}
            onPointerCancel={handlePointerCancel}
            aria-label={`Playable mini golf canvas: Hole ${activeHole.id} ${activeHole.name}, Par ${activeHole.par}. Drag back and release to putt.`}
            className="block aspect-[800/440] w-full touch-none select-none rounded-[1.25rem] cursor-crosshair"
          />

          {/* Lip-out subtle toast */}
          {lipOutToast && !holeSunk && (
            <div className="pointer-events-none absolute left-1/2 top-6 -translate-x-1/2 rounded-full bg-[#D95D39] px-4 py-1.5 font-[var(--font-mono)] text-xs font-bold text-white shadow-lg">
              Lip-out! Too much pace
            </div>
          )}

          {/* Hole Sunk Overlay (Hole 1 & 2) */}
          {holeSunk && !allComplete && (
            <div className="absolute inset-0 flex items-center justify-center bg-[#09291E]/55 p-4 backdrop-blur-[2px]">
              <div className="w-full max-w-sm rounded-3xl border border-[#E8A838]/60 bg-[#0E3B2C] p-6 text-center shadow-2xl">
                <p className="font-[var(--font-mono)] text-xs font-bold uppercase tracking-widest text-[#E8A838]">
                  Hole {activeHole.id} Complete
                </p>
                <h3 className="mt-1 font-[var(--font-display)] text-3xl font-extrabold text-[#F7F4EC]">
                  {getHoleScoreLabel(currentStrokes, activeHole.par)}
                </h3>
                <p className="mt-1.5 text-sm text-[#F7F4EC]/80">
                  Sunk in <strong className="text-[#F7F4EC]">{currentStrokes}</strong>{' '}
                  {currentStrokes === 1 ? 'stroke' : 'strokes'} (Par {activeHole.par}).
                </p>
                <div className="mt-5 flex justify-center gap-2.5">
                  <button
                    type="button"
                    onClick={resetHole}
                    className="rounded-full border border-white/25 bg-white/10 px-4 py-2.5 text-xs font-bold text-[#F7F4EC] transition hover:bg-white/20 cursor-pointer"
                  >
                    Replay Hole
                  </button>
                  <button
                    type="button"
                    onClick={() => switchHole(holeIndex < GAME_HOLES.length - 1 ? holeIndex + 1 : 0)}
                    className="inline-flex items-center gap-1.5 rounded-full bg-[#E8A838] px-5 py-2.5 text-xs font-extrabold text-[#0E3B2C] transition hover:bg-[#f2b852] cursor-pointer"
                  >
                    <span>
                      {holeIndex < GAME_HOLES.length - 1
                        ? `Next: Hole ${holeIndex + 2}`
                        : 'Finish Unplayed Hole'}
                    </span>
                    <ArrowRight className="h-3.5 w-3.5" />
                  </button>
                </div>
              </div>
            </div>
          )}

          {/* Full 3-Hole Course Complete Overlay */}
          {allComplete && holeSunk && (
            <div className="absolute inset-0 flex items-center justify-center bg-[#09291E]/72 p-4 backdrop-blur-xs">
              <div className="w-full max-w-md rounded-3xl border border-[#E8A838] bg-[#0E3B2C] p-6 text-center shadow-2xl sm:p-7">
                <span className="inline-flex h-12 w-12 items-center justify-center rounded-2xl bg-[#E8A838] text-[#0E3B2C] shadow-md">
                  <Trophy className="h-6 w-6" />
                </span>
                <p className="mt-3 font-[var(--font-mono)] text-[11px] font-bold uppercase tracking-[0.2em] text-[#E8A838]">
                  {isChamp ? '🏆 Clubhouse Champ Unlocked!' : 'Round Complete!'}
                </p>
                <h3 className="mt-1 font-[var(--font-display)] text-3xl font-extrabold text-[#F7F4EC]">
                  {completedTotal} Strokes ({formatScoreDiff(completedTotal - TOTAL_PAR)})
                </h3>
                <p className="mt-1.5 text-sm text-[#F7F4EC]/80">
                  Par {TOTAL_PAR} across 3 holes
                  {holeInOnes > 0 ? ` • ${holeInOnes} Hole-in-One!` : ''}
                  {bestScore !== null ? ` • Best: ${bestScore}` : ''}
                </p>

                <div className="mt-5 flex flex-col gap-2.5">
                  <button
                    type="button"
                    onClick={handleClaim}
                    className="inline-flex w-full items-center justify-center gap-2 rounded-full bg-[#E8A838] px-5 py-3 text-sm font-extrabold text-[#0E3B2C] transition hover:bg-[#f2b852] cursor-pointer"
                  >
                    <span>
                      {isChamp
                        ? 'Claim Clubhouse Champ Tag on My Quote'
                        : 'Bring This to Your Event'}
                    </span>
                    <ArrowRight className="h-4 w-4" />
                  </button>
                  <div className="grid grid-cols-2 gap-2.5">
                    <button
                      type="button"
                      onClick={handleCopyChallenge}
                      className="inline-flex items-center justify-center gap-1.5 rounded-full border border-white/20 bg-white/10 px-4 py-2.5 text-xs font-bold text-[#F7F4EC] transition hover:bg-white/20 cursor-pointer"
                    >
                      {copiedChallenge ? <Check className="h-3.5 w-3.5 text-[#2CA567]" /> : <Share2 className="h-3.5 w-3.5" />}
                      <span>{copiedChallenge ? 'Challenge Copied!' : 'Copy Challenge'}</span>
                    </button>
                    <button
                      type="button"
                      onClick={playAgain}
                      className="inline-flex items-center justify-center gap-1.5 rounded-full border border-white/20 bg-white/10 px-4 py-2.5 text-xs font-bold text-[#F7F4EC] transition hover:bg-white/20 cursor-pointer"
                    >
                      <RotateCcw className="h-3.5 w-3.5" />
                      <span>Play Again</span>
                    </button>
                  </div>
                </div>
              </div>
            </div>
          )}
        </div>

        {/* Bottom Hint + Live 3-Hole Scorecard Strip */}
        <div className="mt-5 grid gap-4 md:grid-cols-12 md:items-center">
          <p className="text-xs text-[#F7F4EC]/75 md:col-span-5">
            <strong className="text-[#E8A838]">Tip:</strong> {activeHole.subtitle} Drag back further for more pace — tap Reset Hole anytime.
          </p>

          <div className="grid grid-cols-5 overflow-hidden rounded-2xl border border-white/15 bg-[#09291E] text-center font-[var(--font-mono)] text-xs md:col-span-7">
            {GAME_HOLES.map((h, i) => (
              <div key={h.id} className="border-r border-white/10 px-2 py-2.5">
                <p className="text-[10px] uppercase tracking-wider text-[#F7F4EC]/55">H{h.id} (P{h.par})</p>
                <p className="mt-0.5 text-sm font-bold text-[#F7F4EC]">
                  {scores[i] !== null ? scores[i] : i === holeIndex ? currentStrokes : '—'}
                </p>
              </div>
            ))}
            <div className="border-r border-white/10 px-2 py-2.5">
              <p className="text-[10px] uppercase tracking-wider text-[#E8A838]">Total</p>
              <p className="mt-0.5 text-sm font-bold text-[#E8A838]">
                {runningPar > 0 ? `${runningTotal} (${formatScoreDiff(runningTotal - runningPar)})` : '—'}
              </p>
            </div>
            <div className="px-2 py-2.5">
              <p className="text-[10px] uppercase tracking-wider text-[#2CA567]">Best</p>
              <p className="mt-0.5 text-sm font-bold text-[#2CA567]">
                {bestScore !== null ? bestScore : '—'}
              </p>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
