// check: frames 0,120,360
import { Composition, registerRoot, useGameState, type Playtest } from "raea";

const W = 1920, H = 1080;
const GRAV = 1.2, JUMP = -18, SPEED = 6, TILE = 60;

type Rect = { x: number; y: number; w: number; h: number };
type Enemy = { x: number; y: number; vx: number; alive: boolean };
type Gem = { x: number; y: number; taken: boolean };
type State = {
  px: number; py: number; vx: number; vy: number; onGround: boolean;
  gems: number; lives: number; level: number; score: number;
  enemies: Enemy[]; gemsList: Gem[]; platforms: Rect[];
  won: boolean; dead: boolean; respawnTimer: number;
};

const platforms: Rect[] = [
  { x: 0, y: H - 60, w: W, h: 60 },
  { x: 200, y: H - 200, w: 180, h: 20 },
  { x: 450, y: H - 320, w: 160, h: 20 },
  { x: 700, y: H - 220, w: 200, h: 20 },
  { x: 950, y: H - 400, w: 180, h: 20 },
  { x: 1200, y: H - 260, w: 220, h: 20 },
  { x: 1500, y: H - 360, w: 180, h: 20 },
];
const gemsList: Gem[] = [
  { x: 260, y: H - 240, taken: false },
  { x: 500, y: H - 360, taken: false },
  { x: 760, y: H - 260, taken: false },
  { x: 1010, y: H - 440, taken: false },
  { x: 1280, y: H - 300, taken: false },
  { x: 1560, y: H - 400, taken: false },
];
const enemies: Enemy[] = [
  { x: 300, y: H - 90, vx: 2, alive: true },
  { x: 750, y: H - 250, vx: -2, alive: true },
  { x: 1100, y: H - 90, vx: 3, alive: true },
  { x: 1400, y: H - 290, vx: -2, alive: true },
];

const initial: State = {
  px: 80, py: H - 120, vx: 0, vy: 0, onGround: true,
  gems: 0, lives: 3, level: 1, score: 0,
  enemies: enemies.map(e => ({ ...e })),
  gemsList: gemsList.map(g => ({ ...g })),
  platforms: platforms.map(p => ({ ...p })),
  won: false, dead: false, respawnTimer: 0,
};

function step(s: State, input: { keys: string[] }): State {
  if (s.won) return s;
  let st = { ...s, enemies: s.enemies.map(e => ({ ...e })), gemsList: s.gemsList.map(g => ({ ...g })) };

  if (st.dead) {
    st.respawnTimer -= 1;
    if (st.respawnTimer <= 0) {
      st.dead = false;
      st.px = 80; st.py = H - 120; st.vx = 0; st.vy = 0;
    }
    return st;
  }

  const left = input.keys.includes("ArrowLeft");
  const right = input.keys.includes("ArrowRight");
  const jump = input.keys.includes("ArrowUp") || input.keys.includes("Space");

  // autopilot when no input
  const auto = !left && !right && !jump;
  if (auto) {
    // walk toward nearest uncollected gem
    const target = st.gemsList.find(g => !g.taken);
    if (target) {
      if (target.x > st.px + 20) { st.vx = SPEED * 0.6; }
      else if (target.x < st.px - 20) { st.vx = -SPEED * 0.6; }
      else { st.vx = 0; }
      if (st.onGround && target.y < st.py - 40 && Math.abs(target.x - st.px) < 120) { st.vy = JUMP; st.onGround = false; }
    } else {
      st.vx = 0;
    }
  } else {
    st.vx = (right ? SPEED : 0) - (left ? SPEED : 0);
    if (jump && st.onGround) { st.vy = JUMP; st.onGround = false; }
  }

  // gravity
  st.vy += GRAV;
  st.px += st.vx;
  st.py += st.vy;

  // platform collision
  st.onGround = false;
  for (const p of st.platforms) {
    if (st.px + 20 > p.x && st.px - 20 < p.x + p.w && st.py + 24 > p.y && st.py + 24 < p.y + p.h + 16 && st.vy >= 0) {
      st.py = p.y - 24; st.vy = 0; st.onGround = true;
    }
  }
  // bounds
  if (st.px < 20) st.px = 20;
  if (st.px > W - 20) st.px = W - 20;
  if (st.py > H + 100) { st.dead = true; st.lives -= 1; st.respawnTimer = 60; }

  // gems
  for (const g of st.gemsList) {
    if (!g.taken && Math.hypot(g.x - st.px, g.y - st.py) < 30) {
      g.taken = true; st.gems += 1; st.score += 100;
    }
  }
  if (st.gems >= st.gemsList.length) st.won = true;

  // enemies
  for (const e of st.enemies) {
    if (!e.alive) continue;
    e.x += e.vx;
    if (e.x < 60 || e.x > W - 60) e.vx = -e.vx;
    if (Math.hypot(e.x - st.px, e.y - st.py) < 30) {
      st.dead = true; st.lives -= 1; st.respawnTimer = 60;
    }
  }

  if (st.lives <= 0) st.won = false;

  return st;
}

function Dave() {
  const g = useGameState(initial, step);
  return (
    <div style={{ width: W, height: H, position: "relative", background: "linear-gradient(#0b1a3a,#2a1a4e,#1a0a2e)", overflow: "hidden" }}>
      {/* sky gradient stars */}
      {Array.from({ length: 60 }).map((_, i) => (
        <div key={i} style={{ position: "absolute", left: (i * 137) % W, top: (i * 71) % (H / 2), width: 2, height: 2, background: "#fff", opacity: 0.7, borderRadius: 1 }} />
      ))}
      {/* distant mountains */}
      <svg style={{ position: "absolute", bottom: 60, left: 0, width: W, height: 260 }} viewBox={`0 0 ${W} 260`} preserveAspectRatio="none">
        <polygon points={`0,260 0,120 200,60 400,140 600,40 800,120 1000,50 1200,130 1400,70 1600,150 1800,60 1920,120 1920,260`} fill="#1a0f2e" />
        <polygon points={`0,260 0,180 150,120 350,190 550,110 750,180 950,100 1150,170 1350,110 1550,180 1750,120 1920,180 1920,260`} fill="#2a1a3e" opacity="0.7" />
      </svg>
      {/* castle */}
      <div style={{ position: "absolute", bottom: 60, left: W / 2 - 120, width: 240, height: 180, background: "#3a2a4e", border: "3px solid #6a4a8e" }}>
        <div style={{ position: "absolute", top: -40, left: 20, width: 40, height: 40, background: "#3a2a4e", border: "3px solid #6a4a8e" }} />
        <div style={{ position: "absolute", top: -40, right: 20, width: 40, height: 40, background: "#3a2a4e", border: "3px solid #6a4a8e" }} />
      </div>
      {/* platforms (stone) */}
      {g.platforms.map((p, i) => (
        <div key={i} style={{ position: "absolute", left: p.x, top: p.y, width: p.w, height: p.h, background: "linear-gradient(#6a5a4a,#3a2a1a)", border: "2px solid #8a7a5a", borderRadius: 6, boxShadow: "0 4px 8px #0008" }} />
      ))}
      {/* gems (crystals) */}
      {g.gemsList.map((gm, i) => !gm.taken && (
        <svg key={i} style={{ position: "absolute", left: gm.x - 14, top: gm.y - 14, width: 28, height: 28 }} viewBox="0 0 28 28">
          <polygon points="14,2 26,10 22,26 6,26 2,10" fill="#6cf" stroke="#fff" strokeWidth="1" />
          <polygon points="14,2 20,10 14,14 8,10" fill="#adf" />
        </svg>
      ))}
      {/* enemies (goblins) */}
      {g.enemies.map((e, i) => e.alive && (
        <svg key={i} style={{ position: "absolute", left: e.x - 20, top: e.y - 24, width: 40, height: 48 }} viewBox="0 0 40 48">
          <ellipse cx="20" cy="30" rx="14" ry="16" fill="#4a8a3a" />
          <circle cx="20" cy="14" r="10" fill="#5aaa4a" />
          <circle cx="16" cy="12" r="2" fill="#ff0" />
          <circle cx="24" cy="12" r="2" fill="#ff0" />
          <polygon points="12,4 8,0 14,6" fill="#3a6a2a" />
          <polygon points="28,4 32,0 26,6" fill="#3a6a2a" />
        </svg>
      ))}
      {/* player (knight) */}
      <svg style={{ position: "absolute", left: g.px - 24, top: g.py - 30, width: 48, height: 60 }} viewBox="0 0 48 60">
        <rect x="12" y="24" width="24" height="28" rx="4" fill="#8899cc" stroke="#fff" strokeWidth="1" />
        <circle cx="24" cy="16" r="12" fill="#ddccaa" stroke="#fff" strokeWidth="1" />
        <rect x="20" y="4" width="8" height="10" fill="#aa8866" />
        <circle cx="20" cy="15" r="2" fill="#222" />
        <circle cx="28" cy="15" r="2" fill="#222" />
        <rect x="6" y="28" width="6" height="20" fill="#aa8866" />
        <rect x="36" y="28" width="6" height="20" fill="#aa8866" />
      </svg>
      {/* HUD */}
      <div style={{ position: "absolute", top: 130, left: 70, color: "#fff", fontSize: 24, fontFamily: "sans-serif", textShadow: "2px 2px 4px #000" }}>Score: {g.score}  Gems: {g.gems}/{g.gemsList.length}  Lives: {g.lives}</div>
      <div style={{ position: "absolute", top: 130, right: 70, color: "#fff", fontSize: 24, fontFamily: "sans-serif", textShadow: "2px 2px 4px #000" }}>Level {g.level}</div>
      {g.won && <div style={{ position: "absolute", inset: 0, display: "flex", alignItems: "center", justifyContent: "center", color: "#ff0", fontSize: 64, fontFamily: "sans-serif", textShadow: "4px 4px 8px #000" }}>VICTORY!</div>}
      {g.lives <= 0 && <div style={{ position: "absolute", inset: 0, display: "flex", alignItems: "center", justifyContent: "center", color: "#f44", fontSize: 64, fontFamily: "sans-serif", textShadow: "4px 4px 8px #000" }}>GAME OVER</div>}
    </div>
  );
}

export const playtest: Playtest<State> = {
  initial,
  step,
  actions: [[], ["ArrowRight"], ["ArrowUp"]],
  observe: (s) => ({ p: [s.px, s.py], gems: s.gems, lives: s.lives }),
  progress: (s) => Math.min(1, s.gems / Math.max(1, s.gemsList.length)),
  outcome: (s) => (s.won ? "won" : s.lives <= 0 ? "lost" : null),
};

registerRoot(() => <Composition id="dave" width={W} height={H} fps={60} durationInFrames={600} component={Dave} />);
