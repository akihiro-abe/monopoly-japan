// CPU同士の自動対戦でエラーや進行不能がないかを確かめるテスト（Node.js）
// 使い方: node tools/sim.js [終了周数(0=無制限)] [ルール全部オン=1] [対戦数]
const fs=require('fs'),path=require('path');
const G=+(process.argv[2]??30),RJ=process.argv[3]==='1',N=+(process.argv[4]??300);
const html=fs.readFileSync(path.join(__dirname,'..','src','nippon-fudosan.html'),'utf8');
const code=html.split('<script>').pop().split('</script>')[0];
const el={innerHTML:''};
global.document={getElementById:()=>el,body:{classList:{remove(){},toggle(){}}}};
global.window=global;global.innerWidth=400;global.innerHeight=800;global.addEventListener=()=>{};
global.localStorage={getItem:()=>null,setItem(){},removeItem(){}};
global.setTimeout=()=>0;global.clearTimeout=()=>{};
eval(code);const T=window.__T;let ends=0,steps=0,maxS=0;
for(let g=0;g<N;g++){
 T.newGame([{name:'a',cpu:true},{name:'b',cpu:true},{name:'c',cpu:true},{name:'d',cpu:true}],G,{jackpot:RJ,auction:RJ,firstLap:RJ,incomeTax:RJ,cash:RJ?1000:1500});
 let n=0;while(T.S.phase!=='over'&&n<20000){T.cpuAct();T.settleOthers();n++}
 if(T.S.phase==='over')ends++;steps+=n;maxS=Math.max(maxS,n);
 if(Object.values(T.S.own).some(o=>T.S.players[o.o].out))throw new Error('破産した人が土地を持っている');
}
console.log(`終了 ${ends}/${N}  平均ステップ ${steps/N|0}  最大 ${maxS}`);
if(G>0&&ends<N)process.exit(1);
