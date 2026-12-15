// Builds the screenshots in help/ from staged game states. Run: node tools/screens.cjs
const {chromium}=require('playwright');const path=require('path');
const URL='file://'+path.resolve(__dirname,'../index.html')+'?test';
const C=(r,s)=>s*13+(r-2); // rank 2..14, suit 0 spades 1 hearts 2 clubs 3 diamonds
const base=()=>({hands:[[C(4,1),C(11,1),C(13,1),C(3,0),C(7,0),C(10,2),C(5,3),C(14,3)],
 [C(2,0),C(9,0),C(3,1),C(6,1),C(4,3),C(9,3),C(12,3)],
 [C(5,0),C(6,0),C(8,0),C(13,0),C(2,1),C(8,1),C(10,1),C(2,2),C(3,2),C(9,2),C(12,2)],
 [C(14,1),C(4,2),C(5,2),C(11,2),C(2,3),C(13,3)]],
 gone:[C(14,0),C(11,0),C(12,0),C(4,0),C(7,1),C(5,1),C(12,1),C(14,2),C(10,0),C(10,3)],
 trick:[],leader:2,turn:0,first:false,scores:[10,0,10,0],hn:3,voids:[[0,0,0,0],[0,0,1,0],[0,0,0,0],[0,0,0,0]],known:[[],[],[C(13,0),C(9,2)],[]],
 log:[{cs:[{p:3,c:C(12,1)},{p:0,c:C(5,1)},{p:1,c:C(7,1)},{p:2,c:C(13,0)}],w:3,broken:true},{cs:[{p:2,c:C(4,0)},{p:3,c:C(10,0)},{p:0,c:C(12,0)},{p:1,c:C(11,0)}],w:0,broken:false},{cs:[{p:0,c:C(14,0)},{p:1,c:C(7,0)},{p:2,c:C(6,0)},{p:3,c:C(3,0)}],w:0,broken:false}],
 res:null,phase:"play",deal:false});
(async()=>{
 const b=await chromium.launch();
 const shot=async(name,w,h,fn,clip)=>{if(clip.includes('meArea'))h=Math.min(h,800);
  const pg=await b.newPage({viewport:{width:w,height:h},deviceScaleFactor:1.5,colorScheme:'light'});
  await pg.goto(URL);await pg.waitForTimeout(400);
  await pg.evaluate(fn);await pg.waitForTimeout(500);
  const r=await pg.evaluate(clip);
  await pg.screenshot({path:path.resolve(__dirname,'../help/'+name+'.jpg'),clip:r,fullPage:true,type:'jpeg',quality:84});await pg.close();
 };
 const span=(a,b2)=>`(()=>{const A=document.querySelector('${a}').getBoundingClientRect(),B=document.querySelector('${b2}').getBoundingClientRect();return {x:0,y:A.top-12+scrollY,width:innerWidth,height:B.bottom-A.top+24}})()`;
 const S0=JSON.stringify(base());
 await shot('table',1100,1000,`(()=>{const s=${S0};s.trick=[{p:2,c:${C(9,1)}},{p:3,c:${C(12,1)}}];s.leader=2;s.turn=0;TOSSO.set(s)})()`,span('#turn','#meArea'));
 await shot('follow',430,1000,`(()=>{const s=${S0};s.trick=[{p:2,c:${C(9,1)}},{p:3,c:${C(12,1)}}];s.leader=2;s.turn=0;TOSSO.set(s)})()`,span('#turn','#meArea'));
 await shot('break',1100,1000,`(()=>{const s=${S0};s.trick=[{p:1,c:${C(6,2)}},{p:2,c:${C(13,2)}},{p:3,c:${C(8,3)}}];s.leader=1;s.turn=1;s.voids[1][2]=0;s.voids[3][2]=1;s.phase="show";s.res={L:2,w:2,broken:true,br:[3]};TOSSO.set(s)})()`,span('#turn','#table'));
 await shot('clean',1100,1000,`(()=>{const s=${S0};s.trick=[{p:3,c:${C(4,0)}},{p:0,c:${C(10,0)}},{p:1,c:${C(9,0)}},{p:2,c:${C(12,0)}}];s.leader=3;s.turn=3;s.phase="show";s.res={L:0,w:2,broken:false,br:[]};TOSSO.set(s)})()`,span('#turn','#table'));
 await shot('win',800,760,`(()=>{const s=${S0};s.scores=[20,10,10,0];s.phase="hand";s.end={o:0,also:[3]};TOSSO.set(s);TOSSO.end()})()`,`(()=>{const r=document.querySelector('#dEnd').getBoundingClientRect();return {x:r.left-16,y:r.top-16,width:r.width+32,height:r.height+32}})()`);
 await b.close();
})();
