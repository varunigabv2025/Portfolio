"use client"
import {useRef,useState,useEffect} from "react"
import {ArrowUpRight,Menu,X,Sparkles,ArrowUp,ChevronDown} from "lucide-react"
import {answer,prompts} from "../lib/answers"
const sections=["Home","About","Projects","Skills","Experience","Achievements","Certifications"]
export function Logo(){
 return <a className="brand" href="#home" aria-label="Nexus home"><svg width="36" height="36" viewBox="0 0 40 40" aria-hidden="true"><path fill="#69edff" d="M2 34 9 6h7l14 20-2 8h-5L12 18 8 34Z"/><path fill="#ac91ff" d="M21 6h6l2 4 1-4h7l-6 24-6-9 1-3Z"/></svg>NEXUS</a>
}
export default function Navigation(){
 const [open,menu]=useState(false),[more,toggle]=useState(false),[active,setActive]=useState("home")
 const dialog=useRef<HTMLDialogElement>(null),header=useRef<HTMLElement>(null)
 const [query,change]=useState(""),[asked,ask]=useState("")
 const results=answer(asked)
 function close(){menu(false);toggle(false)}
 useEffect(()=>{
   const anchors=sections.map(s=>document.getElementById(s.toLowerCase())!).sort((a,b)=>a.offsetTop-b.offsetTop)
   const scroll=()=>setActive(window.scrollY+innerHeight>=document.body.scrollHeight-5?"certifications":anchors.filter(a=>a.getBoundingClientRect().top<155).at(-1)?.id||"home")
   function outside(e:Event){if(!header.current?.contains(e.target as Node))close()}
   scroll()
   window.addEventListener("scroll",scroll,{passive:true})
   document.addEventListener("pointerdown",outside)
   document.addEventListener("focusin",outside)
   return ()=>{window.removeEventListener("scroll",scroll);document.removeEventListener("pointerdown",outside);document.removeEventListener("focusin",outside)}
 },[])
 function link(s:string){
   const id=s.toLowerCase()
   return <a key={id} aria-current={active===id?"location":undefined} href={"#"+id} onClick={close}>{s}</a>
 }
 return <>
 <header ref={header} onKeyDown={e=>{if(e.key==="Escape")close()}}>
   <div className="wrap bar"><Logo/>
   <nav aria-label="Main" className={open?"opened":""}>
    {sections.slice(0,5).map(link)}
    <div className="more"><button aria-expanded={more} onClick={()=>toggle(!more)}>More <ChevronDown size={14}/></button>
    <div className={more?"opened":""}>{sections.slice(5).map(link)}</div></div>

   </nav>
   <button className="ask" onClick={()=>{close();dialog.current?.showModal()}}><Sparkles size={17}/>Ask NEXUS</button>
   <button className="mobile" aria-label="Toggle navigation" aria-expanded={open} onClick={()=>menu(!open)}>{open?<X/>:<Menu/>}</button>
   </div>
 </header>
 <dialog ref={dialog} aria-labelledby="assistant">
   <div className="bar"><h2 id="assistant">Ask NEXUS</h2><button aria-label="Close assistant" onClick={()=>dialog.current?.close()}><X/></button></div>
   <p>Search the engineering portfolio. Questions stay in this browser.</p>
   <div className="chips">{prompts.map(s=><button key={s} onClick={()=>{change(s);ask(s)}}>{s}</button>)}</div>
   <form onSubmit={e=>{e.preventDefault();ask(query.trim())}}>
     <input autoFocus aria-label="Portfolio question" value={query} onChange={e=>change(e.target.value)} placeholder="Ask about skills, work or education" maxLength={200}/>
     <button aria-label="Search portfolio" disabled={!query.trim()}><ArrowUp/></button>
   </form>
   <div className="results" aria-live="polite">{asked&&(results.length?results.map(r=><a key={r.text} href={r.href} onClick={()=>dialog.current?.close()}>{r.text}<ArrowUpRight size={18}/></a>):<p>I couldn’t find that in the portfolio. Try a project name or a suggested question.</p>)}</div>
 </dialog></>
}
