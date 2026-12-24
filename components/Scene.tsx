"use client"
import {useEffect,useMemo,useRef} from "react"
import {Canvas,useFrame,useThree} from "@react-three/fiber"
import * as T from "three"
import {buildCity} from "../lib/architecture"
import {districts,type CameraView,clampZoom,campusPitch,startView} from "../lib/districts"

export type SceneProps={
 view:CameraView; change:(v:CameraView)=>void; visit:(id:number)=>void
 hover:number; highlight:(id:number)=>void; running:boolean; reduced:boolean
 atDoor:()=>void; ready:()=>void; fallback:()=>void
}

function Districts(props:SceneProps){
 const {view,hover,running,reduced,change,highlight,visit,ready,fallback}=props
 const {size,gl,invalidate,camera}=useThree()
 const small=size.width<760
 const portrait=small&&(size.width<520||size.height>=482)
 const city=useMemo(()=>buildCity(small),[small])
 const pointer=useRef({x:0,y:0,angle:0,drag:false,down:false})
 const clock=useRef(0)
 const origin={x:0,z:0,y:0,angle:startView.angle,zoom:startView.zoom,focus:0}
 const pose=useRef(origin)
 const first=useRef(true)
 const projecting=useRef(false)
 const approach=useRef({time:0,done:false,from:{...origin}})
 useEffect(()=>()=>city.release(),[city])
 // A demand-driven canvas has no animation timer while paused. Redraw on every camera command.
 useEffect(()=>{invalidate()},[view,size.width,size.height,reduced,invalidate])
 useEffect(()=>{
  city.highlight(view.active<0?hover:-1)
  invalidate()
 },[city,hover,view.active,invalidate])
 useEffect(()=>{
  Object.assign(gl.shadowMap,{autoUpdate:false,needsUpdate:true})
  const canvas=gl.domElement
  canvas.addEventListener("webglcontextlost",fallback)
  return ()=>canvas.removeEventListener("webglcontextlost",fallback)
 },[gl,city,fallback])
 useEffect(()=>{
  if(!running||reduced||view.active>=0)return
  const timer=setInterval(()=>{if(!document.hidden)invalidate()},small?65:40)
  return ()=>clearInterval(timer)
 },[running,reduced,invalidate,small,view.active])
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
    if(e.ctrlKey||e.metaKey||view.active>=0)return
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
  const target={x:0,z:0,y:0,angle:view.angle,zoom:view.zoom,focus:0}
  let moving=false
  for(const k of Object.keys(p) as (keyof typeof p)[]){
    const diff=target[k]-p[k]
    if(Math.abs(diff)>.0004&&!reduced){
     p[k]+=diff*(1-Math.exp(-Math.min(delta,.08)*(pointer.current.down?32:6)));moving=true
    }else p[k]=target[k]
  }
  const trip=approach.current
  if(!a){trip.time=0;trip.done=false;trip.from={...p}}
  let t=0
  if(a){
   // Keep a long GPU frame from skipping straight through the approach.
   trip.time+=Math.min(delta,.095)
   t=reduced?1:Math.min(1,trip.time/1.55)
   // Settle on the building first, then descend and push in along the door normal.
   const from=trip.from,aim=T.MathUtils.smootherstep(t,0,.73)
   const descend=T.MathUtils.smootherstep(t,.21,.91)
   const yaw=Math.atan2(Math.sin(from.angle),Math.cos(from.angle))
   p.x=T.MathUtils.lerp(from.x,a.x,aim)
   p.z=T.MathUtils.lerp(from.z,a.z,aim)+a.door*descend
   p.y=.68*aim+Math.sin(Math.PI*aim)*a.h*.32
   p.angle=yaw*(1-aim)
   p.focus=descend
   p.zoom=from.zoom
   moving=t<1
  }
  const pitch=T.MathUtils.lerp(portrait?campusPitch.phone:campusPitch.desktop,0,p.focus)
  // Interpolate in pixels, matching the CSS clamp used by the still and links.
  const center=portrait?.5:T.MathUtils.clamp(.586485714+98.66/w,.655,.677)
  const cx=T.MathUtils.lerp(center,.5,p.focus)
  const cy=T.MathUtils.lerp(portrait?.665:.616,.5,p.focus)
  const wide=Math.max(portrait?31:43,w/h*(portrait?49:25.5))/p.zoom
  // Logarithmic zoom avoids rushing the last few metres. Both cameras end
  // and start with the same door seam and handle spacing on every aspect.
  const zoom=T.MathUtils.smootherstep(t,.12,1)
  const units=wide*Math.pow(Math.min(1,w/h)/wide,zoom)
  cam.near=a?Math.max(.1,55-Math.max(.66,units*.55)):.1
  cam.left=-units*cx;cam.right=units*(1-cx)
  cam.top=units*h/w*cy;cam.bottom=units*h/w*(cy-1)
  cam.position.set(p.x+Math.sin(p.angle)*Math.cos(pitch)*55,p.y+Math.sin(pitch)*55,p.z+Math.cos(p.angle)*Math.cos(pitch)*55)
  cam.lookAt(p.x,p.y,p.z)
  cam.updateProjectionMatrix();cam.updateMatrixWorld()
  if(running&&!reduced)clock.current+=Math.min(.12,delta)
  city.animate(clock.current)
  // CSS owns the original pose. Only project links while orbiting or zoomed.
  const home=!a&&!moving&&p.angle===startView.angle&&p.zoom===startView.zoom
  if(home&&projecting.current){
   for(const el of document.querySelectorAll<HTMLElement>(".city .pin")){
    el.style.removeProperty("left")
    el.style.removeProperty("top")
    el.style.removeProperty("visibility")
   }
   projecting.current=false
  }
  if(!a&&!home){
   projecting.current=true
   const placed:{x:number;y:number;radius:number}[]=[]
   for(const [i,d] of districts.entries()){
    const el=document.getElementById("pin-"+i)
    if(!el)continue
    const v=new T.Vector3(d.x,d.h,d.z).project(cam)
    const x=(1+v.x)*w/2,y=(1-v.y)*h/2
    const radius=w<1090?Math.max(24,7+d.label.length*2.7):15+d.label.length*3.65
    const obscured=placed.some(other=>Math.abs(x-other.x)<radius+other.radius+1&&Math.abs(y-other.y)<44)
    const outside=x<radius||x>w-radius||y<(portrait?Math.max(56,h*.345):68)||y>h-32||(!portrait&&x-radius<w*.35&&y<h*.63)
    el.style.left=x+"px";el.style.top=y+"px"
    el.style.visibility=obscured||outside?"hidden":"visible"
    if(!obscured&&!outside)placed.push({x,y,radius})
   }
  }
  if(first.current){first.current=false;ready()}
  if(a&&t===1&&!trip.done){trip.done=true;props.atDoor()}
  if(moving)invalidate()
 })
 return <>
  <color attach="background" args={["#99bce1"]}/>
  <fog attach="fog" args={["#bfdaf1",57,79]}/>
  <hemisphereLight args={["#bdd9ff","#7185ad",1.44]}/>
  <directionalLight position={[14,12,-6]} intensity={3.8} color="#e7edf5" castShadow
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
