// Plays a whole match by clicking the first playable card. Run: node tools/playtest.cjs
const {chromium}=require('playwright');const path=require('path');
(async()=>{const b=await chromium.launch();
 for(const [w,h,cs] of (process.argv[2]==='phone'?[[390,844,'dark']]:[[1280,900,'light'],[390,844,'dark']])){
  const pg=await b.newPage({viewport:{width:w,height:h},colorScheme:cs});
  const errs=[];pg.on('pageerror',e=>errs.push(e.message));pg.on('console',m=>m.type()==='error'&&errs.push(m.text()));
  await pg.addInitScript(()=>localStorage.setItem('tosso.cfg',JSON.stringify({speed:'fast',trk:true,theme:'auto',diff:'n'})));
  await pg.goto('file://'+path.resolve(__dirname,'../index.html'));await pg.click('#mNew');
  let hands=0,shot=false;const t0=Date.now();
  while(Date.now()-t0<(process.argv[3]||400)*1000){
   if(await pg.isVisible('#dEnd[open]')){hands++;const t=await pg.textContent('#endT');if(/match/.test(t)){console.log(w,'END:',t,'| hands',hands,'|',Math.round((Date.now()-t0)/1000)+'s');break}await pg.click('#endB')}
   const ok=await pg.$('#hand .card.ok');if(ok){if(!shot&&hands===0){shot=true;await pg.screenshot({path:'/tmp/claude-0/s/140635096252/scratchpad/m'+w+'.png',fullPage:true})}await ok.evaluate(e=>e.click())}
   await pg.waitForTimeout(200);
  }
  console.log(w,'scrollW',await pg.evaluate(()=>document.documentElement.scrollWidth),'errors',errs);
  await pg.close();}
 await b.close()})();
