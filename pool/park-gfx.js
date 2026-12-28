// Levagood Park, the look of it: the sky and its light, shadows that stay sharp where you are, textures, water, trees, grass,
// the finishing passes, and the batching that keeps it all fast. park3d.html builds the park and the people; this file makes it look real.
import * as THREE from 'three';
import {mergeGeometries} from 'three/addons/utils/BufferGeometryUtils.js';
/** small parts that move together become one part: every mesh under root with the same material is folded into one, except what's under skip */
// a box with a different finish on each face is six draws until it's cut up into its faces
const facets = o => { const src = o.geometry.index ? o.geometry.toNonIndexed() : o.geometry, by = new Map(), out = []; o.geometry.groups.forEach(q => { const m = o.material[q.materialIndex]; if (m) (by.get(m) || by.set(m, []).get(m)).push(q); });
  by.forEach((Q, m) => { const g = new THREE.BufferGeometry(); for (const k of ['position', 'normal', 'uv']){ const a = src.attributes[k]; if (!a) continue; const L = []; Q.forEach(q => { for (let i = q.start * a.itemSize, e = (q.start + q.count) * a.itemSize; i < e; i++) L.push(a.array[i]); }); g.setAttribute(k, new THREE.Float32BufferAttribute(L, a.itemSize)); } const q = new THREE.Mesh(g, m); q.position.copy(o.position); q.quaternion.copy(o.quaternion); q.scale.copy(o.scale); q.castShadow = o.castShadow; q.receiveShadow = o.receiveShadow; q.renderOrder = o.renderOrder; q.layers.mask = o.layers.mask; Object.assign(q.userData, o.userData); out.push(q); }); return out; };
export function fuse(root, skip = []){ const by = new Map(), L = []; (function cut(o){ o.children.slice().forEach(c => { if (skip.includes(c)) return; if (c.isMesh && Array.isArray(c.material) && c.geometry.groups.length && c.visible && !c.children.length && !c.isInstancedMesh && !c.isSkinnedMesh){ facets(c).forEach(q => o.add(q)); o.remove(c); } else cut(c); }); })(root); root.updateMatrixWorld(true); const inv = root.matrixWorld.clone().invert(), m4 = new THREE.Matrix4(); (function walk(o){ if (skip.includes(o)) return; if (o.isMesh && !o.isSkinnedMesh && !o.isInstancedMesh && !Array.isArray(o.material) && o.visible) L.push(o); o.children.slice().forEach(walk); })(root); L.forEach(o => { const k = [isPaint(o.material) ? 'paint' + o.material.side : o.material.uuid, o.castShadow, o.layers.mask, o.renderOrder].join(); (by.get(k) || by.set(k, []).get(k)).push(o); });
  by.forEach(Q => { if (Q.length < 2) return; const gs = Q.map(o => { const g = o.geometry.index ? o.geometry.toNonIndexed() : o.geometry.clone(); for (const a of Object.keys(g.attributes)) if (!['position', 'normal', 'uv'].includes(a)) g.deleteAttribute(a); if (!g.attributes.normal) g.computeVertexNormals(); if (isPaint(o.material)) dip(g, o.material); else if (!g.attributes.uv) g.setAttribute('uv', new THREE.BufferAttribute(new Float32Array(g.attributes.position.count * 2), 2)); g.applyMatrix4(m4.multiplyMatrices(inv, o.matrixWorld)); if (m4.determinant() < 0) for (const a of Object.values(g.attributes)){ const s = a.itemSize; for (let i = 0; i < a.count; i += 3) for (let c = 0; c < s; c++){ const t = a.array[(i + 1) * s + c]; a.array[(i + 1) * s + c] = a.array[(i + 2) * s + c]; a.array[(i + 2) * s + c] = t; } } return g; }), f = Q[0], m = new THREE.Mesh(mergeGeometries(gs, false), isPaint(f.material) ? paintFor(f.material.side) : f.material); m.castShadow = f.castShadow; m.receiveShadow = f.receiveShadow; m.renderOrder = f.renderOrder; m.layers.mask = f.layers.mask; m.frustumCulled = f.frustumCulled; Q.forEach(o => o.parent.remove(o)); root.add(m); }); return root; }
/** layer 4: things the camera sees but the water doesn't bother to mirror */
export const noMirror = o => { o.traverse(q => { if (q.layers.mask === 1) q.layers.set(4); }); return o; };

// ---------------- how much the machine can take ----------------
// Three levels. The page starts on a guess from the device, then watches its own frame time and steps down if it has to.
export const TIERS = {
  low:    {name: 'low',    pixelRatio: 1.0,  px: 1.7e6, shadow: 1024, shadowHalf: 24, post: false, ao: false, bloom: false, reflect: false, grass: 0,     skyOct: 3, leaves: 0.45, msaa: 0, far: 0.6},
  medium: {name: 'medium', pixelRatio: 1.5,  px: 3.1e6, shadow: 2048, shadowHalf: 24, post: true,  ao: false, bloom: true,  reflect: false, grass: 42000, skyOct: 4, leaves: 0.7,  msaa: 2, far: 0.8},
  high:   {name: 'high',   pixelRatio: 2.0,  px: 5.0e6, shadow: 4096, shadowHalf: 27, post: true,  ao: true,  bloom: true,  reflect: true,  grass: 120000, skyOct: 5, leaves: 1.0,  msaa: 4, far: 1.0}
};
/** how sharp to draw: as sharp as the screen, up to a budget of pixels, so a big high-density window doesn't cost four times what it should */
export const sharpness = t => Math.max(0.75, Math.min(window.devicePixelRatio || 1, t.pixelRatio, Math.sqrt(t.px / Math.max(1, innerWidth * innerHeight))));
/** which picture is being drawn: some of the park sits out the close-up shadow map, or the mirror in the water */
export const PASS = {near: null};
export function sitOut(im, {near, mirror}){ const u = im.userData; if (near) u.near = near; if (near){ im.onBeforeShadow = (r, o, c, sc) => { u.n0 = im.count; if (sc === PASS.near) im.count = Math.min(im.count, near(im)); }; im.onAfterShadow = () => { im.count = u.n0; }; }
  if (mirror){ im.onBeforeRender = (r, s, c) => { u.n1 = im.count; if (c.userData.mirror) im.count = Math.min(im.count, mirror(im)); }; im.onAfterRender = () => { im.count = u.n1; }; } return im; }
export function pickTier(){
  let want = null; try { want = new URLSearchParams(location.search).get('q') || localStorage.getItem('park_quality'); } catch (e) {}
  if (want && TIERS[want]) return {tier: TIERS[want], auto: false};
  const coarse = matchMedia('(pointer: coarse)').matches, cores = navigator.hardwareConcurrency || 4, mem = navigator.deviceMemory || 4, order = ['low', 'medium', 'high'];
  let guess = coarse ? (cores >= 6 ? 'medium' : 'low') : (cores >= 8 && mem >= 4 ? 'high' : 'medium'), learned = null;
  try { learned = localStorage.getItem('park_quality_auto2'); localStorage.removeItem('park_quality_auto'); } catch (e) {}   // last time, this device had to step down: start there
  if (learned && TIERS[learned] && order.indexOf(learned) < order.indexOf(guess)) guess = learned;
  return {tier: TIERS[guess], auto: true};
}

// ---------------- textures, drawn in code ----------------
// Each surface gets a color map and a normal map made from the same height field, so the bumps line up with what you see.
// Everything tiles. Sizes are in meters per repeat; the batcher lays the UVs out in world space so nothing stretches.
function lattice(seed){ const p = new Float32Array(4096); let s = seed * 9301 + 49297; for (let i = 0; i < 4096; i++){ s = (s * 16807) % 2147483647; p[i] = s / 2147483647; } return p; }
// value noise that repeats every `per` cells
function pnoise(p, x, y, per){ const xi = Math.floor(x), yi = Math.floor(y), fx = x - xi, fy = y - yi, u = fx * fx * (3 - 2 * fx), v = fy * fy * (3 - 2 * fy);
  const X0 = ((xi % per) + per) % per, X1 = (X0 + 1) % per, Y0 = ((yi % per) + per) % per, Y1 = (Y0 + 1) % per, at = (a, b) => p[(a * 57 + b * 131) & 4095];
  return (at(X0, Y0) * (1 - u) + at(X1, Y0) * u) * (1 - v) + (at(X0, Y1) * (1 - u) + at(X1, Y1) * u) * v; }
function pfbm(p, u, v, per, oct){ let s = 0, a = 0.5, f = per, n = 0; for (let i = 0; i < oct; i++){ s += a * pnoise(p, u * f, v * f, f); n += a; a *= 0.5; f *= 2; } return s / n; }
const MAXANISO = {v: 8};
function finish(t, srgb){ t.wrapS = t.wrapT = THREE.RepeatWrapping; t.anisotropy = MAXANISO.v; if (srgb) t.colorSpace = THREE.SRGBColorSpace; if (t.isCanvasTexture) t.needsUpdate = true; return t; }
// height(u, v) is 0..1, color(u, v, h) is [r, g, b] in 0..255, strength is how deep the bumps read
export function makeMaps(size, height, color, strength = 2){
  const H = new Float32Array(size * size), cv = document.createElement('canvas'), nv = document.createElement('canvas'); cv.width = cv.height = nv.width = nv.height = size;
  const g = cv.getContext('2d'), ng = nv.getContext('2d'), img = g.createImageData(size, size), nimg = ng.createImageData(size, size);
  for (let y = 0; y < size; y++) for (let x = 0; x < size; x++){ const u = x / size, v = y / size, h = height(u, v); H[y * size + x] = h; const c = color(u, v, h), k = (y * size + x) * 4; img.data[k] = c[0]; img.data[k + 1] = c[1]; img.data[k + 2] = c[2]; img.data[k + 3] = c.length > 3 ? c[3] : 255; }
  for (let y = 0; y < size; y++) for (let x = 0; x < size; x++){ const xm = (x + size - 1) % size, xp = (x + 1) % size, ym = (y + size - 1) % size, yp = (y + 1) % size;
    const dx = (H[y * size + xm] - H[y * size + xp]) * strength, dy = (H[ym * size + x] - H[yp * size + x]) * strength, L = Math.hypot(dx, dy, 1), k = (y * size + x) * 4;
    nimg.data[k] = (dx / L * 0.5 + 0.5) * 255; nimg.data[k + 1] = (-dy / L * 0.5 + 0.5) * 255; nimg.data[k + 2] = (1 / L * 0.5 + 0.5) * 255; nimg.data[k + 3] = 255; }
  g.putImageData(img, 0, 0); ng.putImageData(nimg, 0, 0);
  return {map: finish(new THREE.CanvasTexture(cv), true), normalMap: finish(new THREE.CanvasTexture(nv), false)};
}
export function loadTex(url, srgb = true, old = null){ const t = new THREE.TextureLoader().load(url, undefined, undefined, old ? () => new THREE.ImageLoader().load(old, im => { t.image = im; t.needsUpdate = true; }) : undefined); return finish(t, srgb); }      // old: the same picture in a format every browser knows
const clamp255 = v => v < 0 ? 0 : v > 255 ? 255 : v;
const tint = (c, k) => [clamp255(c[0] * k), clamp255(c[1] * k), clamp255(c[2] * k)];
export function makeTextures(renderer, tier){
  MAXANISO.v = Math.min(8, renderer.capabilities.getMaxAnisotropy());
  const P1 = lattice(11), P2 = lattice(29), P3 = lattice(53), T = {};
  // pool deck concrete: broom finish, a little mottled, a few pits
  T.concrete = makeMaps(512, (u, v) => { const big = pfbm(P1, u, v, 4, 4), fine = pnoise(P2, u * 128, v * 128, 128), broom = Math.sin((v * 170 + big * 1.5) * Math.PI * 2) * 0.5 + 0.5; return 0.5 + (big - 0.5) * 0.18 + (fine - 0.5) * 0.30 + (broom - 0.5) * 0.10; },
    (u, v, h) => { const m = pfbm(P2, u + 0.3, v + 0.7, 3, 4), sp = pnoise(P3, u * 256, v * 256, 256); return tint([216, 211, 199], 0.955 + (m - 0.5) * 0.10 + (h - 0.5) * 0.08 + (sp > 0.84 ? -0.035 : sp < 0.12 ? 0.03 : 0)); }, 0.8);
  // sidewalks and curbs: smoother, a touch lighter
  T.walk = makeMaps(256, (u, v) => 0.5 + (pfbm(P2, u, v, 4, 4) - 0.5) * 0.3 + (pnoise(P1, u * 64, v * 64, 64) - 0.5) * 0.25,
    (u, v, h) => tint([212, 207, 196], 0.92 + (pfbm(P3, u, v, 3, 3) - 0.5) * 0.18 + (h - 0.5) * 0.12), 1.8);
  // asphalt: dark, with light and dark stone showing through
  T.asphalt = makeMaps(512, (u, v) => 0.5 + (pnoise(P1, u * 128, v * 128, 128) - 0.5) * 0.7 + (pnoise(P2, u * 256, v * 256, 256) - 0.5) * 0.4,
    (u, v, h) => { const m = pfbm(P3, u, v, 3, 3), s = pnoise(P2, u * 256, v * 256, 256); const k = 0.82 + (m - 0.5) * 0.3 + (h - 0.5) * 0.35 + (s > 0.9 ? 0.5 : 0); return tint([74, 76, 82], k); }, 3.0);
  // the bike path and the park paths: packed fine gravel, warm gray
  T.path = makeMaps(512, (u, v) => 0.5 + (pnoise(P1, u * 200, v * 200, 200) - 0.5) * 0.55 + (pnoise(P2, u * 96, v * 96, 96) - 0.5) * 0.20 + (pfbm(P3, u, v, 4, 3) - 0.5) * 0.14,
    (u, v, h) => { const s = pnoise(P3, u * 200 + 0.5, v * 200, 200); return tint([184, 172, 151], 0.90 + (h - 0.5) * 0.30 + (s > 0.86 ? 0.13 : s < 0.12 ? -0.14 : 0) + (pfbm(P2, u, v, 3, 4) - 0.5) * 0.20); }, 1.25);
  // ball diamond dirt and the volleyball sand
  T.dirt = makeMaps(256, (u, v) => 0.5 + (pnoise(P2, u * 128, v * 128, 128) - 0.5) * 0.5 + (pfbm(P1, u, v, 4, 3) - 0.5) * 0.25,
    (u, v, h) => tint([176, 134, 98], 0.92 + (h - 0.5) * 0.20 + (pfbm(P3, u, v, 3, 3) - 0.5) * 0.16), 1.6);
  T.sand = makeMaps(256, (u, v) => 0.5 + (pfbm(P1, u, v, 5, 3) - 0.5) * 0.7 + (pnoise(P2, u * 128, v * 128, 128) - 0.5) * 0.22 + Math.sin((v * 9 + pfbm(P2, u, v, 3, 3) * 3) * Math.PI * 2) * 0.08,
    (u, v, h) => tint([214, 190, 150], 0.93 + (h - 0.5) * 0.16 + (pnoise(P3, u * 128, v * 128, 128) - 0.5) * 0.08), 2.6);
  // roof shingles: rows of tabs, each a slightly different shade, thicker at the bottom edge. Light gray so the material's color tints it.
  T.shingle = makeMaps(512, (u, v) => { const rows = 10, tabs = 6, r = Math.floor(v * rows), fv = v * rows - r, fu0 = u * tabs + (r % 2) * 0.5, fu = fu0 - Math.floor(fu0); const gap = fu < 0.035 || fu > 0.965 ? -0.5 : 0; return 0.35 + fv * 0.5 + gap + (pnoise(P1, u * 160, v * 160, 160) - 0.5) * 0.25; },
    (u, v, h) => { const rows = 10, tabs = 6, r = Math.floor(v * rows), fv = v * rows - r, fu0 = u * tabs + (r % 2) * 0.5, tab = Math.floor(fu0), fu = fu0 - tab; const shade = 0.78 + P2[(r * 37 + tab * 91) & 4095] * 0.3, gr = pnoise(P3, u * 200, v * 200, 200);
      const edge = fv < 0.08 ? 0.72 : 1, gap = fu < 0.035 || fu > 0.965 ? 0.6 : 1; return tint([214, 208, 204], shade * edge * gap * (0.9 + gr * 0.2)); }, 3.2);
  // lap siding for the houses
  T.siding = makeMaps(128, (u, v) => { const fv = (v * 6) % 1; return fv < 0.12 ? 0.2 : 0.55 + fv * 0.4; }, (u, v, h) => { const fv = (v * 6) % 1; return tint([232, 226, 212], fv < 0.12 ? 0.72 : 0.95 + (pnoise(P1, u * 40, v * 6, 40) - 0.5) * 0.06); }, 2.2);
  // chain link: wire diamonds on nothing
  { const cv = document.createElement('canvas'); cv.width = cv.height = 128; const g = cv.getContext('2d'); g.clearRect(0, 0, 128, 128); g.lineCap = 'round';
    const wire = (col, w) => { g.strokeStyle = col; g.lineWidth = w; g.beginPath(); for (let k = -1; k <= 2; k++){ g.moveTo(k * 64 - 64, 0); g.lineTo(k * 64 + 64, 128); g.moveTo(k * 64 + 64, 0); g.lineTo(k * 64 - 64, 128); } g.stroke(); };
    wire('rgba(96,104,114,1)', 4.6); wire('rgba(176,184,194,1)', 2.6); wire('rgba(232,236,242,.9)', 1.0);
    T.chain = finish(new THREE.CanvasTexture(cv), true); }
  // photos that ship with the park
  { const D = 'pool/tex/' + (tier && tier.name === 'low' ? 's/' : ''); T.grass = loadTex(D + 'grass.avif', true, 'pool/3d/grass.jpg'); T.grassN = loadTex(D + 'grass_n.avif', false, 'pool/3d/grass_nm.jpg'); T.brick = loadTex(D + 'brick.avif', true, 'pool/3d/brick.jpg'); T.brickB = loadTex(D + 'brick_b.avif', false, 'pool/3d/brick_bump.jpg'); T.brickR = loadTex(D + 'brick_r.avif', false, 'pool/3d/brick_rough.jpg'); }
  return T;
}

// ---------------- batching: thousands of little meshes become a few big ones ----------------
// The park is built from boxes, posts, planes and cones, one mesh each. Drawn that way it is thousands of draw calls a frame, three times over
// (the picture, the shadow map, the reflection). Here everything that never moves is baked into world space and merged by material and by
// patch of ground, so the card draws a few hundred things instead. A mesh is static when it, or a group above it, carries userData.st,
// and nothing above it carries userData.dyn. Materials that look the same are treated as one.
// Paint: a thing with nothing on it but a color and a finish. No picture, no glow, no glass, no shader of its own. The color and the finish can ride
// along on the corners, so a red bench, a steel post and a white board are all one material, and one draw.
const STOCK = THREE.Material.prototype.onBeforeCompile;
export const isPaint = m => m.type === 'MeshStandardMaterial' && m.onBeforeCompile === STOCK && !(m.map || m.normalMap || m.roughnessMap || m.metalnessMap || m.bumpMap || m.aoMap || m.emissiveMap || m.alphaMap || m.lightMap || m.displacementMap || m.envMap) && !m.transparent && !m.alphaTest && !m.flatShading && !m.vertexColors && !m.polygonOffset && !m.wireframe && m.depthWrite && m.depthTest && m.visible && m.envMapIntensity === 1 && !(m.emissive && m.emissive.getHex()) && !m.userData.tint;
const PAINT = new Map();
export function paintFor(side){ let m = PAINT.get(side); if (m) return m; m = new THREE.MeshStandardMaterial({vertexColors: true, side}); m.onBeforeCompile = sh => { sh.vertexShader = sh.vertexShader.replace('#include <common>', '#include <common>\nattribute vec2 aFin; varying vec2 vFin;').replace('#include <begin_vertex>', '#include <begin_vertex>\nvFin = aFin;');
  sh.fragmentShader = sh.fragmentShader.replace('#include <common>', '#include <common>\nvarying vec2 vFin;').replace('#include <roughnessmap_fragment>', 'float roughnessFactor = vFin.x;').replace('#include <metalnessmap_fragment>', 'float metalnessFactor = vFin.y;'); }; m.customProgramCacheKey = () => 'paint'; PAINT.set(side, m); return m; }
/** put a material's color and finish on a shape's own corners */
export function dip(g, m){ const n = g.attributes.position.count, c = new Float32Array(n * 3), f = new Float32Array(n * 2); for (let i = 0; i < n; i++){ c[i * 3] = m.color.r; c[i * 3 + 1] = m.color.g; c[i * 3 + 2] = m.color.b; f[i * 2] = m.roughness; f[i * 2 + 1] = m.metalness; } g.deleteAttribute('uv'); g.setAttribute('color', new THREE.BufferAttribute(c, 3)); g.setAttribute('aFin', new THREE.BufferAttribute(f, 2)); return g; }
/** a thing made of parts, [[shape, material, does it cast a shadow]]: every part that's only paint becomes one */
export function pack(parts){ const out = [], by = new Map(); for (const [g0, m, cast = true] of parts){ if (!isPaint(m) || g0.morphAttributes.position){ out.push([g0, m, cast]); continue; } const k = m.side + '|' + cast, g = g0.index ? g0.toNonIndexed() : g0.clone(); for (const a of Object.keys(g.attributes)) if (a !== 'position' && a !== 'normal') g.deleteAttribute(a); if (!g.attributes.normal) g.computeVertexNormals(); g.clearGroups(); (by.get(k) || by.set(k, {side: m.side, cast, L: []}).get(k)).L.push(dip(g, m)); }
  by.forEach(b => { const g = b.L.length === 1 ? b.L[0] : mergeGeometries(b.L, false); g.computeBoundingSphere(); g.computeBoundingBox(); out.push([g, paintFor(b.side), b.cast]); }); return out; }
export function batchStatic(scene, cell = 110, near = null){
  scene.updateMatrixWorld(true);
  const sigOf = m => [m.type, m.color ? m.color.getHexString() : '', m.roughness, m.metalness, m.map ? m.map.uuid : '', m.normalMap ? m.normalMap.uuid : '', m.roughnessMap ? m.roughnessMap.uuid : '', m.bumpMap ? m.bumpMap.uuid : '', m.emissive ? m.emissive.getHexString() : '', m.emissiveIntensity,
    m.flatShading, m.side, m.transparent, m.opacity, m.alphaTest, m.depthWrite, m.envMapIntensity, m.userData.worldUV || 0, m.userData.key || '', m.userData.slopeUV ? 1 : 0, m.normalScale ? m.normalScale.x : 0, m.polygonOffset ? m.polygonOffsetFactor + ',' + m.polygonOffsetUnits : '', m.vertexColors, m.onBeforeCompile === STOCK ? '' : m.customProgramCacheKey()].join('|');
  const SLOTS = ['map', 'normalMap', 'bumpMap', 'roughnessMap'], one = new Map(), plain = t => { const k = [t.source.uuid, t.wrapS, t.wrapT, t.magFilter, t.minFilter, t.colorSpace, t.flipY, t.anisotropy, t.channel].join(); if (!one.has(k)){ const q = t.clone(); q.repeat.set(1, 1); q.offset.set(0, 0); q.center.set(0, 0); q.rotation = 0; q.updateMatrix(); q.needsUpdate = true; one.set(k, q); } return one.get(k); };
  const scaled = new Map(), scaleOf = m => { if (scaled.has(m)) return scaled.get(m); let r = null; if (m.onBeforeCompile === STOCK && !m.userData.worldUV){ const T = SLOTS.map(k => m[k]).filter(Boolean); if (T.length && T.every(t => t.source && t.source.data && t.wrapS === THREE.RepeatWrapping && t.wrapT === THREE.RepeatWrapping)){ T.forEach(t => { if (t.matrixAutoUpdate) t.updateMatrix(); }); const e = T[0].matrix.elements, s = e.join(); if (s !== '1,0,0,0,1,0,0,0,1' && T.every(t => t.matrix.elements.join() === s)) r = {e: e.slice(), key: [m.color.getHexString(), m.roughness, m.metalness, m.bumpScale, m.side, m.transparent, m.opacity, m.alphaTest, m.depthWrite, m.envMapIntensity, m.emissive.getHexString(), m.emissiveIntensity, m.flatShading, m.normalScale ? m.normalScale.x : 0, m.polygonOffset].concat(SLOTS.map(k => m[k] ? plain(m[k]).uuid : '')).join('|')}; } } scaled.set(m, r); return r; };
  const canon = new Map(), items = [], buckets = new Map(), gone = [], v = new THREE.Vector3(), box = new THREE.Box3();
  const isStatic = o => { let st = false; for (let p = o; p && p !== scene; p = p.parent){ if (p.userData.dyn) return false; if (p.userData.st) st = true; } return st; };
  let nIn = 0;
  // (see facets)
  scene.children.slice().forEach(o => { if (!o.isMesh || !Array.isArray(o.material) || !o.geometry.groups.length || !o.visible || o.children.length || !isStatic(o)) return; facets(o).forEach(q => { q.userData.st = 1; scene.add(q); q.updateMatrixWorld(true); }); scene.remove(o); });
  scene.traverse(o => {
    if (!o.isMesh || o.isSkinnedMesh || o.isInstancedMesh || Array.isArray(o.material) || !o.material || !o.material.isMeshStandardMaterial || !o.geometry || !o.geometry.attributes.position || !o.visible || !isStatic(o)) return;
    const m = o.material, paint = isPaint(m), sc = paint ? null : scaleOf(m), sg = paint ? 'paint' + m.side : sc ? 'scaled' + sc.key : sigOf(m); let cm = canon.get(sg); if (!cm){ cm = paint ? paintFor(m.side) : m; if (sc){ cm = m.clone(); SLOTS.forEach(k => { if (m[k]) cm[k] = plain(m[k]); }); } canon.set(sg, cm); }
    let g = o.geometry.index ? o.geometry.toNonIndexed() : o.geometry.clone();
    for (const k of Object.keys(g.attributes)) if (k !== 'position' && k !== 'normal' && k !== 'uv') g.deleteAttribute(k);
    g.morphAttributes = {}; g.clearGroups();
    if (!g.attributes.normal) g.computeVertexNormals();
    g.applyMatrix4(o.matrixWorld);
    const pos = g.attributes.position, nor = g.attributes.normal, n = pos.count;
    if (o.matrixWorld.determinant() < 0){ for (let i = 0; i < n; i += 3){ for (const a of [pos, nor]){ const x = a.getX(i + 1), y = a.getY(i + 1), z = a.getZ(i + 1); a.setXYZ(i + 1, a.getX(i + 2), a.getY(i + 2), a.getZ(i + 2)); a.setXYZ(i + 2, x, y, z); } } }
    const tile = cm.userData.worldUV;
    if (paint) dip(g, m); else if (tile || !g.attributes.uv){ const uv = new Float32Array(n * 2);
      const slope = !!cm.userData.slopeUV;   // roofs: the shingle rows run along the eave, whichever way the roof faces
      if (tile) for (let i = 0; i < n; i++){ const nx = Math.abs(nor.getX(i)), ny = Math.abs(nor.getY(i)), nz = Math.abs(nor.getZ(i)), x = pos.getX(i), y = pos.getY(i), z = pos.getZ(i);
        if (slope && ny >= nx && ny >= nz && nx > nz){ uv[i * 2] = z / tile; uv[i * 2 + 1] = (x * Math.sign(nor.getX(i)) * -1 + y * 0.5) / tile; }
        else if (slope && ny >= nx && ny >= nz){ uv[i * 2] = x / tile; uv[i * 2 + 1] = (z * Math.sign(nor.getZ(i)) * -1 + y * 0.5) / tile; }
        else if (ny >= nx && ny >= nz){ uv[i * 2] = x / tile; uv[i * 2 + 1] = -z / tile; } else if (nx > nz){ uv[i * 2] = z / tile; uv[i * 2 + 1] = y / tile; } else { uv[i * 2] = x / tile; uv[i * 2 + 1] = y / tile; } }
      g.setAttribute('uv', new THREE.BufferAttribute(uv, 2)); }
    if (sc && g.attributes.uv){ const u = g.attributes.uv, e = sc.e; for (let i = 0; i < u.count; i++){ const a = u.getX(i), b = u.getY(i); u.setXY(i, e[0] * a + e[3] * b + e[6], e[1] * a + e[4] * b + e[7]); } }
    g.computeBoundingBox(); g.boundingBox.getCenter(v); g.boundingBox.getSize(box.min);
    const big = Math.max(box.min.x, box.min.z) > cell * 1.5;
    // paint gets sorted by whether the pool could show it upside down, since what can't be in there isn't drawn for it
    const bb = g.boundingBox, where = !paint || !near ? '' : bb.max.y < 0.4 ? 'low' : Math.hypot(Math.max(bb.min.x - near.x, 0, near.x - bb.max.x), Math.max(bb.min.z - near.z, 0, near.z - bb.max.z)) < near.r ? 'by' : 'far';
    const base = where + cm.uuid + '|' + (o.castShadow ? 1 : 0) + (o.receiveShadow || paint ? 1 : 0) + '|' + (o.renderOrder || 0) + '|';
    items.push({g, base, at: big ? 'big' : Math.floor(v.x / cell) + ',' + Math.floor(v.z / cell), m: cm, cast: o.castShadow, recv: o.receiveShadow || paint, order: o.renderOrder || 0}); gone.push(o); nIn++;
  });
  // by patches of ground, so what's behind you isn't drawn. When there's hardly anything of it in the whole park, that isn't worth another draw
  const many = new Map(); for (const q of items) many.set(q.base, (many.get(q.base) || 0) + q.g.attributes.position.count / 3); for (const q of items){ const key = q.base + (many.get(q.base) < 5000 ? 'all' : q.at); let b = buckets.get(key); if (!b){ b = {m: q.m, cast: q.cast, recv: q.recv, order: q.order, geos: []}; buckets.set(key, b); } b.geos.push(q.g); }
  gone.forEach(o => { if (o.parent) o.parent.remove(o); });
  const root = new THREE.Group(); root.name = 'world'; root.userData.dyn = true; let nOut = 0;
  buckets.forEach(b => { const g = b.geos.length === 1 ? b.geos[0] : mergeGeometries(b.geos, false); if (!g) return; g.computeBoundingSphere(); g.computeBoundingBox();
    const mesh = new THREE.Mesh(g, b.m); mesh.castShadow = b.cast; mesh.receiveShadow = b.recv; mesh.renderOrder = b.order; mesh.matrixAutoUpdate = false; root.add(mesh); nOut++; });
  scene.add(root);
  return {meshesIn: nIn, meshesOut: nOut, materials: canon.size, root};
}

// ---------------- wind ----------------
// One clock for everything that sways: leaves, branches, grass.
export const WIND = {time: {value: 0}, strength: {value: 1}};
// ---------------- grass you can see the blades of ----------------
// The lawn is a photo of grass on the ground. Around you, real blades stand up out of it: a square of them that follows you and wraps,
// so the same blades are reused as you run. They are cut short like a park lawn, lean in the wind and part around your feet. A mask says where there is lawn.
// The square is an eight by eight checkerboard of one small patch, turned a different way in each place, and only the places you can see that have lawn under them are drawn.
export function createGrass(scene, tier, mask){
  if (!tier.grass) return null;
  const hi = tier.name === 'high', SIZE = hi ? 22 : 17, GRID = 8, T = SIZE / GRID, N = Math.round(tier.grass / (GRID * GRID)), V = hi ? [[-1, 0], [1, 0], [-0.66, 0.52], [0.66, 0.52], [0, 1]] : [[-1, 0], [1, 0], [0, 1]], F = hi ? [0, 1, 2, 2, 1, 3, 2, 3, 4] : [0, 1, 2], n = V.length, P = new Float32Array(N * n * 3), A = new Float32Array(N * n * 4), B = new Float32Array(N * n * 4), I = new Uint16Array(N * F.length); let s = 5; const r = () => (s = (s * 16807) % 2147483647) / 2147483647;
  for (let i = 0; i < N; i++){ const tall = r(), a = [r() * T, r() * T, 0.0036 + r() * 0.0040, 0.035 + r() * 0.045 + tall * tall * tall * 0.05], b = [r(), r(), r(), r()]; for (let j = 0; j < n; j++){ const k = i * n + j; P[k * 3] = V[j][0]; P[k * 3 + 1] = V[j][1]; A.set(a, k * 4); B.set(b, k * 4); } for (let j = 0; j < F.length; j++) I[i * F.length + j] = i * n + F[j]; }
  const geo = new THREE.InstancedBufferGeometry(); geo.instanceCount = 0; geo.setAttribute('position', new THREE.BufferAttribute(P, 3)); geo.setIndex(new THREE.BufferAttribute(I, 1)); geo.setAttribute('aA', new THREE.BufferAttribute(A, 4)); geo.setAttribute('aB', new THREE.BufferAttribute(B, 4));
  const place = new THREE.InstancedBufferAttribute(new Float32Array(GRID * GRID * 3), 3); place.setUsage(THREE.DynamicDrawUsage); geo.setAttribute('aT', place); geo.boundingSphere = new THREE.Sphere(new THREE.Vector3(), 1e6);
  const U = {uCenter: {value: new THREE.Vector3()}, uFeet: {value: new THREE.Vector3(0, -100, 0)}, uMask: {value: mask.texture}, uMaskMin: {value: new THREE.Vector2(mask.x0, mask.z0)}, uMaskSize: {value: new THREE.Vector2(mask.w, mask.d)}};
  const m = new THREE.MeshStandardMaterial({color: '#ffffff', side: THREE.DoubleSide, roughness: 1, metalness: 0});      // lit by the sky like the lawn under it, so blades in the shade aren't black
  m.onBeforeCompile = sh => { Object.assign(sh.uniforms, U, {uWindT: WIND.time, uWindK: WIND.strength});
    sh.vertexShader = sh.vertexShader.replace('#include <common>', `#include <common>
      attribute vec4 aA; attribute vec4 aB; attribute vec3 aT; uniform vec3 uCenter; uniform vec3 uFeet; uniform sampler2D uMask; uniform vec2 uMaskMin; uniform vec2 uMaskSize; uniform float uWindT; uniform float uWindK; varying float vTip; varying vec3 vTone;`)
      .replace('#include <beginnormal_vertex>', 'float yaw = (aB.x + aT.z * 0.37) * 6.2831; vec2 across = vec2(cos(yaw), sin(yaw)); vec3 objectNormal = normalize(vec3(across.y * 0.30, 1.0, -across.x * 0.30));')
      .replace('#include <begin_vertex>', `
        const float SZ = ${SIZE.toFixed(1)};
        vec2 pt = aA.xy; if (aT.z > 3.5) pt = pt.yx; if (mod(aT.z, 2.0) > 0.5) pt.x = ${T.toFixed(4)} - pt.x; if (mod(aT.z, 4.0) > 1.5) pt.y = ${T.toFixed(4)} - pt.y;
        vec2 cell = mod(aT.xy + pt - uCenter.xz + SZ * 0.5, SZ) - SZ * 0.5; vec3 wp = vec3(uCenter.x + cell.x, 0.0, uCenter.z + cell.y);
        float lawn = texture2D(uMask, (wp.xz - uMaskMin) / uMaskSize).r, grow = (1.0 - smoothstep(SZ * 0.26, SZ * 0.49, length(cell))) * smoothstep(0.45, 0.6, lawn), t = position.y;
        vec2 wind = vec2(sin(uWindT * 1.7 + wp.x * 0.41 + wp.z * 0.29) + 0.4 * sin(uWindT * 4.3 + wp.x * 1.3), cos(uWindT * 1.3 + wp.x * 0.33 - wp.z * 0.47)) * 0.012 * uWindK;
        vec2 away = wp.xz - uFeet.xz; float near = (1.0 - smoothstep(0.10, 0.42, length(away))) * step(abs(uFeet.y), 0.5); vec2 push = normalize(away + vec2(1e-4)) * near * 0.06;
        vec2 lean = (vec2(aB.y, aB.z) - 0.5) * aA.w * 1.5;
        wp.xz += across * position.x * aA.z * grow + (wind + push + lean) * t * t * grow; wp.y += aA.w * t * grow * (1.0 - near * 0.55) - 0.004;
        vTip = t; vTone = vec3(aB.w, aB.y, aB.z);
        vec3 transformed = wp;`);
    sh.fragmentShader = sh.fragmentShader.replace('#include <common>', '#include <common>\nvarying float vTip; varying vec3 vTone;')
      .replace('#include <normal_fragment_begin>', 'float faceDirection = 1.0; vec3 normal = normalize(vNormal); vec3 nonPerturbedNormal = normal;')      // both sides of a blade catch the light the same: half of them used to come out black
      .replace('#include <color_fragment>', 'diffuseColor.rgb *= mix(vec3(0.080, 0.140, 0.027), mix(vec3(0.182, 0.300, 0.062), vec3(0.268, 0.300, 0.110), smoothstep(0.86, 1.0, vTone.x)), vTip) * (0.76 + vTone.y * 0.50) * 0.76;'); };
  m.customProgramCacheKey = () => 'blades4';
  const mesh = new THREE.Mesh(geo, m); mesh.frustumCulled = false; mesh.receiveShadow = true; mesh.castShadow = false; mesh.userData.dyn = true; mesh.name = 'blades'; scene.add(mesh);
  const lawn = (x, z) => { const a = (x - mask.x0) / mask.w * mask.n, b = (z - mask.z0) / mask.d * mask.n, w = T / 2 / mask.w * mask.n + 1, d = T / 2 / mask.d * mask.n + 1; for (let j = Math.max(0, Math.floor(b - d)); j <= Math.min(mask.n - 1, b + d); j++) for (let i = Math.max(0, Math.floor(a - w)); i <= Math.min(mask.n - 1, a + w); i++) if (mask.data[j * mask.n + i] > 110) return true; return false; }, wrap = v => ((v % SIZE) + SIZE) % SIZE; let was = '';
  const api = {mesh, off: false, /** x, y, z: where you stand. sees(x, y, z, r): could the camera see something this big there? */
    at(x, y, z, on, sees){ if (on === null || api.off){ mesh.visible = false; return; } U.uCenter.value.set(x, 0, z); U.uFeet.value.set(x, on ? y : -100, z); let k = 0, now = ''; const half = SIZE / 2, R = T * 0.7072;
      for (let i = 0; i < GRID; i++) for (let j = 0; j < GRID; j++){ const cx = wrap((i + 0.5) * T - x + half) - half, cz = wrap((j + 0.5) * T - z + half) - half; let show = false;      // a square on the seam has a piece on each side of it
        for (const dx of Math.abs(cx) > half - T / 2 ? [cx, cx - Math.sign(cx) * SIZE] : [cx]) for (const dz of Math.abs(cz) > half - T / 2 ? [cz, cz - Math.sign(cz) * SIZE] : [cz]) if (!show && Math.hypot(dx, dz) < SIZE * 0.49 + R && (!sees || sees(x + dx, 0.06, z + dz, R + 0.2)) && lawn(x + dx, z + dz)) show = true;
        if (show){ place.array[k * 3] = i * T; place.array[k * 3 + 1] = j * T; place.array[k * 3 + 2] = (i * 5 + j * 3 + ((i * j) % 3)) % 8; k++; now += String.fromCharCode(i * GRID + j + 40); } }
      mesh.visible = k > 0; geo.instanceCount = k; if (now !== was){ was = now; place.needsUpdate = true; } }}; return api;
}

// ---------------- the lawn ----------------
// A photo of grass, sampled at two sizes so the repeat never shows, with brown and bright patches, and mowing stripes on the park's own lawn.
export function lawnMaterial(T, color, stripes){
  const m = new THREE.MeshStandardMaterial({map: T.grass, normalMap: T.grassN, color, roughness: 1, metalness: 0}); m.userData.worldUV = 5.5; m.userData.key = 'lawn' + stripes; m.normalScale.set(0.8, 0.8);
  m.onBeforeCompile = sh => {
    sh.vertexShader = sh.vertexShader.replace('#include <common>', '#include <common>\nvarying vec3 vLawnW;').replace('#include <begin_vertex>', '#include <begin_vertex>\nvLawnW = (modelMatrix * vec4(transformed, 1.0)).xyz;');
    sh.fragmentShader = sh.fragmentShader.replace('#include <common>', `#include <common>
      varying vec3 vLawnW;
      float lhash(vec2 p){ p = fract(p * vec2(123.34, 456.21)); p += dot(p, p + 45.32); return fract(p.x * p.y); }
      float lnoise(vec2 p){ vec2 i = floor(p), f = fract(p); f = f * f * (3.0 - 2.0 * f); return mix(mix(lhash(i), lhash(i + vec2(1.0, 0.0)), f.x), mix(lhash(i + vec2(0.0, 1.0)), lhash(i + vec2(1.0, 1.0)), f.x), f.y); }`)
      .replace('#include <map_fragment>', `
      #ifdef USE_MAP
        vec4 g1 = texture2D(map, vMapUv), g2 = texture2D(map, vMapUv * 0.23 + vec2(0.37, 0.11));
        vec4 sampledDiffuseColor = mix(g1, g2, 0.5);
        float patchy = lnoise(vLawnW.xz * 0.045) * 0.6 + lnoise(vLawnW.xz * 0.17 + 7.0) * 0.4;
        sampledDiffuseColor.rgb *= 0.80 + patchy * 0.42;
        sampledDiffuseColor.rgb = mix(sampledDiffuseColor.rgb, sampledDiffuseColor.rgb * vec3(1.14, 1.03, 0.70), smoothstep(0.62, 0.9, lnoise(vLawnW.xz * 0.021 + 3.0)) * 0.5);
        { float lg = dot(sampledDiffuseColor.rgb, vec3(0.30, 0.59, 0.11)); sampledDiffuseColor.rgb = mix(vec3(lg) * vec3(1.04, 1.02, 0.80), sampledDiffuseColor.rgb, 0.70) * 1.16; }
        ${stripes ? 'float stripe = sin((vLawnW.x * 0.955 + vLawnW.z * 0.296) * 3.14159 / 3.2); sampledDiffuseColor.rgb *= 1.0 + smoothstep(-0.25, 0.25, stripe) * 0.10 - 0.05;' : ''}
        diffuseColor *= sampledDiffuseColor;
      #endif`); };
  m.customProgramCacheKey = () => 'lawn' + stripes;
  return m;
}

export function tick(dt){ WIND.time.value += dt; }
// ---------------- what people are made of ----------------
// Small maps for the cast: hair that reads as strands, cloth with a weave, a knit, and an iris with fibers and a dark rim.
export function charTextures(){
  const P = lattice(71), P2 = lattice(97), C = {};
  C.hair = makeMaps(256, (u, v) => 0.5 + (pnoise(P, u * 110, v * 3, 110) - 0.5) * 0.9 + (pnoise(P2, u * 34, v * 2 + 5, 34) - 0.5) * 0.6, () => [255, 255, 255], 2.6).normalMap; C.hair.repeat.set(2, 1);
  C.cloth = makeMaps(128, (u, v) => (Math.sin(u * 48 * Math.PI) * 0.5 + 0.5) * 0.5 + (Math.sin(v * 48 * Math.PI) * 0.5 + 0.5) * 0.5 + (pnoise(P, u * 40, v * 40, 40) - 0.5) * 0.2, () => [255, 255, 255], 1.4).normalMap; C.cloth.repeat.set(9, 12);
  C.knit = makeMaps(128, (u, v) => { const fu = (u * 16) % 1, fv = (v * 12) % 1; return Math.abs(Math.sin((fu + (fv < 0.5 ? fv : 1 - fv) * 0.9) * Math.PI)) * 0.8; }, () => [255, 255, 255], 2.4).normalMap; C.knit.repeat.set(3, 4);
  C.fur = makeMaps(128, (u, v) => 0.5 + (pnoise(P, u * 90, v * 24, 90) - 0.5) * 0.9 + (pnoise(P2, u * 30, v * 10, 30) - 0.5) * 0.4, () => [255, 255, 255], 2.0).normalMap; C.fur.repeat.set(2, 2);
  // the iris, unrolled: across is around the eye, down is from the pupil out to the rim
  { const cv = document.createElement('canvas'); cv.width = 256; cv.height = 64; const g = cv.getContext('2d'); let s = 13; const r = () => (s = (s * 16807) % 2147483647) / 2147483647;
    g.fillStyle = '#b8b8b8'; g.fillRect(0, 0, 256, 64);
    for (let i = 0; i < 260; i++){ const x = r() * 256, k = 120 + r() * 135; g.strokeStyle = `rgba(${k},${k},${k},.55)`; g.lineWidth = 0.6 + r() * 1.4; g.beginPath(); g.moveTo(x, 20); g.lineTo(x + (r() - 0.5) * 8, 60); g.stroke(); }
    let gr = g.createLinearGradient(0, 20, 0, 36); gr.addColorStop(0, 'rgba(255,240,200,.75)'); gr.addColorStop(1, 'rgba(255,240,200,0)'); g.fillStyle = gr; g.fillRect(0, 20, 256, 16);   // the lighter ring round the pupil
    gr = g.createLinearGradient(0, 46, 0, 64); gr.addColorStop(0, 'rgba(0,0,0,0)'); gr.addColorStop(0.75, 'rgba(0,0,0,.8)'); gr.addColorStop(1, 'rgba(0,0,0,.95)'); g.fillStyle = gr; g.fillRect(0, 46, 256, 18);   // the dark rim
    g.fillStyle = '#050505'; g.fillRect(0, 0, 256, 21);                                                                                                                                  // the pupil
    C.iris = new THREE.CanvasTexture(cv); C.iris.colorSpace = THREE.SRGBColorSpace; C.iris.wrapS = THREE.RepeatWrapping; }
  return C;
}
// an iris: a shallow dome with the unrolled picture wrapped round its pole, so the fibers run out from the pupil
export function irisGeometry(rad){ const th = 0.9, rs = rad / Math.sin(th), g = new THREE.SphereGeometry(rs, 28, 8, 0, Math.PI * 2, 0, th), uv = g.attributes.uv, pos = g.attributes.position;
  for (let i = 0; i < uv.count; i++){ const y = pos.getY(i), t = Math.acos(Math.max(-1, Math.min(1, y / rs))) / th; uv.setY(i, 1 - t); }
  g.translate(0, -rs * Math.cos(th), 0); g.rotateX(Math.PI / 2); return g; }
// the leva heart, pixel for pixel from the logo: a is the heart, b is the light on it
export const LEVA_HEART = ['..aaaaaa..aaaaaa....', '.aaaaaaaaaaaaaaaa...', '.abbbbaaaaaaaaaaa...', 'aabbbbaaaaaaaaaaaa..', 'aabbbbaaaaaaaaaaaa..', '.aabbbbaaaaaaaaaaaa.', 'aaaaaaaaaaaaaaaaa...', 'aaaaaaaaaaaaaaaaaa..', '.aaaaaaaaaaaaaaaa...', '.aaaaaaaaaaaaaaaa...', '.aaaaaaaaaaaaaaaa...', '..aaaaaaaaaaaaaa....', '...aaaaaaaaaaaa.....', '....aaaaaaaaaaaa....', '....aaaaaaaaaa......', '......aaaaaa........', '.......aaaa.........', '........aa..........'];
export function heartCanvas(px = 6){ const cv = document.createElement('canvas'); cv.width = 20 * px; cv.height = 18 * px; const g = cv.getContext('2d'); LEVA_HEART.forEach((row, y) => { for (let x = 0; x < 20; x++){ const c = row[x]; if (c === '.') continue; g.fillStyle = c === 'b' ? '#FF96C8' : '#FF2E88'; g.fillRect(x * px, y * px, px, px); } }); return cv; }
// the heart as a little slab of boxes, for leva's chest
export function heartGeometry(w = 0.1, depth = 0.012){ const s = w / 20, geos = { a: [], b: [] }; LEVA_HEART.forEach((row, y) => { let x = 0; while (x < 20){ const c = row[x]; if (c === '.'){ x++; continue; } let x1 = x; while (x1 < 20 && row[x1] === c) x1++; const g = new THREE.BoxGeometry((x1 - x) * s, s, depth); g.translate(((x + x1) / 2 - 10) * s, (9 - y - 0.5) * s, 0); geos[c].push(g); x = x1; } });
  return {a: mergeGeometries(geos.a, false), b: mergeGeometries(geos.b, false)}; }
