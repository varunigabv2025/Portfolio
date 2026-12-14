"use client"
import {useRef,useState} from "react"
import {ArrowUpRight,X,Sparkles,ArrowUp} from "lucide-react"
import {ProjectButton} from "./Exhibition"
import {all,source} from "../lib/profile"
import {answer,prompts} from "../lib/answers"
import type {Personal} from "../lib/districts"

export default function Assistant({visit,personal,quick}:{quick:boolean;visit:(i:number)=>void;personal:Personal}){
 const dialog=useRef<HTMLDialogElement>(null)
 const [query,change]=useState(""),[asked,ask]=useState("")
 const results=personal.school&&/university|education|college/i.test(asked)?
 [{text:personal.school+" · "+personal.degree,href:"#education"}]:
 personal.experience&&/intern|experience/i.test(asked)?personal.experience.map(e=>({text:e.name+" · "+e.detail,href:"#experience"})):answer(asked)
 return <>
 <button className="ask" onClick={()=>dialog.current?.showModal()} aria-label="Ask about my work"><Sparkles size={17}/><span>Ask about my work</span></button>
 <dialog ref={dialog} aria-labelledby="assistant">
  <div className="row"><h2 id="assistant">Ask about my work</h2><button aria-label="Close assistant" onClick={()=>dialog.current?.close()}><X/></button></div>
  <p>Search projects, skills and experience. Your question stays in this browser.</p>
  <div className="choices">{prompts.map(s=><button key={s} onClick={()=>{change(s);ask(s)}}>{s}</button>)}</div>
  <form onSubmit={e=>{e.preventDefault();ask(query.trim())}}>
   <input autoFocus aria-label="Portfolio question" value={query} onChange={e=>change(e.target.value)} placeholder="Which projects use Python?" maxLength={200}/>
   <button aria-label="Search portfolio" disabled={!query.trim()}><ArrowUp/></button>
  </form>
  <div className="results" aria-live="polite">{asked&&(results.length?results.map(r=>{
   const index=all.findIndex(p=>source(p)===r.href)
   if(index>=0)return <ProjectButton key={r.text} back="search" index={index}>{r.text}<ArrowUpRight size={18}/></ProjectButton>
   return <a key={r.text} href={quick&&r.href.startsWith("#")?"#overview/"+r.href.slice(1):r.href} onClick={e=>{if(r.href.startsWith("#")){e.preventDefault();visit(r.href==="#education"?5:r.href==="#experience"?4:6)}dialog.current?.close()}}>{r.text}<ArrowUpRight size={18}/></a>
  }):<p>No matching evidence. Try a project name or a suggested question.</p>)}</div>
 </dialog></>
}
