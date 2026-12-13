"use client"
import {useCallback,useEffect,useRef,useState,type PointerEvent,type RefObject} from "react"
import {ChevronLeft,ChevronRight,Pointer,ArrowRight} from "lucide-react"
import type {Exhibit} from "../lib/exhibits"
import {swipeDirection} from "../lib/exhibits"

const storageKey="tour.screenExplored"
let dismissed=false
function showHint(){
 try{return !dismissed&&!sessionStorage.getItem(storageKey)}catch{return !dismissed}
}
export function useExhibitControls(room:RefObject<HTMLElement|null>,count:number){
 const [index,set]=useState(0)
 const [hint,show]=useState(showHint)
 const touch=useRef<{id:number;x:number;y:number}|null>(null)
 const suppress=useRef(0)
 const dismiss=useCallback(()=>{
  if(!hint)return
  dismissed=true
  show(false)
  try{sessionStorage.setItem(storageKey,"1")}catch{/* Storage may be disabled for local files. */}
 },[hint])
 const select=useCallback((i:number)=>{
  if(i!==index&&i>=0&&i<count){set(i);dismiss()}
 },[count,index,dismiss])
 const step=useCallback((direction:number,pointer=false)=>{
  if(count<2||pointer&&performance.now()<suppress.current)return
  set(i=>(i+direction+count)%count)
  dismiss()
 },[count,dismiss])
 useEffect(()=>{
  if(count<2)return
  function key(e:KeyboardEvent){
   if(e.defaultPrevented||e.altKey||e.ctrlKey||e.metaKey||e.shiftKey||e.isComposing)return
   if(e.key!=="ArrowLeft"&&e.key!=="ArrowRight")return
   if(document.querySelector("dialog[open],.chapters.open"))return
   const target=e.target
   if(target instanceof HTMLElement&&(
    target.isContentEditable||target.closest("input,textarea,select,[role=slider],[role=tablist],audio,video")||
    target!==document.body&&!room.current?.contains(target)||
    target.closest("button,a")&&!target.closest(".station")
   ))return
   const bounds=room.current?.getBoundingClientRect()
   if(!bounds||bounds.bottom<innerHeight*.5)return
   e.preventDefault()
   step(e.key==="ArrowRight"?1:-1)
  }
  document.addEventListener("keydown",key)
  return ()=>document.removeEventListener("keydown",key)
 },[room,count,step])
 const swipe={
  onPointerDownCapture(e:PointerEvent<HTMLDivElement>){
   touch.current=e.pointerType==="touch"&&e.isPrimary?{id:e.pointerId,x:e.clientX,y:e.clientY}:null
   suppress.current=0
  },
  onPointerCancelCapture(){touch.current=null},
  onPointerUpCapture(e:PointerEvent<HTMLDivElement>){
   const p=touch.current
   touch.current=null
   if(!p||e.pointerId!==p.id)return
   const dx=e.clientX-p.x,dy=e.clientY-p.y
   if(Math.hypot(dx,dy)>10)suppress.current=performance.now()+450
   const direction=swipeDirection(dx,dy)
   if(direction)step(direction)
  }
 }
 return {index,select,step,hint,swipe}
}

const labels=["","Topic","Project","Skill","Experience","Topic","Certificate","Achievement"]
const pad=(n:number)=>String(n).padStart(2,"0")
type Props={ch:number;list:Exhibit[];index:number;step:(d:number)=>void;select:(i:number)=>void;hint:boolean;quiet:boolean}
export default function ExhibitNavigation({ch,list,index,step,select,hint,quiet}:Props){
 const label=labels[ch]
 const upcoming=list[(index+1)%list.length]
 const track=useRef<HTMLDivElement>(null)
 useEffect(()=>{
  const row=track.current
  if(!row)return
  const active=row.children[index] as HTMLElement
  row.scrollTo({left:active.offsetLeft+(active.offsetWidth-row.clientWidth)/2,behavior:quiet?"instant":"smooth"})
  if(row.contains(document.activeElement))active.focus({preventScroll:true})
 },[index,quiet])
 if(list.length<2)return null
 return <>
 {hint&&<div className={"screenHint"+(quiet?" still":"")} aria-hidden="true">
 <Pointer size={18}/><span className="mouseHint">Click</span><span className="touchHint">Tap</span> the screen to explore</div>}
 <div className="station" role="group" aria-label={label+" navigation"}>
 <div className="transport">
  <button className="back" onClick={()=>step(-1)} aria-label={"Previous "+label}><ChevronLeft size={17}/>Previous</button>
  <span className="counter" aria-live="polite" aria-atomic="true">{pad(index+1)} <span>/ {pad(list.length)}</span></span>
  <button className="forward" onClick={()=>step(1)}>Next {label}<ChevronRight size={17}/></button>
 </div>
 <div className="positions" ref={track}>
 {list.map((entry,i)=><button key={i} title={entry.title} aria-label={"Show "+label.toLowerCase()+" "+(i+1)+" · "+entry.title}
  aria-current={i===index?"step":undefined} tabIndex={i===index?0:-1} onClick={()=>select(i)}><i/></button>)}
 </div>
 <button className="upcoming" onClick={()=>step(1)}><span>Up next <ArrowRight size={14}/></span><b>{upcoming.title}</b></button>
 </div></>
}
