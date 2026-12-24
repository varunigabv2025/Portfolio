import assert from "node:assert/strict"
import {createRequire} from "node:module"
const {chromium}=createRequire(import.meta.url)("playwright")
const browser=await chromium.launch({args:["--enable-unsafe-swiftshader"]})
try{
 const base="http://127.0.0.1:"+(process.env.PORT||3000)+"/Portfolio/"
 const page=await browser.newPage({viewport:{width:390,height:844},reducedMotion:"reduce"})
 const errors=[]
 page.on("pageerror",e=>errors.push(e.message))
 page.on("requestfailed",r=>errors.push(r.url()))
 page.on("response",r=>{if(!r.ok()||!r.url().startsWith(base))errors.push(r.url())})
 await page.goto(base)
 await page.locator(".city.live .host canvas").waitFor()
 assert.equal(await page.locator(".pin").count(),8)
 await page.locator("#pin-1").click()
 await page.locator(".room2.rendered .host canvas").waitFor()
 await page.locator(".host").click()
 await page.getByRole("button",{name:"Open GitHub"}).click()
 assert.match(await page.locator(".results a").getAttribute("href"),/ResearchMateAI/)
 await page.keyboard.press("Escape")
 await page.goto(base+"#overview/projects")
 await page.reload()
 await page.getByRole("button",{name:"MiniLedger",exact:true}).click()
 await page.locator("figure img").evaluate(el=>el.decode())
 await page.keyboard.press("Escape")
 await page.goto(base+"#overview/contact")
 await page.locator("#summary-contact").waitFor()
 assert.equal(await page.locator("canvas").count(),0)
 assert.deepEqual(errors,[])
 console.log("Pages base, tower, guide, profile, static assets and overview deep links passed")
}finally{await browser.close()}
