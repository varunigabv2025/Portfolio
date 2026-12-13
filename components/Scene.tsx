"use client"
import {useEffect,useMemo,useRef} from "react"
import {Canvas,useFrame,useThree} from "@react-three/fiber"
import * as T from "three"
import {buildCity} from "../lib/architecture"
import {districts,type CameraView,clampZoom} from "../lib/districts"

export type SceneProps={
 view:CameraView; change:(v:CameraView)=>void; visit:(id:number)=>void
 hover:number; highlight:(id:number)=>void; running:boolean; reduced:boolean
 ready:()=>void; fallback:()=>void
}

function Districts(props:SceneProps){
 const {view,hover,running,reduced,change,highlight,visit,ready,fallback}=props
 const {size,gl,invalidate,camera}=useThree()
 const small=size.width<760
 const city=useMemo(()=>buildCity(small),[small])
 const pointer=useRef({x:0,y:0,angle:0,drag:false,down:false})
 const clock=useRef(0)
 const pose=useRef({x:0,z:0,y:0,angle:.54,zoom:1,focus:0})
 const first=useRef(true)
 useEffect(()=>()=>city.release(),[city])
 // A demand-driven canvas has no animation timer while paused. Redraw on every camera command.
 useEffect(()=>{invalidate()},[view,size.width,size.height,reduced,invalidate])
 useEffect(()=>{
  city.highlight(hover>=0?hover:view.active)
  invalidate()
 },[city,hover,view.active,invalidate])
 useEffect(()=>{
  Object.assign(gl.shadowMap,{autoUpdate:false,needsUpdate:true})
  const canvas=gl.domElement
  canvas.addEventListener("webglcontextlost",fallback)
  return ()=>canvas.removeEventListener("webglcontextlost",fallback)
 },[gl,city,fallback])
 useEffect(()=>{
  if(!running||reduced)return
  const timer=setInterval(()=>{if(!document.hidden)invalidate()},small?65:40)
  return ()=>clearInterval(timer)
 },[running,reduced,invalidate,small])
 useEffect(()=>{
  const canvas=gl.domElement
  const ray=new T.Raycaster()
  let last=0
  function find(e:PointerEvent){
    const b=canvas.getBoundingClientRect()
    ray.setFromCamera(new T.Vector2((e.clientX-b.left)/b.width*2-1,1-(e.clientY-b.top)/b.height*2),camera)
    const hits=ray.intersectObjects(city.meshes,false)
    for(const hit of hits){
      const i=hit.object.userData.items[hit.instanceId!].district
      if(i>=0)return i
    }
    return -1
  }
  function down(e:PointerEvent){
   if(!e.isPrimary)return
   canvas.setPointerCapture(e.pointerId)
   pointer.current={x:e.clientX,y:e.clientY,angle:view.angle,drag:false,down:true}
  }
  function move(e:PointerEvent){
   const p=pointer.current
   if(p.down){
    if(Math.hypot(e.clientX-p.x,e.clientY-p.y)>5)p.drag=true
    if(p.drag){Object.assign(canvas.style,{cursor:"grabbing"});highlight(-1);change({...view,angle:p.angle-(e.clientX-p.x)*.008})}
   }else if(e.pointerType==="mouse"&&performance.now()-last>56){
    last=performance.now();const i=find(e)
    Object.assign(canvas.style,{cursor:i>=0?"pointer":"grab"});highlight(i)
   }
  }
  function up(e:PointerEvent){
   const p=pointer.current
   if(p.down&&!p.drag){const i=find(e);if(i>=0)visit(i)}
   p.down=false;Object.assign(canvas.style,{cursor:"grab"})
  }
  function cancel(){pointer.current.down=false;highlight(-1)}
  function leave(){if(!pointer.current.down)highlight(-1)}
  function wheel(e:WheelEvent){
    if(e.ctrlKey||e.metaKey)return
    e.preventDefault()
    change({...view,zoom:clampZoom(view.zoom*Math.exp(-e.deltaY*.0012))})
  }
  canvas.addEventListener("pointerdown",down)
  canvas.addEventListener("pointermove",move)
  canvas.addEventListener("pointerup",up)
  canvas.addEventListener("pointercancel",cancel)
  canvas.addEventListener("pointerleave",leave)
  canvas.addEventListener("wheel",wheel,{passive:false})
  return ()=>{
   canvas.removeEventListener("pointerdown",down);canvas.removeEventListener("pointermove",move)
   canvas.removeEventListener("pointerup",up);canvas.removeEventListener("pointercancel",cancel)
   canvas.removeEventListener("pointerleave",leave);canvas.removeEventListener("wheel",wheel)
  }
 },[camera,city,gl,view,change,visit,highlight])

 useFrame((state,delta)=>{
  const cam=state.camera as T.OrthographicCamera
  const p=pose.current,a=districts[view.active]
  const {width:w,height:h}=size
  const target={x:a?.x||0,z:a?.z||0,y:(a?.h||0)*.46,angle:view.angle,zoom:view.zoom,focus:a?1:0}
  let moving=false
  for(const k of Object.keys(p) as (keyof typeof p)[]){
    const diff=target[k]-p[k]
    if(Math.abs(diff)>.0004&&!reduced){
     p[k]+=diff*(1-Math.exp(-Math.min(delta,.08)*(pointer.current.down?32:6)));moving=true
    }else p[k]=target[k]
  }
  const pitch=(small?.695:.615)-.12*p.focus
  const cx=small?.5:(.655-.35*p.focus),cy=small?.65-.38*p.focus:.616-.122*p.focus
  const units=Math.max(small?31:43, w/h*(small?49:25.5))/p.zoom
  cam.left=-units*cx;cam.right=units*(1-cx)
  cam.top=units*h/w*cy;cam.bottom=units*h/w*(cy-1)
  cam.position.set(p.x+Math.sin(p.angle)*Math.cos(pitch)*55,p.y+Math.sin(pitch)*55,p.z+Math.cos(p.angle)*Math.cos(pitch)*55)
  cam.lookAt(p.x,p.y,p.z)
  cam.updateProjectionMatrix();cam.updateMatrixWorld()
  if(running&&!reduced)clock.current+=Math.min(.12,delta)
  city.animate(clock.current)
  if(first.current||moving||!a){
   const placed:{x:number;y:number}[]=[]
   for(const [i,d] of districts.entries()){
    const el=document.getElementById("pin-"+i)
    if(!el)continue
    const v=new T.Vector3(d.x,d.h,d.z).project(cam)
    const x=(1+v.x)*w/2,y=(1-v.y)*h/2
    const radius=w<1090?24:76
    const obscured=placed.some(other=>Math.abs(x-other.x)<radius*1.9&&Math.abs(y-other.y)<44)
    const outside=x<radius||x>w-radius||y<123||y>h-55||(!small&&x<w*.36&&y<h*.65)
    el.style.left=x+"px";el.style.top=y+"px"
    el.style.visibility=a||obscured||outside?"hidden":"visible"
    if(!obscured&&!outside)placed.push({x,y})
   }
  }
  if(first.current){first.current=false;ready()}
  if(moving)invalidate()
 })
 return <>
  <color attach="background" args={["#cfe2ed"]}/>
  <fog attach="fog" args={["#ebf3f8",58,80]}/>
  <hemisphereLight args={["#f4faff","#becddd",1.68]}/>
  <directionalLight position={[-14,23,9]} intensity={2.15} color="#fff1d8" castShadow
    shadow-mapSize={[small?1024:2048,small?1024:2048]} shadow-camera-left={-20} shadow-camera-right={20}
    shadow-camera-top={20} shadow-camera-bottom={-20} shadow-camera-far={65} shadow-normalBias={.025} shadow-bias={-.00028}/>
  <primitive object={city.group} dispose={null}/>
 </>
}
export default function Scene(props:SceneProps){
 return <Canvas orthographic frameloop="demand" shadows="percentage" dpr={[1,1.25]}
   camera={{near:.1,far:125,manual:true}} gl={{antialias:true,alpha:false,powerPreference:"high-performance"}}>
   <Districts {...props}/>
 </Canvas>
}
