/* 総合問題の問題づくり：各時代・通史の問題づくりをそのまま使い、ひとつの問題集にまとめる */
function buildHistory(D){
 const {AREA,TERMS,EV,SLOTS,CA,CAX,PAIRS,FLOW}=D;
/* 世界史の問題づくり（全時代で共通）：用語・人物／国の流れ（縦）／同時代の世界（横）／原因と結果／見分け
   data.js の AREA / TERMS / EV / SLOTS / CA / PAIRS から自動で作る */
/* 問題づくり（世界史）：用語・人物／国の流れ（縦）／同時代の世界（横）／原因と結果／見分け */
const T={
 term:{name:'用語・人物の内容',desc:'この用語・人物の説明は？',ic:'用'},
 who:{name:'内容から用語',desc:'説明にあてはまる用語・人物は？',ic:'誰'},
 order:{name:'国の流れ（縦）',desc:'出来事を古い順に並べる',ic:'縦'},
 yoko:{name:'同じ時代の世界（横）',desc:'同じころ、ほかの地域では？',ic:'横'},
 cause:{name:'原因と結果',desc:'出来事のつながりをたどる',ic:'因'},
 diff:{name:'見分け',desc:'まぎらわしい組を区別する',ic:'辨'},
 fig:{name:'図で整理',desc:'流れ図・年表マトリクスの空欄を埋める',ic:'図'}
};
const Q=[];
const AN=AREA;
const fmtY=y=>y<0?'前'+(-y)+'年':y+'年';
const rng=s=>()=>(s=(s*1664525+1013904223)%4294967296)/4294967296;
const perm=(n,seed)=>{const r=rng(seed*7919+13),a=[...Array(n).keys()];for(let i=n-1;i>0;i--){const j=r()*(i+1)|0;[a[i],a[j]]=[a[j],a[i]]}return a};
const other=(arr,x,n)=>shuf(arr.filter(v=>v!==x)).slice(0,n);
/* 用語 */
TERMS.forEach((t,i)=>{
 const same=TERMS.filter(o=>o!==t&&o[0]===t[0]),rest=TERMS.filter(o=>o!==t&&o[0]!==t[0]);
 const rows=[...shuf(same),...shuf(rest)].slice(0,3);
 const pick=f=>rows.map(f);
 Q.push({id:'t'+i,t:'term',f:t[0],p:`「<b>${t[1]}</b>」の説明として正しいものは？`,a:t[2],d:pick(o=>o[2]),x:Object.fromEntries(rows.map(o=>[o[2],`これは<b>${o[1]}</b>の説明です。`])),why:`<b>${t[1]}</b>：${t[2]}`});
 if(!t[2].includes(t[1]))Q.push({id:'w'+i,t:'who',f:t[0],p:`<div class="ex">${t[2]}</div><div class="sub">この説明にあてはまる用語・人物は？</div>`,a:t[1],d:pick(o=>o[1]),x:Object.fromEntries(rows.map(o=>[o[1],`<b>${o[1]}</b>：${o[2]}`])),why:`<b>${t[1]}</b>：${t[2]}`});
});
/* 国の流れ（縦）：4つずつの窓をずらして出題 */
const LET='アイウエ',ORD={};
EV.forEach(e=>(ORD[e[0]]=ORD[e[0]]||[]).push(e));
Object.entries(ORD).forEach(([ar,list])=>{list.sort((a,b)=>a[1]-b[1]);
 for(let s=0;s+4<=list.length;s++){
  const w=list.slice(s,s+4);let p=perm(4,s+ar.charCodeAt(0));if(p.every((v,i)=>v===i))p=[1,2,3,0];
  const show=p.map(i=>w[i]),L=i=>LET[p.indexOf(i)],ans=w.map((_,i)=>L(i)).join(' → '),wr=[];
  for(let k=1;wr.length<3&&k<80;k++){const q=perm(4,s*31+k+ar.charCodeAt(0)*3).map(i=>LET[i]).join(' → ');if(q!==ans&&!wr.includes(q))wr.push(q)}
  const lb=e=>e[3]||fmtY(e[1]),xo={};
  wr.forEach(sq=>{const ev=sq.split(' → ').map(l=>show[LET.indexOf(l)]);let m='';for(let k=0;k<3;k++)if(ev[k][1]>ev[k+1][1]){m=`この並びでは「${ev[k][2]}」（${lb(ev[k])}）が「${ev[k+1][2]}」（${lb(ev[k+1])}）より前ですが、実際は<b>後</b>のできごとです。`;break}xo[sq]=m});
  const tlh=`<ol class="tl">${w.map((e,i)=>`${i?`<li class="gap">↓ ${Math.abs(e[1]-w[i-1][1])>=2?'約'+Math.abs(e[1]-w[i-1][1])+'年後':'翌年'}</li>`:''}<li><span class="y">${lb(e)}</span>${e[2]}</li>`).join('')}</ol>`;
  Q.push({id:'o'+ar+s,t:'order',f:ar,x:xo,fig:tlh,p:`<div class="sub">【${AN[ar]}】次の出来事を、古い順に並べたものは？</div><div class="ex">${show.map((e,k)=>LET[k]+'　'+e[2]).join('<br>')}</div>`,a:ans,d:wr,
   why:`正しい順：<b>${ans}</b>（古い順の年表は下の図のとおり）`});
 }});
/* 同じ時代の世界（横） */
const AK=Object.keys(AREA);
const SL={};SLOTS.forEach(s=>AK.forEach(k=>SL[s[1][k]]=[s[0],k]));
const xs=(arr)=>Object.fromEntries(arr.map(o=>[o,SL[o]?`これは<b>${SL[o][0]}</b>の${AN[SL[o][1]]}のできごとです。`:'']));
SLOTS.forEach((sl,si)=>AK.forEach(A=>AK.forEach(B=>{if(A===B)return;
 const pool=SLOTS.filter((_,j)=>j!==si).map(x=>x[1][B]);
 Q.push({id:'y'+si+A+B,t:'yoko',f:'*',p:`<div class="sub">【${sl[0]}】${AN[A]}で「${sl[1][A]}」ころ、</div><div class="ex">${AN[B]}では何がおこっていた？</div>`,a:sl[1][B],d:(()=>{const d=shuf(pool).slice(0,3);return d})(),x:xs(pool),
  why:`【${sl[0]}】<br>${AK.map(k=>`<b>${AN[k]}</b>：${sl[1][k]}`).join('<br>')}`});
})));
/* 原因と結果 */
CA.forEach((c,i)=>Q.push({id:'c'+i,t:'cause',f:c[0],p:c[1],a:c[2],d:c[3],x:(typeof CAX!=='undefined'&&CAX[i])?Object.fromEntries(c[3].map((o,j)=>[o,CAX[i][j]||''])):{},why:c[4]}));
/* 見分け */
const NAMES=PAIRS.flatMap(p=>[p[1],p[3]]);
PAIRS.forEach((pr,pi)=>[[pr[1],pr[2],pr[3]],[pr[3],pr[4],pr[1]]].forEach(([nm,sts,ot],side)=>sts.forEach((st,si)=>{
 const d=[ot]; // 同じ特徴があてはまる別の王朝が他にもあるため、見分けは「組の2つ」から選ぶ
 Q.push({id:'d'+pi+side+si,t:'diff',f:pr[0],x:{[ot]:`<b>${ot}</b>の特徴：${(side?pr[2]:pr[4]).join('／')}`},p:`「${st}」にあてはまるのは？`,a:nm,d,
  why:`<b>${pr[1]}</b>：${pr[2].join('／')}<br><b>${pr[3]}</b>：${pr[4].join('／')}`});
})));
/* 図で整理：①流れ図（SVG）の空欄 ②年表マトリクス（表）の空欄 */
const flowSvg=(nodes,hide,reveal)=>{
 const W=320,H=44,G=20,h=nodes.length*(H+G)-G+4;
 let s=`<svg class="fig" viewBox="0 0 ${W} ${h}" style="width:100%;height:auto;display:block" role="img" aria-label="流れ図">`;
 nodes.forEach((n,i)=>{const y=i*(H+G)+2,q=i===hide,cls=q?(reveal?'na':'nq'):'nb';
  s+=`<rect class="${cls}" fill="${q?'#e8eef4':'#ffffff'}" stroke="${q?'#1f4b6e':'#c9c9c9'}" stroke-width="1.5" x="4" y="${y}" width="${W-8}" height="${H}" rx="9"/>`;
  if(q&&!reveal)s+=`<text class="qm" fill="#1f4b6e" font-size="22" font-weight="900" x="${W/2}" y="${y+H/2+8}" text-anchor="middle">？</text>`;
  else s+=`<text class="nm" fill="#2a2118" font-size="15" font-weight="700" x="16" y="${y+H/2+5}">${n[0]}</text><text class="pt" fill="#666666" font-size="11" x="${W-14}" y="${y+H/2+4}" text-anchor="end">${n[1]}</text>`;
  if(i<nodes.length-1){const x=W/2,y1=y+H+2,y2=y+H+G-3;s+=`<path class="ar" fill="none" stroke="#777777" stroke-width="2" d="M${x} ${y1} V${y2-4}"/><path class="ah" fill="#777777" d="M${x-5} ${y2-6} L${x} ${y2} L${x+5} ${y2-6} Z"/>`}
 });return s+'</svg>'};
const FN={};FLOW.forEach((f,fi)=>f[2].forEach((n,i)=>FN[n[0]]=[f[1],i,n[1],f[0]]));
FLOW.forEach((f,fi)=>f[2].forEach((n,i)=>{
 const names=f[2].map(x=>x[0]),inArea=FLOW.filter(g=>g!==f&&g[0]===f[0]).flatMap(g=>g[2].map(x=>x[0])),others=FLOW.filter(g=>g!==f).flatMap(g=>g[2].map(x=>x[0]));
 const d=uniq([...shuf(names.filter(x=>x!==n[0])).slice(0,3),...shuf(inArea),...shuf(others)]).filter(x=>x!==n[0]).slice(0,3);
 Q.push({id:'f'+fi+'-'+i,t:'fig',f:f[0],p:`<div class="sub">【${f[1]}】図の「？」にあてはまるのは？</div>`,pf:flowSvg(f[2],i,false),a:n[0],d,
  x:Object.fromEntries(d.map(o=>[o,FN[o]?`<b>${o}</b>は「${FN[o][0]}」の${FN[o][1]+1}番目（${FN[o][2]}）です。`:'']) ),
  fig:flowSvg(f[2],i,true),why:`<b>${f[1]}</b>：${f[2].map(x=>x[0]).join(' → ')}<br>「？」は<b>${n[0]}</b>（${n[1]}）です。`});
}));
const mxHtml=(si,A,reveal)=>`<table class="mx"><thead><tr><th></th>${AK.map(k=>`<th>${AN[k]}</th>`).join('')}</tr></thead><tbody>${SLOTS.map((s,j)=>`<tr><th>${s[0]}</th>${AK.map(k=>{const hid=j===si&&k===A;return `<td${hid?` class="${reveal?'rv':'hq'}"`:''}>${hid&&!reveal?'？':s[1][k]}</td>`}).join('')}</tr>`).join('')}</tbody></table>`;
SLOTS.forEach((sl,si)=>AK.forEach(A=>{
 const pool=SLOTS.filter((_,j)=>j!==si).map(x=>x[1][A]),d=shuf(pool).slice(0,3);
 Q.push({id:'m'+si+A,t:'fig',f:'*',p:`<div class="sub">【年表マトリクス】縦は地域の流れ、横は同じ時代。「？」にあてはまるのは？</div>`,pf:mxHtml(si,A,false),a:sl[1][A],d,x:xs(pool),
  fig:mxHtml(si,A,true),why:`【${sl[0]}】${AN[A]}：<b>${sl[1][A]}</b>`});
}));

 return Q;
}
function buildTsushi(D){
 const {ERAS,THREADS,TEV,TFLOW}=D;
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

 return Q;
}
const T={
 mock:{name:'模擬テスト（20問）',desc:'各時代から、いろいろな形式で出題',ic:'試'},
 term:{name:'用語・人物の内容',desc:'この用語・人物の説明は？',ic:'用'},
 who:{name:'内容から用語',desc:'説明にあてはまる用語・人物は？',ic:'誰'},
 order:{name:'国の流れ（縦）',desc:'出来事を古い順に並べる',ic:'縦'},
 yoko:{name:'同じ時代の世界（横）',desc:'同じころ、ほかの地域では？',ic:'横'},
 cause:{name:'原因と結果',desc:'出来事のつながりをたどる',ic:'因'},
 diff:{name:'見分け',desc:'まぎらわしい組を区別する',ic:'辨'},
 fig:{name:'図で整理',desc:'流れ図・年表マトリクスの空欄を埋める',ic:'図'},
 t_era:{name:'世紀を答える（通史）',desc:'この出来事は、何世紀？',ic:'時'},
 t_odd:{name:'時代のちがう出来事（通史）',desc:'1つだけちがう時代の出来事は？',ic:'異'},
 t_order:{name:'通史の並べ替え',desc:'時代をまたいで古い順に並べる',ic:'序'},
 t_flow:{name:'通史の流れ図',desc:'時代をつなぐ流れ図の空欄を埋める',ic:'連'}
};
const ERN={kodai:'古代',chusei:'中世',kinsei:'近世',kindai:'近代',gendai:'現代'};
const Q=[];
Object.keys(ERN).forEach(k=>buildHistory(SD[k]).forEach(q=>{q.id=k+':'+q.id;q.f=ERN[k];Q.push(q)}));
buildTsushi({ERAS,THREADS,TEV,TFLOW}).forEach(q=>{q.id='t:'+q.id;q.t='t_'+q.t;q.f='通史';Q.push(q)});
/* 模擬テスト：5つの時代から4問ずつ、ちがう形式で出題（時代をしぼったときは、その時代から20問） */
const MOCK_T=['term','who','order','yoko','cause','diff','fig'];
const mockPick=(t,pool,mastered)=>{
 if(t!=='mock')return null;
 const eras=uniq(pool.filter(q=>ERN_VALUES.includes(q.f)).map(q=>q.f));
 const out=[];
 const take=(er,n,types)=>{const used=new Set();for(const ty of types){if(out.length>=20&&eras.length>1)break;const c=shuf(pool.filter(q=>q.f===er&&q.t===ty&&!out.includes(q)));c.sort((a,b)=>(mastered(a.id)?1:0)-(mastered(b.id)?1:0));if(c.length&&used.size<n){out.push(c[0]);used.add(ty)}}};
 if(eras.length>1)eras.forEach(er=>take(er,4,shuf(MOCK_T)));
 else if(eras.length===1){take(eras[0],20,shuf(MOCK_T));let k=0;while(out.length<20&&k++<60){const c=shuf(pool.filter(q=>q.f===eras[0]&&!out.includes(q)));if(!c.length)break;out.push(c[0])}}
 else return shuf(pool).slice(0,20);
 return shuf(out).slice(0,20);
};
const ERN_VALUES=Object.values(ERN);
