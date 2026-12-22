// 트루매쓰 3D 학원 — 건물 밖(현수막·층) → 2층 상담실 / 3층 초·중등 교실 / 4층 고등 교실
import * as THREE from 'three';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';

const $ = s => document.querySelector(s);
const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
const prog = (p, t) => { $('#lp').style.width = p + '%'; if (t) $('#lt').textContent = t; };
const BH = '"Black Han Sans","Noto Sans KR",sans-serif', PEN = '"Nanum Pen Script","Noto Sans KR",cursive', NS = '"Noto Sans KR",sans-serif';
const RED = '#D7263D';

// ---------- renderer ----------
const canvas = $('#c3d'), stage = $('#stage');
const renderer = new THREE.WebGLRenderer({ canvas, antialias: true });
renderer.setPixelRatio(Math.min(devicePixelRatio, 2));
renderer.shadowMap.enabled = true;
renderer.shadowMap.type = THREE.PCFSoftShadowMap;
renderer.toneMapping = THREE.ACESFilmicToneMapping;
renderer.toneMappingExposure = 1.05;
const scene = new THREE.Scene();
const camera = new THREE.PerspectiveCamera(40, 1, 0.1, 600);
const controls = new OrbitControls(camera, canvas);
controls.enableDamping = true; controls.enablePan = true; controls.screenSpacePanning = true; controls.zoomSpeed = 1.1;
controls.touches = { ONE: THREE.TOUCH.ROTATE, TWO: THREE.TOUCH.DOLLY_PAN };

// ---------- helpers ----------
const texs = [];
function ctex(w, h, draw, repeat) {
  const c = document.createElement('canvas'); c.width = w; c.height = h;
  const g = c.getContext('2d');
  const t = new THREE.CanvasTexture(c);
  t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8;
  if (repeat) { t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(repeat[0], repeat[1]); }
  const redraw = () => { g.clearRect(0, 0, w, h); draw(g, w, h); t.needsUpdate = true; };
  redraw(); texs.push(redraw); return t;
}
// 한글 웹폰트가 늦게 오면 다시 그림
document.fonts.addEventListener?.('loadingdone', () => texs.forEach(f => f()));
setTimeout(() => texs.forEach(f => f()), 1800); setTimeout(() => texs.forEach(f => f()), 4500);

const M = (color, o = {}) => new THREE.MeshStandardMaterial({ color, roughness: .8, metalness: 0, ...o });
function box(w, h, d, mat, x, y, z, parent, cast = true) {
  const m = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), mat);
  m.position.set(x, y, z); m.castShadow = cast; m.receiveShadow = true; parent.add(m); return m;
}
function plane(w, h, mat, x, y, z, parent, ry = 0) {
  const m = new THREE.Mesh(new THREE.PlaneGeometry(w, h), mat);
  m.position.set(x, y, z); m.rotation.y = ry; parent.add(m); return m;
}
const flat = t => new THREE.MeshStandardMaterial({ map: t, roughness: .7, transparent: true });
const glow = t => new THREE.MeshBasicMaterial({ map: t, transparent: true, toneMapped: false });
function text(g, s, x, y, size, color, font = BH, align = 'center', base = 'middle') {
  g.font = `${size}px ${font}`; g.fillStyle = color; g.textAlign = align; g.textBaseline = base; g.fillText(s, x, y);
}
function check(g, x, y, s, color = RED, lw) {
  g.strokeStyle = color; g.lineWidth = lw || s * .22; g.lineCap = 'round'; g.lineJoin = 'round';
  g.beginPath(); g.moveTo(x, y + s * .45); g.lineTo(x + s * .35, y + s * .85); g.lineTo(x + s, y); g.stroke();
}

// ---------- sky & light ----------
prog(15, '하늘과 거리를 그리는 중…');
scene.background = ctex(16, 512, (g, w, h) => { const gr = g.createLinearGradient(0, 0, 0, h); gr.addColorStop(0, '#2F7FD0'); gr.addColorStop(.55, '#8FC2EE'); gr.addColorStop(1, '#E9F3FB'); g.fillStyle = gr; g.fillRect(0, 0, w, h); });
scene.fog = new THREE.Fog('#dceaf6', 90, 230);
scene.add(new THREE.HemisphereLight('#E6F2FF', '#8a7468', 1.25));
const sun = new THREE.DirectionalLight('#FFF4E2', 2.4);
sun.position.set(30, 45, 35); sun.castShadow = true;
sun.shadow.mapSize.set(2048, 2048);
Object.assign(sun.shadow.camera, { left: -32, right: 32, top: 32, bottom: -20, near: 1, far: 140 });
sun.shadow.bias = -0.0004; sun.shadow.normalBias = .03;
scene.add(sun, sun.target);

// ================= 건물 밖 =================
const OUT = new THREE.Group(); scene.add(OUT);
const FH = 3.4, F1 = 3.8;               // 층 높이, 1층 높이
const floorY = n => F1 + (n - 2) * FH;   // 2·3·4층 바닥 높이
const FRONT = 5;

// 거리
const road = M('#8E6F6A', { roughness: .95 });
const ground = plane(260, 260, road, 0, 0, 0, OUT); ground.rotation.x = -Math.PI / 2; ground.receiveShadow = true;
const walk = box(24.6, .16, 5, M('#D3CDC4'), 5, .08, FRONT + 2.6, OUT, false);
for (let i = 0; i < 9; i++) box(1.1, .02, 4.2, M('#F4F1EA'), -26 + i * 1.9, .03, FRONT + 9.5, OUT, false);

// 석재 질감
const stone = ctex(256, 256, (g, w, h) => {
  g.fillStyle = '#C9C6C0'; g.fillRect(0, 0, w, h);
  for (let i = 0; i < 400; i++) { g.fillStyle = `rgba(${Math.random() > .5 ? 255 : 90},${Math.random() > .5 ? 255 : 90},${Math.random() > .5 ? 255 : 90},.05)`; g.fillRect(Math.random() * w, Math.random() * h, 6, 6); }
  g.strokeStyle = '#A9A59E'; g.lineWidth = 3;
  for (let y = 0; y <= h; y += 64) { g.beginPath(); g.moveTo(0, y); g.lineTo(w, y); g.stroke(); }
  for (let y = 0; y < h; y += 64) for (let x = (y / 64) % 2 ? 0 : 64; x <= w; x += 128) { g.beginPath(); g.moveTo(x, y); g.lineTo(x, y + 64); g.stroke(); }
}, [4, 6]);
const stoneM = new THREE.MeshStandardMaterial({ map: stone, roughness: .85 });
const stoneM2 = new THREE.MeshStandardMaterial({ map: stone, roughness: .85, color: '#D8D4CE' });

// 본관 (x -6~6, z -5~5)
const TOP = F1 + 3 * FH;                 // 14
box(12, TOP + .6, 10, stoneM, 0, (TOP + .6) / 2, 0, OUT);
box(12.3, .35, 10.3, M('#B5B1AA'), 0, TOP + .75, 0, OUT);
// 층마다 창 띠
const glassT = ctex(256, 64, (g, w, h) => {
  const gr = g.createLinearGradient(0, 0, 0, h); gr.addColorStop(0, '#2E4F63'); gr.addColorStop(1, '#5F8BA3'); g.fillStyle = gr; g.fillRect(0, 0, w, h);
  g.fillStyle = 'rgba(255,255,255,.18)'; g.fillRect(0, 6, w, 6);
  g.fillStyle = '#2a2d31'; for (let x = 0; x < w; x += 64) g.fillRect(x, 0, 5, h); g.fillRect(0, h - 6, w, 6);
}, [3, 1]);
const glassM = new THREE.MeshStandardMaterial({ map: glassT, roughness: .15, metalness: .5 });
for (const n of [2, 3, 4]) box(11.6, 1.55, .12, glassM, 0, floorY(n) + 1.25, FRONT + .04, OUT, false);
// 1층 가게 (상호 없이)
box(5.2, 2.6, .12, glassM, -3.2, 1.5, FRONT + .04, OUT, false);
const awn = box(5.6, .15, 1.3, M('#F1C232'), -3.2, 2.95, FRONT + .6, OUT); awn.rotation.x = .18;
box(5.6, 2.9, .1, M('#4E535B', { roughness: .5 }), 2.9, 1.45, FRONT + .05, OUT, false);
box(5.8, .9, .2, M('#F4F1EA'), 2.9, 3.25, FRONT + .12, OUT);

// 계단 유리탑 (x 6~9)
const towerM = new THREE.MeshStandardMaterial({ color: '#4E7C94', roughness: .08, metalness: .65 });
box(3, TOP + 1.2, 6.5, towerM, 7.5, (TOP + 1.2) / 2, 1.9, OUT);
box(3.3, .3, 6.8, M('#9C9993'), 7.5, TOP + 1.3, 1.9, OUT);
const vt = ctex(160, 760, (g, w, h) => {
  ['트', '루', '매', '쓰'].forEach((c, i) => { text(g, c, w / 2, 110 + i * 170, 128, '#FFFFFF'); g.fillStyle = RED; g.fillRect(w / 2 + 26, 150 + i * 170, 26, 12); });
});
plane(1.3, 6.4, glow(vt), 7.5, 8.2, 5.16, OUT);
const rf = ctex(256, 90, (g, w, h) => { check(g, 18, 18, 52); text(g, 'TRUE', 96, 30, 30, '#fff', NS, 'left'); text(g, 'MATH', 96, 64, 30, '#fff', NS, 'left'); });
plane(1.8, .63, glow(rf), 7.5, TOP - .2, 5.16, OUT);
// 빨간 입구 차양 + 기둥
const ent = ctex(512, 200, (g, w, h) => {
  g.fillStyle = '#C8202F'; g.fillRect(0, 0, w, h);
  check(g, 28, 34, 64, '#fff'); text(g, 'TRUE', 112, 52, 30, '#fff', NS, 'left'); text(g, 'MATH', 112, 88, 30, '#fff', NS, 'left');
  text(g, '트루매쓰', 340, 72, 76, '#fff'); text(g, '입학상담 752-0003', w / 2, 160, 38, '#FFE3E6', NS);
});
box(3.6, 1.2, 1.6, [M('#B81D2B'), M('#B81D2B'), M('#B81D2B'), M('#B81D2B'), new THREE.MeshStandardMaterial({ map: ent }), M('#B81D2B')], 7.5, 3.1, FRONT + .9, OUT);
for (const x of [6.1, 8.9]) { const c = new THREE.Mesh(new THREE.CylinderGeometry(.18, .18, 2.5, 16), M('#C8202F')); c.position.set(x, 1.25, FRONT + 1.4); c.castShadow = true; OUT.add(c); }
box(1.6, 2.3, .1, M('#2C3B45', { roughness: .2, metalness: .4 }), 7.5, 1.15, 5.45, OUT, false);

// 오른쪽 별관
box(4.5, 15.6, 8.5, stoneM2, 11.25, 7.8, -.75, OUT);
for (const x of [10, 12.5]) box(.35, 12, .1, glassM, x, 8.6, 3.52, OUT, false);

// 학원 소식 현수막 (별관 앞, 빨간 입구 오른쪽 위)
const newsT = ctex(600, 820, (c, w, h) => {
  c.fillStyle = '#FFFFFF'; c.fillRect(0, 0, w, h);
  c.fillStyle = '#D7263D'; c.fillRect(0, 0, w, 150); check(c, 40, 40, 70, '#fff', 10);
  text(c, '트루매쓰 소식', w / 2 + 40, 78, 64, '#fff', BH);
  const items = [['🎉', '서울대 2명 합격', '#6E1230'], ['🏆', 'KAIST·고려대 합격', '#1C1C1C'], ['✍️', '경북대 논술전형 합격', '#1C1C1C'], ['📅', '겨울방학 시간표 공개', '#2F68C9']];
  items.forEach(([e, t, col], i) => { const y = 225 + i * 130; c.fillStyle = i % 2 ? '#F6F1E7' : '#FFF6D6'; c.fillRect(30, y - 50, w - 60, 105); text(c, t, w / 2, y + 2, 46, col, BH); });
  c.fillStyle = '#16181D'; c.fillRect(0, h - 110, w, 110); text(c, '블로그에서 매주 업데이트', w / 2, h - 55, 34, '#FFC83D', NS);
});
const NEWS = new THREE.Group(); NEWS.position.set(11.25, 7.6, 3.62); OUT.add(NEWS);
const newsBan = plane(3.3, 4.5, new THREE.MeshStandardMaterial({ map: newsT, roughness: .9, side: THREE.DoubleSide }), 0, 0, 0, NEWS);
newsBan.castShadow = true;
for (const sx of [-1, 1]) for (const sy of [-1, 1]) box(.08, .08, .12, M('#888'), sx * 1.55, sy * 2.15, -.06, NEWS, false);
// 옥상 간판
const roofT = ctex(1024, 220, (g, w, h) => {
  g.fillStyle = '#14161A'; g.fillRect(0, 0, w, h);
  check(g, 40, 46, 120);
  text(g, 'TRUE', 190, 82, 56, '#fff', NS, 'left'); text(g, 'MATH', 190, 146, 56, '#fff', NS, 'left');
  text(g, '트루매쓰', 680, 118, 150, '#fff'); g.fillStyle = RED; g.fillRect(930, 150, 40, 14);
});
const roofSign = box(8.6, 1.85, .45, [M('#111'), M('#111'), M('#111'), M('#111'), glow(roofT), M('#111')], -.4, TOP + 1.95, 3.6, OUT);
for (let i = 0; i < 5; i++) { const l = box(.12, .12, .9, M('#777'), -3.8 + i * 1.7, TOP + 3.05, 3.6 + .3, OUT, false); l.rotation.x = -.5; }

// 층 간판 (왼쪽)
const floorNames = { 2: '안내·상담실', 3: '초·중등관', 4: '고등관' };
for (const n of [2, 3, 4]) {
  const t = ctex(512, 140, (g, w, h) => { g.fillStyle = '#17191D'; g.fillRect(0, 0, w, h); check(g, 26, 34, 66); text(g, floorNames[n], 300, 74, 74, '#fff'); text(g, n + 'F', 486, 116, 28, '#9aa0a8', NS, 'right'); });
  box(3.4, .93, .22, [M('#111'), M('#111'), M('#111'), M('#111'), glow(t), M('#111')], -4.1, floorY(n) + 2.75, FRONT + .14, OUT);
}
// 세로 간판 (버건디)
const bladeT = ctex(160, 900, (g, w, h) => {
  g.fillStyle = '#7A1430'; g.fillRect(0, 0, w, h); check(g, 46, 30, 60, '#fff');
  ['트', '루', '매', '쓰'].forEach((c, i) => text(g, c, w / 2, 210 + i * 165, 120, '#fff'));
  text(g, '752-0003', w / 2, 870, 26, '#F4C9D2', NS);
});
box(1, 7.6, .3, [M('#5a0f24'), M('#5a0f24'), M('#5a0f24'), M('#5a0f24'), glow(bladeT), M('#5a0f24')], -6.45, 9.3, FRONT - .2, OUT);

// ---------- 현수막 ----------
const BAN = new THREE.Group(); OUT.add(BAN);
const BW = 7.6, BHt = 9.4, bx = 1.6, byTop = TOP - .45;
BAN.position.set(bx, byTop, FRONT + .2);   // 위쪽 모서리를 축으로 흔들림
function laurel(g, cx, cy, r, side) {
  g.fillStyle = '#E2B54A';
  for (let i = 0; i < 9; i++) {
    const a = Math.PI * (.62 + i * .085) * side, x = cx + Math.cos(Math.PI / 2 + a) * r, y = cy + Math.sin(Math.PI / 2 + a) * r * 1.05;
    g.save(); g.translate(x, y); g.rotate(Math.PI / 2 + a + (side > 0 ? .9 : -.9)); g.beginPath(); g.ellipse(0, 0, 30, 12, 0, 0, Math.PI * 2); g.fill(); g.restore();
  }
}
const banT = ctex(900, 1110, (g, w, h) => {
  g.fillStyle = '#6E1230'; g.fillRect(0, 0, w, h);
  g.strokeStyle = '#E2B54A'; g.lineWidth = 6; g.strokeRect(22, 22, w - 44, h - 44);
  laurel(g, w / 2, 300, 230, 1); laurel(g, w / 2, 300, 230, -1);
  text(g, '2027학년도', w / 2, 175, 64, '#F6D98A');
  text(g, '트루매쓰', w / 2, 285, 120, '#FFFFFF'); text(g, '성과', w / 2, 400, 120, '#FFFFFF');
  g.fillStyle = '#E2B54A'; g.fillRect(w / 2 - 170, 470, 340, 50); text(g, '선배들이 증명한 학원', w / 2, 497, 32, '#5A0F24', NS);
  g.fillStyle = '#FFFFFF'; g.fillRect(70, 560, w - 140, 370);
  text(g, '서울대학교 2명 합격', w / 2, 622, 68, '#6E1230');
  text(g, '우O원(남산고) 서울대·고려대  |  이O혁(대구고) 서울대·KAIST', w / 2, 690, 27, '#1C1C1C', NS);
  text(g, '김O준(경북고) 고려대 정치외교학과', w / 2, 734, 30, '#1C1C1C', NS);
  text(g, '김O욱(경신고) 경북대 모바일공학과 논술전형', w / 2, 776, 30, '#1C1C1C', NS);
  g.fillStyle = '#E8DDE0'; g.fillRect(140, 808, w - 280, 3);
  text(g, '2020~2026 의·치·한·약·수 매년 합격', w / 2, 856, 36, '#1C1C1C', NS);
  text(g, '서울대 · 연세대 · 고려대 · KAIST', w / 2, 902, 32, '#555', NS);
  text(g, '구멍없이 꼼꼼한 수학학원 트루매쓰', w / 2, 1010, 44, '#F6D98A');
});
const banner = plane(BW, BHt, new THREE.MeshStandardMaterial({ map: banT, roughness: .9, side: THREE.DoubleSide }), 0, -BHt / 2, 0, BAN);
banner.castShadow = true;
// 끈
for (const sx of [-1, 1]) box(.05, .6, .05, M('#333'), sx * (BW / 2 - .2), .25, -.05, BAN, false);
// 접힌 모서리 (클릭 포인트)
const cornerShape = new THREE.Shape(); cornerShape.moveTo(0, 0); cornerShape.lineTo(-1.5, 0); cornerShape.lineTo(0, 1.5); cornerShape.lineTo(0, 0);
const cornerM = new THREE.MeshStandardMaterial({ color: '#F2C14E', emissive: '#E2A21A', emissiveIntensity: .5, side: THREE.DoubleSide, roughness: .4, metalness: .3 });
const corner = new THREE.Mesh(new THREE.ShapeGeometry(cornerShape), cornerM);
corner.position.set(BW / 2, -BHt, .03); BAN.add(corner);
const cornerT = ctex(256, 96, (g, w, h) => { g.fillStyle = '#F2C14E'; g.beginPath(); g.roundRect(0, 0, w, h, 48); g.fill(); text(g, '실적 보기 ▶', w / 2, h / 2 + 2, 40, '#5A0F24', BH); });
const cornerTag = plane(1.6, .6, glow(cornerT), BW / 2 - 1.05, -BHt + 2.05, .05, BAN);
const cornerHit = plane(2.4, 2.8, new THREE.MeshBasicMaterial({ visible: false }), BW / 2 - 1, -BHt + 1.3, .1, BAN);
const bannerHit = plane(BW, BHt, new THREE.MeshBasicMaterial({ visible: false }), 0, -BHt / 2, .08, BAN);

// ---------- 나무·가로등·주변 건물·구름 ----------
function tree(x, z, s = 1) {
  const t = new THREE.Group(); t.position.set(x, 0, z); OUT.add(t);
  const tr = new THREE.Mesh(new THREE.CylinderGeometry(.15 * s, .2 * s, 2 * s, 8), M('#6B4B35')); tr.position.y = s; tr.castShadow = true; t.add(tr);
  const lf = new THREE.Mesh(new THREE.IcosahedronGeometry(1.4 * s, 0), M('#5E9E4A', { flatShading: true })); lf.position.y = 2.7 * s; lf.castShadow = true; t.add(lf);
}
// 실제 이웃 건물 (구글 지도·원장님 사진 참고)
function brickTex(base, line) {
  return ctex(256, 256, (g, w, h) => {
    g.fillStyle = base; g.fillRect(0, 0, w, h);
    g.strokeStyle = line; g.lineWidth = 2;
    for (let y = 0; y <= h; y += 16) { g.beginPath(); g.moveTo(0, y); g.lineTo(w, y); g.stroke(); }
    for (let y = 0; y < h; y += 16) for (let x = (y / 16) % 2 ? 0 : 24; x <= w; x += 48) { g.beginPath(); g.moveTo(x, y); g.lineTo(x, y + 16); g.stroke(); }
    for (let i = 0; i < 300; i++) { g.fillStyle = `rgba(0,0,0,${Math.random() * .05})`; g.fillRect(Math.random() * w, Math.random() * h, 24, 8); }
  }, [3, 3]);
}
function shopSign(txt, bg, fg) { return ctex(512, 96, (g, w, h) => { g.fillStyle = bg; g.fillRect(0, 0, w, h); text(g, txt, w / 2, h / 2 + 2, 46, fg, BH); }); }
function winRow(x0, x1, y, z, n, h = 1.4, parent = OUT) {
  const w = (x1 - x0) / n;
  for (let i = 0; i < n; i++) { box(w * .62, h, .06, glassM, x0 + w * (i + .5), y, z, parent, false); box(w * .7, .1, .25, M('#E8E4DC'), x0 + w * (i + .5), y - h / 2 - .05, z + .08, parent, false); }
}
// 왼쪽: 사거리 쪽으로 45° 비스듬히 이어지는 상가 (원장님 사진 참고)
{
  const L = new THREE.Group(); L.position.set(-10.6, 0, FRONT); L.rotation.y = -Math.PI / 4; OUT.add(L);
  // 로컬 좌표: 앞면 z=0, 왼쪽(−x)으로 뻗음
  box(44, .16, 4.6, M('#D3CDC4'), -18, .08, 2.4, L, false);             // 보도
  const bm = new THREE.MeshStandardMaterial({ map: brickTex('#D7D5D0', '#BDBAB3'), roughness: .9 });
  box(9, 10.2, 6, bm, -4.7, 5.1, -3.1, L);
  box(9.2, .3, 6.2, M('#9C9A95'), -4.7, 10.35, -3.1, L);
  box(9, .35, .3, M('#8D9197'), -4.7, 3.4, -.05, L);
  const shops = [['카페', '#F1C232', '#2A2A2A'], ['부동산', '#2F6DB5', '#fff'], ['분식', '#E25B3A', '#fff']];
  shops.forEach(([t, bg, fg], i) => {
    const x = -7.6 + i * 2.95;
    box(2.6, 2.4, .08, glassM, x, 1.4, -.08, L, false);
    box(2.6, .7, .2, [M(bg), M(bg), M(bg), M(bg), glow(shopSign(t, bg, fg)), M(bg)], x, 2.95, 0, L);
  });
  winRow(-9.2, -.2, 5.4, -.05, 4); winRow(-9.2, -.2, 8.4, -.05, 4);
  // 이어지는 낮은 상가들
  [[-14, 7, '#CFC7BB', '세탁소', '#3E9C6A'], [-22, 9, '#E1DAD0', '학원', '#7A4FB5'], [-30, 6, '#C9CDD3', '편의점', '#2F6DB5']].forEach(([x, h, col, t, bg]) => {
    box(7.6, h, 6, M(col), x, h / 2, -3.1, L);
    box(7, 2.4, .08, glassM, x, 1.4, -.08, L, false);
    box(6.4, .7, .2, [M(bg), M(bg), M(bg), M(bg), glow(shopSign(t, bg, '#fff')), M(bg)], x, 2.95, 0, L);
    if (h > 7) winRow(x - 3.6, x + 3.6, h - 2.6, -.05, 3);
  });
  for (const x of [-3, -11, -19, -27]) {
    const t = new THREE.Group(); t.position.set(x, 0, 3.6); L.add(t);
    const tr = new THREE.Mesh(new THREE.CylinderGeometry(.15, .2, 2, 8), M('#6B4B35')); tr.position.y = 1; tr.castShadow = true; t.add(tr);
    const lf = new THREE.Mesh(new THREE.IcosahedronGeometry(1.4, 0), M('#5E9E4A', { flatShading: true })); lf.position.y = 2.7; lf.castShadow = true; t.add(lf);
  }
  const lp = new THREE.Group(); lp.position.set(-7, 0, 4.2); L.add(lp);
  box(.15, 7, .15, M('#55595f'), 0, 3.5, 0, lp); box(1.6, .1, .15, M('#55595f'), .75, 7, 0, lp); box(.5, .15, .3, M('#ddd', { emissive: '#fff8e0', emissiveIntensity: .3 }), 1.5, 6.9, 0, lp);
}
// 오른쪽: 주차장 + 뒤쪽 아파트
{
  const R = new THREE.Group(); OUT.add(R);
  box(3.4, .06, 10.5, M('#6F6C69', { roughness: .95 }), 15.25, .03, -.2, R, false);
  for (const x of [13.8, 16.7]) box(.1, .02, 4.8, M('#F4F1EA'), x, .07, -2.4, R, false);
  box(3.4, 1.2, .25, M('#CFC9C0'), 15.25, .6, -5.4, R); box(.25, 1.2, 10.5, M('#CFC9C0'), 17.05, .6, -.2, R);                        // 뒤 담장
  const car = new THREE.Group(); car.position.set(15.25, 0, -2.4); R.add(car);
  const cb = new THREE.Mesh(new RoundedBoxGeometry(1.9, .7, 4.2, 3, .2), M('#1E2733', { roughness: .3, metalness: .5 })); cb.position.y = .65; cb.castShadow = true; car.add(cb);
  const ct = new THREE.Mesh(new RoundedBoxGeometry(1.7, .55, 2.2, 3, .2), M('#25303C', { roughness: .15, metalness: .6 })); ct.position.set(0, 1.2, -.2); ct.castShadow = true; car.add(ct);
  for (const x of [-.85, .85]) for (const z of [-1.3, 1.3]) { const w = new THREE.Mesh(new THREE.CylinderGeometry(.33, .33, .25, 16), M('#111')); w.rotation.z = Math.PI / 2; w.position.set(x, .33, z); car.add(w); }
  for (const x of [14, 16.5]) { const c = new THREE.Mesh(new THREE.ConeGeometry(.22, .7, 12), M('#F26B1D')); c.position.set(x, .35, 4.4); R.add(c); }
  const noP = ctex(256, 96, (g, w, h) => { g.fillStyle = '#fff'; g.fillRect(0, 0, w, h); text(g, '주차금지', w / 2, h / 2 + 2, 44, '#D7263D', BH); });
  plane(1.2, .45, flat(noP), 15.25, 1.6, -5.26, R);
  const aptT = ctex(256, 512, (g, w, h) => {
    g.fillStyle = '#EDE6DA'; g.fillRect(0, 0, w, h);
    for (let y = 8; y < h; y += 26) for (let x = 14; x < w; x += 60) { g.fillStyle = '#7E98A8'; g.fillRect(x, y, 38, 15); }
    g.fillStyle = '#C46B4B'; g.fillRect(0, 0, w, 10);
  }, [2, 3]);
  const aptM = new THREE.MeshStandardMaterial({ map: aptT, roughness: .8 });
  [[26, -24, 34], [44, -32, 40], [-34, -40, 30], [6, -40, 38]].forEach(([x, z, h]) => box(16, h, 6, aptM, x, h / 2, z, R));
}
// SNS 바닥 타일 (주차장 옆으로 이어진 보도)
function openLink(url) { window.gtag?.('event', 'sns_click', { url }); const a = document.createElement('a'); a.href = url; a.target = '_blank'; a.rel = 'noopener'; document.body.appendChild(a); a.click(); a.remove(); }
const SNS = [
  ['blog', '네이버 블로그', 'https://blog.naver.com/truemathplus', (c, s) => { c.fillStyle = '#03C75A'; c.beginPath(); c.roundRect(0, 0, s, s, 52); c.fill(); text(c, 'blog', s / 2, s / 2 + 4, 92, '#fff', '"Noto Sans KR",sans-serif'); }],
  ['band', '네이버 밴드', 'https://band.us/@truemath', (c, s) => { c.fillStyle = '#06C755'; c.beginPath(); c.roundRect(0, 0, s, s, 52); c.fill(); c.strokeStyle = '#fff'; c.lineWidth = 22; c.beginPath(); c.moveTo(s * .38, s * .2); c.lineTo(s * .38, s * .72); c.stroke(); c.beginPath(); c.arc(s * .52, s * .6, s * .15, 0, 7); c.stroke(); }],
  ['insta', '인스타그램', 'https://www.instagram.com/_truemath_/', (c, s) => { const g = c.createLinearGradient(0, s, s, 0); g.addColorStop(0, '#FEDA75'); g.addColorStop(.35, '#FA7E1E'); g.addColorStop(.6, '#D62976'); g.addColorStop(1, '#4F5BD5'); c.fillStyle = g; c.beginPath(); c.roundRect(0, 0, s, s, 52); c.fill(); c.strokeStyle = '#fff'; c.lineWidth = 18; c.beginPath(); c.roundRect(s * .2, s * .2, s * .6, s * .6, 46); c.stroke(); c.beginPath(); c.arc(s / 2, s / 2, s * .15, 0, 7); c.stroke(); c.fillStyle = '#fff'; c.beginPath(); c.arc(s * .69, s * .31, 12, 0, 7); c.fill(); }],
];
const snsHits = [], snsSigns = [];
SNS.forEach(([k, name, url, icon], i) => {
  const t = ctex(512, 600, (c, w, h) => {
    c.fillStyle = '#FFFFFF'; c.beginPath(); c.roundRect(0, 0, w, h, 40); c.fill();
    c.save(); c.translate(116, 60); icon(c, 280); c.restore();
    text(c, name, w / 2, 420, 54, '#16181D', BH); text(c, '눌러서 바로가기 ↗', w / 2, 505, 34, '#D7263D', NS);
  });
  // 서 있는 입간판: 정문 오른쪽 ~ 주차장 오른쪽
  const g = new THREE.Group(); g.position.set(10.4 + i * 2.13, 0, FRONT + 2.3); g.rotation.y = -.12; g.scale.setScalar(.64); OUT.add(g);
  const face = new THREE.MeshBasicMaterial({ map: t, toneMapped: false });
  const edge = M('#2A2D33', { roughness: .5 });
  const sign = box(2.4, 2.8, .22, [edge, edge, edge, edge, face, edge], 0, 2.1, 0, g);
  sign.userData = { url, sns: k }; snsHits.push(sign);
  for (const dx of [-.8, .8]) box(.1, .8, .1, M('#55595f'), dx, .45, 0, g);
  box(2.2, .12, .7, M('#55595f'), 0, .06, 0, g);
  g.userData.y0 = 0; snsSigns.push(g);
});
const clouds = [];
for (let i = 0; i < 6; i++) {
  const c = new THREE.Group();
  for (let j = 0; j < 4; j++) { const s = new THREE.Mesh(new THREE.IcosahedronGeometry(2 + Math.random() * 1.5, 1), new THREE.MeshStandardMaterial({ color: '#fff', flatShading: true, roughness: 1 })); s.position.set(j * 2.4, Math.random(), Math.random()); c.add(s); }
  c.position.set(-80 + i * 32, 38 + Math.random() * 10, -60 - Math.random() * 30); scene.add(c); clouds.push(c);
}

// ---------- 층 클릭 영역 + 하이라이트 ----------
const floorHits = {};
const hiM = new THREE.MeshBasicMaterial({ color: '#FFD23F', transparent: true, opacity: 0, depthWrite: false });
for (const n of [2, 3, 4]) {
  const h = box(12.4, FH - .1, 10.4, new THREE.MeshBasicMaterial({ visible: false }), 0, floorY(n) + FH / 2, 0, OUT, false);
  h.userData.floor = n; floorHits[n] = h;
  const hl = box(12.5, FH - .2, .1, hiM.clone(), 0, floorY(n) + FH / 2, FRONT + .32, OUT, false); h.userData.hl = hl;
}

// ================= 교실 =================
prog(45, '교실을 꾸미는 중…');
const ROOMS = {};
const woodM = M('#C98A4F', { roughness: .55 }), wallM = M('#EEEBE5'), legM = M('#9AA0A6', { metalness: .4, roughness: .4 });
const acrylM = new THREE.MeshStandardMaterial({ color: '#ffffff', transparent: true, opacity: .18, roughness: .05, depthWrite: false });
function shell(ox, floorColor) {
  const g = new THREE.Group(); g.position.set(ox, 0, 0); scene.add(g);
  const tile = ctex(256, 256, (c, w, h) => { c.fillStyle = floorColor; c.fillRect(0, 0, w, h); c.strokeStyle = 'rgba(0,0,0,.07)'; c.lineWidth = 3; for (let i = 0; i <= w; i += 128) { c.beginPath(); c.moveTo(i, 0); c.lineTo(i, h); c.moveTo(0, i); c.lineTo(w, i); c.stroke(); } }, [8, 6]);
  box(17, .2, 12, new THREE.MeshStandardMaterial({ map: tile, roughness: .6 }), 0, -.1, 0, g, false);
  box(17, 4.4, .25, wallM, 0, 2.2, -6, g, false);
  box(.25, 4.4, 12, wallM, -8.5, 2.2, 0, g, false);
  box(.25, 4.4, 12, wallM, 8.5, 2.2, 0, g, false);
  // 오른쪽 창
  box(.1, 1.9, 4.5, glassM, 8.35, 2.4, -1.5, g, false);
  // 바닥 테두리 (단면 느낌)
  box(17.3, .6, .4, M('#2A2D33'), 0, -.3, 6.1, g, false);
  // 천장 조명 (떠 있는 띠)
  for (const x of [-4, 0, 4]) box(2.2, .08, .7, new THREE.MeshBasicMaterial({ color: '#FFFFFF' }), x, 4.6, -1, g, false);
  const L = new THREE.PointLight('#FFF6E8', 22, 22, 1.6); L.position.set(0, 4.2, 1); g.add(L);
  return g;
}
function person(g, x, z, shirt, sitting = true, ry = Math.PI, hair = '#1B1B1E') {
  const p = new THREE.Group(); p.position.set(x, 0, z); p.rotation.y = ry; g.add(p);
  const y0 = sitting ? .5 : 0;
  if (!sitting) { box(.22, .8, .22, M('#3A3F48'), -.13, .4, 0, p); box(.22, .8, .22, M('#3A3F48'), .13, .4, 0, p); }
  const body = new THREE.Mesh(new THREE.CapsuleGeometry(.32, .55, 4, 10), M(shirt)); body.position.y = y0 + .75; body.castShadow = true; p.add(body);
  const head = new THREE.Mesh(new THREE.SphereGeometry(.26, 20, 16), M('#F1D3BF')); head.position.y = y0 + 1.42; head.castShadow = true; p.add(head);
  const hr = new THREE.Mesh(new THREE.SphereGeometry(.28, 20, 12, 0, Math.PI * 2, 0, Math.PI * .55), M(hair)); hr.position.y = y0 + 1.46; hr.rotation.x = .25; p.add(hr);
  return p;
}
function desk(g, x, z, withKid, shirt) {
  box(1.3, .07, .7, woodM, x, .76, z, g);
  for (const dx of [-.58, .58]) box(.05, .74, .6, legM, x + dx, .38, z, g);
  box(1.3, .5, .02, acrylM, x, 1.05, z - .36, g, false);
  box(.02, .5, .7, acrylM, x - .65, 1.05, z, g, false);
  box(.5, .06, .5, M('#6B4430'), x, .47, z + .55, g); box(.5, .55, .06, M('#6B4430'), x, .78, z + .8, g);
  if (withKid) person(g, x, z + .55, shirt, true, Math.PI);
  box(.45, .01, .32, M('#FFFFFF'), x - .2, .8, z + .05, g, false);
}
function chalk(draw) {
  return ctex(1400, 460, (g, w, h) => {
    g.fillStyle = '#23463A'; g.fillRect(0, 0, w, h);
    for (let i = 0; i < 60; i++) { g.fillStyle = 'rgba(255,255,255,.025)'; g.beginPath(); g.ellipse(Math.random() * w, Math.random() * h, 120, 30, Math.random(), 0, 7); g.fill(); }
    g.strokeStyle = '#B98A55'; g.lineWidth = 18; g.strokeRect(0, 0, w, h);
    draw(g, w, h);
  });
}
function board(g, t) {
  box(8.6, 2.7, .1, new THREE.MeshStandardMaterial({ map: t, roughness: .9 }), 0, 2.45, -5.82, g, false);
  box(8.8, .08, .25, M('#B98A55'), 0, 1.08, -5.75, g, false);
  // 교단 (높이 15cm)
  box(9.6, .15, 1.8, M('#9C7650'), 0, .075, -4.85, g);
}
function notebook(draw) {
  const t = ctex(1200, 800, (g, w, h) => {
    g.fillStyle = '#FFFDF6'; g.fillRect(0, 0, w, h);
    g.strokeStyle = '#B9D3EE'; g.lineWidth = 2; for (let y = 120; y < h; y += 46) { g.beginPath(); g.moveTo(20, y); g.lineTo(w - 20, y); g.stroke(); }
    g.strokeStyle = '#F3A6B0'; g.beginPath(); g.moveTo(90, 0); g.lineTo(90, h); g.moveTo(w / 2 + 70, 0); g.lineTo(w / 2 + 70, h); g.stroke();
    const sh = g.createLinearGradient(w / 2 - 40, 0, w / 2 + 40, 0); sh.addColorStop(0, 'rgba(0,0,0,0)'); sh.addColorStop(.5, 'rgba(0,0,0,.22)'); sh.addColorStop(1, 'rgba(0,0,0,0)'); g.fillStyle = sh; g.fillRect(w / 2 - 40, 0, 80, h);
    draw(g, w, h);
  });
  const grp = new THREE.Group();
  const geo = new THREE.PlaneGeometry(4.2, 2.8, 24, 1);
  const pos = geo.attributes.position; for (let i = 0; i < pos.count; i++) { const x = pos.getX(i); pos.setZ(i, Math.abs(x) * .16 - (x * x) * .01); }
  geo.computeVertexNormals();
  const page = new THREE.Mesh(geo, new THREE.MeshStandardMaterial({ map: t, side: THREE.DoubleSide, roughness: .8 }));
  page.castShadow = true; grp.add(page);
  const cover = new THREE.Mesh(new THREE.PlaneGeometry(4.35, 2.95, 24, 1), M('#D7263D', { side: THREE.DoubleSide }));
  const cp = cover.geometry.attributes.position; for (let i = 0; i < cp.count; i++) { const x = cp.getX(i); cp.setZ(i, Math.abs(x) * .16 - (x * x) * .01 - .04); }
  grp.add(cover);
  return grp;
}
function stamp(g, x, y) { g.strokeStyle = '#D7263D'; g.lineWidth = 6; g.beginPath(); g.arc(x, y, 62, 0, 7); g.stroke(); text(g, '선생님', x, y - 16, 34, '#D7263D', BH); text(g, '확인', x, y + 22, 34, '#D7263D', BH); }

// ----- 2층: 안내·상담실 -----
{
  const g = shell(600, '#E3DED6'); ROOMS[2] = { g, spots: [] };
  // 원목 수납장 + TRUEMATH
  box(9, 3.6, .5, M('#5A3A2A', { roughness: .35 }), 1.5, 2, -5.6, g);
  const tm = ctex(1024, 140, (c, w, h) => { c.letterSpacing = '24px'; text(c, 'TRUEMATH', w / 2, h / 2, 110, '#FFFFFF', NS); });
  plane(5.2, .7, glow(tm), 1.5, 3.25, -5.33, g);
  for (let i = 0; i < 5; i++) box(.75, .95, .04, M(['#fff', '#F7EFD2', '#fff', '#EAF3E6', '#fff'][i]), -1 + i * .95, 2.05, -5.32, g, false);
  for (let i = 0; i < 8; i++) box(.18, .85, .55, M(['#D7263D', '#F1C232', '#2E6FB8', '#3D9A5B', '#E8E3D9', '#D7263D', '#14161A', '#F1C232'][i]), 2.4 + i * .22, 1.0, -5.3, g);
  // 상담 테이블
  box(3.2, .08, 1.6, M('#FAFAFA'), -.5, .78, -1.5, g);
  for (const dx of [-1.5, 1.5]) for (const dz of [-.7, .7]) box(.05, .76, .05, M('#222'), -.5 + dx, .38, -1.5 + dz, g);
  const ch = (x, z, r) => { const c = new THREE.Group(); c.position.set(x, 0, z); c.rotation.y = r; g.add(c); box(.55, .06, .55, M('#2A2A2A'), 0, .48, 0, c); box(.55, .4, .06, M('#7A4F33'), 0, .82, .27, c); for (const a of [-.22, .22]) for (const b of [-.22, .22]) box(.04, .46, .04, M('#7A4F33'), a, .23, b, c); };
  ch(-1.2, -.2, 0); ch(-.1, -.2, 0); ch(-.5, -2.8, Math.PI);
  person(g, -.5, -2.75, '#2C3A55', true, 0, '#2a2a2a');
  person(g, -1.2, -.25, '#5C5F66', true, Math.PI, '#3b2b22');
  person(g, -.1, -.25, '#CFD3D8', true, Math.PI);
  box(.5, .01, .35, M('#fff'), -.5, .83, -1.6, g, false);
  // 안내 데스크
  box(2.6, 1.05, .8, M('#F4F4F2'), -5.6, .53, -3.6, g); box(.9, .55, .05, M('#E9E9E9'), -5.6, 1.35, -3.8, g);
  // 지도 포스터 (왼쪽 벽)
  const mapT = ctex(400, 560, (c, w, h) => { c.fillStyle = '#F4F7F2'; c.fillRect(0, 0, w, h); c.strokeStyle = '#E9A23B'; c.lineWidth = 14; c.beginPath(); c.moveTo(60, 0); c.lineTo(150, 260); c.lineTo(360, 400); c.stroke(); c.strokeStyle = '#D7263D'; c.lineWidth = 6; c.beginPath(); c.moveTo(150, 260); c.lineTo(110, 540); c.stroke(); for (let i = 0; i < 9; i++) { c.fillStyle = '#D7263D'; c.beginPath(); c.arc(90 + Math.random() * 230, 60 + Math.random() * 420, 7, 0, 7); c.fill(); } text(c, '오시는 길', w / 2, 30, 30, '#333', BH); });
  plane(1.6, 2.2, flat(mapT), -8.35, 2.3, -.6, g, Math.PI / 2);
  // 출결 키오스크 (실제 학원 키오스크처럼)
  const kiosk = ctex(300, 460, (c, w, h) => {
    c.fillStyle = '#1C2230'; c.fillRect(0, 0, w, h);
    text(c, '트루매쓰학원', 70, 26, 18, '#fff', NS);
    c.fillStyle = '#C8553D'; c.beginPath(); c.roundRect(22, 70, 122, 250, 14); c.fill();
    c.fillStyle = '#2F68C9'; c.beginPath(); c.roundRect(156, 70, 122, 250, 14); c.fill();
    text(c, '수강료 결제', 83, 110, 22, '#fff', BH); text(c, '출석체크', 217, 110, 24, '#fff', BH);
    c.strokeStyle = '#fff'; c.lineWidth = 4; c.strokeRect(55, 190, 56, 38); check(c, 195, 185, 44, '#fff', 6);
    c.fillStyle = '#2B4FD8'; c.fillRect(0, 380, w, 80); text(c, '저자세 · 고대비 · 직원호출', w / 2, 420, 18, '#fff', NS);
  });
  const kg = new THREE.Group(); kg.position.set(6.9, 0, .2); kg.rotation.y = -.75; kg.scale.setScalar(1.15); g.add(kg);
  box(1.1, .06, .8, M('#F2F2F0'), 0, .03, 0, kg);
  box(.7, 1.5, .45, M('#F2F2F0', { roughness: .4 }), 0, .8, 0, kg);
  const ks = box(.78, 1.25, .1, [M('#EDEDED'), M('#EDEDED'), M('#EDEDED'), M('#EDEDED'), glow(kiosk), M('#EDEDED')], 0, 2.15, .12, kg); ks.rotation.x = -.18;
  // 초록 벤치 + 유리 칸막이 '상담실'
  const bench = new THREE.Mesh(new RoundedBoxGeometry(2.4, .5, .7, 3, .12), M('#B8D14A')); bench.position.set(2.6, .45, 3.2); bench.castShadow = true; g.add(bench);
  const gl = ctex(200, 700, (c, w, h) => { ['상', '담', '실'].forEach((s, i) => text(c, s, w / 2, 140 + i * 200, 150, 'rgba(60,60,60,.75)', NS)); });
  box(.06, 3.4, 3.2, acrylM, 2.4, 1.7, -2.2, g, false); plane(.7, 2.5, glow(gl), 2.44, 2, -2.2, g, Math.PI / 2);
  ROOMS[2].spots = [['consult', '상담실 · 상담과 관리', -.5, 1.6, -1.5], ['guide', '학원 안내', -5.6, 1.5, -3.2], ['attend', '출결 시스템', 6.9, 3.3, .2]];
  ROOMS[2].view = [new THREE.Vector3(600 + 1, 8.5, 15), new THREE.Vector3(600, 1.4, -.8)];
}

// ----- 3층: 초·중등 교실 -----
{
  const g = shell(720, '#DCD8D0'); ROOMS[3] = { g, spots: [] };
  board(g, chalk((c, w, h) => {
    const ch = (s, x, y, z = 54, col = '#F3F1EA') => text(c, s, x, y, z, col, PEN, 'left');
    ch('0746  무게중심', 60, 70, 64, '#FFE89A');
    ch('점 G는 △ABC의 무게중심,  AE = 16 cm', 60, 150);
    ch('AG : GD = 2 : 1', 60, 230, 62);
    ch('HG : GE = 1 : 2', 60, 305, 62); ch('→  HG = 16 × 1/6', 60, 380, 62, '#FFC9D2');
    c.strokeStyle = '#F3F1EA'; c.lineWidth = 5; c.beginPath(); c.moveTo(1050, 60); c.lineTo(880, 400); c.lineTo(1260, 400); c.closePath(); c.stroke();
    c.beginPath(); c.moveTo(1050, 60); c.lineTo(1070, 400); c.stroke();
    c.fillStyle = '#FFE89A'; c.beginPath(); c.arc(1063, 287, 9, 0, 7); c.fill(); ch('G', 1080, 285, 46, '#FFE89A');
    ch('서술형으로 쓰기!', 1000, 445, 40, '#BFE3C9');
  }));
  person(g, 3.2, -4.9, '#E8D8BE', false, .3, '#3b2b22').position.y = .15;
  for (let r = 0; r < 3; r++) for (let col = 0; col < 3; col++) desk(g, -3.6 + col * 3.6, -2.2 + r * 2.4, !(r === 2 && col === 0), ['#1F2633', '#2D3B55', '#3A3F48', '#20232A'][(r + col) % 4]);
  const nb = notebook((c, w, h) => {
    text(c, '오답노트', 130, 80, 76, '#D7263D', BH, 'left');
    const pen = (s, x, y, col = '#1E2A44', z = 60) => text(c, s, x, y, z, col, PEN, 'left');
    pen('3x + 5 = 2x − 1', 120, 190); pen('x = 4', 120, 260, '#555'); pen('✗', 300, 255, '#D7263D', 80);
    pen('왜 틀렸나? → 이항할 때 부호!', 110, 360, '#D7263D', 54);
    pen('3x − 2x = −1 − 5', 120, 460); pen('x = −6', 120, 530); check(c, 320, 495, 56);
    text(c, '다시 풀기', w / 2 + 100, 80, 70, '#1E2A44', BH, 'left');
    pen('1회 ✓  2회 ✓  3회 ✓', w / 2 + 100, 190);
    pen('직접 채점 · 서술형', w / 2 + 100, 290, '#2E6FB8');
    pen('답지는 학원 보관', w / 2 + 100, 370, '#2E6FB8');
    pen('알 때까지 반복!', w / 2 + 100, 480, '#D7263D', 66);
    stamp(c, w - 140, h - 130);
  });
  nb.position.set(3.6, 3.4, 2.2); nb.rotation.set(-.55, -.12, 0); nb.scale.setScalar(.9); nb.userData.y = 3.4; g.add(nb); ROOMS[3].note = nb;
  // 테스트지
  const tp = ctex(300, 400, (c, w, h) => { c.fillStyle = '#fff'; c.fillRect(0, 0, w, h); text(c, '누적테스트', w / 2, 40, 36, '#222', BH); for (let i = 0; i < 6; i++) { c.fillStyle = '#ccc'; c.fillRect(30, 90 + i * 48, 240, 6); check(c, 240, 70 + i * 48, 26, i === 3 ? '#999' : RED, 5); } });
  const paper = plane(.6, .8, flat(tp), -3.6, .81, 2.6, g); paper.rotation.x = -Math.PI / 2;
  // 수요 클리닉 달력 (왼쪽 벽)
  const cal = ctex(420, 420, (c, w, h) => { c.fillStyle = '#fff'; c.fillRect(0, 0, w, h); c.fillStyle = RED; c.fillRect(0, 0, w, 80); text(c, '이번 주', w / 2, 42, 40, '#fff', BH); ['월', '화', '수', '목', '금'].forEach((d, i) => { const on = i === 2; c.fillStyle = on ? '#FFE89A' : '#F3F1EC'; c.fillRect(20 + i * 78, 110, 70, 200); text(c, d, 55 + i * 78, 140, 34, on ? RED : '#333', BH); text(c, on ? '클리닉' : '수업', 55 + i * 78, 230, 22, on ? RED : '#888', NS); }); text(c, '수요일은 클리닉만!', w / 2, 370, 34, RED, BH); });
  plane(1.7, 1.7, flat(cal), -8.35, 2.5, -1, g, Math.PI / 2);
  ROOMS[3].spots = [['msBoard', '칠판 · 수업', -2.5, 3.9, -5.6], ['msNote', '오답노트 (학생 책상 위)', 3.6, 5, 2.2], ['msTest', '누적 테스트 시스템', -3.6, 1.4, 2.6], ['clinic', '수요 클리닉', -8.2, 3.6, -1]];
  ROOMS[3].view = [new THREE.Vector3(720 + 1.5, 7.6, 13.5), new THREE.Vector3(720, 2, -1.5)];
}

// ----- 4층: 고등 교실 + 자습실 -----
{
  const g = shell(840, '#D9D6D0'); ROOMS[4] = { g, spots: [] };
  board(g, chalk((c, w, h) => {
    const ch = (s, x, y, z = 54, col = '#F3F1EA') => text(c, s, x, y, z, col, PEN, 'left');
    ch('미적분Ⅰ · 극값', 60, 70, 64, '#FFE89A');
    ch("f(x) = x³ − 3x", 60, 160, 60);
    ch("f'(x) = 3x² − 3 = 0", 60, 240, 60);
    ch('x = −1 (극대),  x = 1 (극소)', 60, 320, 56, '#FFC9D2');
    ch('내신 + 수능, 한 번에', 60, 410, 46, '#BFE3C9');
    c.strokeStyle = '#8FB7A6'; c.lineWidth = 3; c.beginPath(); c.moveTo(860, 240); c.lineTo(1320, 240); c.moveTo(1090, 60); c.lineTo(1090, 420); c.stroke();
    c.strokeStyle = '#FFE89A'; c.lineWidth = 6; c.beginPath();
    for (let i = 0; i <= 80; i++) { const x = -2.2 + i * 4.4 / 80, y = x ** 3 - 3 * x; const px = 1090 + x * 100, py = 240 - y * 45; i ? c.lineTo(px, py) : c.moveTo(px, py); } c.stroke();
  }));
  person(g, -3, -4.9, '#2E3440', false, -.3).position.y = .15;
  for (let r = 0; r < 3; r++) for (let col = 0; col < 2; col++) desk(g, -5 + col * 3.6, -2.2 + r * 2.4, !(r === 1 && col === 1), ['#F2F2F2', '#1F2633', '#3A3F48', '#2D3B55'][(r + col) % 4]);
  // 자습실 칸막이 (오른쪽)
  box(.06, 3.6, 8, acrylM, 3.2, 1.8, .5, g, false);
  const ss = ctex(220, 900, (c, w, h) => { ['자', '습', '실'].forEach((s, i) => text(c, s, w / 2, 110 + i * 150, 120, 'rgba(110,100,90,.9)', NS)); c.save(); c.translate(w / 2, 680); c.rotate(Math.PI / 2); text(c, 'Study & Test', 0, 0, 64, 'rgba(110,100,90,.9)', NS); c.restore(); });
  plane(.8, 3.3, glow(ss), 3.25, 2.2, -1.5, g, Math.PI / 2);
  for (let i = 0; i < 3; i++) {
    const z = -3.6 + i * 2.6;
    box(1.6, .07, 1.2, M('#E7DCC8'), 7.4, .78, z, g); box(1.6, 1.4, .06, M('#E7DCC8'), 7.4, 1.25, z - .6, g); box(.06, 1.4, 1.2, M('#E7DCC8'), 6.6, 1.25, z, g);
    box(.55, .06, .55, M('#A6D13B'), 6.4, .47, z, g); box(.06, .6, .55, M('#A6D13B'), 6.1, .8, z, g);
    if (i !== 1) person(g, 6.4, z, i ? '#5E6B4E' : '#C9B8A0', true, Math.PI / 2);
  }
  const nb = notebook((c, w, h) => {
    text(c, '고등부 오답', 130, 80, 72, '#D7263D', BH, 'left');
    const pen = (s, x, y, col = '#1E2A44', z = 56) => text(c, s, x, y, z, col, PEN, 'left');
    pen('∫₀¹ (2x + 1) dx = 1  ✗', 110, 190); pen('→ [x² + x]₀¹ = 2', 110, 270, '#2E6FB8', 60); check(c, 450, 235, 52);
    pen("f'(x)=0 이면 극값?", 110, 380, '#D7263D'); pen('→ 부호 변화 확인!', 110, 450, '#D7263D');
    pen('수업 전 질문 보내기 ✓', 110, 560);
    text(c, '관리 체크', w / 2 + 100, 80, 66, '#1E2A44', BH, 'left');
    pen('① 수업 전 질문 ✓', w / 2 + 100, 190); pen('② 숙제 검사 ✓', w / 2 + 100, 270); pen('③ 카톡 풀이영상 ✓', w / 2 + 100, 350); pen('④ 약점 개별 과제 ✓', w / 2 + 100, 430);
    pen('수요 클리닉에서 마무리', w / 2 + 100, 540, '#D7263D');
    stamp(c, w - 140, h - 120);
  });
  nb.position.set(-1.4, 3.4, 2.4); nb.rotation.set(-.55, .12, 0); nb.scale.setScalar(.9); nb.userData.y = 3.4; g.add(nb); ROOMS[4].note = nb;
  const dd = ctex(420, 300, (c, w, h) => { c.fillStyle = '#14161A'; c.fillRect(0, 0, w, h); text(c, '내신 D-35', w / 2, 90, 66, '#FFE89A', BH); text(c, '시험 5~6주 전 내신 모드', w / 2, 175, 28, '#fff', NS); text(c, '수요일 = 클리닉', w / 2, 240, 30, '#FF8A9A', BH); });
  plane(1.8, 1.3, glow(dd), -8.35, 2.6, -1, g, Math.PI / 2);
  ROOMS[4].spots = [['hsBoard', '칠판 · 고등 수업', -1.5, 3.9, -5.6], ['hsNote', '고등부 오답시스템', -1.4, 5, 2.4], ['study', '자습실', 7, 2.6, -1], ['clinic', '수요 클리닉', -8.2, 3.6, -1]];
  ROOMS[4].view = [new THREE.Vector3(840 + 1, 7.8, 14), new THREE.Vector3(840, 1.8, -1)];
}

// ================= 라벨(태그) =================
prog(75, '안내판을 다는 중…');
const tags = [];
function addTag(label, pos, where, onClick, cls = '') {
  const b = document.createElement('button'); b.type = 'button'; b.className = 'tag ' + cls; b.innerHTML = '<i></i>' + label;
  b.addEventListener('click', e => { e.stopPropagation(); onClick(); });
  $('#labels').appendChild(b); tags.push({ b, pos, where });
}
for (const n of [2, 3, 4]) addTag(`${n}층 ${floorNames[n]}`, new THREE.Vector3(-10.5, floorY(n) + FH / 2, FRONT), 'out', () => goFloor(n), 'fl');
addTag('학원 소식', new THREE.Vector3(11.25, 11.1, 3.8), 'out', () => openSpot('news'));
addTag('실적 보기', new THREE.Vector3(bx + BW / 2 - .6, byTop - BHt - .1, FRONT + .4), 'out', bannerClick, 'still');
for (const n of [2, 3, 4]) {
  const R = ROOMS[n]; R.hits = [];
  for (const [key, label, x, y, z] of R.spots) {
    addTag(label, new THREE.Vector3(R.g.position.x + x, y, z), n, () => openSpot(key));
    const s = new THREE.Mesh(new THREE.SphereGeometry(.9, 8, 6), new THREE.MeshBasicMaterial({ visible: false })); s.position.set(x, y - .6, z); s.userData.key = key; R.g.add(s); R.hits.push(s);
  }
  if (R.note) { R.note.traverse(o => { if (o.isMesh) { o.userData.key = n === 3 ? 'msNote' : 'hsNote'; R.hits.push(o); } }); }
}

// ================= 상태 · 카메라 =================
let state = 'out', tw = null, busy = false;
const wide = () => stage.clientWidth > 900;
const HOME = [new THREE.Vector3(34, 13, 44), new THREE.Vector3(1.5, 6.2, 2)];
function limits(s) {
  // 자유롭게 돌리고·확대·이동 (땅 밑으로만 안 내려가게)
  if (s === 'out') Object.assign(controls, { minDistance: 6, maxDistance: 120, minPolarAngle: 0, maxPolarAngle: .495 * Math.PI, minAzimuthAngle: -Infinity, maxAzimuthAngle: Infinity });
  else Object.assign(controls, { minDistance: 2, maxDistance: 30, minPolarAngle: 0, maxPolarAngle: .49 * Math.PI, minAzimuthAngle: -Infinity, maxAzimuthAngle: Infinity });
}
function fly(p, t, dur, done) {
  if (reduce || !dur) { camera.position.copy(p); controls.target.copy(t); controls.update(); done?.(); return; }
  tw = { p0: camera.position.clone(), t0: controls.target.clone(), p1: p.clone(), t1: t.clone(), s: performance.now(), d: dur * 1000, done };
}
const fade = on => new Promise(r => { $('#fade').style.opacity = on ? 1 : 0; setTimeout(r, reduce ? 0 : 380); });
const skyBg = scene.background, roomBg = new THREE.Color('#E9E4DA');
function setUI() {
  scene.background = state === 'out' ? skyBg : roomBg; scene.fog.near = state === 'out' ? 90 : 400; scene.fog.far = state === 'out' ? 230 : 600;
  clouds.forEach(c => c.visible = state === 'out');
  const inRoom = state !== 'out';
  $('#back').style.display = inRoom ? 'block' : 'none';
  $('#intro').style.opacity = inRoom ? 0 : 1;
  $('#hint').textContent = inRoom ? '빨간 점이 있는 곳을 눌러 보세요' : '드래그 회전 · 휠/두 손가락 확대 · 우클릭/두 손가락 이동';
  window.TMsheetClose?.();
}
async function goFloor(n) {
  if (busy || state === n) return; busy = true;
  if (state === 'out') {
    const y = floorY(n) + FH / 2;
    await new Promise(r => fly(new THREE.Vector3(3, y + 1, FRONT + 9), new THREE.Vector3(0, y, 0), 1, r));
  }
  await fade(1);
  state = n; limits(n); const [p, t] = ROOMS[n].view;
  camera.position.copy(p).add(new THREE.Vector3(0, 2, 6)); controls.target.copy(t); controls.update();
  setUI(); await fade(0);
  fly(p, t, 1.1, () => { busy = false; });
  if (reduce) busy = false;
}
async function goOut() {
  if (busy || state === 'out') return; busy = true;
  await fade(1); state = 'out'; limits('out');
  camera.position.set(4, 9, FRONT + 14); controls.target.copy(HOME[1]); controls.update();
  setUI(); await fade(0);
  fly(HOME[0], HOME[1], 1.2, () => { busy = false; }); if (reduce) busy = false;
}
function openSpot(key) {
  if (key === 'news') { window.TMsheetClose?.(); document.getElementById('news')?.scrollIntoView({ behavior: 'smooth' }); return; }
  window.TMsheet?.(key);
}

// 현수막 애니메이션 → 실적 팝업
let wave = 0;
const bits = new THREE.Group(); OUT.add(bits);
function bannerClick() {
  if (state !== 'out') { window.TMresults?.(); return; }
  wave = performance.now();
  if (!reduce) {
    const cols = ['#FFD66B', '#D7263D', '#ffffff', '#7BD389', '#FFB3C0'];
    for (let i = 0; i < 90; i++) {
      const m = new THREE.Mesh(new THREE.PlaneGeometry(.18, .1), new THREE.MeshBasicMaterial({ color: cols[i % 5], side: THREE.DoubleSide }));
      m.position.set(bx + BW / 2 - .5, byTop - BHt + .5, FRONT + .6);
      m.userData.v = new THREE.Vector3((Math.random() - .3) * .25, Math.random() * .35 + .1, Math.random() * .25);
      bits.add(m);
    }
  }
  setTimeout(() => window.TMresults?.(), reduce ? 0 : 700);
}

// ================= 입력 =================
const ray = new THREE.Raycaster(), ptr = new THREE.Vector2();
let down = null, hover = null;
function pick(e) {
  const r = canvas.getBoundingClientRect();
  ptr.set(((e.clientX - r.left) / r.width) * 2 - 1, -((e.clientY - r.top) / r.height) * 2 + 1);
  ray.setFromCamera(ptr, camera);
  if (state === 'out') {
    const h = ray.intersectObjects([...snsHits, newsBan, cornerHit, bannerHit, ...Object.values(floorHits)], false)[0];
    if (!h) return null;
    if (h.object.userData.url) return { type: 'link', url: h.object.userData.url };
    if (h.object === newsBan) return { type: 'spot', key: 'news' };
    if (h.object === cornerHit) return { type: 'banner' };
    if (h.object === bannerHit) { const lp2 = BAN.worldToLocal(h.point.clone()); return lp2.x > BW / 2 - 2.6 && lp2.y < -BHt + 2.8 ? { type: 'banner' } : { type: 'floor', n: floorOf(h.point.y) }; }
    return { type: 'floor', n: h.object.userData.floor };
  }
  const h = ray.intersectObjects(ROOMS[state].hits, false)[0];
  return h ? { type: 'spot', key: h.object.userData.key } : null;
}
const floorOf = y => y < floorY(3) ? 2 : y < floorY(4) ? 3 : 4;
canvas.addEventListener('pointerdown', e => { down = [e.clientX, e.clientY]; controls.autoRotate = false; });
canvas.addEventListener('pointermove', e => {
  if (busy) return;
  const p = pick(e); hover = p && p.type === 'floor' ? p.n : null;
  canvas.classList.toggle('hot', !!p);
});
canvas.addEventListener('pointerup', e => {
  if (!down || busy) return; const moved = Math.hypot(e.clientX - down[0], e.clientY - down[1]); down = null;
  if (moved > 6) return;
  const p = pick(e); if (!p) return;
  if (p.type === 'link') openLink(p.url); else if (p.type === 'banner') bannerClick(); else if (p.type === 'floor') goFloor(p.n); else openSpot(p.key);
});
$('#back').addEventListener('click', goOut);
window.TMhome = () => { if (state !== 'out') goOut(); else if (!busy) fly(HOME[0], HOME[1], 1.2); };
$('#floors').addEventListener('click', e => { const b = e.target.closest('button'); if (!b) return; const v = b.dataset.go; if (v === 'res') { if (state !== 'out') { window.TMresults?.(); } else bannerClick(); } else goFloor(+v); stage.scrollIntoView({ behavior: 'smooth' }); });

// ================= 크기 · 루프 =================
function resize() {
  const w = stage.clientWidth, h = stage.clientHeight;
  renderer.setSize(w, h, false); camera.aspect = w / h;
  camera.fov = w < 700 ? 55 : 40; camera.updateProjectionMatrix();
}
new ResizeObserver(resize).observe(stage); resize();

const v3 = new THREE.Vector3();
const clock = new THREE.Clock();
function loop() {
  const t = clock.getElapsedTime(), now = performance.now();
  if (tw) {
    const k = Math.min(1, (now - tw.s) / tw.d), e = k < .5 ? 4 * k ** 3 : 1 - (-2 * k + 2) ** 3 / 2;
    camera.position.lerpVectors(tw.p0, tw.p1, e); controls.target.lerpVectors(tw.t0, tw.t1, e);
    if (k === 1) { const d = tw.done; tw = null; d?.(); }
  }
  controls.enabled = !tw; controls.update(); if (controls.target.y < .3) controls.target.y = .3; if (camera.position.y < .5) camera.position.y = .5;
  if (!reduce) {
    // 현수막 바람 + 클릭 출렁임
    const wk = wave ? Math.max(0, 1 - (now - wave) / 1400) : 0;
    BAN.rotation.x = -Math.sin(t * 1.3) * .012 - Math.sin((now - wave) / 90) * .12 * wk;
    BAN.rotation.z = Math.sin(t * .9) * .004;
    cornerM.emissiveIntensity = .35 + Math.sin(t * 4) * .3;
    cornerTag.scale.setScalar(1 + Math.sin(t * 4) * .06);
    clouds.forEach((c, i) => { c.position.x += .01 + i * .002; if (c.position.x > 110) c.position.x = -110; });
    for (const n of [3, 4]) { const nb = ROOMS[n].note; nb.position.y = nb.userData.y + Math.sin(t * 1.4 + n) * .15; nb.rotation.z = Math.sin(t * .8 + n) * .05; }
    for (let i = bits.children.length - 1; i >= 0; i--) { const m = bits.children[i]; m.userData.v.y -= .012; m.position.add(m.userData.v); m.rotation.x += .2; m.rotation.y += .15; if (m.position.y < 0) { bits.remove(m); m.geometry.dispose(); } }
  }
  for (const n of [2, 3, 4]) { const hl = floorHits[n].userData.hl; const target = state === 'out' && hover === n ? .35 : 0; hl.material.opacity += (target - hl.material.opacity) * .2; }
  renderer.render(scene, camera);
  // 태그 위치
  const w = canvas.clientWidth, h = canvas.clientHeight;
  for (const tg of tags) {
    const on = tg.where === state;
    if (!on) { tg.b.classList.add('off'); continue; }
    v3.copy(tg.pos).project(camera);
    const vis = v3.z < 1 && Math.abs(v3.x) < 1.05 && Math.abs(v3.y) < 1.05;
    tg.b.classList.toggle('off', !vis);
    tg.b.style.left = ((v3.x + 1) / 2 * w) + 'px'; tg.b.style.top = ((1 - v3.y) / 2 * h) + 'px';
  }
  requestAnimationFrame(loop);
}

// ================= 시작 =================
prog(95, '문을 여는 중…');
limits('out');
camera.position.set(70, 45, 90); controls.target.copy(HOME[1]); controls.update();
loop();
setTimeout(() => {
  prog(100); $('#loading').style.opacity = 0; setTimeout(() => $('#loading').remove(), 700);
  if (!wide()) HOME[1].x = 1.5;
  const m = location.hash.match(/^#floor-([234])$/);
  if (m) { HOME[0] && fly(HOME[0], HOME[1], 0); goFloor(+m[1]); }
  else { fly(HOME[0], HOME[1], 2.4); if (location.hash === '#banner') setTimeout(bannerClick, 2600); }
}, 300);
addEventListener('hashchange', () => { const m = location.hash.match(/^#floor-([234])$/); if (m) goFloor(+m[1]); });
