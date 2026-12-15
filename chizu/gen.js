/* 地図の問題づくり：地点を選ぶ（ア〜エ）／地図で名前を答える／航路を答える */
const T={
 where:{name:'地点を選ぶ（ア〜エ）',desc:'説明にあてはまる地点は？',ic:'点'},
 what:{name:'地図で名前を答える',desc:'★の都市・地点は？',ic:'★'},
 route:{name:'航路・経路を答える',desc:'太い線は、何の航路・旅・遠征？',ic:'航'}
};
const Q=[];
const LB='アイウエ';
const rng=s=>()=>(s=(s*1664525+1013904223)%4294967296)/4294967296;
const sperm=(a,seed)=>{const r=rng(seed*7919+13),b=a.slice();for(let i=b.length-1;i>0;i--){const j=r()*(i+1)|0;[b[i],b[j]]=[b[j],b[i]]}return b};
const dist=(a,b)=>Math.hypot(a[0]-b[0],a[1]-b[1]);
const svgMap=(v,items,routes)=>{const m=MAPS[v];
 /* スタイルシートが古くても表示できるよう、色などは属性でも指定しておく */
 let s=`<svg class="map" viewBox="0 0 ${m.w} ${m.h}" style="width:100%;height:auto;display:block" role="img" aria-label="地図"><rect class="sea" width="${m.w}" height="${m.h}" fill="#dce9f3"/><path class="land" fill="#ffffff" stroke="#8a8a8a" stroke-width=".5" d="${m.land}"/><path class="bd" fill="none" stroke="#c8c8c8" stroke-width=".5" stroke-dasharray="2 2" d="${m.bd}"/>`;
 (routes||[]).forEach(r=>{const col=r.on?'#7a5c2e':'#888888';
  r.segs.forEach(sg=>{const d=sg.map((p,i)=>(i?'L':'M')+p[0]+' '+p[1]).join('');s+=`<path class="rt${r.on?' on':''}" fill="none" stroke="${col}" stroke-width="${r.on?3.2:1.6}" ${r.on?'':'stroke-dasharray="4 3" opacity=".5"'} d="${d}"/>`});
  const a0=r.segs[0][0],sl=r.segs[r.segs.length-1],b0=sl[sl.length-1];
  if(r.on){s+=`<circle class="st" fill="#7a5c2e" stroke="#fff" cx="${a0[0]}" cy="${a0[1]}" r="4"/><circle class="st" fill="#7a5c2e" stroke="#fff" cx="${b0[0]}" cy="${b0[1]}" r="4"/>`}
  if(r.name){const left=b0[0]>MAPS[v].w-90||b0[0]>MAPS[v].w/2;s+=`<text class="nm" fill="#2a2118" font-size="11" font-weight="700" x="${b0[0]+(left?-8:8)}" y="${b0[1]-8}" text-anchor="${left?'end':'start'}">${r.name}</text>`}});
 (items||[]).forEach(it=>{const x=it.xy[0],y=it.xy[1],left=x>m.w-90;
  if(it.star)s+=`<text class="star" fill="#d4380d" font-size="22" x="${x}" y="${y+7}" text-anchor="middle">★</text>`;
  else s+=`<circle class="mk${it.ok?' ok':''}" fill="${it.ok?'#1d8656':'#7a5c2e'}" stroke="#fff" stroke-width="1.5" cx="${x}" cy="${y}" r="10"/><text class="ml" fill="#fff" font-size="12" font-weight="800" text-anchor="middle" x="${x}" y="${y+4}">${it.label}</text>`;
  if(it.name)s+=`<text class="nm" fill="#2a2118" font-size="11" font-weight="700" x="${x+(left?-14:14)}" y="${y+4}" text-anchor="${left?'end':'start'}">${it.name}</text>`});
 return s+'</svg>'};
/* ① 地点を選ぶ（出来事・説明 → 地図のア〜エ） */
PLACES.forEach((pl,i)=>{
 const same=PLACES.filter(o=>o!==pl&&o.v===pl.v);
 let pick=[];for(const th of [36,28,20]){pick=[];for(const o of sperm(same,i+1)){if(dist(o.xy,pl.xy)>=th&&pick.every(q=>dist(q.xy,o.xy)>=th))pick.push(o);if(pick.length===3)break}if(pick.length===3)break}
 if(pick.length<3)return;
 const four=sperm([pl,...pick],i+101),lab=four.map((o,k)=>({o,label:LB[k]}));
 const ans=lab.find(x=>x.o===pl).label;
 Q.push({id:'w'+i,t:'where',f:pl.v,fixed:true,o:LB.split(''),a:ans,d:LB.split('').filter(x=>x!==ans),
  p:`<div class="sub">【${VIEWS[pl.v]}】次の説明にあてはまる地点を、地図のア〜エから選ぼう。</div><div class="ex">${pl.d}</div>`,
  pf:svgMap(pl.v,lab.map(x=>({xy:x.o.xy,label:x.label}))),
  x:Object.fromEntries(lab.filter(x=>x.o!==pl).map(x=>[x.label,`「${x.label}」は<b>${x.o.n}</b>です（${x.o.d}）。`])),
  fig:svgMap(pl.v,lab.map(x=>({xy:x.o.xy,label:x.label,ok:x.o===pl,name:x.o.n}))),
  why:`<b>${pl.n}</b>：${pl.d}（地図の「${ans}」）`});
});
/* ② 地図で名前を答える（★ → 名前） */
PLACES.forEach((pl,i)=>{
 const same=PLACES.filter(o=>o!==pl&&o.v===pl.v);if(same.length<3)return;
 const d=sperm(same,i+501).slice(0,3);
 Q.push({id:'n'+i,t:'what',f:pl.v,a:pl.n,d:d.map(o=>o.n),
  p:`<div class="sub">【${VIEWS[pl.v]}】地図の★の地点（都市）は？</div>`,pf:svgMap(pl.v,[{xy:pl.xy,star:1}]),
  x:Object.fromEntries(d.map(o=>[o.n,`<b>${o.n}</b>は、${o.d}。地図では別の場所にあります。`])),
  fig:svgMap(pl.v,[{xy:pl.xy,star:1,name:pl.n}]),why:`<b>${pl.n}</b>：${pl.d}`});
});
/* ③ 航路・経路を答える（航海・旅・遠征） */
ROUTES.forEach((r,i)=>{
 const sameV=ROUTES.filter(q=>q!==r&&q.v===r.v),sameG=ROUTES.filter(q=>q!==r&&q.g===r.g&&q.v!==r.v),rest=ROUTES.filter(q=>q!==r&&q.v!==r.v&&q.g!==r.g);
 const d=uniq([...sperm(sameV,i+3),...sperm(sameG,i+5),...sperm(rest,i+7)].map(q=>q.n)).slice(0,3);
 const inView=ROUTES.filter(q=>q.v===r.v);
 Q.push({id:'r'+i,t:'route',f:'route',a:r.n,d,
  p:`<div class="sub">【${VIEWS[r.v]}】地図の太い線は、歴史上の有名な航路・旅・遠征の経路です。何の経路でしょう？</div>`,
  pf:svgMap(r.v,[],inView.map(q=>({segs:q.segs,on:q===r}))),
  x:Object.fromEntries(d.map(n=>{const q=ROUTES.find(z=>z.n===n);return [n,`これは<b>${n}</b>の経路です（${q.d}）。`]})),
  fig:svgMap(r.v,[],inView.map(q=>({segs:q.segs,on:q===r,name:q===r?q.n:''}))),why:`<b>${r.n}</b>：${r.d}`});
});
const tl=()=>[...Object.keys(VIEWS).filter(v=>['med','wasia','india','easia'].includes(v)).map(v=>({t:VIEWS[v]+PLACES.filter(p=>p.v===v).map(p=>p.n+p.d).join(''),
 h:`<div class="wh"><b>${VIEWS[v]}</b><span class="obj">地点の一覧</span></div><div class="wm">${PLACES.filter(p=>p.v===v).map(p=>`<span><b>${p.n}</b>　${p.d}</span>`).join('')}</div>`})),{t:'航路・経路'+ROUTES.map(r=>r.n+r.d).join(''),h:`<div class="wh"><b>航路・経路</b><span class="obj">${ROUTES.length}本</span></div><div class="wm">${ROUTES.map(r=>`<span><b>${r.n}</b>　${r.d}</span>`).join('')}</div>`}];
