// Copyright 2026 Edgar Uribe
// SPDX-License-Identifier: Apache-2.0
"use strict";
const $ = id => document.getElementById(id), P = x => (x >= 0.995 && x < 1.05 ? "100%" : x < 0.095 ? (100 * x).toFixed(1) + "%" : Math.round(100 * x) + "%");
const make = (tag, text, cls) => { const e = document.createElement(tag); if (text !== undefined) e.textContent = text; if (cls) e.className = cls; return e; };
function state(text, bad) { $("state").textContent = text; $("state").className = bad ? "bad" : "soft"; }
function draw(s, R) {   // names come from strangers' files, so everything goes in as text, never as HTML
  $("result").hidden = false; $("pct").textContent = P(s.bf16);
  $("say").textContent = s.bf16 >= 0.97 ? "of this training survives an ordinary bf16 merge. It's strong enough, and you don't need anything special." : s.bf16 >= 0.6 ? "of this training survives an ordinary bf16 merge. The rest is rounded away." : s.bf16 >= 0.3 ? "of this training survives an ordinary bf16 merge. A big part of it is rounded away." : "of this training survives an ordinary bf16 merge. Most of it is rounded away.";
  const B = $("bars"); if (!B.children.length) for (const [k, t] of [["bf16", "bf16, ordinary merge"], ["fp16", "fp16, ordinary merge"], ["fair", "bf16, turned up first"]]) { const i = make("i"), t2 = make("div", undefined, "t"); t2.append(i); i.id = `b-${k}`; const v = make("b"); v.id = `v-${k}`; B.append(make("span", t, "l"), t2, v); }
  for (const k of ["bf16", "fp16", "fair"]) { $(`b-${k}`).style.width = `${Math.max(0, Math.min(100, 100 * s[k]))}%`; $(`v-${k}`).textContent = P(s[k]); }
  $("mean").textContent = "Share of the wanted change that arrives in the stored weights. “Turned up first” is our fair merge, computed here on the same numbers.";
  const T = $("table"); T.replaceChildren(); const h = make("tr"); for (const x of ["Matrix", "Size", "bf16", "fp16", "Weights that move", "Turned up by"]) h.append(make("th", x)); T.append(h);
  for (const q of R) { const r = make("tr"); for (const x of [`${q.layer < 0 ? "" : `layer ${q.layer}, `}${q.kind}`, q.steps < 0.01 ? q.steps.toFixed(4) : q.steps.toFixed(2), P(q.bf16.arrives), P(q.fp16.arrives), P(q.bf16.moved), `× ${q.fair.factor < 10 ? q.fair.factor.toFixed(1) : Math.round(q.fair.factor)}`]) r.append(make("td", x)); T.append(r); }
}
function advice(o) {
  const D = $("do"), s = o.sum; D.replaceChildren(); $("next").hidden = false; const li = (b, t) => { const e = make("li"); e.append(make("b", b + " "), document.createTextNode(t)); D.append(e); return e; };
  if (s.bf16 >= 0.97) { li("Merge as usual.", "Nearly everything arrives."); return; }
  li("Don't merge, if you can.", "Many programs can load the adapter next to the original. Then nothing gets rounded.");
  if (s.fp16 >= s.bf16 + 0.03) li("Save the merged model in fp16 instead of bf16,", `if your model runs well in fp16. Its steps are eight times finer: ${P(s.fp16)} would arrive instead of ${P(s.bf16)}. Never convert that file to bf16 later.`);
  const e = li("Does it have to be bf16? Turn the change up first.", "This is what fair-merge does, with one factor per input column:"), p = make("pre", `git clone https://github.com/edgaruribe369/fair-merge && cd fair-merge\npip install torch safetensors huggingface_hub transformers\nhf download ${o.base} --local-dir base\nhf download ${o.repo} --local-dir adapter\npython fair_merge.py base adapter merged`); e.append(p);
  li("Then compare.", "The same project has compare.py. It measures how close each way of merging comes to the true fine-tune on your model. For training of medium strength the ordinary merge can still win, because turning up also adds noise.");
}
async function run() {
  const a = $("adapter").value.trim().replace(/^https?:\/\/(www\.)?(huggingface\.co|hf\.co)\//, "").replace(/\/(tree|blob)\/.*$|\/$/g, ""), b = $("base").value.trim().replace(/^https?:\/\/(www\.)?(huggingface\.co|hf\.co)\//, "").replace(/\/$/, ""); if (!a) return;
  $("go").disabled = true; $("result").hidden = $("next").hidden = true; $("notes").replaceChildren(); state("Reading the settings of the adapter …"); let n = 0;
  try {
    const o = await check(a, b, { tell: x => state(`${n ? `${n} ${n > 1 ? "matrices" : "matrix"} done, ` : ""}${(x / 1e6).toFixed(1)} MB read …`), note: x => $("notes").append(make("p", x)), show: (s, R) => { n = R.length; draw(s, R); } });
    draw(o.sum, o.parts); advice(o); state(`Done: ${o.parts.length} of ${o.matrices} matrices of ${o.repo}, compared with ${o.base}. ${(o.bytes / 1e6).toFixed(0)} MB read.`);
    history.replaceState(null, "", `?adapter=${encodeURIComponent(a).replace("%2F", "/")}${b ? `&base=${encodeURIComponent(b).replace("%2F", "/")}` : ""}`);
  } catch (e) { $("result").hidden = true; if (/original/.test(e.message)) $("more").open = true; state(e instanceof Problem ? e.message : e.status === 429 ? "Hugging Face asks for a short break. Please try again in a few minutes." : `That didn't work: ${e.message}`, true); }
  $("go").disabled = false;
}
$("ask").addEventListener("submit", e => { e.preventDefault(); run(); });
for (const t of document.querySelectorAll("[data-a]")) t.addEventListener("click", () => { $("adapter").value = t.dataset.a; $("base").value = ""; run(); });
const q = new URLSearchParams(location.search); if (q.get("adapter")) { $("adapter").value = q.get("adapter"); $("base").value = q.get("base") || ""; state("Press “Check it”. The page will read about 15 MB."); }
