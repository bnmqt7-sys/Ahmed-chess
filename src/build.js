// يدمج المحرك والواجهة والأقسام في www/index.html وينسخ ملفات PWA
const fs=require('fs'),path=require('path');const R=f=>path.join(__dirname,f);
const strip=f=>fs.readFileSync(R(f),'utf8').replace(/if\(typeof module!=='undefined'\)module.exports=\w+;/,'');
const e=strip('engine.js'),a=strip('ai.js'),pg=strip('pgn.js'),dt=strip('data.js'),ra=strip('rating.js'),tn=strip('tourney.js'),ap=fs.readFileSync(R('app.js'),'utf8');
const u=fs.readFileSync(R('ui.html'),'utf8');
const www=path.join(__dirname,'../www');fs.mkdirSync(www,{recursive:true});
const ver=Date.now().toString(36);
const html=u.replace('/*WORKER*/',()=>e+'\n'+a).replace('/*ENGINE*/',()=>e).replace('/*AI*/',()=>a).replace('/*PGN*/',()=>pg).replace('/*DATA*/',()=>dt).replace('/*RATING*/',()=>ra).replace('/*TOURNEY*/',()=>tn).replace('/*APP*/',()=>ap);
fs.writeFileSync(path.join(www,'index.html'),html);
const pw=path.join(__dirname,'../pwa');
fs.readdirSync(pw).forEach(f=>{let b=fs.readFileSync(path.join(pw,f));if(f==='sw.js')b=Buffer.from(b.toString().replace('/*VER*/',ver));fs.writeFileSync(path.join(www,f),b)});
console.log('built www/index.html ('+Math.round(html.length/1024)+' KB) + PWA files, version '+ver);
