export const WORLD_W = 800;
export const WORLD_H = 440;
export const WALL_PAD = 32;
export const BALL_R = 10;
export const CUP_R = 17;
export const MAX_PULL = 175;
export const MAX_LAUNCH_SPEED = 980;
export const MIN_PULL_TO_SHOOT = 12;

const RESTITUTION = 0.78;
const FRICTION_RATE = 1.55;
const SUBSTEPS = 6;
const CUP_CAPTURE_SPEED = 460;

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

export interface HoleConfig {
  id: number;
  name: string;
  par: number;
  subtitle: string;
  tee: Vec2;
  cup: Vec2;
  rects: RectObstacle[];
  segments: SegmentObstacle[];
  ramps: RampZone[];
}

export interface BallState {
  x: number;
  y: number;
  vx: number;
  vy: number;
  moving: boolean;
  sunk: boolean;
}

export interface StepResult {
  bounces: number[]; // normalized speeds 0..1 for audio
  lipOut: boolean;
  sunkNow: boolean;
}

export const GAME_HOLES: HoleConfig[] = [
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
    segments: [
      { x1: 704, y1: 32, x2: 768, y2: 96, thickness: 14 },
      { x1: 768, y1: 344, x2: 704, y2: 408, thickness: 14 },
    ],
    ramps: [],
  },
  {
    id: 2,
    name: 'Fairway Ramp & Bank',
    par: 3,
    subtitle: 'Beat the slope and bank off the top-right corner for glory.',
    tee: { x: 115, y: 318 },
    cup: { x: 660, y: 128 },
    rects: [
      { x: 325, y: 174, w: 32, h: 234 },
      { x: 470, y: 215, w: 110, h: 32 },
    ],
    segments: [
      { x1: 690, y1: 32, x2: 768, y2: 110, thickness: 14 },
      { x1: 32, y1: 348, x2: 92, y2: 408, thickness: 14 },
    ],
    ramps: [
      { x: 205, y: 52, w: 96, h: 116, ax: -210, ay: 0, direction: 'left' },
      { x: 365, y: 52, w: 88, h: 116, ax: 170, ay: 0, direction: 'right' },
    ],
  },
  {
    id: 3,
    name: 'Sudden-Death Finale',
    par: 3,
    subtitle: 'Top boost lane or bottom precision gate — break the tie!',
    tee: { x: 110, y: 220 },
    cup: { x: 678, y: 220 },
    rects: [
      { x: 330, y: 152, w: 115, h: 136 },
      { x: 374, y: 344, w: 28, h: 64 },
    ],
    segments: [
      { x1: 700, y1: 32, x2: 768, y2: 100, thickness: 14 },
      { x1: 768, y1: 340, x2: 700, y2: 408, thickness: 14 },
    ],
    ramps: [{ x: 330, y: 46, w: 115, h: 92, ax: 155, ay: 0, direction: 'right' }],
  },
];

export const TOTAL_PAR = GAME_HOLES.reduce((sum, h) => sum + h.par, 0);

export function createBallAtTee(hole: HoleConfig): BallState {
  return {
    x: hole.tee.x,
    y: hole.tee.y,
    vx: 0,
    vy: 0,
    moving: false,
    sunk: false,
  };
}

function clamp(v: number, min: number, max: number): number {
  return v < min ? min : v > max ? max : v;
}

function resolveCircleRect(ball: BallState, rect: RectObstacle): number {
  const closestX = clamp(ball.x, rect.x, rect.x + rect.w);
  const closestY = clamp(ball.y, rect.y, rect.y + rect.h);
  let dx = ball.x - closestX;
  let dy = ball.y - closestY;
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
    // Ball center inside rect fallback: push out nearest edge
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

  const vn = ball.vx * nx + ball.vy * ny;
  if (vn < 0) {
    ball.vx -= (1 + RESTITUTION) * vn * nx;
    ball.vy -= (1 + RESTITUTION) * vn * ny;
    return Math.min(1, Math.abs(vn) / 650);
  }
  return 0;
}

function resolveCircleSegment(ball: BallState, seg: SegmentObstacle): number {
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
    ball.vx -= (1 + RESTITUTION) * vn * nx;
    ball.vy -= (1 + RESTITUTION) * vn * ny;
    return Math.min(1, Math.abs(vn) / 650);
  }
  return 0;
}

function isInRamp(x: number, y: number, ramp: RampZone): boolean {
  return x >= ramp.x && x <= ramp.x + ramp.w && y >= ramp.y && y <= ramp.y + ramp.h;
}

export function stepPhysics(ball: BallState, hole: HoleConfig, rawDt: number): StepResult {
  const result: StepResult = { bounces: [], lipOut: false, sunkNow: false };

  if (ball.sunk) {
    // Smoothly settle ball to cup center
    ball.x += (hole.cup.x - ball.x) * 0.25;
    ball.y += (hole.cup.y - ball.y) * 0.25;
    ball.vx = 0;
    ball.vy = 0;
    ball.moving = false;
    return result;
  }

  if (!ball.moving) return result;

  const dt = Math.min(rawDt, 0.033);
  const subDt = dt / SUBSTEPS;

  const minX = WALL_PAD + BALL_R;
  const maxX = WORLD_W - WALL_PAD - BALL_R;
  const minY = WALL_PAD + BALL_R;
  const maxY = WORLD_H - WALL_PAD - BALL_R;

  let lipOutCooldown = false;

  for (let i = 0; i < SUBSTEPS; i++) {
    // Apply ramp acceleration
    let onRamp = false;
    for (const ramp of hole.ramps) {
      if (isInRamp(ball.x, ball.y, ramp)) {
        ball.vx += ramp.ax * subDt;
        ball.vy += ramp.ay * subDt;
        onRamp = true;
      }
    }

    // Move
    ball.x += ball.vx * subDt;
    ball.y += ball.vy * subDt;

    // Exponential turf friction
    const decay = Math.exp(-FRICTION_RATE * subDt);
    ball.vx *= decay;
    ball.vy *= decay;

    // Outer walls
    if (ball.x < minX) {
      ball.x = minX;
      if (ball.vx < 0) {
        result.bounces.push(Math.min(1, Math.abs(ball.vx) / 650));
        ball.vx = -ball.vx * RESTITUTION;
      }
    } else if (ball.x > maxX) {
      ball.x = maxX;
      if (ball.vx > 0) {
        result.bounces.push(Math.min(1, Math.abs(ball.vx) / 650));
        ball.vx = -ball.vx * RESTITUTION;
      }
    }
    if (ball.y < minY) {
      ball.y = minY;
      if (ball.vy < 0) {
        result.bounces.push(Math.min(1, Math.abs(ball.vy) / 650));
        ball.vy = -ball.vy * RESTITUTION;
      }
    } else if (ball.y > maxY) {
      ball.y = maxY;
      if (ball.vy > 0) {
        result.bounces.push(Math.min(1, Math.abs(ball.vy) / 650));
        ball.vy = -ball.vy * RESTITUTION;
      }
    }

    // Rect obstacles
    for (const rect of hole.rects) {
      const impact = resolveCircleRect(ball, rect);
      if (impact > 0.08) result.bounces.push(impact);
    }

    // Angled banked rails
    for (const seg of hole.segments) {
      const impact = resolveCircleSegment(ball, seg);
      if (impact > 0.08) result.bounces.push(impact);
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
        // Realistic rim lip-out deflection when hit too hard
        ball.vx *= 0.65;
        ball.vy *= 0.65;
        const perpX = cDist > 0.01 ? -cdy / cDist : 0;
        const perpY = cDist > 0.01 ? cdx / cDist : 1;
        ball.vx += perpX * 85;
        ball.vy += perpY * 85;
        result.lipOut = true;
        lipOutCooldown = true;
      }
    } else if (cDist < CUP_R + 10 && speed < 170 && speed > 4) {
      // Subtle cup-rim gravity pull when rolling gently past the lip
      const pull = 180 * subDt;
      ball.vx -= (cdx / cDist) * pull;
      ball.vy -= (cdy / cDist) * pull;
    }

    // Stop threshold
    const stopSpeed = onRamp ? 8 : 14;
    if (speed < stopSpeed && !onRamp) {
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
      if (resolveCircleRect(ghost, rect) > 0) hitWall = true;
    }
    for (const seg of hole.segments) {
      if (resolveCircleSegment(ghost, seg) > 0) hitWall = true;
    }

    traveled += Math.hypot(ghost.x - prevX, ghost.y - prevY);
    if (i % 2 === 0 || hitWall) {
      points.push({ x: ghost.x, y: ghost.y });
    }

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
