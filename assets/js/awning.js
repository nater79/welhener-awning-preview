(() => {
  "use strict";
  const svg = document.getElementById("aw-svg");
  if (!svg) return;
  const NS = "http://www.w3.org/2000/svg";
  const scene = document.getElementById("aw-scene");
  const W = 1200, H = 640;

  // ---------- vector math + camera ----------
  const sub = (a, b) => [a[0] - b[0], a[1] - b[1], a[2] - b[2]];
  const add = (a, b) => [a[0] + b[0], a[1] + b[1], a[2] + b[2]];
  const scl = (a, k) => [a[0] * k, a[1] * k, a[2] * k];
  const dot = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
  const cross = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];
  const norm = a => { const l = Math.hypot(a[0], a[1], a[2]); return [a[0] / l, a[1] / l, a[2] / l]; };
  const lerp3 = (a, b, t) => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t, a[2] + (b[2] - a[2]) * t];

  const eye = [4.1, 0.95, 4.9], target = [-0.7, 2.3, 0.6];
  const fw = norm(sub(target, eye)), rt = norm(cross(fw, [0, 1, 0])), up = cross(rt, fw);
  const FOV = 60 * Math.PI / 180, F = (H / 2) / Math.tan(FOV / 2);
  const depth = p => dot(sub(p, eye), fw);
  function P(p) { const d = sub(p, eye); const z = Math.max(0.05, dot(d, fw)); return [W / 2 + F * dot(d, rt) / z, H / 2 - F * dot(d, up) / z]; }
  const f1 = v => v.toFixed(1);
  const NEAR = 0.35;
  function clipNear(poly) {                       // Sutherland-Hodgman against the camera near plane
    const out = [];
    for (let i = 0; i < poly.length; i++) {
      const a = poly[i], b = poly[(i + 1) % poly.length], da = depth(a) - NEAR, db = depth(b) - NEAR;
      if (da >= 0) out.push(a);
      if ((da >= 0) !== (db >= 0)) out.push(lerp3(a, b, da / (da - db)));
    }
    return out;
  }
  const pts = arr => { const c = clipNear(arr); return c.length < 3 && arr.length >= 3 ? "" : c.map(p => { const q = P(p); return f1(q[0]) + "," + f1(q[1]); }).join(" "); };
  const seg = (a, b) => { let da = depth(a) - NEAR, db = depth(b) - NEAR; if (da < 0 && db < 0) return ""; if (da < 0) a = lerp3(a, b, da / (da - db)); else if (db < 0) b = lerp3(b, a, db / (db - da));
    const p = P(a), q = P(b); return "M" + f1(p[0]) + " " + f1(p[1]) + "L" + f1(q[0]) + " " + f1(q[1]); };
  const pxPerM = p => F / Math.max(0.05, depth(p));

  // ---------- 2D helpers (shadows) ----------
  function hull(points) {
    const p = points.slice().sort((a, b) => a[0] - b[0] || a[1] - b[1]);
    if (p.length < 3) return p;
    const c = (o, a, b) => (a[0] - o[0]) * (b[1] - o[1]) - (a[1] - o[1]) * (b[0] - o[0]);
    const lo = [], hi = [];
    for (const q of p) { while (lo.length >= 2 && c(lo[lo.length - 2], lo[lo.length - 1], q) <= 0) lo.pop(); lo.push(q); }
    for (const q of p.slice().reverse()) { while (hi.length >= 2 && c(hi[hi.length - 2], hi[hi.length - 1], q) <= 0) hi.pop(); hi.push(q); }
    return lo.slice(0, -1).concat(hi.slice(0, -1));
  }
  function clip(poly, axis, min) {
    const out = [];
    for (let i = 0; i < poly.length; i++) {
      const a = poly[i], b = poly[(i + 1) % poly.length], ia = a[axis] >= min, ib = b[axis] >= min;
      if (ia) out.push(a);
      if (ia !== ib) { const t = (min - a[axis]) / (b[axis] - a[axis]); out.push([a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t]); }
    }
    return out;
  }

  // ---------- color ----------
  const hex = h => [1, 3, 5].map(i => parseInt(h.slice(i, i + 2), 16));
  const rgb = c => "rgb(" + c.map(v => Math.max(0, Math.min(255, Math.round(v)))).join(",") + ")";
  const toA = c => c[0] === "#" ? hex(c) : c.match(/[\d.]+/g).map(Number);
  const mul = (c, k) => rgb(toA(c).map(v => v * k));
  const mix = (a, b, t) => { const A = toA(a), B = toA(b); return rgb(A.map((v, i) => v + (B[i] - v) * t)); };

  function el(tag, attrs, parent) { const e = document.createElementNS(NS, tag); for (const k in attrs) e.setAttribute(k, attrs[k]); (parent || scene).appendChild(e); return e; }
  // deterministic noise for stone variation
  let seed = 7; const rnd = () => (seed = (seed * 16807) % 2147483647) / 2147483647;

  // ---------- model (metres): wall plane z=0, terrace y=0 ----------
  const WX0 = -40, WX1 = 14, WALL_H = 6.2;
  const AW = 2.72, PMAX = 3.0, PITCH = 11 * Math.PI / 180;
  const EXIT = [0, 3.03, 0.25];                 // fabric leaves the cassette here
  const CAS = { x: AW + 0.12, y0: 2.98, y1: 3.27, z: 0.27 };
  const ARM_X = 2.5, SHOULDER = [2.84, 0.07], ARM_LEN = (PMAX + 0.2) / 2;
  const GX = 2.7, GY0 = 0.36, GY1 = 2.58;

  // ---- terrace: honed travertine slabs in running bond ----
  const gFloor = el("g", {});
  const floorPoly = [[WX0, 0, 0], [WX1, 0, 0], [WX1, 0, 9.6], [WX0, 0, 9.6]];
  // distant tree line beyond the end of the facade
  const gBg = el("g", { filter: "url(#aw-blur3)" });
  el("polygon", { points: pts([[-400, 0, -60], [WX0, 0, -60], [WX0, 0, 9], [-400, 0, 9]]), fill: "#C8C4AE" }, gBg);
  (() => { let sd = 31; const rr = () => (sd = (sd * 16807) % 2147483647) / 2147483647; const cols = ["#8D9A84", "#7E8C77", "#93A08A", "#86937E", "#99A58F"];
    for (let i = 0; i < 46; i++) { const x = -44 - i * 2.6 - rr() * 2, z = -2 + rr() * 5, h = 6 + rr() * 5, ctr = [x, h * 0.5, z], q = P(ctr), k = pxPerM(ctr);
      if (depth(ctr) > 1) el("ellipse", { cx: f1(q[0]), cy: f1(q[1]), rx: f1(k * h * 0.42), ry: f1(k * h * 0.52), fill: cols[i % 5], opacity: ".8" }, gBg); } })();
  el("polygon", { points: pts(floorPoly), fill: "#C3B6A1" }, gFloor);           // joint colour
  const slabs = el("g", {}, gFloor);
  (() => {
    const SX = 1.2, SZ = 0.6, J = 0.012; let html = "";
    for (let r = 0, z = 0; z < 9.6; r++, z += SZ) {
      const off = (r % 2) * SX / 2;
      for (let x = -40 - off; x < WX1; x += SX) {
        const c = [x + J, 0, z + J], d = [x + SX - J, 0, z + SZ - J];
        if (depth([x + SX / 2, 0, z + SZ / 2]) < 0.4) continue;
        const k = 0.975 + rnd() * 0.035, warm = rnd() * 0.05;
        const base = mix("#E2D6C1", "#D6C3A6", warm * 6);
        html += '<polygon points="' + pts([c, [d[0], 0, c[2]], d, [c[0], 0, d[2]]]) + '" fill="' + mul(base, k) + '"/>';
      }
    }
    slabs.innerHTML = html;
  })();
  el("polygon", { points: pts(floorPoly), fill: "#fff", filter: "url(#aw-stone)", opacity: ".3" }, gFloor);
  const floorLight = el("polygon", { points: pts(floorPoly), fill: "#FFD9A0", opacity: "0" }, gFloor);
  // ambient occlusion where terrace meets the facade
  el("polygon", { points: pts([[WX0, 0, 0], [WX1, 0, 0], [WX1, 0, 0.45], [WX0, 0, 0.45]]), fill: "#2A241B", opacity: ".16", filter: "url(#aw-blur8)" }, gFloor);
  const floorShadowSoft = el("polygon", { filter: "url(#aw-blur8)" }, gFloor);
  const floorShadow = el("polygon", { filter: "url(#aw-blur3)" }, gFloor);
  const armShadow = el("path", { fill: "none", "stroke-linecap": "round", filter: "url(#aw-blur3)" }, gFloor);

  // ---- warm architectural facade ----
  const gWall = el("g", {});
  const wall = el("polygon", { points: pts([[WX0, 0, 0], [WX1, 0, 0], [WX1, WALL_H, 0], [WX0, WALL_H, 0]]) }, gWall);
  el("polygon", { points: pts([[WX0, 0, 0], [WX1, 0, 0], [WX1, WALL_H, 0], [WX0, WALL_H, 0]]), fill: "#fff", filter: "url(#aw-plaster)", opacity: ".18" }, gWall);
  const plinth = el("polygon", { points: pts([[WX0, 0, 0.004], [WX1, 0, 0.004], [WX1, 0.36, 0.004], [WX0, 0.36, 0.004]]) }, gWall);
  el("path", { d: seg([WX0, 0.36, 0.005], [WX1, 0.36, 0.005]), stroke: "#fff", "stroke-opacity": ".35", "stroke-width": "1" }, gWall);
  // storefront: bronze frames, sky reflection, warm interior hint
  const glassQ = [[-GX, GY0, 0.01], [GX, GY0, 0.01], [GX, GY1, 0.01], [-GX, GY1, 0.01]];
  el("polygon", { points: pts([[-GX - 0.08, GY0 - 0.02, 0.006], [GX + 0.08, GY0 - 0.02, 0.006], [GX + 0.08, GY1 + 0.08, 0.006], [-GX - 0.08, GY1 + 0.08, 0.006]]), fill: "#3B3329" }, gWall);
  el("polygon", { points: pts(glassQ), fill: "url(#aw-glass)" }, gWall);
  el("polygon", { points: pts(glassQ), fill: "url(#aw-interior)" }, gWall);
  [[-2.2, -1.5], [-0.6, -0.15], [1.1, 1.45]].forEach(([a, b]) => el("polygon", { points: pts([[a, GY0, 0.012], [a + 0.35, GY0, 0.012], [b + 0.35, GY1, 0.012], [b, GY1, 0.012]]), fill: "#fff", opacity: ".08" }, gWall));
  (() => { let d = ""; [-1.35, -0.02, 0.02, 1.35].forEach(x => { d += seg([x, GY0, 0.014], [x, GY1, 0.014]); }); d += seg([-GX, 2.2, 0.014], [GX, 2.2, 0.014]);
    el("path", { d, stroke: "#3B3329", "stroke-width": "3.2", fill: "none" }, gWall);
    let h = ""; [[-0.12, 0.9, 1.6], [0.12, 0.9, 1.6]].forEach(([x, a, b]) => { h += seg([x, a, 0.05], [x, b, 0.05]); });
    el("path", { d: h, stroke: "#CFC6B6", "stroke-width": "2.4", "stroke-linecap": "round", fill: "none" }, gWall); })();
  el("polygon", { points: pts([[-GX - 0.1, GY0 - 0.05, 0.05], [GX + 0.1, GY0 - 0.05, 0.05], [GX + 0.1, GY0, 0.05], [-GX - 0.1, GY0, 0.05]]), fill: "#2F2922" }, gWall);
  // coping at the parapet
  el("polygon", { points: pts([[WX0, WALL_H - 0.18, 0.06], [WX1, WALL_H - 0.18, 0.06], [WX1, WALL_H, 0.06], [WX0, WALL_H, 0.06]]), fill: "#D9CCB6" }, gWall);
  el("polygon", { points: pts([[WX0, WALL_H - 0.18, 0.0], [WX1, WALL_H - 0.18, 0.0], [WX1, WALL_H - 0.18, 0.06], [WX0, WALL_H - 0.18, 0.06]]), fill: "#8D8170" }, gWall);
  const wallLight = el("polygon", { points: pts([[WX0, 0, 0], [WX1, 0, 0], [WX1, WALL_H, 0], [WX0, WALL_H, 0]]), fill: "#FFD9A0", opacity: "0" }, gWall);
  const wallShadowSoft = el("polygon", { filter: "url(#aw-blur8)" }, gWall);
  const wallShadow = el("polygon", { filter: "url(#aw-blur3)" }, gWall);
  // AO beneath the cassette and at bracket plates
  el("polygon", { points: pts([[-CAS.x - 0.1, CAS.y0 - 0.32, 0.002], [CAS.x + 0.1, CAS.y0 - 0.32, 0.002], [CAS.x + 0.1, CAS.y0 + 0.02, 0.002], [-CAS.x - 0.1, CAS.y0 + 0.02, 0.002]]), fill: "url(#aw-ao-v)", transform: "", opacity: ".0" }, gWall);
  const aoCass = el("polygon", { points: pts([[-CAS.x, CAS.y0 - 0.22, 0.003], [CAS.x, CAS.y0 - 0.22, 0.003], [CAS.x, CAS.y1 + 0.03, 0.003], [-CAS.x, CAS.y1 + 0.03, 0.003]]), fill: "#1E1A14", opacity: ".30", filter: "url(#aw-blur8)" }, gWall);

  // ---- awning ----
  const gFar = el("g", {});                  // far arm (behind fabric)
  const gAw = el("g", {});
  const brackets = el("g", {}, gAw);
  [-2.1, 0, 2.1].forEach(x => {
    el("polygon", { points: pts([[x - 0.09, CAS.y0 - 0.06, 0.004], [x + 0.09, CAS.y0 - 0.06, 0.004], [x + 0.09, CAS.y1 + 0.12, 0.004], [x - 0.09, CAS.y1 + 0.12, 0.004]]), fill: "#A5AAA8", stroke: "#7E8381", "stroke-width": ".8" }, brackets);
    [CAS.y1 + 0.07, CAS.y0 - 0.02].forEach(y => { const c = P([x, y, 0.01]); el("circle", { cx: f1(c[0]), cy: f1(c[1]), r: "1.4", fill: "#6E7371" }, brackets); });
  });
  const fabric = el("polygon", { fill: "url(#aw-fab)" }, gAw);
  const weave = el("polygon", { fill: "url(#aw-weave)" }, gAw);
  const fabAO = el("polygon", { fill: "#000", opacity: ".22", filter: "url(#aw-blur3)" }, gAw);
  const fabHL = el("polygon", { fill: "url(#aw-hl)", opacity: "0" }, gAw);
  const seamsDark = el("path", { fill: "none", stroke: "#000", "stroke-opacity": ".24", "stroke-width": "1" }, gAw);
  const seamsLight = el("path", { fill: "none", stroke: "#fff", "stroke-opacity": ".16", "stroke-width": "1.4" }, gAw);
  const hem = el("path", { fill: "none", stroke: "#000", "stroke-opacity": ".28", "stroke-width": "1.6" }, gAw);
  const valance = el("polygon", {}, gAw);
  const valanceWeave = el("polygon", { fill: "url(#aw-weave)" }, gAw);
  const valanceHem = el("path", { fill: "none", "stroke-width": "1.4" }, gAw);
  const barTop = el("polygon", { fill: "#8E9391" }, gAw);
  const barFront = el("polygon", { fill: "url(#aw-alu)", stroke: "#8D9290", "stroke-width": ".8" }, gAw);
  const barBrush = el("polygon", { fill: "url(#aw-brush)" }, gAw);
  const barEdge = el("path", { fill: "none", stroke: "#fff", "stroke-opacity": ".9", "stroke-width": "1" }, gAw);
  const capL = el("polygon", { fill: "url(#aw-alu-cap)", stroke: "#6F7472", "stroke-width": ".8" }, gAw);
  const capR = el("polygon", { fill: "url(#aw-alu-cap)", stroke: "#6F7472", "stroke-width": ".8" }, gAw);
  const gNear = el("g", {});                 // near arm, visible portions only
  // cassette: top, front (brushed), right end cap
  const cTop = [[-CAS.x, CAS.y0, 0.0], [CAS.x, CAS.y0, 0.0], [CAS.x, CAS.y0, CAS.z], [-CAS.x, CAS.y0, CAS.z]];
  const cFront = [[-CAS.x, CAS.y1 - 0.02, CAS.z], [CAS.x, CAS.y1 - 0.02, CAS.z], [CAS.x, CAS.y0, CAS.z], [-CAS.x, CAS.y0, CAS.z]];
  const gCas = el("g", {});
  el("polygon", { points: pts(cTop), fill: "#9DA2A0" }, gCas);
  el("polygon", { points: pts(cFront), fill: "url(#aw-alu)" }, gCas);
  el("polygon", { points: pts(cFront), fill: "#fff", filter: "url(#aw-brushed)", opacity: ".55" }, gCas);
  el("polygon", { points: pts(cFront), fill: "url(#aw-brush)" }, gCas);
  el("polygon", { points: pts([[CAS.x, CAS.y1, 0], [CAS.x, CAS.y1, CAS.z - 0.04], [CAS.x, CAS.y1 - 0.02, CAS.z], [CAS.x, CAS.y0, CAS.z], [CAS.x, CAS.y0, 0]]), fill: "url(#aw-alu-cap)", stroke: "#7A7F7D", "stroke-width": ".8" }, gCas);
  el("path", { d: seg([-CAS.x, CAS.y0 + 0.085, CAS.z + 0.001], [CAS.x, CAS.y0 + 0.085, CAS.z + 0.001]), stroke: "#5F6462", "stroke-opacity": ".7", "stroke-width": "1.1", fill: "none" }, gCas);   // crisp seam line
  el("path", { d: seg([-CAS.x, CAS.y0 + 0.078, CAS.z + 0.001], [CAS.x, CAS.y0 + 0.078, CAS.z + 0.001]), stroke: "#fff", "stroke-opacity": ".75", "stroke-width": ".8", fill: "none" }, gCas);
  el("path", { d: seg([-CAS.x, CAS.y1 - 0.02, CAS.z], [CAS.x, CAS.y1 - 0.02, CAS.z]), stroke: "#fff", "stroke-width": "1.2", fill: "none" }, gCas);
  const sun = document.getElementById("aw-sun");

  // arm part factory
  function armParts(parent) {
    return {
      sh: el("path", { fill: "none", stroke: "#000", "stroke-opacity": ".25", "stroke-linecap": "round" }, parent),
      body: el("path", { fill: "none", stroke: "#9DA2A0", "stroke-linecap": "round" }, parent),
      hi: el("path", { fill: "none", stroke: "#FAFBFA", "stroke-opacity": ".9", "stroke-linecap": "round" }, parent),
      plate: el("polygon", { fill: "#A3A8A6", stroke: "#727775", "stroke-width": ".8" }, parent),
      elbow: el("circle", { fill: "#C9CDCB", stroke: "#6C7170", "stroke-width": "1.2" }, parent),
      ring: el("circle", { fill: "none", stroke: "#fff", "stroke-opacity": ".8", "stroke-width": "1" }, parent),
      pin: el("circle", { fill: "#5D6260" }, parent)
    };
  }
  const arms = [{ x: ARM_X, dir: -1, p: armParts(gNear) }, { x: -ARM_X, dir: 1, p: armParts(gFar) }];
  // gFar must sit behind the fabric
  [brackets, gCas, fabric, weave, fabAO, fabHL, seamsDark, seamsLight, hem, gFar, gNear, valance, valanceWeave, valanceHem, barTop, barFront, barBrush, barEdge, capL, capR].forEach(n => scene.appendChild(n));

  // ---------- state ----------
  const state = { ext: 0, sun: 0.5, color: "#23362F", playing: false };
  const extR = document.getElementById("aw-ext"), extOut = document.getElementById("aw-ext-out");
  const sunR = document.getElementById("aw-sunrange"), sunOut = document.getElementById("aw-sun-out");
  const playBtn = document.getElementById("aw-play"), dialSun = document.getElementById("aw-dial-sun"), dialL = document.getElementById("aw-dial-l");

  function sunDir(t) {               // t: 0 morning (east, left) .. 1 afternoon (west, right)
    const az = (-56 + 112 * t) * Math.PI / 180;
    const elv = (20 + 48 * Math.sin(Math.PI * t)) * Math.PI / 180;
    return [Math.sin(az) * Math.cos(elv), Math.sin(elv), Math.cos(az) * Math.cos(elv)];
  }
  const sunLabel = t => t < 0.33 ? "Morning" : t <= 0.67 ? "Noon" : "Afternoon";

  // ray from eye to point q: is it blocked by the canopy quad?
  function occluded(q, fr) {
    const n = fr.n, d = sub(q, eye), denom = dot(n, d);
    if (Math.abs(denom) < 1e-6) return false;
    const t = dot(n, sub(fr.B, eye)) / denom;
    if (t <= 0.001 || t >= 0.995) return false;
    const h = add(eye, scl(d, t)); const rel = sub(h, fr.B);
    const u = dot(rel, fr.dir) / fr.p;
    return Math.abs(h[0]) <= AW + 0.02 && u >= -0.02 && u <= 1.02;
  }

  function render() {
    const e = state.ext, s = sunDir(state.sun), col = state.color;
    const p = 0.03 + e * PMAX;
    const dir = [0, -Math.sin(PITCH), Math.cos(PITCH)];
    const Fc = add(EXIT, scl(dir, p)), yF = Fc[1], zF = Fc[2];
    const nTop = norm(cross([1, 0, 0], dir)); // (0, cos, sin)
    const fr = { B: EXIT, dir, p, n: nTop };
    const elevK = s[1];                                   // 0.28 .. 0.95
    const warm = Math.max(0, Math.min(1, (0.78 - elevK) / 0.5));

    // light on facade and terrace
    const wallLit = 0.74 + 0.30 * Math.max(0, s[2]);
    wall.setAttribute("fill", mix(mul("#E7DCCB", wallLit), "#F3CF96", 0.16 * warm));
    plinth.setAttribute("fill", mul("#B9AC97", wallLit));
    wallLight.setAttribute("opacity", (0.10 * warm).toFixed(3));
    floorLight.setAttribute("opacity", (0.06 + 0.12 * warm).toFixed(3));
    document.getElementById("aw-sky-a").setAttribute("stop-color", mix("#B7CCD6", "#E9C9A0", warm * 0.55));
    document.getElementById("aw-sky-b").setAttribute("stop-color", mix("#EEF0EA", "#F7E2C0", warm * 0.6));
    const sp = P(add(eye, scl(s, 80)));
    sun.setAttribute("cx", f1(Math.max(-60, Math.min(1260, sp[0])))); sun.setAttribute("cy", f1(Math.max(-40, Math.min(220, sp[1]))));

    // canopy (top face is visible from this vantage)
    const B1 = [-AW, EXIT[1], EXIT[2]], B2 = [AW, EXIT[1], EXIT[2]], F2 = [AW, yF, zF], F1 = [-AW, yF, zF];
    const quad = pts([B1, B2, F2, F1]);
    fabric.setAttribute("points", quad); weave.setAttribute("points", quad);
    const diff = Math.max(0, dot(nTop, s));
    const sunCol = mix("#FFFFFF", "#FFC978", warm);
    const topVisible = dot(nTop, sub(eye, lerp3(B1, F2, 0.5))) > 0;
    // top: direct sun; underside: light transmitted through the weave + warm bounce from the stone
    const lit = topVisible ? 0.62 + 0.62 * diff : 0.60 + 0.40 * diff;
    const baseLit = topVisible ? mix(mul(col, lit), sunCol, 0.10 + 0.10 * diff) : mix(mul(col, lit), "#E8CFA6", 0.05 + 0.07 * diff + 0.04 * warm);
    const pb = P([0, EXIT[1], EXIT[2]]), pf = P([0, yF, zF]);
    const g = document.getElementById("aw-fab");
    g.setAttribute("x1", f1(pb[0])); g.setAttribute("y1", f1(pb[1])); g.setAttribute("x2", f1(pf[0])); g.setAttribute("y2", f1(pf[1] + 0.5));
    document.getElementById("aw-fab-a").setAttribute("stop-color", mul(baseLit, topVisible ? 0.80 : 0.62));
    document.getElementById("aw-fab-m").setAttribute("stop-color", mul(baseLit, topVisible ? 1 : 0.92));
    document.getElementById("aw-fab-b").setAttribute("stop-color", mul(baseLit, topVisible ? 1.07 : 1.12));
    fabAO.setAttribute("points", pts([B1, B2, lerp3(B2, F2, Math.min(1, 0.18 / p)), lerp3(B1, F1, Math.min(1, 0.18 / p))]));
    // warm sun highlight band across the canopy top
    const hA = 0.30 + 0.35 * (1 - state.sun), hB = hA + 0.3;
    fabHL.setAttribute("points", pts([lerp3(B1, F1, 0.05), lerp3(B2, F2, 0.05), lerp3(B2, F2, 0.98), lerp3(B1, F1, 0.98)]));
    const hl = document.getElementById("aw-hl"), x0 = P(lerp3(B1, F1, 0.5)), x1 = P(lerp3(B2, F2, 0.5));
    hl.setAttribute("x1", f1(x0[0] + (x1[0] - x0[0]) * (hA - 0.3))); hl.setAttribute("y1", f1(x0[1] + (x1[1] - x0[1]) * (hA - 0.3)));
    hl.setAttribute("x2", f1(x0[0] + (x1[0] - x0[0]) * (hB + 0.2))); hl.setAttribute("y2", f1(x0[1] + (x1[1] - x0[1]) * (hB + 0.2)));
    fabHL.setAttribute("opacity", (e > 0.03 ? (topVisible ? 0.22 + 0.30 * diff : 0.10 + 0.22 * diff) : 0).toFixed(3));
    // seams between fabric widths, with soft tension ribs
    let sd = "", sl = "";
    if (e > 0.03) for (let i = 1; i < 5; i++) { const x = -AW + (2 * AW) * i / 5; sd += seg([x, EXIT[1], EXIT[2]], [x, yF, zF]); sl += seg([x + 0.035, EXIT[1], EXIT[2]], [x + 0.035, yF, zF]); }
    seamsDark.setAttribute("d", sd); seamsLight.setAttribute("d", sl);
    hem.setAttribute("d", e > 0.03 ? seg(B2, F2) + seg(B1, F1) : "");

    // valance (straight, hemmed) hanging from the front bar
    const vH = 0.2;
    const vq = [[-AW, yF - 0.03, zF + 0.03], [AW, yF - 0.03, zF + 0.03], [AW, yF - 0.03 - vH, zF + 0.03], [-AW, yF - 0.03 - vH, zF + 0.03]];
    valance.setAttribute("points", pts(vq)); valanceWeave.setAttribute("points", pts(vq));
    const vLit = 0.50 + 0.55 * Math.max(0, s[2]) * (0.6 + 0.4 * s[1]);
    valance.setAttribute("fill", mix(mul(col, vLit), sunCol, 0.06 + 0.06 * warm));
    valanceHem.setAttribute("d", seg([-AW, yF - 0.03 - vH + 0.035, zF + 0.031], [AW, yF - 0.03 - vH + 0.035, zF + 0.031]));
    valanceHem.setAttribute("stroke", mul(col, 0.55));

    // machined front bar with end caps
    const bt = 0.07, bd = 0.08;
    barTop.setAttribute("points", pts([[-AW - 0.02, yF - 0.03, zF - bd + 0.03], [AW + 0.02, yF - 0.03, zF - bd + 0.03], [AW + 0.02, yF - 0.03, zF + 0.035], [-AW - 0.02, yF - 0.03, zF + 0.035]]));
    const bf = [[-AW - 0.02, yF + bt, zF + 0.035], [AW + 0.02, yF + bt, zF + 0.035], [AW + 0.02, yF - 0.03, zF + 0.035], [-AW - 0.02, yF - 0.03, zF + 0.035]];
    barFront.setAttribute("points", pts(bf)); barBrush.setAttribute("points", pts(bf));
    barEdge.setAttribute("d", seg([-AW - 0.02, yF + bt - 0.006, zF + 0.036], [AW + 0.02, yF + bt - 0.006, zF + 0.036]));
    const cap = sx => pts([[sx, yF + bt + 0.008, zF - bd + 0.02], [sx, yF + bt + 0.008, zF + 0.045], [sx, yF - 0.04, zF + 0.045], [sx, yF - 0.04, zF - bd + 0.02]]);
    capR.setAttribute("points", cap(AW + 0.035)); capL.setAttribute("points", cap(-AW - 0.035));

    // folding lateral arms
    let armSh = "";
    arms.forEach((a, i) => {
      const S = [a.x, SHOULDER[0], SHOULDER[1]], L = [a.x, yF - 0.02, zF - 0.02];
      const dd = Math.hypot(L[1] - S[1], L[2] - S[2]);
      const off = Math.sqrt(Math.max(0, ARM_LEN * ARM_LEN - (dd / 2) * (dd / 2)));
      const E = [a.x + a.dir * off, (S[1] + L[1]) / 2 - 0.04, (S[2] + L[2]) / 2];
      const vis = e > 0.02;
      // visible sub-segments (near arm can peek out from under the canopy edge; far arm is drawn behind)
      const N = 18; let d = "";
      [[S, E], [E, L]].forEach(([A, B]) => {
        let open = false;
        for (let k = 0; k <= N; k++) {
          const q = lerp3(A, B, k / N), hidden = false, pq = P(q);
          if (!hidden) { d += (open ? "L" : "M") + f1(pq[0]) + " " + f1(pq[1]); open = true; } else open = false;
        }
      });
      const w = Math.max(3.5, 0.065 * pxPerM(E));
      const pp = a.p;
      [pp.body, pp.sh, pp.hi].forEach(x => x.setAttribute("d", vis ? d : ""));
      pp.sh.setAttribute("stroke-width", f1(w + 2)); pp.body.setAttribute("stroke-width", f1(w)); pp.hi.setAttribute("stroke-width", f1(w * 0.32));
      pp.hi.setAttribute("transform", "translate(0,-" + f1(w * 0.2) + ")");
      const pe = P(E), elbHidden = false;
      [pp.elbow, pp.ring, pp.pin].forEach(c => { c.setAttribute("cx", f1(pe[0])); c.setAttribute("cy", f1(pe[1])); c.setAttribute("opacity", vis && !elbHidden ? 1 : 0); });
      pp.elbow.setAttribute("r", f1(w * 1.05)); pp.ring.setAttribute("r", f1(w * 0.7)); pp.pin.setAttribute("r", f1(w * 0.28));
      pp.plate.setAttribute("points", pts([[a.x - 0.08, SHOULDER[0] + 0.1, 0.004], [a.x + 0.08, SHOULDER[0] + 0.1, 0.004], [a.x + 0.08, SHOULDER[0] - 0.1, 0.004], [a.x - 0.08, SHOULDER[0] - 0.1, 0.004]]));
      if (vis) { const pr = q => { const k = q[1] / s[1]; return [q[0] - s[0] * k, 0.002, q[2] - s[2] * k]; };
        const a1 = pr(S), a2 = pr(E), a3 = pr(L); if (a1[2] > 0 && a2[2] > 0) armSh += seg(a1, a2); if (a2[2] > 0 && a3[2] > 0) armSh += seg(a2, a3); }
    });

    // ---- cast shadow: canopy + valance + cassette projected along the sun vector ----
    const casters = [B1, B2, F1, F2, vq[2], vq[3], [-CAS.x, CAS.y0, CAS.z], [CAS.x, CAS.y0, CAS.z], [-CAS.x, CAS.y1, 0], [CAS.x, CAS.y1, 0], [-CAS.x, CAS.y1, CAS.z], [CAS.x, CAS.y1, CAS.z]];
    const onFloor = clip(hull(casters.map(q => { const k = q[1] / s[1]; return [q[0] - s[0] * k, q[2] - s[2] * k]; })), 1, 0);
    const onWall = clip(hull(casters.map(q => { const k = q[2] / s[2]; return [q[0] - s[0] * k, q[1] - s[1] * k]; })), 1, 0);
    const shA = 0.34 + 0.22 * s[1];
    const shCol = "rgba(34,40,50,";
    const fp = onFloor.length > 2 ? pts(onFloor.map(q => [q[0], 0.002, q[1]])) : "";
    floorShadow.setAttribute("points", fp); floorShadowSoft.setAttribute("points", fp);
    floorShadow.setAttribute("fill", shCol + shA.toFixed(3) + ")"); floorShadowSoft.setAttribute("fill", shCol + (shA * 0.45).toFixed(3) + ")");
    const wp = onWall.length > 2 ? pts(onWall.map(q => [q[0], q[1], 0.03])) : "";
    wallShadow.setAttribute("points", wp); wallShadowSoft.setAttribute("points", wp);
    wallShadow.setAttribute("fill", shCol + (shA * 0.9).toFixed(3) + ")"); wallShadowSoft.setAttribute("fill", shCol + (shA * 0.4).toFixed(3) + ")");
    armShadow.setAttribute("d", armSh); armShadow.setAttribute("stroke", shCol + (shA * 0.8).toFixed(3) + ")"); armShadow.setAttribute("stroke-width", "4");

    // readouts
    const pct = Math.round(e * 100);
    extOut.textContent = pct + "%";
    extR.setAttribute("aria-valuetext", pct === 0 ? "Closed" : pct === 100 ? "Fully extended" : pct + "% extended");
    const lab = sunLabel(state.sun);
    sunOut.textContent = lab; sunR.setAttribute("aria-valuetext", lab);
    document.querySelectorAll(".aw-seg [data-ext]").forEach(b => b.classList.toggle("is-on", Math.abs(+b.dataset.ext - e * 100) < 1.5));
    document.querySelectorAll(".aw-seg [data-sun]").forEach(b => b.classList.toggle("is-on", sunLabel(+b.dataset.sun / 100) === lab));
    if (dialSun) { const ang = Math.PI * (1 - state.sun); dialSun.setAttribute("cx", f1(60 + 50 * Math.cos(ang))); dialSun.setAttribute("cy", f1(58 - 50 * Math.sin(ang))); dialL.textContent = lab; }
    svg.dataset.shadowLen = (yF / Math.tan(Math.asin(s[1]))).toFixed(3);
    svg.dataset.shadowDir = (-s[0]).toFixed(3);
    svg.dataset.shadowCx = onFloor.length ? (onFloor.reduce((t, q) => t + q[0], 0) / onFloor.length).toFixed(3) : "";
    svg.dataset.shadowArea = (() => { let A = 0; for (let k = 0; k < onFloor.length; k++) { const a = onFloor[k], b = onFloor[(k + 1) % onFloor.length]; A += a[0] * b[1] - b[0] * a[1]; } return Math.abs(A / 2).toFixed(3); })();
  }

  // ---------- easing: cubic-bezier(0.22, 1, 0.36, 1) ----------
  function bezier(x1, y1, x2, y2) {
    const cx = 3 * x1, bx = 3 * (x2 - x1) - cx, ax = 1 - cx - bx, cy = 3 * y1, by = 3 * (y2 - y1) - cy, ay = 1 - cy - by;
    const sx = t => ((ax * t + bx) * t + cx) * t, sy = t => ((ay * t + by) * t + cy) * t, dx = t => (3 * ax * t + 2 * bx) * t + cx;
    return x => { if (x <= 0) return 0; if (x >= 1) return 1; let t = x; for (let i = 0; i < 8; i++) { const e = sx(t) - x, d = dx(t); if (Math.abs(e) < 1e-5 || Math.abs(d) < 1e-6) break; t -= e / d; } return sy(Math.max(0, Math.min(1, t))); };
  }
  const EASE = bezier(0.22, 1, 0.36, 1);
  const EASE_IO = bezier(0.65, 0, 0.35, 1);
  const reduce = window.matchMedia("(prefers-reduced-motion: reduce)");

  // ---------- controls ----------
  let tween = null;
  function syncInputs() { extR.value = Math.round(state.ext * 100); sunR.value = Math.round(state.sun * 100); }
  function animate(to) {               // to: {ext?, sun?}
    if (reduce.matches) { Object.assign(state, to); syncInputs(); render(); return; }
    const from = { ext: state.ext, sun: state.sun }, start = performance.now(), dur = 1150;
    const id = {}; tween = id;
    const step = now => {
      if (tween !== id) return;
      const k = EASE(Math.min(1, (now - start) / dur));
      if (to.ext !== undefined) state.ext = from.ext + (to.ext - from.ext) * k;
      if (to.sun !== undefined) state.sun = from.sun + (to.sun - from.sun) * k;
      syncInputs(); render();
      if (k < 1) requestAnimationFrame(step); else tween = null;
    };
    requestAnimationFrame(step);
  }
  function setPlaying(on) {
    state.playing = on; playBtn.setAttribute("aria-pressed", String(on));
    playBtn.querySelector(".aw-play-l").textContent = on ? "Pause demonstration" : "Play demonstration";
    playBtn.classList.toggle("is-paused", !on);
    if (on) { tween = null; clock = null; elapsed = timelineFromState(); requestAnimationFrame(loop); }
  }
  const manual = () => { userTook = true; setPlaying(false); };
  extR.addEventListener("input", () => { manual(); tween = null; state.ext = extR.value / 100; render(); });
  sunR.addEventListener("input", () => { manual(); tween = null; state.sun = sunR.value / 100; render(); });
  document.querySelectorAll(".aw-seg [data-ext]").forEach(b => b.addEventListener("click", () => { manual(); animate({ ext: +b.dataset.ext / 100 }); }));
  document.querySelectorAll(".aw-seg [data-sun]").forEach(b => b.addEventListener("click", () => { manual(); animate({ sun: +b.dataset.sun / 100 }); }));
  const sw = [...document.querySelectorAll(".aw-swatches [data-color]")];
  function pick(b, focus) {
    sw.forEach(x => { const on = x === b; x.setAttribute("aria-checked", String(on)); x.tabIndex = on ? 0 : -1; });
    state.color = b.dataset.color; document.getElementById("aw-finish-out").textContent = b.dataset.name; render(); if (focus) b.focus();
  }
  sw.forEach((b, i) => {
    b.addEventListener("click", () => pick(b));
    b.addEventListener("keydown", ev => {
      const k = ev.key; let j = null;
      if (k === "ArrowRight" || k === "ArrowDown") j = (i + 1) % sw.length; else if (k === "ArrowLeft" || k === "ArrowUp") j = (i - 1 + sw.length) % sw.length;
      if (j !== null) { ev.preventDefault(); pick(sw[j], true); }
    });
  });
  playBtn.addEventListener("click", () => { userTook = !state.playing ? false : true; setPlaying(!state.playing); });

  // ---------- auto demonstration (20 s choreography) ----------
  const TL = [ // [duration ms, from, to] for ext and sun
    [3400, { ext: 0.0, sun: 0.12 }, { ext: 1.0, sun: 0.12 }],
    [900, { ext: 1.0, sun: 0.12 }, { ext: 1.0, sun: 0.12 }],
    [6200, { ext: 1.0, sun: 0.12 }, { ext: 1.0, sun: 0.88 }],
    [900, { ext: 1.0, sun: 0.88 }, { ext: 1.0, sun: 0.88 }],
    [2600, { ext: 1.0, sun: 0.88 }, { ext: 0.5, sun: 0.88 }],
    [3400, { ext: 0.5, sun: 0.88 }, { ext: 0.5, sun: 0.12 }],
    [2600, { ext: 0.5, sun: 0.12 }, { ext: 0.0, sun: 0.12 }],
    [700, { ext: 0.0, sun: 0.12 }, { ext: 0.0, sun: 0.12 }]
  ];
  const TOTAL = TL.reduce((t, x) => t + x[0], 0);
  function sample(ms) {
    let t = ms % TOTAL;
    for (const [d, a, b] of TL) { if (t <= d) { const k = d ? t / d : 1; const ez = a.sun !== b.sun ? EASE_IO(k) : EASE(k); return { ext: a.ext + (b.ext - a.ext) * ez, sun: a.sun + (b.sun - a.sun) * ez }; } t -= d; }
    return TL[0][1];
  }
  function timelineFromState() { // resume close to the current extension on the first extend leg
    return state.ext <= 0.001 ? 0 : 0;
  }
  let clock = null, elapsed = 0, inView = false, userTook = false, started = false;
  function loop(now) {
    if (!state.playing) return;
    if (clock === null) clock = now;
    const dt = now - clock; clock = now;
    if (inView && !document.hidden) { elapsed += Math.min(dt, 64); const v = sample(elapsed); state.ext = v.ext; state.sun = v.sun; syncInputs(); render(); }
    requestAnimationFrame(loop);
  }
  document.addEventListener("visibilitychange", () => { clock = null; });
  if ("IntersectionObserver" in window) {
    new IntersectionObserver(es => {
      inView = es[0].isIntersecting;
      if (inView && !started && !userTook && !reduce.matches) { started = true; state.ext = 0; state.sun = 0.12; setPlaying(true); }
    }, { threshold: 0.35 }).observe(svg);
  } else inView = true;

  // initial still: mid-extension, gentle morning light (also the reduced-motion presentation)
  state.ext = 0.62; state.sun = 0.2; syncInputs(); render(); setPlaying(false);
  if (reduce.matches) { state.ext = 0.7; state.sun = 0.3; syncInputs(); render(); }

  // QA / screenshot hook (no network, no side effects)
  window.__awning = { set(o) { userTook = true; setPlaying(false); tween = null; Object.assign(state, o); syncInputs(); render(); }, state, sample, get playing() { return state.playing; } };
})();

