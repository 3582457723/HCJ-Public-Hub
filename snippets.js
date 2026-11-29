const digitalEarth = {
  id: "digital-earth",
  title: "Digital Earth",
  description: "細かな陸地タイルがほのかに明滅する、6 FPSのデジタル地球。",
  category: "animation",
  html: `<canvas class="digital-earth" role="img" aria-label="デジタルの光で描かれた地球" lang="ja"></canvas>`,
  css: `.digital-earth {
  display: block;
  width: 100%;
  height: 100vh;
  background:
    linear-gradient(#63d4f410 1px, transparent 1px) center / 24px 24px,
    linear-gradient(90deg, #63d4f410 1px, transparent 1px) center / 24px 24px,
    radial-gradient(ellipse at 50% 48%, #112d42, #071323 65%, #050a13);
}`,
  js: `const canvas = document.querySelector(".digital-earth");
const context = canvas.getContext("2d");
const reducedMotion = matchMedia("(prefers-reduced-motion: reduce)");

// Natural Earth 1:110m land polygons, public domain (naturalearthdata.com).
// The 2.5° grid starts at 87.5°N, 180°W. Each hex digit covers four samples.
const land = [
  "000000000000000000000000000000000000",
  "000000000000000000000000000000000000",
  "0000000003ff03ff00000000000000000000",
  "000000003ff3ffff8000e000000300000000",
  "000000400787ffff80034000000020000000",
  "0000001cbf807fff00000001801ffc00d800",
  "000003fce7401fff000000060e7ffff0e000",
  "01fe0c3f33f81ffe000078001fffffffff00",
  "c1fffffffb1e1fe00003ffafffffffffffff",
  "a3fffffffe7c0f01e0079d7fffffffffffff",
  "03fffffff1440e00001f7ffffffffffffffe",
  "01e8ffffe03a0000001f0ffffffffffffc60",
  "00501fffe03f0000030e7fffffffffff01c0",
  "01000fffff7f800007007ffffffffffe0180",
  "000007ffff7fc00005bfffffffffffffc100",
  "000005fffffc4000007fffffffffffffc000",
  "000000fffff6200001ffffffffffffff4000",
  "000001ffffff000000fbf3e7fffffffe4000",
  "000001fffff0000007c4f073fffffff8c000",
  "000001ffffe000000780dff3ffffff708000",
  "000001ffffc0000007025ff3ffffff108000",
  "000000ffffc0000003f825ffffffff170000",
  "0000003fff00000007fc43ffffffff800000",
  "0000003ffb00000007fffff7ffffff800000",
  "0000001fc10000001ffffdf3ffffff800000",
  "00000007800000001ffffdfa1fffff000000",
  "00000003808000003ffffeff0ffffc000000",
  "00000003cc6000003ffffe7f03e3e8000000",
  "00000000f80000003fffff7e03c3e0000000",
  "000000001e0000003fffffb80380f0000000",
  "00000000020000003fffffc00380f0200000",
  "00000000023f00001ffffff8010020000000",
  "00000000007f80001ffffff0008080600000",
  "00000000003ff000051ffff0000143000000",
  "00000000007ff000000fffe00000c7000000",
  "0000000000fff000000fffc00000ce800000",
  "00000000007ffe00000fff80000066818000",
  "0000000000ffffc00007ff00000020c1e000",
  "00000000007fffe00003ff0000001c00e000",
  "00000000007fffc00003ff00000000800800",
  "00000000003fff800003ff80000000064000",
  "00000000003fff800007ff980000003e6000",
  "00000000000fff800007ff300000007f6000",
  "00000000000fff000003fc30000000fff000",
  "00000000000fff000003fe30000003fff800",
  "00000000000ff8000003fc20000003fffc00",
  "00000000000ff8000001fc00000003fffc00",
  "00000000000ff0000001f800000003fffc00",
  "00000000000ff0000000f000000001e3f800",
  "00000000000f80000000000000000101f800",
  "00000000001fc00000000000000000007002",
  "00000000001f000000000000000000000002",
  "00000000001e000000000000000000001004",
  "00000000001c000000000000000000000018",
  "00000000001c000000000000000000000000",
  "000000000038000000000000000000000000",
  "000000000018000000000000000000000000",
  "00000000000c000000000000000000000000",
  "000000000000000000000000000000000000",
  "000000000000000000000000000000000000",
  "000000000000000000000000000000000000",
  "000000000001000000000000000000000000",
  "00000000000400000000000f807fffffe000",
  "00000000000e000000018ffff3ffffffff00",
  "00000000000300001ffffffffffffffffff8",
  "00007ffafffe00003fffffffffffffffffe0",
  "007fffffffe0000fffffffffffffffffffc0",
  "0003ffffffc08e07ffffffffffffffffff80",
  "001fffffffff9fffffffffffffffffffffc0",
  "fe01ffffffffffffffffffffffffffffffff",
  "ffffffffffffffffffffffffffffffffffff",
];

const radians = Math.PI / 180;
const turn = Math.PI * 2;
const tiltSin = Math.sin(13 * radians);
const tiltCos = Math.cos(13 * radians);
const frameDuration = 1000 / 6;
const timeOrigin = performance.now();
const landStep = 2.5;
const longitudeSamples = 360 / landStep;

function spherePoint(latitude, longitude) {
  const ring = Math.cos(latitude * radians);
  return {
    x: ring * Math.sin(longitude * radians),
    y: Math.sin(latitude * radians),
    z: ring * Math.cos(longitude * radians),
  };
}

const grid = [];
for (let latitude = -80; latitude <= 80; latitude += 10) {
  const line = [];
  for (let longitude = -180; longitude <= 180; longitude += landStep) {
    line.push(spherePoint(latitude, longitude));
  }
  grid.push(line);
}
for (let longitude = -180; longitude < 180; longitude += 10) {
  const line = [];
  for (let latitude = -90; latitude <= 90; latitude += landStep) {
    line.push(spherePoint(latitude, longitude));
  }
  grid.push(line);
}

const tileColors = ["#419db9", "#55bbd0", "#78dae8"];
const pulseGroups = 8;
const landTiles = Array.from({ length: tileColors.length + pulseGroups }, () => []);
const halfTile = landStep * .44;
for (const [row, mask] of land.entries()) {
  const latitude = 90 - landStep * (row + 1);
  for (let column = 0; column < longitudeSamples; column++) {
    const bits = Number.parseInt(mask[Math.floor(column / 4)], 16);
    if (!(bits & (8 >> (column % 4)))) continue;

    const longitude = column * landStep - 180;
    const south = latitude - halfTile;
    const north = latitude + halfTile;
    const seed = (row * 73 + column * 59 + row * column * 11) % 313;
    const group = seed % 6 === 0
      ? tileColors.length + (seed / 6) % pulseGroups
      : seed % tileColors.length;
    landTiles[group].push([
      spherePoint(south, longitude - halfTile),
      spherePoint(north, longitude - halfTile),
      spherePoint(north, longitude + halfTile),
      spherePoint(south, longitude + halfTile),
    ]);
  }
}

let width;
let height;
let radius;
let globeFill;
let frame;
let lastTick = -1;

function drawReticle(elapsed) {
  context.lineWidth = .8;
  context.strokeStyle = "#4291a669";
  context.setLineDash([2, 5]);
  context.beginPath();
  context.arc(0, 0, radius * 1.13, 0, turn);
  context.stroke();
  context.setLineDash([]);

  for (let tick = 0; tick < 48; tick++) {
    const angle = tick * turn / 48;
    const inner = radius * (tick % 12 === 0 ? 1.15 : 1.18);
    context.beginPath();
    context.moveTo(Math.cos(angle) * inner, Math.sin(angle) * inner);
    context.lineTo(Math.cos(angle) * radius * 1.22, Math.sin(angle) * radius * 1.22);
    context.stroke();
  }

  context.save();
  context.rotate(-22 * radians);
  const orbitWidth = radius * 1.42;
  const orbitHeight = radius * .39;
  context.strokeStyle = "#51bbd58a";
  context.beginPath();
  context.ellipse(0, 0, orbitWidth, orbitHeight, 0, 0, turn);
  context.stroke();
  const markerAngle = elapsed * .00065 + .18;
  context.fillStyle = "#aaf6e0";
  context.shadowColor = "#5af4de";
  context.shadowBlur = 10;
  context.beginPath();
  context.arc(Math.cos(markerAngle) * orbitWidth, Math.sin(markerAngle) * orbitHeight,
    Math.max(1.5, radius * .025), 0, turn);
  context.fill();
  context.restore();
}

function drawTiles(project, elapsed) {
  for (const [group, tiles] of landTiles.entries()) {
    context.beginPath();
    for (const tile of tiles) {
      const corners = tile.map(project);
      if (corners.some((corner) => corner.depth <= 0)) continue;
      context.moveTo(corners[0].x, corners[0].y);
      for (const corner of corners.slice(1)) context.lineTo(corner.x, corner.y);
      context.closePath();
    }
    const pulse = group - tileColors.length;
    context.fillStyle = tileColors[group] ?? "#67cbd9";
    context.globalAlpha = pulse < 0 ? 1 : .91 + .08 * Math.sin(elapsed * .004 + pulse * turn / pulseGroups);
    context.fill();
  }
  context.globalAlpha = 1;
}

function drawGrid(project) {
  context.beginPath();
  for (const line of grid) {
    let drawing = false;
    for (const point of line) {
      const { x, y, depth } = project(point);
      if (depth < 0) {
        drawing = false;
        continue;
      }
      if (drawing) context.lineTo(x, y);
      else context.moveTo(x, y);
      drawing = true;
    }
  }
  context.lineWidth = Math.max(.42, radius * .0045);
  context.strokeStyle = "#62d7f45c";
  context.stroke();
}

function drawScan(elapsed) {
  const height = Math.max(8, radius * .27);
  const y = radius * (2 * ((elapsed * .00027 + .4) % 1) - 1);
  const light = context.createLinearGradient(0, y - height, 0, y + 1);
  light.addColorStop(0, "#65fff400");
  light.addColorStop(.9, "#65fff465");
  light.addColorStop(1, "#affffcbe");
  context.fillStyle = light;
  context.fillRect(-radius, y - height, radius * 2, height + 1);
}

function draw(elapsed) {
  const yaw = 18 * radians + elapsed * .00024;
  const cosine = Math.cos(yaw);
  const sine = Math.sin(yaw);

  function project(point) {
    const forward = point.z * cosine + point.x * sine;
    return {
      x: (point.x * cosine - point.z * sine) * radius,
      y: (forward * tiltSin - point.y * tiltCos) * radius,
      depth: forward * tiltCos + point.y * tiltSin,
    };
  }

  context.clearRect(-width / 2, -height / 2, width, height);
  drawReticle(elapsed);

  context.save();
  context.beginPath();
  context.arc(0, 0, radius, 0, turn);
  context.fillStyle = globeFill;
  context.fill();
  context.clip();
  drawTiles(project, elapsed);
  drawGrid(project);
  drawScan(elapsed);
  context.restore();

  context.beginPath();
  context.arc(0, 0, radius, 0, turn);
  context.lineWidth = Math.max(1, radius * .012);
  context.strokeStyle = "#7feaff";
  context.shadowColor = "#2ed5ff";
  context.shadowBlur = radius * .095;
  context.stroke();
  context.shadowBlur = 0;
}

function animate(time) {
  const tick = Math.max(0, Math.floor((time - timeOrigin) / frameDuration));
  if (tick !== lastTick) {
    draw(tick * frameDuration);
    lastTick = tick;
  }
  frame = requestAnimationFrame(animate);
}

function resize() {
  cancelAnimationFrame(frame);
  width = canvas.clientWidth;
  height = canvas.clientHeight;
  if (!width || !height) return;
  const ratio = Math.min(devicePixelRatio || 1, 2);
  canvas.width = Math.round(width * ratio);
  canvas.height = Math.round(height * ratio);
  context.setTransform(ratio, 0, 0, ratio, canvas.width / 2, canvas.height / 2);
  radius = Math.min(width * .34, height * .388);
  globeFill = context.createRadialGradient(-radius * .34, -radius * .44, 0, 0, 0, radius);
  globeFill.addColorStop(0, "#123d57");
  globeFill.addColorStop(.72, "#0a2439");
  globeFill.addColorStop(1, "#061724");
  if (reducedMotion.matches) {
    draw(0);
    return;
  }
  lastTick = -1;
  animate(performance.now());
}

new ResizeObserver(resize).observe(canvas);
reducedMotion.addEventListener("change", resize);
resize();`,
};

export const snippets = [
  {
    id: "aurora-gradient",
    title: "Aurora Gradient",
    description: "ブルーとピンクがゆっくり溶け合う、オーロラの背景。",
    category: "background",
    html: `<div class="aurora" aria-hidden="true">
  <div class="aurora__lights"></div>
</div>`,
    css: `.aurora {
  position: relative;
  min-height: 100vh;
  overflow: hidden;
  isolation: isolate;
  background: #1b0873;
}

.aurora__lights {
  position: absolute;
  inset: -35%;
  background:
    radial-gradient(ellipse at 61% 44%, #f195ff 0%, #cf38ed 17%, transparent 44%),
    radial-gradient(ellipse at 69% 65%, #4158fc 0%, #2913ce 25%, transparent 58%),
    radial-gradient(ellipse at 29% 35%, #8e64ff 0%, #4b26ea 26%, transparent 56%),
    #17065a;
  filter: blur(clamp(12px, 5vw, 52px));
  animation: aurora-drift 11s ease-in-out infinite alternate;
}

.aurora::after {
  content: "";
  position: absolute;
  inset: 0;
  opacity: .19;
  background: repeating-linear-gradient(119deg, transparent 0 2px, #fff2 3px 4px);
}

@keyframes aurora-drift {
  from { transform: translate(-4%, 2%) rotate(-9deg) scale(1.03); }
  to { transform: translate(5%, -3%) rotate(10deg) scale(1.12); }
}

@media (prefers-reduced-motion: reduce) {
  .aurora__lights { animation: none; }
}`,
    js: "",
  },
  {
    id: "neon-button",
    title: "Neon Button",
    description: "発光するラインとホバーエフェクトを備えたボタン。",
    category: "button",
    html: `<div class="neon-stage">
  <button class="neon-button" type="button">
    GET STARTED <span aria-hidden="true">→</span>
  </button>
</div>`,
    css: `.neon-stage {
  display: grid;
  min-height: 100vh;
  place-items: center;
  background:
    radial-gradient(ellipse at center, #28451c55, transparent 70%),
    repeating-linear-gradient(0deg, #9fff6b0c 0 1px, transparent 1px 21px),
    repeating-linear-gradient(90deg, #9fff6b0c 0 1px, transparent 1px 21px),
    #071007;
}

.neon-button {
  display: inline-flex;
  align-items: center;
  gap: 13px;
  padding: 11px 18px;
  border: 1px solid #a1fa71;
  border-radius: 5px;
  background: #091607;
  box-shadow: 0 0 18px #7fff6236, inset 0 0 12px #7fff621f;
  color: #baff94;
  cursor: pointer;
  font: 700 11px/1.2 ui-monospace, monospace;
  letter-spacing: .13em;
  text-shadow: 0 0 8px #a3ff6ba8;
  transition: color .2s, background .2s, box-shadow .2s;
}

.neon-button span {
  font-size: 16px;
  line-height: 1;
}

.neon-button:hover {
  color: #071007;
  background: #a1fa71;
  box-shadow: 0 0 32px #7fff6294;
  text-shadow: none;
}

.neon-button:focus-visible {
  outline: 2px solid white;
  outline-offset: 4px;
}`,
    js: "",
  },
  {
    id: "orbital-loader",
    title: "Orbital Loader",
    description: "青い光の軌道が回る、待機中のインジケーター。",
    category: "loading",
    html: `<div class="orbital-stage">
  <div class="orbital-loader" role="status" aria-label="読み込み中">
    <span class="orbit"></span>
    <span class="orbit"></span>
    <span class="orbit"></span>
    <span class="orbit-core"></span>
  </div>
</div>`,
    css: `.orbital-stage {
  display: grid;
  min-height: 100vh;
  place-items: center;
  background:
    radial-gradient(ellipse at center, #1762d32c, transparent 65%),
    repeating-linear-gradient(0deg, #71abff12 0 1px, transparent 1px 21px),
    repeating-linear-gradient(90deg, #71abff12 0 1px, transparent 1px 21px),
    #080f25;
}

.orbital-loader {
  display: grid;
  position: relative;
  width: clamp(74px, 68vh, 190px);
  aspect-ratio: 1;
  place-items: center;
  animation: orbital-spin 9s linear infinite;
}

.orbit {
  position: absolute;
  width: 100%;
  height: 43%;
  border: 1px solid #4f9bff;
  border-right-color: #a4ecff;
  border-radius: 50%;
  box-shadow: 0 0 8px #4b87ff66, inset 0 0 6px #387dff66;
  transform: rotate(var(--tilt));
}

.orbit:nth-child(1) { --tilt: -17deg; }
.orbit:nth-child(2) { --tilt: 43deg; }
.orbit:nth-child(3) { --tilt: 103deg; }

.orbit-core {
  width: 10%;
  aspect-ratio: 1;
  border-radius: 50%;
  background: #dcfdff;
  box-shadow: 0 0 8px #aafdff, 0 0 24px 6px #138fff, 0 0 35px #138fff;
  animation: orbital-pulse 1.8s ease-in-out infinite alternate;
}

@keyframes orbital-spin { to { transform: rotate(1turn); } }
@keyframes orbital-pulse { to { transform: scale(1.36); } }

@media (prefers-reduced-motion: reduce) {
  .orbital-loader, .orbit-core { animation: none; }
}`,
    js: "",
  },
  {
    id: "particle-wave",
    title: "Particle Wave",
    description: "Canvas上で奥行きのある粒子の波を描くアニメーション。",
    category: "animation",
    html: `<canvas class="particle-wave" aria-hidden="true"></canvas>`,
    css: `.particle-wave {
  display: block;
  width: 100%;
  height: 100vh;
  background:
    radial-gradient(ellipse at 50% 100%, #191239 0%, #0a0818 63%, #080713 100%);
}`,
    js: `const canvas = document.querySelector(".particle-wave");
const context = canvas.getContext("2d");
const reducedMotion = matchMedia("(prefers-reduced-motion: reduce)");
let width;
let height;
let frame;

function draw(time) {
  context.clearRect(0, 0, width, height);
  const phase = time * .0018;

  for (let row = 0; row < 15; row++) {
    const depth = row / 14;
    const spread = width * (.009 + depth * .023);
    const amplitude = height * (.11 + depth * .09);

    for (let column = -20; column <= 20; column++) {
      const x = width * .5 + column * spread;
      const wave = Math.sin(column * .31 + depth * 4.1 + phase);
      const crossWave = Math.cos(column * .19 - depth * 5 - phase * .8);
      const y = height * (.36 + depth * .46) + (wave + crossWave * .45) * amplitude;
      const radius = Math.max(.6, Math.min(2.8, width / 370)) * (.59 + depth * .98);
      const hue = 224 + Math.sin(column * .14 + depth * 3 + phase * .5) * 44;
      const alpha = .4 + depth * .55;

      context.fillStyle = "hsla(" + hue + ", 100%, 70%, " + alpha + ")";
      context.beginPath();
      context.arc(x, y, radius, 0, Math.PI * 2);
      context.fill();
    }
  }

  if (!reducedMotion.matches) frame = requestAnimationFrame(draw);
}

function resize() {
  cancelAnimationFrame(frame);
  const ratio = Math.min(devicePixelRatio || 1, 2);
  width = canvas.clientWidth;
  height = canvas.clientHeight;
  canvas.width = Math.round(width * ratio);
  canvas.height = Math.round(height * ratio);
  context.setTransform(ratio, 0, 0, ratio, 0, 0);
  draw(reducedMotion.matches ? 0 : performance.now());
}

new ResizeObserver(resize).observe(canvas);
reducedMotion.addEventListener("change", resize);
resize();`,
  },
  {
    id: "dotted-earth",
    title: "Dotted Earth",
    description: "丸いドットで描いた地球。縮尺とY軸の回転を調整できます。",
    category: "animation",
    html: `<div class="dotted-earth-stage" lang="ja">
  <canvas class="dotted-earth" role="img" aria-label="丸いドットで描かれた地球"></canvas>
  <div class="dotted-earth-controls">
    <label class="earth-range">
      <span>縮尺 <span class="earth-value" data-scale-value aria-hidden="true">1/2</span></span>
      <input data-scale type="range" min="2" max="50" value="2" aria-valuetext="1/2">
    </label>
    <label class="earth-range">
      <span>Y軸 <span class="earth-value" data-yaw-value aria-hidden="true">100°</span></span>
      <input data-yaw type="range" min="0" max="360" value="100" aria-valuetext="100度">
    </label>
    <button class="earth-auto" type="button" data-auto-y aria-pressed="true">自動回転</button>
  </div>
</div>`,
    css: `.dotted-earth-stage {
  display: grid;
  grid-template-rows: minmax(0, 1fr) auto;
  height: 100vh;
  background: #080f1e;
}

.dotted-earth {
  display: block;
  width: 100%;
  height: 100%;
}

.dotted-earth-controls {
  display: grid;
  grid-template-columns: minmax(0, 1fr) minmax(0, 1fr) auto;
  align-items: center;
  gap: 12px;
  padding: 8px 10px;
  border-top: 1px solid #263d54;
  background: #101c2d;
  color: #dfedf8;
  font: 12px/1.25 system-ui, sans-serif;
  color-scheme: dark;
}

.earth-range {
  display: grid;
  gap: 3px;
}

.earth-range > span {
  display: flex;
  flex-wrap: wrap;
  justify-content: space-between;
  gap: 2px 4px;
}

.earth-value {
  color: #8eeafb;
  font-variant-numeric: tabular-nums;
}

.earth-range input {
  width: 100%;
  margin: 0;
  accent-color: #7be9f8;
  cursor: pointer;
}

.earth-auto {
  padding: 6px 7px;
  border: 1px solid #40596f;
  border-radius: 6px;
  background: #1a2b40;
  color: inherit;
  font: inherit;
  white-space: nowrap;
  cursor: pointer;
}

.earth-auto[aria-pressed="true"] {
  border-color: #47a5b6;
  background: #17414c;
  color: #9ff1ff;
}

.dotted-earth-controls :focus-visible {
  outline: 2px solid #9ff1ff;
  outline-offset: 2px;
}

[data-divlab-preview="thumbnail"] .dotted-earth-controls {
  display: none;
}`,
    js: `const stage = document.querySelector(".dotted-earth-stage");
const canvas = stage.querySelector(".dotted-earth");
const context = canvas.getContext("2d");
const scaleControl = stage.querySelector("[data-scale]");
const scaleValue = stage.querySelector("[data-scale-value]");
const yawControl = stage.querySelector("[data-yaw]");
const yawValue = stage.querySelector("[data-yaw-value]");
const autoButton = stage.querySelector("[data-auto-y]");
const thumbnail = document.documentElement.dataset.divlabPreview === "thumbnail";
const reducedMotion = matchMedia("(prefers-reduced-motion: reduce)");

// Natural Earth 1:110m land polygons, public domain (naturalearthdata.com).
// Each row runs west to east in 5° steps from 180°W. Rows start at 85°N.
const land = [
  "000000000000000000",
  "00007dff80c0010000",
  "0002f87f000083e0a0",
  "0f275e3f00603ffff0",
  "dffff630c1a7ffffff",
  "0effc700033fffffe4",
  "003ff780107fffff08",
  "000ffe0007ffffff80",
  "000fff000fddffff00",
  "000ffc0018bdfff480",
  "000ff8001e4ffff100",
  "0007f0001ffdfff800",
  "000180003fef3ff000",
  "0001a4007ff71de000",
  "000030007ffe18c000",
  "000017003ffe004000",
  "000007c003fc001000",
  "00000fc003f800b800",
  "00000ff801f00048c0",
  "000007f801f0000820",
  "000007f801fa000740",
  "000003f001e4000fc0",
  "000003e001e4001fe0",
  "000003c000e0001fe0",
  "0000038000000000e0",
  "000003000000000001",
  "000002000000000002",
  "000006000000000000",
  "000002000000000000",
  "000000000000000000",
  "000000000000000000",
  "0000030000bfdffff0",
  "007fff007ffffffffc",
  "01fff8b1fffffffff8",
  "f0ffffffffffffffff",
];

const degree = Math.PI / 180;
const longitudeSamples = 72;
const viewLatitude = 14 * degree;
const viewSin = Math.sin(viewLatitude);
const viewCos = Math.cos(viewLatitude);
const rotationSpeed = 12 * degree / 1000;
const points = { ocean: [], land: [] };

for (const [row, mask] of land.entries()) {
  const latitude = (85 - row * 5) * degree;
  const ringRadius = Math.cos(latitude);
  const count = Math.max(4, Math.round(longitudeSamples * ringRadius));

  for (let index = 0; index < count; index++) {
    const column = Math.round(index * longitudeSamples / count) % longitudeSamples;
    const nibble = Number.parseInt(mask[Math.floor(column / 4)], 16);
    const isLand = (nibble & (8 >> (column % 4))) !== 0;
    const longitude = index / count * Math.PI * 2 - Math.PI;
    (isLand ? points.land : points.ocean).push({
      x: ringRadius * Math.sin(longitude),
      y: Math.sin(latitude),
      z: ringRadius * Math.cos(longitude),
    });
  }
}

let width = 0;
let height = 0;
let frame;
let yaw = yawControl.valueAsNumber * degree;
let autoRotate = !reducedMotion.matches;
let spinStart = performance.now();

function rotationAt(time) {
  return yaw + (autoRotate ? (time - spinStart) * rotationSpeed : 0);
}

function showYaw(degrees) {
  yawControl.valueAsNumber = degrees;
  yawControl.setAttribute("aria-valuetext", degrees + "度");
  yawValue.textContent = degrees + "°";
}

function draw(time) {
  const angle = rotationAt(time);
  const cosine = Math.cos(angle);
  const sine = Math.sin(angle);
  const denominator = thumbnail ? 1 : scaleControl.valueAsNumber;
  const globeRadius = Math.min(width, height) * .43 / denominator;
  const dotRadius = globeRadius * .018;

  function drawDots(group, color, size) {
    context.beginPath();
    for (const point of group) {
      const horizontal = point.x * cosine - point.z * sine;
      const forward = point.z * cosine + point.x * sine;
      const depth = forward * viewCos + point.y * viewSin;
      if (depth <= 0) continue;

      const vertical = point.y * viewCos - forward * viewSin;
      const x = width / 2 + horizontal * globeRadius;
      const y = height / 2 - vertical * globeRadius;
      const radius = size * dotRadius * (.4 + .6 * Math.sqrt(depth));
      context.moveTo(x + radius, y);
      context.arc(x, y, radius, 0, Math.PI * 2);
    }
    context.fillStyle = color;
    context.fill();
  }

  context.clearRect(0, 0, width, height);
  drawDots(points.ocean, "#365a79", .72);
  drawDots(points.land, "#7be9f8", 1);
  if (autoRotate) {
    if (!thumbnail) {
      const degrees = Math.round(angle / degree) % 360;
      if (degrees !== yawControl.valueAsNumber) showYaw(degrees);
    }
    frame = requestAnimationFrame(draw);
  }
}

function redraw() {
  cancelAnimationFrame(frame);
  draw(performance.now());
}

function setAutoRotate(enabled) {
  const now = performance.now();
  yaw = rotationAt(now) % (2 * Math.PI);
  spinStart = now;
  autoRotate = enabled;
  autoButton.setAttribute("aria-pressed", String(enabled));
  redraw();
}

function resize() {
  width = canvas.clientWidth;
  height = canvas.clientHeight;
  const ratio = Math.min(devicePixelRatio || 1, 2);
  canvas.width = Math.round(width * ratio);
  canvas.height = Math.round(height * ratio);
  context.setTransform(ratio, 0, 0, ratio, 0, 0);
  redraw();
}

scaleControl.addEventListener("input", () => {
  const label = "1/" + scaleControl.value;
  scaleValue.textContent = label;
  scaleControl.setAttribute("aria-valuetext", label);
  redraw();
});
yawControl.addEventListener("input", () => {
  const degrees = yawControl.valueAsNumber;
  yaw = degrees * degree;
  autoRotate = false;
  autoButton.setAttribute("aria-pressed", "false");
  showYaw(degrees);
  redraw();
});
autoButton.addEventListener("click", () => setAutoRotate(!autoRotate));
autoButton.setAttribute("aria-pressed", String(autoRotate));
reducedMotion.addEventListener("change", (event) => {
  if (event.matches && autoRotate) setAutoRotate(false);
});
new ResizeObserver(resize).observe(canvas);
resize();`,
  },
  digitalEarth,
  {
    id: "digital-earth-background",
    title: "Digital Earth Background",
    description: "見出しやボタンの背後に重ねて使える、6 FPSのデジタル地球。",
    category: "background",
    html: `<section class="digital-earth-backdrop">
  <canvas class="digital-earth" aria-hidden="true"></canvas>
  <div class="digital-earth-content">
    <h1>Digital Earth</h1>
    <!-- ここにコンテンツを追加 -->
  </div>
</section>`,
    css: `${digitalEarth.css}

.digital-earth-backdrop {
  position: relative;
  isolation: isolate;
  display: grid;
  align-items: center;
  min-height: 100vh;
  overflow: hidden;
  background: #060d18;
  color: #eaf8ff;
}

.digital-earth-backdrop > .digital-earth {
  position: absolute;
  inset: 0 0 0 auto;
  z-index: -2;
  width: 76%;
  height: 100%;
  pointer-events: none;
}

.digital-earth-backdrop::before {
  content: "";
  position: absolute;
  inset: 0;
  z-index: -1;
  pointer-events: none;
  background: linear-gradient(90deg, #060d18 10%, #060d18df 27%, transparent 63%);
}

.digital-earth-content {
  padding: clamp(14px, 5vw, 76px);
}

.digital-earth-content h1 {
  margin: 0;
  font: 750 clamp(17px, 4.5vw, 64px)/1.1 system-ui, sans-serif;
  letter-spacing: -.05em;
}

@media (max-aspect-ratio: 5/4) {
  .digital-earth-backdrop { align-items: end; }
  .digital-earth-backdrop > .digital-earth { width: 100%; }
  .digital-earth-backdrop::before {
    background: linear-gradient(0deg, #060d18 7%, transparent 55%);
  }
}`,
    js: digitalEarth.js,
  },
  {
    id: "404-glitch",
    title: "404 Glitch",
    description: "ピンクと水色のグリッチが走る、404エラーページ。",
    category: "error",
    html: `<main class="glitch-page">
  <h1 class="glitch-code" data-code="404" aria-label="404 ページが見つかりません">404</h1>
  <p>PAGE NOT FOUND</p>
</main>`,
    css: `.glitch-page {
  display: grid;
  min-height: 100vh;
  place-content: center;
  text-align: center;
  position: relative;
  overflow: hidden;
  color: #ffeaf6;
  background:
    repeating-linear-gradient(0deg, transparent 0 3px, #ff509212 4px 5px),
    radial-gradient(ellipse at 50% 50%, #441127, #180b17 65%, #100711);
}

.glitch-code {
  position: relative;
  isolation: isolate;
  margin: 0;
  color: #ff90cf;
  font: 900 clamp(48px, 42vh, 150px)/.94 ui-monospace, monospace;
  letter-spacing: -.08em;
  text-shadow: 2px 1px #fc3189, -2px -1px #5ee8ff, 0 0 18px #f5328880;
}

.glitch-code::before, .glitch-code::after {
  position: absolute;
  inset: 0;
  content: attr(data-code);
  pointer-events: none;
}

.glitch-code::before {
  color: #75edff;
  clip-path: inset(33% 0 51%);
  transform: translateX(-6px);
  animation: glitch-shift 3.3s steps(2, end) infinite;
}

.glitch-code::after {
  color: #ff3aa0;
  clip-path: inset(61% 0 24%);
  transform: translateX(7px);
  animation: glitch-shift 4.7s steps(2, end) infinite reverse;
}

.glitch-page p {
  margin: 12px 0 0;
  color: #f6a1c6;
  font: 600 9px/1.3 ui-monospace, monospace;
  letter-spacing: .23em;
}

@keyframes glitch-shift {
  0%, 84%, 100% { translate: 0 0; }
  88% { translate: -5px 2px; }
  92% { translate: 6px -2px; }
}

@media (prefers-reduced-motion: reduce) {
  .glitch-code::before, .glitch-code::after { animation: none; }
}`,
    js: "",
  },
  {
    id: "glass-header",
    title: "Glass Header",
    description: "背景が透けるガラス風のナビゲーションヘッダー。",
    category: "header",
    html: `<div class="glass-stage">
  <header class="glass-header">
    <a class="glass-brand" href="#home" aria-label="Studio ホーム">
      <span aria-hidden="true">✦</span> Studio
    </a>
    <nav aria-label="メインナビゲーション">
      <a href="#work">Work</a>
      <a href="#about">About</a>
    </nav>
    <a class="glass-contact" href="#contact">Contact</a>
  </header>
</div>`,
    css: `.glass-stage {
  display: grid;
  min-height: 100vh;
  place-items: center;
  padding: clamp(12px, 7vw, 25px);
  overflow: hidden;
  background:
    radial-gradient(ellipse at 78% 87%, #b14ae6 0%, transparent 56%),
    radial-gradient(ellipse at 26% 1%, #5795ff 0%, transparent 63%),
    radial-gradient(ellipse at 78% 25%, #6844fa, #2e1a7a);
  font: 500 10px/1.25 system-ui, sans-serif;
}

.glass-header {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: clamp(5px, 2vw, 15px);
  width: min(100%, 520px);
  padding: 11px clamp(8px, 4vw, 20px);
  border: 1px solid #ffffff44;
  border-radius: 11px;
  background: #fcfaff20;
  box-shadow: 0 10px 32px #1e16594d, inset 0 1px #ffffff30;
  backdrop-filter: blur(16px);
}

.glass-header a {
  color: white;
  text-decoration: none;
}

.glass-header a:hover { text-decoration: underline; }
.glass-header nav { display: flex; gap: clamp(5px, 3vw, 16px); }

.glass-brand {
  display: inline-flex;
  gap: 4px;
  align-items: center;
  font-weight: 750;
}

.glass-brand span { font-size: 14px; }

.glass-contact {
  border: 1px solid #ffffff4d;
  border-radius: 5px;
  padding: 5px 8px;
  background: #ffffff26;
}

@media (min-width: 540px) {
  .glass-stage { font-size: 14px; }
}`,
    js: "",
  },
  {
    id: "minimal-footer",
    title: "Minimal Footer",
    description: "ブランド名とナビゲーションをすっきり配置したフッター。",
    category: "footer",
    html: `<div class="footer-stage">
  <footer class="minimal-footer">
    <a class="footer-brand" href="#home"><span aria-hidden="true">✦</span> Northstar</a>
    <nav aria-label="フッターナビゲーション">
      <a href="#about">About</a>
      <a href="#work">Work</a>
      <a href="#contact">Contact</a>
    </nav>
    <small>© Northstar Studio</small>
  </footer>
</div>`,
    css: `.footer-stage {
  display: grid;
  min-height: 100vh;
  place-items: end center;
  padding: clamp(12px, 5vw, 32px);
  background:
    radial-gradient(ellipse at 55% 15%, #5a4728, transparent 62%),
    #16130f;
}

.minimal-footer {
  display: grid;
  grid-template-columns: 1fr auto;
  gap: 14px 8px;
  width: min(100%, 620px);
  padding: 14px;
  border-top: 1px solid #c08e4a62;
  border-radius: 1px 1px 8px 8px;
  background: #211b15;
  color: #cab496;
  font: 500 clamp(8px, 2.8vw, 14px)/1.3 system-ui, sans-serif;
}

.minimal-footer a { color: inherit; text-decoration: none; }
.minimal-footer a:hover { text-decoration: underline; }

.minimal-footer .footer-brand {
  font-weight: 750;
  color: #fff2db;
  white-space: nowrap;
}

.footer-brand span { color: #ffb75b; margin-inline-end: 4px; }
.minimal-footer nav { display: flex; gap: clamp(6px, 2.8vw, 16px); }

.minimal-footer small {
  grid-column: 1 / -1;
  border-top: 1px solid #c08e4a30;
  padding-top: 8px;
  color: #ab967a;
}`,
    js: "",
  },
  {
    id: "plasma-glow",
    title: "Plasma Glow",
    description: "カードの縁をブルーとパープルの光で囲むエフェクト。",
    category: "glow",
    html: `<div class="plasma-stage">
  <div class="plasma-card">
    <span aria-hidden="true">✦</span> PLASMA
  </div>
</div>`,
    css: `.plasma-stage {
  display: grid;
  min-height: 100vh;
  place-items: center;
  overflow: hidden;
  background: radial-gradient(ellipse at center, #172a44, #0a0a1e 70%);
}

.plasma-card {
  isolation: isolate;
  position: relative;
  display: flex;
  align-items: center;
  gap: 10px;
  padding: clamp(14px, 12vh, 30px) clamp(24px, 9vw, 65px);
  border: 1px solid transparent;
  border-radius: 12px;
  background:
    linear-gradient(125deg, #0b1728, #1e1233) padding-box,
    linear-gradient(124deg, #5ef0f7, #5b85ff 38%, #ae6afb 70%, #fd8fda) border-box;
  box-shadow: -8px -4px 22px #32daff40, 8px 7px 24px #d839ff4d;
  color: #f2e8ff;
  font: 700 clamp(10px, 4vw, 22px)/1.1 ui-monospace, monospace;
  letter-spacing: .16em;
}

.plasma-card::before {
  position: absolute;
  z-index: -1;
  inset: -5px;
  border: 4px solid transparent;
  border-radius: 15px;
  content: "";
  background:
    linear-gradient(110deg, #3cf4ff, #794aff, #ff4fbe) border-box;
  mask:
    linear-gradient(#000 0 0) padding-box,
    linear-gradient(#000 0 0);
  mask-composite: exclude;
  filter: blur(3px);
  animation: plasma-breathe 2.5s ease-in-out infinite alternate;
}

.plasma-card span {
  color: #aff9ff;
  text-shadow: 0 0 10px #4ce0ff;
}

@keyframes plasma-breathe {
  from { opacity: .55; }
  to { opacity: 1; }
}

@media (prefers-reduced-motion: reduce) {
  .plasma-card::before { animation: none; }
}`,
    js: "",
  },
  {
    id: "ripple-button",
    title: "Ripple Button",
    description: "クリックやキー操作に反応して波紋が広がるボタン。",
    category: "button",
    html: `<div class="ripple-stage">
  <button class="ripple-button" type="button">
    <span>Try the ripple</span>
    <span aria-hidden="true">→</span>
  </button>
</div>`,
    css: `.ripple-stage {
  display: grid;
  min-height: 100vh;
  place-items: center;
  background:
    radial-gradient(ellipse at 32% 25%, #ffdbfb, transparent 58%),
    linear-gradient(140deg, #edc5fa, #ad8be6);
}

.ripple-button {
  position: relative;
  isolation: isolate;
  display: inline-flex;
  align-items: center;
  gap: 12px;
  overflow: hidden;
  border: 1px solid #7454ca;
  border-radius: 999px;
  padding: 12px 18px;
  background: linear-gradient(145deg, #7951de, #5425bf);
  box-shadow: 0 8px 22px #4f249b66, inset 0 1px #ffffff60;
  color: white;
  font: 650 12px/1.1 system-ui, sans-serif;
  cursor: pointer;
}

.ripple-button:hover { background: linear-gradient(145deg, #6841cd, #4c1da9); }

.ripple-button:focus-visible {
  outline: 2px solid #4c1da9;
  outline-offset: 4px;
}

.ripple-button .ripple {
  position: absolute;
  z-index: -1;
  width: var(--diameter);
  height: var(--diameter);
  left: var(--x);
  top: var(--y);
  border-radius: 50%;
  background: #ffe3ff87;
  pointer-events: none;
  animation: ripple-expand .65s ease-out forwards;
}

@keyframes ripple-expand {
  from { opacity: 1; transform: translate(-50%, -50%) scale(0); }
  to { opacity: 0; transform: translate(-50%, -50%) scale(1); }
}`,
    js: `document.querySelector(".ripple-button").addEventListener("click", (event) => {
  if (matchMedia("(prefers-reduced-motion: reduce)").matches) return;

  const button = event.currentTarget;
  const bounds = button.getBoundingClientRect();
  const ripple = document.createElement("span");
  const x = event.detail ? event.clientX - bounds.left : bounds.width / 2;
  const y = event.detail ? event.clientY - bounds.top : bounds.height / 2;

  ripple.className = "ripple";
  ripple.setAttribute("aria-hidden", "true");
  ripple.style.setProperty("--diameter", Math.hypot(bounds.width, bounds.height) * 2 + "px");
  ripple.style.setProperty("--x", x + "px");
  ripple.style.setProperty("--y", y + "px");
  ripple.addEventListener("animationend", () => ripple.remove(), { once: true });
  button.append(ripple);
});`,
  },
];
