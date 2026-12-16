/* 通史（tsushi/data.js）と総合問題（sogo/data.js）を、各時代の data.js から作り直す
   使い方：リポジトリの直下で  node tools/build.js
   時代の data.js（kodai chusei kinsei kindai gendai）を直したら、必ずこれを実行してください。
   通史の「流れ図」（TFLOW）は手で書いているので、tsushi/data.js の TFLOW をそのまま引き継ぎます。 */
const fs=require('fs'),vm=require('vm'),path=require('path');
const ROOT=path.join(__dirname,'..');const rd=f=>fs.readFileSync(path.join(ROOT,f),'utf8');
const ERA=['kodai','chusei','kinsei','kindai','gendai'],KEYS=['AREA','TERMS','EV','SLOTS','CA','CAX','PAIRS','FLOW'];
const ERAS=['古代','中世','近世','近代','現代'],THREADS={E:'ヨーロッパ・欧米',M:'西アジア・イスラーム・インド',C:'中国・東アジア'};
/* Python の json.dumps（ensure_ascii=False）と同じ書式で出力する */
const dump=v=>Array.isArray(v)?'['+v.map(dump).join(', ')+']':(v&&typeof v==='object')?'{'+Object.keys(v).map(k=>JSON.stringify(k)+': '+dump(v[k])).join(', ')+'}':JSON.stringify(v);
const SD={};
ERA.forEach(e=>{const c={};vm.runInNewContext(rd(e+'/data.js')+';this.o={'+KEYS.join(',')+'}',c);SD[e]=c.o});
/* 通史の出来事：古代の W→E、I→M、C→C。ほかの時代は E・M・C のまま。同じ出来事が2つの時代にあるときは、後の時代の方を「重複」にする */
const TH={kodai:{W:'E',I:'M',C:'C'}},seen=new Set(),rows=[];
ERA.forEach((e,ei)=>Object.keys(SD[e].AREA).forEach(ar=>SD[e].EV.filter(r=>r[0]===ar).forEach(r=>{const th=(TH[e]||{})[ar]||ar,k=th+'|'+r[1]+'|'+r[2],dup=seen.has(k)?1:0;seen.add(k);rows.push([th,ei,r[1],r[2],r[3]||'',dup])})));
const old=rd('tsushi/data.js'),tflow=old.slice(old.indexOf('const TFLOW='));
const body=`const ERAS=${dump(ERAS)};\nconst THREADS=${dump(THREADS)};\n/* TEV:[地域,時代の番号,年,出来事,表示年,重複(1なら時代の判定から除く)] */\nconst TEV=[\n${rows.map(dump).join(',\n')}\n];\n${tflow}`;
const ts='/* 通史ドリルのデータ：5つの時代のデータを、地域（ヨーロッパ・欧米／西アジア・イスラーム・インド／中国・東アジア）ごとにつなげたもの */\n'+body;
const sg='/* 総合問題のデータ：5つの時代（古代〜現代）と通史の元データをまとめたもの。各時代のdata.jsから作成 */\nconst SD='+dump(SD)+';\n/* （通史）'+ts.slice(3);
if(process.argv.includes('--check')){console.log('tsushi一致:',ts===old,' sogo一致:',sg===rd('sogo/data.js'));process.exit()}
fs.writeFileSync(path.join(ROOT,'tsushi/data.js'),ts);fs.writeFileSync(path.join(ROOT,'sogo/data.js'),sg);
console.log('作り直しました：tsushi/data.js（出来事',rows.length,'）、sogo/data.js');
