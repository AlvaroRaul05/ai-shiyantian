/* 实验室：十个可以动手的小实验。所有结果都在浏览器里实时计算。
   mount(el, done)：done(i) 表示完成第 i 个任务。 */
(function () {
const C = { ink:'#0F4D3A', sprout:'#4C9A54', rape:'#F2C230', weed:'#A63C82', soil:'#7A5B45', water:'#EAF3F4', line:'#B9CCC8', blue:'#3E7CA8' };
const PAL = ['#3E7CA8', '#D08A1E', '#A63C82', '#4C9A54', '#7A5B45'];
const $ = (r, s) => r.querySelector(s), $$ = (r, s) => [...r.querySelectorAll(s)];
const f = (v, d = 2) => (Object.is(+v.toFixed(d), -0) ? 0 : +v.toFixed(d)).toString().replace('-', '−');
const pct = v => (v * 100).toFixed(1) + '%';
const rng = s => () => { s |= 0; s = s + 0x6D2B79F5 | 0; let t = Math.imul(s ^ s >>> 15, 1 | s); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; };
const gauss = r => Math.sqrt(-2 * Math.log(1 - r())) * Math.cos(2 * Math.PI * r());
const slider = (id, label, min, max, step, val) => `<label class="sl"><span>${label}</span><input type="range" data-s="${id}" min="${min}" max="${max}" step="${step}" value="${val}"><output>${f(+val, 4)}</output></label>`;
const syncOut = el => $$(el, '.sl').forEach(l => { $(l, 'output').textContent = f(+$(l, 'input').value, 6); });
const seg = (name, opts, cur) => `<div class="seg" role="group">${opts.map(([v, t]) => `<button type="button" data-${name}="${v}" aria-pressed="${v === cur}">${t}</button>`).join('')}</div>`;
const press = (el, name, v) => $$(el, `[data-${name}]`).forEach(b => b.setAttribute('aria-pressed', b.dataset[name] === String(v)));
function svgPt(svg, e) { const p = svg.createSVGPoint(); p.x = e.clientX; p.y = e.clientY; return p.matrixTransform(svg.getScreenCTM().inverse()); }
/* 折线图：series=[{c,pts:[[x,y]],name,dash}] */
function chart({ w = 420, h = 230, x, y, series, xl, yl, mark, xt, yt }) {
  const L = 46, B = 38, T = 12, R = 12, X = v => L + (v - x[0]) / (x[1] - x[0]) * (w - L - R), Y = v => h - B - (Math.min(Math.max(v, y[0]), y[1]) - y[0]) / (y[1] - y[0]) * (h - B - T);
  return `<svg class="chart" viewBox="0 0 ${w} ${h}" role="img" aria-label="${yl}随${xl}变化的曲线">
  ${yt.map(v => `<line x1="${L}" x2="${w - R}" y1="${Y(v)}" y2="${Y(v)}" stroke="#DCE8E6"/><text x="${L - 6}" y="${Y(v) + 4}" text-anchor="end">${f(v, 2)}</text>`).join('')}
  ${xt.map(v => `<text x="${X(v)}" y="${h - B + 16}" text-anchor="middle">${f(v, 2)}</text>`).join('')}
  <text x="${(w + L) / 2}" y="${h - 4}" text-anchor="middle">${xl}</text>
  ${mark == null ? '' : `<line x1="${X(mark)}" x2="${X(mark)}" y1="${T}" y2="${h - B}" stroke="${C.soil}" stroke-dasharray="4 4"/>`}
  ${series.map(s => `<polyline fill="none" stroke="${s.c}" stroke-width="2.5" ${s.dash ? 'stroke-dasharray="6 4"' : ''} points="${s.pts.map(p => X(p[0]) + ',' + Y(p[1])).join(' ')}"/>${s.dots ? s.pts.map(p => `<circle cx="${X(p[0])}" cy="${Y(p[1])}" r="3.5" fill="${s.c}"/>`).join('') : ''}`).join('')}
  </svg><p class="key">${series.filter(s => s.name).map(s => `<span><i style="background:${s.c}"></i>${s.name}</span>`).join('')}</p>`;
}
const LABS = [];

/* ---------- 1 神经元 ---------- */
LABS.push({ id:'neuron', t:'神经元开关', q:'调权重和偏置，看神经元什么时候会“激活”。', kps:['3-2','3-3'],
 tasks:['从原卷参数出发，只调偏置 b，让神经元不再激活','让净输入 z 恰好等于 0，看阶跃函数怎么判','切换到 ReLU，让输出大于 1'],
 see:'偏置就是门槛。b 越负，同样的输入越难让神经元激活。权重决定每个输入说话的分量，激活函数决定最后怎样输出。',
 mount(el, done) {
  const P = { x1:1, x2:0, x3:1, w1:.5, w2:.3, w3:.2, b:-.5 }; let act = 'step', touched = new Set();
  el.innerHTML = `<div class="lab2"><div><div class="ctl">${[1,2,3].map(i => slider('x' + i, `输入 x${i}`, 0, 2, .1, P['x' + i])).join('')}${[1,2,3].map(i => slider('w' + i, `权重 w${i}`, -1, 1, .1, P['w' + i])).join('')}${slider('b', '偏置 b', -2, 2, .1, P.b)}</div>
   ${seg('act', [['step','阶跃'],['relu','ReLU'],['sig','Sigmoid']], act)}<button type="button" class="btn sub" data-reset>恢复原卷参数</button></div>
   <div><div data-net></div><p class="calc" data-calc></p><div data-curve></div></div></div>`;
  const F = { step:z => z >= 0 ? 1 : 0, relu:z => Math.max(0, z), sig:z => 1 / (1 + Math.exp(-z)) };
  function draw() {
   const z = +(P.x1*P.w1 + P.x2*P.w2 + P.x3*P.w3 + P.b).toFixed(6), y = F[act](z), on = z >= 0;
   $(el, '[data-net]').innerHTML = `<svg viewBox="0 0 420 210" role="img" aria-label="神经元示意图，输出 ${f(y, 3)}">${[1,2,3].map(i => { const Y = 35 + (i - 1) * 65, w = P['w' + i]; return `<line x1="58" y1="${Y}" x2="205" y2="100" stroke="${w < 0 ? C.weed : C.sprout}" stroke-width="${1 + Math.abs(w) * 9}" opacity="${P['x' + i] ? .85 : .25}"/><circle cx="40" cy="${Y}" r="22" fill="#fff" stroke="${C.ink}" stroke-width="1.5"/><text x="40" y="${Y + 5}" text-anchor="middle" class="b">${f(P['x' + i])}</text>`; }).join('')}
    <line x1="245" y1="100" x2="355" y2="100" stroke="${C.ink}" stroke-width="2"/><circle cx="225" cy="100" r="42" fill="${on ? C.rape : '#fff'}" stroke="${C.ink}" stroke-width="2"/><text x="225" y="96" text-anchor="middle">z</text><text x="225" y="116" text-anchor="middle" class="b">${f(z)}</text><text x="225" y="166" text-anchor="middle">偏置 ${f(P.b)}</text><circle cx="378" cy="100" r="28" fill="#fff" stroke="${C.ink}" stroke-width="1.5"/><text x="378" y="105" text-anchor="middle" class="b">${f(y, 3)}</text><text x="378" y="150" text-anchor="middle">输出</text></svg>`;
   $(el, '[data-calc]').innerHTML = `z = ${[1,2,3].map(i => `${f(P['w' + i])}×${f(P['x' + i])}`).join(' + ')} + (${f(P.b)}) = <b>${f(z)}</b><br>${act === 'step' ? `z ${on ? '≥' : '&lt;'} 0，${on ? '激活' : '不激活'}，输出 ${y}` : act === 'relu' ? `max(0, ${f(z)}) = ${f(y)}` : `1/(1 + e<sup>−z</sup>) = ${f(y, 3)}`}`;
   const pts = []; for (let v = -4; v <= 4.001; v += .05) pts.push([v, F[act](v)]);
   $(el, '[data-curve]').innerHTML = chart({ h:180, x:[-4,4], y:[0, act === 'relu' ? 4 : 1.2], series:[{ c:C.ink, pts }, { c:C.weed, pts:[[Math.max(-4, Math.min(4, z)), y]], dots:1 }], xl:'z', yl:'输出', xt:[-4,-2,0,2,4], yt:act === 'relu' ? [0,2,4] : [0,.5,1] });
   if (act === 'step' && !on && touched.size === 1 && touched.has('b')) done(0);
   if (z === 0 && touched.size) done(1);
   if (act === 'relu' && y > 1) done(2);
  }
  el.oninput = e => { const k = e.target.dataset.s; if (!k) return; P[k] = +e.target.value; touched.add(k); syncOut(el); draw(); };
  el.onclick = e => { const b = e.target.closest('button'); if (!b) return; if (b.dataset.act) { act = b.dataset.act; press(el, 'act', act); draw(); } if ('reset' in b.dataset) { Object.assign(P, { x1:1, x2:0, x3:1, w1:.5, w2:.3, w3:.2, b:-.5 }); touched.clear(); $$(el, '[data-s]').forEach(i => i.value = P[i.dataset.s]); syncOut(el); draw(); } };
  syncOut(el); draw();
 }});

/* ---------- 2 卷积 ---------- */
LABS.push({ id:'conv', t:'卷积放大镜', q:'让 3×3 的小窗口滑过特征图，再做最大池化。', kps:['3-5'],
 tasks:['依次点开四个输出格，看每个数是怎么加出来的','改动输入，让池化结果达到 15（用原卷卷积核）','在下面的叶片图上试两种不同的卷积核'],
 see:'9 个权重在整张图上重复使用，这就是权值共享；每次只看 3×3 的一小块，这就是局部连接。所以卷积层参数很少，又保留了空间结构。',
 mount(el, done) {
  const I0 = [[3,1,3,1],[1,2,1,1],[1,1,1,3],[3,0,3,0]], K0 = [[1,0,1],[0,1,0],[1,0,1]];
  let I, K, at = 0; const seen = new Set(), kset = new Set();
  const N = 14, leaf = [...Array(N)].map((_, r) => [...Array(N)].map((_, c) => { const d = ((r - 6.5) / 6.4) ** 2 + ((c - 6.5) / 4.6) ** 2; const s1 = (r - 4) ** 2 + (c - 5) ** 2 <= 2, s2 = (r - 9) ** 2 + (c - 8) ** 2 <= 2.1; return s1 || s2 ? 1 : d <= 1 ? .45 : 0; }));
  const KS = { v:['竖直边缘', [[-1,0,1],[-1,0,1],[-1,0,1]]], h:['水平边缘', [[-1,-1,-1],[0,0,0],[1,1,1]]], s:['小斑点', [[-1,-1,-1],[-1,8,-1],[-1,-1,-1]]], b:['模糊', [[1/9,1/9,1/9],[1/9,1/9,1/9],[1/9,1/9,1/9]]] };
  let ks = 'v';
  const reset = () => { I = I0.map(r => [...r]); K = K0.map(r => [...r]); at = 0; }; reset();
  el.innerHTML = `<div data-top></div><button type="button" class="btn sub" data-reset>恢复原卷数据</button><h4>放到一张叶片上</h4><p>左边是 14×14 的叶片图，两处亮点是病斑。换一个卷积核，看它“看见”了什么。</p>${seg('ks', Object.entries(KS).map(([k, v]) => [k, v[0]]), ks)}<div class="mats" data-leaf></div>`;
  const out = () => [0,1].flatMap(r => [0,1].map(c => K.reduce((s, kr, i) => s + kr.reduce((t, k, j) => t + k * I[r + i][c + j], 0), 0)));
  function draw() {
   const O = out(), r0 = at >> 1, c0 = at & 1, mx = Math.max(...O);
   const hot = (r, c) => r >= r0 && r < r0 + 3 && c >= c0 && c < c0 + 3;
   $(el, '[data-top]').innerHTML = `<div class="mats"><figure><table class="mat">${I.map((R, r) => `<tr>${R.map((v, c) => `<td class="${hot(r, c) ? 'hot' : ''}"><button type="button" data-i="${r},${c}" aria-label="输入第${r + 1}行第${c + 1}列，当前 ${v}，点击改变">${v}</button></td>`).join('')}</tr>`).join('')}</table><figcaption>输入，点击改数（0～3）</figcaption></figure>
    <figure><table class="mat">${K.map((R, r) => `<tr>${R.map((v, c) => `<td><button type="button" data-k="${r},${c}" aria-label="卷积核第${r + 1}行第${c + 1}列，当前 ${v}，点击改变">${f(v)}</button></td>`).join('')}</tr>`).join('')}</table><figcaption>卷积核，点击改数（−1、0、1）</figcaption></figure>
    <figure><table class="mat">${[0,1].map(r => `<tr>${[0,1].map(c => `<td class="${at === r * 2 + c ? 'hot' : ''}"><button type="button" data-o="${r * 2 + c}" aria-label="输出第${r + 1}行第${c + 1}列，点击查看算式">${f(O[r * 2 + c])}</button></td>`).join('')}</tr>`).join('')}</table><figcaption>输出 2×2，点击看算式</figcaption></figure>
    <figure><table class="mat"><tr><td class="max">${f(mx)}</td></tr></table><figcaption>最大池化</figcaption></figure></div>
    <p class="calc">${K.flatMap((R, i) => R.map((k, j) => `${I[r0 + i][c0 + j]}×${k < 0 ? `(${f(k)})` : k}`)).join(' + ')} = <b>${f(O[at])}</b></p>`;
   if (mx >= 15 && JSON.stringify(K) === JSON.stringify(K0)) done(1);
  }
  function drawLeaf() {
   const k = KS[ks][1], o = [...Array(N - 2)].map((_, r) => [...Array(N - 2)].map((_, c) => Math.abs(k.reduce((s, R, i) => s + R.reduce((t, w, j) => t + w * leaf[r + i][c + j], 0), 0)))), m = Math.max(...o.flat());
   const pic = (g, mx, lab, a) => `<figure><svg class="px" viewBox="0 0 ${g.length} ${g.length}" role="img" aria-label="${lab}">${g.map((R, r) => R.map((v, c) => `<rect x="${c}" y="${r}" width="1.02" height="1.02" fill="${a}" fill-opacity="${(v / mx).toFixed(3)}"/>`).join('')).join('')}</svg><figcaption>${lab}</figcaption></figure>`;
   $(el, '[data-leaf]').innerHTML = pic(leaf, 1, '输入 14×14', C.ink) + `<figure><table class="mat">${k.map(R => `<tr>${R.map(v => `<td>${ks === 'b' ? '1/9' : f(v)}</td>`).join('')}</tr>`).join('')}</table><figcaption>${KS[ks][0]}卷积核</figcaption></figure>` + pic(o, m, '响应强度 12×12', C.weed);
  }
  el.onclick = e => { const b = e.target.closest('button'); if (!b) return; const d = b.dataset; let foc;
   if (d.i) { const [r, c] = d.i.split(','); I[r][c] = (I[r][c] + 1) % 4; foc = `[data-i="${d.i}"]`; }
   if (d.k) { const [r, c] = d.k.split(','); K[r][c] = K[r][c] === 1 ? -1 : K[r][c] + 1; foc = `[data-k="${d.k}"]`; }
   if (d.o) { at = +d.o; seen.add(at); if (seen.size === 4) done(0); foc = `[data-o="${d.o}"]`; }
   if ('reset' in d) reset();
   if (d.ks) { ks = d.ks; kset.add(ks); press(el, 'ks', ks); drawLeaf(); if (kset.size >= 2) done(2); return; }
   draw(); if (foc) $(el, foc).focus({ preventScroll:true }); };
  draw(); drawLeaf();
 }});

/* ---------- 3 K-means ---------- */
LABS.push({ id:'kmeans', t:'地块分群', q:'一步一步走 K-means，看簇中心怎么搬家。', kps:['2-9'],
 tasks:['用“下一步”走到收敛','关掉标准化，再跑到收敛，比较分组有什么不同','在图上点击，加入至少 3 个新地块'],
 see:'海拔的数值动辄几百，含水量只有几十。不标准化时，距离几乎全由海拔决定，分组就变成横着切；标准化以后，两个特征才有同等的发言权。',
 mount(el, done) {
  const r = rng(11); let pts = [], K = 3, std = true, cen = [], asg = [], phase = 'init', iter = 0, added = 0, handDone = false, manual = true;
  [[14,35],[25,62],[36,40]].forEach(([m]) => { for (let i = 0; i < 16; i++) pts.push([m + gauss(r) * 1.6, 150 + r() * 700]); });
  const base = pts.slice();
  el.innerHTML = `<div class="lab2"><div><div class="ctl">${slider('k', '簇数 K', 2, 5, 1, 3)}</div><label class="ck"><input type="checkbox" data-std checked> 先做标准化</label>
   <div class="row"><button type="button" class="btn" data-step>下一步</button><button type="button" class="btn sub" data-run>直接跑到收敛</button><button type="button" class="btn sub" data-new>重选初始中心</button></div><p class="say" data-say aria-live="polite"></p><div data-elbow></div></div><div data-plot></div></div>`;
  const mv = () => [0,1].map(j => { const m = pts.reduce((s, p) => s + p[j], 0) / pts.length; return [m, Math.sqrt(pts.reduce((s, p) => s + (p[j] - m) ** 2, 0) / pts.length)]; });
  const dist = (a, b, s, z) => z ? ((a[0]-b[0]) / s[0][1]) ** 2 + ((a[1]-b[1]) / s[1][1]) ** 2 : (a[0]-b[0]) ** 2 + (a[1]-b[1]) ** 2;
  const near = (p, cs, s, z) => cs.reduce((b, c, i) => dist(p, c, s, z) < dist(p, cs[b], s, z) ? i : b, 0);
  const means = (a, cs) => cs.map((c, i) => { const q = pts.filter((_, n) => a[n] === i); return q.length ? [0,1].map(j => q.reduce((s, p) => s + p[j], 0) / q.length) : c; });
  function init(rand = Math.random) { cen = []; const idx = new Set(); while (idx.size < K) idx.add(Math.floor(rand() * pts.length)); cen = [...idx].map(i => [...pts[i]]); asg = []; phase = 'assign'; iter = 0; manual = true; say(`选好 ${K} 个初始中心。下一步：把每个地块分给最近的中心。`); draw(); }
  function step() {
   const s = mv(); if (phase === 'end') return;
   if (phase === 'assign') { const a = pts.map(p => near(p, cen, s, std)); const same = asg.length && a.every((v, i) => v === asg[i]); asg = a; if (same) { phase = 'end'; say(`分配不再变化，已经收敛，共迭代 ${iter} 轮。`); if (manual) done(0); if (!std) done(1); } else { phase = 'update'; say('分配：每个地块跟了最近的中心。下一步：按簇内平均值更新中心。'); } }
   else { cen = means(asg, cen); iter++; phase = 'assign'; say(`更新：中心移到了簇内平均位置（第 ${iter} 轮）。下一步：重新分配。`); }
   draw();
  }
  const say = t => { $(el, '[data-say]').textContent = t; };
  function draw() {
   const X = v => 50 + (v - 5) / 40 * 400, Y = v => 340 - v / 1000 * 320;
   $(el, '[data-plot]').innerHTML = `<svg class="plot" viewBox="0 0 470 390" role="img" aria-label="地块散点图，点击可以添加地块"><rect x="50" y="20" width="400" height="320" fill="#fff" stroke="${C.line}"/>${[10,20,30,40].map(v => `<text x="${X(v)}" y="358" text-anchor="middle">${v}</text>`).join('')}${[0,250,500,750,1000].map(v => `<text x="44" y="${Y(v) + 4}" text-anchor="end">${v}</text>`).join('')}<text x="250" y="382" text-anchor="middle">土壤含水量（%）</text><text x="50" y="13">海拔（米）</text>
    ${asg.length ? pts.map((p, i) => asg[i] == null ? '' : `<line x1="${X(p[0])}" y1="${Y(p[1])}" x2="${X(cen[asg[i]][0])}" y2="${Y(cen[asg[i]][1])}" stroke="${PAL[asg[i]]}" opacity=".22"/>`).join('') : ''}
    ${pts.map((p, i) => `<circle cx="${X(p[0])}" cy="${Y(p[1])}" r="5.5" fill="${asg[i] == null ? '#9DB0AC' : PAL[asg[i]]}"/>`).join('')}
    ${cen.map((c, i) => `<g class="cen" style="transform:translate(${X(c[0])}px,${Y(c[1])}px)"><path d="M0-13 13 0 0 13-13 0z" fill="${PAL[i]}" stroke="#fff" stroke-width="2.5"/></g>`).join('')}</svg>`;
  }
  function elbow() {
   const s = mv(), res = []; for (let k = 1; k <= 6; k++) { let best = 1e9; for (let t = 0; t < 12; t++) { const q = rng(k * 100 + t); let cs = [...Array(k)].map(() => pts[Math.floor(q() * pts.length)]), a; for (let n = 0; n < 25; n++) { a = pts.map(p => near(p, cs, s, true)); cs = means(a, cs); } best = Math.min(best, pts.reduce((x, p, i) => x + dist(p, cs[a[i]], s, true), 0)); } res.push([k, best]); }
   const top = Math.ceil(res[0][1] / 50) * 50; $(el, '[data-elbow]').innerHTML = `<h4>肘部法则</h4>` + chart({ h:190, x:[1,6], y:[0, top], series:[{ c:C.ink, pts:res, dots:1 }], xl:'K（标准化后计算）', yl:'簇内误差平方和', xt:[1,2,3,4,5,6], yt:[0, top / 2, top], mark:K }) + '<p class="say">纵轴是簇内误差平方和。K 增大时它总会下降，要找的是下降突然变缓的“肘”。</p>';
  }
  el.oninput = e => { if (e.target.dataset.s) { K = +e.target.value; syncOut(el); init(); elbow(); } if ('std' in e.target.dataset) { std = e.target.checked; init(); } };
  el.onclick = e => { const b = e.target.closest('button'); if (b) { if ('step' in b.dataset) step(); if ('run' in b.dataset) { manual = false; let n = 0; while (phase !== 'end' && n++ < 200) step(); } if ('new' in b.dataset) init(); return; }
   const s = e.target.closest('svg.plot'); if (!s) return; const p = svgPt(s, e); if (p.x < 50 || p.x > 450 || p.y < 20 || p.y > 340) return; pts.push([5 + (p.x - 50) / 10, (340 - p.y) / 320 * 1000]); if (++added >= 3) done(2); init(); elbow(); };
  init(rng(4)); elbow();
 }});

/* ---------- 4 KNN ---------- */
LABS.push({ id:'knn', t:'邻居投票', q:'拖动 K，看分类边界从“锯齿”变成“一刀切”。', kps:['2-4','2-6','2-7','3-10'],
 tasks:['把 K 调到 1，看训练误差是多少','找到测试误差最小的 K','在图上点一下，让邻居给新叶片投票'],
 see:'K＝1 时训练误差是 0，因为每个样本最近的邻居就是它自己。可是边界被个别噪声点带偏，测试误差反而高，这就是过拟合。K 太大又会把远处的样本也算进来，走向欠拟合。',
 mount(el, done) {
  const r = rng(8), mk = n => [...Array(n)].map(() => { const x = r() * 10, y = r() * 10; let c = y > 5 + 2.4 * Math.sin(x * .75) ? 1 : 0; if (r() < .16) c = 1 - c; return [x, y, c]; });
  const tr = mk(90), te = mk(400); let K = 5, q = null;
  const nb = (x, y, k) => tr.map(p => [(p[0]-x) ** 2 + (p[1]-y) ** 2, p]).sort((a, b) => a[0] - b[0]).slice(0, k).map(a => a[1]);
  const vote = (x, y, k) => nb(x, y, k).filter(p => p[2]).length * 2 > k ? 1 : 0;
  const Ks = []; for (let k = 1; k <= 61; k += 4) Ks.push(k);
  const err = (set, k) => set.filter(p => vote(p[0], p[1], k) !== p[2]).length / set.length;
  const eTr = Ks.map(k => [k, err(tr, k)]), eTe = Ks.map(k => [k, err(te, k)]), best = Math.min(...eTe.map(e => e[1]));
  el.innerHTML = `<div class="lab2"><div><div class="ctl">${slider('k', '邻居数 K', 1, 61, 4, 5)}</div><p class="calc" data-calc></p><div data-err></div><p class="say" data-say aria-live="polite">点击右图任意位置，放一片新叶子。</p></div><div data-plot></div></div>`;
  const X = v => 40 + v * 40, Y = v => 420 - v * 40;
  function draw() {
   let cells = ''; for (let i = 0; i < 40; i++) for (let j = 0; j < 40; j++) if (vote((i + .5) / 4, (j + .5) / 4, K)) cells += `M${X(i / 4)} ${Y((j + 1) / 4)}h10.3v10.3h-10.3z`;
   const near = q ? nb(q[0], q[1], K) : [];
   $(el, '[data-plot]').innerHTML = `<svg class="plot" viewBox="0 0 460 460" role="img" aria-label="KNN 分类图，点击可以放入新叶片"><rect x="40" y="20" width="400" height="400" fill="#DDEEDD"/><path d="${cells}" fill="#EBD3E3"/>${near.map(p => `<line x1="${X(q[0])}" y1="${Y(q[1])}" x2="${X(p[0])}" y2="${Y(p[1])}" stroke="${C.ink}" opacity=".5"/>`).join('')}${tr.map(p => p[2] ? `<path d="M${X(p[0])} ${Y(p[1]) - 6}l6 11h-12z" fill="${C.weed}"/>` : `<circle cx="${X(p[0])}" cy="${Y(p[1])}" r="5" fill="${C.sprout}"/>`).join('')}${q ? `<circle cx="${X(q[0])}" cy="${Y(q[1])}" r="9" fill="${C.rape}" stroke="${C.ink}" stroke-width="2"/>` : ''}<text x="240" y="446" text-anchor="middle">叶色偏黄程度</text><text x="40" y="13">病斑面积</text></svg><p class="key"><span><i style="background:${C.sprout}"></i>圆点：健康</span><span><i style="background:${C.weed}"></i>三角：染病</span></p>`;
   const a = eTr.find(e => e[0] === K)[1], b = eTe.find(e => e[0] === K)[1];
   $(el, '[data-calc]').innerHTML = `训练误差 <b>${pct(a)}</b><br>测试误差 <b>${pct(b)}</b>`;
   $(el, '[data-err]').innerHTML = chart({ h:210, x:[1,61], y:[0,.5], series:[{ c:C.blue, pts:eTr, name:'训练误差', dash:1 }, { c:C.weed, pts:eTe, name:'测试误差' }], xl:'K', yl:'误差', xt:[1,13,25,37,49,61], yt:[0,.25,.5], mark:K });
   if (q) { const y = near.filter(p => p[2]).length; $(el, '[data-say]').textContent = `${K} 个邻居里，${y} 个染病、${K - y} 个健康，判为“${y * 2 > K ? '染病' : '健康'}”。`; }
  }
  el.oninput = () => { K = +$(el, '[data-s]').value; syncOut(el); draw(); if (K === 1) done(0); if (eTe.find(e => e[0] === K)[1] === best) done(1); };
  el.onclick = e => { const s = e.target.closest('svg.plot'); if (!s) return; const p = svgPt(s, e); if (p.x < 40 || p.x > 440 || p.y < 20 || p.y > 420) return; q = [(p.x - 40) / 40, (420 - p.y) / 40]; draw(); done(2); };
  draw(); LABS.find(l => l.id === 'knn').curve = { eTr, eTe };
 }});

/* ---------- 5 阈值 ---------- */
LABS.push({ id:'pr', t:'误报还是漏检', q:'拖动判定阈值，在精确率和召回率之间做取舍。', kps:['2-5','5-5'],
 tasks:['农药喷洒机器人：精确率达到 95% 以上，召回率不低于 60%','入侵物种预警：一株都不漏（召回率 100%）','在任一场景中找到总损失最低的阈值'],
 see:'阈值提高，报得谨慎，误报少了，漏检多了；阈值降低则相反。两个指标此消彼长，选哪边要看哪种错误的代价更高。',
 mount(el, done) {
  const SC = { spray:{ n:'农药喷洒机器人', pos:'杂草', neg:'庄稼', fp:'误喷庄稼', fn:'漏喷杂草', cfp:10, cfn:2 }, alien:{ n:'入侵物种预警', pos:'入侵植物', neg:'本地植物', fp:'虚惊一场', fn:'放任扩散', cfp:1, cfn:20 } };
  const r = rng(21), data = [...Array(200)].map((_, i) => { const y = i < 70 ? 1 : 0; return [Math.min(.99, Math.max(.01, (y ? .66 : .32) + gauss(r) * .15)), y]; });
  let s = 'spray', T = .5;
  const cm = t => { let tp = 0, fp = 0, fn = 0, tn = 0; data.forEach(([p, y]) => p >= t ? (y ? tp++ : fp++) : (y ? fn++ : tn++)); return { tp, fp, fn, tn }; };
  const cost = (t, k) => { const m = cm(t); return m.fp * SC[k].cfp + m.fn * SC[k].cfn; };
  const low = k => Math.min(...[...Array(91)].map((_, i) => cost(+(.05 + i * .01).toFixed(2), k)));
  el.innerHTML = `${seg('sc', Object.entries(SC).map(([k, v]) => [k, v.n]), s)}<div class="ctl">${slider('t', '判定阈值', .05, .95, .01, .5)}</div><div class="lab2"><div data-h></div><div data-m></div></div>`;
  function draw(user) {
   const c = SC[s], m = cm(T), P = m.tp + m.fp ? m.tp / (m.tp + m.fp) : 0, R = m.tp / (m.tp + m.fn), A = (m.tp + m.tn) / 200, F1 = P + R ? 2 * P * R / (P + R) : 0, co = cost(T, s);
   const bins = [...Array(20)].map((_, i) => [0,1].map(y => data.filter(d => d[1] === y && Math.floor(d[0] * 20) === i).length));
   $(el, '[data-h]').innerHTML = `<svg viewBox="0 0 440 260" role="img" aria-label="模型打分分布与阈值"><rect x="${20 + T * 400}" y="14" width="${400 - T * 400}" height="206" fill="#FBF0C9"/>${bins.map((b, i) => `<rect x="${21 + i * 20}" y="${115 - b[1] * 6}" width="18" height="${b[1] * 6}" fill="${C.weed}"/><rect x="${21 + i * 20}" y="${220 - b[0] * 4}" width="18" height="${b[0] * 4}" fill="${C.sprout}"/>`).join('')}<line x1="20" x2="420" y1="115" y2="115" stroke="${C.line}"/><line x1="20" x2="420" y1="220" y2="220" stroke="${C.line}"/><line x1="${20 + T * 400}" x2="${20 + T * 400}" y1="8" y2="226" stroke="${C.ink}" stroke-width="3"/><text x="24" y="28">真是${c.pos}（70 株）</text><text x="24" y="134">真是${c.neg}（130 株）</text>${[0,.5,1].map(v => `<text x="${20 + v * 400}" y="242" text-anchor="middle">${v}</text>`).join('')}<text x="220" y="257" text-anchor="middle">模型打分，越高越像${c.pos}</text></svg><p class="say">黄色区域里的都会被报成“${c.pos}”。</p>`;
   $(el, '[data-m]').innerHTML = `<table class="data cm"><tr><th></th><th>报为${c.pos}</th><th>报为${c.neg}</th></tr><tr><th>真是${c.pos}</th><td class="ok">TP ${m.tp}</td><td class="no">FN ${m.fn}<small>${c.fn}</small></td></tr><tr><th>真是${c.neg}</th><td class="no">FP ${m.fp}<small>${c.fp}</small></td><td class="ok">TN ${m.tn}</td></tr></table>
    <dl class="nums"><div><dt>准确率</dt><dd>${pct(A)}</dd></div><div><dt>精确率</dt><dd>${pct(P)}</dd></div><div><dt>召回率</dt><dd>${pct(R)}</dd></div><div><dt>F1</dt><dd>${pct(F1)}</dd></div></dl>
    <p class="calc">总损失 = ${m.fp}×${c.cfp} + ${m.fn}×${c.cfn} = <b>${co}</b></p><p class="say">假设每次“${c.fp}”损失 ${c.cfp}，每次“${c.fn}”损失 ${c.cfn}。</p>`;
   if (user) { if (s === 'spray' && P >= .95 && R >= .6) done(0); if (s === 'alien' && R === 1) done(1); if (co === low(s)) done(2); }
  }
  el.oninput = () => { T = +$(el, '[data-s]').value; syncOut(el); draw(1); };
  el.onclick = e => { const b = e.target.closest('[data-sc]'); if (b) { s = b.dataset.sc; press(el, 'sc', s); draw(); } };
  draw();
 }});

/* ---------- 6 学习率 ---------- */
LABS.push({ id:'lr', t:'下山的步子', q:'换几个学习率，看损失是慢慢降、稳稳降，还是来回震荡。', kps:['3-4','3-9'],
 tasks:['用很小的学习率走 20 步，仍然没到谷底','用过大的学习率，让损失越走越高','在 5 步以内把损失降到 0.55 以下'],
 see:'梯度告诉参数往哪边走，学习率决定一步走多远。过大会在谷底两侧来回跳，甚至越跳越高；过小虽然稳，但收敛很慢。',
 mount(el, done) {
  const L = w => (w - 3) ** 2 + .5, G = w => 2 * (w - 3); let lr = .1, path = [-1];
  el.innerHTML = `<div class="lab2"><div><p class="calc">损失 L(w) = (w − 3)² + 0.5<br>更新 w ← w − 学习率 × 梯度</p><div class="ctl">${slider('lr', '学习率', .01, 1.1, .01, .1)}</div><div class="row"><button type="button" class="btn" data-n="1">走一步</button><button type="button" class="btn sub" data-n="20">走 20 步</button><button type="button" class="btn sub" data-re>回到起点</button></div><p class="say" data-say aria-live="polite"></p></div><div><div data-c></div><div data-l></div></div></div>`;
  function draw() {
   const w = path.at(-1), pts = []; for (let v = -2; v <= 8.01; v += .1) pts.push([v, L(v)]);
   const n = path.length - 1, vis = path.slice(-25).map(v => [Math.max(-2, Math.min(8, v)), L(v)]);
   $(el, '[data-c]').innerHTML = chart({ h:240, x:[-2,8], y:[0,26], series:[{ c:C.line, pts }, { c:C.weed, pts:vis, dots:1 }], xl:'参数 w', yl:'损失', xt:[-2,0,3,5,8], yt:[0,10,20] });
   $(el, '[data-l]').innerHTML = chart({ h:180, x:[0, Math.max(10, n)], y:[0,26], series:[{ c:C.ink, pts:path.map((v, i) => [i, L(v)]), dots:n < 30 }], xl:'步数', yl:'损失', xt:[0, Math.max(10, n)], yt:[0,10,20] });
   $(el, '[data-say]').textContent = n ? `第 ${n} 步：w = ${f(w, 3)}，损失 ${L(w) > 1e4 ? '已经超过一万' : f(L(w), 3)}。` : '起点 w = −1，损失 16.5。谷底在 w = 3，损失 0.5。';
   if (n >= 20 && lr <= .05 && L(w) > .55) done(0); if (n >= 2 && L(w) > L(path[0])) done(1); if (n && n <= 5 && L(w) < .55) done(2);
  }
  const re = () => { path = [-1]; draw(); };
  el.oninput = () => { lr = +$(el, '[data-s]').value; syncOut(el); re(); };
  el.onclick = e => { const b = e.target.closest('button'); if (!b) return; if ('re' in b.dataset) return re(); for (let i = 0; i < +b.dataset.n && path.length < 121; i++) { const w = path.at(-1); path.push(w - lr * G(w)); draw(); } };
  draw();
 }});

/* ---------- 7 Token 接龙 ---------- */
const CORPUS = `小麦 叶片 出现 黄 斑 ， 可能 是 锈病 。
小麦 叶片 出现 白 粉 ， 可能 是 白粉病 。
小麦 叶片 出现 枯 斑 ， 应 及时 防治 。
小麦 进入 拔节 期 ， 应 及时 追肥 。
小麦 进入 抽穗 期 ， 应 注意 防治 赤霉病 。
水稻 叶片 出现 梭形 病斑 ， 可能 是 稻瘟病 。
水稻 叶片 出现 褐 斑 ， 应 及时 排水 。
水稻 进入 分蘖 期 ， 应 浅水 勤 灌 。
水稻 进入 抽穗 期 ， 应 保持 水层 。
番茄 叶片 出现 黄 斑 ， 可能 是 叶霉病 。
番茄 叶片 出现 卷曲 ， 可能 是 缺水 。
番茄 进入 结果 期 ， 应 及时 追肥 。
茶园 进入 采摘 期 ， 应 选 一芽一叶 。
茶园 出现 小绿叶蝉 ， 应 及时 防治 。
连续 阴雨 天气 ， 应 注意 防治 稻瘟病 。
连续 阴雨 天气 ， 应 及时 排水 。
连续 高温 天气 ， 应 及时 灌溉 。
无人机 拍摄 叶片 照片 ， 模型 判断 病害 。
模型 判断 病害 ， 农技员 复核 结果 。
土壤 含水量 过低 ， 应 及时 灌溉 。
土壤 含水量 过高 ， 应 及时 排水 。`.split('\n').map(s => s.split(' '));
LABS.push({ id:'token', t:'下一个词', q:'用一个很小的语言模型，体验“给定上文，预测下一个 Token”。', kps:['4-1'],
 tasks:['从开头一直接到句号，生成一句完整的话','把温度调到 1.5 以上，抽取 5 次','把温度调到 0.3 以下，看概率怎样集中'],
 see:'模型并没有去资料库里查整句话，它每次只算“下一个 Token 的概率”，再选一个接上去。温度越高，冷门词越容易被抽中。接出来的句子可能通顺却不对，这就是幻觉的来源之一。',
 mount(el, done) {
  const vocab = [...new Set(CORPUS.flat())], id = t => vocab.indexOf(t) + 100, cnt = {};
  CORPUS.forEach(s => s.forEach((t, i) => { for (const n of [1,2]) if (i >= n) { const k = s.slice(i - n, i).join(' '); (cnt[k] = cnt[k] || {})[t] = (cnt[k][t] || 0) + 1; } }));
  const starts = ['小麦','水稻','番茄','茶园','连续','土壤']; let seq = ['小麦'], T = 1, hot = 0;
  const dist = () => { const a = cnt[seq.slice(-2).join(' ')] || {}, b = cnt[seq.at(-1)] || {}, sa = Object.values(a).reduce((x, y) => x + y, 0), sb = Object.values(b).reduce((x, y) => x + y, 0); const p = Object.keys(b).map(t => [t, (sa ? .8 * (a[t] || 0) / sa : 0) + (sa ? .2 : 1) * b[t] / sb]); const q = p.map(([t, v]) => [t, v ** (1 / T)]), z = q.reduce((s, v) => s + v[1], 0); return q.map(([t, v]) => [t, v / z]).sort((x, y) => y[1] - x[1]); };
  el.innerHTML = `<p>开头的词</p>${seg('st', starts.map(s => [s, s]), '小麦')}<div data-seq></div><div class="lab2"><div><div class="ctl">${slider('t', '温度', .1, 2, .1, 1)}</div><div class="row"><button type="button" class="btn" data-go>按概率抽一个</button><button type="button" class="btn sub" data-back>退回一个</button></div><p class="say">也可以直接点右边的词，由你来选。</p></div><div data-bars></div></div><details><summary>看看模型的“教材”</summary><p>这个小模型只读过下面 ${CORPUS.length} 句话，词表有 ${vocab.length} 个 Token，按前面一到两个词出现的次数算概率。真正的大模型用 Transformer 读海量文本，但“预测下一个 Token”这件事是一样的。例句仅供练习，不能当作农技建议。</p><p>${CORPUS.map(s => s.join('')).join('<br>')}</p></details>`;
  function draw() {
   const end = seq.at(-1) === '。', d = end ? [] : dist();
   $(el, '[data-seq]').innerHTML = `<div class="toks" aria-live="polite">${seq.map(t => `<span><b>${t}</b><small>${id(t)}</small></span>`).join('')}${end ? '' : '<span class="nx"><b>？</b></span>'}</div><p class="say">${end ? '遇到句号，生成结束。换个开头再试，或者退回去改一个词。' : '每个方块是一个 Token，下面的数字是它在词表里的编号。'}</p>`;
   $(el, '[data-bars]').innerHTML = d.length > 0 ? `<div class="bars">${d.slice(0, 8).map(([t, p]) => `<button type="button" data-w="${t}"><b>${t}</b><i><u style="width:${p * 100}%"></u></i><span>${pct(p)}</span></button>`).join('')}</div>` : '';
   $(el, '[data-go]').disabled = end; if (end) done(0);
  }
  el.oninput = () => { T = +$(el, '[data-s]').value; syncOut(el); if (T <= .3) done(2); draw(); };
  el.onclick = e => { const b = e.target.closest('button'); if (!b) return; const d = b.dataset;
   if (d.st) { seq = [d.st]; press(el, 'st', d.st); } if ('back' in d && seq.length > 1) seq.pop(); if (d.w) seq.push(d.w);
   if ('go' in d) { let r = Math.random(); const p = dist(); seq.push((p.find(([, v]) => (r -= v) <= 0) || p[0])[0]); if (T >= 1.5 && ++hot >= 5) done(1); } draw(); };
  draw();
 }});

/* ---------- 8 注意力 ---------- */
LABS.push({ id:'attn', t:'“它”指的是谁', q:'同一个“它”，后文不同，注意力就落在不同的词上。', kps:['4-2'],
 tasks:['换一个句子，看“它”的注意力移到哪里','拖动 Query，让“番茄”的权重超过 80%','让“番茄”和“冰箱”的权重几乎相等（相差不到 2%），且都大于 25%'],
 see:'先用“它”的 Query 和每个词的 Key 算相似度，再用 softmax 变成加起来等于 1 的权重，最后按权重把各词的 Value 加起来。于是“它”的新向量里就带上了上下文信息。',
 mount(el, done) {
  const S = { ripe:{ w:['番茄','放进','冰箱','，','因为','它','熟','了'], q:[2.4,.2] }, empty:{ w:['番茄','放进','冰箱','，','因为','它','空','着'], q:[.2,2.4] } };
  const KEY = { 番茄:[2.2,.1], 放进:[.3,.4], 冰箱:[.1,2.2], '，':[0,0], 因为:[0,0], 它:[.5,.5], 熟:[.8,0], 空:[0,.8], 了:[0,0], 着:[0,0] };
  let s = 'ripe', q = [...S.ripe.q];
  el.innerHTML = `${seg('se', [['ripe','番茄放进冰箱，因为它熟了'],['empty','番茄放进冰箱，因为它空着']], s)}<div data-arc></div><div class="lab2"><div><p>“它”的 Query（它在找什么）</p><div class="ctl">${slider('0', '会成熟的东西', 0, 3, .1, q[0])}${slider('1', '能装东西的', 0, 3, .1, q[1])}</div><p class="calc" data-out></p><p class="say">为了方便看懂，这里的向量只有两维，数值也是简化过的，并假设前一层已把后文信息写进了“它”。真实模型有成百上千维，全部由训练得到。</p></div><div data-tab></div></div>`;
  function draw(user) {
   const w = S[s].w, sc = w.map(t => (q[0] * KEY[t][0] + q[1] * KEY[t][1]) / Math.SQRT2), e = sc.map(Math.exp), z = e.reduce((a, b) => a + b), a = e.map(v => v / z), X = i => 45 + i * 76;
   $(el, '[data-arc]').innerHTML = `<svg viewBox="0 0 620 170" role="img" aria-label="注意力连线图">${w.map((t, i) => i === 5 ? '' : `<path d="M${X(5)} 124Q${(X(5) + X(i)) / 2} ${124 - Math.abs(5 - i) * 44} ${X(i)} 124" fill="none" stroke="${C.weed}" stroke-width="${(a[i] * 16).toFixed(1)}" opacity="${(.15 + a[i]).toFixed(2)}" stroke-linecap="round"/>`).join('')}${w.map((t, i) => `<rect x="${X(i) - 32}" y="126" width="64" height="34" fill="${i === 5 ? C.rape : '#fff'}" stroke="${C.ink}"/><text x="${X(i)}" y="149" text-anchor="middle" class="b">${t}</text>`).join('')}</svg>`;
   $(el, '[data-tab]').innerHTML = `<div class="scroll"><table class="data"><tr><th>词</th><th>Key</th><th>Q·K/√2</th><th>权重</th></tr>${w.map((t, i) => `<tr><td>${t}</td><td>(${f(KEY[t][0])}, ${f(KEY[t][1])})</td><td>${f(sc[i])}</td><td><span class="wb" style="--w:${(a[i] * 100).toFixed(1)}%">${pct(a[i])}</span></td></tr>`).join('')}</table></div>`;
   const o = [0,1].map(j => w.reduce((x, t, i) => x + a[i] * KEY[t][j], 0));
   $(el, '[data-out]').innerHTML = `“它”的新向量 = Σ 权重×Value = <b>(${f(o[0])}, ${f(o[1])})</b><br>（此例令 Value 等于 Key）`;
   if (user) { if (a[0] > .8) done(1); if (Math.abs(a[0] - a[2]) < .02 && a[0] > .25) done(2); }
  }
  el.oninput = e => { q[+e.target.dataset.s] = +e.target.value; syncOut(el); draw(1); };
  el.onclick = e => { const b = e.target.closest('[data-se]'); if (!b) return; if (b.dataset.se !== s) done(0); s = b.dataset.se; q = [...S[s].q]; $$(el, '[data-s]').forEach((i, n) => i.value = q[n]); syncOut(el); press(el, 'se', s); draw(); };
  draw();
 }});

/* ---------- 9 提示词 ---------- */
LABS.push({ id:'prompt', t:'提示词工坊', q:'按 RTCC 结构搭一条提示词，边写边检查缺了什么。', kps:['4-4'],
 tasks:['把四个部分都写上','约束里写出可以检查的数字','通过全部检查，并复制到你常用的大模型里试一试'],
 see:'没写清楚的地方，模型只能按最常见的情况去猜。角色决定口吻，背景决定适用范围，约束让结果可以检查。',
 mount(el, done) {
  const SC = { tea:{ n:'高山绿茶采摘', bad:'写一份春茶采摘的注意事项，要全面一点。', R:['你是一位高山茶园管理专家','你是助手'], T:['编写一份高山绿茶春季采摘的注意事项','写点采茶的东西'], C:['该茶园位于海拔 800 米山区，主要生产高端名优绿茶，读者是新来的采茶工','是一个茶园'], X:['只针对高山绿茶，分“采摘标准”和“操作规范”两部分，总字数不超过 300 字','要全面一点，写好一点'] },
   hen:{ n:'蛋鸡舍防暑', bad:'说说夏天养鸡，写好一点。', R:['你是一名蛋鸡场兽医','你很聪明'], T:['写一张夏季防暑提醒','说说养鸡'], C:['贴在 5000 只规模的蛋鸡舍门口，读者是每天进舍的饲养员','夏天很热'], X:['分“每日检查”和“紧急处理”两部分，每部分不超过 4 条，每条不超过 20 字','详细一些'] },
   pine:{ n:'松林病害巡查', bad:'帮我写个松树病害的宣传材料。', R:['你是县林业站的森保技术员','你是专家'], T:['写一份松材线虫病的巡查要点','写宣传材料'], C:['给没有专业背景的护林员使用，他们步行巡山，只带手机','给大家看'], X:['只写肉眼能看到的症状和上报步骤，列成 6 条，不出现用药建议','尽量丰富'] } };
  const NM = { R:'角色 Role', T:'任务 Task', C:'背景 Context', X:'约束 Constraints' }; let s = 'tea';
  const VAGUE = /全面|好一点|详细一些|详细点|尽量|丰富|随便|写点|说说|大家看|是助手|很聪明/;
  const parts = () => Object.fromEntries($$(el, 'textarea').map(t => [t.dataset.p, t.value.trim()]));
  function build() { el.innerHTML = `${seg('sc', Object.entries(SC).map(([k, v]) => [k, v.n]), s)}<p>原来的提示词：“${SC[s].bad}”</p><div class="lab2"><div>${Object.keys(NM).map(k => `<div class="pf"><label>${NM[k]}<textarea rows="2" data-p="${k}"></textarea></label><div class="chips">${SC[s][k].map((o, i) => `<button type="button" data-fill="${k}${i}">${o}</button>`).join('')}</div></div>`).join('')}</div><div><h4>拼好的提示词</h4><pre data-out></pre><button type="button" class="btn" data-copy>复制提示词</button><h4>检查结果</h4><ul class="chk" data-chk aria-live="polite"></ul></div></div>`; draw(); }
  let ok = false;
  function draw() {
   const p = parts(), vag = Object.entries(p).filter(([, v]) => VAGUE.test(v)).map(([k]) => NM[k].split(' ')[0]);
   $(el, '[data-out]').textContent = Object.keys(NM).filter(k => p[k]).map(k => `${NM[k].split(' ')[0]}：${p[k]}`).join('\n') || '还没有内容，先在左边写，或点一个备选句子。';
   const ck = [[p.R, '写明了角色', '没有角色，模型用什么口吻、站在什么专业立场上，都要靠猜'], [p.T, '写明了任务', '没有任务，模型不知道要交什么'], [p.C.length >= 12, '背景够具体', '背景太少：写给谁看、用在哪里、什么条件？'], [/[0-9０-９一二两三四五六七八九十]+\s*(字|条|部分|步|段|分钟|秒|句|行)/.test(p.X), '约束里有可以检查的数字', '约束没法检查：加上字数、条数或分几部分'], [Object.values(p).some(Boolean) && !vag.length, '没有模糊说法', vag.length ? `“${vag.join('、')}”里有模糊说法，模型会往最宽泛的方向写` : '写好内容后再检查模糊说法']];
   $(el, '[data-chk]').innerHTML = ck.map(([o, y, n]) => `<li class="${o ? 'ok' : 'no'}">${o ? y : n}</li>`).join(''); ok = ck.every(c => c[0]);
   if (Object.values(p).every(Boolean)) done(0); if (ck[3][0]) done(1);
  }
  el.oninput = draw;
  el.onclick = e => { const b = e.target.closest('button'); if (!b) return; const d = b.dataset; if (d.sc) { s = d.sc; return build(); } if (d.fill) { $(el, `[data-p="${d.fill[0]}"]`).value = SC[s][d.fill[0]][d.fill[1]]; draw(); }
   if ('copy' in d) { const t = $(el, '[data-out]').textContent, fin = m => { b.textContent = m; setTimeout(() => b.textContent = '复制提示词', 1800); if (ok) done(2); }; const sel = () => { const r = document.createRange(); r.selectNodeContents($(el, '[data-out]')); const g = getSelection(); g.removeAllRanges(); g.addRange(r); fin('已选中，请手动复制'); }; try { navigator.clipboard.writeText(t).then(() => fin('已复制'), sel); } catch (_) { sel(); } } };
  build();
 }});

/* ---------- 10 决策树 ---------- */
LABS.push({ id:'tree', t:'种一棵决策树', q:'每次挑一个特征来分，看信息熵降了多少。', kps:['2-6','2-3','5-3'],
 tasks:['在根节点选信息增益最大的特征','继续分裂，直到所有叶节点都只剩一类','故意先选增益最小的特征，看树会变得多大'],
 see:'信息熵越大，节点里的类别越混杂。信息增益＝分裂前的熵减去分裂后的加权平均熵。先问最有用的问题，树就更小，规则也更好懂。',
 mount(el, done) {
  const FE = ['病斑形状','连续阴雨','叶片颜色'], D = [['梭形','是','黄',1],['梭形','是','绿',1],['梭形','是','黄',1],['梭形','是','绿',1],['梭形','是','黄',1],['梭形','否','黄',0],['梭形','否','绿',0],['圆形','是','绿',0],['圆形','否','黄',0],['圆形','否','绿',0],['圆形','否','黄',0],['圆形','否','绿',0]];
  const H = a => { const p = a.filter(d => d[3]).length / a.length; return p === 0 || p === 1 ? 0 : -(p * Math.log2(p) + (1 - p) * Math.log2(1 - p)); };
  const split = (a, i) => { const m = {}; a.forEach(d => (m[d[i]] = m[d[i]] || []).push(d)); return m; };
  const gain = (a, i) => H(a) - Object.values(split(a, i)).reduce((s, b) => s + b.length / a.length * H(b), 0);
  let pick = {};
  el.innerHTML = `<div class="tree" data-t></div><div class="row"><button type="button" class="btn sub" data-re>清空重来</button></div><p class="say" data-say aria-live="polite"></p><details><summary>查看 12 条样本</summary><div class="scroll"><table class="data"><tr>${FE.map(x => `<th>${x}</th>`).join('')}<th>是不是稻瘟病</th></tr>${D.map(d => `<tr>${d.slice(0, 3).map(v => `<td>${v}</td>`).join('')}<td>${d[3] ? '是' : '否'}</td></tr>`).join('')}</table></div><p>数据仅供练习。</p></details>`;
  let nodes, open;
  function node(a, path, used, edge) {
   nodes++; const h = H(a), y = a.filter(d => d[3]).length, c = pick[path];
   const head = `${edge ? `<p class="edge">${edge}</p>` : ''}<div class="nd ${h === 0 ? (y ? 'yes' : 'non') : ''}"><p><b>${a.length} 株</b>，是 ${y}，否 ${a.length - y}</p><p>熵 ${f(h, 3)}</p>`;
   if (h === 0) return `<li>${head}<p class="leaf">判为：${y ? '稻瘟病' : '不是稻瘟病'}</p></div></li>`;
   if (c == null) { open++; return `<li>${head}<p>按哪个特征分？</p>${FE.map((n, i) => used.includes(i) ? '' : `<button type="button" data-pk="${path}|${i}">${n}<small>增益 ${f(gain(a, i), 3)}</small></button>`).join('')}</div></li>`; }
   return `<li>${head}<p>按“${FE[c]}”分，增益 ${f(gain(a, c), 3)}</p></div><ul>${Object.entries(split(a, c)).map(([v, b]) => node(b, path + v, [...used, c], `${FE[c]}＝${v}`)).join('')}</ul></li>`;
  }
  function draw() {
   nodes = open = 0; $(el, '[data-t]').innerHTML = `<ul>${node(D, 'r', [])}</ul>`;
   const g = FE.map((_, i) => gain(D, i)), r = pick.r;
   $(el, '[data-say]').textContent = r == null ? '根节点有 12 株样本。比较三个特征的信息增益，再选一个。' : open ? `还有 ${open} 个节点没有分干净。` : `分好了，这棵树共有 ${nodes} 个节点。`;
   if (r != null) { if (g[r] >= Math.max(...g) - 1e-9) done(0); if (!open) { done(1); if (g[r] === Math.min(...g)) done(2); } }
  }
  el.onclick = e => { const b = e.target.closest('button'); if (!b) return; if ('re' in b.dataset) pick = {}; if (b.dataset.pk) { const [p, i] = b.dataset.pk.split('|'); pick[p] = +i; } draw(); };
  draw();
 }});
window.LABS = LABS;
})();
