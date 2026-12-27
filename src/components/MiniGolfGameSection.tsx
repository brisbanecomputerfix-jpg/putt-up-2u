import { useCallback, useEffect, useRef, useState } from 'react';
import {
  ArrowRight,
  Check,
  Flag,
  Ghost,
  RotateCcw,
  Share2,
  Trophy,
  Users,
  Volume2,
  VolumeX,
} from 'lucide-react';
import {
  BALL_STYLES,
  GAME_HOLES,
  MAX_LAUNCH_SPEED,
  MAX_PULL,
  MIN_PULL_TO_SHOOT,
  WORLD_H,
  WORLD_W,
  createBallAtTee,
  formatScoreDiff,
  getHoleScoreLabel,
  getTourPar,
  stepPhysics,
  type BallState,
  type BallStyleId,
  type Vec2,
} from '../lib/miniGolfEngine';
import {
  renderMiniGolfScene,
  type FloatingText,
  type Particle,
} from '../lib/miniGolfRenderer';
import { golfAudio } from '../lib/golfAudio';
import { trackEvent } from '../lib/analytics';

const BEST_KEY_9 = 'puttup2u_best_9';
const BEST_KEY_3 = 'puttup2u_best_3';

export interface ChampPayload {
  totalStrokes: number;
  par: number;
  holesCount: 3 | 9;
  holeInOnes: number;
  isChamp: boolean;
}

interface MiniGolfGameSectionProps {
  onClaimChamp: (payload: ChampPayload) => void;
}

function readBestScore(holesCount: 3 | 9): number | null {
  try {
    const key = holesCount === 9 ? BEST_KEY_9 : BEST_KEY_3;
    const saved = window.localStorage.getItem(key);
    const parsed = saved ? Number(saved) : NaN;
    return Number.isFinite(parsed) && parsed > 0 ? parsed : null;
  } catch {
    return null;
  }
}

export function MiniGolfGameSection({ onClaimChamp }: MiniGolfGameSectionProps) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const rafRef = useRef<number | null>(null);
  const lastTimeRef = useRef<number>(0);

  const [tourLength, setTourLength] = useState<3 | 9>(9);
  const [twoPlayer, setTwoPlayer] = useState(false);
  const [activePlayer, setActivePlayer] = useState<0 | 1>(0);
  const [suddenDeath, setSuddenDeath] = useState(false);
  const [ballStyle, setBallStyle] = useState<BallStyleId>('classic');
  const [foamMode, setFoamMode] = useState(false);
  const [showGhost, setShowGhost] = useState(true);

  const [holeIndex, setHoleIndex] = useState(0);
  const [scores, setScores] = useState<[(number | null)[], (number | null)[]]>([
    Array(9).fill(null),
    Array(9).fill(null),
  ]);
  const [sdScores, setSdScores] = useState<[number | null, number | null]>([null, null]);
  const [currentStrokes, setCurrentStrokes] = useState(0);
  const [holeSunk, setHoleSunk] = useState(false);
  const [lipOutToast, setLipOutToast] = useState(false);
  const [muted, setMuted] = useState(false);
  const [copiedChallenge, setCopiedChallenge] = useState(false);
  const [bestScore, setBestScore] = useState<number | null>(() => readBestScore(9));

  // Mutable simulation refs for 60fps loop
  const holeIndexRef = useRef(0);
  const strokesRef = useRef(0);
  const hasStartedRef = useRef(false);
  const elapsedRef = useRef(0);
  const ballRef = useRef<BallState>(createBallAtTee(GAME_HOLES[0]));
  const lastSafePosRef = useRef<Vec2>({ ...GAME_HOLES[0].tee });
  const trailRef = useRef<Vec2[]>([]);
  const currentShotTrailRef = useRef<Vec2[]>([]);
  const ghostTrailRef = useRef<Vec2[]>([]);
  const particlesRef = useRef<Particle[]>([]);
  const floatingTextsRef = useRef<FloatingText[]>([]);
  const bumperFlashRef = useRef<Record<number, number>>({});
  const shakeRef = useRef(0);

  const ballStyleRef = useRef(ballStyle);
  const foamModeRef = useRef(foamMode);
  const showGhostRef = useRef(showGhost);
  const twoPlayerRef = useRef(twoPlayer);
  const activePlayerRef = useRef(activePlayer);
  const dragRef = useRef<{
    active: boolean;
    pointerId: number | null;
    anchor: Vec2;
    current: Vec2;
  }>({ active: false, pointerId: null, anchor: { x: 0, y: 0 }, current: { x: 0, y: 0 } });

  holeIndexRef.current = holeIndex;
  ballStyleRef.current = ballStyle;
  foamModeRef.current = foamMode;
  showGhostRef.current = showGhost;
  twoPlayerRef.current = twoPlayer;
  activePlayerRef.current = activePlayer;

  const tourHoles = GAME_HOLES.slice(0, tourLength);
  const tourPar = getTourPar(tourLength);
  const activeHole = GAME_HOLES[holeIndex];

  const p1TourScores = scores[0].slice(0, tourLength);
  const p2TourScores = scores[1].slice(0, tourLength);
  const p1Complete = p1TourScores.every((s) => s !== null);
  const p2Complete = p2TourScores.every((s) => s !== null);
  const roundComplete = twoPlayer ? p1Complete && p2Complete : p1Complete;

  const p1Total = p1TourScores.reduce<number>((sum, s) => sum + (s ?? 0), 0);
  const p2Total = p2TourScores.reduce<number>((sum, s) => sum + (s ?? 0), 0);
  const p1ParPlayed = p1TourScores.reduce<number>(
    (sum, s, i) => sum + (s !== null ? GAME_HOLES[i].par : 0),
    0
  );
  const p2ParPlayed = p2TourScores.reduce<number>(
    (sum, s, i) => sum + (s !== null ? GAME_HOLES[i].par : 0),
    0
  );
  const p1Hios = p1TourScores.filter((s) => s === 1).length;
  const p2Hios = p2TourScores.filter((s) => s === 1).length;
  const isTie = twoPlayer && roundComplete && p1Total === p2Total && sdScores[0] === sdScores[1];
  const isChamp =
    !twoPlayer && roundComplete && (p1Total <= tourPar || p1Hios > 0);
  const sdComplete = suddenDeath && sdScores[0] !== null && sdScores[1] !== null;

  const spawnBurst = useCallback(
    (x: number, y: number, count: number, palette: string[], gravity = 260) => {
      for (let i = 0; i < count; i++) {
        const angle = Math.random() * Math.PI * 2;
        const speed = 70 + Math.random() * 200;
        particlesRef.current.push({
          x,
          y,
          vx: Math.cos(angle) * speed,
          vy: Math.sin(angle) * speed - 75,
          color: palette[i % palette.length],
          size: 4 + Math.random() * 5,
          rot: Math.random() * Math.PI * 2,
          vrot: (Math.random() - 0.5) * 10,
          life: 1.0,
          gravity,
        });
      }
    },
    []
  );

  const pushFloatingText = useCallback((x: number, y: number, text: string, color: string) => {
    floatingTextsRef.current.push({ x, y, text, color, life: 1.15 });
  }, []);

  const loadHole = useCallback((idx: number, clearGhost = true) => {
    setHoleIndex(idx);
    holeIndexRef.current = idx;
    const h = GAME_HOLES[idx];
    ballRef.current = createBallAtTee(h);
    lastSafePosRef.current = { ...h.tee };
    trailRef.current = [];
    currentShotTrailRef.current = [];
    if (clearGhost) ghostTrailRef.current = [];
    particlesRef.current = [];
    floatingTextsRef.current = [];
    bumperFlashRef.current = {};
    strokesRef.current = 0;
    setCurrentStrokes(0);
    setHoleSunk(false);
    setLipOutToast(false);
    dragRef.current.active = false;
  }, []);

  const handleHoleSunk = useCallback(
    (idx: number, strokes: number) => {
      const hole = GAME_HOLES[idx];
      const player = activePlayerRef.current;
      golfAudio.playSink(strokes === 1);
      spawnBurst(
        hole.cup.x,
        hole.cup.y,
        strokes === 1 ? 58 : 34,
        ['#E8A838', '#F7F4EC', '#2CA567', '#D95D39', '#FFD166']
      );
      pushFloatingText(
        hole.cup.x,
        hole.cup.y - 38,
        getHoleScoreLabel(strokes, hole.par).toUpperCase(),
        strokes === 1 ? '#FFE599' : '#E8A838'
      );
      setHoleSunk(true);

      trackEvent('mini_golf_hole_sunk', {
        hole: hole.id,
        strokes,
        par: hole.par,
        holeInOne: strokes === 1,
        player: player + 1,
        tourLength,
      });

      if (suddenDeath) {
        setSdScores((prev) => {
          const next: [number | null, number | null] = [...prev];
          next[player] = strokes;
          return next;
        });
        return;
      }

      setScores((prev) => {
        const next: [(number | null)[], (number | null)[]] = [
          [...prev[0]],
          [...prev[1]],
        ];
        next[player][idx] = strokes;

        const p1Done = next[0].slice(0, tourLength).every((s) => s !== null);
        if (!twoPlayerRef.current && p1Done && player === 0) {
          const total = next[0]
            .slice(0, tourLength)
            .reduce<number>((sum, s) => sum + (s ?? 0), 0);
          const hios = next[0].slice(0, tourLength).filter((s) => s === 1).length;
          trackEvent('mini_golf_completed', {
            tourLength,
            totalStrokes: total,
            par: getTourPar(tourLength),
            holeInOnes: hios,
            isChamp: total <= getTourPar(tourLength) || hios > 0,
          });
          setBestScore((prevBest) => {
            if (prevBest === null || total < prevBest) {
              try {
                window.localStorage.setItem(
                  tourLength === 9 ? BEST_KEY_9 : BEST_KEY_3,
                  String(total)
                );
              } catch {
                // ignore
              }
              return total;
            }
            return prevBest;
          });
        }
        return next;
      });
    },
    [pushFloatingText, spawnBurst, suddenDeath, tourLength]
  );

  // Main 60fps loop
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
      elapsedRef.current += dt;

      const hole = GAME_HOLES[holeIndexRef.current];
      const ball = ballRef.current;
      const wasMoving = ball.moving;

      const step = stepPhysics(
        ball,
        hole,
        dt,
        elapsedRef.current,
        foamModeRef.current
      );

      if (step.bounces.length > 0) {
        const maxImpact = Math.max(...step.bounces);
        golfAudio.playBounce(maxImpact);
      }

      if (step.bumperHits.length > 0) {
        golfAudio.playBumper();
        shakeRef.current = Math.max(shakeRef.current, 5);
        for (const bi of step.bumperHits) {
          bumperFlashRef.current[bi] = 1;
          const b = hole.bumpers[bi];
          if (b) pushFloatingText(b.x, b.y - b.r - 10, 'PING!', '#FFE599');
        }
      }

      if (step.enteredSand) {
        golfAudio.playSand();
        pushFloatingText(ball.x, ball.y - 22, 'SAND', '#E6CFA0');
      }

      if (step.portalTriggered) {
        golfAudio.playPortal();
        shakeRef.current = Math.max(shakeRef.current, 3.5);
        spawnBurst(ball.x, ball.y, 18, ['#34D399', '#E8A838', '#FFFFFF'], 40);
        pushFloatingText(ball.x, ball.y - 24, 'WARP!', '#34D399');
      }

      if (step.waterHazard) {
        golfAudio.playWaterSplash();
        shakeRef.current = Math.max(shakeRef.current, 6);
        spawnBurst(ball.x, ball.y, 26, ['#5CE1E6', '#FFFFFF', '#1B6F8A'], 220);
        pushFloatingText(ball.x, ball.y - 24, 'SPLASH +1!', '#7DD3FC');
        // Penalty stroke + drop at last safe position
        strokesRef.current += 1;
        setCurrentStrokes(strokesRef.current);
        ball.x = lastSafePosRef.current.x;
        ball.y = lastSafePosRef.current.y;
        ball.vx = 0;
        ball.vy = 0;
        ball.moving = false;
        ball.inSand = false;
        trailRef.current = [];
      }

      if (step.lipOut) {
        golfAudio.playLipOut();
        setLipOutToast(true);
        window.setTimeout(() => setLipOutToast(false), 1100);
      }

      if (step.sunkNow) {
        handleHoleSunk(holeIndexRef.current, strokesRef.current);
      }

      // Trails
      if (ball.moving) {
        trailRef.current.push({ x: ball.x, y: ball.y });
        if (trailRef.current.length > 18) trailRef.current.shift();
        if (currentShotTrailRef.current.length < 180) {
          currentShotTrailRef.current.push({ x: ball.x, y: ball.y });
        }
      } else {
        if (wasMoving && !ball.sunk && !step.waterHazard) {
          // Ball came to rest safely — record ghost trail & safe drop spot
          if (currentShotTrailRef.current.length > 3) {
            ghostTrailRef.current = [...currentShotTrailRef.current];
          }
          lastSafePosRef.current = { x: ball.x, y: ball.y };
        }
        if (trailRef.current.length > 0 && !ball.sunk) {
          trailRef.current.shift();
        }
      }

      // Decay bumper flashes & shake
      for (const key of Object.keys(bumperFlashRef.current)) {
        const idx = Number(key);
        const nextVal = bumperFlashRef.current[idx] - dt * 3.2;
        if (nextVal <= 0) delete bumperFlashRef.current[idx];
        else bumperFlashRef.current[idx] = nextVal;
      }
      if (shakeRef.current > 0) {
        shakeRef.current = Math.max(0, shakeRef.current - dt * 22);
      }

      // Update particles & floating texts
      if (particlesRef.current.length > 0) {
        particlesRef.current = particlesRef.current
          .map((p) => ({
            ...p,
            x: p.x + p.vx * dt,
            y: p.y + p.vy * dt,
            vy: p.vy + p.gravity * dt,
            rot: p.rot + p.vrot * dt,
            life: p.life - dt * 0.9,
          }))
          .filter((p) => p.life > 0);
      }
      if (floatingTextsRef.current.length > 0) {
        floatingTextsRef.current = floatingTextsRef.current
          .map((ft) => ({ ...ft, y: ft.y - dt * 38, life: ft.life - dt * 1.15 }))
          .filter((ft) => ft.life > 0);
      }

      renderMiniGolfScene(ctx, {
        hole,
        ball,
        trail: trailRef.current,
        ghostTrail: ghostTrailRef.current,
        showGhost: showGhostRef.current,
        drag: dragRef.current,
        particles: particlesRef.current,
        floatingTexts: floatingTextsRef.current,
        bumperFlash: bumperFlashRef.current,
        elapsedSec: elapsedRef.current,
        ballStyle: ballStyleRef.current,
        foamMode: foamModeRef.current,
        twoPlayer: twoPlayerRef.current,
        activePlayer: activePlayerRef.current,
        shake: shakeRef.current,
      });

      rafRef.current = requestAnimationFrame(tick);
    };

    rafRef.current = requestAnimationFrame(tick);
    return () => {
      window.removeEventListener('resize', resize);
      if (rafRef.current !== null) cancelAnimationFrame(rafRef.current);
    };
  }, [handleHoleSunk, pushFloatingText, spawnBurst]);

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
    dragRef.current = { active: true, pointerId: e.pointerId, anchor: pt, current: pt };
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
    lastSafePosRef.current = { x: ballRef.current.x, y: ballRef.current.y };
    currentShotTrailRef.current = [{ x: ballRef.current.x, y: ballRef.current.y }];
    ballRef.current.vx = (dx / dist) * speed;
    ballRef.current.vy = (dy / dist) * speed;
    ballRef.current.moving = true;

    if (!hasStartedRef.current) {
      hasStartedRef.current = true;
      trackEvent('mini_golf_started', { tourLength, twoPlayer });
    }

    strokesRef.current += 1;
    setCurrentStrokes(strokesRef.current);
    golfAudio.playPutt(power01);
  };

  const handlePointerCancel = () => {
    dragRef.current.active = false;
    dragRef.current.pointerId = null;
  };

  const handleNextAfterSink = () => {
    if (suddenDeath) {
      if (activePlayer === 0) {
        setActivePlayer(1);
        loadHole(8, true);
      } else if (sdScores[0] === sdScores[1]) {
        // Another sudden-death hole!
        setSdScores([null, null]);
        setActivePlayer(0);
        loadHole(8, true);
      }
      return;
    }

    if (twoPlayer && activePlayer === 0 && scores[1][holeIndex] === null) {
      setActivePlayer(1);
      loadHole(holeIndex, true);
      return;
    }

    setActivePlayer(0);
    const nextIdx = holeIndex < tourLength - 1 ? holeIndex + 1 : 0;
    loadHole(nextIdx, true);
  };

  const switchTour = (len: 3 | 9) => {
    if (len === tourLength) return;
    trackEvent('mini_golf_mode_changed', { tourLength: len, twoPlayer });
    setTourLength(len);
    setBestScore(readBestScore(len));
    setScores([Array(9).fill(null), Array(9).fill(null)]);
    setSdScores([null, null]);
    setSuddenDeath(false);
    setActivePlayer(0);
    loadHole(0, true);
  };

  const toggleTwoPlayer = (next2p: boolean) => {
    if (next2p === twoPlayer) return;
    trackEvent('mini_golf_mode_changed', { tourLength, twoPlayer: next2p });
    setTwoPlayer(next2p);
    setScores([Array(9).fill(null), Array(9).fill(null)]);
    setSdScores([null, null]);
    setSuddenDeath(false);
    setActivePlayer(0);
    loadHole(0, true);
  };

  const startSuddenDeath = () => {
    setSuddenDeath(true);
    setSdScores([null, null]);
    setActivePlayer(0);
    loadHole(8, true);
  };

  const playAgain = () => {
    setScores([Array(9).fill(null), Array(9).fill(null)]);
    setSdScores([null, null]);
    setSuddenDeath(false);
    setActivePlayer(0);
    loadHole(0, true);
  };

  const toggleMute = () => {
    setMuted((prev) => {
      const next = !prev;
      golfAudio.setMuted(next);
      return next;
    });
  };

  const handleCopyChallenge = async () => {
    const label = twoPlayer
      ? `P1 (${p1Total}) vs P2 (${p2Total}) in PUTT UP 2U's ${tourLength}-hole showdown`
      : `PUTT UP 2U's ${tourLength}-hole mini golf challenge in ${p1Total} strokes (Par ${tourPar})`;
    const shareText = `I just played ${label}! Bet you can't beat Hole 5's windmill or Hole 8's portal tunnel: https://puttup2u.4pxl.com/#play-demo`;
    try {
      await navigator.clipboard.writeText(shareText);
      setCopiedChallenge(true);
      trackEvent('mini_golf_shared', { tourLength, totalStrokes: p1Total, twoPlayer });
      setTimeout(() => setCopiedChallenge(false), 2400);
    } catch {
      setCopiedChallenge(false);
    }
  };

  const handleClaim = () => {
    trackEvent('mini_golf_champ_claimed', {
      tourLength,
      totalStrokes: p1Total,
      holeInOnes: p1Hios,
      isChamp,
    });
    onClaimChamp({
      totalStrokes: p1Total,
      par: tourPar,
      holesCount: tourLength,
      holeInOnes: p1Hios,
      isChamp,
    });
  };

  const showFinalOverlay =
    (roundComplete && holeSunk && !suddenDeath) || (sdComplete && holeSunk);

  let winnerLabel = '';
  if (twoPlayer && showFinalOverlay) {
    if (suddenDeath && sdComplete) {
      winnerLabel =
        (sdScores[0] ?? 99) < (sdScores[1] ?? 99)
          ? 'Player 1 Wins Sudden-Death!'
          : (sdScores[1] ?? 99) < (sdScores[0] ?? 99)
            ? 'Player 2 Wins Sudden-Death!'
            : 'Still Tied — Play Again!';
    } else if (p1Total < p2Total) {
      winnerLabel = `Player 1 Wins! (${p1Total} – ${p2Total})`;
    } else if (p2Total < p1Total) {
      winnerLabel = `Player 2 Wins! (${p2Total} – ${p1Total})`;
    } else {
      winnerLabel = `It’s a Tie! (${p1Total} – ${p2Total})`;
    }
  }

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
              Interactive Arcade • Full 9-Hole Showcase Tour
            </p>
            <h2 className="mt-3 text-3xl font-extrabold text-[#F7F4EC] sm:text-4xl lg:text-[2.65rem]">
              Sink It on the Page
            </h2>
            <p className="mt-2.5 text-sm leading-relaxed text-[#F7F4EC]/80 sm:text-base">
              Drag back to putt across moving gates, rotating windmill spinners, brass bumpers, sand traps, water hazards, and portal tunnels. Beat par to unlock the <strong className="text-[#E8A838]">Clubhouse Champ</strong> badge on your quote.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            {/* Tour Length Toggle */}
            <div className="inline-flex rounded-full border border-white/15 bg-[#09291E] p-1 text-xs font-bold">
              <button
                type="button"
                onClick={() => switchTour(9)}
                className={`rounded-full px-3.5 py-1.5 transition cursor-pointer ${
                  tourLength === 9 ? 'bg-[#E8A838] text-[#0E3B2C]' : 'text-[#F7F4EC]/75 hover:text-[#F7F4EC]'
                }`}
              >
                9-Hole (P26)
              </button>
              <button
                type="button"
                onClick={() => switchTour(3)}
                className={`rounded-full px-3.5 py-1.5 transition cursor-pointer ${
                  tourLength === 3 ? 'bg-[#E8A838] text-[#0E3B2C]' : 'text-[#F7F4EC]/75 hover:text-[#F7F4EC]'
                }`}
              >
                3-Hole (P8)
              </button>
            </div>

            {/* 1P / 2P Toggle */}
            <button
              type="button"
              onClick={() => toggleTwoPlayer(!twoPlayer)}
              aria-pressed={twoPlayer}
              className={`inline-flex items-center gap-1.5 rounded-full border px-3.5 py-2 text-xs font-bold transition cursor-pointer ${
                twoPlayer
                  ? 'border-[#D95D39] bg-[#D95D39] text-white'
                  : 'border-white/20 bg-white/10 text-[#F7F4EC] hover:bg-white/20'
              }`}
            >
              <Users className="h-3.5 w-3.5" />
              <span>{twoPlayer ? '2P Versus' : '1P Solo'}</span>
            </button>
          </div>
        </div>

        {/* Ball Customizer + Utility Toolbar */}
        <div className="mt-6 flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-white/12 bg-[#09291E]/85 px-4 py-3">
          <div className="flex flex-wrap items-center gap-3">
            <span className="font-[var(--font-mono)] text-[10px] font-bold uppercase tracking-wider text-[#F7F4EC]/60">
              Ball:
            </span>
            <div className="flex items-center gap-1.5">
              {BALL_STYLES.map((st) => {
                const active = ballStyle === st.id;
                return (
                  <button
                    key={st.id}
                    type="button"
                    onClick={() => setBallStyle(st.id)}
                    title={st.label}
                    aria-label={`Select ${st.label} ball`}
                    aria-pressed={active}
                    className={`relative h-6 w-6 rounded-full transition cursor-pointer ${
                      active ? 'scale-110 ring-2 ring-[#E8A838] ring-offset-2 ring-offset-[#09291E]' : 'opacity-80 hover:opacity-100'
                    }`}
                    style={{ backgroundColor: st.swatch }}
                  >
                    {st.stripe && (
                      <span
                        className="absolute inset-x-0 top-1/2 h-1 -translate-y-1/2"
                        style={{ backgroundColor: st.stripe }}
                      />
                    )}
                  </button>
                );
              })}
            </div>

            <button
              type="button"
              onClick={() => setFoamMode((f) => !f)}
              aria-pressed={foamMode}
              title="Softer roll, livelier rail bounce — just like our free indoor foam balls!"
              className={`rounded-full border px-3 py-1 text-[11px] font-bold transition cursor-pointer ${
                foamMode
                  ? 'border-[#2CA567] bg-[#2CA567]/25 text-[#A7F3D0]'
                  : 'border-white/15 bg-white/5 text-[#F7F4EC]/75 hover:text-[#F7F4EC]'
              }`}
            >
              {foamMode ? '✓ Foam Ball' : 'Foam Ball'}
            </button>

            <button
              type="button"
              onClick={() => setShowGhost((g) => !g)}
              aria-pressed={showGhost}
              className={`inline-flex items-center gap-1 rounded-full border px-3 py-1 text-[11px] font-bold transition cursor-pointer ${
                showGhost
                  ? 'border-[#E8A838]/60 bg-[#E8A838]/15 text-[#E8A838]'
                  : 'border-white/15 bg-white/5 text-[#F7F4EC]/75 hover:text-[#F7F4EC]'
              }`}
            >
              <Ghost className="h-3 w-3" />
              <span>Ghost</span>
            </button>
          </div>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => loadHole(holeIndex, false)}
              className="inline-flex items-center gap-1.5 rounded-full border border-white/20 bg-white/10 px-3.5 py-1.5 text-xs font-bold text-[#F7F4EC] transition hover:bg-white/20 cursor-pointer"
            >
              <RotateCcw className="h-3.5 w-3.5" />
              <span>Reset Hole</span>
            </button>
            <button
              type="button"
              onClick={toggleMute}
              aria-pressed={!muted}
              className="inline-flex items-center gap-1.5 rounded-full border border-white/20 bg-white/10 px-3.5 py-1.5 text-xs font-bold text-[#F7F4EC] transition hover:bg-white/20 cursor-pointer"
            >
              {muted ? <VolumeX className="h-3.5 w-3.5 text-[#D95D39]" /> : <Volume2 className="h-3.5 w-3.5 text-[#2CA567]" />}
              <span>{muted ? 'Muted' : 'Sound On'}</span>
            </button>
          </div>
        </div>

        {/* Hole Tabs Strip */}
        <div className="mt-5 flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between">
          <div
            className="flex gap-1.5 overflow-x-auto pb-1 lg:flex-wrap lg:overflow-visible"
            role="tablist"
            aria-label="Select mini golf hole"
          >
            {tourHoles.map((hole, idx) => {
              const active = !suddenDeath && idx === holeIndex;
              const s1 = scores[0][idx];
              const s2 = scores[1][idx];
              const done = twoPlayer ? s1 !== null && s2 !== null : s1 !== null;
              return (
                <button
                  key={hole.id}
                  type="button"
                  role="tab"
                  aria-selected={active}
                  onClick={() => {
                    setSuddenDeath(false);
                    setActivePlayer(0);
                    loadHole(idx, true);
                  }}
                  className={`inline-flex shrink-0 items-center gap-1.5 rounded-full px-3 py-1.5 text-xs font-bold transition cursor-pointer ${
                    active
                      ? 'bg-[#E8A838] text-[#0E3B2C] shadow-sm'
                      : done
                        ? 'border border-[#2CA567]/50 bg-[#2CA567]/20 text-[#F7F4EC]'
                        : 'border border-white/15 bg-white/8 text-[#F7F4EC]/85 hover:bg-white/15'
                  }`}
                >
                  <span>H{hole.id}</span>
                  <span className={`font-[var(--font-mono)] text-[10px] ${active ? 'text-[#0E3B2C]/75' : 'text-[#E8A838]'}`}>
                    P{hole.par}
                  </span>
                </button>
              );
            })}
          </div>

          <div className="flex flex-wrap items-center gap-2 rounded-full border border-white/15 bg-[#09291E] px-4 py-1.5 text-xs w-fit">
            {twoPlayer && (
              <span
                className={`rounded-full px-2.5 py-0.5 font-[var(--font-mono)] text-[10px] font-bold uppercase ${
                  activePlayer === 0 ? 'bg-[#E8A838] text-[#0E3B2C]' : 'bg-[#D95D39] text-white'
                }`}
              >
                P{activePlayer + 1}’s Turn
              </span>
            )}
            <span className="font-bold text-[#F7F4EC]">
              {suddenDeath ? 'Sudden-Death' : `Hole ${activeHole.id}`} • {activeHole.name}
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

          {lipOutToast && !holeSunk && (
            <div className="pointer-events-none absolute left-1/2 top-6 -translate-x-1/2 rounded-full bg-[#D95D39] px-4 py-1.5 font-[var(--font-mono)] text-xs font-bold text-white shadow-lg">
              Lip-out! Too much pace
            </div>
          )}

          {/* Intermediate Hole Sunk Overlay */}
          {holeSunk && !showFinalOverlay && (
            <div className="absolute inset-0 flex items-center justify-center bg-[#09291E]/55 p-4 backdrop-blur-[2px]">
              <div className="w-full max-w-sm rounded-3xl border border-[#E8A838]/60 bg-[#0E3B2C] p-6 text-center shadow-2xl">
                <p className="font-[var(--font-mono)] text-xs font-bold uppercase tracking-widest text-[#E8A838]">
                  {twoPlayer ? `Player ${activePlayer + 1} • ` : ''}
                  {suddenDeath ? 'Sudden-Death' : `Hole ${activeHole.id}`} Complete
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
                    onClick={() => loadHole(holeIndex, false)}
                    className="rounded-full border border-white/25 bg-white/10 px-4 py-2.5 text-xs font-bold text-[#F7F4EC] transition hover:bg-white/20 cursor-pointer"
                  >
                    Replay Hole
                  </button>
                  <button
                    type="button"
                    onClick={handleNextAfterSink}
                    className="inline-flex items-center gap-1.5 rounded-full bg-[#E8A838] px-5 py-2.5 text-xs font-extrabold text-[#0E3B2C] transition hover:bg-[#f2b852] cursor-pointer"
                  >
                    <span>
                      {twoPlayer && activePlayer === 0
                        ? `Player 2’s Turn`
                        : holeIndex < tourLength - 1
                          ? `Next: Hole ${holeIndex + 2}`
                          : 'Continue'}
                    </span>
                    <ArrowRight className="h-3.5 w-3.5" />
                  </button>
                </div>
              </div>
            </div>
          )}

          {/* Round Complete Overlay */}
          {showFinalOverlay && (
            <div className="absolute inset-0 flex items-center justify-center bg-[#09291E]/74 p-4 backdrop-blur-xs">
              <div className="w-full max-w-md rounded-3xl border border-[#E8A838] bg-[#0E3B2C] p-6 text-center shadow-2xl sm:p-7">
                <span className="inline-flex h-12 w-12 items-center justify-center rounded-2xl bg-[#E8A838] text-[#0E3B2C] shadow-md">
                  <Trophy className="h-6 w-6" />
                </span>
                <p className="mt-3 font-[var(--font-mono)] text-[11px] font-bold uppercase tracking-[0.2em] text-[#E8A838]">
                  {twoPlayer
                    ? '2-Player Showdown Complete'
                    : isChamp
                      ? '🏆 Clubhouse Champ Unlocked!'
                      : `${tourLength}-Hole Round Complete`}
                </p>
                <h3 className="mt-1 font-[var(--font-display)] text-2xl font-extrabold text-[#F7F4EC] sm:text-3xl">
                  {twoPlayer
                    ? winnerLabel
                    : `${p1Total} Strokes (${formatScoreDiff(p1Total - tourPar)})`}
                </h3>
                <p className="mt-1.5 text-sm text-[#F7F4EC]/80">
                  {twoPlayer
                    ? `P1 HIO: ${p1Hios} • P2 HIO: ${p2Hios}`
                    : `Par ${tourPar} across ${tourLength} holes${p1Hios > 0 ? ` • ${p1Hios} HIO!` : ''}${bestScore !== null ? ` • Best: ${bestScore}` : ''}`}
                </p>

                <div className="mt-5 flex flex-col gap-2.5">
                  {twoPlayer && isTie ? (
                    <button
                      type="button"
                      onClick={startSuddenDeath}
                      className="inline-flex w-full items-center justify-center gap-2 rounded-full bg-[#D95D39] px-5 py-3 text-sm font-extrabold text-white transition hover:bg-[#c64e2c] cursor-pointer"
                    >
                      <span>Play Sudden-Death Tie-Breaker!</span>
                      <ArrowRight className="h-4 w-4" />
                    </button>
                  ) : (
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
                  )}
                  <div className="grid grid-cols-2 gap-2.5">
                    <button
                      type="button"
                      onClick={handleCopyChallenge}
                      className="inline-flex items-center justify-center gap-1.5 rounded-full border border-white/20 bg-white/10 px-4 py-2.5 text-xs font-bold text-[#F7F4EC] transition hover:bg-white/20 cursor-pointer"
                    >
                      {copiedChallenge ? <Check className="h-3.5 w-3.5 text-[#2CA567]" /> : <Share2 className="h-3.5 w-3.5" />}
                      <span>{copiedChallenge ? 'Copied!' : 'Copy Challenge'}</span>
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

        {/* Tip + Scrollable Full Clubhouse Scorecard */}
        <p className="mt-4 text-xs text-[#F7F4EC]/75">
          <strong className="text-[#E8A838]">Hole {activeHole.id} Tip:</strong> {activeHole.subtitle}{' '}
          {foamMode ? 'Indoor Foam Ball active: softer roll & livelier rail bounce.' : ''}
        </p>

        <div className="mt-3 overflow-x-auto rounded-2xl border border-white/15 bg-[#09291E]">
          <table className="w-full min-w-[540px] text-center font-[var(--font-mono)] text-xs">
            <thead>
              <tr className="border-b border-white/10 text-[10px] uppercase tracking-wider text-[#F7F4EC]/55">
                <th className="px-3 py-2 text-left">Hole</th>
                {tourHoles.map((h) => (
                  <th key={h.id} className="px-2 py-2">
                    H{h.id}
                  </th>
                ))}
                <th className="border-l border-white/10 px-3 py-2 text-[#E8A838]">Total</th>
                <th className="border-l border-white/10 px-3 py-2 text-[#2CA567]">Best</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-white/10">
              <tr className="text-[#F7F4EC]/65">
                <td className="px-3 py-1.5 text-left text-[10px] uppercase">Par</td>
                {tourHoles.map((h) => (
                  <td key={h.id} className="px-2 py-1.5">
                    {h.par}
                  </td>
                ))}
                <td className="border-l border-white/10 px-3 py-1.5 font-semibold">{tourPar}</td>
                <td className="border-l border-white/10 px-3 py-1.5">—</td>
              </tr>
              <tr>
                <td className="px-3 py-2 text-left font-bold text-[#F7F4EC]">
                  {twoPlayer ? 'P1' : 'You'}
                </td>
                {tourHoles.map((h, i) => (
                  <td
                    key={h.id}
                    className={`px-2 py-2 font-bold ${
                      !suddenDeath && i === holeIndex && activePlayer === 0
                        ? 'text-[#E8A838]'
                        : 'text-[#F7F4EC]'
                    }`}
                  >
                    {scores[0][i] !== null
                      ? scores[0][i]
                      : !suddenDeath && i === holeIndex && activePlayer === 0
                        ? currentStrokes
                        : '—'}
                  </td>
                ))}
                <td className="border-l border-white/10 px-3 py-2 font-bold text-[#E8A838]">
                  {p1ParPlayed > 0 ? `${p1Total} (${formatScoreDiff(p1Total - p1ParPlayed)})` : '—'}
                </td>
                <td className="border-l border-white/10 px-3 py-2 font-bold text-[#2CA567]">
                  {bestScore !== null ? bestScore : '—'}
                </td>
              </tr>
              {twoPlayer && (
                <tr>
                  <td className="px-3 py-2 text-left font-bold text-[#F7F4EC]">P2</td>
                  {tourHoles.map((h, i) => (
                    <td
                      key={h.id}
                      className={`px-2 py-2 font-bold ${
                        !suddenDeath && i === holeIndex && activePlayer === 1
                          ? 'text-[#D95D39]'
                          : 'text-[#F7F4EC]'
                      }`}
                    >
                      {scores[1][i] !== null
                        ? scores[1][i]
                        : !suddenDeath && i === holeIndex && activePlayer === 1
                          ? currentStrokes
                          : '—'}
                    </td>
                  ))}
                  <td className="border-l border-white/10 px-3 py-2 font-bold text-[#D95D39]">
                    {p2ParPlayed > 0 ? `${p2Total} (${formatScoreDiff(p2Total - p2ParPlayed)})` : '—'}
                  </td>
                  <td className="border-l border-white/10 px-3 py-2 text-[#F7F4EC]/50">—</td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>
    </section>
  );
}
