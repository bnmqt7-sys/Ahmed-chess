// نظام تصنيف Elo بآلية FIDE (جدول التحويل 8.1b) — ثلاثة تصنيفات: كلاسيك / رابيد / بليتز
// تنبيه: التصنيف داخل التطبيق غير رسمي وغير معتمد من FIDE.
var Rating=(function(){
var CATS=['classic','rapid','blitz'];
var TB=[[3,.50],[10,.51],[17,.52],[25,.53],[32,.54],[39,.55],[46,.56],[53,.57],[61,.58],[68,.59],[76,.60],[83,.61],[91,.62],[98,.63],[106,.64],[113,.65],[121,.66],[129,.67],[137,.68],[145,.69],[153,.70],[162,.71],[170,.72],[179,.73],[188,.74],[197,.75],[206,.76],[215,.77],[225,.78],[235,.79],[245,.80],[256,.81],[267,.82],[278,.83],[290,.84],[302,.85],[315,.86],[328,.87],[344,.88],[357,.89],[374,.90],[391,.91],[411,.92]];
function pd(d){d=Math.min(400,Math.abs(d));for(var i=0;i<TB.length;i++)if(d<=TB[i][0])return TB[i][1];return .92}
function expected(ra,rb){var p=pd(ra-rb);return ra>=rb?p:1-p}
function rnd(x){return x<0?-Math.round(-x):Math.round(x)}
function stat0(){return {g:0,w:0,l:0,d:0,pts:0}}
function newPlayer(name,avatar,init){var r=init||{};
  function v(c){return typeof r==='number'?r:(r[c]==null?1200:+r[c])}
  var p={id:'p'+Date.now().toString(36)+Math.random().toString(36).slice(2,6),name:name,avatar:avatar||'',ratings:{},peak:{},stats:{},bonus:0,created:Date.now()};
  p.init={};CATS.forEach(function(c){p.ratings[c]=v(c);p.peak[c]=v(c);p.init[c]=v(c);p.stats[c]=stat0()});return p}
// K: 40 لأول 30 مباراة، 10 إذا بلغ اللاعب 2400 يوماً، وإلا 20
function kFactor(p,c){if(p.stats[c].g<30)return 40;if(p.peak[c]>=2400)return 10;return 20}
function change(ra,rb,score,k){return rnd(k*(score-expected(ra,rb)))}
function sc(res){return res==='1-0'?[1,0]:res==='0-1'?[0,1]:[.5,.5]}
function log(L,e){e.id='l'+Date.now().toString(36)+Math.random().toString(36).slice(2,5);e.date=e.date||new Date().toISOString();L.push(e);return e}
function bump(p,c,s){var t=p.stats[c];t.g++;t.pts+=s;if(s===1)t.w++;else if(s===0)t.l++;else t.d++}
// تطبيق نتيجة مباراة: يحدّث اللاعبين ويُسجّل التغيير في L ويعيد [تغيير الأبيض، تغيير الأسود]
function applyGame(L,W,B,cat,res,ctx){ctx=ctx||{};var s=sc(res),rw=W.ratings[cat],rb=B.ratings[cat],kw=kFactor(W,cat),kb=kFactor(B,cat),
  dw=change(rw,rb,s[0],kw),db=change(rb,rw,s[1],kb);
  bump(W,cat,s[0]);bump(B,cat,s[1]);W.ratings[cat]=rw+dw;B.ratings[cat]=rb+db;
  W.peak[cat]=Math.max(W.peak[cat],W.ratings[cat]);B.peak[cat]=Math.max(B.peak[cat],B.ratings[cat]);
  var base={kind:'match',cat:cat,res:res,tid:ctx.tid||null,gid:ctx.gid||null,date:ctx.date};
  log(L,Object.assign({pid:W.id,opp:B.id,color:'w',score:s[0],k:kw,before:rw,after:W.ratings[cat],delta:dw},base));
  log(L,Object.assign({pid:B.id,opp:W.id,color:'b',score:s[1],k:kb,before:rb,after:B.ratings[cat],delta:db},base));
  return [dw,db]}
// تعديل يدوي: type = 'rating' (يغيّر Elo) أو 'points' (يغيّر مجموع النقاط). delta موجب أو سالب
function manual(L,p,cat,type,delta,reason){delta=+delta;if(!isFinite(delta)||delta===0)throw new Error('delta');
  if(type==='rating'){var b=p.ratings[cat];p.ratings[cat]=Math.max(0,b+delta);p.peak[cat]=Math.max(p.peak[cat],p.ratings[cat]);
    return log(L,{kind:'manual',type:'rating',cat:cat,pid:p.id,before:b,after:p.ratings[cat],delta:p.ratings[cat]-b,reason:reason||''})}
  var b2=p.bonus;p.bonus=b2+delta;return log(L,{kind:'manual',type:'points',cat:cat,pid:p.id,before:b2,after:p.bonus,delta:delta,reason:reason||''})}
function totalPoints(p){return CATS.reduce(function(a,c){return a+p.stats[c].pts},0)+(p.bonus||0)}
var o={CATS:CATS,expected:expected,kFactor:kFactor,change:change,applyGame:applyGame,manual:manual,newPlayer:newPlayer,totalPoints:totalPoints,pd:pd};return o})();
if(typeof module!=='undefined')module.exports=Rating;
