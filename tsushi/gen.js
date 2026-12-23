/* 通史ドリルの問題づくり：時代をまたいで「地域ごとの縦の流れ」をつかむ */
const T={
 era:{name:'世紀を答える',desc:'この出来事は、何世紀？',ic:'時'},
 odd:{name:'時代のちがう出来事',desc:'1つだけちがう時代の出来事は？',ic:'異'},
 order:{name:'通史の並べ替え',desc:'時代をまたいで古い順に並べる',ic:'序'},
 flow:{name:'通史の流れ図',desc:'時代をつなぐ流れ図の空欄を埋める',ic:'図'}
};
const Q=[];
const fmtY=y=>y<0?'前'+(-y)+'年':y+'年';
const lbl=e=>e[4]||fmtY(e[2]);
const rng=s=>()=>(s=(s*1664525+1013904223)%4294967296)/4294967296;
const perm=(n,seed)=>{const r=rng(seed*7919+13),a=[...Array(n).keys()];for(let i=n-1;i>0;i--){const j=r()*(i+1)|0;[a[i],a[j]]=[a[j],a[i]]}return a};
const TK=Object.keys(THREADS);
const by=(th,ei)=>TEV.filter(e=>e[0]===th&&e[1]===ei&&!e[5]).sort((a,b)=>a[2]-b[2]);
/* ① 世紀を答える（各地域・各時代から、1つおきに出題）。選択肢は正解を含む連続4世紀（古い順） */
const cenIx=y=>y<0?-Math.ceil(-y/100):Math.ceil(y/100)-1;
const cenName=k=>k<0?'前'+(-k)+'世紀':(k+1)+'世紀';
const cenRange=k=>k<0?`前${-k*100}〜前${-k*100-99}年`:`${k*100+1}〜${k*100+100}年`;
TK.forEach(th=>ERAS.forEach((er,ei)=>by(th,ei).forEach((e,i)=>{if(i%2)return;
 const k=cenIx(e[2]),st=Math.min(k-(i/2+ei+th.charCodeAt(0))%4,17),ks=[0,1,2,3].map(n=>st+n),o=ks.map(cenName),a=cenName(k);
 Q.push({id:'e'+th+ei+'-'+i,t:'era',f:th,fixed:true,o,a,d:o.filter(x=>x!==a),
  p:`<div class="sub">【${THREADS[th]}】次の出来事は、何世紀のこと？</div><div class="ex">${e[3]}</div>`,
  x:Object.fromEntries(ks.map(n=>[cenName(n),`${cenName(n)}は、${cenRange(n)}です。`])),
  why:`${lbl(e)}　${e[3]} → <b>${a}</b>（${er}）`});
})));
/* ② 1つだけちがう時代の出来事 */
TK.forEach(th=>ERAS.forEach((er,ei)=>{const X=by(th,ei);if(X.length<3)return;
 for(let k=0;k<3;k++){const yi=(ei+1+k)%5,Y=by(th,yi);if(!Y.length)continue;
  const px=perm(X.length,ei*13+k+th.charCodeAt(0)),three=px.slice(0,3).map(i=>X[i]),odd=Y[perm(Y.length,ei*7+k+3)[0]];
  Q.push({id:'x'+th+ei+'-'+k,t:'odd',f:th,a:odd[3],d:three.map(e=>e[3]),
   p:`<div class="sub">【${THREADS[th]}】次の4つのうち、1つだけちがう時代の出来事は？</div>`,
   x:Object.fromEntries(three.map(e=>[e[3],`これは${er}の出来事です（${lbl(e)}）。`])),
   why:`<b>${odd[3]}</b>（${lbl(odd)}）は${ERAS[yi]}。ほかの3つは、${er}の出来事です。`});}
}));
/* ③ 通史の並べ替え（4つの時代から1つずつ） */
const LET='アイウエ';
TK.forEach(th=>{[[0,1,2,3],[1,2,3,4],[0,2,3,4],[0,1,3,4],[0,1,2,4]].forEach((eras,ci)=>{
 [0,1].forEach(v=>{const w=eras.map((ei,j)=>{const X=by(th,ei);return X[perm(X.length,ci*11+v*5+j+th.charCodeAt(0))[0]]});
  if(new Set(w.map(e=>e[2])).size<4)return;
  w.sort((a,b)=>a[2]-b[2]);
  let p=perm(4,ci*3+v+th.charCodeAt(0));if(p.every((q,i)=>q===i))p=[1,2,3,0];
  const show=p.map(i=>w[i]),L=i=>LET[p.indexOf(i)],ans=w.map((_,i)=>L(i)).join(' → '),wr=[];
  for(let k=1;wr.length<3&&k<80;k++){const s=perm(4,ci*31+v*17+k+th.charCodeAt(0)*3).map(i=>LET[i]).join(' → ');if(s!==ans&&!wr.includes(s))wr.push(s)}
  const xo={};wr.forEach(sq=>{const ev=sq.split(' → ').map(l=>show[LET.indexOf(l)]);let m='';for(let k=0;k<3;k++)if(ev[k][2]>ev[k+1][2]){m=`この並びでは「${ev[k][3]}」（${lbl(ev[k])}）が「${ev[k+1][3]}」（${lbl(ev[k+1])}）より前ですが、実際は<b>後</b>のできごとです。`;break}xo[sq]=m});
  const tl=`<ol class="tl">${w.map((e,i)=>`${i?`<li class="gap">↓ 約${Math.abs(e[2]-w[i-1][2])}年後</li>`:''}<li><span class="y">${lbl(e)}</span>${e[3]}<small>（${ERAS[e[1]]}）</small></li>`).join('')}</ol>`;
  Q.push({id:'o'+th+ci+'-'+v,t:'order',f:th,x:xo,fig:tl,a:ans,d:wr,
   p:`<div class="sub">【${THREADS[th]}】時代をまたぐ4つの出来事を、古い順に並べたものは？</div><div class="ex">${show.map((e,k)=>LET[k]+'　'+e[3]).join('<br>')}</div>`,
   why:`正しい順：<b>${ans}</b>（古い順の年表は下の図のとおり）`});
 });});});
/* ④ 通史の流れ図 */
const flowSvg=(nodes,hide,reveal)=>{const W=320,H=44,G=20,h=nodes.length*(H+G)-G+4;
 let s=`<svg class="fig" viewBox="0 0 ${W} ${h}" style="width:100%;height:auto;display:block" role="img" aria-label="流れ図">`;
 nodes.forEach((n,i)=>{const y=i*(H+G)+2,q=i===hide,cls=q?(reveal?'na':'nq'):'nb';
  s+=`<rect class="${cls}" fill="${q?'#e8eef4':'#ffffff'}" stroke="${q?'#1f4b6e':'#c9c9c9'}" stroke-width="1.5" x="4" y="${y}" width="${W-8}" height="${H}" rx="9"/>`;
  if(q&&!reveal)s+=`<text class="qm" fill="#1f4b6e" font-size="22" font-weight="900" x="${W/2}" y="${y+H/2+8}" text-anchor="middle">？</text>`;
  else s+=`<text class="nm" fill="#2a2118" font-size="15" font-weight="700" x="16" y="${y+H/2+5}">${n[0]}</text><text class="pt" fill="#666666" font-size="11" x="${W-14}" y="${y+H/2+4}" text-anchor="end">${n[1]}</text>`;
  if(i<nodes.length-1){const x=W/2,y1=y+H+2,y2=y+H+G-3;s+=`<path class="ar" fill="none" stroke="#777777" stroke-width="2" d="M${x} ${y1} V${y2-4}"/><path class="ah" fill="#777777" d="M${x-5} ${y2-6} L${x} ${y2} L${x+5} ${y2-6} Z"/>`}});
 return s+'</svg>'};
const FN={};TFLOW.forEach(f=>f[2].forEach((n,i)=>FN[n[0]]=[f[1],i,n[1]]));
TFLOW.forEach((f,fi)=>f[2].forEach((n,i)=>{
 const names=f[2].map(x=>x[0]),others=TFLOW.filter(g=>g!==f).flatMap(g=>g[2].map(x=>x[0]));
 const d=uniq([...shuf(names.filter(x=>x!==n[0])).slice(0,3),...shuf(others)]).filter(x=>x!==n[0]).slice(0,3);
 Q.push({id:'f'+fi+'-'+i,t:'flow',f:f[0],p:`<div class="sub">【${f[1]}】図の「？」にあてはまるのは？</div>`,pf:flowSvg(f[2],i,false),a:n[0],d,
  x:Object.fromEntries(d.map(o=>[o,FN[o]?`<b>${o}</b>は「${FN[o][0]}」の${FN[o][1]+1}番目（${FN[o][2]}）です。`:''])),
  fig:flowSvg(f[2],i,true),why:`<b>${f[1]}</b>：${names.join(' → ')}<br>「？」は<b>${n[0]}</b>（${n[1]}）です。`});
}));
/* 年表（一覧画面用）：地域ごとに、古代から現代まで */
const tl=()=>TK.map(th=>({t:THREADS[th]+TEV.filter(e=>e[0]===th).map(e=>e[3]).join(''),
 h:`<div class="wh"><b>${THREADS[th]}</b><span class="obj">古代〜現代</span></div><div class="wm">${TEV.filter(e=>e[0]===th&&!e[5]).sort((a,b)=>a[2]-b[2]).map(e=>`<span>${lbl(e)}　${e[3]}<small>（${ERAS[e[1]]}）</small></span>`).join('')}</div>`}));
