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
  const page=await browser.newPage({hasTouch:width<500,viewport:{width,height:width>1000?900:850},reducedMotion:width===1440?"no-preference":"reduce"})
  page.setDefaultTimeout(10000)
  page.on("pageerror",e=>errors.push(e.message))
  await page.route("**/*",async route=>{
    const url=new URL(route.request().url())
    const path=resolve(root,"."+(url.pathname==="/"?"/index.html":url.pathname))
    if(url.hostname!=="portfolio.local"||!path.startsWith(root+sep))return route.abort()
    try{await route.fulfill({path})}catch{errors.push(url.pathname);await route.abort()}
  })
  const url="http://portfolio.local/"
  const button=name=>page.getByRole("button",{name,exact:true})
  const widthCheck=async()=>assert.equal(await page.evaluate(()=>document.documentElement.scrollWidth-innerWidth),0)
  const audit=async()=>{
    if(width!==390&&width!==1440)return
    await page.waitForTimeout(480)
    if(!await page.evaluate(()=>!!window.axe))await page.addScriptTag({path:require.resolve("axe-core/axe.min.js")})
    const findings=await page.evaluate(async()=> (await window.axe.run()).violations.map(v=>[v.id,v.nodes.slice(0,3).map(n=>n.target)]))
    console.log("axe",width,JSON.stringify(findings))
    errors.push(...findings)
  }
  await page.goto(url)
  await page.locator(".live canvas").waitFor()
  await widthCheck()
  console.log(width,await page.evaluate(()=>({pins:document.querySelectorAll(".pin[style*='visibility: visible']").length,paintMs:performance.getEntriesByName("first-contentful-paint")[0]?.startTime})))
  await page.screenshot({path:"test-results/city-"+width+".png"})
  if(width===1440)await button("Pause motion").click()
  await audit()
  if(width===390){
   await button("Open district map").tap()
   await page.locator(".mini .plan button").first().tap()
   await button("Back to city").tap()
  }
  if(width===1440){
    await page.mouse.move(944,496)
    await page.waitForTimeout(250)
    assert.deepEqual(await page.locator(".pin.lit").allTextContents(),["AI Research"])
    await page.mouse.click(944,496)
    await page.locator("aside").waitFor()
    await page.waitForTimeout(1150)
    assert.equal(await page.locator("aside h2").innerText(),"AI Research Laboratory")
    await button("Back to city").click()
    await page.waitForTimeout(1200)
    const initial=await page.locator("#pin-1").evaluate(e=>e.offsetLeft)
    await button("Rotate left").click()
    await button("Zoom in").click()
    await page.waitForFunction(oldX=>Math.abs(document.querySelector("#pin-1").offsetLeft-oldX)>10,initial)
    await button("Reset city view").click()
    await page.waitForTimeout(1000)
  }
  if(width===390)await button("Explore Projects").tap()
  else await button("Explore Projects").click()
  await page.locator(".sheet").waitFor()
  await page.locator(".steps button").last().click()
  await page.locator("summary").first().click()
  await page.locator('a[href*="retrieval_service"]').waitFor()
  if(width===390||width===1440){
   await audit()
   await button("Next district").click()
   await button("Dispatch jobs").click()
   await button("Retry J02").click()
   assert.match(await page.locator(".workers").innerText(),/retry/)
   await button("Next district").click()
   await page.locator("figure img").scrollIntoViewIfNeeded()
   await page.locator("figure img").evaluate(el=>el.decode())
   assert.ok(await page.locator("figure img").evaluate(el=>el.naturalWidth>0))
   await button("Feedants").click()
   await button("Process requests").click()
   assert.match(await page.locator(".workers").innerText(),/Full/)
   await button("Next district").click()
   await button("More evidence").click()
   await button("SentryLight").click()
   await page.locator(".result").filter({hasText:"95.63%"}).waitFor()
   for(const title of ["University Campus","Professional Experience Centre","Achievement Gallery","Communication Centre"]){
     await button("Next district").click()
     assert.equal(await page.locator("aside h2").innerText(),title)
   }
   await page.keyboard.press("Escape")
   await button("Navigation").click()
   await page.locator(".drawer button").first().click()
   await button("Back to city").click()
  }
  await button("Quick Overview").click()
  await page.locator(".overview").waitFor()
  await widthCheck()
  assert.equal(await page.locator("canvas").count(),0)
  await audit()
  for(const href of await page.locator("a").evaluateAll(links=>links.map(l=>l.getAttribute("href")))){
   if(href.startsWith("#"))assert.equal(await page.locator(href).count(),1)
   else if(href.startsWith("/"))await access(root+href)
   else assert.equal(new URL(href).protocol,"https:")
  }
  await button("PyTorch").focus()
  await page.keyboard.press("Enter")
  assert.match(await page.locator(".graph").innerText(),/SentryLight/)
  await button("Ask about my work").click()
  await button("Which projects use Go?").click()
  await page.locator(".results a").filter({hasText:"GoTask"}).waitFor()
  await audit()
  await page.keyboard.press("Escape")
  if(width===360){
    await page.addInitScript(()=>{HTMLCanvasElement.prototype.getContext=()=>null})
    await page.reload()
    await button("Explore City").click()
    await page.locator(".atlas button").first().click()
    await page.locator(".sheet").waitFor()
    assert.equal(await page.locator("canvas").count(),0)
    console.log("No-WebGL map passed")
  }
  if(width===768){
   await page.goto("about:blank")
   const requested=new Set()
   page.on("request",req=>requested.add(req.url()))
   await page.goto(url+"#overview")
   await page.locator(".overview").waitFor()
   assert.equal(await page.locator("canvas").count(),0)
   assert.ok(!await page.evaluate(()=>performance.getEntriesByType("resource").some(r=>r.name.includes("/miniledger.png"))))
   console.log("Direct overview passed",requested.size,"requests")
  }
  await page.close()
 }
 assert.deepEqual(errors,[])
}finally{await browser.close()}
