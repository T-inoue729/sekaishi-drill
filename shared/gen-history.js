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
/* 年表（一覧画面用） */
const tl=()=>[...Object.entries(ORD).map(([ar,l])=>({t:AN[ar]+l.map(e=>e[2]).join(''),h:`<div class="wh"><b>${AN[ar]}の流れ</b></div><div class="wm">${l.map(e=>`<span>${e[3]||fmtY(e[1])}　${e[2]}</span>`).join('')}</div>`})),
 ...SLOTS.map(s=>({t:s[0]+Object.values(s[1]).join(''),h:`<div class="wh"><b>${s[0]}</b><span class="obj">同じ時代の世界</span></div><div class="wm">${AK.map(k=>`<span><b>${AN[k]}</b>　${s[1][k]}</span>`).join('')}</div>`}))];
