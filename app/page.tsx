"use client"
import {useState,useEffect,useRef,useCallback} from "react"
import {Map,ArrowUpRight,ArrowRight,ArrowLeft,X,Menu,List,FileDown,GraduationCap,Medal,ChevronRight,Layers,BookOpen,BriefcaseBusiness} from "lucide-react"
import {City,icons} from "../components/City"
import Exhibition,{RecordList} from "../components/Exhibition"
import Assistant from "../components/Navigation"
import Skills from "../components/Skills"
import {person,projects,archive,source,experience,achievements,credentials} from "../lib/profile"
import {districts,paths,privateReview,startView,type Personal} from "../lib/districts"

function Contact({info}:{info:Personal}){
 const [copied,set]=useState(false)
 return <div className="links">
 {info.github&&<a href={info.github}>GitHub <ArrowUpRight size={16}/></a>}
 {info.linkedin&&<a href={info.linkedin}>LinkedIn <ArrowUpRight size={16}/></a>}
 {info.resume&&<a href={info.resume} download="Resume.pdf"><FileDown size={16}/>Résumé</a>}
 {!info.github&&<button onClick={async()=>{try{await navigator.clipboard.writeText(location.href.split("#")[0]);set(true)}catch{window.prompt("Portfolio link",location.href.split("#")[0])}}}>{copied?"Link copied":"Copy portfolio link"}</button>}
 </div>
}
function Background({id,info}:{id:number;info:Personal}){
 if(id===4)return <div className="campus">
  <GraduationCap size={38}/><h3>{info.school||"Computer science"}</h3>
  <p>{info.degree||"My academic focus is artificial intelligence and machine learning. These projects connect coursework with software engineering."}</p>
  <h4>From theory to implementation</h4>{[projects[1],projects[4],projects[2]].map(p=><RecordList key={p.id} p={p}/>)}
 </div>
 if(id===5)return <>{(info.experience||experience).map(e=><article key={e.repo}><small>{e.date}</small><h3>{e.name}</h3><p>{e.detail}</p><a href={source(e)}>View project <ArrowUpRight size={16}/></a></article>)}</>
 if(id===6)return <>
 <h3 id="certifications">Certifications</h3>
 {credentials.map(c=><div className="certificate" key={c.title}><Medal/><div><b>{c.title}</b><p>{c.issuer} · {c.date}</p></div></div>)}
 <h3>Achievements & milestones</h3>
 {(info.awards||achievements).map(e=><article key={e.name}><small>{e.date}</small><h4>{e.name}</h4><p>{e.detail}</p>{e.repo&&<a href={source(e)}>Project source ↗</a>}</article>)}</>
 return <><h3>{info.name||"Share my work"}</h3><p>{info.name?"For questions about projects and opportunities, you can reach me on LinkedIn.":"Professional contact details are private in this review edition."}</p><Contact info={info}/></>
}
const links=["Projects","Skills","Experience","Education","Achievements","Certifications","Contact"]
function Overview({info}:{info:Personal}){
 return <main className="overview">
 <div className="summary"><small>{person.role}</small><h1>{info.name||"Engineering portfolio"}</h1><p>{person.intro}</p><Contact info={info}/></div>
 <nav aria-label="Overview sections">{links.map(s=><a key={s} href={"#"+s.toLowerCase()}>{s}</a>)}</nav>
 <div className="columns"><div>
 <section id="projects"><h2>Selected projects</h2>
 {projects.map(p=><article key={p.id}><small>{p.domain} · {p.status}</small><h3>{p.name}</h3><p>{p.summary}</p><p>{p.result}</p>
 <div className="links"><a href={source(p)}>Source code ↗</a>{p.demo&&<a href={p.demo}>Live demo ↗</a>}</div></article>)}
 <h3>More projects</h3>{archive.map(p=><RecordList key={p.repo} p={p}/>)}</section>
 <section id="skills"><h2>Skills in practice</h2><Skills/></section>
 </div><div>
 <section id="experience"><h2>Experience</h2><Background id={5} info={info}/></section>
 <section id="education"><h2>Education</h2><Background id={4} info={info}/></section>
 <section id="achievements"><Background id={6} info={info}/></section>
 <section id="contact"><h2>Contact</h2><Background id={7} info={info}/></section></div></div>
 </main>
}
export default function Home(){
 const [view,change]=useState(startView),[quick,overview]=useState(false),[menu,expand]=useState(false)
 const [mounted,mount]=useState(false)
 const [info,personalize]=useState<Personal>({})
 const active=view.active,d=districts[active]
 const panel=useRef<HTMLElement>(null),trigger=useRef<HTMLButtonElement>(null),drawer=useRef<HTMLDivElement>(null)
 const visit=useCallback((id:number)=>{
  overview(false);expand(false)
  change({...startView,active:id,zoom:id<0?1:id===1?1.68:2.05})
  window.scrollTo(0,0)
 },[])
 function showQuick(anchor=""){
  expand(false);overview(true);change(startView)
  if(anchor)requestAnimationFrame(()=>document.getElementById(anchor)?.scrollIntoView())
  else window.scrollTo(0,0)
 }
 useEffect(()=>{
  const frame=requestAnimationFrame(()=>{
   const info=privateReview()
   personalize(info);mount(true)
   if(info.name)document.title=info.name+" · "+person.role
   const anchor=location.hash.slice(1)
   if(anchor==="overview"||links.some(s=>s.toLowerCase()===anchor))showQuick(anchor)
  })
  return ()=>cancelAnimationFrame(frame)
 },[])
 useEffect(()=>{
  if(active>=0)panel.current?.focus({preventScroll:true})
  const key=(e:KeyboardEvent)=>{
   if(e.key==="Escape"&&!document.querySelector("dialog[open]")){
    if(menu){expand(false);trigger.current?.focus()}
    else if(active>=0){visit(-1);trigger.current?.focus()}
   }
  }
  const outside=(e:Event)=>{if(!drawer.current?.contains(e.target as Node))expand(false)}
  document.addEventListener("keydown",key);document.addEventListener("pointerdown",outside)
  return ()=>{document.removeEventListener("keydown",key);document.removeEventListener("pointerdown",outside)}
 },[active,visit,menu])
 const Icon=icons[active]
 return <>
 <header>
  <button className="wordmark" onClick={()=>visit(-1)} aria-label="City home"><span>{info.name?"VB":<Layers/>}</span>{info.name||"Portfolio"}</button>
  <nav aria-label="View mode" className="toggle">
   <button onClick={()=>visit(-1)} aria-pressed={!quick}><Map/>Explore City</button>
   <button onClick={()=>showQuick()} aria-pressed={quick}><List/>Quick Overview</button>
  </nav>
  <div className="right">
   <Assistant visit={visit} personal={info}/>
   <div ref={drawer}><button className="menu" ref={trigger} onClick={()=>expand(!menu)} aria-expanded={menu} aria-label="Navigation">{menu?<X/>:<Menu/>}</button>
    {menu&&<nav className="drawer" aria-label="Districts">
     <small>Visit a district</small>
     {districts.map((item,i)=>{const Mark=icons[i];return <button key={i} onClick={()=>visit(i)}><Mark/>{item.title}</button>})}
     <small>Quick overview</small><div>{links.map(s=><button key={s} onClick={()=>showQuick(s.toLowerCase())}>{s}</button>)}</div>
    </nav>}
   </div>
  </div>
 </header>
 {quick?<Overview info={info}/>:<main className="explorer">
 <City mounted={mounted} view={view} change={change} visit={visit}>
  <section className="intro">
   <small><i/>{person.role}</small>
   <h1>{info.name||"Engineering portfolio"}<em>.</em></h1>
   <p>I build AI tools and backend systems, from paper search with citations to concurrent job processing.</p>
   <div className="actions"><button className="primary" onClick={()=>visit(0)}>Explore Projects <ArrowRight size={18}/></button>
   {info.resume?<a className="secondary" href={info.resume} download="Resume.pdf"><FileDown size={17}/>Résumé</a>:<button className="secondary" onClick={()=>showQuick("skills")}><BookOpen size={17}/>Skills</button>}</div>
   {info.github&&<div className="social"><a href={info.github}>GitHub <ArrowUpRight/></a><a href={info.linkedin}>LinkedIn <ArrowUpRight/></a></div>}
  </section>
 </City>
 {d&&<aside className="sheet" key={d.title} tabIndex={-1} aria-label={d.title} ref={panel}>
   <div className="sheetbar"><button onClick={()=>{visit(-1);trigger.current?.focus()}}><ArrowLeft size={16}/>Back to city</button>
   <button onClick={()=>visit((active+1)%districts.length)}>Next district <ChevronRight size={16}/></button></div>
   <div className="inner"><small><Icon size={19}/>District 0{active+1} / 08</small><h2>{d.title}</h2>
   {active<4?<Exhibition id={active}/>:<Background id={active} info={info}/>}
   {active<4&&<div className="connections"><h4>City connections</h4>
    {paths.filter(p=>p.from===active||p.to===active).map(p=>{
     const dest=p.from===active?p.to:p.from
     return <button key={p.label} onClick={()=>visit(dest)}>{p.label} · {districts[dest].label}<ArrowRight size={16}/></button>
    })}</div>}
   <button className="allskills" onClick={()=>showQuick("skills")}><BriefcaseBusiness size={16}/>Explore all skills</button></div>
 </aside>}
 </main>}
 </>
}
