"use client"
import {useCallback,useLayoutEffect,useEffect,useRef,useMemo,useState,lazy,Suspense} from "react"
import {Check,MapPin,Mouse,ArrowUp,ArrowDown,ArrowLeft,ArrowRight,ArrowUpRight,FileDown,Layers,List,Map,Menu,X,SkipForward,Medal,Pause,Play} from "lucide-react"
import {Sound} from "../components/Sound"
import {MapPlan,City,Guard,supportsWebGL} from "../components/City"
import Assistant from "../components/Navigation"
import Exhibition,{RecordList} from "../components/Exhibition"
import {useMuseumWalk} from "../components/ExhibitNavigation"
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
function Room({ch,info,reduced,skip,instant,reveal,follow,home,expandMap,paused}:{
 ch:number;info:Personal;reduced:boolean;skip:()=>void;instant:boolean;reveal:()=>void
 follow:(n:number)=>void;home:()=>void;expandMap:()=>void;paused:boolean
}){
 const [failed,fail]=useState(()=>!supportsWebGL()),[loaded,ready]=useState(false)
 const [reading,read]=useState(false)
 const details=useRef<HTMLDialogElement>(null)
 const galleries=useMemo(()=>chapters.map((_,i)=>i===0?[]:exhibits(i,info).slice(0,i===1?1:undefined)),[info])
 const stops=useMemo(()=>galleries.flatMap((items,hall)=>items.map((item,index)=>({hall,index,item}))),[galleries])
 const entering=!instant&&!failed&&!reduced
 const {walk,position,step,select,gesture,scroll}=useMuseumWalk(stops,ch,follow,reduced||paused,entering,skip)
 const {item,index}=stops[position]
 const next=stops[position+1]
 const label=["","Welcome lobby","Projects","Skills","Experience","Education","Certifications","Hackathons","Rooftop lounge"][ch]
 const nextLabel=!next?"Return to campus":next.hall!==ch?chapters[next.hall].label+(ch===1?" · 10 projects":""):next.item.title
 const unavailable=useCallback(()=>{fail(true);reveal()},[reveal])
 const onReady=useCallback(()=>ready(true),[])
 useLayoutEffect(()=>{
  const region=walk.current?.querySelector<HTMLElement>(".script")
  if(!region)return
  region.scrollTop=0
  function measure(){
   if(region)region.classList.toggle("longText",region.scrollHeight>region.clientHeight+1)
  }
  measure()
  const resize=new ResizeObserver(measure)
  resize.observe(region)
  return ()=>resize.disconnect()
 },[walk,position])
 const hero=ch===1?"Welcome to my world.":ch===8?"Rooftop lounge":item.title
 useLayoutEffect(()=>{
  if(reading){details.current?.showModal();details.current?.scrollTo(0,0)}
 },[reading])
 return <main className="museum">
 <div className="walk" tabIndex={0} aria-label="Campus tour. Scroll or use the arrow keys to walk between exhibits." ref={walk} onScroll={scroll} {...gesture}>
 <section className={"room room"+ch+(failed?" no3d":"")+(loaded?" rendered":"")+(entering?" entering":"")} aria-label={chapters[ch].room}>
 <div className="environment" aria-hidden="true">
 {!failed&&<Guard fail={unavailable}><Suspense fallback={null}>
 <Interior skip={!entering} arrived={skip} interactive={!!next} {...{ch,item,index,step,onReady,unavailable}} quiet={reduced||paused||reading} />
 </Suspense></Guard>}
 </div>
 <div className="shade"/>
 <div className="script" inert={entering} aria-live="polite" aria-atomic="true">
 <small>{label}{galleries[ch].length>1&&<> <i/> {two(index)} of {String(galleries[ch].length).padStart(2,"0")}</>}</small>
 <div key={position} className="caption">
 <h1 tabIndex={-1}>{hero}</h1>
 {ch!==1&&ch!==8&&<strong>{item.caption}</strong>}
 <p>{ch===1?"My ten projects are in the engineering tower. First up, see how ResearchMate AI traces an answer back to the page that supports it.":item.detail}</p>
 {ch===8?<Contact info={info}/>:<button className="discover" onClick={()=>read(true)}>{["","About me","Project details","Explore skill graph","Read experience","Academic journey","Inspect credential","View events"][ch]} <ArrowUpRight size={16}/></button>}
 </div>
 </div>
 <button className="continue" disabled={entering} onClick={e=>next?step(1,e.detail>0):home()}>
  {next?<><span className="cueIcon"><ArrowDown className="scrollHint" size={20}/><ArrowUp className="swipeHint" size={20}/></span>
   <span className="cueText"><span className="scrollHint"><Mouse size={13}/>Scroll or click to continue</span>
   <span className="swipeHint">Swipe up or tap to continue</span>
   <b>{nextLabel}</b></span></>:<><Map size={17}/>{nextLabel}</>}
 </button>
 </section>
 <div className="stops" aria-hidden="true">{stops.map((_,i)=><div key={i}/>)}</div>
 </div>
 <footer className="wayfinding">
 <button className="expandMap" onClick={expandMap} aria-label="Campus map"><MapPin size={17}/>Campus map</button>
 <span className="stopNumber">Stop {two(ch-1)} / 08</span>
 <div className="routeLine"><div style={{width:100*(position+1)/stops.length+"%"}}/></div>
 </footer>
 <dialog ref={details} className="detailsPage" aria-label={label+" details"} onClose={()=>{read(false);walk.current?.focus({preventScroll:true})}}>
 <div className="backBar"><button onClick={()=>details.current?.close()}><ArrowLeft size={18}/> Back to tour</button><small>{chapters[ch].room}</small></div>
 {reading&&<section className="reading" id="read"><Content {...{ch,info,index,select}}/></section>}
 </dialog>
 </main>
}
export default function Home(){
 const [ch,chapter]=useState(0),[menu,expand]=useState(false),[mounted,mount]=useState(false)
 const [view,change]=useState(startView),[info,personalize]=useState<Personal>({})
 const [flight,fly]=useState(-1),[reduced,reduce]=useState(true),[skip,cut]=useState(true)
 const timer=useRef<number>(0),after=useRef<number>(0),trigger=useRef<HTMLButtonElement>(null)
 const [crossing,cross]=useState(false)
 const reveal=useCallback(()=>{cross(false);change(startView)},[])
 const [paused,hold]=useState(false),[entry,restart]=useState(0)
 const quick=ch<0
 const map=useRef<HTMLDialogElement>(null)
 const [seen,remember]=useState<number[]>([])
 const visited=useRef<number[]>([])
 function expandMap(){map.current?.showModal()}
 const follow=useCallback((n:number)=>{
  chapter(n)
  if(n>0&&location.hash!=="#"+chapters[n].slug)history.replaceState(null,"","#"+chapters[n].slug)
  if(n>0&&!visited.current.includes(chapters[n].building)){
   visited.current=[...visited.current,chapters[n].building]
   remember(visited.current)
   try{sessionStorage.setItem("tour.visits",JSON.stringify(visited.current))}catch{/* Memory fallback */}
  }
 },[])
 const show=useCallback((n:number,walk=false)=>{
  clearTimeout(timer.current);clearTimeout(after.current)
  follow(n);restart(i=>i+1);fly(-1);cross(walk);if(!walk)change(startView);expand(false)
  window.scrollTo({top:0,behavior:"instant"})
  cut(!walk)
  if(walk)after.current=window.setTimeout(()=>{cut(true);reveal()},6500)
  requestAnimationFrame(()=>document.querySelector<HTMLElement>("main h1")?.focus({preventScroll:true}))
 },[reveal,follow])
 const go=useCallback((n:number,walk=false)=>{
  clearTimeout(timer.current);expand(false)
  const hash=n<0?"overview":chapters[n].slug
  if(location.hash!=="#"+hash)history.pushState(null,"","#"+hash)
  if(walk&&n>0&&ch===0&&!reduced&&!paused&&document.querySelector(".city.live")){
   void import("../components/Interior")
   change({...startView,active:chapters[n].building});fly(n)
   // Only a lost or stalled canvas should need the safety timeout.
   timer.current=window.setTimeout(()=>show(n),6500)
  }else show(n)
 },[ch,reduced,paused,show])
 useEffect(()=>{
  function route(){
   const [hash,anchor]=location.hash.slice(1).split("/")
   show(hash==="overview"?-1:Math.max(0,chapters.findIndex(c=>c.slug===hash)))
   if(anchor)requestAnimationFrame(()=>document.getElementById("summary-"+anchor)?.scrollIntoView())
  }
  const mq=matchMedia("(prefers-reduced-motion: reduce)")
  const motion=()=>{reduce(mq.matches);if(mq.matches){cut(true);reveal()}}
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
 },[show,reveal])
 useEffect(()=>{
  function key(e:KeyboardEvent){
   if(e.key!=="Escape"||document.querySelector("dialog[open]"))return
   if(menu){expand(false);trigger.current?.focus()}else go(0)
  }
  document.addEventListener("keydown",key)
  return ()=>document.removeEventListener("keydown",key)
 },[menu,go])
 function skipFlight(){
  clearTimeout(after.current)
  if(flight>=0)show(flight)
  if(crossing)reveal()
  cut(true)
 }
 const current=flight>=0?flight:ch
 return <>
 <header className="navigation visiting">
  <button className="wordmark" onClick={()=>go(0)} aria-label="Campus home"><span>{info.name?"VB":<Layers/>}</span>{info.name||"Portfolio"}</button>
  <nav className={menu?"chapters open":"chapters"} aria-label="Chapters">
   {chapters.map((c,i)=><a key={c.slug} href={"#"+c.slug} aria-current={current===i?"page":undefined} onClick={e=>{if(!e.metaKey&&!e.ctrlKey){e.preventDefault();go(i)}}}>{c.label}</a>)}
  </nav>
  <div className="right">
   {ch<=0&&<Resume info={info}/>}
   <button className="mode" onClick={()=>go(quick?0:-1)}>{quick?<Map/>:<List/>}{quick?"Campus":"Quick Overview"}</button>
   {ch<=0&&<Assistant visit={go} personal={info}/>}
   <button className="menu" ref={trigger} onClick={()=>expand(!menu)} aria-expanded={menu} aria-label="Navigation">{menu?<X/>:<Menu/>}</button>
  </div>
 </header>
 {quick&&<Overview info={info}/>}
 {(ch===0||crossing)&&<main className={crossing?"explorer crossing":"explorer"} aria-hidden={crossing}>
 <City atDoor={()=>{if(flight>=0)show(flight,true)}} seen={seen} mounted={mounted} view={view} change={change} visit={i=>go(chapterFor(i),true)}>
  <section className="intro">
   <small><i/>{person.role}</small>
   <h1 tabIndex={-1}>{info.name||"Engineering portfolio"}<em>.</em></h1>
   <p>I build AI tools and backend systems, from paper retrieval to concurrent job processing.</p>
   <div className="actions"><button className="primary" onClick={()=>go(1,true)}>Explore My World <ArrowRight size={18}/></button></div>
   <Contact info={info}/>
  </section>
 </City>
 {flight>=0&&<div className="arrival"><span>Entering {chapters[flight].room.toLowerCase()}</span></div>}
 </main>}
 {ch>0&&<Room {...{follow,expandMap,paused}} home={()=>go(0)} reveal={reveal} key={entry} ch={ch} info={info} reduced={reduced} skip={skipFlight} instant={skip}/>}
 {!quick&&ch===0&&<footer className="rail"><span className="start">8 stops · 10 projects</span><button className="expandMap" aria-label="Expand campus map" onClick={expandMap}><MapPin/>Campus map</button></footer>}
 <dialog ref={map} className="campusMap" aria-labelledby="mapTitle">
  <div className="row"><h2 id="mapTitle">Campus map</h2><button aria-label="Close campus map" onClick={()=>map.current?.close()}><X/></button></div>
  <p>{current>0?"You’re in "+chapters[current].room:"Campus overview"} · {seen.length} of 8 explored</p>
  <MapPlan large active={current>0?chapters[current].building:-1} seen={seen}
    visit={i=>{map.current?.close();go(chapterFor(i),true)}}/>
  <div className="legend"><MapPin size={16}/> Current location <Check size={16}/> Visited</div>
  <div className="preferences"><Sound chapter={ch} entering={ch>0&&!skip&&!reduced&&!crossing}/>{!reduced&&<button onClick={()=>hold(!paused)}>{paused?<Play size={16}/>:<Pause size={16}/>}{paused?"Resume motion":"Pause motion"}</button>}<Resume info={info}/></div>
 </dialog>
 {!reduced&&(flight>=0||ch>0&&!skip)&&<button className="skipMotion" onClick={skipFlight}><SkipForward size={15}/>Skip animation</button>}
 </>
}
