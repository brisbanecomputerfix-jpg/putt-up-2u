export const WORLD_W = 800;
export const WORLD_H = 440;
export const WALL_PAD = 32;
export const BALL_R = 10;
export const CUP_R = 17;
export const MAX_PULL = 175;
export const MAX_LAUNCH_SPEED = 980;
export const MIN_PULL_TO_SHOOT = 12;

const SUBSTEPS = 6;
const CUP_CAPTURE_SPEED = 470;
const BASE_RESTITUTION = 0.78;
const FOAM_RESTITUTION = 0.85;
const BASE_FRICTION = 1.55;
const FOAM_FRICTION = 1.85;
const SAND_FRICTION = 5.6;

export type BallStyleId = 'classic' | 'marigold' | 'coral' | 'mint' | 'pro';

export interface BallStyle {
  id: BallStyleId;
  label: string;
  swatch: string;
  stripe?: string;
}

export const BALL_STYLES: BallStyle[] = [
  { id: 'classic', label: 'Classic White', swatch: '#FFFFFF' },
  { id: 'marigold', label: 'Gold Pin', swatch: '#E8A838' },
  { id: 'coral', label: 'Pin Coral', swatch: '#D95D39' },
  { id: 'mint', label: 'Turf Mint', swatch: '#34D399' },
  { id: 'pro', label: 'Pro Stripe', swatch: '#FFFFFF', stripe: '#0E3B2C' },
];

export interface Vec2 {
  x: number;
  y: number;
}

export interface RectObstacle {
  x: number;
  y: number;
  w: number;
  h: number;
}

export interface MovingRectObstacle {
  x: number;
  y: number;
  w: number;
  h: number;
  ampX: number;
  ampY: number;
  speed: number;
  phase: number;
}

export interface SpinnerObstacle {
  cx: number;
  cy: number;
  length: number;
  thickness: number;
  omega: number;
  phase: number;
}

export interface BumperObstacle {
  x: number;
  y: number;
  r: number;
  boost?: number;
}

export interface SegmentObstacle {
  x1: number;
  y1: number;
  x2: number;
  y2: number;
  thickness?: number;
}

export interface RampZone {
  x: number;
  y: number;
  w: number;
  h: number;
  ax: number;
  ay: number;
  direction: 'up' | 'down' | 'left' | 'right';
}

export interface SandZone {
  x: number;
  y: number;
  w: number;
  h: number;
}

export interface WaterZone {
  x: number;
  y: number;
  w: number;
  h: number;
}

export interface PortalPair {
  entry: Vec2;
  exit: Vec2;
  r: number;
  exitBoost?: number;
}

export interface HoleConfig {
  id: number;
  name: string;
  par: number;
  subtitle: string;
  tee: Vec2;
  cup: Vec2;
  rects: RectObstacle[];
  movingRects: MovingRectObstacle[];
  spinners: SpinnerObstacle[];
  bumpers: BumperObstacle[];
  segments: SegmentObstacle[];
  ramps: RampZone[];
  sand: SandZone[];
  water: WaterZone[];
  portals: PortalPair[];
}

export interface BallState {
  x: number;
  y: number;
  vx: number;
  vy: number;
  moving: boolean;
  sunk: boolean;
  portalCooldown: number;
  inSand: boolean;
}

export interface StepResult {
  bounces: number[];
  bumperHits: number[];
  enteredSand: boolean;
  waterHazard: boolean;
  portalTriggered: boolean;
  lipOut: boolean;
  sunkNow: boolean;
}

export const GAME_HOLES: HoleConfig[] = [
  // 1 — Opening Gate (Par 2)
  {
    id: 1,
    name: 'Opening Gate',
    par: 2,
    subtitle: 'Thread the timber gate — or bank off a corner rail.',
    tee: { x: 125, y: 220 },
    cup: { x: 665, y: 220 },
    rects: [
      { x: 376, y: 32, w: 32, h: 132 },
      { x: 376, y: 276, w: 32, h: 132 },
    ],
    movingRects: [],
    spinners: [],
    bumpers: [],
    segments: [
      { x1: 704, y1: 32, x2: 768, y2: 96, thickness: 14 },
      { x1: 768, y1: 344, x2: 704, y2: 408, thickness: 14 },
    ],
    ramps: [],
    sand: [],
    water: [],
    portals: [],
  },
  // 2 — Fairway Ramp & Bank (Par 3)
  {
    id: 2,
    name: 'Fairway Ramp & Bank',
    par: 3,
    subtitle: 'Clear the uphill slope and bank off the top-right corner.',
    tee: { x: 115, y: 318 },
    cup: { x: 660, y: 128 },
    rects: [
      { x: 325, y: 174, w: 32, h: 234 },
      { x: 470, y: 215, w: 110, h: 32 },
    ],
    movingRects: [],
    spinners: [],
    bumpers: [],
    segments: [
      { x1: 690, y1: 32, x2: 768, y2: 110, thickness: 14 },
      { x1: 32, y1: 348, x2: 92, y2: 408, thickness: 14 },
    ],
    ramps: [
      { x: 205, y: 52, w: 96, h: 116, ax: -210, ay: 0, direction: 'left' },
      { x: 365, y: 52, w: 88, h: 116, ax: 170, ay: 0, direction: 'right' },
    ],
    sand: [],
    water: [],
    portals: [],
  },
  // 3 — Bumper Arcade (Par 3)
  {
    id: 3,
    name: 'Bumper Arcade',
    par: 3,
    subtitle: 'Ricochet off the brass bumpers — watch the speed boost!',
    tee: { x: 110, y: 220 },
    cup: { x: 678, y: 220 },
    rects: [],
    movingRects: [],
    spinners: [],
    bumpers: [
      { x: 340, y: 220, r: 21, boost: 1.18 },
      { x: 430, y: 138, r: 20, boost: 1.18 },
      { x: 430, y: 302, r: 20, boost: 1.18 },
      { x: 520, y: 220, r: 21, boost: 1.18 },
    ],
    segments: [
      { x1: 700, y1: 32, x2: 768, y2: 100, thickness: 14 },
      { x1: 768, y1: 340, x2: 700, y2: 408, thickness: 14 },
      { x1: 32, y1: 92, x2: 92, y2: 32, thickness: 14 },
      { x1: 32, y1: 348, x2: 92, y2: 408, thickness: 14 },
    ],
    ramps: [],
    sand: [],
    water: [],
    portals: [],
  },
  // 4 — The Sand Wedge (Par 3)
  {
    id: 4,
    name: 'The Sand Wedge',
    par: 3,
    subtitle: 'Dodging the bunkers rewards a fast boost straight through.',
    tee: { x: 115, y: 310 },
    cup: { x: 668, y: 120 },
    rects: [
      { x: 266, y: 218, w: 30, h: 190 },
      { x: 492, y: 32, w: 30, h: 186 },
    ],
    movingRects: [],
    spinners: [],
    bumpers: [{ x: 394, y: 220, r: 16, boost: 1.08 }],
    segments: [
      { x1: 706, y1: 32, x2: 768, y2: 94, thickness: 14 },
    ],
    ramps: [{ x: 318, y: 130, w: 152, h: 48, ax: 160, ay: -95, direction: 'right' }],
    sand: [
      { x: 145, y: 48, w: 170, h: 86 },
      { x: 446, y: 304, w: 178, h: 86 },
    ],
    water: [],
    portals: [],
  },
  // 5 — Windmill Crossing (Par 3)
  {
    id: 5,
    name: 'Windmill Crossing',
    par: 3,
    subtitle: 'Time the spinning timber blades and stay clear of the water.',
    tee: { x: 112, y: 220 },
    cup: { x: 674, y: 220 },
    rects: [],
    movingRects: [],
    spinners: [
      { cx: 400, cy: 220, length: 136, thickness: 15, omega: 1.35, phase: 0.3 },
    ],
    bumpers: [],
    segments: [
      { x1: 704, y1: 32, x2: 768, y2: 96, thickness: 14 },
      { x1: 768, y1: 344, x2: 704, y2: 408, thickness: 14 },
    ],
    ramps: [],
    sand: [],
    water: [
      { x: 330, y: 32, w: 140, h: 64 },
      { x: 330, y: 344, w: 140, h: 64 },
    ],
    portals: [],
  },
  // 6 — Sliding Gate Gorge (Par 3)
  {
    id: 6,
    name: 'Sliding Gate Gorge',
    par: 3,
    subtitle: 'Read the moving gates and bounce softly around the pin guard.',
    tee: { x: 110, y: 220 },
    cup: { x: 684, y: 220 },
    rects: [],
    movingRects: [
      { x: 268, y: 155, w: 28, h: 130, ampX: 0, ampY: 110, speed: 1.65, phase: 0 },
      { x: 458, y: 155, w: 28, h: 130, ampX: 0, ampY: 110, speed: 1.65, phase: Math.PI },
    ],
    spinners: [],
    bumpers: [{ x: 590, y: 220, r: 19, boost: 1.1 }],
    segments: [
      { x1: 710, y1: 32, x2: 768, y2: 90, thickness: 14 },
      { x1: 768, y1: 350, x2: 710, y2: 408, thickness: 14 },
    ],
    ramps: [],
    sand: [],
    water: [],
    portals: [],
  },
  // 7 — Lagoon Bridge (Par 3)
  {
    id: 7,
    name: 'Lagoon Bridge',
    par: 3,
    subtitle: 'Keep it straight across the causeway — splash costs +1!',
    tee: { x: 108, y: 220 },
    cup: { x: 684, y: 220 },
    rects: [
      { x: 220, y: 146, w: 330, h: 14 },
      { x: 220, y: 280, w: 330, h: 14 },
    ],
    movingRects: [],
    spinners: [],
    bumpers: [{ x: 604, y: 168, r: 16, boost: 1.05 }, { x: 604, y: 272, r: 16, boost: 1.05 }],
    segments: [
      { x1: 712, y1: 32, x2: 768, y2: 88, thickness: 14 },
      { x1: 768, y1: 352, x2: 712, y2: 408, thickness: 14 },
    ],
    ramps: [{ x: 325, y: 174, w: 120, h: 92, ax: 165, ay: 0, direction: 'right' }],
    sand: [],
    water: [
      { x: 220, y: 32, w: 330, h: 114 },
      { x: 220, y: 294, w: 330, h: 114 },
    ],
    portals: [],
  },
  // 8 — Subterranean Pipe (Par 3)
  {
    id: 8,
    name: 'Subterranean Pipe',
    par: 3,
    subtitle: 'Dive into the glowing portal tunnel — or brave the high gap.',
    tee: { x: 115, y: 320 },
    cup: { x: 670, y: 118 },
    rects: [
      { x: 365, y: 116, w: 16, h: 292 },
      { x: 423, y: 116, w: 16, h: 292 },
    ],
    movingRects: [],
    spinners: [],
    bumpers: [],
    segments: [
      { x1: 704, y1: 32, x2: 768, y2: 96, thickness: 14 },
      { x1: 32, y1: 96, x2: 96, y2: 32, thickness: 14 },
    ],
    ramps: [],
    sand: [{ x: 520, y: 48, w: 96, h: 86 }],
    water: [{ x: 381, y: 118, w: 42, h: 290 }],
    portals: [
      { entry: { x: 268, y: 142 }, exit: { x: 522, y: 318 }, r: 19, exitBoost: 1.05 },
    ],
  },
  // 9 — Clubhouse Finale (Par 3)
  {
    id: 9,
    name: 'Clubhouse Finale',
    par: 3,
    subtitle: 'Split island showdown: top boost & bumper or bottom windmill.',
    tee: { x: 106, y: 220 },
    cup: { x: 686, y: 220 },
    rects: [{ x: 332, y: 158, w: 116, h: 124 }],
    movingRects: [],
    spinners: [{ cx: 390, cy: 344, length: 82, thickness: 12, omega: -1.8, phase: 0 }],
    bumpers: [{ x: 545, y: 132, r: 18, boost: 1.16 }],
    segments: [
      { x1: 700, y1: 32, x2: 768, y2: 100, thickness: 14 },
      { x1: 768, y1: 340, x2: 700, y2: 408, thickness: 14 },
    ],
    ramps: [{ x: 332, y: 48, w: 116, h: 92, ax: 165, ay: 0, direction: 'right' }],
    sand: [
      { x: 198, y: 48, w: 92, h: 66 },
      { x: 515, y: 314, w: 105, h: 72 },
    ],
    water: [],
    portals: [],
  },
];

export const QUICK_3_HOLES = GAME_HOLES.slice(0, 3);

export function getTourPar(holesCount: 3 | 9): number {
  return GAME_HOLES.slice(0, holesCount).reduce((sum, h) => sum + h.par, 0);
}

export function createBallAtTee(hole: HoleConfig): BallState {
  return {
    x: hole.tee.x,
    y: hole.tee.y,
    vx: 0,
    vy: 0,
    moving: false,
    sunk: false,
    portalCooldown: 0,
    inSand: false,
  };
}

export function getMovingRectBounds(obs: MovingRectObstacle, elapsedSec: number): RectObstacle {
  const s = Math.sin(elapsedSec * obs.speed + obs.phase);
  return {
    x: obs.x + s * obs.ampX,
    y: obs.y + s * obs.ampY,
    w: obs.w,
    h: obs.h,
  };
}

function getMovingRectVelocity(obs: MovingRectObstacle, elapsedSec: number): Vec2 {
  const c = Math.cos(elapsedSec * obs.speed + obs.phase);
  return {
    x: c * obs.ampX * obs.speed,
    y: c * obs.ampY * obs.speed,
  };
}

export function getSpinnerSegments(spinner: SpinnerObstacle, elapsedSec: number): SegmentObstacle[] {
  const angle = elapsedSec * spinner.omega + spinner.phase;
  const half = spinner.length * 0.5;
  const c1 = Math.cos(angle);
  const s1 = Math.sin(angle);
  const c2 = Math.cos(angle + Math.PI / 2);
  const s2 = Math.sin(angle + Math.PI / 2);
  return [
    {
      x1: spinner.cx - c1 * half,
      y1: spinner.cy - s1 * half,
      x2: spinner.cx + c1 * half,
      y2: spinner.cy + s1 * half,
      thickness: spinner.thickness,
    },
    {
      x1: spinner.cx - c2 * half,
      y1: spinner.cy - s2 * half,
      x2: spinner.cx + c2 * half,
      y2: spinner.cy + s2 * half,
      thickness: spinner.thickness,
    },
  ];
}

function clamp(v: number, min: number, max: number): number {
  return v < min ? min : v > max ? max : v;
}

function isInsideBox(x: number, y: number, b: { x: number; y: number; w: number; h: number }): boolean {
  return x >= b.x && x <= b.x + b.w && y >= b.y && y <= b.y + b.h;
}

function resolveCircleRect(
  ball: BallState,
  rect: RectObstacle,
  restitution: number,
  extraVel?: Vec2
): number {
  const closestX = clamp(ball.x, rect.x, rect.x + rect.w);
  const closestY = clamp(ball.y, rect.y, rect.y + rect.h);
  const dx = ball.x - closestX;
  const dy = ball.y - closestY;
  const distSq = dx * dx + dy * dy;

  if (distSq >= BALL_R * BALL_R) return 0;

  let nx = 0;
  let ny = 0;
  let overlap = 0;

  if (distSq > 0.0001) {
    const dist = Math.sqrt(distSq);
    nx = dx / dist;
    ny = dy / dist;
    overlap = BALL_R - dist;
  } else {
    const leftPen = Math.abs(ball.x - rect.x);
    const rightPen = Math.abs(rect.x + rect.w - ball.x);
    const topPen = Math.abs(ball.y - rect.y);
    const botPen = Math.abs(rect.y + rect.h - ball.y);
    const minPen = Math.min(leftPen, rightPen, topPen, botPen);
    if (minPen === leftPen) {
      nx = -1;
      overlap = leftPen + BALL_R;
    } else if (minPen === rightPen) {
      nx = 1;
      overlap = rightPen + BALL_R;
    } else if (minPen === topPen) {
      ny = -1;
      overlap = topPen + BALL_R;
    } else {
      ny = 1;
      overlap = botPen + BALL_R;
    }
  }

  ball.x += nx * overlap;
  ball.y += ny * overlap;

  const evx = extraVel?.x ?? 0;
  const evy = extraVel?.y ?? 0;
  const rvx = ball.vx - evx;
  const rvy = ball.vy - evy;
  const vn = rvx * nx + rvy * ny;
  if (vn < 0) {
    ball.vx -= (1 + restitution) * vn * nx;
    ball.vy -= (1 + restitution) * vn * ny;
    if (extraVel) {
      ball.vx += nx * 24;
      ball.vy += ny * 24;
      ball.moving = true;
    }
    return Math.min(1, Math.abs(vn) / 650);
  }
  return 0;
}

function resolveCircleSegment(
  ball: BallState,
  seg: SegmentObstacle,
  restitution: number,
  impulseBoost = 0
): number {
  const segRadius = (seg.thickness ?? 12) * 0.5;
  const minDist = BALL_R + segRadius;
  const abx = seg.x2 - seg.x1;
  const aby = seg.y2 - seg.y1;
  const abLenSq = abx * abx + aby * aby;
  if (abLenSq < 0.0001) return 0;

  const t = clamp(((ball.x - seg.x1) * abx + (ball.y - seg.y1) * aby) / abLenSq, 0, 1);
  const cx = seg.x1 + abx * t;
  const cy = seg.y1 + aby * t;
  const dx = ball.x - cx;
  const dy = ball.y - cy;
  const distSq = dx * dx + dy * dy;

  if (distSq >= minDist * minDist || distSq < 0.0001) return 0;

  const dist = Math.sqrt(distSq);
  const nx = dx / dist;
  const ny = dy / dist;
  const overlap = minDist - dist;

  ball.x += nx * overlap;
  ball.y += ny * overlap;

  const vn = ball.vx * nx + ball.vy * ny;
  if (vn < 0) {
    ball.vx -= (1 + restitution) * vn * nx;
    ball.vy -= (1 + restitution) * vn * ny;
    return Math.min(1, Math.abs(vn) / 650);
  } else if (impulseBoost > 0) {
    ball.vx += nx * impulseBoost;
    ball.vy += ny * impulseBoost;
    ball.moving = true;
    return 0.45;
  }
  return 0;
}

function resolveCircleBumper(ball: BallState, bumper: BumperObstacle): number {
  const minDist = BALL_R + bumper.r;
  const dx = ball.x - bumper.x;
  const dy = ball.y - bumper.y;
  const distSq = dx * dx + dy * dy;
  if (distSq >= minDist * minDist || distSq < 0.0001) return 0;

  const dist = Math.sqrt(distSq);
  const nx = dx / dist;
  const ny = dy / dist;
  ball.x = bumper.x + nx * minDist;
  ball.y = bumper.y + ny * minDist;

  const vn = ball.vx * nx + ball.vy * ny;
  const boost = bumper.boost ?? 1.15;
  if (vn < 0) {
    ball.vx -= (1 + boost) * vn * nx;
    ball.vy -= (1 + boost) * vn * ny;
  } else {
    ball.vx += nx * 120;
    ball.vy += ny * 120;
  }

  // Ensure crisp arcade rebound & cap speed
  const spd = Math.hypot(ball.vx, ball.vy);
  const targetSpd = clamp(spd, 240, MAX_LAUNCH_SPEED);
  if (spd > 0.01) {
    ball.vx = (ball.vx / spd) * targetSpd;
    ball.vy = (ball.vy / spd) * targetSpd;
  }
  ball.moving = true;
  return Math.min(1, Math.abs(vn) / 520 + 0.25);
}

export function stepPhysics(
  ball: BallState,
  hole: HoleConfig,
  rawDt: number,
  elapsedSec: number,
  foamMode: boolean
): StepResult {
  const result: StepResult = {
    bounces: [],
    bumperHits: [],
    enteredSand: false,
    waterHazard: false,
    portalTriggered: false,
    lipOut: false,
    sunkNow: false,
  };

  if (ball.sunk) {
    ball.x += (hole.cup.x - ball.x) * 0.25;
    ball.y += (hole.cup.y - ball.y) * 0.25;
    ball.vx = 0;
    ball.vy = 0;
    ball.moving = false;
    return result;
  }

  const dt = Math.min(rawDt, 0.033);
  if (ball.portalCooldown > 0) {
    ball.portalCooldown = Math.max(0, ball.portalCooldown - dt);
  }

  const restitution = foamMode ? FOAM_RESTITUTION : BASE_RESTITUTION;
  const baseFriction = foamMode ? FOAM_FRICTION : BASE_FRICTION;

  // Even if resting, check dynamic moving gates / spinners bumping into the ball
  if (!ball.moving) {
    for (const m of hole.movingRects) {
      const b = getMovingRectBounds(m, elapsedSec);
      const impact = resolveCircleRect(ball, b, restitution, getMovingRectVelocity(m, elapsedSec));
      if (impact > 0.08) result.bounces.push(impact);
    }
    for (const sp of hole.spinners) {
      for (const seg of getSpinnerSegments(sp, elapsedSec)) {
        const impact = resolveCircleSegment(ball, seg, restitution, 175);
        if (impact > 0.08) result.bounces.push(impact);
      }
    }
    return result;
  }

  const subDt = dt / SUBSTEPS;
  const minX = WALL_PAD + BALL_R;
  const maxX = WORLD_W - WALL_PAD - BALL_R;
  const minY = WALL_PAD + BALL_R;
  const maxY = WORLD_H - WALL_PAD - BALL_R;
  let lipOutCooldown = false;

  for (let i = 0; i < SUBSTEPS; i++) {
    const subTime = elapsedSec - dt + (i + 1) * subDt;

    // Ramps
    let onRamp = false;
    for (const ramp of hole.ramps) {
      if (isInsideBox(ball.x, ball.y, ramp)) {
        ball.vx += ramp.ax * subDt;
        ball.vy += ramp.ay * subDt;
        onRamp = true;
      }
    }

    // Sand friction
    let currentlyInSand = false;
    for (const sz of hole.sand) {
      if (isInsideBox(ball.x, ball.y, sz)) {
        currentlyInSand = true;
        break;
      }
    }
    if (currentlyInSand && !ball.inSand) {
      result.enteredSand = true;
    }
    ball.inSand = currentlyInSand;

    // Move
    ball.x += ball.vx * subDt;
    ball.y += ball.vy * subDt;

    // Friction
    const friction = currentlyInSand ? SAND_FRICTION : baseFriction;
    const decay = Math.exp(-friction * subDt);
    ball.vx *= decay;
    ball.vy *= decay;

    // Outer walls
    if (ball.x < minX) {
      ball.x = minX;
      if (ball.vx < 0) {
        result.bounces.push(Math.min(1, Math.abs(ball.vx) / 650));
        ball.vx = -ball.vx * restitution;
      }
    } else if (ball.x > maxX) {
      ball.x = maxX;
      if (ball.vx > 0) {
        result.bounces.push(Math.min(1, Math.abs(ball.vx) / 650));
        ball.vx = -ball.vx * restitution;
      }
    }
    if (ball.y < minY) {
      ball.y = minY;
      if (ball.vy < 0) {
        result.bounces.push(Math.min(1, Math.abs(ball.vy) / 650));
        ball.vy = -ball.vy * restitution;
      }
    } else if (ball.y > maxY) {
      ball.y = maxY;
      if (ball.vy > 0) {
        result.bounces.push(Math.min(1, Math.abs(ball.vy) / 650));
        ball.vy = -ball.vy * restitution;
      }
    }

    // Static rects
    for (const rect of hole.rects) {
      const impact = resolveCircleRect(ball, rect, restitution);
      if (impact > 0.08) result.bounces.push(impact);
    }

    // Moving sliding gates
    for (const m of hole.movingRects) {
      const b = getMovingRectBounds(m, subTime);
      const impact = resolveCircleRect(ball, b, restitution, getMovingRectVelocity(m, subTime));
      if (impact > 0.08) result.bounces.push(impact);
    }

    // Rotating spinners
    for (const sp of hole.spinners) {
      for (const seg of getSpinnerSegments(sp, subTime)) {
        const impact = resolveCircleSegment(ball, seg, restitution, 150);
        if (impact > 0.08) result.bounces.push(impact);
      }
    }

    // Angled banked rails
    for (const seg of hole.segments) {
      const impact = resolveCircleSegment(ball, seg, restitution);
      if (impact > 0.08) result.bounces.push(impact);
    }

    // Brass pinball bumpers
    for (let bi = 0; bi < hole.bumpers.length; bi++) {
      const impact = resolveCircleBumper(ball, hole.bumpers[bi]);
      if (impact > 0) result.bumperHits.push(bi);
    }

    // Portal tunnels
    if (ball.portalCooldown <= 0) {
      for (const p of hole.portals) {
        const dEntry = Math.hypot(ball.x - p.entry.x, ball.y - p.entry.y);
        if (dEntry < p.r) {
          const spd = Math.hypot(ball.vx, ball.vy);
          const dirX = spd > 1 ? ball.vx / spd : 1;
          const dirY = spd > 1 ? ball.vy / spd : 0;
          const exitSpd = clamp(spd * (p.exitBoost ?? 1.05), 240, MAX_LAUNCH_SPEED);
          ball.x = p.exit.x;
          ball.y = p.exit.y;
          ball.vx = dirX * exitSpd;
          ball.vy = dirY * exitSpd;
          ball.portalCooldown = 0.5;
          result.portalTriggered = true;
          break;
        }
      }
    }

    // Water hazards
    for (const wz of hole.water) {
      if (isInsideBox(ball.x, ball.y, wz)) {
        result.waterHazard = true;
        ball.vx = 0;
        ball.vy = 0;
        ball.moving = false;
        return result;
      }
    }

    // Cup check
    const cdx = ball.x - hole.cup.x;
    const cdy = ball.y - hole.cup.y;
    const cDist = Math.hypot(cdx, cdy);
    const speed = Math.hypot(ball.vx, ball.vy);

    if (cDist < CUP_R - 1) {
      if (speed < CUP_CAPTURE_SPEED) {
        ball.sunk = true;
        ball.moving = false;
        ball.vx = 0;
        ball.vy = 0;
        result.sunkNow = true;
        return result;
      } else if (!lipOutCooldown) {
        ball.vx *= 0.65;
        ball.vy *= 0.65;
        const perpX = cDist > 0.01 ? -cdy / cDist : 0;
        const perpY = cDist > 0.01 ? cdx / cDist : 1;
        ball.vx += perpX * 85;
        ball.vy += perpY * 85;
        result.lipOut = true;
        lipOutCooldown = true;
      }
    } else if (cDist < CUP_R + 10 && speed < 175 && speed > 4) {
      const pull = 185 * subDt;
      ball.vx -= (cdx / cDist) * pull;
      ball.vy -= (cdy / cDist) * pull;
    }

    // Stop threshold
    if (speed < (onRamp ? 8 : 14) && !onRamp) {
      ball.vx = 0;
      ball.vy = 0;
      ball.moving = false;
      break;
    }
  }

  return result;
}

export function computeAimPreview(
  ball: Vec2,
  dirX: number,
  dirY: number,
  power01: number,
  hole: HoleConfig
): Vec2[] {
  const points: Vec2[] = [{ x: ball.x, y: ball.y }];
  const maxDist = 90 + power01 * 185;
  const ghost: BallState = {
    x: ball.x,
    y: ball.y,
    vx: dirX * 420,
    vy: dirY * 420,
    moving: true,
    sunk: false,
    portalCooldown: 0,
    inSand: false,
  };

  let traveled = 0;
  let bounced = false;
  const simDt = 0.012;
  const minX = WALL_PAD + BALL_R;
  const maxX = WORLD_W - WALL_PAD - BALL_R;
  const minY = WALL_PAD + BALL_R;
  const maxY = WORLD_H - WALL_PAD - BALL_R;

  for (let i = 0; i < 90 && traveled < maxDist; i++) {
    const prevX = ghost.x;
    const prevY = ghost.y;
    ghost.x += ghost.vx * simDt;
    ghost.y += ghost.vy * simDt;

    let hitWall = false;
    if (ghost.x < minX) {
      ghost.x = minX;
      ghost.vx = -ghost.vx;
      hitWall = true;
    } else if (ghost.x > maxX) {
      ghost.x = maxX;
      ghost.vx = -ghost.vx;
      hitWall = true;
    }
    if (ghost.y < minY) {
      ghost.y = minY;
      ghost.vy = -ghost.vy;
      hitWall = true;
    } else if (ghost.y > maxY) {
      ghost.y = maxY;
      ghost.vy = -ghost.vy;
      hitWall = true;
    }

    for (const rect of hole.rects) {
      if (resolveCircleRect(ghost, rect, 1) > 0) hitWall = true;
    }
    for (const seg of hole.segments) {
      if (resolveCircleSegment(ghost, seg, 1) > 0) hitWall = true;
    }
    for (const b of hole.bumpers) {
      if (resolveCircleBumper(ghost, { ...b, boost: 1 }) > 0) hitWall = true;
    }

    traveled += Math.hypot(ghost.x - prevX, ghost.y - prevY);
    if (i % 2 === 0 || hitWall) points.push({ x: ghost.x, y: ghost.y });
    if (hitWall) {
      if (bounced) break;
      bounced = true;
    }
  }
  return points;
}

export function formatScoreDiff(diff: number): string {
  if (diff === 0) return 'E';
  return diff > 0 ? `+${diff}` : `${diff}`;
}

export function getHoleScoreLabel(strokes: number, par: number): string {
  if (strokes === 1) return 'Hole-in-One!';
  const diff = strokes - par;
  if (diff <= -2) return 'Eagle!';
  if (diff === -1) return 'Birdie!';
  if (diff === 0) return 'Par!';
  if (diff === 1) return 'Bogey';
  if (diff === 2) return 'Double Bogey';
  return `${strokes} Strokes`;
}
