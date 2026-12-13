"use client"
import dynamic from "next/dynamic"
import {Component,useEffect,useRef,useState,type ReactNode} from "react"
import {Pause,Play} from "lucide-react"
const Scene=dynamic(()=>import("./Scene"),{ssr:false})
class Boundary extends Component<{children:ReactNode}>{
 state={failed:false}
 static getDerivedStateFromError(){return {failed:true}}
 render(){return this.state.failed?null:this.props.children}
}
export default function Core(){
 const ref=useRef<HTMLDivElement>(null)
 const [enabled,enable]=useState(false),[small,mobile]=useState(false),[seen,see]=useState(false),[paused,pause]=useState(false)
 useEffect(()=>{
   const media=matchMedia("(prefers-reduced-motion: reduce)"),phone=matchMedia("(max-width: 760px)")
   const update=()=>{
     mobile(phone.matches)
     if(media.matches){enable(false);return}
     const gl=document.createElement("canvas").getContext("webgl2")
     enable(!!gl)
     gl?.getExtension("WEBGL_lose_context")?.loseContext()
   }
   const watcher=new IntersectionObserver(([entry])=>see(entry.isIntersecting))
   watcher.observe(ref.current!)
   update()
   media.addEventListener("change",update)
   phone.addEventListener("change",update)
   return ()=>{watcher.disconnect();media.removeEventListener("change",update);phone.removeEventListener("change",update)}
 },[])
 return <div className="core" ref={ref}>
   <div aria-hidden="true" className="stage">
     {enabled&&<Boundary><Scene running={seen&&!paused} small={small}/></Boundary>}
   </div>
   <div className="caption mono"><i/> Fig. 01 &nbsp; Neural Core
     {enabled&&<button aria-label={paused?"Play animation":"Pause animation"} onClick={()=>pause(!paused)}>{paused?<Play size={14}/>:<Pause size={14}/>}</button>}
   </div>
 </div>
}
