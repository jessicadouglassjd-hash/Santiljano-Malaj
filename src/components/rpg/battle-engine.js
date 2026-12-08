/**
 * Endless bug battle for the title scene.
 *
 * Framework-free: give it an <svg> that uses the scene's coordinate system
 * (viewBox 0 0 480 160, preserveAspectRatio xMidYMax slice) and the sprite
 * data from sprites.json. Bugs spawn at random from either edge in waves that
 * rise and fall, so the fight never plays the same way twice. The hero walks
 * to the nearest bug and fires homing bolts from the staff; every kill closes
 * an issue. Returns a stop() function.
 *
 * Plain JS so the standalone design mockup can inline the same code.
 */

const NS = "http://www.w3.org/2000/svg";
const GROUND = 132;
const HERO_SCALE = 1.1;
const RANGE = 115;

const BUG_NAMES = [
  "null pointer", "off-by-one", "race condition", "memory leak", "flaky test",
  "CORS error", "merge conflict", "undefined is not a function", "N+1 query",
  "deadlock", "timeout", "stack overflow", "stale cache", "infinite loop",
  "type error", "dependency hell", "broken build", "missing await", "404 route",
  "timezone bug", "unhandled promise", "z-index war", "leaky abstraction",
];
const BOSS_NAMES = ["Legacy monolith", "Prod incident", "Friday deploy", "Spaghetti code", "Tech debt"];
const IDLE_LINES = [
  "writing tests", "refactoring...", "git push", "code review", "coffee break",
  "reading docs", "shipping it", "pair programming", "tuning the model", "deploying",
];
const COLORS = [
  ["#ff5a5f", "#b0303a"],
  ["#ff9f43", "#c2620f"],
  ["#5be3b0", "#2a9d78"],
  ["#c58cff", "#7b3fc4"],
  ["#ffd166", "#c99a1e"],
];

const rand = (a, b) => a + Math.random() * (b - a);
const pick = (list) => list[Math.floor(Math.random() * list.length)];

function el(tag, attrs = {}, parent) {
  const node = document.createElementNS(NS, tag);
  for (const k in attrs) node.setAttribute(k, String(attrs[k]));
  if (parent) parent.appendChild(node);
  return node;
}

/** One <path> per colour: a few DOM nodes per sprite instead of hundreds of rects. */
function pixels(rows, palette, ox = 0, oy = 0, parent) {
  const byColor = {};
  rows.forEach((row, y) =>
    [...row].forEach((ch, x) => {
      if (ch !== ".") (byColor[ch] ||= []).push(`M${x + ox} ${y + oy}h1v1h-1z`);
    }),
  );
  const g = el("g", {}, parent);
  for (const ch in byColor) el("path", { d: byColor[ch].join(""), fill: palette[ch] }, g);
  return g;
}

/**
 * @param {SVGSVGElement} svg
 * @param {any} sprites  contents of sprites.json
 * @param {{ squashed?: HTMLElement | null, issue?: HTMLElement | null, still?: boolean }} hud
 */
export function startBattle(svg, sprites, hud = {}) {
  const P = sprites.palette;
  const H = sprites.hero;
  const S = HERO_SCALE;
  const layer = el("g", { class: "battle-layer" }, svg);
  const bugLayer = el("g", {}, layer);
  const heroLayer = el("g", {}, layer);
  const fxLayer = el("g", {}, layer);

  // Visible part of the 480 × 160 scene (the sides crop on narrow screens).
  const view = { x0: 0, x1: 480, k: 2.5 };
  const measure = () => {
    const r = svg.getBoundingClientRect();
    if (!r.width || !r.height) return;
    const k = Math.max(r.width / 480, r.height / 160);
    const w = r.width / k;
    view.k = k;
    view.x0 = (480 - w) / 2;
    view.x1 = view.x0 + w;
  };
  measure();
  const resize = new ResizeObserver(measure);
  resize.observe(svg);

  // ---- Hero --------------------------------------------------------------
  const heroG = el("g", {}, heroLayer);
  const bobG = el("g", {}, heroG);
  pixels(H.body, P, 0, 0, bobG);
  const bodyRows = H.body.length;
  const legs = {
    stand: pixels(H.legs.stand, P, 0, bodyRows, bobG),
    stepA: pixels(H.legs.stepA, P, 0, bodyRows, bobG),
    stepB: pixels(H.legs.stepB, P, 0, bodyRows, bobG),
  };
  const staffG = pixels(H.staff, P, H.staffX, 0, bobG);
  const glow = el("circle", { cx: H.crystal[0], cy: H.crystal[1], r: 4, fill: "#7df9ff", opacity: 0.25 }, staffG);

  const hero = {
    x: 214,
    y: GROUND - H.height * S,
    face: 1,
    walk: 0,
    cast: -1,
    fired: false,
    cool: 0,
    idle: rand(3, 6),
    target: null,
  };
  const heroCx = () => hero.x + 9 * S;

  function crystalWorld(angleDeg) {
    const [hx, hy] = H.hand;
    const [cx, cy] = H.crystal;
    const a = (angleDeg * Math.PI) / 180;
    const lx = hx + (cx - hx) * Math.cos(a) - (cy - hy) * Math.sin(a);
    const ly = hy + (cx - hx) * Math.sin(a) + (cy - hy) * Math.cos(a);
    const wx = hero.face > 0 ? hero.x + lx * S : hero.x + (18 - lx) * S;
    return [wx, hero.y + ly * S];
  }

  function drawHero(t, moving) {
    const flip = hero.face > 0 ? `translate(${hero.x} ${hero.y}) scale(${S})` : `translate(${hero.x + 18 * S} ${hero.y}) scale(${-S} ${S})`;
    heroG.setAttribute("transform", flip);
    const step = Math.floor(hero.walk * 6) % 2;
    legs.stand.style.display = moving ? "none" : "";
    legs.stepA.style.display = moving && step === 0 ? "" : "none";
    legs.stepB.style.display = moving && step === 1 ? "" : "none";
    const bob = moving ? (step ? -1 : 0) : Math.floor(t * 1.6) % 2 ? 0 : 1;
    bobG.setAttribute("transform", `translate(0 ${bob})`);
    const angle = hero.cast >= 0 ? 38 * Math.sin(Math.PI * Math.min(1, hero.cast / 0.36)) : 0;
    staffG.setAttribute("transform", `rotate(${angle.toFixed(1)} ${H.hand[0]} ${H.hand[1]})`);
    glow.setAttribute("r", String(hero.cast >= 0 ? 7 : 3.5 + Math.sin(t * 4)));
    glow.setAttribute("opacity", hero.cast >= 0 ? "0.5" : "0.22");
  }

  // ---- Floating text, particles, bolts ------------------------------------
  const texts = [];
  function say(x, y, lines, color = "#ffffff", life = 1.6) {
    const g = el("g", {}, fxLayer);
    // Keep text near 12px on screen whatever the scene's scale.
    const size = Math.max(4.5, 12 / view.k);
    const w = Math.max(...lines.map((l) => l.length)) * size;
    const left = Math.min(Math.max(x - w / 2, view.x0 + 3), view.x1 - w - 3);
    const block = lines.length * size * 1.5;
    // Stack above any label still floating in the same spot.
    let top = y;
    for (let pass = 0; pass < 3; pass++)
      for (const t of texts) {
        const ty = t.top + t.y;
        const overlapX = left < t.left + t.w && t.left < left + w;
        if (overlapX && top < ty + t.block && ty < top + block) top = ty - block - 1;
      }
    lines.forEach((line, i) => {
      const node = el("text", { x: left, y: top + i * size * 1.5, class: "bt", "font-size": size, fill: i === 0 ? color : "#ffd166" }, g);
      node.textContent = line;
    });
    texts.push({ g, y: 0, life, max: life, left, w, top: top - size, block });
  }

  const sparks = [];
  function burst(x, y, colors, n = 12, speed = 50) {
    for (let i = 0; i < n; i++) {
      const a = rand(0, Math.PI * 2);
      const v = rand(speed * 0.4, speed);
      const node = el("rect", { width: 2, height: 2, fill: pick(colors) }, fxLayer);
      sparks.push({ node, x, y, vx: Math.cos(a) * v, vy: Math.sin(a) * v - 30, life: rand(0.4, 0.8) });
    }
  }

  const bolts = [];
  function fire(target) {
    const [x, y] = crystalWorld(0);
    const g = el("g", {}, fxLayer);
    el("rect", { x: -2.5, y: -2.5, width: 5, height: 5, fill: "#7df9ff", opacity: 0.5 }, g);
    el("rect", { x: -1.5, y: -1.5, width: 3, height: 3, fill: "#e0feff" }, g);
    bolts.push({ g, x, y, target, trail: 0 });
    burst(x, y, ["#7df9ff", "#e0feff"], 5, 30);
  }

  // ---- Bugs ---------------------------------------------------------------
  const bugs = [];
  let issue = 1200 + Math.floor(Math.random() * 300);
  let squashed = 0;
  let bossAlive = false;

  function spawn() {
    const fromLeft = Math.random() < 0.45;
    const roll = Math.random();
    const boss = !bossAlive && squashed >= 6 && roll < 0.08;
    const kind = boss ? "boss" : roll < 0.35 ? "moth" : "beetle";
    const big = kind === "beetle" && Math.random() < 0.2;
    const [a, a2] = boss ? ["#ff3d6e", "#9b1d45"] : pick(COLORS);
    const scale = boss ? 3.2 : big ? 2.2 : kind === "moth" ? 1.6 : 1.55;
    const w = (kind === "moth" ? sprites.moth.width : sprites.beetle.width) * scale;
    const h = (kind === "moth" ? sprites.moth.height : sprites.beetle.height) * scale;
    const g = el("g", { style: `--a:${a};--a2:${a2}` }, bugLayer);
    const inner = el("g", {}, g);
    const frames =
      kind === "moth"
        ? sprites.moth.frames.map((f) => pixels(f, P, 0, 0, inner))
        : sprites.beetle.legs.map((l) => {
            const fg = el("g", {}, inner);
            pixels(sprites.beetle.body, P, 0, 0, fg);
            pixels([l], P, 0, sprites.beetle.body.length, fg);
            return fg;
          });
    const bug = {
      kind,
      g,
      inner,
      frames,
      w,
      h,
      scale,
      dir: fromLeft ? 1 : -1,
      x: fromLeft ? view.x0 - w - 2 : view.x1 + 2,
      baseY: kind === "moth" ? rand(52, 92) : GROUND - h,
      y: 0,
      speed: boss ? rand(7, 10) : kind === "moth" ? rand(20, 32) : rand(12, 24),
      hp: boss ? 5 : big ? 2 : 1,
      maxHp: boss ? 5 : big ? 2 : 1,
      name: boss ? pick(BOSS_NAMES) : pick(BUG_NAMES),
      colors: [a, a2, "#ffffff"],
      t: rand(0, 10),
      flash: 0,
      bar: null,
    };
    if (boss) {
      bossAlive = true;
      const bar = el("g", {}, g);
      const label = el("text", { x: 0, y: -10, class: "bt", "font-size": Math.max(4.5, 11 / view.k), fill: "#ff3d6e" }, bar);
      label.textContent = bug.name;
      el("rect", { x: 0, y: -6, width: w, height: 3, fill: "#1a1020" }, bar);
      bug.bar = el("rect", { x: 0, y: -6, width: w, height: 3, fill: "#ff3d6e" }, bar);
    }
    bug.y = bug.baseY;
    bugs.push(bug);
  }

  function kill(bug) {
    const cx = bug.x + bug.w / 2;
    const cy = bug.y + bug.h / 2;
    burst(cx, cy, bug.colors, bug.kind === "boss" ? 30 : 12, bug.kind === "boss" ? 80 : 50);
    issue += 1 + Math.floor(Math.random() * 4);
    squashed++;
    say(cx, bug.y - 6, [bug.kind === "boss" ? `${bug.name} defeated` : bug.name, `fixed #${issue}`], "#ffffff");
    if (bug.kind === "boss") bossAlive = false;
    if (squashed % 10 === 0) {
      say(heroCx(), hero.y - 16, ["LEVEL UP!"], "#ffd166", 2);
      burst(heroCx(), hero.y + 10, ["#ffd166", "#ffffff", "#7df9ff"], 24, 70);
    }
    if (hud.squashed) hud.squashed.textContent = String(squashed).padStart(4, "0");
    if (hud.issue) hud.issue.textContent = `#${issue}`;
    bug.g.remove();
    bugs.splice(bugs.indexOf(bug), 1);
    for (const b of bolts) if (b.target === bug) b.target = null;
    if (hero.target === bug) hero.target = null;
  }

  // ---- Loop ---------------------------------------------------------------
  let time = 0;
  let nextSpawn = 1.2;

  function update(dt) {
    time += dt;

    // Waves: spawn pressure drifts on two incommensurate sines, so rushes and
    // lulls never line up the same way twice.
    nextSpawn -= dt;
    const pressure = 0.55 + 0.3 * Math.sin(time / 9) + 0.15 * Math.sin(time / 3.7);
    if (nextSpawn <= 0 && bugs.length < 7) {
      spawn();
      nextSpawn = rand(0.6, 2.2) / Math.max(0.25, pressure);
    }

    // Hero brain: nearest bug wins.
    let target = null;
    let best = Infinity;
    for (const b of bugs) {
      const d = Math.abs(b.x + b.w / 2 - heroCx());
      const onScreen = b.x + b.w > view.x0 && b.x < view.x1;
      if (onScreen && d < best) {
        best = d;
        target = b;
      }
    }
    hero.target = target;
    let moving = false;
    hero.cool -= dt;

    if (hero.cast >= 0) {
      hero.cast += dt;
      if (!hero.fired && hero.cast > 0.14) {
        hero.fired = true;
        if (hero.target) fire(hero.target);
      }
      if (hero.cast > 0.36) hero.cast = -1;
    } else if (target) {
      const tx = target.x + target.w / 2;
      hero.face = tx >= heroCx() ? 1 : -1;
      if (best > RANGE * (0.7 + 0.3 * Math.sin(time))) {
        hero.x += hero.face * 36 * dt;
        moving = true;
      } else if (hero.cool <= 0) {
        hero.cast = 0;
        hero.fired = false;
        hero.cool = rand(0.45, 0.8);
      }
    } else {
      const home = (view.x0 + view.x1) / 2 - 12 * S;
      if (Math.abs(home - hero.x) > 4) {
        hero.face = home > hero.x ? 1 : -1;
        hero.x += hero.face * 26 * dt;
        moving = true;
      } else {
        hero.idle -= dt;
        if (hero.idle <= 0) {
          say(heroCx(), hero.y - 8, [pick(IDLE_LINES)], "#c9bcdc", 1.8);
          hero.idle = rand(4, 8);
        }
      }
    }
    hero.x = Math.min(Math.max(hero.x, view.x0 + 4), view.x1 - H.width * S - 4);
    if (moving) hero.walk += dt;

    // Bugs advance until they reach the hero, then wait to be fixed.
    for (const b of bugs) {
      b.t += dt;
      const front = b.dir > 0 ? b.x + b.w : b.x;
      const gap = b.dir > 0 ? heroCx() - 9 * S - 2 - front : front - (heroCx() + 12 * S);
      if (gap > 0) b.x += b.dir * Math.min(b.speed * dt, gap);
      if (b.kind === "moth") b.y = b.baseY + Math.sin(b.t * 4) * 6;
      const frame = Math.floor(b.t * (b.kind === "moth" ? 10 : 7)) % b.frames.length;
      b.frames.forEach((f, i) => (f.style.display = i === frame ? "" : "none"));
      // Sprites face left; flip when walking right.
      const flip = b.dir > 0 ? `translate(${b.w} 0) scale(${-b.scale} ${b.scale})` : `scale(${b.scale})`;
      b.inner.setAttribute("transform", flip);
      b.g.setAttribute("transform", `translate(${b.x.toFixed(1)} ${b.y.toFixed(1)})`);
      b.flash -= dt;
      b.g.style.opacity = b.flash > 0 ? "0.35" : "1";
    }

    // Bolts home in on their target.
    for (let i = bolts.length - 1; i >= 0; i--) {
      const bolt = bolts[i];
      const t = bolt.target;
      if (!t) {
        burst(bolt.x, bolt.y, ["#7df9ff"], 4, 20);
        bolt.g.remove();
        bolts.splice(i, 1);
        continue;
      }
      const tx = t.x + t.w / 2;
      const ty = t.y + t.h / 2;
      const dx = tx - bolt.x;
      const dy = ty - bolt.y;
      const d = Math.hypot(dx, dy);
      if (d < 5) {
        t.hp--;
        t.flash = 0.12;
        if (t.bar) t.bar.setAttribute("width", String(Math.max(0, (t.hp / t.maxHp) * t.w)));
        burst(bolt.x, bolt.y, ["#7df9ff", "#ffffff"], 6, 35);
        bolt.g.remove();
        bolts.splice(i, 1);
        if (t.hp <= 0) kill(t);
        continue;
      }
      bolt.x += (dx / d) * 230 * dt;
      bolt.y += (dy / d) * 230 * dt;
      bolt.trail -= dt;
      if (bolt.trail <= 0) {
        bolt.trail = 0.03;
        const node = el("rect", { width: 2, height: 2, fill: "#7df9ff" }, fxLayer);
        sparks.push({ node, x: bolt.x, y: bolt.y, vx: 0, vy: 0, life: 0.25 });
      }
      bolt.g.setAttribute("transform", `translate(${bolt.x.toFixed(1)} ${bolt.y.toFixed(1)})`);
    }

    for (let i = sparks.length - 1; i >= 0; i--) {
      const s = sparks[i];
      s.life -= dt;
      if (s.life <= 0) {
        s.node.remove();
        sparks.splice(i, 1);
        continue;
      }
      s.vy += 120 * dt;
      s.x += s.vx * dt;
      s.y += s.vy * dt;
      s.node.setAttribute("x", (Math.round(s.x)).toString());
      s.node.setAttribute("y", (Math.round(s.y)).toString());
      s.node.setAttribute("opacity", Math.min(1, s.life * 3).toFixed(2));
    }

    for (let i = texts.length - 1; i >= 0; i--) {
      const tx = texts[i];
      tx.life -= dt;
      if (tx.life <= 0) {
        tx.g.remove();
        texts.splice(i, 1);
        continue;
      }
      tx.y -= 9 * dt;
      tx.g.setAttribute("transform", `translate(0 ${Math.round(tx.y)})`);
      tx.g.setAttribute("opacity", Math.min(1, (tx.life / tx.max) * 3).toFixed(2));
    }

    drawHero(time, moving);
  }

  if (hud.still) {
    drawHero(0, false);
    return () => {
      resize.disconnect();
      layer.remove();
    };
  }

  let frame = 0;
  let last = 0;
  let running = false;
  const loop = (now) => {
    const dt = Math.min(0.05, (now - last) / 1000 || 0);
    last = now;
    update(dt);
    frame = requestAnimationFrame(loop);
  };
  const play = () => {
    if (running) return;
    running = true;
    last = performance.now();
    frame = requestAnimationFrame(loop);
  };
  const pause = () => {
    running = false;
    cancelAnimationFrame(frame);
  };
  const seen = new IntersectionObserver(([e]) => (e.isIntersecting ? play() : pause()));
  seen.observe(svg);
  drawHero(0, false);

  return () => {
    pause();
    seen.disconnect();
    resize.disconnect();
    layer.remove();
  };
}
