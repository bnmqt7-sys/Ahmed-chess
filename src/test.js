const C=require('./engine.js');let bad=0;
function eq(n,a,b){const ok=a===b;if(!ok)bad++;console.log((ok?'OK  ':'FAIL')+' '+n+' => '+a+(ok?'':' (expected '+b+')'))}
const P=(f,d)=>C.perft(C.parse(f),d);
eq('perft start d4',P(C.START,4),197281);
eq('perft kiwipete d3',P('r3k2r/p1ppqpb1/bn2pnp1/3PN3/1p2P3/2N2Q1p/PPPBBPPP/R3K2R w KQkq - 0 1',3),97862);
eq('perft pos3 d4 (en passant/pins)',P('8/2p5/3p4/KP5r/1R3p1k/8/4P1P1/8 w - - 0 1',4),43238);
eq('perft pos4 d3 (promotion/castling)',P('r3k2r/Pppp1ppp/1b3nbN/nP6/BBP1P3/q4N2/Pp1P2PP/R2Q1RK1 w kq - 0 1',3),9467);
eq('perft pos5 d3',P('rnbq1k1r/pp1Pbppp/2p5/8/2B5/8/PPP1NnPP/RNBQK2R w KQ - 1 8',3),62379);
eq('perft pos6 d3',P('r4rk1/1pp1qppp/p1np1n2/2b1p1B1/2B1P1b1/P1NP1N2/1PP1QPPP/R4RK1 w - - 0 10',3),89890);
function run(g,s){s.split(' ').forEach(x=>{const m=g.legalMoves().find(q=>C.san(g.p,q,g.legalMoves())===x);if(!m)throw new Error('illegal '+x);g.play(m)})}
let g=new C.Game();run(g,'e4 e5 Qh5 Nc6 Bc4 Nf6 Qxf7#');
eq('scholar mate result',g.status().res+' '+g.status().why,'1-0 mate');
g=new C.Game('7k/5Q2/6K1/8/8/8/8/8 b - - 0 1');eq('stalemate',g.status().why,'stale');
g=new C.Game('8/8/8/4k3/8/8/3NK3/8 w - - 0 1');eq('insufficient K+N v K',g.status().why,'insuf');
g=new C.Game('4k3/8/8/8/8/8/8/R3K3 w - - 100 80');eq('fifty-move',g.status().why,'fifty');
g=new C.Game('r3k2r/8/8/8/8/8/8/R3K2R w KQkq - 0 1');eq('castling moves both sides',g.legalMoves().filter(m=>m.fl).length,2);
g=new C.Game('r3k2r/8/8/8/8/5r2/8/R3K2R w KQkq - 0 1');eq('short castling blocked by attacked f1, long still legal',g.legalMoves().filter(m=>m.fl).map(m=>m.fl).join(),'q');
g=new C.Game('8/P7/8/8/8/8/8/k6K w - - 0 1');eq('promotion options',g.legalMoves().filter(m=>m.pr).length,4);
g=new C.Game('4k3/8/8/3pP3/8/8/8/4K3 w - d6 0 1');eq('en passant available',g.legalMoves().filter(m=>m.fl==='e').length,1);
g=new C.Game();run(g,'e4 d5 exd5 e5 dxe6');eq('en passant removes pawn',g.p.b[C.sq('e5')],null);
g=new C.Game();run(g,'Nf3 Nf6 Ng1 Ng8 Nf3 Nf6 Ng1 Ng8');eq('threefold repetition',g.status().why,'rep');
g=new C.Game();const f0=g.fen();run(g,'e4 e5 Nf3 Nc6 Bb5 a6');const f6=g.fen();
for(let i=0;i<6;i++)g.undo();eq('undo x6 restores start',g.fen(),f0);
for(let i=0;i<6;i++)g.redo();eq('redo x6 restores position',g.fen(),f6);
g=new C.Game('r3k2r/8/8/8/8/8/8/R3K2R w KQkq - 0 1');run(g,'O-O O-O-O');eq('castle SAN + rook placement',g.fen().split(' ')[0],'2kr3r/8/8/8/8/8/8/R4RK1');
g=new C.Game('4k3/8/8/8/8/8/8/R3K2R w - - 0 1');
g=new C.Game('R6R/8/8/8/8/8/8/k6K w - - 0 1');eq('SAN disambiguation',C.san(g.p,g.legalMoves().find(m=>m.from===0&&m.to===4),g.legalMoves()),'Rae8');
if(bad){console.log('FAILED '+bad);process.exit(1)}console.log('ALL PASSED');
// ---- AI ----
(function(){const AI=require('./ai.js');let b2=0;
const chk=(n,ok)=>{if(!ok)b2++;console.log((ok?'OK  ':'FAIL')+' '+n)};
chk('PST tables have 64 entries',Object.values(AI.PST).every(t=>t.length===64));
chk('eval symmetric at start',AI.ev(C.parse(C.START))===0);
const mate=C.parse('6k1/5ppp/8/8/8/8/8/R3K3 w - - 0 1'),qn=C.parse('4k3/8/8/3q4/8/8/8/3RK3 w - - 0 1');
for(let lv=2;lv<=6;lv++){
  const r=AI.think(mate,lv,[],{scale:.3});chk('level '+lv+' finds mate in 1',r&&C.nm(r.m.from)+C.nm(r.m.to)==='a1a8');
  const q=AI.think(qn,lv,[],{scale:.3});chk('level '+lv+' takes free queen',q&&C.nm(q.m.to)==='d5')}
for(let lv=0;lv<7;lv++){const r=AI.think(C.parse(C.START),lv,[],{scale:.1});chk('level '+lv+' returns legal move',r&&C.legal(C.parse(C.START)).some(m=>m.from===r.m.from&&m.to===r.m.to))}
if(b2){console.log('AI FAILED '+b2);process.exit(1)}console.log('AI TESTS PASSED')})();
// ---- PGN + data ----
(function(){const PGN=require('./pgn.js'),DB=require('./data.js');let b3=0;
const chk=(n,ok)=>{if(!ok)b3++;console.log((ok?'OK  ':'FAIL')+' '+n)};
DB.O.forEach(o=>{const g=new C.Game();let ok=true;for(const s of o.m){const L=g.legalMoves(),m=L.filter(q=>C.san(g.p,q,L).replace(/[+#]/g,'')===s)[0];if(!m){ok=false;break}g.play(m)}chk('opening '+o.eco+' '+o.en,ok)});
DB.G.forEach(x=>{const r=PGN.parse('[Event "x"]\n\n'+x.m)[0];const g=new C.Game();r.sans.forEach(s=>{const L=g.legalMoves();g.play(L.filter(q=>C.san(g.p,q,L)===s)[0])});chk('game '+x.en+' ends '+x.res,!r.err&&g.status().over&&g.status().res===x.res)});
const x=DB.G[1],r0=PGN.parse('[Event "x"]\n\n'+x.m)[0],txt=PGN.exp({tags:{Event:'T',White:'A',Black:'B',Date:'2026.12.17',Result:'1-0'},sans:r0.sans,result:'1-0',fen:C.START});
const r1=PGN.parse(txt+'\n\n'+txt.replace('"T"','"T2"'));chk('PGN round trip (2 games in one text)',r1.length===2&&r1[0].sans.join()===r0.sans.join()&&r1[1].result==='1-0'&&!r1[0].err);
const cm=PGN.parse('[Event "c"]\n[Result "*"]\n\n1. e4 {best by test} e5 (1... c5 2. Nf3) 2. Nf3 $1 Nc6 3. Bb5 a6 *')[0];chk('comments/variations/NAGs ignored',cm.sans.join(' ')==='e4 e5 Nf3 Nc6 Bb5 a6'&&!cm.err);
const ill=PGN.parse('[Event "i"]\n\n1. e4 e5 2. Ke3 *')[0];chk('illegal move reported, earlier moves kept',ill.sans.length===2&&!!ill.err);
const fe='4k3/8/8/8/8/8/4P3/4K3 b - - 0 1',pf=PGN.exp({tags:{},sans:['Kd7'],result:'*',fen:fe});chk('FEN start + black first exported/parsed',PGN.parse(pf)[0].sans[0]==='Kd7'&&/1\.\.\. Kd7/.test(pf));
if(b3){console.log('PGN FAILED '+b3);process.exit(1)}console.log('PGN/DATA TESTS PASSED');})();
