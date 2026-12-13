import {createRequire} from "node:module"
import {mkdir,access} from "node:fs/promises"
import {resolve,sep} from "node:path"
import assert from "node:assert/strict"
const require=createRequire(import.meta.url)
const {chromium}=require("playwright")
const root=resolve(process.argv[2]||"out")
const errors=[]
const browser=await chromium.launch({args:["--enable-unsafe-swiftshader"]})
await mkdir("test-results",{recursive:true})
try {
 for(const width of [1440,390,360,768,1024]){
  const page=await browser.newPage({viewport:{width,height:width>1000?900:850},reducedMotion:width===1024?"no-preference":"reduce"})
  page.setDefaultTimeout(6000)
  page.on("pageerror",e=>errors.push(e.message))
  await page.route("**/*",async route=>{
    const url=new URL(route.request().url())
    const path=resolve(root,"."+(url.pathname==="/"?"/index.html":url.pathname))
    if(url.hostname!=="nexus.local"||!path.startsWith(root+sep))return route.abort()
    try{await route.fulfill({path})}catch{errors.push(url.pathname);await route.abort()}
  })
  await page.goto("http://nexus.local/")
  const button=name=>page.getByRole("button",{name,exact:true})
  await page.waitForTimeout(550)
  const metrics=await page.evaluate(()=>({overflow:document.documentElement.scrollWidth-innerWidth,canvases:document.querySelectorAll("canvas").length,paint:performance.getEntriesByName("first-contentful-paint")[0]?.startTime}))
  console.log(width,metrics)
  await page.screenshot({path:"test-results/"+width+".png",fullPage:width===390||width===1440})
  if(metrics.overflow)errors.push({width,overflow:metrics.overflow})
  if(width!==1024)assert.equal(metrics.canvases,0)
  else if(await button("Pause animation").count()){
    await page.locator("canvas").waitFor()
    await button("Pause animation").click()
    await button("Play animation").click()
    console.log("WebGL and playback controls verified")
  }
  await page.emulateMedia({reducedMotion:"reduce"})
  const hrefs=await page.locator("a").evaluateAll(links=>links.map(l=>l.getAttribute("href")))
  for(const href of hrefs){
    if(href.startsWith("#"))assert.equal(await page.locator(href).count(),1,href)
    else if(href.startsWith("/"))await access(root+href)
    else assert.equal(new URL(href).protocol,"https:")
  }
  if(width===390||width===1440){
    await page.addScriptTag({path:require.resolve("axe-core/axe.min.js")})
    const check=async()=>{
      const issues=await page.evaluate(async()=> (await window.axe.run()).violations.map(v=>[v.id,v.nodes.slice(0,2).map(n=>n.target)]))
      console.log("axe",width,JSON.stringify(issues))
      errors.push(...issues)
    }
    await check()
    await button("Ask NEXUS").click()
    await button("Which projects use Go?").click()
    await page.locator(".results a").filter({hasText:"GoTask"}).waitFor()
    await check()
    await page.keyboard.press("Escape")
    if(width===390)await button("Toggle navigation").click()
    await page.getByRole("link",{name:"Projects",exact:true}).click()
    for(let i=0;i<5;i++){
      await page.locator(".steps button").last().click()
      await page.locator(".study summary").click()
      await page.locator(".study a").waitFor()
      await page.locator(".study summary").click()
      await button("Next project").click()
    }
    await page.locator(".archive summary").click()
    assert.equal(await page.locator(".archive article").count(),5)
    await button("PyTorch").focus()
    await page.keyboard.press("Enter")
    assert.match(await page.locator(".graph").innerText(),/SentryLight/)
    await page.locator(".timeline summary").last().click()
    assert.equal(await page.evaluate(()=>document.documentElement.scrollWidth-innerWidth),0)
  }
  await page.close()
 }
 assert.deepEqual(errors,[])
}finally{await browser.close()}
