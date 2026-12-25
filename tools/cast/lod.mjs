// node lod.mjs in.json : [{pos:file, uv:file, nrm:file, idx:file, out:prefix, ratios:[..]}] -> simplified index lists that reuse the same vertices
import {MeshoptSimplifier as S} from 'meshoptimizer'; import fs from 'fs'; await S.ready;
const F = (f, T) => { const b = fs.readFileSync(f); return new T(b.buffer.slice(b.byteOffset, b.byteOffset + b.byteLength)); };
for (const j of JSON.parse(fs.readFileSync(process.argv[2]))){ const pos = F(j.pos, Float32Array), uv = F(j.uv, Float32Array), nrm = F(j.nrm, Float32Array), idx = F(j.idx, Uint32Array), n = pos.length / 3, at = new Float32Array(n * 5);
  for (let i = 0; i < n; i++){ at[i * 5] = nrm[i * 3]; at[i * 5 + 1] = nrm[i * 3 + 1]; at[i * 5 + 2] = nrm[i * 3 + 2]; at[i * 5 + 3] = uv[i * 2]; at[i * 5 + 4] = uv[i * 2 + 1]; }
  const res = [];
  j.ratios.forEach((r, k) => { const target = Math.floor(idx.length * r / 3) * 3; const [out, err] = S.simplifyWithAttributes(idx, pos, 3, at, 5, [0.25, 0.25, 0.25, 0.8, 0.8], null, target, j.err || 0.12, []); fs.writeFileSync(j.out + k, Buffer.from(new Uint32Array(out).buffer)); res.push([out.length / 3, +err.toFixed(4)]); });
  console.log(j.out, idx.length / 3, JSON.stringify(res)); }
