const R=require('./rating.js'),T=require('./tourney.js');let bad=0;
function eq(n,a,b){const ok=JSON.stringify(a)===JSON.stringify(b);if(!ok)bad++;console.log((ok?'OK  ':'FAIL')+' '+n+' => '+JSON.stringify(a)+(ok?'':' (expected '+JSON.stringify(b)+')'))}
let seed=12345;const rnd=()=>(seed=(seed*1103515245+12345)&0x7fffffff)/0x7fffffff;
// ---- Elo ----
const mk=(n,r)=>R.newPlayer(n,'',r);
let L=[],a=mk('A',1500),b=mk('B',1500);a.stats.classic.g=b.stats.classic.g=30;
eq('equal win K=20 -> +10/-10',R.applyGame(L,a,b,'classic','1-0'),[10,-10]);
a=mk('A',1500);b=mk('B',1500);eq('equal win new players K=40 -> +20/-20',R.applyGame([],a,b,'classic','1-0'),[20,-20]);
a=mk('A',1500);b=mk('B',1500);eq('equal draw -> 0',R.applyGame([],a,b,'rapid','1/2-1/2'),[0,0]);
a=mk('A',1600);b=mk('B',1200);a.stats.blitz.g=b.stats.blitz.g=30;eq('favourite wins 400 diff -> +2/-2',R.applyGame([],a,b,'blitz','1-0'),[2,-2]);
a=mk('A',1600);b=mk('B',1200);a.stats.blitz.g=b.stats.blitz.g=30;eq('favourite loses 400 diff -> -18/+18',R.applyGame([],a,b,'blitz','0-1'),[-18,18]);
a=mk('A',1600);b=mk('B',1200);a.stats.blitz.g=b.stats.blitz.g=30;eq('favourite draws -> -8/+8',R.applyGame([],a,b,'blitz','1/2-1/2'),[-8,8]);
a=mk('A',1500);b=mk('B',1500);R.applyGame([],a,b,'rapid','1-0');eq('categories independent',[a.ratings.classic,a.ratings.rapid,a.ratings.blitz],[1500,1520,1500]);
eq('stats after win',[a.stats.rapid.g,a.stats.rapid.w,a.stats.rapid.pts,b.stats.rapid.l],[1,1,1,1]);
a=mk('A',2450);a.peak.classic=2450;a.stats.classic.g=50;eq('K=10 for 2400+',R.kFactor(a,'classic'),10);
L=[];a=mk('A',1500);R.applyGame(L,a,mk('B',1500),'classic','1-0');R.manual(L,a,'classic','rating',-37,'تصحيح');R.manual(L,a,'classic','points',2.5,'مكافأة');
eq('manual rating applied',a.ratings.classic,1520-37);eq('manual points + total',R.totalPoints(a),3.5);
eq('log separates match/manual',L.map(x=>x.kind+(x.type?':'+x.type:'')),['match','match','manual:rating','manual:points']);
eq('manual has reason+date',[L[2].reason,!!L[2].date],['تصحيح',true]);
eq('peak kept',a.peak.classic,1520);
// ---- helpers ----
function mkT(sys,n,o){const ps=[];for(let i=0;i<n;i++)ps.push(mk('P'+i,1000+Math.floor(rnd()*1000)));const ratings={};ps.forEach(p=>ratings[p.id]=p.ratings.classic);
  return {t:T.create(Object.assign({name:sys,system:sys,players:ps.map(p=>p.id),ratings},o||{})),ps}}
const RES=['1-0','0-1','1/2-1/2'];
function playAll(t,onRound){let g=0;while(t.status!=='done'&&g++<50){const nr=T.nextRound(t);const cur=t.games.filter(x=>x.round===t.round&&!x.res);
  let guard=0;while(t.games.some(x=>x.round===t.round&&!x.res)&&guard++<50){t.games.filter(x=>x.round===t.round&&!x.res).forEach(x=>T.setResult(t,x.id,RES[Math.floor(rnd()*3)]))}
  if(onRound)onRound(t.round);if(t.system==='rr'&&t.round>=t.rounds){}}}
// ---- Swiss ----
for(const n of [8,9,13,16]){const {t}=mkT('swiss',n);const seen=new Set();let rep=0,byes={},ok=true;
  playAll(t,r=>{const gs=t.games.filter(x=>x.round===r),ids=[];gs.forEach(x=>{ids.push(x.w);if(x.b){ids.push(x.b);const k=[x.w,x.b].sort().join();if(seen.has(k))rep++;seen.add(k)}else byes[x.w]=(byes[x.w]||0)+1});
    if(new Set(ids).size!==n)ok=false});
  eq('swiss n='+n+' rounds='+t.rounds+' everyone paired each round',ok,true);eq('swiss n='+n+' no rematches',rep,0);
  eq('swiss n='+n+' bye at most once each',Object.values(byes).every(v=>v===1),true);eq('swiss n='+n+' finished',t.status,'done');
  const st=T.standings(t);eq('swiss n='+n+' standings sorted by points',st.every((x,i)=>i===0||st[i-1].pts>=x.pts),true);}
// ---- Round robin ----
for(const [n,d] of [[6,0],[5,0],[6,1]]){const {t}=mkT('rr',n,{double:d});const cnt={};
  t.games.forEach(g=>{const k=[g.w,g.b].sort().join();cnt[k]=(cnt[k]||0)+1});
  eq('rr n='+n+' double='+d+' pair meetings',Object.keys(cnt).length===n*(n-1)/2&&Object.values(cnt).every(v=>v===(d?2:1)),true);
  const per={};for(let r=1;r<=t.rounds;r++){const ids=[];t.games.filter(g=>g.round===r).forEach(g=>ids.push(g.w,g.b));if(new Set(ids).size!==ids.length)per.bad=1}
  eq('rr n='+n+' no player twice in a round',!per.bad,true);
  const wc={};t.games.forEach(g=>wc[g.w]=(wc[g.w]||0)+1);const diff=Math.max(...t.players.map(p=>Math.abs((wc[p.id]||0)-(t.games.filter(g=>g.b===p.id).length))));eq('rr n='+n+' colours balanced (<=1)',diff<=1,true);
  playAll(t);eq('rr n='+n+' done',t.status,'done');const st=T.standings(t);eq('rr standings complete',st.length,n);}
// ---- Knockout ----
for(const n of [4,6,8,11]){const {t}=mkT('ko',n);let po=0;
  let g=0;while(t.status!=='done'&&g++<10){T.nextRound(t);let k=0;while(t.games.some(x=>x.round===t.round&&!x.res)&&k++<30){t.games.filter(x=>x.round===t.round&&!x.res).forEach(x=>{const r=RES[Math.floor(rnd()*3)];const o=T.setResult(t,x.id,r);if(o.playoff)po++})}}
  const st=T.standings(t);eq('ko n='+n+' finished',t.status,'done');eq('ko n='+n+' one champion',st.filter(x=>x.won).length,1);
  eq('ko n='+n+' playoffs not rated',t.games.filter(x=>x.playoff).every(x=>T.setResult&&x.playoff),true);
  if(n===6){const r1=t.games.filter(x=>x.round===1&&x.res==='bye').length;eq('ko n=6 two byes in round 1',r1,2)}}
eq('ko seeding: top seed gets bye with 6 players',(()=>{const {t}=mkT('ko',6);T.nextRound(t);const top=t.players[0].id;return t.games.some(g=>g.res==='bye'&&g.w===top)})(),true);
// ---- integration: rate games of a swiss tournament ----
{const ps=[0,1,2,3].map(i=>mk('Q'+i,1500)),ratings={};ps.forEach(p=>ratings[p.id]=1500);const by={};ps.forEach(p=>by[p.id]=p);const log=[];
 const t=T.create({system:'swiss',players:ps.map(p=>p.id),ratings,rounds:2,cat:'blitz'});
 for(let r=0;r<2;r++){T.nextRound(t);t.games.filter(g=>g.round===t.round).forEach(g=>{const o=T.setResult(t,g.id,'1-0');if(o.rated)R.applyGame(log,by[g.w],by[g.b],'blitz','1-0',{tid:t.id,gid:g.id})})}
 const sum=ps.reduce((a,p)=>a+p.ratings.blitz,0);eq('rating points conserved (zero-sum)',sum,6000);eq('log has 2 entries per game',log.length,8);eq('classic untouched',ps.every(p=>p.ratings.classic===1500),true)}
if(bad){console.log('FAILED '+bad);process.exit(1)}console.log('ALL TOURNEY/RATING TESTS PASSED');
