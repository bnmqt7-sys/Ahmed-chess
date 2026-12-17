// أنظمة البطولات: سويسري (Dutch مبسّط وفق FIDE C.04)، خروج المغلوب، دوري (Berger)
var Tourney=(function(){
var uid=0;function gid(){return 'g'+(++uid)+Math.random().toString(36).slice(2,5)}
function create(o){var ids=o.players.slice(),n=ids.length;if(n<2)throw new Error('min2');
  var t={id:'t'+Date.now().toString(36)+Math.random().toString(36).slice(2,5),name:o.name||'',system:o.system,cat:o.cat||'classic',date:new Date().toISOString(),status:'active',
    names:o.names||{},players:ids.map(function(id,i){return {id:id,rating:(o.ratings&&o.ratings[id])||0,seed:i}}),games:[],round:0,rounds:0,double:!!o.double};
  t.players.sort(function(a,b){return b.rating-a.rating});t.players.forEach(function(p,i){p.seed=i});
  if(t.system==='rr'){t.rounds=(n%2?n:n-1)*(t.double?2:1);genRR(t)}
  else if(t.system==='ko'){t.rounds=Math.ceil(Math.log2(n))}
  else t.rounds=Math.max(1,Math.min(o.rounds||Math.ceil(Math.log2(n)),n-1));
  return t}
function genRR(t){var ids=t.players.map(function(p){return p.id}),m=ids.length%2?ids.concat([null]):ids.slice(),N=m.length,R=N-1,r,i,all=[],bal={};
  ids.forEach(function(x){bal[x]=0});
  for(r=0;r<R;r++){var bd=0;for(i=0;i<N/2;i++){var a=m[i],b=m[N-1-i];if(a&&b){
      var wa=bal[a]!==bal[b]?bal[a]<bal[b]:(i===0?r%2===0:(i+r)%2===1);
      var w=wa?a:b,bk=wa?b:a;bal[w]++;bal[bk]--;all.push({round:r+1,board:++bd,w:w,b:bk})}}
    m.splice(1,0,m.pop())}
  all.forEach(function(g){t.games.push({id:gid(),round:g.round,board:g.board,w:g.w,b:g.b,res:null})});
  if(t.double)all.forEach(function(g){t.games.push({id:gid(),round:g.round+R,board:g.board,w:g.b,b:g.w,res:null})});
  t.round=1}
function real(t){return t.games.filter(function(g){return g.b&&g.res&&g.res!=='bye'&&!g.playoff})}
function info(t){var m={};t.players.forEach(function(p){m[p.id]={id:p.id,rating:p.rating,seed:p.seed,pts:0,w:0,d:0,l:0,opp:[],cols:[],bye:0,played:0,sc:{}}});
  t.games.forEach(function(g){if(!g.res||g.playoff)return;
    if(g.res==='bye'){m[g.w].pts+=1;m[g.w].bye++;m[g.w].w++;return}
    var a=m[g.w],b=m[g.b],s=g.res==='1-0'?[1,0]:g.res==='0-1'?[0,1]:[.5,.5];
    a.pts+=s[0];b.pts+=s[1];a.played++;b.played++;a.opp.push(g.b);b.opp.push(g.w);a.cols.push('w');b.cols.push('b');
    a.sc[g.b]=(a.sc[g.b]||0)+s[0];b.sc[g.w]=(b.sc[g.w]||0)+s[1];
    [[a,s[0]],[b,s[1]]].forEach(function(x){if(x[1]===1)x[0].w++;else if(x[1]===0)x[0].l++;else x[0].d++})});
  return m}
// ---------- السويسري ----------
function colorPref(p){var c=p.cols,n=c.length;if(!n)return {d:'',s:0};var wd=c.filter(function(x){return x==='w'}).length-c.filter(function(x){return x==='b'}).length;
  if(wd>=2||(n>1&&c[n-1]==='w'&&c[n-2]==='w'))return {d:'b',s:3};if(wd<=-2||(n>1&&c[n-1]==='b'&&c[n-2]==='b'))return {d:'w',s:3};
  if(wd>0)return {d:'b',s:2};if(wd<0)return {d:'w',s:2};return {d:c[n-1]==='w'?'b':'w',s:1}}
function swissPair(t){var I=info(t),L=t.players.map(function(p){return I[p.id]});
  L.sort(function(a,b){return b.pts-a.pts||b.rating-a.rating||a.seed-b.seed});
  var rank={};L.forEach(function(p,i){rank[p.id]=i});
  function played(a,b){return a.opp.indexOf(b.id)>=0}
  function clash(a,b){var x=colorPref(a),y=colorPref(b);return x.s===3&&y.s===3&&x.d===y.d}
  function cands(p,rest){var G=rest.filter(function(q){return q.pts===p.pts}),g=G.length+1,h=Math.max(1,Math.floor(g/2)),o=G.slice(h-1).concat(G.slice(0,h-1));
    return o.concat(rest.filter(function(q){return q.pts!==p.pts}))}
  function dfs(list,lv){if(!list.length)return [];var p=list[0],rest=list.slice(1),cs=cands(p,rest);
    for(var i=0;i<cs.length;i++){var q=cs[i];if(lv<3&&played(p,q))continue;if(lv<2&&clash(p,q))continue;
      var r=dfs(rest.filter(function(x){return x!==q}),lv);if(r)return [[p,q]].concat(r)}
    return null}
  var bye=null,pairs=null,lv;
  for(lv=1;lv<=3&&!pairs;lv++){
    if(L.length%2){for(var k=L.length-1;k>=0&&!pairs;k--){if(L[k].bye&&lv<3)continue;var rest=L.filter(function(x,j){return j!==k});var r=dfs(rest,lv);if(r){pairs=r;bye=L[k]}}}
    else pairs=dfs(L,lv)}
  var out=[];pairs.forEach(function(pr){var a=pr[0],b=pr[1],x=colorPref(a),y=colorPref(b),wa;
    if(x.s>y.s)wa=x.d==='w';else if(y.s>x.s)wa=y.d==='b';else if(x.s===0)wa=(out.length%2===0)===(rank[a.id]<rank[b.id]);else wa=rank[a.id]<rank[b.id]?x.d==='w':y.d==='b';
    out.push(wa?{w:a.id,b:b.id}:{w:b.id,b:a.id})});
  return {pairs:out,bye:bye&&bye.id}}
// ---------- خروج المغلوب ----------
function koSize(n){var m=2;while(m<n)m*=2;return m}
function koOrder(m){var o=[1];while(o.length<m){var l=o.length*2+1;o=[].concat.apply([],o.map(function(x){return [x,l-x]}))}return o}
function koMatches(t,r){var by={};t.games.filter(function(g){return g.round===r}).forEach(function(g){(by[g.match]=by[g.match]||[]).push(g)});return by}
function koWinner(gs){var d=gs.filter(function(g){return g.res==='bye'||g.res==='1-0'||g.res==='0-1'}).pop();if(!d)return null;return d.res==='bye'||d.res==='1-0'?d.w:d.b}
function koWinners(t,r){var by=koMatches(t,r);return Object.keys(by).map(Number).sort(function(a,b){return a-b}).map(function(k){return koWinner(by[k])})}
// ---------- الواجهة العامة ----------
function roundDone(t,r){var gs=t.games.filter(function(g){return g.round===r});if(!gs.length)return false;
  if(t.system==='ko'){var by=koMatches(t,r);return Object.keys(by).every(function(k){return koWinner(by[k])})}
  return gs.every(function(g){return g.res})}
function nextRound(t){if(t.status==='done')return [];
  if(t.system==='rr'){if(t.round<t.rounds&&roundDone(t,t.round))t.round++;return []}
  if(t.round&&!roundDone(t,t.round))throw new Error('round-open');
  if(t.round>=t.rounds){t.status='done';return []}
  var r=++t.round,out=[],bd=0;
  if(t.system==='swiss'){var sp=swissPair(t);sp.pairs.forEach(function(p){out.push({id:gid(),round:r,board:++bd,w:p.w,b:p.b,res:null})});
    if(sp.bye)out.push({id:gid(),round:r,board:++bd,w:sp.bye,b:null,res:'bye'})}
  else{var ids;
    if(r===1){var n=t.players.length,m=koSize(n),ord=koOrder(m);ids=ord.map(function(s){return s<=n?t.players[s-1].id:null})}
    else ids=koWinners(t,r-1);
    for(var i=0;i<ids.length;i+=2){var a=ids[i],b=ids[i+1],mt=i/2;
      if(a&&b)out.push({id:gid(),round:r,board:++bd,match:mt,w:a,b:b,res:null});
      else out.push({id:gid(),round:r,board:++bd,match:mt,w:a||b,b:null,res:'bye'})}}
  out.forEach(function(g){t.games.push(g)});return out}
// تسجيل نتيجة. في خروج المغلوب التعادل ينشئ مباراة فاصلة بألوان معكوسة (لا تُحتسب في Elo)
function setResult(t,id,res){var g=t.games.filter(function(x){return x.id===id})[0];
  if(!g||g.res==='bye')throw new Error('bad-game');if(['1-0','0-1','1/2-1/2'].indexOf(res)<0)throw new Error('bad-res');
  if(g.res)throw new Error('already');g.res=res;var po=null;
  if(t.system==='ko'&&res==='1/2-1/2'){po={id:gid(),round:g.round,board:g.board,match:g.match,w:g.b,b:g.w,res:null,playoff:true};t.games.push(po)}
  if(t.system==='ko'&&roundDone(t,t.round)&&t.round>=t.rounds)t.status='done';
  else if(t.system==='rr'&&t.games.every(function(x){return x.res}))t.status='done';
  else if(t.system==='swiss'&&t.round>=t.rounds&&roundDone(t,t.round))t.status='done';
  return {game:g,playoff:po,rated:!g.playoff}}
// ---------- الترتيب وكسر التعادل ----------
function standings(t){var I=info(t),ids=Object.keys(I);
  if(t.system==='ko'){var R=t.rounds,elim={};
    t.players.forEach(function(p){elim[p.id]=0});
    for(var r=1;r<=R;r++){var by=koMatches(t,r);Object.keys(by).forEach(function(k){var w=koWinner(by[k]);if(!w)return;by[k].forEach(function(g){[g.w,g.b].forEach(function(x){if(x&&x!==w&&elim[x]===0)elim[x]=-r})});if(r===R)elim[w]=1})}
    var rows=ids.map(function(id){var p=I[id],e=elim[id];return {id:id,pts:p.pts,w:p.w,d:p.d,l:p.l,rating:p.rating,reach:e===1?R+1:(e<0?-e:(t.round||1)),won:e===1}});
    rows.sort(function(a,b){return (b.won-a.won)||b.reach-a.reach||b.pts-a.pts||b.rating-a.rating});
    rows.forEach(function(x,i){x.rank=i+1});return rows}
  var rows2=ids.map(function(id){var p=I[id],ops=p.opp.map(function(o){return I[o].pts}).sort(function(a,b){return a-b});
    var bh=ops.reduce(function(a,b){return a+b},0),sb=0;p.opp.forEach(function(o){sb+=(p.sc[o]||0)*I[o].pts});
    return {id:id,pts:p.pts,w:p.w,d:p.d,l:p.l,played:p.played,bh:bh,bh1:bh-(ops[0]||0),sb:sb,rating:p.rating,sc:p.sc}});
  var key=t.system==='swiss'?['pts','bh1','bh','sb','w']:['pts','sb','w'];
  rows2.sort(function(a,b){for(var i=0;i<key.length;i++){var d=b[key[i]]-a[key[i]];if(d)return d}
    var de=(b.sc[a.id]||0)-(a.sc[b.id]||0);if(de)return de>0?1:-1;return b.rating-a.rating});
  rows2.forEach(function(x,i){x.rank=i+1});return rows2}
return {create:create,nextRound:nextRound,setResult:setResult,standings:standings,roundDone:roundDone,info:info,swissPair:swissPair}})();
if(typeof module!=='undefined')module.exports=Tourney;
