// node sim.js A B games scale  -> نتيجة مستوى A ضد B (مباريات متبادلة الألوان)
const C=require('./engine.js'),AI=require('./ai.js');
const [A,B,N,SC]=[+process.argv[2],+process.argv[3],+process.argv[4]||4,+process.argv[5]||.2];
let a=0,d=0,b=0;
for(let g=0;g<N;g++){
  const G=new C.Game(),aw=g%2===0;
  for(let i=0;i<4;i++){const L=G.legalMoves();G.play(L[Math.random()*L.length|0])}
  let res=null;
  for(let ply=0;ply<110&&!res;ply++){
    const st=G.status();if(st.over){res=st.res;break}
    const lv=(G.p.t==='w')===aw?A:B,r=AI.think(G.p,lv,G.keys,{scale:SC});G.play(G.legalMoves().find(m=>m.from===r.m.from&&m.to===r.m.to&&(m.pr||'')===(r.m.pr||'')));
  }
  if(!res){const e=AI.ev(G.p)*(G.p.t==='w'?1:-1);res=e>300?'1-0':e<-300?'0-1':'1/2-1/2'}
  const as=res==='1/2-1/2'?.5:((res==='1-0')===aw?1:0);if(as===1)a++;else if(as===0)b++;else d++}
console.log(`L${A} vs L${B}: +${a} =${d} -${b}`);
