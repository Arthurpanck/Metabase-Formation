const { chromium } = require('playwright');
const fs=require('fs');
const src=fs.readFileSync(require('path').join(__dirname, '../../enregistrement/cursor.js'),'utf8');
const A=src.match(/const ARROW = `([^`]*)`/)[1], H=src.match(/const HAND = `([^`]*)`/)[1];
(async()=>{const b=await chromium.launch();
for (const [n,s] of [['arrow',A],['hand',H]]){
 const p=await b.newPage({deviceScaleFactor:4});
 await p.setContent(`<body style="margin:0;background:transparent"><div id=c style="display:inline-block;padding:2px">${s}</div></body>`);
 await (await p.$('#c')).screenshot({path:require("path").join(__dirname, `${n}_a.png`),omitBackground:true}); await p.close();}
await b.close();})();
