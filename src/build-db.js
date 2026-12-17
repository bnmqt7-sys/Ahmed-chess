// يولّد مجلد database/ (افتتاحيات JSON + مباريات PGN) من src/data.js
const fs=require('fs'),path=require('path'),PGN=require('./pgn.js'),DB=require('./data.js');
const out=path.join(__dirname,'../database');fs.mkdirSync(out,{recursive:true});
fs.writeFileSync(path.join(out,'openings.json'),JSON.stringify(DB.O.map(o=>({eco:o.eco,en:o.en,ar:o.ar||'',moves:o.m.join(' ')})),null,1));
fs.writeFileSync(path.join(out,'games.pgn'),DB.G.map(g=>{const r=PGN.parse('[Event "x"]\n\n'+g.m)[0];
  return PGN.exp({tags:{Event:g.en,Site:g.ev,Date:g.y?g.y+'.??.??':'????.??.??',Round:'-',White:g.w,Black:g.b,Result:g.res},sans:r.sans,result:g.res,fen:r.fen})}).join('\n'));
fs.writeFileSync(path.join(out,'README.txt'),'Aden Chess Database\n\nopenings.json : '+DB.O.length+' openings (eco, en, ar, moves in SAN)\ngames.pgn     : '+DB.G.length+' classic games, standard PGN (import in the app: Library > PGN > Import)\n');
console.log('database/ written');
