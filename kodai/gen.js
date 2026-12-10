/* 問題づくり（世界史）：用語・人物／国の流れ（縦）／同時代の世界（横）／原因と結果／見分け */
const T={
 term:{name:'用語・人物の内容',desc:'この用語・人物の説明は？',ic:'用'},
 who:{name:'内容から用語',desc:'説明にあてはまる用語・人物は？',ic:'誰'},
 order:{name:'国の流れ（縦）',desc:'出来事を古い順に並べる',ic:'縦'},
 yoko:{name:'同じ時代の世界（横）',desc:'同じころ、ほかの地域では？',ic:'横'},
 cause:{name:'原因と結果',desc:'出来事のつながりをたどる',ic:'因'},
 diff:{name:'見分け',desc:'まぎらわしい組を区別する',ic:'辨'}
};
const Q=[];
const AN={W:'地中海世界',C:'中国',I:'インド・西アジア'};
const fmtY=y=>y<0?'前'+(-y)+'年':y+'年';
const rng=s=>()=>(s=(s*1664525+1013904223)%4294967296)/4294967296;
const perm=(n,seed)=>{const r=rng(seed*7919+13),a=[...Array(n).keys()];for(let i=n-1;i>0;i--){const j=r()*(i+1)|0;[a[i],a[j]]=[a[j],a[i]]}return a};
const other=(arr,x,n)=>shuf(arr.filter(v=>v!==x)).slice(0,n);
/* 用語 */
TERMS.forEach((t,i)=>{
 const same=TERMS.filter(o=>o!==t&&o[0]===t[0]),rest=TERMS.filter(o=>o!==t&&o[0]!==t[0]);
 const pick=(f)=>[...shuf(same),...shuf(rest)].map(f).slice(0,3);
 Q.push({id:'t'+i,t:'term',f:t[0],p:`「<b>${t[1]}</b>」の説明として正しいものは？`,a:t[2],d:pick(o=>o[2]),why:`<b>${t[1]}</b>：${t[2]}`});
 if(!t[2].includes(t[1]))Q.push({id:'w'+i,t:'who',f:t[0],p:`<div class="ex">${t[2]}</div><div class="sub">この説明にあてはまる用語・人物は？</div>`,a:t[1],d:pick(o=>o[1]),why:`<b>${t[1]}</b>：${t[2]}`});
});
/* 国の流れ（縦）：4つずつの窓をずらして出題 */
const LET='アイウエ',ORD={};
EV.forEach(e=>(ORD[e[0]]=ORD[e[0]]||[]).push(e));
Object.entries(ORD).forEach(([ar,list])=>{list.sort((a,b)=>a[1]-b[1]);
 for(let s=0;s+4<=list.length;s++){
  const w=list.slice(s,s+4);let p=perm(4,s+ar.charCodeAt(0));if(p.every((v,i)=>v===i))p=[1,2,3,0];
  const show=p.map(i=>w[i]),L=i=>LET[p.indexOf(i)],ans=w.map((_,i)=>L(i)).join(' → '),wr=[];
  for(let k=1;wr.length<3&&k<80;k++){const q=perm(4,s*31+k+ar.charCodeAt(0)*3).map(i=>LET[i]).join(' → ');if(q!==ans&&!wr.includes(q))wr.push(q)}
  Q.push({id:'o'+ar+s,t:'order',f:ar,p:`<div class="sub">【${AN[ar]}】次の出来事を、古い順に並べたものは？</div><div class="ex">${show.map((e,k)=>LET[k]+'　'+e[2]).join('<br>')}</div>`,a:ans,d:wr,
   why:'古い順に：<br>'+w.map(e=>`${e[3]||fmtY(e[1])}　${e[2]}`).join('<br>')});
 }});
/* 同じ時代の世界（横） */
const AK=['W','C','I'];
SLOTS.forEach((sl,si)=>AK.forEach(A=>AK.forEach(B=>{if(A===B)return;
 const pool=SLOTS.filter((_,j)=>j!==si).map(x=>x[1][B]);
 Q.push({id:'y'+si+A+B,t:'yoko',f:'*',p:`<div class="sub">【${sl[0]}】${AN[A]}で「${sl[1][A]}」ころ、</div><div class="ex">${AN[B]}では何がおこっていた？</div>`,a:sl[1][B],d:shuf(pool).slice(0,3),
  why:`【${sl[0]}】<br>${AK.map(k=>`<b>${AN[k]}</b>：${sl[1][k]}`).join('<br>')}`});
})));
/* 原因と結果 */
CA.forEach((c,i)=>Q.push({id:'c'+i,t:'cause',f:c[0],p:c[1],a:c[2],d:c[3],why:c[4]}));
/* 見分け */
const NAMES=PAIRS.flatMap(p=>[p[1],p[3]]);
PAIRS.forEach((pr,pi)=>[[pr[1],pr[2],pr[3]],[pr[3],pr[4],pr[1]]].forEach(([nm,sts,ot],side)=>sts.forEach((st,si)=>{
 const d=uniq([ot,...shuf(PAIRS.filter(x=>x!==pr&&x[0]===pr[0]).flatMap(x=>[x[1],x[3]])),...shuf(NAMES.filter(n=>n!==nm&&n!==ot))]).filter(n=>n!==nm).slice(0,3);
 Q.push({id:'d'+pi+side+si,t:'diff',f:pr[0],p:`「${st}」にあてはまるのは？`,a:nm,d,
  why:`<b>${pr[1]}</b>：${pr[2].join('／')}<br><b>${pr[3]}</b>：${pr[4].join('／')}`});
})));
/* 年表（一覧画面用） */
const tl=()=>[...Object.entries(ORD).map(([ar,l])=>({t:AN[ar]+l.map(e=>e[2]).join(''),h:`<div class="wh"><b>${AN[ar]}の流れ</b></div><div class="wm">${l.map(e=>`<span>${e[3]||fmtY(e[1])}　${e[2]}</span>`).join('')}</div>`})),
 ...SLOTS.map(s=>({t:s[0]+Object.values(s[1]).join(''),h:`<div class="wh"><b>${s[0]}</b><span class="obj">同じ時代の世界</span></div><div class="wm">${AK.map(k=>`<span><b>${AN[k]}</b>　${s[1][k]}</span>`).join('')}</div>`}))];
