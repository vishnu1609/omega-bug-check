/* One set of shards that rebuilds itself into a new 3D shape for each part of the page. Plain WebGL2, no library.
   Every [data-shape] element on the page is a stage: the shards stand where it stands and take its shape. */
(async () => {
/* without a graphics chip the processor would draw every shard and starve the page, so those devices do without */
const canvas = document.querySelector('#shards'), gl = canvas.getContext('webgl2', { alpha: true, antialias: true, powerPreference: 'high-performance', failIfMajorPerformanceCaveat: true });
let gone = false; const lost = () => { gone = true; canvas.remove(); delete window.SHARDS; dispatchEvent(new Event('shards-lost')); };
/* No graphics chip: some browsers ignore the flag above and draw in software, which makes every tap wait. Those do without too. KEEP3D is only for the tests. */
const chip = gl?.getExtension('WEBGL_debug_renderer_info'); if (!gl || !window.KEEP3D && /swiftshader|llvmpipe|softpipe|basic render|software/i.test(gl.getParameter(chip ? chip.UNMASKED_RENDERER_WEBGL : gl.RENDERER))) return lost();
const calm = matchMedia('(prefers-reduced-motion: reduce)'), small = innerWidth < 700, N = small ? 5200 : 8600, F = 10;
const ICE = [.36, .72, .92], ROSE = [.95, .30, .58], WHITE = [.95, .96, 1], GREY = [.55, .57, .62], DIM = [.30, .32, .37];
const { sin, cos, PI, random, hypot, abs, min, max } = Math, mix = (a, b, t) => a + (b - a) * t, clamp = (v, a = 0, b = 1) => min(b, max(a, v)), ease = t => t * t * (3 - 2 * t);
const unit = v => { const l = hypot(...v) || 1; return v.map(x => x / l); };

/* ── shapes: a list of [weight, maker]; a maker returns one shard {p, n, c, s} or null to try again ── */
const ball = (c, r, colour, keep = () => true, s = 1) => () => { const u = random() * 2 - 1, a = random() * PI * 2, q = Math.sqrt(1 - u * u), d = [q * cos(a), q * sin(a), u], p = d.map((v, i) => c[i] + v * r[i]); return keep(p, d) ? { p, n: unit(d.map((v, i) => v / r[i])), c: typeof colour === 'function' ? colour(p, d) : colour, s } : null; };
const tube = (pts, r, colour, s = .8) => { const seg = pts.slice(1).map((b, i) => [pts[i], b, hypot(...b.map((v, k) => v - pts[i][k]))]), total = seg.reduce((a, x) => a + x[2], 0); return () => { let d = random() * total, k = 0; while (k < seg.length - 1 && d > seg[k][2]) d -= seg[k++][2]; const [a, b, l] = seg[k], t = clamp(d / l), ax = unit(b.map((v, i) => v - a[i])), v = unit([random() - .5, random() - .5, random() - .5]), dot = v.reduce((x, y, i) => x + y * ax[i], 0), n = unit(v.map((x, i) => x - dot * ax[i])); return { p: a.map((x, i) => mix(x, b[i], t) + n[i] * r), n, c: colour, s }; }; };
const slab = (x, y, w, h, z, d, colour, s = 1) => () => { const A = w * h, B = d * (w + h) * 2, k = random() * (A * 2 + B); let p, n; if (k < A * 2) { const f = k < A * 1.6 ? 1 : -1; p = [x + (random() - .5) * w, y + (random() - .5) * h, z + f * d / 2]; n = [0, 0, f]; } else if (random() < w / (w + h)) { const f = random() < .5 ? 1 : -1; p = [x + (random() - .5) * w, y + f * h / 2, z + (random() - .5) * d]; n = [0, f, 0]; } else { const f = random() < .5 ? 1 : -1; p = [x + f * w / 2, y + (random() - .5) * h, z + (random() - .5) * d]; n = [f, 0, 0]; } return { p, n, c: colour, s }; };

function cart() {
  const out = [], T = (pts, r = .026, c = WHITE, w = 3) => out.push([w * pts.slice(1).reduce((a, b, i) => a + hypot(...b.map((v, k) => v - pts[i][k])), 0), tube(pts, r, c)]);
  const at = (u, v, side) => [mix(mix(-.62, -.42, 1 - v), mix(.86, .66, 1 - v), u), mix(-.18, .46, v), side * mix(.30, .42, v)];
  for (const s of [-1, 1]) { for (let i = 0; i <= 7; i++) T([at(i / 7, 0, s), at(i / 7, 1, s)], .016, GREY, 2.2); for (const v of [0, .33, .66, 1]) T([at(0, v, s), at(1, v, s)], v === 1 ? .034 : .016, v === 1 ? WHITE : GREY, v === 1 ? 4.5 : 2.2); T([[-1.02, .74, s * .42], [-.80, .72, s * .42], at(0, 1, s), at(0, 0, s), [-.34, -.44, s * .3], [.66, -.44, s * .3]], .032, WHITE, 3.6); for (const x of [-.28, .60]) out.push([2.4, ball([x, -.62, s * .3], [.12, .12, .05], ICE)]); }
  for (const v of [0, .33, .66, 1]) for (const u of [0, 1]) T([at(u, v, -1), at(u, v, 1)], v === 1 ? .034 : .016, v === 1 ? WHITE : GREY, 3);
  for (let i = 1; i < 5; i++) T([at(i / 5, 0, -1), at(i / 5, 0, 1)], .016, GREY, 2); T([[-1.02, .74, -.42], [-1.02, .74, .42]], .05, ROSE, 6);
  return out;
}
function report() {
  const out = [[34, slab(0, 0, 1.36, 1.86, 0, .05, DIM, .9)]], bar = (x, y, w, h, c, k = 60) => out.push([w * h * k + 1, slab(x, y, w, h, .10, .05, c, .62)]);
  bar(-.22, .72, .74, .13, WHITE); [ROSE, ICE, GREY].forEach((c, i) => bar(-.42 + i * .42, .42, .32, .20, c)); bar(.38, -.06, .42, .46, ICE); [[.10, .60], [-.02, .54], [-.14, .60], [-.26, .40]].forEach(([y, w]) => bar(-.56 + w / 2, y, w, .05, WHITE)); [[-.46, 1.12], [-.58, 1.12], [-.70, .8]].forEach(([y, w]) => bar(-.56 + w / 2, y, w, .05, GREY));
  return out;
}
function tick() { const P = [[-.86, .02], [-.62, .26], [-.24, -.12], [.62, .76], [.86, .52], [-.24, -.60]], inside = (x, y) => { let r = false; for (let i = 0, j = 5; i < 6; j = i++) { const [a, b] = P[i], [c, d] = P[j]; if (b > y !== d > y && x < (c - a) * (y - b) / (d - b) + a) r = !r; } return r; };
  return [[70, () => { const x = random() * 1.8 - .9, y = random() * 1.5 - .66, f = random() < .8 ? 1 : -1; return inside(x, y) ? { p: [x, y, f * .13], n: [0, 0, f], c: random() < .16 ? WHITE : ICE, s: 1 } : null; }], [30, () => { const i = random() * 6 | 0, a = P[i], b = P[(i + 1) % 6], t = random(), n = unit([a[1] - b[1], b[0] - a[0], 0]).map(v => -v); return { p: [mix(a[0], b[0], t), mix(a[1], b[1], t), random() * .26 - .13], n, c: WHITE, s: .8 }; }]]; }
function words(text, front = () => random() < .2 ? GREY : WHITE, rim = ICE) {
  const c = document.createElement('canvas'), x = c.getContext('2d', { willReadFrequently: true }); c.width = 700; c.height = 460; x.font = '900 480px "Barlow Condensed", sans-serif'; x.textAlign = 'center'; x.textBaseline = 'middle'; x.fillText(text, 350, 250); const d = x.getImageData(0, 0, 700, 460).data, on = (a, b) => d[((b | 0) * 700 + (a | 0)) * 4 + 3] > 128, put = (a, b, z) => [(a - 350) / 230, (230 - b) / 230, z];
  return [[74, () => { const a = random() * 700, b = random() * 460, f = random() < .82 ? 1 : -1; return on(a, b) ? { p: put(a, b, f * .16), n: [0, 0, f], c: front(), s: 1 } : null; }], [26, () => { const a = random() * 690 + 5, b = random() * 450 + 5; if (!on(a, b)) return null; const nx = on(a - 4, b) - on(a + 4, b), ny = on(a, b + 4) - on(a, b - 4); return nx || ny ? { p: put(a, b, random() * .32 - .16), n: unit([nx, ny, 0]), c: rim, s: .8 } : null; }]];
}
const ring = () => [[1, () => { const a = random() * PI * 2, r = 1.16 + (random() - .5) * .16, k = (random() - .5) * .5; return { p: [cos(a) * r, k * .5 + sin(a * 2) * .10, sin(a) * r], n: unit([cos(a), .8, sin(a)]), c: random() < .18 ? ROSE : random() < .4 ? ICE : GREY, s: .55 }; }]];
const floor = () => [[1, () => { const x = random() * 6 - 3, z = random() * 3.4 - 2.2; return { p: [x, -.98 + sin(x * 2.1 + z) * .10 + cos(z * 2.7) * .08, z], n: unit([.2 * sin(x * 9), 1, .5]), c: random() < .10 ? ICE : random() < .03 ? ROSE : DIM, s: .55 }; }]];

/* yaw, pitch, roll at rest; sway is how far it swings; size 1 fills the stage */
const SHAPES = { ring: { make: ring, yaw: 0, pitch: .34, roll: .12, sway: 0, spin: .35, size: .52 }, floor: { make: floor, yaw: 0, pitch: .12, roll: 0, sway: .05, size: .42 }, cart: { make: cart, yaw: -.55, pitch: .26, roll: 0, sway: .40, size: .46 }, report: { make: report, yaw: -.42, pitch: .10, roll: .05, sway: .26, size: .46 }, price: { make: () => words('₹0'), yaw: -.32, pitch: .08, roll: 0, sway: .30, size: .41 }, me: { make: () => words('V', () => { const r = random(); return r < .62 ? ICE : r < .92 ? WHITE : ROSE; }, WHITE), yaw: -.34, pitch: .08, roll: 0, sway: .34, size: .52 }, tick: { make: tick, yaw: -.4, pitch: .1, roll: 0, sway: .42, size: .50 } };
/* the tick that lands on the mended phone: same shards, smaller, off its corner */
SHAPES.badge = { ...SHAPES.tick, of: 'tick', size: .27, dx: .24, dy: .27 }; const cut = n => SHAPES[n] && SHAPES[SHAPES[n].of ?? n];
const seeds = new Float32Array(N * 4); for (let i = 0; i < N * 4; i++) seeds[i] = random();
/* shapes are built a few milliseconds at a time, so a slow phone can still scroll and type meanwhile */
const rest = () => new Promise(r => setTimeout(r));
async function build(name) {
  const s = cut(name); if (s.buf) return; if (name === 'price' || name === 'me') await document.fonts.load('900 480px "Barlow Condensed"', '₹0V').catch(() => {}); let began = performance.now(); const parts = s.make(), sum = parts.reduce((a, p) => a + p[0], 0), data = new Float32Array(N * F), dust = N * .05 | 0;
  for (let i = 0; i < N; i++) {
    if (!(i & 31) && performance.now() - began > 5) { await rest(); began = performance.now(); }
    let q = null; if (i < dust) q = { p: [random() * 4.4 - 2.2, random() * 3.2 - 1.6, random() * 2 - 1.2], n: unit([random() - .5, random() - .5, random()]), c: i % 9 ? DIM : ROSE, s: .42 };
    for (let tries = 0; !q && tries < 400; tries++) { let k = random() * sum, j = 0; while (j < parts.length - 1 && k > parts[j][0]) k -= parts[j++][0]; q = parts[j][1](); }
    q ||= { p: [0, 0, 0], n: [0, 0, 1], c: DIM, s: 0 }; data.set([...q.p, q.s * (small ? 1.22 : 1), ...q.n, ...q.c], i * F);
  }
  const buf = gl.createBuffer(); gl.bindBuffer(gl.ARRAY_BUFFER, buf); gl.bufferData(gl.ARRAY_BUFFER, data, gl.STATIC_DRAW); s.buf = buf; pair = '';
}

const VS = `#version 300 es
precision highp float;
layout(location=0) in vec2 corner; layout(location=1) in vec4 seed;
layout(location=2) in vec4 pA; layout(location=3) in vec3 nA; layout(location=4) in vec3 cA; 
layout(location=6) in vec4 pB; layout(location=7) in vec3 nB; layout(location=8) in vec3 cB; 
uniform float uT, uTime, uBoom, uShard, uFine, uDust; uniform vec2 uView; uniform vec3 uRot, uLight; uniform vec4 uPlace, uQuiet[8]; out vec3 vCol; out float vFade; out vec2 vQ;
mat3 rx(float a){float s=sin(a),c=cos(a);return mat3(1,0,0, 0,c,s, 0,-s,c);} mat3 ry(float a){float s=sin(a),c=cos(a);return mat3(c,0,-s, 0,1,0, s,0,c);} mat3 rz(float a){float s=sin(a),c=cos(a);return mat3(c,s,0, -s,c,0, 0,0,1);}
void main(){
  float t=smoothstep(seed.x*.45,seed.x*.45+.55,uT), loose=sin(3.14159*t);
  vec3 dir=normalize(seed.yzw-.5+vec3(.0001)), p=mix(pA.xyz,pB.xyz,t), n=normalize(mix(nA,nB,t)+dir*.24);
  p+=dir*loose*(.35+seed.y*.55)+cross(dir,p)*loose*.7;
  p+=dir*uBoom*(1.1+seed.z*2.4); p.y-=uBoom*uBoom*seed.w*.5; p+=n*sin(uTime*1.3+seed.x*40.)*.007;
  float wild=loose+min(uBoom,1.); n=normalize(n+dir*sin(uTime*3.+seed.y*30.)*wild*1.6);
  vec3 u=normalize(abs(n.y)<.9?cross(n,vec3(0,1,0)):cross(n,vec3(1,0,0))), v=cross(n,u); float a=seed.w*6.283; vec2 q=corner*(1.+(seed.yz-.5)*.7); q=mat2(cos(a),sin(a),-sin(a),cos(a))*q;
  float s=mix(pA.w,pB.w,t)*uShard*(.62+seed.z*.8); p+=(u*q.x+v*q.y)*s;
  mat3 R=rx(uRot.y)*ry(uRot.x)*rz(uRot.z); p=R*p; n=R*n; p.z=min(p.z,2.4);
  vec3 h=normalize(uLight+vec3(0,0,1)); float face=n.z, lit=max(dot(n,normalize(uLight)),0.), spec=pow(max(dot(n,h),0.),18.);
  vec3 c=mix(cA,cB,t);
  /* white and grey shards are metal and mirror a bright studio; blue ones are glass, clear when seen flat on and bright at a slant */
  vec3 r=reflect(vec3(0,0,-1),n); float room=smoothstep(.45,.98,.5+.5*sin(r.y*5.2+r.x*3.1+uRot.x*2.))*uFine, slant=pow(1.-min(abs(n.z),1.),2.), glass=step(c.r*1.7,c.b)*uFine;
  vCol=c*(.11+.64*lit)+spec*.42*(c*.5+.5)+c*room*.34+vec3(.95,.30,.58)*slant*.10*uFine; vCol*=mix(.10,1.,smoothstep(-.05,.28,face+wild*.6)); vFade=mix(1.,.66+.34*slant,glass); vQ=corner;
  float w=1.-p.z*.27; gl_Position=vec4(uPlace.xy*w+p.xy*uPlace.zw,-p.z*.12*w,w);
  /* shards fade away over small text, wherever they fly */
  vec2 at=(gl_Position.xy/w*vec2(.5,-.5)+.5)*uView; float clear=1.; for(int i=0;i<8;i++) clear=min(clear,smoothstep(0.,26.,length(max(max(uQuiet[i].xy-at,at-uQuiet[i].zw),0.)))); vFade*=mix(.07,1.,clear); if(float(gl_InstanceID)<uDust) vFade=0.;
}`, FS = `#version 300 es
precision mediump float; in vec3 vCol; in float vFade; in vec2 vQ; uniform float uAlpha; out vec4 o; void main(){ float edge=smoothstep(.5,.95,max(abs(vQ.x),abs(vQ.y))); o=vec4(vCol*(.94+edge*.30),1.)*uAlpha*vFade; }`;
const link = (vs, fs) => { const prog = gl.createProgram(); for (const [t, s] of [[gl.VERTEX_SHADER, vs], [gl.FRAGMENT_SHADER, fs]]) { const h = gl.createShader(t); gl.shaderSource(h, s); gl.compileShader(h); gl.attachShader(prog, h); } gl.linkProgram(prog); return prog; };
const prog = link(VS, FS), aside = gl.getExtension('KHR_parallel_shader_compile');
/* asking for the result too early would freeze the page until it is ready, so wait for it in the background */
if (aside) while (!gl.isContextLost() && !gl.getProgramParameter(prog, aside.COMPLETION_STATUS_KHR)) await new Promise(r => setTimeout(r, 25));
if (!gl.getProgramParameter(prog, gl.LINK_STATUS)) return lost(); gl.useProgram(prog);
const U = Object.fromEntries(['uT', 'uTime', 'uBoom', 'uShard', 'uFine', 'uDust', 'uView', 'uRot', 'uLight', 'uPlace', 'uAlpha', 'uQuiet'].map(n => [n, gl.getUniformLocation(prog, n)]));
const quad = gl.createBuffer(); gl.bindBuffer(gl.ARRAY_BUFFER, quad); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -.7, 1, -.9, -.6, .9, .8, .7]), gl.STATIC_DRAW); gl.enableVertexAttribArray(0); gl.vertexAttribPointer(0, 2, gl.FLOAT, false, 0, 0);
const sb = gl.createBuffer(); gl.bindBuffer(gl.ARRAY_BUFFER, sb); gl.bufferData(gl.ARRAY_BUFFER, seeds, gl.STATIC_DRAW); gl.enableVertexAttribArray(1); gl.vertexAttribPointer(1, 4, gl.FLOAT, false, 0, 0); gl.vertexAttribDivisor(1, 1);
const bind = (name, at) => { gl.bindBuffer(gl.ARRAY_BUFFER, cut(name).buf); [[4, 0], [3, 4], [3, 7]].forEach(([n, o], i) => { gl.enableVertexAttribArray(at + i); gl.vertexAttribPointer(at + i, n, gl.FLOAT, false, F * 4, o * 4); gl.vertexAttribDivisor(at + i, 1); }); };
gl.enable(gl.DEPTH_TEST); gl.enable(gl.BLEND); gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA);

/* ── where the shards stand ── */
const stages = [...document.querySelectorAll('[data-shape]')], ptr = { x: 0, y: 0, sx: 0, sy: 0 }; let W, H, dpr = min(devicePixelRatio || 1, small ? 2 : 1.75), boom = 0, push = 0, alive = 0, last = 0, slow = 0, heavy = 0, rough = 0, sharp = 0, capped = false, pair = '', count = N, fine = 1, lead = 0, held = null; const swap = { el: null, from: '', t: 1 };
/* a modest phone starts with fewer pixels instead of finding out the slow way */
if (small && ((navigator.deviceMemory ?? 8) <= 3 || (navigator.hardwareConcurrency ?? 8) <= 4)) dpr = min(dpr, 1.5);
const size = () => { W = innerWidth; H = canvas.clientHeight || innerHeight; canvas.width = W * dpr; canvas.height = H * dpr; gl.viewport(0, 0, canvas.width, canvas.height); };
/* small text, in page coordinates; measured again only when the page changes size */
let quietAt = []; const quietNow = new Float32Array(32), measure = () => { quietAt = [...document.querySelectorAll('.copy>p,.copy>dl,.copy>div,.copy>form,.note')].map(e => { const b = e.getBoundingClientRect(); return [b.left, b.top + scrollY, b.right, b.bottom + scrollY]; }).filter(b => b[2] > b[0]); };
new ResizeObserver(() => { measure(); wake(); }).observe(document.querySelector('main'));
const quiet = () => { quietNow.fill(-9999); let k = 0; for (const b of quietAt) if (k < 8 && b[3] > scrollY && b[1] < scrollY + H) quietNow.set([b[0], b[1] - scrollY, b[2], b[3] - scrollY], 4 * k++); return quietNow; };

function where() {
  const r = stages.map(s => { const b = s.getBoundingClientRect(); return { el: s, n: s.dataset.shape, x: b.left + b.width / 2 + (SHAPES[s.dataset.shape].dx ?? 0) * min(b.width, b.height), y: b.top + b.height / 2, dy: (SHAPES[s.dataset.shape].dy ?? 0) * min(b.width, b.height), w: b.width, h: b.height, s: min(b.width, b.height), a: Number(s.dataset.alpha ?? 1) }; }).filter(s => s.s > 0), m = H * .5; /* a stage hidden at this screen size has no place, so it is left out */
  /* on the way to the form the tick flies along instead of turning into every shape it passes */
  if (lead) { const e = r.find(s => s.n === 'tick'), y = e && clamp(e.y, H * .28, H * .72); if (!e || y === e.y || performance.now() > lead) lead = 0; else return { a: { ...e, y }, b: { ...e, y }, t: 0 }; }
  let i = 0; while (i < r.length - 1 && r[i + 1].y < m) i++; if (r[0].y > m || i === r.length - 1) return { a: r[i], b: r[i], t: 0 };
  const k = (m - r[i].y) / (r[i + 1].y - r[i].y), t = ease(clamp(small ? (k - .4) / .24 : (k - .28) / .44)); return t > .999 ? { a: r[i + 1], b: r[i + 1], t: 0 } : { a: r[i], b: r[i + 1], t };
}
function draw(now) {
  const gap = (now - last) / 1000 || .016, dt = min(.05, gap); last = now; const still = calm.matches; if (!still) alive += dt;
  boom = max(0, boom + push * dt); push -= dt * 9; if (push < -1.7) push = -1.7; if (boom === 0) push = 0;
  ptr.sx += (ptr.x - ptr.sx) * min(1, dt * 5); ptr.sy += (ptr.y - ptr.sy) * min(1, dt * 5);
  let { a, b, t: t0 } = where();
  if (swap.t < 1) { swap.t = still ? 1 : min(1, swap.t + dt / 1.1); if (swap.t < 1 && a.el === swap.el && t0 < .001) { b = a; a = { ...a, n: swap.from, dy: 0 }; t0 = swap.t; } }
  const front = a.n === 'badge' && t0 < .001 || b.n === 'badge' && a.el === b.el; if (front !== (canvas.style.zIndex === '2')) canvas.style.zIndex = front ? '2' : '';
  if (!cut(a.n).buf) { a = b; t0 = 1; } if (!cut(b.n).buf) { b = a; t0 = 0; } if (!cut(a.n).buf) { gl.clearColor(0, 0, 0, 0); gl.clear(gl.COLOR_BUFFER_BIT); return; } const t = still ? Math.round(t0) : t0, A = SHAPES[a.n], B = SHAPES[b.n], key = a.n + b.n; if (key !== pair) { bind(a.n, 2); bind(b.n, 6); pair = key; }
  const pose = s => [s.yaw + (s.spin ? alive * s.spin % (PI * 2) : sin(alive * .55) * s.sway), s.pitch, s.roll], P = pose(A), Q = pose(B), goal = [mix(a.s * A.size, b.s * B.size, t), mix(a.x, b.x, t), mix(a.y + a.dy, b.y + b.dy, t)];
  if (lead && held) goal.forEach((v, i) => { goal[i] = held[i] + (v - held[i]) * min(1, dt * 7); }); held = goal; const [px, cx, cy] = goal;
  gl.clearColor(0, 0, 0, 0); gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT); const rot = [mix(P[0], Q[0], t) + ptr.sx * .42, mix(P[1], Q[1], t) + ptr.sy * .26, mix(P[2], Q[2], t)], place = [cx / W * 2 - 1, 1 - cy / H * 2, px / W * 2, px / H * 2];
   gl.uniform1f(U.uFine, fine); gl.uniform1f(U.uDust, front || a.y > H * .95 ? N * .05 | 0 : 0); /* loose dust would look like dirt on the white phone, and has no business in the first screen */ gl.uniform2f(U.uView, W, H); gl.uniform4fv(U.uQuiet, quiet());
  gl.uniform1f(U.uT, t); gl.uniform1f(U.uTime, alive); gl.uniform1f(U.uBoom, boom); gl.uniform1f(U.uShard, count < N ? .0275 : .0215); gl.uniform1f(U.uAlpha, mix(a.a, b.a, t) * (1 - .55 * sin(PI * t)));
  gl.uniform3f(U.uRot, ...rot); gl.uniform3f(U.uLight, -.35 + ptr.sx * 1.1, .55 - ptr.sy * .9, .75);
  gl.uniform4f(U.uPlace, ...place); gl.drawArraysInstanced(gl.TRIANGLE_STRIP, 0, 4, count);
  /* a phone that cannot keep up gets fewer pixels, then fewer shards with a plain finish, not a stutter */
  /* a phone saving battery is held at a steady 30 frames, and a lighter picture cannot change that: if it did not help, give the full picture back */
  const steady = gap < .036; if (dt > .030) { if (!steady) rough++; if (!capped || !steady) slow++; } else slow = max(0, slow - .5);
  if ((slow > 45 || heavy > .7) && (dpr > 1 || count === N)) { if (dpr > 1) { sharp ||= dpr; dpr = max(1, dpr - .4); size(); } else if (!capped && rough < 6 && heavy <= .7) { capped = true; if (sharp) { dpr = sharp; size(); } } else { count = N * .6 | 0; fine = 0; } slow = heavy = rough = 0; }
  /* still slow frames, even at the lowest quality: give the phone back to the visitor */
  heavy = gap > .045 ? heavy + min(gap, .3) : max(0, heavy - gap); if (heavy > 1.5 && dpr <= 1 && count < N && !window.KEEP3D) lost();
}
let frame = 0; const loop = now => { draw(now); frame = gone || calm.matches && !boom ? 0 : requestAnimationFrame(loop); }, wake = () => { if (!frame && !gone && !document.hidden) { last = performance.now(); frame = requestAnimationFrame(loop); } };
document.addEventListener('visibilitychange', () => { if (document.hidden) { cancelAnimationFrame(frame); frame = 0; } else wake(); });
addEventListener('scroll', wake, { passive: true }); for (const e of ['wheel', 'touchstart']) addEventListener(e, () => { lead = 0; }, { passive: true }); addEventListener('resize', () => { size(); wake(); });
addEventListener('pointermove', e => { ptr.x = e.clientX / W * 2 - 1; ptr.y = e.clientY / H * 2 - 1; }, { passive: true });
canvas.addEventListener('webglcontextlost', e => { e.preventDefault(); cancelAnimationFrame(frame); frame = -1; lost(); });
const API = { now() { const { a, b, t } = where(); return t < .5 ? a.n : b.n; }, burst(p = 3.1) { if (!calm.matches) { push = p; wake(); } },
  /* turn the shape standing at an element into another one */
  swap(el, name) { if (el.dataset.shape === name) return; swap.el = el; swap.from = el.dataset.shape; swap.t = 0; el.dataset.shape = name; wake(); }, lead() { if (!calm.matches) lead = performance.now() + 5000; }, level() { return { dpr, count, fine }; } };
/* the shape on screen first, then the rest in page order */
(async () => { size(); const names = [...new Set([where().a.n, ...stages.map(s => s.dataset.shape), ...Object.keys(SHAPES)])].filter(n => !SHAPES[n].of); await build(names[0]); if (!canvas.isConnected) return; window.SHARDS = API; wake(); dispatchEvent(new Event('shards-ready')); for (const n of names.slice(1)) { await rest(); await build(n); wake(); } })();
})();
