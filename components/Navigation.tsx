"use client"
import {useState,type RefObject} from "react"
import {ArrowUpRight,X,Sparkles,ArrowUp} from "lucide-react"
import {ProjectButton} from "./Exhibition"
import {all,source} from "../lib/profile"
import {guide,introduction,type Focus} from "../lib/guide"
import {exhibits} from "../lib/exhibits"
import {chapters,type Personal} from "../lib/districts"

type Props={quick:boolean;startTour?:()=>void;visit:(i:number)=>void;personal:Personal;focus:Focus;dialog:RefObject<HTMLDialogElement|null>;hidden:boolean;toggle:()=>void}
export default function Assistant({startTour,visit,personal,quick,focus,dialog,hidden,toggle}:Props){
 const [query,change]=useState(""),[asked,ask]=useState("")
 const results=asked?guide(asked,focus,personal):[]
 const selected=focus.ch===2&&focus.index>=0?all[focus.index]:null
 const skill=focus.ch===3&&focus.index>=0?exhibits(3,personal)[focus.index]?.title:null
 const prompts=skill?["Projects using "+skill,"Technical skills","Live demos"]:selected?["Tech stack",...(selected.demo?["Live demo"]:[]),"Open GitHub",selected.status.includes("team")?"My contribution":"Team projects"]:
  ["Which projects use Go?","AI/ML projects","Web development","Live demos"]
 const jump=(i:number)=>{dialog.current?.close();visit(i)}
 return <>
 <button className="ask" onClick={()=>dialog.current?.showModal()} aria-label="Ask about my work" title="Ask NOVA"><Sparkles size={17}/><span>NOVA</span></button>
 <dialog ref={dialog} className="guidePanel" aria-labelledby="assistant" onClose={()=>{change("");ask("")}}>
  <div className="row"><h2 id="assistant">Ask NOVA</h2><button aria-label="Close assistant" onClick={()=>dialog.current?.close()}><X/></button></div>
  <small>Portfolio guide · Local search</small>
  <p>{introduction(focus,personal)}</p>
  {focus.ch===8&&<div className="guideLinks">
   {personal.linkedin&&<a href={personal.linkedin} target="_blank" rel="noopener noreferrer">LinkedIn</a>}
   {personal.github&&<a href={personal.github} target="_blank" rel="noopener noreferrer">GitHub</a>}
   {personal.email&&<a href={"mailto:"+personal.email}>Email</a>}
   {personal.phone&&<a href={"tel:"+personal.phone.replace(/[^+0-9]/g,"")}>Call</a>}
  </div>}
  <form onSubmit={e=>{e.preventDefault();ask(query.trim())}}>
   <input autoFocus aria-label="Portfolio question" value={query} onChange={e=>change(e.target.value)} placeholder="Ask about a project or skill" maxLength={200}/>
   <button aria-label="Search portfolio" disabled={!query.trim()}><ArrowUp/></button>
  </form>
  <div className="choices">{prompts.map(s=><button key={s} onClick={()=>{change(s);ask(s)}}>{s}</button>)}</div>
  <div className="results" aria-live="polite">{asked&&(results.length?results.map(r=>{
   const index=all.findIndex(p=>source(p)===r.href)
   if(index>=0&&!r.external)return <ProjectButton key={r.text} back="search" index={index}>{r.text}<ArrowUpRight size={18}/></ProjectButton>
   const target=chapters.findIndex(c=>"#"+c.slug===r.href)
   return <a key={r.text} href={quick&&target>0?"#overview/"+r.href.slice(1):r.href}
    target={target<0?"_blank":undefined} rel="noopener noreferrer"
    onClick={e=>{if(target>=0){e.preventDefault();jump(target)}}}>{r.text}<ArrowUpRight size={18}/></a>
  }):<p>I couldn’t find that in the verified records. Try a project name or a skill.</p>)}</div>
  <div className="guideLinks">
   {startTour&&<button className="joinTour" onClick={()=>{dialog.current?.close();startTour()}}>Guide me</button>}
   {[2,3,8].map(n=><button key={n} onClick={()=>jump(n)}>{chapters[n].label}</button>)}
   <button onClick={()=>{toggle();dialog.current?.close()}}>{hidden?"Show guide":"Hide guide"}</button>
  </div>
 </dialog></>
}
