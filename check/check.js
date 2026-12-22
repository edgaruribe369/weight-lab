// Copyright 2026 Edgar Uribe
// SPDX-License-Identifier: Apache-2.0
//
// How much of a LoRA would an ordinary 16-bit merge round away?
// Reads small parts of public files on Hugging Face, right in the browser. No server, no login, nothing is stored.
"use strict";
const HUB = "https://huggingface.co", CELLS = 1 << 19, CHUNKS = 8, LIMIT = 40e6, MOST = 12;

/* ---------- number formats ---------- */
const F = new Float32Array(1), U = new Uint32Array(F.buffer), TWO = Float64Array.from({ length: 256 }, (_, e) => 2 ** (e - 127));
const step = (x, p, low) => { F[0] = x; return Math.max(TWO[(U[0] >>> 23) & 255] * 2 ** (1 - p), low); };   // distance to the next number of a format with p significant bits
function bf16(x) {   // nearest bf16 number, a tie goes to the even neighbor
  F[0] = x; const u = U[0], rest = u & 0xffff; let v = (u & 0xffff0000) >>> 0;
  if (rest > 0x8000 || (rest === 0x8000 && v & 0x10000)) v = (v + 0x10000) >>> 0;
  U[0] = v; return F[0];
}
function fp16(x) { const u = step(x, 11, 2 ** -24), q = x / u, f = Math.floor(q), d = q - f; return (d > 0.5 || (d === 0.5 && f % 2 !== 0) ? f + 1 : f) * u; }
function numbers(buf, dtype) {   // bytes of a safetensors file -> 32-bit numbers
  if (dtype === "F32") return new Float32Array(buf);
  if (dtype === "F64") return Float32Array.from(new Float64Array(buf));
  const a = new Uint16Array(buf), n = a.length;
  if (dtype === "BF16") { const o = new Uint32Array(n); for (let i = 0; i < n; i++) o[i] = a[i] << 16; return new Float32Array(o.buffer); }
  if (dtype === "F16") { const o = new Float32Array(n); for (let i = 0; i < n; i++) { const h = a[i], e = (h >> 10) & 31, m = h & 1023; o[i] = (h & 0x8000 ? -1 : 1) * (e ? (1 + m / 1024) * 2 ** (e - 15) : m * 2 ** -24); } return o; }
  throw new Problem(`This page can't read numbers of the type ${dtype}.`);
}
const SIZE = { F64: 8, F32: 4, BF16: 2, F16: 2 };
class Problem extends Error {}   // a message for people

/* ---------- the merge ---------- */
function product(B, A, m, r, n, s) {   // s * B * A
  const L = new Float32Array(m * n);
  for (let i = 0; i < m; i++) for (let k = 0; k < r; k++) { const b = s * B[i * r + k]; if (b) for (let j = 0, o = i * n, a = k * n; j < n; j++) L[o + j] += b * A[a + j]; }
  return L;
}
function measure(g, L, m, n) {   // g: original numbers, L: wanted change, both m x n, row by row
  const N = m * n, out = {}; let E = 0, V = 0;
  for (let i = 0; i < N; i++) { E += L[i] * L[i]; const u = step(g[i], 8, 2 ** -133); V += u * u; }
  if (!(E > 0)) return null;
  for (const [name, f] of [["bf16", bf16], ["fp16", fp16]]) {
    let a = 0, b = 0, c = 0;
    for (let i = 0; i < N; i++) { const o = f(g[i]), d = f(o + L[i]) - o; a += d * L[i]; b += (d - L[i]) ** 2; if (d) c++; }
    out[name] = { arrives: a / E, noise: b / E, moved: c / N };
  }
  const o = new Float32Array(N), want = new Float64Array(n); for (let i = 0; i < N; i++) { o[i] = bf16(g[i]); want[i % n] += L[i] * L[i]; }
  const got = k => { const s = new Float64Array(n); for (let i = 0, z = 0; i < m; i++) for (let j = 0; j < n; j++, z++) s[j] += (bf16(o[z] + k[j] * L[z]) - o[z]) * L[z]; return s; };
  let lo = new Float64Array(n).fill(0.25), hi = new Float64Array(n).fill(1);   // one factor per input column: turn up until enough arrives, then halve the gap
  for (let t = 0; t < 24; t++) { const s = got(hi); let more = false; for (let j = 0; j < n; j++) if (s[j] < want[j]) { lo[j] = hi[j]; hi[j] *= 2; more = true; } if (!more) break; }
  for (let t = 0; t < 14; t++) { const k = lo.map((x, j) => (x + hi[j]) / 2), s = got(k); for (let j = 0; j < n; j++) if (s[j] < want[j]) lo[j] = k[j]; else hi[j] = k[j]; }
  const a = got(lo), b = got(hi), k = lo.map((x, j) => (want[j] - a[j] < b[j] - want[j] ? x : hi[j])); let x = 0, y = 0;
  for (let i = 0; i < N; i++) { const d = bf16(o[i] + k[i % n] * L[i]) - o[i]; x += d * L[i]; y += (d - L[i]) ** 2; }
  return Object.assign(out, { fair: { arrives: x / E, noise: y / E, factor: Float64Array.from(k).sort()[n >> 1] }, energy: E, steps: Math.sqrt(E / V) });
}

/* ---------- reading parts of files ---------- */
class Files {
  constructor(tell) { this.bytes = 0; this.tell = tell; this.heads = new Map(); }
  async get(repo, file, from, to) {
    const part = from !== undefined; let r;
    try { r = await fetch(`${HUB}/${repo}/resolve/main/${file}`, part ? { headers: { Range: `bytes=${from}-${to - 1}` } } : {}); } catch (e) { throw new Problem("Hugging Face didn't answer. Are you online? Some ad blockers also stop this page from reading there."); }
    if (!r.ok || (part && r.status !== 206)) { if (r.body) r.body.cancel(); throw Object.assign(new Error(`${repo}/${file} (${r.status})`), { status: r.status }); }
    const b = await r.arrayBuffer(); this.bytes += b.byteLength; this.tell(this.bytes); return b;
  }
  async json(repo, file) { return JSON.parse(new TextDecoder().decode(await this.get(repo, file))); }
  head(repo, file) {   // safetensors: 8 bytes with the length of the list, then the list
    const k = `${repo}/${file}`;
    if (!this.heads.has(k)) this.heads.set(k, (async () => { const n = Number(new DataView(await this.get(repo, file, 0, 8)).getBigUint64(0, true)); if (n > 5e7) throw new Problem("That file doesn't look like a safetensors file."); const J = JSON.parse(new TextDecoder().decode(await this.get(repo, file, 8, 8 + n))); delete J.__metadata__; return { start: 8 + n, J }; })());
    return this.heads.get(k);
  }
  async rows(repo, file, name, pieces) {   // some rows of a matrix
    const { start, J } = await this.head(repo, file), t = J[name], n = t.shape[1]; if (!SIZE[t.dtype]) throw new Problem(`This page can't read numbers of the type ${t.dtype}. That's often a file in 8 or 4 bits. Please enter the 16-bit original.`);
    const w = n * SIZE[t.dtype], P = await Promise.all((pieces || [[0, t.shape[0]]]).map(([a, b]) => this.get(repo, file, start + t.data_offsets[0] + a * w, start + t.data_offsets[0] + b * w))), all = P.map(b => numbers(b, t.dtype)), o = new Float32Array(all.reduce((s, x) => s + x.length, 0)); let at = 0; for (const x of all) { o.set(x, at); at += x.length; }
    return o;
  }
}

/* ---------- finding things ---------- */
function modules(J) {   // "model.layers.7.self_attn.q_proj" and the names of its two small matrices
  const M = new Map();
  for (const k of Object.keys(J)) { const q = k.match(/^(?:base_model\.model\.)?(.*)\.lora_([AB])(?:\.[\w-]+)?\.weight$/); if (q) { if (!M.has(q[1])) M.set(q[1], {}); M.get(q[1])[q[2]] = k; } }
  return [...M].filter(([, v]) => v.A && v.B).map(([name, v]) => ({ name, ...v, layer: Number((name.match(/(?:layers|h|blocks|layer)\.(\d+)\./) || [0, -1])[1]), kind: name.split(".").pop() }));
}
function plan(M) {   // the layer in the middle first, then those at one and three quarters
  const T = [...new Set(M.map(x => x.layer))].sort((a, b) => a - b), rank = x => { const i = ["q_proj", "v_proj", "down_proj"].indexOf(x.kind); return i < 0 ? 9 : i; }, out = [];
  for (const f of [0.5, 0.25, 0.75]) for (const x of M.filter(x => x.layer === T[Math.min(T.length - 1, Math.floor(T.length * f))]).sort((a, b) => rank(a) - rank(b))) if (!out.includes(x)) out.push(x);
  return out;
}
function strength(c, name, r) { let a = c.lora_alpha; for (const [k, v] of Object.entries(c.alpha_pattern || {})) if (new RegExp(`(^|\\.)(${k})$`).test(name)) a = v; return a / (c.use_rslora ? Math.sqrt(r) : r); }
function pieces(m, rows) { if (rows >= 0.75 * m) return [[0, m]]; const h = Math.max(1, Math.floor(rows / CHUNKS)); return Array.from({ length: CHUNKS }, (_, i) => { const a = Math.round(i * (m - h) / (CHUNKS - 1)); return [a, a + h]; }); }
async function open(files, repo) {   // where does each matrix of the original live?
  let where; try { where = (await files.json(repo, "model.safetensors.index.json")).weight_map; } catch (e) { if (e.status !== 404) throw e; const { J } = await files.head(repo, "model.safetensors"); where = Object.fromEntries(Object.keys(J).map(k => [k, "model.safetensors"])); }
  const K = Object.keys(where); return name => { const k = `${name}.weight`; if (where[k]) return [where[k], k]; const tail = k.slice(k.search(/(layers|h|blocks|layer)\.\d+\./)), c = K.filter(x => x.endsWith("." + tail)); return c.length === 1 ? [where[c[0]], c[0]] : null; };
}
const CLOSED = [401, 403, 404], NAME = /^[\w.-]+\/[\w.-]+$/;
async function original(files, name, note) {   // adapters often name a 4-bit copy of the original, or a model behind a login
  const plain = name.replace(/-(unsloth-)?bnb-4bit$/i, ""), tries = [...new Set([plain, `unsloth/${plain.split("/").pop()}`])]; if (plain !== name) note(`The adapter names a 4-bit copy of its original. I'm comparing with the 16-bit version, ${plain}.`);
  for (const [i, t] of tries.entries()) try { const f = await open(files, t); if (i) note(`${plain} can't be opened without a login or doesn't exist. I'm using the open copy ${t}.`); return [t, f]; } catch (e) { if (!CLOSED.includes(e.status)) throw e; }
  throw new Problem(`I can't open the original, ${plain}. Maybe it needs a login. Please enter an open copy of it in the second field.`);
}

/* ---------- the check ---------- */
async function check(repo, base, { tell = () => {}, note = () => {}, show = () => {} } = {}) {
  if (!NAME.test(repo)) throw new Problem("Please enter the name the way Hugging Face writes it: owner/name.");
  const files = new Files(tell); let c; try { c = await files.json(repo, "adapter_config.json"); } catch (e) { throw CLOSED.includes(e.status) ? new Problem(`I found no open adapter called ${repo}. This page needs a LoRA adapter (a project with the file adapter_config.json), not a merged model.`) : e; }
  if (c.peft_type && c.peft_type !== "LORA") throw new Problem(`This adapter is of the type ${c.peft_type}. The page only understands LoRA.`); if (c.use_dora) throw new Problem("This adapter uses DoRA, which also changes the size of whole columns. The page only understands plain LoRA."); if (c.fan_in_fan_out) throw new Problem("This model stores its matrices sideways (like GPT-2). The page can't read that yet.");
  const b = base || c.base_model_name_or_path || ""; if (!NAME.test(b)) throw new Problem("The adapter doesn't say which original it belongs to. Please enter the original in the second field.");
  let M; try { M = modules((await files.head(repo, "adapter_model.safetensors")).J); } catch (e) { throw CLOSED.includes(e.status) ? new Problem("This project has no file adapter_model.safetensors, so the page can't read it.") : e; }
  const [from, find] = await original(files, b, note), todo = plan(M), R = []; let skipped = 0;
  for (const x of todo) {
    if (R.length >= MOST || files.bytes > LIMIT) break;
    const w = find(x.name); if (!w) { skipped++; continue; }
    const S = (await files.head(from, w[0])).J[w[1]].shape, J = (await files.head(repo, "adapter_model.safetensors")).J, [r, n] = J[x.A].shape, m = J[x.B].shape[0]; if (S.length !== 2 || S[0] !== m || S[1] !== n || J[x.B].shape[1] !== r) { skipped++; continue; }
    const P = pieces(m, Math.ceil(CELLS / n)), k = P.reduce((s, [a, b]) => s + b - a, 0), [g, B, A] = await Promise.all([files.rows(from, w[0], w[1], P), files.rows(repo, "adapter_model.safetensors", x.B, P), files.rows(repo, "adapter_model.safetensors", x.A)]);
    await new Promise(f => setTimeout(f)); const q = measure(g, product(B, A, k, r, n, strength(c, x.name, r)), k, n); if (!q) continue;   // this matrix wasn't changed
    R.push(Object.assign(q, { name: x.name, layer: x.layer, kind: x.kind, weight: q.energy * m / k, read: k * n, of: m * n })); show(total(R), R);
  }
  if (!R.length) throw new Problem(skipped ? "The matrices of the adapter and the original don't fit together. Is the original right?" : "I found no changed matrix in this adapter.");
  return { repo, base: from, sum: total(R), parts: R, matrices: M.length, bytes: files.bytes };
}
function total(R) { const W = R.reduce((s, q) => s + q.weight, 0), f = (a, b) => R.reduce((s, q) => s + q.weight * q[a][b], 0) / W; return { bf16: f("bf16", "arrives"), fp16: f("fp16", "arrives"), fair: f("fair", "arrives"), noise: { bf16: f("bf16", "noise"), fp16: f("fp16", "noise"), fair: f("fair", "noise") } }; }
if (typeof module !== "undefined") module.exports = { bf16, fp16, step, measure, product, check, numbers };
