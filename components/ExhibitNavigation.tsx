"use client"
import {useCallback,useEffect,useLayoutEffect,useRef,useState,type PointerEvent} from "react"
import {swipeDirection} from "../lib/exhibits"

type Stop={hall:number;index:number}

// One native scroll surface covers the entire museum. A gallery boundary
// changes the scene without remounting the scroller or losing one's place.
export function useMuseumWalk(stops:Stop[],ch:number,follow:(n:number)=>void,quiet:boolean,entering:boolean,skip:()=>void){
 const walk=useRef<HTMLDivElement>(null)
 const [position,set]=useState(()=>stops.findIndex(s=>s.hall===ch))
 const current=useRef(position)
 const touch=useRef<{id:number;x:number;y:number}|null>(null)
 const suppress=useRef(0)
 useLayoutEffect(()=>{
  const node=walk.current!
  function align(){node.scrollTop=node.clientHeight*current.current}
  align()
  const resize=new ResizeObserver(align)
  resize.observe(node)
  return ()=>resize.disconnect()
 },[])
 function scroll(){
  const node=walk.current!
  const n=Math.min(stops.length-1,Math.max(0,Math.round(node.scrollTop/node.clientHeight)))
  if(n===current.current||!stops[n])return
  if(entering)skip()
  current.current=n
  set(n)
  if(ch!==stops[n].hall)follow(stops[n].hall)
 }
 const step=useCallback((delta:number,pointer=false)=>{
  if(pointer&&performance.now()<suppress.current)return
  const node=walk.current,n=current.current+delta
  if(node&&stops[n])node.scrollTo({top:n*node.clientHeight,behavior:quiet?"instant":"smooth"})
 },[quiet,stops])
 function select(index:number){
  const n=stops.findIndex(stop=>stop.hall===ch&&stop.index===index)
  if(n<0||!walk.current)return
  current.current=n
  set(n)
  walk.current.scrollTop=n*walk.current.clientHeight
 }
 useEffect(()=>{
  function key(e:KeyboardEvent){
   if(e.defaultPrevented||e.altKey||e.ctrlKey||e.metaKey||e.shiftKey||e.isComposing)return
   if(document.querySelector("dialog[open],.chapters.open"))return
   if(e.target instanceof HTMLElement&&(e.target.isContentEditable||e.target.closest("input,textarea,select,[role=slider],audio,video")))return
   const d=["ArrowDown","ArrowRight","PageDown"].includes(e.key)?1:["ArrowUp","ArrowLeft","PageUp"].includes(e.key)?-1:0
   if(d){e.preventDefault();step(d)}
  }
  document.addEventListener("keydown",key)
  return ()=>document.removeEventListener("keydown",key)
 },[step])
 const gesture={
  onPointerDownCapture(e:PointerEvent<HTMLDivElement>){
   const region=(e.target as HTMLElement).closest<HTMLElement>(".script")
   if(region&&region.scrollHeight>region.clientHeight+1){touch.current=null;return}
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
   const direction=Math.abs(dy)>=46&&Math.abs(dy)>1.32*Math.abs(dx)?(dy<0?1:-1):swipeDirection(dx,dy)
   if(direction)step(direction)
  }
 }
 return {walk,position,step,select,gesture,scroll}
}
