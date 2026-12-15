/* 地図の座標変換ツール（chizu/maps.js の各地図）
   図法：メルカトル図法。地図の幅はすべて 360。
   GEO[地図の名前] = [経度の左端, 経度の右端, 緯度の上端]（高さは緯度の下端から決まる）
   使い方（パソコンで）：node chizu/geo.js world "-7,37" "-17,28" "-75,24"   ← 経度,緯度 を地図上の座標に変換
                         node chizu/geo.js --inv world 165.4,55.1            ← 地図上の座標から経度,緯度を逆算 */
const GEO={med:[-12,42,62],wasia:[-8,64,46],india:[62,100,38],easia:[100,146,48],world:[-85,85,55],wide:[-180,180,66],rw:[-14,80,56],rm:[10,140,62],ri:[30,125,42]};
const GEO_BOTTOM={med:28,wasia:10,india:4,easia:18,world:-40,wide:-57.9,rw:8,rm:12,ri:-15};
const _mc=lat=>Math.log(Math.tan(Math.PI/4+lat*Math.PI/360));
const toXY=(v,lon,lat)=>{const[l0,l1,top]=GEO[v],a=360/(l1-l0),k=a*180/Math.PI;return[Math.round(a*(lon-l0)*10)/10,Math.round(k*(_mc(top)-_mc(lat))*10)/10]};
const toLL=(v,x,y)=>{const[l0,l1,top]=GEO[v],a=360/(l1-l0),k=a*180/Math.PI;return[Math.round((l0+x/a)*100)/100,Math.round((2*Math.atan(Math.exp(k*_mc(top)/k-y/k))-Math.PI/2)*18000/Math.PI)/100]};
if(typeof process!=='undefined'&&process.argv[1]&&/geo\.js$/.test(process.argv[1])){const[,,...r]=process.argv;
 if(r[0]==='--inv'){console.log(r.slice(2).map(p=>JSON.stringify(toLL(r[1],...p.split(',').map(Number)))).join(' '))}
 else if(GEO[r[0]]){console.log(JSON.stringify(r.slice(1).map(p=>toXY(r[0],...p.split(',').map(Number)))))}
 else console.log('地図の名前：'+Object.keys(GEO).join(', '))}
