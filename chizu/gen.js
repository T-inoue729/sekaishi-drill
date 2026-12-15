/* 地図の問題づくり：地点を選ぶ（ア〜エ）／地図で名前を答える／航路を答える */
const T={
 where:{name:'地点を選ぶ（ア〜エ）',desc:'説明にあてはまる地点は？',ic:'点'},
 what:{name:'地図で名前を答える',desc:'★の都市・地点は？',ic:'★'},
 route:{name:'航路・経路を答える',desc:'太い線は、何の航路・旅・遠征？',ic:'航'},
 end:{name:'終点を答える',desc:'太い線の終点（▶）は？',ic:'終'}
};
const Q=[];
const LB='アイウエ';
const rng=s=>()=>(s=(s*1664525+1013904223)%4294967296)/4294967296;
const sperm=(a,seed)=>{const r=rng(seed*7919+13),b=a.slice();for(let i=b.length-1;i>0;i--){const j=r()*(i+1)|0;[b[i],b[j]]=[b[j],b[i]]}return b};
const dist=(a,b)=>Math.hypot(a[0]-b[0],a[1]-b[1]);
const arrow=(x,y,ang,sc,col)=>`<path d="M-3.4 -3.6L5 0L-3.4 3.6Z" transform="translate(${x.toFixed(1)} ${y.toFixed(1)}) rotate(${ang.toFixed(0)}) scale(${sc})" fill="${col}" stroke="#fff" stroke-width=".7"/>`;
const walk=(sg,step)=>{const o=[];let acc=step/2;for(let i=0;i<sg.length-1;i++){const a=sg[i],b=sg[i+1],L=Math.hypot(b[0]-a[0],b[1]-a[1]);if(!L)continue;const ang=Math.atan2(b[1]-a[1],b[0]-a[0])*180/Math.PI;let t=acc;while(t<L){o.push([a[0]+(b[0]-a[0])*t/L,a[1]+(b[1]-a[1])*t/L,ang]);t+=step}acc=t-L}return o};
const svgMap=(v,items,routes,legend)=>{const m=MAPS[v];
 /* スタイルシートが古くても表示できるよう、色などは属性でも指定しておく */
 let s=`<svg class="map" viewBox="0 0 ${m.w} ${m.h}" style="width:100%;height:auto;display:block" role="img" aria-label="地図"><rect class="sea" width="${m.w}" height="${m.h}" fill="#dce9f3"/><path class="land" fill="#ffffff" stroke="#8a8a8a" stroke-width=".5" d="${m.land}"/><path class="bd" fill="none" stroke="#c8c8c8" stroke-width=".5" stroke-dasharray="2 2" d="${m.bd}"/>`;
 (routes||[]).forEach(r=>{const col=r.on?'#7a5c2e':r.cmp?'#2f6fb0':'#888888';
  r.segs.forEach(sg=>{const d=sg.map((p,i)=>(i?'L':'M')+p[0]+' '+p[1]).join('');s+=`<path class="rt${r.on?' on':''}" fill="none" stroke="${col}" stroke-width="${r.on?3.2:r.cmp?2.4:1.6}" ${r.on?'':r.cmp?'stroke-dasharray="6 3"':'stroke-dasharray="4 3" opacity=".5"'} d="${d}"/>`});
  const a0=r.segs[0][0],sl=r.segs[r.segs.length-1],b0=sl[sl.length-1],loop=Math.hypot(a0[0]-b0[0],a0[1]-b0[1])<8;
  if(r.on){/* 進む向きの矢印、始点（●）、終点（▶） */
   r.segs.forEach(sg=>walk(sg,64).forEach(q=>{s+=arrow(q[0],q[1],q[2],1,'#7a5c2e')}));
   s+=`<circle class="st" fill="#7a5c2e" stroke="#fff" stroke-width="1.5" cx="${a0[0]}" cy="${a0[1]}" r="5"/>`;
   if(!loop){const pv=sl[sl.length-2]||a0;s+=arrow(b0[0],b0[1],Math.atan2(b0[1]-pv[1],b0[0]-pv[0])*180/Math.PI,2.2,'#c0392b')}}
  (r.wp||[]).forEach((w,wi,wa)=>{const last=wi===wa.length-1&&wa.length>2,lf=w[1]>m.w-75||last,dy=(w[2]<16||last)?14:(wi%2?13:-5);s+=`<circle fill="#fff" stroke="#7a5c2e" stroke-width="1.4" cx="${w[1]}" cy="${w[2]}" r="3"/><text fill="#2a2118" stroke="#fff" stroke-width="2.6" paint-order="stroke" font-size="9.5" font-weight="700" x="${w[1]+(lf?-6:6)}" y="${w[2]+dy}" text-anchor="${lf?'end':'start'}">${w[0]}</text>`});
  if(r.cmp&&r.name){const on=(routes||[]).find(q=>q.on),pts=r.segs.flatMap(sg=>walk(sg,6)).map(q=>[q[0],q[1]]).filter(q=>q[0]>30&&q[0]<m.w-30&&q[1]>12&&q[1]<m.h-26),ref=on?on.segs.flatMap(sg=>walk(sg,6)):[],wps=on&&on.wp||[],pts2=pts.filter(q=>!wps.some(w=>Math.hypot(q[0]-w[1],q[1]-w[2])<34));
   let bp=pts[0]||b0,bd=-1;(pts2.length?pts2:pts).forEach(p=>{const dm=ref.length?Math.min(...ref.map(q=>Math.hypot(p[0]-q[0],p[1]-q[1]))):0;if(dm>bd){bd=dm;bp=p}});
   if(bd>=18)s+=`<text class="nm" fill="#2f6fb0" stroke="#fff" stroke-width="2.6" paint-order="stroke" font-size="11" font-weight="700" x="${bp[0]}" y="${bp[1]-7}" text-anchor="middle">${r.name}</text>`}
  else if(r.name){const left=b0[0]>MAPS[v].w-90||b0[0]>MAPS[v].w/2;s+=`<text class="nm" fill="${r.cmp?'#2f6fb0':'#2a2118'}" stroke="#fff" stroke-width="2.6" paint-order="stroke" font-size="11" font-weight="700" x="${b0[0]+(left?-8:8)}" y="${b0[1]-(r.cmp?-16:8)}" text-anchor="${left?'end':'start'}">${r.name}</text>`}});
 (items||[]).forEach(it=>{const x=it.xy[0],y=it.xy[1],left=x>m.w-90;
  if(it.star)s+=`<text class="star" fill="#d4380d" font-size="22" x="${x}" y="${y+7}" text-anchor="middle">★</text>`;
  else s+=`<circle class="mk${it.ok?' ok':''}" fill="${it.ok?'#1d8656':'#7a5c2e'}" stroke="#fff" stroke-width="1.5" cx="${x}" cy="${y}" r="10"/><text class="ml" fill="#fff" font-size="12" font-weight="800" text-anchor="middle" x="${x}" y="${y+4}">${it.label}</text>`;
  if(it.name)s+=`<text class="nm" fill="#2a2118" font-size="11" font-weight="700" x="${x+(left?-14:14)}" y="${y+4}" text-anchor="${left?'end':'start'}">${it.name}</text>`});
 if(legend){const LL=String(legend).split('\n');LL.forEach((t,i)=>{s+=`<text fill="#2a2118" stroke="#fff" stroke-width="3" paint-order="stroke" font-size="10" font-weight="700" x="6" y="${m.h-7-(LL.length-1-i)*12}">${t}</text>`})}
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
/* ③ 航路・経路を答える（航海・旅・遠征）／④ 終点を答える。線が重なる航路は「まぎらわしい組」として、選択肢に入れ、答え合わせで2本を並べて見せる */
const samp=r=>r.segs.flatMap(sg=>{const o=[];for(let i=0;i<sg.length-1;i++){const a=sg[i],b=sg[i+1],n=Math.max(1,Math.round(dist(a,b)/4));for(let j=0;j<=n;j++)o.push([a[0]+(b[0]-a[0])*j/n,a[1]+(b[1]-a[1])*j/n])}return o});
const ovl=(a,b)=>{const A=samp(a),P=samp(b);return A.filter(p=>P.some(q=>dist(p,q)<=7)).length/A.length};
const partnerOf=r=>{let best=null,bs=.3;ROUTES.forEach(q=>{if(q===r||q.v!==r.v)return;const s=Math.max(ovl(r,q),ovl(q,r));if(s>bs){bs=s;best=q}});return best};
const LEG='●＝始点　▶＝終点　矢印＝進む向き';
ROUTES.forEach((r,i)=>{
 const pt=partnerOf(r),sameV=ROUTES.filter(q=>q!==r&&q.v===r.v),sameG=ROUTES.filter(q=>q!==r&&q.g===r.g&&q.v!==r.v),rest=ROUTES.filter(q=>q!==r&&q.v!==r.v&&q.g!==r.g);
 const d=uniq([...(pt?[pt]:[]),...sperm(sameV,i+3),...sperm(sameG,i+5),...sperm(rest,i+7)].map(q=>q.n)).slice(0,3);
 const inView=ROUTES.filter(q=>q.v===r.v);
 Q.push({id:'r'+i,t:'route',f:'route',a:r.n,d,
  p:`<div class="sub">【${VIEWS[r.v]}】地図の太い線は、歴史上の有名な航路・旅・遠征の経路です。何の経路でしょう？${pt?'<br>※ほかの経路と線が重なっています。始点・終点・向きに注目しよう。':''}</div>`,
  pf:svgMap(r.v,[],inView.map(q=>({segs:q.segs,on:q===r})),LEG),
  x:Object.fromEntries(d.map(n=>{const q=ROUTES.find(z=>z.n===n);return [n,`これは<b>${n}</b>の経路です（${q.d}）。<br>見分け：${q.k}`]})),
  fig:svgMap(r.v,[],[...inView.filter(q=>q!==r&&q!==pt).map(q=>({segs:q.segs})),...(pt?[{segs:pt.segs,cmp:1,name:pt.n}]:[]),{segs:r.segs,on:true,wp:r.w}],pt?`実線＝${r.n}（正解）\n点線＝${pt.n}（まぎらわしい経路）`:LEG),
  why:`<b>${r.n}</b>：${r.d}<br>見分けのポイント：${r.k}`});
});
ROUTES.forEach((r,i)=>{if(!r.e)return;
 const pt=partnerOf(r),others=ROUTES.filter(q=>q!==r&&q.e&&q.e!==r.e),inView=ROUTES.filter(q=>q.v===r.v);
 const d=uniq([...(pt&&pt.e?[pt]:[]),...sperm(others.filter(q=>q.v===r.v),i+11),...sperm(others,i+13)].map(q=>q.e)).filter(e=>e!==r.e).slice(0,3);
 if(d.length<3)return;
 Q.push({id:'e'+i,t:'end',f:'route',a:r.e,d,
  p:`<div class="sub">【${VIEWS[r.v]}】地図の太い線の終点（▶）にあたる地名は？${pt?'<br>※ほかの経路と線が重なっています。向きと終点に注目しよう。':''}</div>`,
  pf:svgMap(r.v,[],inView.map(q=>({segs:q.segs,on:q===r})),LEG),
  x:Object.fromEntries(d.map(e=>{const q=ROUTES.find(z=>z.e===e);return [e,`<b>${e}</b>は、<b>${q.n}</b>の終点です。この地図の線は、別の場所で終わっています。`]})),
  fig:svgMap(r.v,[],[...inView.filter(q=>q!==r&&q!==pt).map(q=>({segs:q.segs})),...(pt?[{segs:pt.segs,cmp:1,name:pt.n}]:[]),{segs:r.segs,on:true,wp:r.w}],pt?`実線＝${r.n}（正解）\n点線＝${pt.n}（まぎらわしい経路）`:LEG),
  why:`<b>${r.n}</b>の終点は<b>${r.e}</b>。${r.k}`});
});
const tl=()=>[...Object.keys(VIEWS).filter(v=>['med','wasia','india','easia'].includes(v)).map(v=>({t:VIEWS[v]+PLACES.filter(p=>p.v===v).map(p=>p.n+p.d).join(''),
 h:`<div class="wh"><b>${VIEWS[v]}</b><span class="obj">地点の一覧</span></div><div class="wm">${PLACES.filter(p=>p.v===v).map(p=>`<span><b>${p.n}</b>　${p.d}</span>`).join('')}</div>`})),{t:'航路・経路'+ROUTES.map(r=>r.n+r.d+r.k).join(''),h:`<div class="wh"><b>航路・経路</b><span class="obj">${ROUTES.length}本</span></div><div class="wm">${ROUTES.map(r=>`<span><b>${r.n}</b>　${r.d}<br>見分け：${r.k}</span>`).join('')}</div>`}];
