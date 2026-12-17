// منطق الأقسام: اللاعبون، البطولات، التصنيف، الإحصائيات، الساعة، الإعدادات (يعتمد على Rating و Tourney)
(function(){
var $=function(s,r){return (r||document).querySelector(s)},$$=function(s,r){return Array.prototype.slice.call((r||document).querySelectorAll(s))};
var CN={classic:'كلاسيك',rapid:'رابيد',blitz:'بليتز'},CATS=Rating.CATS,SN={swiss:'سويسري',ko:'خروج المغلوب',rr:'دوري'},VER='1.0.0';
var PT={home:'الرئيسية',tour:'البطولات',matches:'المباريات',players:'اللاعبون',rating:'التصنيف',stats:'الإحصائيات',clock:'ساعة الشطرنج',settings:'الإعدادات'};
function load(){try{var d=JSON.parse(localStorage.getItem('adenDB'));if(d&&d.players)return d}catch(e){}return {v:1,players:[],tournaments:[],matches:[],log:[]}}
var D=load(),U={page:'home',tid:null,round:0,rcat:'classic',pid:null,pt:'log',fm:{w:'',b:'',cat:'classic'},av:'',q:''};
function save(){try{localStorage.setItem('adenDB',JSON.stringify(D));return 1}catch(e){toast('تعذّر الحفظ: مساحة التخزين ممتلئة');return 0}}
function esc(x){return String(x==null?'':x).replace(/[&<>"']/g,function(c){return {'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]})}
function P(id){return D.players.filter(function(p){return p.id===id})[0]}
function T(id){return D.tournaments.filter(function(t){return t.id===id})[0]}
function nm(id,t){var p=P(id);return p?p.name:((t&&t.names&&t.names[id])||'لاعب محذوف')}
function ini(n){var w=String(n).trim().split(/\s+/);return ((w[0]||'?')[0]+(w[1]?w[1][0]:'')).toUpperCase()}
function av(p,c){return p&&p.avatar?'<img class="av '+(c||'')+'" alt="" src="'+esc(p.avatar)+'">':'<span class="av '+(c||'')+'">'+esc(ini(p?p.name:'؟'))+'</span>'}
function dl(d){return '<span class="dl '+(d>0?'pos':d<0?'neg':'')+'">'+(d>0?'+':d<0?'−':'±')+Math.abs(d)+'</span>'}
function ico(n,c){return '<svg class="i '+(c||'')+'"><use href="#i-'+n+'"/></svg>'}
function toast(m){var e=$('#toast');if(!e){e=document.createElement('div');e.id='toast';document.body.appendChild(e)}e.textContent=m;e.hidden=false;clearTimeout(toast.t);toast.t=setTimeout(function(){e.hidden=true},3200)}
function sheet(h){$('#shb').innerHTML=h;$('#sh').hidden=false}function closeSheet(){$('#sh').hidden=true;$('#shb').innerHTML=''}
function ask(msg,act,data,ok){sheet('<h3>تأكيد</h3><p style="line-height:1.7">'+msg+'</p><div class="acts"><button data-act="close">إلغاء</button><button class="pri" data-act="'+act+'" '+(data||'')+'>'+(ok||'تأكيد')+'</button></div>')}
function resTxt(r){return r==='1-0'?'1-0':r==='0-1'?'0-1':'½-½'}
function lastDone(t){return t.games.filter(function(g){return g.res&&g.res!=='bye'}).length}
function gamesOf(gid){var o={};D.log.forEach(function(e){if(e.gid===gid&&e.kind==='match')o[e.color]=e});return o}
function cups(pid){var c=[0,0,0];D.tournaments.forEach(function(t){if(t.status!=='done')return;var s=Tourney.standings(t);for(var i=0;i<3;i++)if(s[i]&&s[i].id===pid)c[i]++});return c}
function totalGames(){return D.log.filter(function(e){return e.kind==='match'&&e.color==='w'}).length}
// ---------------- التنقل ----------------
function go(p){U.page=p;$$('.page').forEach(function(e){e.classList.toggle('on',e.id==='pg-'+p)});$$('#bn button').forEach(function(b){var on=b.dataset.go===p;b.classList.toggle('on',on);if(on)try{b.scrollIntoView({inline:'center',block:'nearest'})}catch(e){}});
  $('#ptitle').textContent=PT[p];var pg=$('#pages');pg.scrollTop=0;draw()}
window.AdenNav=go;
function draw(){var f={home:rHome,tour:rTour,matches:rMatches,players:rPlayers,rating:rRating,stats:rStats,settings:rSettings,clock:function(){}}[U.page];if(f)f()}
// ---------------- الرئيسية ----------------
function rHome(){var act=D.tournaments.filter(function(t){return t.status==='active'}),top=D.players.slice().sort(function(a,b){return b.ratings.classic-a.ratings.classic}).slice(0,3);
  var h='<div class="card br" style="text-align:center"><div style="font-size:2.4rem">♞</div><h2 style="margin:4px 0 2px;color:#fff">شطرنج عدن</h2><div class="fm">بطولات · لاعبون · تصنيف · ساعة</div></div>'+
  '<div class="grid3" style="margin-bottom:12px"><div class="tile"><b>'+D.players.length+'</b><small>لاعب</small></div><div class="tile"><b>'+D.tournaments.length+'</b><small>بطولة</small></div><div class="tile"><b>'+totalGames()+'</b><small>مباراة محتسبة</small></div></div>'+
  '<div class="grid2" style="margin-bottom:12px"><button class="qa" data-go="matches">'+ico('board')+'العب الآن</button><button class="qa" data-act="nt">'+ico('trophy')+'بطولة جديدة</button><button class="qa" data-act="np">'+ico('users')+'إضافة لاعب</button><button class="qa" data-go="clock">'+ico('clock')+'ساعة الشطرنج</button></div>';
  h+='<div class="card"><h3>البطولات الجارية</h3>'+(act.length?act.slice(0,3).map(trRow).join(''):'<div class="empty">لا توجد بطولات جارية</div>')+'</div>';
  h+='<div class="card"><h3>الأعلى تصنيفاً (كلاسيك)</h3>'+(top.length?top.map(function(p,i){return '<div class="pr" data-act="pl" data-id="'+p.id+'"><b style="color:var(--ac)">'+(i+1)+'</b>'+av(p)+'<div class="nm"><b>'+esc(p.name)+'</b></div><span class="rt">'+p.ratings.classic+'</span></div>'}).join(''):'<div class="empty">أضف لاعبين لتظهر الترتيبات هنا</div>')+'</div>';
  $('#pg-home').innerHTML=h}
// ---------------- اللاعبون ----------------
function rPlayers(){var q=U.q.trim().toLowerCase(),L=D.players.slice().sort(function(a,b){return b.ratings.classic-a.ratings.classic}).filter(function(p){return !q||p.name.toLowerCase().indexOf(q)>=0});
  var h='<div class="hd"><h2>اللاعبون ('+D.players.length+')</h2><button class="pri ib2" data-act="np">'+ico('plus')+'إضافة</button></div>';
  if(D.players.length>6)h+='<input class="in" id="pq" type="search" placeholder="بحث بالاسم…" value="'+esc(U.q)+'" style="margin-bottom:10px">';
  h+=L.length?L.map(function(p){return '<div class="pr" data-act="pl" data-id="'+p.id+'">'+av(p)+'<div class="nm"><b>'+esc(p.name)+'</b><small>كلاسيك '+p.ratings.classic+' · رابيد '+p.ratings.rapid+' · بليتز '+p.ratings.blitz+'</small></div>'+ico('back')+'</div>'}).join(''):'<div class="empty">'+(D.players.length?'لا نتائج':'لا يوجد لاعبون بعد. اضغط «إضافة» لإنشاء أول لاعب.')+'</div>';
  $('#pg-players').innerHTML=h}
function playerForm(p){U.av=p?p.avatar||'':'';sheet('<h3>'+(p?'تعديل اللاعب':'إضافة لاعب')+'</h3><div style="display:flex;align-items:center;gap:12px"><div id="avp">'+(U.av?'<img class="av lg2" src="'+esc(U.av)+'">':'<span class="av lg2">'+esc(ini(p?p.name:'؟'))+'</span>')+'</div><div style="flex:1"><label class="fl" style="margin-top:0">الصورة الشخصية (اختياري)</label><input type="file" id="pf" accept="image/*"><div><button class="sm" data-act="avclr" style="margin-top:6px">إزالة الصورة</button></div></div></div>'+
  '<label class="fl">الاسم</label><input class="in" id="f-name" maxlength="40" value="'+esc(p?p.name:'')+'">'+
  (p?'<div class="fm" style="margin-top:10px">لتغيير التصنيف أو النقاط استخدم «تعديل التصنيف/النقاط» من صفحة اللاعب ليُسجَّل السبب والتاريخ.</div>':'<label class="fl">التصنيف الابتدائي (Elo)</label><div class="grid3"><div><small>كلاسيك</small><input class="in" type="number" id="f-classic" value="1200" min="0" max="3500"></div><div><small>رابيد</small><input class="in" type="number" id="f-rapid" value="1200" min="0" max="3500"></div><div><small>بليتز</small><input class="in" type="number" id="f-blitz" value="1200" min="0" max="3500"></div></div>')+
  '<div class="acts"><button data-act="close">إلغاء</button><button class="pri" data-act="plsave" data-id="'+(p?p.id:'')+'">حفظ</button></div>')}
function resize(file,cb){var r=new FileReader();r.onload=function(){var im=new Image();im.onload=function(){var c=document.createElement('canvas'),s=160;c.width=c.height=s;var x=c.getContext('2d'),m=Math.min(im.width,im.height);x.drawImage(im,(im.width-m)/2,(im.height-m)/2,m,m,0,0,s,s);cb(c.toDataURL('image/jpeg',.82))};im.onerror=function(){toast('تعذّر قراءة الصورة')};im.src=r.result};r.readAsDataURL(file)}
function profile(id){var p=P(id);if(!p)return;U.pid=id;var cp=cups(id),tg=CATS.reduce(function(a,c){return a+p.stats[c].g},0),tw=CATS.reduce(function(a,c){return a+p.stats[c].w},0),tl=CATS.reduce(function(a,c){return a+p.stats[c].l},0),td=CATS.reduce(function(a,c){return a+p.stats[c].d},0);
  var h='<div class="pcard"><div class="big">'+p.ratings.classic+'</div><div class="ctr">'+av(p,'lg2')+'<h2>'+esc(p.name)+'</h2><small>التصنيف الكلاسيكي الحالي</small></div>'+
  '<div class="cups"><div><svg class="i" style="color:#f2c744"><use href="#i-cup"/></svg><b>'+cp[0]+'</b><small>المركز الأول</small></div><div><svg class="i" style="color:#c9d1de"><use href="#i-cup"/></svg><b>'+cp[1]+'</b><small>الثاني</small></div><div><svg class="i" style="color:#cd7f32"><use href="#i-cup"/></svg><b>'+cp[2]+'</b><small>الثالث</small></div></div>'+
  '<div class="sr"><span>المباريات</span><b>'+tg+'</b></div><div class="sr"><span>فوز / تعادل / خسارة</span><b>'+tw+' / '+td+' / '+tl+'</b></div><div class="sr"><span>إجمالي النقاط</span><b>'+Rating.totalPoints(p)+'</b></div></div>'+
  '<div class="lg3">'+CATS.map(function(c){var s=p.stats[c];return '<div class="tile"><small>'+CN[c]+'</small><b>'+p.ratings[c]+'</b><em>الأفضل '+p.peak[c]+'</em><em>'+s.g+' مباراة · '+s.pts+' نقطة</em></div>'}).join('')+'</div>'+
  '<div class="acts" style="margin:0 0 10px"><button class="ib2" data-act="ep" data-id="'+id+'">'+ico('edit')+'تعديل</button><button class="ib2" data-act="adj" data-id="'+id+'">± التصنيف/النقاط</button><button class="ib2 dg" data-act="dp" data-id="'+id+'">'+ico('trash')+'حذف</button></div>'+
  '<div class="seg" style="margin-bottom:8px"><button data-act="pt" data-v="log" class="'+(U.pt==='log'?'on':'')+'">المباريات</button><button data-act="pt" data-v="rate" class="'+(U.pt==='rate'?'on':'')+'">سجل التصنيف</button><button data-act="pt" data-v="tour" class="'+(U.pt==='tour'?'on':'')+'">البطولات</button></div>';
  var mine=D.log.filter(function(e){return e.pid===id}).slice().reverse();
  if(U.pt==='log'){var ms=mine.filter(function(e){return e.kind==='match'});h+=ms.length?ms.map(function(e){return '<div class="li"><div>ضد '+esc(nm(e.opp))+' · '+(e.score===1?'فوز':e.score===0?'خسارة':'تعادل')+'<small>'+CN[e.cat]+' · '+(e.color==='w'?'أبيض':'أسود')+' · '+new Date(e.date).toLocaleDateString('ar')+'</small></div><div>'+dl(e.delta)+'</div></div>'}).join(''):'<div class="empty">لا مباريات بعد</div>'}
  else if(U.pt==='rate'){h+=mine.length?mine.map(function(e){var man=e.kind==='manual';return '<div class="li"><div><span class="badge '+(man?'':'ok')+'">'+(man?'تعديل يدوي':'مباراة')+'</span>'+CN[e.cat]+(e.type==='points'?' · نقاط':'')+'<small>'+e.before+' ← '+e.after+' · '+new Date(e.date).toLocaleDateString('ar')+(man&&e.reason?' · السبب: '+esc(e.reason):'')+'</small></div><div>'+dl(e.delta)+'</div></div>'}).join(''):'<div class="empty">لا تغييرات بعد</div>'}
  else{var ts=D.tournaments.filter(function(t){return t.players.some(function(x){return x.id===id})});h+=ts.length?ts.map(function(t){var s=Tourney.standings(t),r=s.filter(function(x){return x.id===id})[0];return '<div class="li"><div>'+esc(t.name)+'<small>'+SN[t.system]+' · '+CN[t.cat]+'</small></div><div>'+(t.status==='done'?'المركز '+(r?r.rank:'-'):'جارية')+'</div></div>'}).join(''):'<div class="empty">لم يشارك في بطولات</div>'}
  h+='<div class="acts"><button data-act="close">إغلاق</button></div>';sheet(h)}
function adjForm(id){var p=P(id);sheet('<h3>تعديل يدوي — '+esc(p.name)+'</h3><div class="fm">التعديل اليدوي يُسجَّل بتاريخه وسببه ويُميَّز عن تغييرات المباريات.</div><label class="fl">ماذا تعدّل؟</label><div class="seg" id="a-type"><button data-act="aseg" data-g="type" data-v="rating" class="on">تصنيف Elo</button><button data-act="aseg" data-g="type" data-v="points">النقاط</button></div><label class="fl">النوع</label><div class="seg" id="a-cat">'+CATS.map(function(c,i){return '<button data-act="aseg" data-g="cat" data-v="'+c+'" class="'+(i?'':'on')+'">'+CN[c]+'</button>'}).join('')+'</div><div class="fm" id="a-hint">النقاط تُسجَّل كنقاط إضافية عامة للاعب (لا ترتبط بنوع التصنيف).</div><label class="fl">الاتجاه</label><div class="seg" id="a-dir"><button data-act="aseg" data-g="dir" data-v="1" class="on">زيادة +</button><button data-act="aseg" data-g="dir" data-v="-1">إنقاص −</button></div><label class="fl">المقدار</label><input class="in" type="number" id="a-amt" min="0" step="any" inputmode="decimal"><label class="fl">السبب</label><input class="in" id="a-why" maxlength="120" placeholder="مثال: تصحيح بعد مراجعة النتائج"><div class="acts"><button data-act="close">إلغاء</button><button class="pri" data-act="adjsave" data-id="'+id+'">تطبيق</button></div>')}
function seg(g){return ($('#a-'+g+' .on')||{dataset:{}}).dataset.v}
// ---------------- البطولات ----------------
function trRow(t){var done=t.status==='done',w=done?Tourney.standings(t)[0]:null;return '<div class="tr" data-act="tv" data-id="'+t.id+'">'+ico('trophy')+'<div class="nm"><b>'+esc(t.name)+'</b><small>'+SN[t.system]+' · '+CN[t.cat]+' · '+t.players.length+' لاعب'+(done&&w?' · البطل: '+esc(nm(w.id,t)):'')+'</small></div><span class="badge '+(done?'ok':'')+'">'+(done?'منتهية':'جولة '+t.round+'/'+t.rounds)+'</span></div>'}
function rTour(){var t=U.tid&&T(U.tid);if(t)return tDetail(t);U.tid=null;
  $('#pg-tour').innerHTML='<div class="hd"><h2>البطولات</h2><button class="pri ib2" data-act="nt">'+ico('plus')+'بطولة جديدة</button></div>'+(D.tournaments.length?D.tournaments.map(trRow).join(''):'<div class="empty">لا توجد بطولات بعد.<br>أنشئ بطولة سويسرية أو خروج مغلوب أو دوري.</div>')}
function ntForm(){if(D.players.length<2){sheet('<h3>بطولة جديدة</h3><div class="empty">أضف لاعبَين على الأقل من قسم «اللاعبون» أولاً.</div><div class="acts"><button data-act="close">إغلاق</button><button class="pri" data-act="np">إضافة لاعب</button></div>');return}
  sheet('<h3>بطولة جديدة</h3><label class="fl">اسم البطولة</label><input class="in" id="n-name" maxlength="50" placeholder="مثال: بطولة الجمعة">'+
  '<label class="fl">النظام</label><div class="seg" id="a-sys"><button data-act="aseg" data-g="sys" data-v="swiss" class="on">سويسري</button><button data-act="aseg" data-g="sys" data-v="ko">خروج المغلوب</button><button data-act="aseg" data-g="sys" data-v="rr">دوري</button></div>'+
  '<label class="fl">نوع اللعب (يحدد أي تصنيف يتأثر)</label><div class="seg" id="a-ncat">'+CATS.map(function(c,i){return '<button data-act="aseg" data-g="ncat" data-v="'+c+'" class="'+(i?'':'on')+'">'+CN[c]+'</button>'}).join('')+'</div>'+
  '<div id="n-opt"></div><label class="fl">اللاعبون المشاركون <button class="sm" data-act="ntall" style="float:left">تحديد الكل</button></label><div id="n-pl"></div>'+
  '<div class="acts"><button data-act="close">إلغاء</button><button class="pri" data-act="ntsave">إنشاء البطولة</button></div>');ntOpts();ntList()}
function ntOpts(){var s=seg('sys'),n=$$('#n-pl input:checked').length||D.players.length,def=Math.max(1,Math.ceil(Math.log2(Math.max(2,n))));
  $('#n-opt').innerHTML=s==='swiss'?'<label class="fl">عدد الجولات</label><input class="in" type="number" id="n-rounds" min="1" max="'+Math.max(1,n-1)+'" value="'+def+'"><div class="fm">المقترح: '+def+' جولات</div>':s==='rr'?'<label class="chk"><input type="checkbox" id="n-dbl"><div class="nm"><b>دوري مزدوج</b><small>يلتقي كل لاعبين مرتين بألوان معكوسة</small></div></label>':'<div class="fm">تُحدَّد الجولات تلقائياً. اللاعبون الأعلى تصنيفاً يحصلون على إعفاء عند عدم اكتمال العدد، والتعادل ينتج مباراة فاصلة.</div>'}
function ntList(){var c=seg('ncat'),sel={};$$('#n-pl input:checked').forEach(function(i){sel[i.value]=1});
  $('#n-pl').innerHTML=D.players.slice().sort(function(a,b){return b.ratings[c]-a.ratings[c]}).map(function(p){return '<label class="chk"><input type="checkbox" value="'+p.id+'" '+(sel[p.id]?'checked':'')+'>'+av(p,'s')+'<div class="nm"><b>'+esc(p.name)+'</b></div><span class="rt">'+p.ratings[c]+'</span></label>'}).join('')}
function tDetail(t){var rows=Tourney.standings(t),R=t.system==='rr'?t.rounds:t.round,r=U.round;if(!r||r>R)r=U.round=(t.system==='rr'?(function(){for(var i=1;i<=t.rounds;i++)if(t.games.some(function(g){return g.round===i&&!g.res}))return i;return t.rounds})():t.round);
  var h='<div class="hd"><button class="sm ib2" data-act="tb">'+ico('back')+'رجوع</button><span class="badge '+(t.status==='done'?'ok':'')+'">'+(t.status==='done'?'منتهية':'جارية')+'</span></div><div class="card br"><h3 style="color:#fff;margin:0">'+esc(t.name)+'</h3><div class="fm">'+SN[t.system]+' · '+CN[t.cat]+' · '+t.players.length+' لاعب · '+t.rounds+' جولة'+(t.double?' (مزدوج)':'')+'</div>'+
  (t.status==='done'?'<div style="margin-top:8px;font-weight:800;color:var(--ac)">🏆 البطل: '+esc(nm(rows[0].id,t))+(rows[1]?'<br><span style="font-size:.85rem;color:#e4cfae">الثاني: '+esc(nm(rows[1].id,t))+(rows[2]?' · الثالث: '+esc(nm(rows[2].id,t)):'')+'</span>':'')+'</div>':'')+'</div>';
  h+='<div class="rds">';for(var i=1;i<=R;i++)h+='<button data-act="tr" data-r="'+i+'" class="'+(i===r?'on':'')+'">'+(t.system==='ko'?koName(t,i):'ج '+i)+'</button>';h+='</div>';
  var gs=t.games.filter(function(g){return g.round===r});h+=gs.map(function(g){return gameCard(t,g)}).join('');
  if(t.status==='active'&&t.system!=='rr'&&Tourney.roundDone(t,t.round)&&t.round<t.rounds)h+='<button class="pri" style="width:100%;margin:6px 0 12px" data-act="nr">إنشاء الجولة '+(t.round+1)+' تلقائياً</button>';
  h+='<div class="card"><h3>جدول الترتيب</h3>'+standTbl(t,rows)+'</div>';
  h+='<div class="acts" style="margin-bottom:14px"><button class="dg ib2" data-act="td" data-id="'+t.id+'">'+ico('trash')+'حذف البطولة</button></div>';$('#pg-tour').innerHTML=h}
function koName(t,i){var left=t.rounds-i;return left===0?'النهائي':left===1?'نصف النهائي':left===2?'ربع النهائي':'ج '+i}
function gameCard(t,g){var W=g.w,B=g.b,r=g.res,e=gamesOf(g.id);
  if(r==='bye')return '<div class="gm"><div class="gh"><span>لوحة '+g.board+'</span><span>إعفاء</span></div><div class="gp"><div class="p2">'+av(P(W),'s')+'<span>'+esc(nm(W,t))+'</span></div><span class="vs"></span><div class="p2 r"><b class="badge ok">إعفاء +1</b></div></div></div>';
  var h='<div class="gm '+(g.playoff?'pf':'')+'"><div class="gh"><span>لوحة '+g.board+'</span><span>'+(g.playoff?'مباراة فاصلة (غير محتسبة في Elo)':'')+'</span></div><div class="gp"><div class="p2"><i class="dot w"></i><span>'+esc(nm(W,t))+'</span></div><span class="vs">ضد</span><div class="p2 r"><span>'+esc(nm(B,t))+'</span><i class="dot b"></i></div></div>';
  if(!r)h+='<div class="rb3"><button data-act="res" data-g="'+g.id+'" data-r="1-0">فوز الأبيض</button><button data-act="res" data-g="'+g.id+'" data-r="1/2-1/2">تعادل</button><button data-act="res" data-g="'+g.id+'" data-r="0-1">فوز الأسود</button></div>';
  else h+='<div class="rsl"><b>'+resTxt(r)+'</b><span>'+(e.w?'الأبيض '+dl(e.w.delta)+' · الأسود '+dl(e.b.delta):(g.playoff?'':'غير محتسبة'))+'</span><button class="sm" data-act="undo" data-g="'+g.id+'" title="إلغاء النتيجة">'+ico('undo')+'</button></div>';
  return h+'</div>'}
function standTbl(t,rows){var sw=t.system==='swiss',ko=t.system==='ko',hd=ko?'<th>الدور</th>':'<th>نقاط</th>'+(sw?'<th>بو1</th><th>بو</th><th>سب</th>':'<th>سب</th>')+'<th>فوز</th>';
  var R=t.rounds;return '<table class="tb"><tr><th>#</th><th style="text-align:start">اللاعب</th>'+hd+'</tr>'+rows.map(function(x){var c=ko?'<td>'+(x.won?'البطل':x.reach>=R&&t.status==='done'?'الوصيف':koName(t,Math.min(x.reach,R)))+'</td>':'<td><b>'+x.pts+'</b></td>'+(sw?'<td>'+x.bh1+'</td><td>'+x.bh+'</td><td>'+x.sb+'</td>':'<td>'+x.sb+'</td>')+'<td>'+x.w+'</td>';return '<tr><td>'+x.rank+'</td><td class="n">'+esc(nm(x.id,t))+'</td>'+c+'</tr>'}).join('')+'</table>'+(ko?'':'<div class="fm" style="margin-top:6px">كسر التعادل: '+(sw?'بوخهولتز بعد حذف الأدنى (بو1) ثم بوخهولتز (بو) ثم سونيبورن-بيرغر (سب) ثم الانتصارات ثم اللقاء المباشر':'سونيبورن-بيرغر (سب) ثم الانتصارات ثم اللقاء المباشر')+'</div>')}
function createTour(){var ids=$$('#n-pl input:checked').map(function(i){return i.value}),sys=seg('sys'),cat=seg('ncat');
  if(ids.length<2){toast('اختر لاعبَين على الأقل');return}if(sys==='swiss'&&ids.length<3){toast('النظام السويسري يحتاج 3 لاعبين على الأقل');return}
  var ratings={},names={};ids.forEach(function(i){ratings[i]=P(i).ratings[cat];names[i]=P(i).name});
  var t=Tourney.create({name:($('#n-name').value.trim()||('بطولة '+(D.tournaments.length+1))),system:sys,cat:cat,players:ids,ratings:ratings,names:names,rounds:sys==='swiss'?+$('#n-rounds').value:0,double:sys==='rr'&&$('#n-dbl').checked});
  if(sys!=='rr')Tourney.nextRound(t);D.tournaments.unshift(t);save();closeSheet();U.tid=t.id;U.round=0;go('tour')}
function setRes(tid,gid,res){var t=T(tid),g=t.games.filter(function(x){return x.id===gid})[0],o;try{o=Tourney.setResult(t,gid,res)}catch(e){toast('تعذّر تسجيل النتيجة');return}
  var W=P(g.w),B=P(g.b),msg='تم تسجيل النتيجة';
  if(o.rated&&W&&B){var d=Rating.applyGame(D.log,W,B,t.cat,res,{tid:t.id,gid:gid});msg+=' — الأبيض '+(d[0]>0?'+':'')+d[0]+' · الأسود '+(d[1]>0?'+':'')+d[1]}
  else if(o.playoff)msg='تعادل: أُنشئت مباراة فاصلة بألوان معكوسة';
  save();toast(msg);draw()}
// إلغاء نتيجة مع عكس أثرها على التصنيف (متاح فقط إذا كانت آخر تغيير للاعبَين)
function revertRating(gid){var es=D.log.filter(function(e){return e.gid===gid&&e.kind==='match'});if(!es.length)return true;
  var ok=es.every(function(e){var last=null;D.log.forEach(function(x){if(x.pid===e.pid&&x.cat===e.cat&&x.type!=='points')last=x});return last===e});
  if(!ok){toast('لا يمكن إلغاء النتيجة لأن تصنيف أحد اللاعبين تغيّر بعدها');return false}
  D.log=D.log.filter(function(e){return es.indexOf(e)<0});
  es.forEach(function(e){var p=P(e.pid);if(!p)return;var s=p.stats[e.cat];s.g--;s.pts-=e.score;if(e.score===1)s.w--;else if(e.score===0)s.l--;else s.d--;p.ratings[e.cat]=e.before;
    var pk=Math.max(p.init?p.init[e.cat]:e.before,e.before);D.log.forEach(function(x){if(x.pid===p.id&&x.cat===e.cat&&x.type!=='points'&&x.after>pk)pk=x.after});p.peak[e.cat]=pk});return true}
function undoRes(tid,gid){var t=T(tid),g=t.games.filter(function(x){return x.id===gid})[0];
  if(t.system!=='rr'&&t.games.some(function(x){return x.round>g.round})){toast('لا يمكن إلغاء نتيجة جولة سابقة بعد إنشاء الجولة التالية');return}
  var po=t.games.filter(function(x){return x.playoff&&x.match===g.match&&x.round===g.round&&x!==g&&x.w===g.b});
  if(po.some(function(x){return x.res})){toast('ألغِ نتيجة المباراة الفاصلة أولاً');return}
  if(!revertRating(gid))return;
  t.games=t.games.filter(function(x){return po.indexOf(x)<0});g.res=null;t.status='active';save();toast('أُلغيت النتيجة');draw()}
// ---------------- مباراة ودّية بين لاعبين مسجّلين ----------------
function rMatches(){var f=U.fm,opt=function(sel){return '<option value="">— اختر —</option>'+D.players.map(function(p){return '<option value="'+p.id+'" '+(sel===p.id?'selected':'')+'>'+esc(p.name)+' ('+p.ratings[f.cat]+')</option>'}).join('')};
  var h=D.players.length<2?'<div class="empty">أضف لاعبَين من قسم «اللاعبون» لتسجيل مباراة محتسبة في التصنيف.</div>':
  '<div class="fm">سجّل نتيجة مباراة خارج البطولات ليُحدَّث تصنيف اللاعبين تلقائياً.</div><label class="fl">نوع اللعب</label><div class="seg">'+CATS.map(function(c){return '<button data-act="fmc" data-v="'+c+'" class="'+(f.cat===c?'on':'')+'">'+CN[c]+'</button>'}).join('')+'</div><label class="fl"><i class="dot w" style="display:inline-block"></i> الأبيض</label><select class="in" id="fm-w" data-fm="w">'+opt(f.w)+'</select><label class="fl"><i class="dot b" style="display:inline-block"></i> الأسود</label><select class="in" id="fm-b" data-fm="b">'+opt(f.b)+'</select><div class="rb3"><button data-act="fmres" data-r="1-0">فوز الأبيض</button><button data-act="fmres" data-r="1/2-1/2">تعادل</button><button data-act="fmres" data-r="0-1">فوز الأسود</button></div>';
  if(D.matches.length)h+='<h4 style="color:var(--ac);margin:14px 0 4px">آخر المباريات</h4>'+D.matches.slice(0,8).map(function(m){var e=gamesOf(m.id);return '<div class="li"><div>'+esc(m.wn)+' <span style="color:var(--mut)">ضد</span> '+esc(m.bn)+'<small>'+CN[m.cat]+' · '+resTxt(m.res)+' · '+new Date(m.date).toLocaleDateString('ar')+(e.w?' · '+(e.w.delta>0?'+':'')+e.w.delta+' / '+(e.b.delta>0?'+':'')+e.b.delta:'')+'</small></div><button class="sm" data-act="mundo" data-g="'+m.id+'" title="إلغاء">'+ico('undo')+'</button></div>'}).join('');
  $('#fmatch').innerHTML=h}
function friendly(res){var f=U.fm,W=P(f.w),B=P(f.b);if(!W||!B||W===B){toast('اختر لاعبَين مختلفَين');return}
  var id='m'+Date.now().toString(36),d=Rating.applyGame(D.log,W,B,f.cat,res,{gid:id});D.matches.unshift({id:id,date:new Date().toISOString(),cat:f.cat,w:W.id,b:B.id,wn:W.name,bn:B.name,res:res});save();toast('الأبيض '+(d[0]>0?'+':'')+d[0]+' · الأسود '+(d[1]>0?'+':'')+d[1]);rMatches()}
// ---------------- التصنيف ----------------
function rRating(){var c=U.rcat,L=D.players.slice().sort(function(a,b){return b.ratings[c]-a.ratings[c]});
  var h='<div class="hd"><h2>التصنيف</h2></div><div class="seg" style="margin-bottom:10px">'+CATS.map(function(k){return '<button data-act="rc" data-v="'+k+'" class="'+(c===k?'on':'')+'">'+CN[k]+'</button>'}).join('')+'</div>';
  h+=L.length?'<div class="card" style="padding:4px 8px">'+L.map(function(p,i){return '<div class="li" data-act="pl" data-id="'+p.id+'" style="cursor:pointer"><div style="display:flex;align-items:center;gap:10px"><b style="width:22px;color:'+(i<3?'var(--ac)':'var(--mut)')+'">'+(i+1)+'</b>'+av(p,'s')+'<div>'+esc(p.name)+'<small>الأفضل '+p.peak[c]+' · '+p.stats[c].g+' مباراة</small></div></div><span class="rt">'+p.ratings[c]+'</span></div>'}).join('')+'</div>':'<div class="empty">لا يوجد لاعبون بعد</div>';
  var rc=D.log.slice(-25).reverse();h+='<div class="card"><h3>آخر التغييرات</h3>'+(rc.length?rc.map(function(e){var man=e.kind==='manual';return '<div class="li"><div><span class="badge '+(man?'':'ok')+'">'+(man?'يدوي':'مباراة')+'</span>'+esc(nm(e.pid))+' · '+CN[e.cat]+(e.type==='points'?' (نقاط)':'')+'<small>'+e.before+' ← '+e.after+(man&&e.reason?' · '+esc(e.reason):'')+'</small></div><div>'+dl(e.delta)+'</div></div>'}).join(''):'<div class="empty">لا تغييرات بعد</div>')+'</div>';
  h+='<div class="disc">طريقة الحساب: Elo وفق جدول FIDE (أقصى فارق 400)، معامل K = 40 لأول 30 مباراة ثم 20، و10 لمن بلغ 2400. لكل لاعب ثلاثة تصنيفات مستقلة.<br><b>هذا تصنيف داخلي غير رسمي وغير معتمد من FIDE.</b></div>';
  $('#pg-rating').innerHTML=h}
// ---------------- الإحصائيات ----------------
function rStats(){var W=D.log.filter(function(e){return e.kind==='match'&&e.color==='w'}),ww=W.filter(function(e){return e.score===1}).length,dd=W.filter(function(e){return e.score===.5}).length,bb=W.length-ww-dd,n=W.length||1,pc=function(x){return Math.round(x*100/n)};
  var done=D.tournaments.filter(function(t){return t.status==='done'}).length;
  var h='<div class="hd"><h2>الإحصائيات</h2></div><div class="grid2" style="margin-bottom:12px"><div class="tile"><b>'+D.players.length+'</b><small>لاعب</small></div><div class="tile"><b>'+W.length+'</b><small>مباراة محتسبة</small></div><div class="tile"><b>'+D.tournaments.length+'</b><small>بطولة</small></div><div class="tile"><b>'+done+'</b><small>بطولة منتهية</small></div></div>';
  h+='<div class="card"><h3>النتائج</h3>'+(W.length?'<div class="bar2"><i style="width:'+pc(ww)+'%;background:#f4e7d3"></i><i style="width:'+pc(dd)+'%;background:#8190ab"></i><i style="width:'+pc(bb)+'%;background:#2b3a55"></i></div><div class="leg"><span>فوز الأبيض '+ww+' ('+pc(ww)+'%)</span><span>تعادل '+dd+'</span><span>فوز الأسود '+bb+'</span></div>':'<div class="empty">لا مباريات بعد</div>')+'</div>';
  h+='<div class="card"><h3>حسب نوع اللعب</h3>'+CATS.map(function(c){var g=W.filter(function(e){return e.cat===c}).length,top=D.players.slice().sort(function(a,b){return b.ratings[c]-a.ratings[c]})[0];return '<div class="li"><div>'+CN[c]+'<small>'+g+' مباراة</small></div><div>'+(top&&top.stats[c].g?esc(top.name)+' <span class="rt">'+top.ratings[c]+'</span>':'—')+'</div></div>'}).join('')+'</div>';
  var by=D.players.map(function(p){return {p:p,w:CATS.reduce(function(a,c){return a+p.stats[c].w},0),g:CATS.reduce(function(a,c){return a+p.stats[c].g},0),c:cups(p.id)}}).filter(function(x){return x.g});
  h+='<div class="card"><h3>الأكثر فوزاً</h3>'+(by.length?by.sort(function(a,b){return b.w-a.w}).slice(0,5).map(function(x){return '<div class="li"><div>'+esc(x.p.name)+'<small>'+x.g+' مباراة'+(x.c[0]?' · 🏆 '+x.c[0]:'')+'</small></div><b>'+x.w+'</b></div>'}).join(''):'<div class="empty">لا بيانات بعد</div>')+'</div>';
  var best=D.log.filter(function(e){return e.kind==='match'}).sort(function(a,b){return b.delta-a.delta})[0];if(best&&best.delta>0)h+='<div class="card"><h3>أكبر مكسب في مباراة</h3><div class="li"><div>'+esc(nm(best.pid))+'<small>ضد '+esc(nm(best.opp))+' · '+CN[best.cat]+'</small></div>'+dl(best.delta)+'</div></div>';
  $('#pg-stats').innerHTML=h}
// ---------------- الإعدادات والبيانات ----------------
function rSettings(){$('#ver').textContent=VER;$('#dataset').innerHTML='<div class="fm">نسخة احتياطية من اللاعبين والبطولات والتصنيفات (نص JSON).</div><div class="bar" style="margin:8px 0"><button data-act="bkcopy">نسخ البيانات</button><button data-act="bkshare">مشاركة/حفظ ملف</button></div><textarea id="bk" rows="3" placeholder="الصق هنا نسخة احتياطية للاستيراد"></textarea><div class="bar" style="margin-top:8px"><button data-act="bkimp">استيراد</button><button class="dg" data-act="bkreset">مسح كل البيانات</button></div>'}
function backupText(){return JSON.stringify(D)}
function importData(txt){try{var d=JSON.parse(txt);if(!d||!Array.isArray(d.players)||!Array.isArray(d.tournaments)||!Array.isArray(d.log))throw 1;d.matches=d.matches||[];D=d;save();toast('تم الاستيراد');U.tid=null;draw()}catch(e){toast('النص ليس نسخة احتياطية صالحة')}}
// ---------------- ساعة الشطرنج ----------------
var KS=(function(){try{return JSON.parse(localStorage.getItem('adenClk'))}catch(e){return null}})()||{a:10,b:10,inc:0};
var K={a:0,b:0,turn:null,run:0,t0:0,over:null,inc:0};
function kinit(){K.a=KS.a*60000;K.b=KS.b*60000;K.inc=KS.inc*1000;K.turn=null;K.run=0;K.over=null;kdraw()}
function kcur(s){return K[s]-(K.run&&K.turn===s?Date.now()-K.t0:0)}
function kfmt(ms){ms=Math.max(0,ms);if(ms<20000){var s=Math.floor(ms/1000),t=Math.floor(ms%1000/100);return s+'.'+t}var s2=Math.ceil(ms/1000),h=Math.floor(s2/3600),m=Math.floor(s2%3600/60);return (h?h+':'+('0'+m).slice(-2):m)+':'+('0'+s2%60).slice(-2)}
function beep(f,d){try{if(JSON.parse(localStorage.kc||'{}').s===0)return;var A=beep.a=beep.a||new(window.AudioContext||window.webkitAudioContext)(),o=A.createOscillator(),g=A.createGain();o.frequency.value=f;o.type='triangle';g.gain.setValueAtTime(.2,A.currentTime);g.gain.exponentialRampToValueAtTime(.001,A.currentTime+d);o.connect(g);g.connect(A.destination);o.start();o.stop(A.currentTime+d+.02)}catch(e){}}
function kdraw(){['a','b'].forEach(function(s){var v=kcur(s),e=$('#k'+s);$('#kt'+s).textContent=kfmt(v);$('#kn'+s).textContent='اللاعب '+(s==='a'?'1':'2')+(KS.a!==KS.b?' · '+KS[s]+' د':'');
  e.className='ch'+(s==='b'?' top':'')+(K.run&&K.turn===s?' run':'')+(v<10000?' low':'')+(K.over===s?' fl':'')});
  $('#kmsg').textContent=K.over?'سقط علم اللاعب '+(K.over==='a'?'1':'2')+' — فاز اللاعب '+(K.over==='a'?'2':'1'):(!K.turn?'المس جهتك بعد كل نقلة لتشغيل ساعة الخصم':(K.run?(KS.inc?'+'+KS.inc+' ث':''):'متوقفة مؤقتاً'));
  $('#kPause').innerHTML=ico(K.run?'pause':'play')}
function ktap(s){if(K.over)return;
  if(!K.turn){K.turn=s==='a'?'b':'a';K.run=1;K.t0=Date.now();beep(520,.07);kdraw();wake();return}
  if(!K.run||K.turn!==s)return;K[s]=kcur(s)+K.inc;K.turn=s==='a'?'b':'a';K.t0=Date.now();beep(520,.07);kdraw()}
function wake(){try{if(navigator.wakeLock)navigator.wakeLock.request('screen').catch(function(){})}catch(e){}}
setInterval(function(){if(U.page!=='clock')return;if(K.run&&!K.over&&kcur(K.turn)<=0){K[K.turn]=0;K.over=K.turn;K.run=0;beep(220,.6)}kdraw()},100);
function clkForm(){sheet('<h3>ضبط ساعة الشطرنج</h3><label class="fl">إعدادات جاهزة</label><div class="cpre">'+[[1,0],[3,2],[5,0],[10,0],[15,10],[30,0],[60,0]].map(function(p){return '<button data-act="cpre" data-m="'+p[0]+'" data-i="'+p[1]+'">'+p[0]+'+'+p[1]+'</button>'}).join('')+'</div><label class="fl">وقت اللاعب 1 (دقائق)</label><input class="in" type="number" id="c-a" min="0.5" max="240" step="any" value="'+KS.a+'"><label class="fl">وقت اللاعب 2 (دقائق)</label><input class="in" type="number" id="c-b" min="0.5" max="240" step="any" value="'+KS.b+'"><label class="fl">الزيادة لكل نقلة (ثوانٍ)</label><input class="in" type="number" id="c-i" min="0" max="120" value="'+KS.inc+'"><div class="fm">يمكنك اختيار أي وقت تراه مناسباً، ولكل لاعب وقت مختلف إن أردت.</div><div class="acts"><button data-act="close">إلغاء</button><button class="pri" data-act="csave">تطبيق</button></div>')}
// ---------------- الأحداث ----------------
document.addEventListener('click',function(e){
  var g=e.target.closest('[data-go]');if(g){closeSheet();if(g.closest('#bn')&&g.dataset.go==='tour')U.tid=null;go(g.dataset.go);return}
  var b=e.target.closest('[data-act]');if(!b)return;var a=b.dataset.act,id=b.dataset.id;
  if(a==='close')closeSheet();
  else if(a==='np')playerForm(null);else if(a==='ep'){playerForm(P(id))}
  else if(a==='avclr'){U.av='';$('#avp').innerHTML='<span class="av lg2">'+esc(ini($('#f-name').value||'؟'))+'</span>'}
  else if(a==='plsave'){var n=$('#f-name').value.trim();if(!n){toast('أدخل اسم اللاعب');return}
    if(id){var p=P(id);p.name=n;p.avatar=U.av}else{var ini2={};CATS.forEach(function(c){var v=+$('#f-'+c).value;ini2[c]=isFinite(v)&&v>=0?Math.round(v):1200});var q=Rating.newPlayer(n,U.av,ini2);D.players.push(q)}
    save();closeSheet();draw()}
  else if(a==='pl')profile(id);
  else if(a==='pt'){U.pt=b.dataset.v;profile(U.pid)}
  else if(a==='dp')ask('سيُحذف اللاعب «'+esc(P(id).name)+'» من القائمة. تبقى البطولات السابقة محفوظة باسمه، ولن تُعكس تصنيفاته.','pdel','data-id="'+id+'"','حذف');
  else if(a==='pdel'){D.players=D.players.filter(function(p){return p.id!==id});D.tournaments.forEach(function(t){t.names=t.names||{}});save();closeSheet();draw()}
  else if(a==='adj')adjForm(id);
  else if(a==='aseg'){$$('#shb [data-g="'+b.dataset.g+'"]').forEach(function(x){x.classList.toggle('on',x===b)});
    if(b.dataset.g==='type'){$('#a-cat').style.display=b.dataset.v==='points'?'none':'';$('#a-hint').style.display=b.dataset.v==='points'?'':'none'}
    if(b.dataset.g==='sys')ntOpts();if(b.dataset.g==='ncat')ntList()}
  else if(a==='adjsave'){var amt=+$('#a-amt').value;if(!(amt>0)){toast('أدخل مقداراً أكبر من صفر');return}var p2=P(id),t=seg('type');
    try{Rating.manual(D.log,p2,seg('cat')||'classic',t,seg('dir')*amt,$('#a-why').value.trim())}catch(x){toast('قيمة غير صالحة');return}save();toast('تم التعديل وتسجيله في السجل');profile(id)}
  else if(a==='nt')ntForm();else if(a==='ntall'){var all=$$('#n-pl input'),on=all.some(function(i){return !i.checked});all.forEach(function(i){i.checked=on});ntOpts()}
  else if(a==='ntsave')createTour();
  else if(a==='tv'){U.tid=id;U.round=0;go('tour')}else if(a==='tb'){U.tid=null;draw()}
  else if(a==='tr'){U.round=+b.dataset.r;draw()}
  else if(a==='res')setRes(U.tid,b.dataset.g,b.dataset.r);
  else if(a==='undo')undoRes(U.tid,b.dataset.g);
  else if(a==='nr'){var t2=T(U.tid);try{Tourney.nextRound(t2);U.round=t2.round;save();draw();$('#pages').scrollTop=0}catch(x){toast('أكمل نتائج الجولة الحالية أولاً')}}
  else if(a==='td')ask('سيُحذف سجل البطولة. التصنيفات التي تغيّرت بسببها تبقى كما هي.','tdel','data-id="'+id+'"','حذف');
  else if(a==='tdel'){D.tournaments=D.tournaments.filter(function(t){return t.id!==id});U.tid=null;save();closeSheet();go('tour')}
  else if(a==='fmc'){U.fm.cat=b.dataset.v;rMatches()}
  else if(a==='fmres')friendly(b.dataset.r);
  else if(a==='mundo'){if(revertRating(b.dataset.g)){D.matches=D.matches.filter(function(m){return m.id!==b.dataset.g});save();toast('أُلغيت المباراة');rMatches()}}
  else if(a==='rc'){U.rcat=b.dataset.v;rRating()}
  else if(a==='bkcopy'){var tx=backupText(),ok=0;try{var ta=document.createElement('textarea');ta.value=tx;ta.style.cssText='position:fixed;opacity:0';document.body.appendChild(ta);ta.select();ok=document.execCommand('copy');document.body.removeChild(ta)}catch(x){}if(navigator.clipboard)navigator.clipboard.writeText(tx).then(function(){toast('تم نسخ البيانات')},function(){toast(ok?'تم نسخ البيانات':'تعذّر النسخ')});else toast(ok?'تم نسخ البيانات':'تعذّر النسخ')}
  else if(a==='bkshare'){var tx2=backupText();try{var f=new File([tx2],'aden-chess-backup.json',{type:'application/json'});if(navigator.canShare&&navigator.canShare({files:[f]}))navigator.share({files:[f]}).catch(function(){});else if(navigator.share)navigator.share({text:tx2}).catch(function(){});else{var u=URL.createObjectURL(f),l=document.createElement('a');l.href=u;l.download=f.name;document.body.appendChild(l);l.click();l.remove()}}catch(x){toast('استخدم «نسخ البيانات»')}}
  else if(a==='bkimp'){var v=$('#bk').value.trim();if(!v){toast('الصق النسخة الاحتياطية أولاً');return}ask('سيتم استبدال كل البيانات الحالية بالنسخة المستوردة.','bkok','','استيراد')}
  else if(a==='bkok'){importData($('#bk')?$('#bk').value:'');closeSheet()}
  else if(a==='bkreset')ask('سيتم مسح اللاعبين والبطولات والتصنيفات نهائياً.','bkclear','','مسح الكل');
  else if(a==='bkclear'){D={v:1,players:[],tournaments:[],matches:[],log:[]};save();U.tid=null;closeSheet();toast('تم مسح البيانات');draw()}
  else if(a==='cpre'){$('#c-a').value=$('#c-b').value=b.dataset.m;$('#c-i').value=b.dataset.i}
  else if(a==='csave'){var A=+$('#c-a').value,B=+$('#c-b').value,I=+$('#c-i').value;if(!(A>0&&B>0)||I<0){toast('أدخل أوقاتاً صحيحة');return}KS={a:A,b:B,inc:Math.round(I)};try{localStorage.setItem('adenClk',JSON.stringify(KS))}catch(x){}closeSheet();kinit()}
});
document.addEventListener('input',function(e){if(e.target.id==='pq'){U.q=e.target.value;var p=e.target.selectionStart;rPlayers();var n=$('#pq');n.focus();try{n.setSelectionRange(p,p)}catch(x){}}});
document.addEventListener('change',function(e){var t=e.target;if(t.dataset&&t.dataset.fm){U.fm[t.dataset.fm]=t.value}if(t.id==='pf'&&t.files[0])resize(t.files[0],function(u){U.av=u;$('#avp').innerHTML='<img class="av lg2" src="'+esc(u)+'">'});if(t.closest&&t.closest('#n-pl'))ntOpts()});
$('#sh').addEventListener('click',function(e){if(e.target.id==='sh')closeSheet()});
$('#bSet').onclick=function(){var e=$('#playset');e.hidden=!e.hidden};
['a','b'].forEach(function(s){$('#k'+s).addEventListener('pointerdown',function(e){e.preventDefault();ktap(s)})});
$('#kReset').onclick=kinit;$('#kSet').onclick=clkForm;
$('#kPause').onclick=function(){if(K.over||!K.turn)return;if(K.run){K[K.turn]=kcur(K.turn);K.run=0}else{K.run=1;K.t0=Date.now()}kdraw()};
kinit();go('home');
if('serviceWorker' in navigator&&/^https?:/.test(location.protocol)&&!(window.Capacitor&&Capacitor.isNativePlatform&&Capacitor.isNativePlatform())){window.addEventListener('load',function(){navigator.serviceWorker.register('sw.js').catch(function(){})})}
})();
