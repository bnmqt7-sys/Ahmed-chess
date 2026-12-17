var AI=(function(C){
var V={p:100,n:320,b:330,r:500,q:900,k:0},MATE=30000,INF=1e9;
var PST={
p:[0,0,0,0,0,0,0,0,50,50,50,50,50,50,50,50,10,10,20,30,30,20,10,10,5,5,10,25,25,10,5,5,0,0,0,20,20,0,0,0,5,-5,-10,0,0,-10,-5,5,5,10,10,-20,-20,10,10,5,0,0,0,0,0,0,0,0],
n:[-50,-40,-30,-30,-30,-30,-40,-50,-40,-20,0,0,0,0,-20,-40,-30,0,10,15,15,10,0,-30,-30,5,15,20,20,15,5,-30,-30,0,15,20,20,15,0,-30,-30,5,10,15,15,10,5,-30,-40,-20,0,5,5,0,-20,-40,-50,-40,-30,-30,-30,-30,-40,-50],
b:[-20,-10,-10,-10,-10,-10,-10,-20,-10,0,0,0,0,0,0,-10,-10,0,5,10,10,5,0,-10,-10,5,5,10,10,5,5,-10,-10,0,10,10,10,10,0,-10,-10,10,10,10,10,10,10,-10,-10,5,0,0,0,0,5,-10,-20,-10,-10,-10,-10,-10,-10,-20],
r:[0,0,0,0,0,0,0,0,5,10,10,10,10,10,10,5,-5,0,0,0,0,0,0,-5,-5,0,0,0,0,0,0,-5,-5,0,0,0,0,0,0,-5,-5,0,0,0,0,0,0,-5,-5,0,0,0,0,0,0,-5,0,0,0,5,5,0,0,0],
q:[-20,-10,-10,-5,-5,-10,-10,-20,-10,0,0,0,0,0,0,-10,-10,0,5,5,5,5,0,-10,-5,0,5,5,5,5,0,-5,0,0,5,5,5,5,0,-5,-10,5,5,5,5,5,0,-10,-10,0,5,0,0,0,0,-10,-20,-10,-10,-5,-5,-10,-10,-20],
k:[-30,-40,-40,-50,-50,-40,-40,-30,-30,-40,-40,-50,-50,-40,-40,-30,-30,-40,-40,-50,-50,-40,-40,-30,-30,-40,-40,-50,-50,-40,-40,-30,-20,-30,-30,-40,-40,-30,-30,-20,-10,-20,-20,-20,-20,-20,-20,-10,20,20,0,0,0,0,20,20,20,30,10,0,0,10,30,20],
e:[-50,-40,-30,-20,-20,-30,-40,-50,-30,-20,-10,0,0,-10,-20,-30,-30,-10,20,30,30,20,-10,-30,-30,-10,30,40,40,30,-10,-30,-30,-10,30,40,40,30,-10,-30,-30,-10,20,30,30,20,-10,-30,-30,-30,0,0,0,0,-30,-30,-50,-30,-30,-30,-30,-30,-30,-50]};
// d: العمق الأقصى، ms: الحد الزمني للنقلة، noise: عشوائية التقييم، rnd: احتمال نقلة عشوائية، q: بحث السكون
var LEVELS=[{d:1,ms:300,noise:350,rnd:.35,q:0},{d:1,ms:300,noise:120,rnd:.08,q:0},{d:2,ms:600,noise:40,rnd:0,q:1},{d:3,ms:1200,noise:12,rnd:0,q:1},{d:4,ms:2000,noise:0,rnd:0,q:1},{d:6,ms:3500,noise:0,rnd:0,q:1},{d:9,ms:6000,noise:0,rnd:0,q:1}];
function ev(p){var s=0,np=0,i,x,t,w,b=p.b;
  for(i=0;i<64;i++){x=b[i];if(x){t=x.toLowerCase();if(t!=='p'&&t!=='k')np+=V[t]}}
  var eg=np<2600;
  for(i=0;i<64;i++){x=b[i];if(!x)continue;w=x<'a';t=x.toLowerCase();
    var v=V[t]+((t==='k'&&eg?PST.e:PST[t])[w?i:i^56]);s+=w?v:-v}
  return p.t==='w'?s:-s}
function order(L,p){L.forEach(function(m){var v=p.b[m.to],s=0;
  if(v)s=10000+V[v.toLowerCase()]*10-V[p.b[m.from].toLowerCase()];else if(m.fl==='e')s=10900;
  if(m.pr)s+=8000+V[m.pr];m._s=s});L.sort(function(a,b){return b._s-a._s})}
function qs(p,alpha,beta,ply,ctx){
  if((++ctx.n&1023)===0&&Date.now()>ctx.end)ctx.stop=true;if(ctx.stop)return 0;
  var st=ev(p);if(st>=beta)return beta;if(st>alpha)alpha=st;if(ply>36)return alpha;
  var L=C.legal(p).filter(function(m){return m.pr||p.b[m.to]||m.fl==='e'});order(L,p);
  for(var i=0;i<L.length;i++){var s=-qs(C.apply(p,L[i]),-beta,-alpha,ply+1,ctx);if(ctx.stop)return 0;if(s>=beta)return beta;if(s>alpha)alpha=s}
  return alpha}
function search(p,d,alpha,beta,ply,ctx){
  if((++ctx.n&1023)===0&&Date.now()>ctx.end)ctx.stop=true;if(ctx.stop)return 0;
  var chk=C.inCheck(p);if(chk&&ply<24)d++;
  if(d<=0)return ctx.q?qs(p,alpha,beta,ply,ctx):ev(p);
  if(p.h>=100)return 0;
  var L=C.legal(p);if(!L.length)return chk?-MATE+ply:0;order(L,p);
  for(var i=0;i<L.length;i++){var s=-search(C.apply(p,L[i]),d-1,-beta,-alpha,ply+1,ctx);if(ctx.stop)return 0;if(s>=beta)return beta;if(s>alpha)alpha=s}
  return alpha}
function think(p,lv,keys,o){
  o=o||{};var P=LEVELS[lv]||LEVELS[2],L=C.legal(p);
  if(!L.length)return null;
  if(L.length===1)return {m:L[0],score:0,depth:0};
  if(P.rnd&&Math.random()<P.rnd)return {m:L[Math.random()*L.length|0],score:0,depth:0};
  var ctx={n:0,end:Date.now()+P.ms*(o.scale||1),stop:false,q:P.q},cnt={},best,bs=0,done=0,d;
  (keys||[]).forEach(function(k){cnt[k]=(cnt[k]||0)+1});
  order(L,p);best=L[0];
  for(d=1;d<=P.d;d++){
    var alpha=-INF,cur=null,cs=-INF;
    for(var i=0;i<L.length;i++){var m=L[i],np=C.apply(p,m);
      var sc=P.noise?-search(np,d-1,-INF,INF,1,ctx):-search(np,d-1,-INF,-alpha,1,ctx);
      if(ctx.stop)break;
      var c=cnt[C.key(np)]||0;if(c>=1&&sc>50)sc-=80*c;if(c>=2&&sc>0)sc=0;
      if(P.noise)sc+=(Math.random()*2-1)*P.noise;
      if(sc>cs){cs=sc;cur=m;alpha=sc}}
    if(ctx.stop)break;
    best=cur;bs=cs;done=d;L.splice(L.indexOf(cur),1);L.unshift(cur);
    if(Math.abs(cs)>MATE-100)break}
  return {m:best,score:bs,depth:done,nodes:ctx.n}}
return {think:think,LEVELS:LEVELS,ev:ev,PST:PST};
})(typeof Chess!=='undefined'?Chess:require('./engine.js'));
if(typeof module!=='undefined')module.exports=AI;
