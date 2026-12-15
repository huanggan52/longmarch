module.exports=async function steps(p){
 while(await p.locator('#chronicle[open]').count()){
  if(await p.locator('.plans').count())await p.locator('.plans button').last().click()
  await p.locator('#chronicle .cta').click()
 }
}
module.exports.station=async function station(p){
 const next=p.locator('.primaryTask .cta')
 while(await p.evaluate(()=>needsViews())){
  await p.waitForSelector('#world.ready')
  await next.click()
 }
 await p.waitForSelector('#world.ready')
 for(let j=0;j<2;j++){
  await next.click()
  await p.locator('.spot').nth(j).click()
  await p.locator('#close').click()
 }
}
