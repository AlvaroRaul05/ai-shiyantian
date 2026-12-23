(function () {
const main = document.getElementById('main'), toastEl = document.getElementById('toast');
const $ = (s, r = main) => r.querySelector(s), $$ = (s, r = main) => [...r.querySelectorAll(s)];
const esc = s => String(s).replace(/[&<>"]/g, c => ({ '&':'&amp;', '<':'&lt;', '>':'&gt;', '"':'&quot;' }[c]));
const shuffle = a => { a = [...a]; for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
const LET = 'ABCDEF', num = v => String(+(+v).toFixed(2));
const KPS = CHAPTERS.flatMap(c => c.kps), KP = Object.fromEntries(KPS.map(k => [k.id, k]));
const ALL = Object.fromEntries([...QUIZ, ...WRITTEN].map(q => [q.id, q]));

/* ---------- 进度 ---------- */
const KEY = 'ai-shiyantian-v1';
const blank = () => ({ read:{}, ok:{}, bad:{}, tasks:{}, hist:[], exam:null });
let S = blank(), memOnly = false;
try { S = Object.assign(blank(), JSON.parse(localStorage.getItem(KEY) || '{}')); } catch (_) { memOnly = true; }
const save = () => { try { localStorage.setItem(KEY, JSON.stringify(S)); } catch (_) { memOnly = true; } };
const record = (q, right) => { if (q.gen) { if (right) S.ok['kp:' + q.kp] = 1; save(); return; } if (right) { S.ok[q.id] = 1; delete S.bad[q.id]; } else S.bad[q.id] = 1; save(); };
const badIds = () => Object.keys(S.bad).filter(i => ALL[i]);
const qOf = kp => [...QUIZ, ...WRITTEN].filter(q => q.kp === kp);
const stage = k => S.ok['kp:' + k.id] || qOf(k.id).some(q => S.ok[q.id]) ? 2 : S.read[k.id] ? 1 : 0;
const weed = k => qOf(k.id).some(q => S.bad[q.id]);
let tt; const toast = m => { toastEl.textContent = m; toastEl.className = 'on'; clearTimeout(tt); tt = setTimeout(() => toastEl.className = '', 2600); };

/* ---------- 首页：试验田 ---------- */
const CROP = {
 水稻:'<path d="M0 0C0-10-1-20 3-27M0 0C-1-8-5-13-9-15M0 0C2-8 6-11 10-12" class="st"/><path d="M3-27c5 0 9 4 9 10" class="st" stroke="#D9A62E"/><g fill="#E9B93A"><ellipse cx="8" cy="-25" rx="2" ry="3"/><ellipse cx="11" cy="-21" rx="2" ry="3"/><ellipse cx="12" cy="-16" rx="2" ry="3"/><ellipse cx="5" cy="-22" rx="1.8" ry="2.8"/></g>',
 油菜:'<path d="M0 0V-20M0-9C-5-10-8-13-9-16M0-7C5-8 8-11 9-14" class="st"/><g fill="#F6CE2F"><circle cx="0" cy="-25" r="4.5"/><circle cx="-6" cy="-21" r="4"/><circle cx="6" cy="-21" r="4"/><circle cx="-9" cy="-16" r="3"/><circle cx="9" cy="-15" r="3"/></g>',
 番茄:'<path d="M0 0V-26M0-14C-7-14-10-18-11-21M0-10C7-10 10-14 11-18M0-26C-4-27-6-29-7-31" class="st"/><g fill="#D9452B"><circle cx="-7" cy="-9" r="5.5"/><circle cx="7" cy="-5" r="5"/><circle cx="5" cy="-20" r="4.5"/></g>',
 茶树:'<path d="M-13 0C-15-12-9-20 0-20S15-12 13 0z" fill="#1F6B50"/><path d="M-6-18c-3-3-3-6-2-9 3 2 4 5 2 9zm6-1c-2-4-1-8 1-11 2 3 2 7-1 11zm6 1c0-4 2-7 5-8 0 4-2 7-5 8z" fill="#8CC63F"/>',
 小麦:'<path d="M0 0V-20M0-6C-4-8-6-12-7-16" class="st" stroke="#B78A2B"/><g fill="#E3AE3C"><ellipse cx="0" cy="-31" rx="2.3" ry="4"/><ellipse cx="-3.3" cy="-26" rx="2.3" ry="4" transform="rotate(-20-3.3-26)"/><ellipse cx="3.3" cy="-26" rx="2.3" ry="4" transform="rotate(20 3.3-26)"/><ellipse cx="-3.3" cy="-20" rx="2.3" ry="4" transform="rotate(-20-3.3-20)"/><ellipse cx="3.3" cy="-20" rx="2.3" ry="4" transform="rotate(20 3.3-20)"/></g>',
 棉花:'<path d="M0 0V-18M0-8C-6-9-9-13-9-16M0-6C6-7 9-10 10-13" class="st" stroke="#7A5B45"/><g fill="#fff" stroke="#B7C4C4" stroke-width=".8"><circle cx="0" cy="-22" r="6"/><circle cx="-10" cy="-18" r="5"/><circle cx="10" cy="-15" r="5"/></g>' };
const SPROUT = '<path d="M0 0V-9" class="st"/><path d="M0-8C-7-8-8-12-8-15-3-15 0-12 0-8zM0-7C0-12 3-14 8-14 8-10 6-7 0-7z" fill="#7CC05A"/>';
const WEED = '<g transform="translate(13 2)"><path d="M0 0V-9" stroke="#0F4D3A" stroke-width="1.5"/><g fill="#C04A98"><circle cx="0" cy="-12" r="3"/><circle cx="-3.5" cy="-9.5" r="3"/><circle cx="3.5" cy="-9.5" r="3"/></g></g>';
const SOIL = { 水稻:'#A9D3C6', 油菜:'#C9D27A', 番茄:'#CFA98A', 茶树:'#8FBF94', 小麦:'#E2CC8E', 棉花:'#C8B8A2' };
/* 四边形按 左上、右上、右下、左下 */
const WIDE = { vb:[1200, 640], q:[[[30,40],[372,22],[398,300],[18,318]],[[392,21],[800,34],[782,284],[418,299]],[[822,35],[1172,18],[1184,326],[804,286]],[[18,340],[398,322],[372,610],[34,622]],[[420,321],[782,306],[806,618],[394,610]],[[804,308],[1184,348],[1166,612],[828,620]]],
 canal:'M-10 331C190 322 300 312 408 311S690 292 793 295 1060 330 1210 338M793 295C801 200 815 110 811-10M408 311C400 410 380 520 384 650' };
const TALL = { vb:[400, 900], q:[[[12,16],[196,10],[190,290],[14,280]],[[212,10],[388,18],[386,300],[206,291]],[[14,298],[190,308],[196,580],[10,590]],[[206,309],[386,318],[390,584],[212,580]],[[10,608],[196,598],[190,884],[16,878]],[[212,598],[390,602],[384,880],[206,886]]],
 canal:'M-10 289C120 293 300 306 410 309M-10 600C120 592 300 588 410 594M201-10C208 200 190 400 204 600S198 800 199 910' };
function field(cfg, cls) {
 const lerp = (a, b, t) => a + (b - a) * t;
 return `<svg class="field ${cls}" viewBox="0 0 ${cfg.vb.join(' ')}" role="group" aria-label="试验田地图，六块地对应六章">
 <rect width="100%" height="100%" fill="#D5E3C4"/><path d="${cfg.canal}" fill="none" stroke="#fff" stroke-width="17"/><path d="${cfg.canal}" fill="none" stroke="#8CC4D6" stroke-width="10"/>
 ${CHAPTERS.map((c, ci) => { const q = cfg.q[ci], n = c.kps.length, tall = cls === 'tall', cols = tall ? (n > 7 ? 3 : 2) : (n > 7 ? 5 : n > 5 ? 4 : 3), rows = Math.ceil(n / cols), at = (u, v) => [0,1].map(k => lerp(lerp(q[0][k], q[1][k], u), lerp(q[3][k], q[2][k], u), v)), ripe = c.kps.filter(k => stage(k) === 2).length;
  const top = tall ? .3 : .34, fur = [...Array(tall ? 9 : 11)].map((_, i) => { const v = (i + 1) / (tall ? 10 : 12), a = at(.015, v), b = at(.985, v); return `M${a}L${b}`; }).join('');
  const lab = at(tall ? .07 : .05, tall ? .09 : .13), sc = tall ? 1.05 : 1.5;
  return `<a href="#/theory/${c.n}" class="plot-a" aria-label="第${c.n}章 ${esc(c.title)}，${n} 个知识点，${ripe} 个成熟"><polygon points="${q.join(' ')}" fill="${SOIL[c.crop]}"/><path d="${fur}" stroke="#0F4D3A" stroke-opacity=".13" stroke-width="2"/><polygon class="edge" points="${q.join(' ')}" fill="none"/>
  ${c.kps.map((k, i) => { const r = Math.floor(i / cols), inRow = Math.min(cols, n - r * cols), [x, y] = at((i % cols + .5) / cols + (inRow < cols ? 0 : 0), top + (r + .78) / rows * (1 - top - .05)), s = stage(k); return `<g transform="translate(${x.toFixed(1)} ${y.toFixed(1)}) scale(${sc})"><title>${esc(k.t)}</title><ellipse rx="11" ry="3.6" fill="#7A5B45" opacity=".55"/>${s === 2 ? CROP[c.crop] : s === 1 ? SPROUT : '<circle cy="-2" r="2.2" fill="#5B412F"/>'}${weed(k) ? WEED : ''}</g>`; }).join('')}
  <text x="${lab[0]}" y="${lab[1]}" class="pt">${esc(tall ? c.short : c.title)}</text><text x="${lab[0]}" y="${lab[1] + (tall ? 21 : 26)}" class="ps">${c.crop}，${ripe}/${n} 成熟</text></a>`; }).join('')}</svg>`;
}
function home() {
 const st = KPS.map(stage), read = st.filter(Boolean).length, ripe = st.filter(s => s === 2).length, bad = badIds().length, next = KPS.find(k => stage(k) === 0) || KPS.find(k => stage(k) === 1);
 let act = next ? (stage(next) === 0 ? `<a class="btn" href="#/theory/${next.id}">读“${esc(next.t)}”</a>` : `<a class="btn" href="#/practice/${next.id}">练“${esc(next.t)}”</a>`) : `<a class="btn" href="#/exam">全部成熟了，去模拟考试</a>`;
 main.innerHTML = `<section class="home"><div class="intro"><h1>六块地，44 个知识点</h1><p>读完一个知识点，它就发芽；答对一道题，它就成熟。答错会长出一朵紫色的杂草，把题重做对就能除掉。</p><div class="row">${act}${bad ? `<a class="btn weed" href="#/practice/weeds">除草（${bad} 道错题）</a>` : ''}${S.exam ? '<a class="btn sub" href="#/exam/run">继续没做完的考试</a>' : ''}</div><p class="tally">已发芽 ${read}，已成熟 ${ripe}，共 44</p></div>${field(WIDE, 'wide')}${field(TALL, 'tall')}</section>
 <section class="doors"><a href="#/theory"><h2>理论</h2><p>每章分重点和了解，可以遮住关键词背诵。</p></a><a href="#/practice"><h2>练习</h2><p>${QUIZ.length + WRITTEN.length} 道题，做完马上看解析，计算题可以无限出新数。</p></a><a href="#/lab"><h2>实验室</h2><p>十个小实验，拖一拖、点一点，看算法怎么工作。</p></a><a href="#/exam"><h2>模拟考试</h2><p>做原卷，或按同样的题型随机组一份 100 分的卷子。</p></a></section>`;
}

/* ---------- 理论 ---------- */
let recite = false, onlyKey = false;
const cloze = s => esc(s).replace(/\[\[(.+?)\]\]/g, (_, t) => recite ? `<button type="button" class="cz" aria-label="显示被遮住的词">${t}</button>` : `<strong>${t}</strong>`);
function theory(arg) {
 const kpid = /^\d-\d+$/.test(arg || '') ? arg : null, n = +(arg || '1')[0] || 1, c = CHAPTERS[n - 1] || CHAPTERS[0];
 const list = c.kps.filter(k => !onlyKey || k.lv === '重点' || k.id === kpid);
 main.innerHTML = `<div class="book"><aside><nav aria-label="章节">${CHAPTERS.map(x => `<a href="#/theory/${x.n}" ${x === c ? 'aria-current="page"' : ''}>第${x.n}章 ${esc(x.short)}<small>${x.kps.filter(k => stage(k)).length}/${x.kps.length}</small></a>`).join('')}</nav></aside><div class="pages"><h1>第${c.n}章 ${esc(c.title)}</h1>
 <div class="tools"><label class="ck"><input type="checkbox" id="rc" ${recite ? 'checked' : ''}> 背诵模式：遮住关键词</label><label class="ck"><input type="checkbox" id="ok" ${onlyKey ? 'checked' : ''}> 只看重点</label></div>
 ${list.map(k => { const qs = qOf(k.id).length, lab = k.lab && LABS.find(l => l.id === k.lab); return `<article class="kp" id="kp-${k.id}"><header><h2>${esc(k.t)}</h2><p class="tag"><span class="${k.lv === '重点' ? 'hi' : ''}">${k.lv}</span>${esc(k.exam)}</p></header><p class="goal">目标：${esc(k.goal)}</p>
  ${k.timeline ? `<ol class="line">${k.timeline.map(t => `<li>${esc(t)}</li>`).join('')}</ol>` : ''}
  <dl>${k.body.map(b => { const i = b.indexOf('|'), a = i > 0 ? b.slice(0, i) : '', t = i > 0 ? b.slice(i + 1) : b.replace(/^\|/, ''); return a ? `<div><dt>${esc(a)}</dt><dd>${cloze(t)}</dd></div>` : `<div class="full"><dd>${cloze(t)}</dd></div>`; }).join('')}</dl>${fixHtml(k.fix)}
  ${k.code ? `<pre class="code" tabindex="0">${esc(k.code)}</pre>` : ''}${k.ex ? `<div class="ex"><b>举个例子</b><p>${esc(k.ex)}</p></div>` : ''}
  <div class="row"><button type="button" class="btn ${S.read[k.id] ? 'done' : ''}" data-read="${k.id}" aria-pressed="${!!S.read[k.id]}">${S.read[k.id] ? '已读完' : '读完了'}</button><a class="btn sub" href="#/practice/${k.id}">练 ${qs} 道题</a>${lab ? `<a class="btn sub" href="#/lab/${lab.id}">做实验：${esc(lab.t)}</a>` : ''}</div></article>`; }).join('')}
 <section class="pits"><h2>易踩的坑</h2><ul>${c.pits.map(p => `<li>${esc(p)}</li>`).join('')}</ul></section><div class="row">${c.n < 6 ? `<a class="btn" href="#/theory/${c.n + 1}">读第${c.n + 1}章 ${esc(CHAPTERS[c.n].short)}</a>` : ''}<a class="btn sub" href="#/practice/${c.n}">练第${c.n}章的题</a></div></div></div>`;
 const keep = () => { const y = scrollY; theory(arg); scrollTo(0, y); };
 $('#rc').onchange = e => { recite = e.target.checked; keep(); $('#rc').focus({ preventScroll:true }); }; $('#ok').onchange = e => { onlyKey = e.target.checked; keep(); $('#ok').focus({ preventScroll:true }); };
 main.onclick = e => { const z = e.target.closest('.cz'); if (z) z.classList.toggle('show'); const b = e.target.closest('[data-read]'); if (b) { const id = b.dataset.read; if (S.read[id]) delete S.read[id]; else { S.read[id] = 1; toast(`“${KP[id].t}”发芽了`); } save(); b.classList.toggle('done', !!S.read[id]); b.setAttribute('aria-pressed', !!S.read[id]); b.textContent = S.read[id] ? '已读完' : '读完了'; $$('aside a small').forEach((s, i) => s.textContent = `${CHAPTERS[i].kps.filter(k => stage(k)).length}/${CHAPTERS[i].kps.length}`); } };
 if (kpid) return document.getElementById('kp-' + kpid);
}

/* ---------- 题目部件 ---------- */
const fixHtml = f => f ? [].concat(f).map(t => `<div class="fix"><b>这里要留意</b><p>${esc(t)}</p></div>`).join('') : '';
const srcTag = q => ({ 原卷:'原卷题', 补充:'补充题', 随机:'随机出题' }[q.src]);
const optHtml = (q, sel, mode) => `<div class="opts" role="group" aria-label="选项">${q.opts.map((o, i) => { const s = sel.includes(i), a = q.ans.includes(i); let c = s ? 'sel' : '', m = ''; if (mode === 'review') { c = a ? 'right' : s ? 'wrong' : ''; m = a ? (s ? '选对了' : '正确答案') : s ? '选错了' : ''; } return `<button type="button" class="opt ${c}" data-o="${i}" aria-pressed="${s}" ${mode === 'review' ? 'disabled' : ''}><b>${q.type === 'tf' ? '' : LET[i]}</b><span>${o}</span>${m ? `<em>${m}</em>` : ''}</button>`; }).join('')}</div>`;
const isRight = (q, sel) => sel.length === q.ans.length && q.ans.every(a => sel.includes(a));
const ansTxt = q => q.type === 'tf' ? q.opts[q.ans[0]] : q.ans.map(a => LET[a]).join('');
const parse = s => { s = String(s ?? '').trim().replace(/[−－–]/g, '-').replace(/。|．/g, '.').replace(/[%％]/g, ''); return s === '' ? NaN : Number(s); };
const numOk = (n, v) => Math.abs(parse(v) - n.ans) <= (n.tol || 1e-6);
/* a = {n:{'p-i':val}, t:{p:text}, r:{'p-i':bool}} */
const newA = () => ({ n:{}, t:{}, r:{} });
const wScore = (w, a) => w.parts.reduce((s, p, pi) => s + (p.nums || []).reduce((x, n, i) => x + (numOk(n, a.n[pi + '-' + i]) ? n.pts : 0), 0) + p.rubric.reduce((x, r, i) => x + (a.r[pi + '-' + i] ? r[0] : 0), 0), 0);
function writtenHtml(w, a, review) {
 return `<div class="stem">${w.stem}</div>${w.note ? `<p class="note">${w.note}</p>` : ''}${w.img ? `<figure class="fig"><a href="${w.img[0]}" target="_blank" rel="noopener"><img src="${w.img[0]}" alt="${esc(w.img[1])}" loading="lazy"></a><figcaption>${esc(w.img[1])}（点击看大图）</figcaption></figure>` : ''}
 ${w.parts.map((p, pi) => `<div class="part">${p.q ? `<p class="pq">（${pi + 1}）${p.q}</p>` : ''}${(p.nums || []).length ? `<div class="nf">${p.nums.map((n, i) => { const k = pi + '-' + i, v = a.n[k] ?? '', ok = review && numOk(n, v); return `<label>${n.label}<input type="text" inputmode="text" autocomplete="off" data-n="${k}" value="${esc(v)}" ${review ? 'disabled' : ''} class="${review ? (ok ? 'right' : 'wrong') : ''}">${review ? `<em>${ok ? '对' : '应为 ' + fmtNum(n.ans)}，${ok ? num(n.pts) : 0}/${num(n.pts)} 分</em>` : ''}</label>`; }).join('')}</div>` : ''}
  ${p.rubric.length ? `<label class="ta"><span>${(p.nums || []).length ? '算式、说明' : '你的答案'}</span><textarea rows="${p.nums ? 3 : 6}" data-t="${pi}" ${review ? 'readonly' : ''}>${esc(a.t[pi] || '')}</textarea></label>` : ''}
  ${review ? `<div class="ref"><b>参考答案</b><div>${p.answer}</div>${fixHtml(p.fix)}${p.rubric.length ? `<fieldset><legend>对照给分点，自己打勾</legend>${p.rubric.map((r, i) => `<label class="ck"><input type="checkbox" data-r="${pi}-${i}" ${a.r[pi + '-' + i] ? 'checked' : ''}> ${r[1]}（${num(r[0])} 分）</label>`).join('')}</fieldset>` : ''}</div>` : ''}</div>`).join('')}`;
}
const collect = (root, a) => { $$('[data-n]', root).forEach(i => a.n[i.dataset.n] = i.value); $$('[data-t]', root).forEach(i => a.t[i.dataset.t] = i.value); };

/* ---------- 练习 ---------- */
let F = { ch:'0', type:'all', src:'all', left:false }, run = null;
const TYPES = ['single','multi','tf','short','calc','apply','essay'];
const pool = () => [...QUIZ, ...WRITTEN].filter(q => (F.ch === '0' || q.ch === +F.ch) && (F.type === 'all' || q.type === F.type) && (F.src === 'all' || q.src === F.src) && (!F.left || !S.ok[q.id]));
function practice(arg) {
 if (arg === 'weeds') { const b = badIds(); if (!b.length) { main.innerHTML = '<h1>没有杂草</h1><p>现在没有答错的题。做错的题会自动收在这里，重做对了就会消失。</p><p><a class="btn" href="#/practice">去练习</a></p>'; return; } return start(shuffle(b).map(i => ALL[i]), '除草'); }
 if (/^\d-\d+$/.test(arg || '') && KP[arg]) return start(qOf(arg), KP[arg].t);
 if (/^[1-6]$/.test(arg || '')) F = { ch:arg, type:'all', src:'all', left:false };
 const draw = () => { const n = pool().length; main.innerHTML = `<h1>练习</h1><div class="filt">
  <fieldset><legend>章节</legend><div class="chips">${[['0','全部'], ...CHAPTERS.map(c => [String(c.n), `第${c.n}章 ${c.short}`])].map(([v, t]) => `<button type="button" data-f="ch" data-v="${v}" aria-pressed="${F.ch === v}">${t}</button>`).join('')}</div></fieldset>
  <fieldset><legend>题型</legend><div class="chips">${[['all','全部'], ...TYPES.map(t => [t, TYPE[t]])].map(([v, t]) => `<button type="button" data-f="type" data-v="${v}" aria-pressed="${F.type === v}">${t}</button>`).join('')}</div></fieldset>
  <fieldset><legend>来源</legend><div class="chips">${[['all','全部'],['原卷','原卷'],['补充','补充题']].map(([v, t]) => `<button type="button" data-f="src" data-v="${v}" aria-pressed="${F.src === v}">${t}</button>`).join('')}</div></fieldset>
  <label class="ck"><input type="checkbox" id="left" ${F.left ? 'checked' : ''}> 只做还没答对过的</label></div>
  <div class="row"><button type="button" class="btn" id="go" ${n ? '' : 'disabled'}>${n ? `开始练习（${n} 道）` : '没有符合条件的题'}</button>${badIds().length ? `<a class="btn weed" href="#/practice/weeds">除草（${badIds().length} 道错题）</a>` : ''}</div>
  <section class="gens"><h2>计算题出题机</h2><p>数字每次都不一样，做多少道都行。</p><div class="row"><button type="button" class="btn sub" data-g="neuron">神经元计算</button><button type="button" class="btn sub" data-g="conv">卷积与池化</button><button type="button" class="btn sub" data-g="metrics">分类指标</button></div></section>`;
  $('#left').onchange = e => { F.left = e.target.checked; draw(); $('#left').focus(); };
 };
 draw();
 main.onclick = e => { const b = e.target.closest('button'); if (!b) return; const d = b.dataset; if (d.f) { F[d.f] = d.v; draw(); $(`[data-f="${d.f}"][data-v="${d.v}"]`).focus(); } if (d.g) start([GEN[d.g]()], '计算题出题机', d.g); if (b.id === 'go') start(shuffle(pool()), '练习'); };
}
function start(qs, name, gen) { run = { qs, i:0, name, gen, right:0, done:0 }; showQ(); }
function showQ() {
 const { qs, i } = run, q = qs[i]; let sel = [], a = newA(), phase = 'ask';
 if (!q) { main.innerHTML = `<h1>做完了</h1><p>${run.done} 道题，答对 ${run.right} 道。${badIds().length ? `还有 ${badIds().length} 道错题等着重做。` : ''}</p><div class="row">${badIds().length ? '<a class="btn weed" href="#/practice/weeds" data-re>除草</a>' : ''}<a class="btn ${badIds().length ? 'sub' : ''}" href="#/practice" data-re>选别的题</a><a class="btn sub" href="#/">回试验田看看</a></div>`; $$('[data-re]').forEach(x => x.onclick = () => setTimeout(route)); main.onclick = null; return; }
 const obj = !!q.opts;
 const draw = () => { main.innerHTML = `<div class="quiz"><p class="qhead"><a href="#/practice" data-quit>退出</a><span>${esc(run.name)}${run.gen ? '' : `，第 ${i + 1} 题，共 ${qs.length} 题`}</span></p>${run.gen ? '' : `<progress max="${qs.length}" value="${i + (phase === 'ask' ? 0 : 1)}" aria-label="进度"></progress>`}
  <p class="tag"><span class="hi">${TYPE[q.type]}</span>${srcTag(q)}，${q.pts ? `${q.pts} 分，` : ''}第${q.kp[0]}章</p>
  ${obj ? `<div class="stem">${q.stem}</div>${q.type === 'multi' && phase === 'ask' ? '<p class="hint">可能不止一个答案，选好后点“确认”。</p>' : ''}${optHtml(q, sel, phase === 'ask' ? 'ask' : 'review')}` : writtenHtml(q, a, phase !== 'ask')}
  <div class="fb" aria-live="polite">${phase === 'ask' ? '' : obj ? `<p class="${isRight(q, sel) ? 'good' : 'bad'}">${isRight(q, sel) ? '答对了' : `答错了，正确答案是 ${ansTxt(q)}`}</p><p>${q.why}</p>${fixHtml(q.fix)}` : `<p class="score">得分 <b id="sc">${num(wScore(q, a))}</b> / ${q.pts}</p>`}${phase === 'ask' ? '' : `<p><a href="#/theory/${q.kp}">回看“${esc(KP[q.kp].t)}”</a></p>`}</div>
  <div class="row bar">${phase === 'ask' ? (obj ? (q.type === 'multi' ? `<button type="button" class="btn" data-ok ${sel.length ? '' : 'disabled'}>确认</button>` : '') + '<button type="button" class="btn sub" data-skip>跳过</button>' : '<button type="button" class="btn" data-ok>对答案</button><button type="button" class="btn sub" data-skip>跳过</button>') : `<button type="button" class="btn" data-next>${run.gen ? '再出一道' : i + 1 < qs.length ? '下一题' : '看结果'}</button>`}</div></div>`; };
 const judge = () => { if (!obj) collect(main, a); phase = 'review'; run.done++; if (obj) { const ok = isRight(q, sel), had = S.bad[q.id]; record(q, ok); if (ok) run.right++; if (ok && had) toast('除掉一棵杂草'); } draw(); $('[data-next]').focus({ preventScroll:obj }); };
 const next = () => { if (!obj) { const ok = wScore(q, a) >= q.pts * .6; record(q, ok); if (ok) run.right++; } if (run.gen) run.qs[0] = GEN[run.gen](); else run.i++; showQ(); scrollTo(0, 0); main.focus({ preventScroll:true }); };
 const choose = o => { if (phase !== 'ask' || o >= q.opts.length) return; if (q.type === 'multi') { sel = sel.includes(o) ? sel.filter(x => x !== o) : [...sel, o].sort(); draw(); $(`[data-o="${o}"]`).focus({ preventScroll:true }); } else { sel = [o]; judge(); } };
 draw();
 main.onclick = e => { const b = e.target.closest('button,[data-quit]'); if (!b) return; const d = b.dataset; if ('quit' in d) { if (location.hash === '#/practice') { e.preventDefault(); route(); } return; } if (d.o) choose(+d.o); if ('ok' in d) judge(); if ('skip' in d) { if (run.gen) run.qs[0] = GEN[run.gen](); else run.i++; showQ(); scrollTo(0, 0); } if ('next' in d) next(); };
 main.onchange = e => { const r = e.target.dataset.r; if (r) { a.r[r] = e.target.checked; $('#sc').textContent = num(wScore(q, a)); } };
 keyFn = e => { if (!obj || e.ctrlKey || e.metaKey || e.altKey || /INPUT|TEXTAREA/.test(e.target.tagName)) return; const k = e.key.toUpperCase(), o = '1234'.indexOf(k) >= 0 ? '1234'.indexOf(k) : 'ABCD'.indexOf(k); if (k.length === 1 && o >= 0) choose(o); };
}
let keyFn = null; document.addEventListener('keydown', e => keyFn && keyFn(e));

/* ---------- 实验室 ---------- */
function lab(arg) {
 const l = LABS.find(x => x.id === arg), got = id => S.tasks[id] || (S.tasks[id] = {});
 if (!l) { main.innerHTML = `<h1>实验室</h1><p class="lead">每个实验有三个小任务，做到了会自动打勾。</p><ul class="labs">${LABS.map(x => { const n = Object.keys(S.tasks[x.id] || {}).length; return `<li><a href="#/lab/${x.id}"><h2>${esc(x.t)}</h2><p>${esc(x.q)}</p><p class="tag">${n ? `<span class="${n === 3 ? 'ok' : 'hi'}">完成 ${n}/3</span>` : ''}第${x.kps[0][0]}章 ${esc(CHAPTERS[x.kps[0][0] - 1].short)}</p></a></li>`; }).join('')}</ul>`; return; }
 const nx = LABS[(LABS.indexOf(l) + 1) % LABS.length];
 main.innerHTML = `<p><a href="#/lab">全部实验</a></p><h1>${esc(l.t)}</h1><p class="lead">${esc(l.q)}</p><div class="tasks"><h2>任务</h2><ul>${l.tasks.map((t, i) => `<li data-task="${i}" class="${got(l.id)[i] ? 'ok' : ''}">${esc(t)}</li>`).join('')}</ul></div><div class="bench" id="bench"></div><details class="see"><summary>想明白了吗？看看原理</summary><p>${esc(l.see)}</p></details><h2>相关知识点</h2><div class="row">${l.kps.map(k => `<a class="btn sub" href="#/theory/${k}">${esc(KP[k].t)}</a>`).join('')}</div><p class="nextlab"><a href="#/lab/${nx.id}">下一个实验：${esc(nx.t)}</a></p>`;
 l.mount($('#bench'), i => { if (got(l.id)[i]) return; got(l.id)[i] = 1; save(); $(`[data-task="${i}"]`).classList.add('ok'); toast(Object.keys(got(l.id)).length === 3 ? '三个任务都完成了' : '完成一个任务'); });
}

/* ---------- 模拟考试 ---------- */
const SEC = [['single','单项选择题',1],['multi','多项选择题',2],['short','简答题',5],['calc','计算题',10],['apply','应用题',5],['essay','论述题',15]];
const CN = '一二三四五六'; let tick = null;
const itemQ = it => it.gen ? GEN.from(it.gen, it.id) : ALL[it.id];
function spread(type, n) { const by = {}; shuffle(QUIZ.filter(q => q.type === type)).forEach(q => (by[q.ch] = by[q.ch] || []).push(q)); const out = []; while (out.length < n) for (const c of shuffle(Object.keys(by))) if (by[c].length && out.length < n) out.push(by[c].pop()); return out.sort((a, b) => a.ch - b.ch); }
function makePaper(kind) {
 const pack = q => q.gen ? { id:q.id, gen:q.gen } : { id:q.id };
 if (kind === 'orig') return SEC.flatMap(([t]) => [...QUIZ, ...WRITTEN].filter(q => q.src === '原卷' && q.type === t)).map(pack);
 if (kind === 'quick') return [...spread('single', 10), ...spread('multi', 5)].map(pack);
 const w = (t, n) => shuffle(WRITTEN.filter(q => q.type === t)).slice(0, n);
 return [...spread('single', 10), ...spread('multi', 10), ...w('short', 4), ...shuffle(['neuron','conv','metrics']).slice(0, 2).map((g, i) => GEN[g]('gen' + i)), ...w('apply', 3), ...w('essay', 1)].map(pack);
}
const KIND = { orig:'原卷', rand:'随机卷', quick:'快速测' }, ptsOf = q => q.pts || (q.type === 'multi' ? 2 : 1);
function exam(arg) {
 if (arg === 'run' && S.exam) return examRun();
 let kind = 'orig', mins = 0;
 main.innerHTML = `<h1>模拟考试</h1>${S.exam ? `<div class="note"><p>你有一份没做完的${KIND[S.exam.kind]}。</p><div class="row"><a class="btn" href="#/exam/run">${S.exam.done ? '继续对答案' : '继续考试'}</a></div></div>` : ''}
 <fieldset class="papers"><legend>选一份卷子</legend>${[['orig','原卷','老师发的模拟试卷。30 题，100 分。'],['rand','随机卷','题型和分值与原卷相同，题目随机，计算题每次换数。30 题，100 分。'],['quick','快速测','10 道单选加 5 道多选，自动判分。15 题，20 分。']].map(([v, t, d]) => `<label><input type="radio" name="kind" value="${v}" ${v === kind ? 'checked' : ''}><span><b>${t}</b>${d}</span></label>`).join('')}</fieldset>
 <fieldset class="papers time"><legend>限时</legend>${[[0,'不限时'],[20,'20 分钟'],[60,'60 分钟'],[90,'90 分钟'],[120,'120 分钟']].map(([v, t]) => `<label><input type="radio" name="mins" value="${v}" ${v ? '' : 'checked'}><span><b>${t}</b></span></label>`).join('')}</fieldset>
 <p class="hint">多选题全部选对才得分，漏选不给分。选择题和计算结果自动判分，文字题对照参考答案和给分点自己打分。正式考试的时长和多选题给分办法，以老师说的为准。</p>
 <button type="button" class="btn" id="begin">${S.exam ? '放弃旧卷，开始新的' : '开始考试'}</button>
 ${S.hist.length ? `<h2>考过的成绩</h2><div class="scroll"><table class="data"><tr><th>日期</th><th>卷子</th><th>得分</th><th>用时</th></tr>${S.hist.slice(-10).reverse().map(h => `<tr><td>${esc(h.d)}</td><td>${KIND[h.k]}</td><td>${num(h.s)} / ${h.m}</td><td>${h.t} 分钟</td></tr>`).join('')}</table></div>` : ''}`;
 $('#begin').onclick = () => { if (S.exam && !S.exam.done && !confirm('旧卷的作答会被清除，确定开始新的吗？')) return; kind = $('[name=kind]:checked').value; mins = +$('[name=mins]:checked').value; S.exam = { kind, items:makePaper(kind), a:{}, t0:Date.now(), end:mins ? Date.now() + mins * 6e4 : 0, done:false }; save(); location.hash = '#/exam/run'; };
}
function examRun() {
 const E = S.exam, items = E.items.map(itemQ), rev = E.done, total = items.reduce((s, q) => s + ptsOf(q), 0);
 const A = i => E.a[i] || (E.a[i] = items[i].opts ? [] : newA());
 const answered = i => { const a = E.a[i]; return !!a && (items[i].opts ? a.length > 0 : [...Object.values(a.n), ...Object.values(a.t)].some(v => String(v).trim())); };
 const got = i => items[i].opts ? (isRight(items[i], A(i)) ? ptsOf(items[i]) : 0) : wScore(items[i], A(i));
 const sum = () => items.reduce((s, _, i) => s + got(i), 0);
 const secs = SEC.map(([t, n, p]) => [t, n, items.map((q, i) => [q, i]).filter(x => x[0].type === t), p]).filter(s => s[2].length);
 main.innerHTML = `<div class="paper"><div class="sheet"><div class="shin"><p class="clock" id="clock">${rev ? `<b id="sum">${num(sum())}</b> / ${total} 分` : E.end ? '' : '不限时'}</p><nav aria-label="答题卡" class="card">${items.map((q, i) => `<a href="#q${i}" data-j="${i}" aria-label="第 ${i + 1} 题">${i + 1}</a>`).join('')}</nav>${rev ? '<button type="button" class="btn" id="fin">保存成绩</button>' : '<button type="button" class="btn" id="sub">交卷</button>'}</div></div><div class="qs"><h1>${KIND[E.kind]}${rev ? '：对答案' : ''}</h1>${rev ? '<p class="lead">选择题和计算结果已经判好。请对照参考答案，给文字题的每个给分点打勾，总分会跟着变。</p>' : ''}
 ${secs.map(([t, n, qs, p], si) => `<section><h2>${CN[si]}、${n}（每题 ${p} 分，共 ${p * qs.length} 分）</h2>${qs.map(([q, i]) => `<article class="eq" id="q${i}" data-q="${i}"><p class="no">第 ${i + 1} 题${rev ? `<em>${num(got(i))}/${ptsOf(q)} 分</em>` : ''}</p>${q.opts ? `<div class="stem">${q.stem}</div><div data-w>${optHtml(q, A(i), rev ? 'review' : 'ask')}</div>${rev ? `<p class="why">${q.why} <a href="#/theory/${q.kp}">回看知识点</a></p>${fixHtml(q.fix)}` : ''}` : writtenHtml(q, A(i), rev)}</article>`).join('')}</section>`).join('')}</div></div>`;
 const mark = i => { const l = $(`[data-j="${i}"]`); l.className = rev ? (got(i) >= ptsOf(items[i]) ? 'right' : got(i) > 0 ? 'half' : 'wrong') : answered(i) ? 'on' : ''; }; items.forEach((_, i) => mark(i));
 const submit = auto => { const left = items.filter((_, i) => !answered(i)).length; if (!auto && !confirm(left ? `还有 ${left} 题没有作答，确定交卷吗？` : '确定交卷吗？')) return; E.done = true; E.t1 = Date.now(); items.forEach((q, i) => { if (q.opts) record(q, isRight(q, A(i))); }); save(); examRun(); scrollTo(0, 0); main.focus({ preventScroll:true }); if (auto) toast('时间到，已自动交卷'); };
 main.onclick = e => { const j = e.target.closest('[data-j]'); if (j) { e.preventDefault(); document.getElementById('q' + j.dataset.j).scrollIntoView({ block:'start' }); return; }
  const o = e.target.closest('[data-o]'); if (o && !rev) { const i = +o.closest('[data-q]').dataset.q, v = +o.dataset.o, q = items[i]; E.a[i] = q.type === 'multi' ? (A(i).includes(v) ? A(i).filter(x => x !== v) : [...A(i), v].sort()) : [v]; save(); mark(i); $$('.opt', o.closest('[data-w]')).forEach((b, k) => { const s = E.a[i].includes(k); b.classList.toggle('sel', s); b.setAttribute('aria-pressed', s); }); }
  if (e.target.id === 'sub') submit(); if (e.target.id === 'fin') { items.forEach((q, i) => { if (!q.opts) record(q, got(i) >= q.pts * .6); }); S.hist.push({ d:new Date().toLocaleDateString('zh-CN'), k:E.kind, s:sum(), m:total, t:Math.max(1, Math.round((E.t1 - E.t0) / 6e4)) }); S.exam = null; save(); toast('成绩已保存'); location.hash = '#/exam'; } };
 main.oninput = e => { const q = e.target.closest('[data-q]'); if (!q) return; const i = +q.dataset.q, a = A(i); if (e.target.dataset.r) { a.r[e.target.dataset.r] = e.target.checked; $('#sum').textContent = num(sum()); $('.no em', q).textContent = `${num(got(i))}/${ptsOf(items[i])} 分`; } else if (!rev) collect(q, a); save(); mark(i); };
 if (!rev && E.end) { const t = () => { const s = Math.round((E.end - Date.now()) / 1000); if (s <= 0) { clearInterval(tick); return submit(true); } $('#clock').textContent = `剩余 ${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}`; }; tick = setInterval(t, 1000); t(); } else clearInterval(tick);
}

/* ---------- 路由 ---------- */
let last = null;
function route() {
 clearInterval(tick); main.onclick = main.onchange = main.oninput = null; keyFn = null;
 const [, a = '', b] = location.hash.split('/'), pg = { theory, practice, lab, exam }[a];
 document.querySelectorAll('[data-nav]').forEach(n => n.dataset.nav === a ? n.setAttribute('aria-current', 'page') : n.removeAttribute('aria-current'));
 main.className = 'p-' + (pg ? a : 'home');
 const target = pg ? pg(b && decodeURIComponent(b)) : home();
 const h = $('h1'); document.title = (pg && h ? h.textContent + '｜' : '') + 'AI 试验田';
 if (target) target.scrollIntoView(); else scrollTo(0, 0);
 if (last !== null) main.focus({ preventScroll:true }); last = a;
}
addEventListener('hashchange', () => { if (location.hash === '#main') { main.focus(); return; } route(); });
document.querySelector('.skip').onclick = e => { e.preventDefault(); main.focus(); };
document.getElementById('wipe').onclick = () => { if (confirm('发芽、成熟、错题和考试成绩都会清空，确定吗？')) { S = blank(); save(); location.hash = '#/'; route(); toast('进度已清空'); } };
route(); if (memOnly) toast('浏览器禁止保存数据，关闭页面后进度会丢失');
})();
