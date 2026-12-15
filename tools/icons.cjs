// Renders icons/icon.svg to the PNG app icons. Run: node tools/icons.cjs
const {chromium}=require('playwright');const fs=require('fs');const path=require('path');
const svg=fs.readFileSync(path.resolve(__dirname,'../icons/icon.svg'),'utf8');
(async()=>{const b=await chromium.launch();
 for(const [n,s] of [['apple-touch-icon',180],['icon-192',192],['icon-512',512],['favicon-32',32]]){
  const pg=await b.newPage({viewport:{width:s,height:s}});
  await pg.setContent(`<html><body style="margin:0">${svg.replace('<svg ','<svg width="'+s+'" height="'+s+'" ')}</body></html>`);
  await pg.screenshot({path:path.resolve(__dirname,'../icons/'+n+'.png')});await pg.close()}
 await b.close()})();
