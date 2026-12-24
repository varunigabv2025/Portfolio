// Regenerate the first-paint stills from the actual campus without DOM labels.
import {createRequire} from "node:module"
import {readFile} from "node:fs/promises"
import ts from "typescript"
import sharp from "sharp"
const {chromium}=createRequire(import.meta.url)("playwright")
const browser=await chromium.launch({args:["--enable-unsafe-swiftshader"]})
try{
 const page=await browser.newPage()
 await page.route("**/*",async route=>{
  const name=new URL(route.request().url()).pathname.slice(1)
  if(!name)return route.fulfill({contentType:"text/html",body:'<script type="importmap">{"imports":{"three":"/three.module.js"}}</script>'})
  if(["districts","architecture"].includes(name)){
   const src=await readFile("lib/"+name+".ts","utf8")
   return route.fulfill({contentType:"text/javascript",body:ts.transpile(src,{module:ts.ModuleKind.ESNext,target:ts.ScriptTarget.ES2022})})
  }
  if(["three.module.js","three.core.js"].includes(name))return route.fulfill({path:"node_modules/three/build/"+name})
  await route.abort()
 })
 await page.goto("http://poster.local/")
 for(const small of [false,true]){
  const png=await page.evaluate(async phone=>{
   const T=await import("three")
   const {buildCity}=await import("/architecture")
   const {campusPitch,startView}=await import("/districts")
   const scene=new T.Scene(),city=buildCity(phone)
   const w=phone?704:2250,h=phone?1088:1512,units=phone?44:75
   const cx=phone?.5:.5764,cy=phone?.665:.616
   const cam=new T.OrthographicCamera(-units*cx,units*(1-cx),units*h/w*cy,units*h/w*(cy-1),.1,125)
   const a=startView.angle,p=phone?campusPitch.phone:campusPitch.desktop
   cam.position.set(Math.sin(a)*Math.cos(p)*55,Math.sin(p)*55,Math.cos(a)*Math.cos(p)*55)
   cam.lookAt(0,0,0)
   scene.background=new T.Color("#99bce1")
   scene.fog=new T.Fog("#bfdaf1",57,79)
   const sun=new T.DirectionalLight("#e7edf5",3.8)
   sun.position.set(14,12,-6)
   sun.castShadow=true
   sun.shadow.mapSize.setScalar(phone?1024:2048)
   Object.assign(sun.shadow.camera,{left:-20,right:20,top:20,bottom:-20,far:65})
   sun.shadow.camera.updateProjectionMatrix()
   Object.assign(sun.shadow,{bias:-.00028,normalBias:.025})
   scene.add(new T.HemisphereLight("#bdd9ff","#7185ad",1.44),sun,city.group)
   const renderer=new T.WebGLRenderer({antialias:true})
   renderer.setSize(w,h)
   Object.assign(renderer.shadowMap,{enabled:true,type:T.PCFShadowMap})
   city.animate(0)
   renderer.render(scene,cam)
   const data=renderer.domElement.toDataURL()
   city.release();renderer.dispose()
   return data.split(",")[1]
  },small)
  await sharp(Buffer.from(png,"base64")).webp({quality:86}).toFile("public/campus-"+(small?"phone":"wide")+".webp")
 }
}finally{await browser.close()}
