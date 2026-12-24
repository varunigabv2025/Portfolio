"use client"
import {Component,lazy,Suspense,useCallback,useEffect,useState,type CSSProperties,type ReactNode} from "react"
import {DoorOpen,Building2,Blocks,Flag,GraduationCap,BriefcaseBusiness,Trophy,Send,Plus,Minus,RotateCcw,RotateCw,Scan,Pause,Play,Mouse,Check,Compass} from "lucide-react"
import {chapters,chapterFor,districts,roofOffsets,startView,clampZoom,type CameraView} from "../lib/districts"
const loadScene=()=>import("./Scene")
const Scene=lazy(loadScene)
export const icons=[DoorOpen,Building2,Blocks,Flag,GraduationCap,BriefcaseBusiness,Trophy,Send]
let supported:boolean|undefined
export function supportsWebGL(){
 if(supported===undefined){
  const gl=document.createElement("canvas").getContext("webgl2")
  supported=Boolean(gl)
  gl?.getExtension("WEBGL_lose_context")?.loseContext()
 }
 return supported
}
export class Guard extends Component<{children:ReactNode;fail:()=>void}>{
 state={failed:false}
 static getDerivedStateFromError(){return {failed:true}}
 componentDidCatch(){this.props.fail()}
 render(){return this.state.failed?null:this.props.children}
}
type Select={seen:number[];active:number;visit:(i:number)=>void}
export function MapPlan({active,visit,seen,large=false}:Select&{large?:boolean}){
 return <div className={large?"plan atlas":"plan"} aria-label={large?"District map":"Mini-map"} role="group">
 <svg viewBox="0 0 300 225" preserveAspectRatio="none" aria-hidden="true">
 <rect width="300" height="225" fill="#234366"/>
 <path d="M5 4H295V144H5ZM5 165H244V220H5Z" fill="#132942"/>
 <path d="M100 0V225M200 0V225M0 75H300" stroke="#5692cf" strokeWidth="9"/>
 {districts.map((d,i)=><rect key={i} rx="5" x={120+Math.sign(d.x)*96} y={96.5+Math.sign(d.z)*72} width="60" height="32" fill={i===active?"#86cff3":"#2b5079"}/>)}
 </svg>
 {districts.map((d,i)=>{const Icon=icons[i];return <button key={i} style={{left:50+Math.sign(d.x)*32+"%",top:50+Math.sign(d.z)*32+"%"}} data-seen={seen.includes(i)} aria-current={i===active?"location":undefined} aria-label={"Map · "+d.title+(seen.includes(i)?" · visited":"")} title={d.label+(seen.includes(i)?" · visited":"")} onClick={()=>visit(i)}><Icon size={large?22:17}/>{large&&d.label}{seen.includes(i)&&<span className="visited"><Check size={11}/></span>}</button>})}
 </div>
}
export function City({view,change,visit,children,mounted,seen,atDoor,onPrepared}:{onPrepared?:()=>void;atDoor:()=>void;seen:number[];mounted:boolean;view:CameraView;change:(v:CameraView)=>void;visit:(n:number)=>void;children:(live:boolean,quiet:boolean)=>ReactNode}){
 const [mode,set]=useState<"init"|"3d"|"map">("init"),[live,show]=useState(false)
 const [hover,highlight]=useState(-1),[running,run]=useState(true),[reduced,reduce]=useState(false)
 const fallback=useCallback(()=>{set("map");show(false)},[])
 const ready=useCallback(()=>show(true),[])
 const [tools,toggleTools]=useState(false)
 const active=view.active
 // Keep the overview on screen until Three has painted the first campus frame.
 useEffect(()=>{
  if(!live&&mode!=="map")return
  if(!onPrepared)return
  const frame=requestAnimationFrame(onPrepared)
  return ()=>cancelAnimationFrame(frame)
 },[live,mode,onPrepared])
 useEffect(()=>{
  if(mode!=="3d"||live)return
  const timeout=window.setTimeout(fallback,10000)
  return ()=>clearTimeout(timeout)
 },[mode,live,fallback])
 useEffect(()=>{
  if(!mounted)return
  const mq=matchMedia("(prefers-reduced-motion: reduce)")
  const motion=()=>reduce(mq.matches)
  motion();mq.addEventListener("change",motion)
  // Start the WebGL chunk before React mounts the canvas.
  const supported=supportsWebGL()
  if(supported)void loadScene().catch(fallback)
  const frame=requestAnimationFrame(()=>set(supported?"3d":"map"))
  return ()=>{cancelAnimationFrame(frame);mq.removeEventListener("change",motion)}
 },[mounted,fallback])
 const rotate=(direction:number)=>change({...view,angle:view.angle+direction*Math.PI/6})
 const zoom=(factor:number)=>change({...view,zoom:clampZoom(view.zoom*factor)})
 return <div className={"city "+(active>=0?"inside ":"")+(mode==="map"?"flat":live?"live":"loading")}>
  {mode!=="map"&&<picture className="campusStill">
   <source media="(max-width:519px), (max-width:759px) and (min-height:600px)" srcSet={(process.env.NEXT_PUBLIC_BASE_PATH||"")+"/campus-phone.webp"}/>
   <img src={(process.env.NEXT_PUBLIC_BASE_PATH||"")+"/campus-wide.webp"} alt="" fetchPriority="high" decoding="async"/>
  </picture>}
  <div className="viewport" aria-hidden="true">
   {mode==="3d"&&<Guard fail={fallback}><Suspense fallback={null}><Scene {...{view,change,visit,hover,highlight,atDoor,ready,running,reduced,fallback}}/></Suspense></Guard>}
  </div>
  <div className="mist"/>
  {mode==="map"&&<MapPlan active={active} visit={visit} seen={seen} large/>}
  {active<0&&children(live,!running||reduced)}
  <div className="pins" hidden={mode==="map"||active>=0}>{districts.map((d,i)=>{
   const Icon=icons[i]
   return <a id={"pin-"+i} href={"#"+chapters[chapterFor(i)].slug} style={roofOffsets[i] as CSSProperties}
     className={"pin"+(hover===i?" lit":"")} key={i} aria-label={d.label+" · "+d.title} title={d.title}
     onFocus={()=>highlight(i)} onBlur={()=>highlight(-1)} onPointerEnter={()=>highlight(i)} onPointerLeave={()=>highlight(-1)}
     onClick={e=>{
      if(e.metaKey||e.ctrlKey||e.shiftKey||e.altKey)return
      e.preventDefault();highlight(-1);visit(i)
     }}><Icon size={16}/><span>{d.label}</span></a>
  })}</div>
  {mode!=="map"&&active<0&&<><div className="tools" role="group" aria-label="Campus controls" onKeyDown={e=>{if(e.key==="Escape"&&tools){e.stopPropagation();toggleTools(false);e.currentTarget.querySelector("button")?.focus()}}}>
   <button className="orbit" aria-expanded={tools} aria-label="Camera controls" onClick={()=>toggleTools(!tools)}><Compass/>{tools?"Close":"View"}</button>
   {tools&&<>
   <button title="Rotate left" aria-label="Rotate left" onClick={()=>rotate(-1)}><RotateCcw/></button>
   <button title="Rotate right" aria-label="Rotate right" onClick={()=>rotate(1)}><RotateCw/></button>
   <button title="Zoom in" aria-label="Zoom in" disabled={view.zoom>=2.25} onClick={()=>zoom(1.19)}><Plus/></button>
   <button title="Zoom out" aria-label="Zoom out" disabled={view.zoom<=.78} onClick={()=>zoom(1/1.19)}><Minus/></button>
   <button title="Reset campus view" aria-label="Reset campus view" onClick={()=>change(startView)}><Scan/></button></>}
   {!reduced&&<button className="motionToggle" aria-label={running?"Pause motion":"Play motion"} title={running?"Pause motion":"Play motion"} onClick={()=>run(!running)}>{running?<Pause/>:<Play/>}</button>}
  </div>
  {active<0&&<div className="hint"><Mouse size={15}/>Select a building <i/> Drag to rotate <i/> Scroll to zoom</div>}
  </>}
 </div>
}
