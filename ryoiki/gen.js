/* 領域図・国名・首都の問題づくり */
const T={
 extent:{name:'領域図を答える',desc:'色の範囲を支配した国は？',ic:'域'},
 capital:{name:'都の位置を選ぶ',desc:'この国の都は、ア〜エのどれ？',ic:'都'},
 colony:{name:'アフリカ分割（1914年ごろ）',desc:'この地域を植民地とした国は？',ic:'植'},
 bloc:{name:'冷戦期の陣営',desc:'この国が属した陣営は？',ic:'陣'},
 country:{name:'国名を答える',desc:'色をつけた国（現在）の名前は？',ic:'国'},
 cap:{name:'首都を答える',desc:'この国の首都は？',ic:'首'}
};
const Q=[];
const LB='アイウエ';
const rng=s=>()=>(s=(s*1664525+1013904223)%4294967296)/4294967296;
const sperm=(a,seed)=>{const r=rng(seed*7919+13),b=a.slice();for(let i=b.length-1;i>0;i--){const j=r()*(i+1)|0;[b[i],b[j]]=[b[j],b[i]]}return b};
const dist=(a,b)=>Math.hypot(a[0]-b[0],a[1]-b[1]);
let uid=0;
const ERA_OF={'アケメネス朝':'古代','アレクサンドロス帝国':'古代','ローマ帝国':'古代','漢（前漢）':'古代','フランク王国':'中世','ウマイヤ朝':'中世','アッバース朝':'中世','唐':'中世','モンゴル帝国':'中世','オスマン帝国':'近世','ムガル帝国':'近世','清':'近世'};
const svg=(v,o)=>{o=o||{};const m=MAPS[v],id='rc'+(uid++);
 /* スタイルシートが古くても表示できるよう、色などは属性でも指定しておく */
 let s=`<svg class="map" viewBox="0 0 ${m.w} ${m.h}" style="width:100%;height:auto;display:block" role="img" aria-label="地図"><rect class="sea" width="${m.w}" height="${m.h}" fill="#dce9f3"/><defs><clipPath id="${id}"><path d="${m.land}"/></clipPath></defs><path class="land" fill="#ffffff" stroke="#8a8a8a" stroke-width=".5" d="${m.land}"/>`;
 if(m.bd)s+=`<path class="bd" fill="none" stroke="#c8c8c8" stroke-width=".5" stroke-dasharray="2 2" d="${m.bd}"/>`;
 if(o.poly)s+=`<path class="emp" fill="#3b5b8c" fill-opacity=".45" stroke="#3b5b8c" stroke-width="1.2" clip-path="url(#${id})" d="${o.poly}"/>`;
 if(o.hl)s+=`<path class="hl" fill="#3b5b8c" fill-opacity=".55" stroke="#3b5b8c" stroke-width="1.4" d="${o.hl}"/>`;
 (o.marks||[]).forEach(it=>{const x=it.xy[0],y=it.xy[1],left=x>m.w-90;
  s+=`<circle class="mk${it.ok?' ok':''}" fill="${it.ok?'#1d8656':'#3b5b8c'}" stroke="#fff" stroke-width="1.5" cx="${x}" cy="${y}" r="10"/><text class="ml" fill="#fff" font-size="12" font-weight="800" text-anchor="middle" x="${x}" y="${y+4}">${it.label}</text>`;
  if(it.name)s+=`<text class="nm" fill="#2a2118" font-size="11" font-weight="700" x="${x+(left?-14:14)}" y="${y+4}" text-anchor="${left?'end':'start'}">${it.name}</text>`});
 (o.dots||[]).forEach(it=>{const x=it.xy[0],y=it.xy[1],left=x>m.w-90;s+=`<circle class="st" fill="#3b5b8c" stroke="#fff" cx="${x}" cy="${y}" r="4.5"/><text class="nm" fill="#2a2118" font-size="11" font-weight="700" x="${x+(left?-8:8)}" y="${y-6}" text-anchor="${left?'end':'start'}">${it.name}</text>`});
 return s+'</svg>'};
/* ① 領域図 → 国名 ／ ② 領域図 → 都の位置 */
EMP.forEach((e,i)=>{const era=ERA_OF[e.n]||'古代';
 const others=EMP.filter(o=>o!==e),same=others.filter(o=>o.v===e.v);
 const pool=[...sperm(same,i+3),...sperm(others.filter(o=>o.v!==e.v),i+5)].slice(0,3);
 Q.push({id:'x'+i,t:'extent',f:era,a:e.n,d:pool.map(o=>o.n),
  p:`<div class="sub">【${VNAME[e.v]}】地図の色の部分は、ある国の最大版図（またはそれに近い時期）のおおよその範囲です。どの国でしょう？</div>`,pf:svg(e.v,{poly:e.poly}),
  x:Object.fromEntries(pool.map(o=>[o.n,`<b>${o.n}</b>（${o.t}）：${o.d}　→ 色の部分とは、範囲がちがいます。`])),
  fig:svg(e.v,{poly:e.poly,dots:e.cap?[{xy:e.cap.xy,name:e.cap.n}]:[]}),why:`<b>${e.n}</b>（${e.t}）：${e.d}`});
 if(!e.cap)return;
 const cs=CITYS.filter(c=>c[0]===e.v&&c[1]!==e.cap.n&&!e.alt.includes(c[1])).map(c=>({n:c[1],xy:[c[2],c[3]]}));
 let pick=[];for(const th of [34,26,18]){pick=[];for(const c of sperm(cs,i+7)){if(dist(c.xy,e.cap.xy)>=th&&pick.every(q=>dist(q.xy,c.xy)>=th))pick.push(c);if(pick.length===3)break}if(pick.length===3)break}
 if(pick.length<3)return;
 const four=sperm([{n:e.cap.n,xy:e.cap.xy},...pick],i+31),lab=four.map((c,k)=>({c,label:LB[k]})),ans=lab.find(x=>x.c.n===e.cap.n).label;
 Q.push({id:'k'+i,t:'capital',f:era,fixed:true,o:LB.split(''),a:ans,d:LB.split('').filter(x=>x!==ans),
  p:`<div class="sub">【${e.n}｜${e.t}】色の部分は、この国の範囲です。この国の都は、地図のア〜エのどれでしょう？</div>`,
  pf:svg(e.v,{poly:e.poly,marks:lab.map(x=>({xy:x.c.xy,label:x.label}))}),
  x:Object.fromEntries(lab.filter(x=>x.c.n!==e.cap.n).map(x=>[x.label,`「${x.label}」は<b>${x.c.n}</b>です。${e.n}の都ではありません。`])),
  fig:svg(e.v,{poly:e.poly,marks:lab.map(x=>({xy:x.c.xy,label:x.label,ok:x.c.n===e.cap.n,name:x.c.n}))}),
  why:`<b>${e.n}</b>の都は、<b>${e.cap.n}</b>（地図の「${ans}」）です。`});
});
/* ③ アフリカ分割（1914年ごろ）：植民地とした国 */
const CNOTE={'エジプト':'注：1914年にイギリスの保護国となりました（実質は、1882年からイギリスが占領していました）。','スーダン':'注：イギリスとエジプトの共同統治という形でしたが、実質はイギリスの支配でした。'};
const COLS=['イギリス','フランス','ドイツ','イタリア','ポルトガル','ベルギー','独立を保った'];
const colEx=p=>COL.filter(c=>c[2]===p).map(c=>c[1]).slice(0,4).join('・');
COL.forEach((c,i)=>{const d=sperm(COLS.filter(x=>x!==c[2]),i+9).slice(0,3);
 Q.push({id:'c'+i,t:'colony',f:'近代',a:c[2],d,
  p:`<div class="sub">【アフリカ（1914年ごろ）】地図で色をつけた地域（現在の国の範囲）は、第一次世界大戦のころ、どの国の植民地でしたか。</div>`,
  pf:svg('afr',{hl:CP[c[0]].afr}),
  x:Object.fromEntries(d.map(p=>[p,p==='独立を保った'?'独立を保ったのは、エチオピアとリベリアだけです。':`<b>${p}</b>の植民地は、${colEx(p)}などです。`])),
  fig:svg('afr',{hl:CP[c[0]].afr}),why:`<b>${c[1]}</b>（現在の国名）は、<b>${c[2]}</b>${c[2]==='独立を保った'?'':'の植民地（保護国）'}でした。${CNOTE[c[1]]?'<br>'+CNOTE[c[1]]:''}`});
});
/* ④ 冷戦期のヨーロッパ：陣営 */
const BN={west:'西側（NATOなど）',east:'東側（ワルシャワ条約機構など）',neutral:'中立・非同盟'},BK=['west','east','neutral'];
BLOC.forEach((c,i)=>{const ex=b=>BLOC.filter(x=>x[2]===b).map(x=>x[1]).slice(0,4).join('・');
 Q.push({id:'b'+i,t:'bloc',f:'現代',fixed:true,o:BK.map(k=>BN[k]),a:BN[c[2]],d:BK.filter(k=>k!==c[2]).map(k=>BN[k]),
  p:`<div class="sub">【ヨーロッパ（冷戦期）】地図で色をつけた国は、冷戦期に、どの陣営に属していましたか。</div>`,
  pf:svg('eur',{hl:CP[c[0]].eur}),
  x:Object.fromEntries(BK.filter(k=>k!==c[2]).map(k=>[BN[k],`<b>${BN[k]}</b>には、${ex(k)}などが属しました。`])),
  fig:svg('eur',{hl:CP[c[0]].eur}),why:`<b>${c[1]}</b>：${BN[c[2]]}`});
});
/* ⑤ 国名 ／ ⑥ 首都 */
CTY.forEach((c,i)=>{const same=CTY.filter(o=>o!==c&&o.v===c.v),rest=CTY.filter(o=>o!==c&&o.v!==c.v);
 const d=[...sperm(same,i+11),...sperm(rest,i+13)].slice(0,3);
 Q.push({id:'n'+i,t:'country',f:'現代',a:c.n,d:d.map(o=>o.n),
  p:`<div class="sub">【${VNAME[c.v]}】地図で色をつけた国（現在の国）は？</div>`,pf:svg(c.v,{hl:CP[c.id][c.v]}),
  x:Object.fromEntries(d.map(o=>[o.n,`<b>${o.n}</b>は、${o.d}。地図では別の国です。`])),
  fig:svg(c.v,{hl:CP[c.id][c.v],dots:[{xy:c.cxy[c.v],name:c.cap}]}),why:`<b>${c.n}</b>（首都：${c.cap}）：${c.d}`});
 const dc=[...sperm(same,i+21),...sperm(rest,i+23)].slice(0,3);
 Q.push({id:'h'+i,t:'cap',f:'現代',a:c.cap,d:dc.map(o=>o.cap),
  p:`<div class="sub">【${VNAME[c.v]}】地図で色をつけた国（${c.n}）の首都は？</div>`,pf:svg(c.v,{hl:CP[c.id][c.v]}),
  x:Object.fromEntries(dc.map(o=>[o.cap,`<b>${o.cap}</b>は、<b>${o.n}</b>の首都です。`])),
  fig:svg(c.v,{hl:CP[c.id][c.v],dots:[{xy:c.cxy[c.v],name:c.cap}]}),why:`<b>${c.cap}</b>は、<b>${c.n}</b>の首都です。${c.d}。`});
});
const tl=()=>[{t:'帝国の範囲'+EMP.map(e=>e.n+e.t).join(''),h:`<div class="wh"><b>帝国の範囲（おおよそ）</b><span class="obj">12の国</span></div><div class="wm">${EMP.map(e=>`<span><b>${e.n}</b>（${e.t}）　${e.d}${e.cap?'　都：'+e.cap.n:''}</span>`).join('')}</div>`},
 {t:'国名と首都'+CTY.map(c=>c.n+c.cap).join(''),h:`<div class="wh"><b>国名と首都</b><span class="obj">現代の国</span></div><div class="wm">${CTY.map(c=>`<span><b>${c.n}</b>（${c.cap}）　${c.d}</span>`).join('')}</div>`}];
