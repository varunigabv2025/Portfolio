"use client"
import {useCallback,useEffect,useRef,useMemo,useState,lazy,Suspense} from "react"
import {Check,MapPin,ArrowDown,ArrowLeft,ArrowRight,ArrowUpRight,FileDown,Layers,List,Map,Menu,X,SkipForward,Medal,Pause,Play} from "lucide-react"
import {Sound} from "../components/Sound"
import {MapPlan,City,Guard,supportsWebGL} from "../components/City"
import Assistant from "../components/Navigation"
import Exhibition,{RecordList} from "../components/Exhibition"
import ExhibitNavigation,{useExhibitControls} from "../components/ExhibitNavigation"
import Skills from "../components/Skills"
import {chapters,chapterFor,startView,privateReview,type Personal} from "../lib/districts"
import {exhibits,subjects,events,credentialTopics} from "../lib/exhibits"
import {experience,credentials,projects,archive,source,person} from "../lib/profile"

const Interior=lazy(()=>import("../components/Interior"))
const two=(i:number)=>String(i+1).padStart(2,"0")
function Resume({info}:{info:Personal}){
 return info.resume?<a className="resume" download="Resume.pdf" href={info.resume}><FileDown size={16}/>Résumé</a>:null
}
function Contact({info}:{info:Personal}){
 return <div className="links">
 {info.github&&<a href={info.github}>GitHub <ArrowUpRight size={16}/></a>}
 {info.linkedin&&<a href={info.linkedin}>LinkedIn <ArrowUpRight size={16}/></a>}
 <Resume info={info}/>
 {!info.github&&<a href={source(projects[0])}>Public project on GitHub <ArrowUpRight size={16}/></a>}
 </div>
}
type ContentProps={ch:number;info:Personal;index:number;select:(n:number)=>void}
function Content({ch,info,index,select}:ContentProps){
 if(ch===2)return <Exhibition index={index} select={select}/>
 if(ch===3)return <><h2>Skills in practice</h2><p>Pick a technology to trace it to the projects that use it.</p>
 <Skills key={index} initial={subjects[index]} onChange={s=>{const n=subjects.indexOf(s);if(n>=0)select(n)}}/></>
 if(ch===6)return <>
 <h2>Certifications</h2><div className="credentials">
 <div>{credentials.map((c,i)=><button key={c.title} onClick={()=>select(i)} aria-pressed={i===index}><Medal/>{c.title}</button>)}</div>
 <article aria-live="polite"><small>Credential {two(index)}</small><h3>{credentials[index].title}</h3>
 <p>{credentials[index].issuer} · {credentials[index].date}</p><p>{credentialTopics[index]}</p>
 {credentials[index].url&&<a href={credentials[index].url}>See credential ↗</a>}</article></div></>
 if(ch===4||ch===7)return <>
 <h2>{ch===4?"Professional experience":"Hackathons & competitions"}</h2>
 {(ch===4?info.experience||experience:events(info)).map((e,i)=><article className="milestone" key={e.name}>
 <small>{ch===7&&e.repo?"Participant · ":""}{e.date}</small><div><h3>{e.name}</h3><p>{e.detail}</p>
 {e.repo&&<a href={source(e)}>Project source <ArrowUpRight size={16}/></a>}</div>
 <button onClick={()=>select(i)} aria-pressed={i===index} className="inspect">Exhibit {two(i)}</button></article>)}</>
 if(ch===5)return <>
 <h2>Education</h2><small>{info.years||"Academic focus"}</small><h3>{info.school||"Computer science"}</h3>
 <p>{info.degree||"Artificial intelligence and machine learning"}</p>
 <h4>From coursework to projects</h4>{[projects[1],projects[4],projects[2]].map(p=><RecordList key={p.id} p={p}/>)}</>
 if(ch===8)return <><h2>Contact</h2><h3>{info.name||"Engineering portfolio"}</h3><p>{exhibits(ch,info)[0].detail}</p><Contact info={info}/></>
 return <><h2>About me</h2><p className="lead">{person.intro}</p>
 <div className="interests">{exhibits(1,info).slice(1).map(e=><article key={e.title}><h3>{e.title}</h3><p>{e.detail}</p><small>{e.caption}</small></article>)}</div></>
}
function Overview({info}:{info:Personal}){
 const [credential,choose]=useState(0)
 return <main className="overview">
 <div className="summary"><small>{person.role}</small><h1 tabIndex={-1}>{info.name||"Engineering portfolio"}</h1><p>{person.intro}</p><Contact info={info}/></div>
 <nav aria-label="Overview sections">{chapters.slice(1).map(c=><a key={c.slug} href={"#overview/"+c.slug}>{c.label}</a>)}</nav>
 {chapters.slice(1).map((c,i)=><section id={"summary-"+c.slug} key={c.slug}>
 {i===1?<><h2>Selected projects</h2>{projects.map(p=><article key={p.id} className="summaryProject"><div><small>{p.domain} · {p.status}</small><h3>{p.name}</h3><div className="links"><a href={source(p)}>Source code ↗</a>{p.demo&&<a href={p.demo}>Live demo ↗</a>}</div></div><div><p>{p.summary}</p><p>{p.result}</p></div></article>)}
 <h3>More projects</h3>{archive.map(p=><RecordList key={p.repo} p={p}/>)}</>:
 <Content ch={i+1} info={info} index={i===5?credential:0} select={i===5?choose:()=>{}}/>}
 </section>)}
 </main>
}
function Room({ch,info,reduced,skip,instant,reveal}:{reveal:()=>void;ch:number;info:Personal;reduced:boolean;skip:()=>void;instant:boolean}){
 const [pause,hold]=useState(false),[failed,fail]=useState(()=>!supportsWebGL())
 const [visible,see]=useState(true),[loaded,ready]=useState(false)
 const scene=useRef<HTMLElement>(null)
 const list=useMemo(()=>exhibits(ch,info),[ch,info])
 const {index,select,step,swipe,hint}=useExhibitControls(scene,list.length)
 const item=list[index]||list[0]
 const unavailable=useCallback(()=>{fail(true);reveal()},[reveal])
 const onReady=useCallback(()=>{ready(true);reveal()},[reveal])
 const entering=!instant&&!failed&&!reduced
 useEffect(()=>{
  const observer=new IntersectionObserver(([entry])=>see(entry.isIntersecting))
  observer.observe(scene.current!)
  return ()=>observer.disconnect()
 },[])
 function detail(){
  const section=document.getElementById("read")
  section?.focus({preventScroll:true})
  section?.scrollIntoView({behavior:reduced?"instant":"smooth"})
 }
 return <main className="exhibition">
 <section ref={scene} className={"room room"+ch+(list.length>1?" interactive":"")+(loaded?" rendered":"")+(entering?" entering":"")} aria-label={chapters[ch].room}>
 <div className="environment" {...swipe} aria-hidden="true">
 {!failed&&<Guard fail={unavailable}><Suspense fallback={null}>
 <Interior skip={!entering} arrived={skip} interactive={list.length>1} {...{ch,item,index,step,onReady,unavailable}} quiet={reduced||pause||!visible} />
 </Suspense></Guard>}
 </div>
 <div className="shade"/>
 <div className="script" inert={entering}>
 <small>Chapter {two(ch)} <i/> {chapters[ch].label}</small>
 <h1 tabIndex={-1}>{chapters[ch].room}<em>.</em></h1>
 <div aria-live="polite"><h2>{item.title}</h2><p>{item.detail}</p></div>
 {ch===8?<Contact info={info}/>:<button className="discover" onClick={detail}>{["","My background","Browse all projects","Explore skill graph","Read experience","Academic journey","Inspect credential","View events"][ch]} <ArrowDown size={17}/></button>}
 {failed&&<p>3D unavailable · Reading view</p>}
 </div>
 {!entering&&list.length>1&&<ExhibitNavigation {...{ch,list,index,step,select}} hint={loaded&&!entering&&!failed&&hint} quiet={pause||reduced}/>}
 {!reduced&&!failed&&<button className="hold" aria-label={pause?"Play motion":"Pause motion"} onClick={()=>{hold(!pause);skip()}}>{pause?<Play/>:<Pause/>}</button>}
 </section>
 <section id="read" className="reading" tabIndex={-1}>
 <Content {...{ch,info,index,select}}/>
 <button className="returnRoom" onClick={()=>window.scrollTo({top:0,behavior:reduced?"instant":"smooth"})}>Back to {chapters[ch].room.toLowerCase()} ↑</button>
 </section></main>
}
export default function Home(){
 const [ch,chapter]=useState(0),[menu,expand]=useState(false),[mounted,mount]=useState(false)
 const [view,change]=useState(startView),[info,personalize]=useState<Personal>({})
 const [flight,fly]=useState(-1),[reduced,reduce]=useState(true),[skip,cut]=useState(true)
 const timer=useRef<number>(0),after=useRef<number>(0),trigger=useRef<HTMLButtonElement>(null)
 const [crossing,cross]=useState(false)
 const reveal=useCallback(()=>{cross(false);change(startView)},[])
 const quick=ch<0
 const map=useRef<HTMLDialogElement>(null)
 const [seen,remember]=useState<number[]>([])
 const visited=useRef<number[]>([])
 function expandMap(){map.current?.showModal()}
 const show=useCallback((n:number,walk=false)=>{
  clearTimeout(timer.current);clearTimeout(after.current)
  if(n>0&&!visited.current.includes(chapters[n].building)){
   visited.current=[...visited.current,chapters[n].building]
   remember(visited.current)
   try{sessionStorage.setItem("tour.visits",JSON.stringify(visited.current))}catch{/* Memory fallback */}
  }
  chapter(n);fly(-1);cross(walk);if(!walk)change(startView);expand(false)
  window.scrollTo({top:0,behavior:"instant"})
  cut(!walk)
  if(walk)after.current=window.setTimeout(()=>{cut(true);reveal()},4200)
  requestAnimationFrame(()=>document.querySelector<HTMLElement>("main h1")?.focus({preventScroll:true}))
 },[reveal])
 const go=useCallback((n:number,walk=false)=>{
  clearTimeout(timer.current);expand(false)
  const hash=n<0?"overview":chapters[n].slug
  if(location.hash!=="#"+hash)history.pushState(null,"","#"+hash)
  if(walk&&n>0&&ch===0&&!reduced&&document.querySelector(".city.live")){
   void import("../components/Interior")
   change({...startView,active:chapters[n].building});fly(n)
   timer.current=window.setTimeout(()=>show(n,true),1050)
  }else show(n)
 },[ch,reduced,show])
 useEffect(()=>{
  function route(){
   const [hash,anchor]=location.hash.slice(1).split("/")
   show(hash==="overview"?-1:Math.max(0,chapters.findIndex(c=>c.slug===hash)))
   if(anchor)requestAnimationFrame(()=>document.getElementById("summary-"+anchor)?.scrollIntoView())
  }
  const mq=matchMedia("(prefers-reduced-motion: reduce)")
  const motion=()=>reduce(mq.matches)
  const init=requestAnimationFrame(()=>{
   try{
    const saved=JSON.parse(sessionStorage.getItem("tour.visits")||"[]")
    if(Array.isArray(saved)){
     visited.current=Array.from(new Set<number>(saved.filter(i=>Number.isInteger(i)&&i>=0&&i<8)))
     remember(visited.current)
    }
   }catch{/* Storage is optional */}
   const data=privateReview()
   personalize(data);if(data.name)document.title=data.name+" · "+person.role
   motion();route();mount(true)
  })
  window.addEventListener("hashchange",route);mq.addEventListener("change",motion)
  return ()=>{cancelAnimationFrame(init);clearTimeout(timer.current);clearTimeout(after.current);window.removeEventListener("hashchange",route);mq.removeEventListener("change",motion)}
 },[show])
 useEffect(()=>{
  function key(e:KeyboardEvent){
   if(e.key!=="Escape"||document.querySelector("dialog[open]"))return
   if(menu){expand(false);trigger.current?.focus()}else go(0)
  }
  document.addEventListener("keydown",key)
  return ()=>document.removeEventListener("keydown",key)
 },[menu,go])
 function skipFlight(){if(flight>=0)show(flight);if(crossing)reveal();cut(true)}
 const current=flight>=0?flight:ch
 return <>
 <header className="navigation">
  <button className="wordmark" onClick={()=>go(0)} aria-label="Campus home"><span>{info.name?"VB":<Layers/>}</span>{info.name||"Portfolio"}</button>
  <nav className={menu?"chapters open":"chapters"} aria-label="Chapters">
   {chapters.map((c,i)=><a key={c.slug} href={"#"+c.slug} aria-current={current===i?"page":undefined} onClick={e=>{if(!e.metaKey&&!e.ctrlKey){e.preventDefault();go(i)}}}>{c.label}</a>)}
  </nav>
  <div className="right">
   <Resume info={info}/>
   <button className="mode" onClick={()=>go(quick?0:-1)}>{quick?<Map/>:<List/>}{quick?"Campus":"Quick Overview"}</button>
   <Assistant visit={go} personal={info}/>
   <button className="menu" ref={trigger} onClick={()=>expand(!menu)} aria-expanded={menu} aria-label="Navigation">{menu?<X/>:<Menu/>}</button>
  </div>
 </header>
 {quick&&<Overview info={info}/>}
 {(ch===0||crossing)&&<main className={crossing?"explorer crossing":"explorer"} aria-hidden={crossing}>
 <City seen={seen} expandMap={expandMap} mounted={mounted} view={view} change={change} visit={i=>go(chapterFor(i),true)}>
  <section className="intro">
   <small><i/>{person.role}</small>
   <h1 tabIndex={-1}>{info.name||"Engineering portfolio"}<em>.</em></h1>
   <p>I build AI tools and backend systems, from paper retrieval to concurrent job processing.</p>
   <div className="actions"><button className="primary" onClick={()=>go(1,true)}>Explore My World <ArrowRight size={18}/></button>
   <button className="secondary" onClick={()=>go(-1)}>Quick Overview</button></div>
   <Contact info={info}/>
  </section>
 </City>
 {flight>=0&&<div className="arrival"><span>Entering {chapters[flight].room.toLowerCase()}</span></div>}
 </main>}
 {ch>0&&<Room reveal={reveal} key={ch} ch={ch} info={info} reduced={reduced} skip={skipFlight} instant={skip}/>}
 {!quick&&<footer className="rail">
  {current>0?<button onClick={()=>go(current-1)} aria-label="Previous chapter"><ArrowLeft/><span>Previous chapter</span></button>:<span className="start">Campus arrival</span>}
  <div className="progress">
   <Sound chapter={ch} entering={ch>0&&!skip&&!reduced&&!crossing}/>
   <button className="expandMap" aria-label="Campus map" title="Campus map" onClick={expandMap}><MapPin/><span>Map</span></button>
   <button onClick={()=>go(0)} aria-label="Return to campus"><Map/><span>Return to campus</span></button>
   <div className="marks">{chapters.map((c,i)=><button key={c.slug} onClick={()=>go(i)} aria-label={"Chapter "+(i+1)+" · "+c.label} aria-current={i===current?"step":undefined} />)}</div>
   <b>{two(current)} / 09</b>
  </div>
  <button onClick={()=>go((current+1)%9)} aria-label={current===8?"Finish tour":"Next chapter"}><span>{current===8?"Finish tour":"Next chapter"}</span>{current!==8&&<strong>{chapters[current+1].label}</strong>}<ArrowRight/></button>
 </footer>}
 <dialog ref={map} className="campusMap" aria-labelledby="mapTitle">
  <div className="row"><h2 id="mapTitle">Campus map</h2><button aria-label="Close campus map" onClick={()=>map.current?.close()}><X/></button></div>
  <p>{current>0?"You’re in "+chapters[current].room:"Campus overview"} · {seen.length} of 8 explored</p>
  <MapPlan large active={current>0?chapters[current].building:-1} seen={seen}
    visit={i=>{map.current?.close();go(chapterFor(i),true)}}/>
  <div className="legend"><MapPin size={16}/> Current location <Check size={16}/> Visited</div>
 </dialog>
 {!reduced&&(flight>=0||ch>0&&!skip)&&<button className="skipMotion" onClick={skipFlight}><SkipForward size={15}/>Skip animation</button>}
 </>
}
