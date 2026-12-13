/* 地図の問題づくり：地点を選ぶ（ア〜エ）／地図で名前を答える／航路を答える */
const T={
 where:{name:'地点を選ぶ（ア〜エ）',desc:'説明にあてはまる地点は？',ic:'点'},
 what:{name:'地図で名前を答える',desc:'★の都市・地点は？',ic:'★'},
 route:{name:'航路を答える',desc:'太線の航路を進んだ航海者は？',ic:'航'}
};
const Q=[];
const LB='アイウエ';
const rng=s=>()=>(s=(s*1664525+1013904223)%4294967296)/4294967296;
const sperm=(a,seed)=>{const r=rng(seed*7919+13),b=a.slice();for(let i=b.length-1;i>0;i--){const j=r()*(i+1)|0;[b[i],b[j]]=[b[j],b[i]]}return b};
const dist=(a,b)=>Math.hypot(a[0]-b[0],a[1]-b[1]);
const svgMap=(v,items,routes)=>{const m=MAPS[v];
 /* スタイルシートが古くても表示できるよう、色などは属性でも指定しておく */
 let s=`<svg class="map" viewBox="0 0 ${m.w} ${m.h}" style="width:100%;height:auto;display:block" role="img" aria-label="地図"><rect class="sea" width="${m.w}" height="${m.h}" fill="#dce9f3"/><path class="land" fill="#ffffff" stroke="#8a8a8a" stroke-width=".5" d="${m.land}"/><path class="bd" fill="none" stroke="#c8c8c8" stroke-width=".5" stroke-dasharray="2 2" d="${m.bd}"/>`;
 (routes||[]).forEach(r=>{const d=r.pts.map((p,i)=>(i?'L':'M')+p[0]+' '+p[1]).join('');s+=`<path class="rt${r.on?' on':''}" fill="none" stroke="${r.on?'#7a5c2e':'#888888'}" stroke-width="${r.on?3.2:1.6}" ${r.on?'':'stroke-dasharray="4 3" opacity=".5"'} d="${d}"/>`;
  if(r.on){const a=r.pts[0],b=r.pts[r.pts.length-1];s+=`<circle class="st" fill="#7a5c2e" stroke="#fff" cx="${a[0]}" cy="${a[1]}" r="4"/><circle class="st" fill="#7a5c2e" stroke="#fff" cx="${b[0]}" cy="${b[1]}" r="4"/>`}
  if(r.name){const b=r.pts[r.pts.length-1];s+=`<text class="nm" fill="#2a2118" font-size="11" font-weight="700" x="${b[0]-8}" y="${b[1]-8}" text-anchor="end">${r.name}</text>`}});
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
/* ③ 航路を答える */
ROUTES.forEach((r,i)=>{
 const all=ROUTES.map((q,k)=>({pts:q.pts,on:k===i})),others=ROUTES.filter(q=>q!==r).map(q=>q.n);
 const d=[...others,'マゼラン'];
 Q.push({id:'r'+i,t:'route',f:'world',a:r.n,d,
  p:`<div class="sub">【世界（航路）】地図の太い線は、ある航海者の航路を示している。航海者は？</div>`,pf:svgMap('world',[],all),
  x:{...Object.fromEntries(ROUTES.filter(q=>q!==r).map(q=>[q.n,`これは<b>${q.n}</b>の航路です（${q.d}）。`])),'マゼラン':'<b>マゼラン</b>一行は、1519〜22年に、南アメリカ南端をまわって太平洋を横断し、世界周航を達成しました。'},
  fig:svgMap('world',[],ROUTES.map((q,k)=>({pts:q.pts,on:k===i,name:k===i?q.n:''}))),why:`<b>${r.n}</b>：${r.d}`});
});
const tl=()=>Object.keys(VIEWS).filter(v=>v!=='world').map(v=>({t:VIEWS[v]+PLACES.filter(p=>p.v===v).map(p=>p.n+p.d).join(''),
 h:`<div class="wh"><b>${VIEWS[v]}</b><span class="obj">地点の一覧</span></div><div class="wm">${PLACES.filter(p=>p.v===v).map(p=>`<span><b>${p.n}</b>　${p.d}</span>`).join('')}</div>`}));
