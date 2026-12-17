var Chess=(function(){
var START='rnbqkbnr/pppppppp/8/8/8/8/PPPPPPPP/RNBQKBNR w KQkq - 0 1';
var KN=[[1,2],[2,1],[-1,2],[-2,1],[1,-2],[2,-1],[-1,-2],[-2,-1]],KG=[[1,0],[-1,0],[0,1],[0,-1],[1,1],[1,-1],[-1,1],[-1,-1]],DG=[[1,1],[1,-1],[-1,1],[-1,-1]],OR=[[1,0],[-1,0],[0,1],[0,-1]];
function isW(p){return p<'a'}
function nm(s){return 'abcdefgh'[s&7]+(8-(s>>3))}
function sq(n){return (8-+n[1])*8+'abcdefgh'.indexOf(n[0])}
function parse(fen){
  var a=fen.trim().split(/\s+/),b=[],i,ch;
  if(a.length<2)throw new Error('FEN');
  for(i=0;i<a[0].length;i++){ch=a[0][i];if(ch==='/')continue;
    if(ch>='1'&&ch<='8'){for(var j=0;j<+ch;j++)b.push(null)}
    else if('pnbrqkPNBRQK'.indexOf(ch)>=0)b.push(ch);else throw new Error('FEN')}
  if(b.length!==64)throw new Error('FEN');
  if(b.filter(function(x){return x==='K'}).length!==1||b.filter(function(x){return x==='k'}).length!==1)throw new Error('FEN');
  if(a[1]!=='w'&&a[1]!=='b')throw new Error('FEN');
  var ep=-1;if(a[3]&&a[3]!=='-'){if(!/^[a-h][36]$/.test(a[3]))throw new Error('FEN');ep=sq(a[3])}
  return {b:b,t:a[1],c:(a[2]&&a[2]!=='-')?a[2].replace(/[^KQkq]/g,''):'',ep:ep,h:+a[4]||0,f:+a[5]||1};
}
function toFen(p){var o='',r,f,e,x;
  for(r=0;r<8;r++){e=0;for(f=0;f<8;f++){x=p.b[r*8+f];if(!x)e++;else{if(e){o+=e;e=0}o+=x}}if(e)o+=e;if(r<7)o+='/'}
  return o+' '+p.t+' '+(p.c||'-')+' '+(p.ep<0?'-':nm(p.ep))+' '+p.h+' '+p.f}
function attacked(b,s,byW){
  var r=s>>3,f=s&7,i,x,rr,ff,d,pr=byW?r+1:r-1,P=byW?'P':'p',N=byW?'N':'n',K=byW?'K':'k',B=byW?'B':'b',R=byW?'R':'r',Q=byW?'Q':'q';
  if(pr>=0&&pr<8){if(f>0&&b[pr*8+f-1]===P)return true;if(f<7&&b[pr*8+f+1]===P)return true}
  for(i=0;i<8;i++){
    rr=r+KN[i][0];ff=f+KN[i][1];if(rr>=0&&rr<8&&ff>=0&&ff<8&&b[rr*8+ff]===N)return true;
    rr=r+KG[i][0];ff=f+KG[i][1];if(rr>=0&&rr<8&&ff>=0&&ff<8&&b[rr*8+ff]===K)return true}
  for(i=0;i<8;i++){d=i<4?DG[i]:OR[i-4];rr=r+d[0];ff=f+d[1];
    while(rr>=0&&rr<8&&ff>=0&&ff<8){x=b[rr*8+ff];if(x){if(x===Q||x===(i<4?B:R))return true;break}rr+=d[0];ff+=d[1]}}
  return false}
function add(m,from,to,promo){if(promo){['q','r','b','n'].forEach(function(c){m.push({from:from,to:to,pr:c})})}else m.push({from:from,to:to})}
function pseudo(p){
  var b=p.b,w=p.t==='w',m=[],s,x,r,f,t,i,rr,ff,y,d,k;
  for(s=0;s<64;s++){x=b[s];if(!x||isW(x)!==w)continue;r=s>>3;f=s&7;t=x.toLowerCase();
    if(t==='p'){
      var dir=w?-1:1,sr=w?6:1,pr=w?0:7;rr=r+dir;
      if(rr>=0&&rr<8){
        if(!b[rr*8+f]){add(m,s,rr*8+f,rr===pr);if(r===sr&&!b[(rr+dir)*8+f])m.push({from:s,to:(rr+dir)*8+f,fl:'d'})}
        for(var df=-1;df<=1;df+=2){ff=f+df;if(ff<0||ff>7)continue;y=b[rr*8+ff];
          if(y&&isW(y)!==w)add(m,s,rr*8+ff,rr===pr);
          else if(!y&&rr*8+ff===p.ep)m.push({from:s,to:p.ep,fl:'e'})}}
    }else if(t==='n'||t==='k'){
      var D=t==='n'?KN:KG;
      for(i=0;i<8;i++){rr=r+D[i][0];ff=f+D[i][1];if(rr<0||rr>7||ff<0||ff>7)continue;y=b[rr*8+ff];if(!y||isW(y)!==w)m.push({from:s,to:rr*8+ff})}
      if(t==='k'){var h=w?56:0;
        if(s===h+4&&!attacked(b,s,!w)){
          if(p.c.indexOf(w?'K':'k')>=0&&b[h+7]===(w?'R':'r')&&!b[h+5]&&!b[h+6]&&!attacked(b,h+5,!w)&&!attacked(b,h+6,!w))m.push({from:s,to:h+6,fl:'k'});
          if(p.c.indexOf(w?'Q':'q')>=0&&b[h]===(w?'R':'r')&&!b[h+1]&&!b[h+2]&&!b[h+3]&&!attacked(b,h+3,!w)&&!attacked(b,h+2,!w))m.push({from:s,to:h+2,fl:'q'})}}
    }else{
      for(i=0;i<8;i++){
        if(t==='b'&&i>3)break;if(t==='r'&&i<4)continue;
        d=i<4?DG[i]:OR[i-4];rr=r+d[0];ff=f+d[1];
        while(rr>=0&&rr<8&&ff>=0&&ff<8){y=b[rr*8+ff];if(!y)m.push({from:s,to:rr*8+ff});else{if(isW(y)!==w)m.push({from:s,to:rr*8+ff});break}rr+=d[0];ff+=d[1]}}
    }}
  return m}
function apply(p,m){
  var b=p.b.slice(),x=b[m.from],w=isW(x),t=x.toLowerCase(),cap=b[m.to],c=p.c,ep=-1;
  b[m.from]=null;
  if(m.fl==='e')b[m.to+(w?8:-8)]=null;
  b[m.to]=m.pr?(w?m.pr.toUpperCase():m.pr):x;
  if(m.fl==='k'){b[m.to+1]=null;b[m.to-1]=w?'R':'r'}
  if(m.fl==='q'){b[m.to-2]=null;b[m.to+1]=w?'R':'r'}
  if(m.fl==='d')ep=(m.from+m.to)/2;
  if(t==='k')c=c.replace(w?/[KQ]/g:/[kq]/g,'');
  var rm={0:'q',7:'k',56:'Q',63:'K'};
  if(rm[m.from])c=c.replace(rm[m.from],'');
  if(rm[m.to])c=c.replace(rm[m.to],'');
  return {b:b,t:w?'b':'w',c:c,ep:ep,h:(t==='p'||cap||m.fl==='e')?0:p.h+1,f:p.f+(w?0:1)}}
function inCheck(p){var w=p.t==='w',k=p.b.indexOf(w?'K':'k');return k>=0&&attacked(p.b,k,!w)}
function legal(p){var w=p.t==='w',k=w?'K':'k';
  return pseudo(p).filter(function(m){var n=apply(p,m),ks=n.b.indexOf(k);return ks<0||!attacked(n.b,ks,!w)})}
function san(p,m,L){
  L=L||legal(p);var x=p.b[m.from],t=x.toUpperCase(),s;
  if(m.fl==='k')s='O-O';else if(m.fl==='q')s='O-O-O';
  else{var cap=p.b[m.to]||m.fl==='e';
    if(t==='P'){s=cap?nm(m.from)[0]+'x':'';s+=nm(m.to);if(m.pr)s+='='+m.pr.toUpperCase()}
    else{s=t;var o=L.filter(function(q){return q!==m&&q.to===m.to&&p.b[q.from]===x});
      if(o.length){
        var sf=o.every(function(q){return (q.from&7)!==(m.from&7)}),sr=o.every(function(q){return (q.from>>3)!==(m.from>>3)});
        s+=sf?nm(m.from)[0]:sr?nm(m.from)[1]:nm(m.from)}
      s+=(cap?'x':'')+nm(m.to)}}
  var n=apply(p,m);if(inCheck(n))s+=legal(n).length?'+':'#';return s}
function insufficient(p){
  var o=[],i;for(i=0;i<64;i++){var x=p.b[i];if(x&&x.toLowerCase()!=='k')o.push([x.toLowerCase(),i])}
  if(!o.length)return true;
  if(o.length===1)return o[0][0]==='n'||o[0][0]==='b';
  if(o.every(function(a){return a[0]==='b'})){var c=(o[0][1]>>3)+(o[0][1]&7)&1;return o.every(function(a){return ((a[1]>>3)+(a[1]&7)&1)===c})}
  return false}
function hasMat(p,w){var n=0,i,x;
  for(i=0;i<64;i++){x=p.b[i];if(!x||isW(x)!==w)continue;x=x.toLowerCase();if(x==='p'||x==='r'||x==='q')return true;if(x==='n'||x==='b')n++}
  return n>=2}
function key(p){var f=toFen(p).split(' '),e=pseudo(p).some(function(m){return m.fl==='e'});return f[0]+' '+f[1]+' '+f[2]+' '+(e?f[3]:'-')}
function perft(p,d){if(!d)return 1;var L=legal(p);if(d===1)return L.length;var n=0;for(var i=0;i<L.length;i++)n+=perft(apply(p,L[i]),d-1);return n}
class Game{
  constructor(fen){this.load(fen||START)}
  load(fen){this.p=parse(fen);this.hist=[];this.redoS=[];this.keys=[key(this.p)];this._l=null}
  legalMoves(){return this._l||(this._l=legal(this.p))}
  inCheck(){return inCheck(this.p)}
  fen(){return toFen(this.p)}
  find(from,to,pr){return this.legalMoves().find(function(m){return m.from===from&&m.to===to&&(m.pr||'')===(pr||'')})}
  play(m){
    var L=this.legalMoves();if(L.indexOf(m)<0)return null;
    var rec={m:m,san:san(this.p,m,L),prev:this.p,cap:this.p.b[m.to]||(m.fl==='e'?(this.p.t==='w'?'p':'P'):null)};
    this.p=apply(this.p,m);this.hist.push(rec);this.redoS=[];this.keys.push(key(this.p));this._l=null;return rec}
  undo(){var r=this.hist.pop();if(!r)return null;this.p=r.prev;this.keys.pop();this.redoS.push(r);this._l=null;return r}
  redo(){var r=this.redoS.pop();if(!r)return null;this.p=apply(this.p,r.m);this.hist.push(r);this.keys.push(key(this.p));this._l=null;return r}
  status(){
    var p=this.p,L=this.legalMoves();
    if(!L.length)return inCheck(p)?{over:1,res:p.t==='w'?'0-1':'1-0',why:'mate'}:{over:1,res:'1/2-1/2',why:'stale'};
    if(insufficient(p))return {over:1,res:'1/2-1/2',why:'insuf'};
    var k=this.keys[this.keys.length-1],n=0;this.keys.forEach(function(x){if(x===k)n++});
    if(n>=3)return {over:1,res:'1/2-1/2',why:'rep'};
    if(p.h>=100)return {over:1,res:'1/2-1/2',why:'fifty'};
    return {over:0}}
}
return {START:START,Game:Game,parse:parse,toFen:toFen,legal:legal,apply:apply,san:san,nm:nm,sq:sq,perft:perft,hasMat:hasMat,insufficient:insufficient,inCheck:inCheck,key:key};
})();
if(typeof module!=='undefined')module.exports=Chess;
