"use client"
import {useCallback,useLayoutEffect,useEffect,useRef,useMemo,useState,lazy,Suspense} from "react"
import {Mail,Phone,Check,MapPin,ArrowUp,ArrowDown,ArrowRight,ArrowUpRight,FileDown,Layers,List,Map,Menu,X,SkipForward,Pause,Play,ChevronLeft,ChevronRight,Sparkles} from "lucide-react"
import {Sound} from "../components/Sound"
import {MapPlan,City,Guard,supportsWebGL} from "../components/City"
import Assistant from "../components/Navigation"
import Exhibition,{ProjectList,Reading} from "../components/Exhibition"
import {useMuseumWalk} from "../components/ExhibitNavigation"
import Skills,{SkillList} from "../components/Skills"
import {chapters,chapterFor,startView,privateReview,type Personal} from "../lib/districts"
import {welcome,tourTip,narration,nextHighlight} from "../lib/guide"
import {exhibits,subjects,events} from "../lib/exhibits"
import {experience,credentials,projects,source,person,publicProfile} from "../lib/profile"

const Nova=lazy(()=>import("../components/Nova"))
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
function ContactDetails({info}:{info:Personal}){
 return <>
 {(info.email||info.phone)&&<address className="directContact">
 {info.email&&<a href={"mailto:"+info.email}><Mail size={17}/>{info.email}</a>}
 {info.phone&&<a href={"tel:"+info.phone.replace(/[^+0-9]/g,"")}><Phone size={17}/>{info.phone}</a>}
 </address>}
 <Contact info={info}/>
 </>
}

type GuideProps={ask:()=>void;hidden:boolean;leading:boolean;end:()=>void;finish:()=>void}
function Host({ask,quiet,event,room=false}:{ask:()=>void;quiet:boolean;event:string;room?:boolean}){
 const [attention,set]=useState(false),[failed,fail]=useState(false)
 if(failed)return null
 return <button className="host" aria-label={room?"Ask NOVA about this exhibit":"Meet NOVA"} onClick={ask}
   onPointerEnter={()=>set(true)} onPointerLeave={()=>set(false)} onFocus={()=>set(true)} onBlur={()=>set(false)}>
  <span aria-hidden="true"><Guard fail={()=>fail(true)}><Suspense fallback={null}>
   <Nova {...{quiet,event,attention,room}}/>
  </Suspense></Guard></span>
 </button>
}

type Selection={ch:number;index:number;skill?:string}

function DetailView({selection,info,close,overview=false}:{selection:Selection;info:Personal;close:()=>void;overview?:boolean}){
 const {ch,index,skill}=selection
 return <Reading title={chapters[ch].room} back={overview?"overview":"tour"} close={close}>
 {ch===2?<Exhibition index={index}/>:ch===3?<Skills current={skill||subjects[index]}/>:<RecordDetail {...{ch,index,info}}/>}
 </Reading>
}

function RecordDetail({ch,index,info}:Selection&{info:Personal}){
 const item=exhibits(ch,info)[index]
 const record=ch===4?(info.experience||experience)[index]:ch===7?events(info)[index]:null
 const credential=ch===6?credentials[index].url:""
 return <div className="recordDetail">
 <small>{item.caption}</small><h2>{ch===1?"About me":item.title}</h2><p>{item.detail}</p>
 {ch===1&&<Interests info={info}/>}
 {record?.repo&&<a href={source(record)} target="_blank" rel="noopener noreferrer">GitHub <ArrowUpRight size={16}/></a>}
 {credential&&<a href={credential} target="_blank" rel="noopener noreferrer">See credential <ArrowUpRight size={16}/></a>}
 </div>
}
function Interests({info}:{info:Personal}){
 return <>{exhibits(1,info).slice(1).map(e=><p key={e.title}><strong>{e.title}. </strong>{e.detail}</p>)}</>
}

function OverviewSection({ch,info,open}:{ch:number;info:Personal;open:(selection:Selection)=>void}){
 if(ch===1)return <><h2>About me</h2><Interests info={info}/></>
 if(ch===2)return <ProjectList open={index=>open({ch,index})}/>
 if(ch===3)return <><h2>Skills</h2><SkillList open={skill=>open({ch,index:0,skill})}/></>
 if(ch===8)return <><h2>Contact</h2><p>{exhibits(ch,info)[0].detail}</p><ContactDetails info={info}/></>
 return <>
 <h2>{chapters[ch].label}</h2>
 {exhibits(ch,info).map((item,index)=><article className="brief" key={item.title}>
 <h3><button aria-haspopup="dialog" onClick={()=>open({ch,index})}>{item.title} <ArrowRight size={17}/></button></h3>
 <span>{item.caption}</span>
 {ch!==6&&<p>{item.detail}</p>}
 </article>)}
 </>
}
const overviewHref=(index:number)=>index?"#overview/"+chapters[index].slug:"#overview"

function Overview({info,entry,highlight}:{info:Personal;entry:number;highlight:(n:number)=>void}){
 const [selection,open]=useState<Selection|null>(null)
 // Apply the destination after the sections exist, including on reload and history traversal.
 useLayoutEffect(()=>{
  const slug=location.hash.split("/")[1]
  const index=Math.max(0,chapters.findIndex(c=>c.slug===slug))
  const target=document.getElementById("summary-"+chapters[index].slug)
  if(index)target?.scrollIntoView({block:"start",behavior:"instant"})
  else window.scrollTo({top:0,behavior:"instant"})
  target?.focus({preventScroll:true})
  highlight(index)
  const sections=document.querySelectorAll<HTMLElement>(".overview>section")
  const header=document.querySelector("header")
  let frame=0
  function track(){
   frame=0
   const top=(header?.offsetHeight||0)+32
   let current=0
   sections.forEach((section,i)=>{if(section.getBoundingClientRect().top<=top)current=i+1})
   // The last sections can be shorter than the remaining viewport.
   if(window.scrollY+innerHeight>=document.documentElement.scrollHeight-2){
    current=index&&target&&target.getBoundingClientRect().top>=top-32?index:sections.length
   }
   highlight(current)
  }
  function schedule(){if(!frame)frame=requestAnimationFrame(track)}
  window.addEventListener("scroll",schedule,{passive:true})
  window.addEventListener("resize",schedule)
  return ()=>{cancelAnimationFrame(frame);window.removeEventListener("scroll",schedule);window.removeEventListener("resize",schedule)}
 },[entry,highlight])
 return <main className="overview" aria-label="Quick Overview">
 <div id="summary-home" className="summary" tabIndex={-1}><small>{person.role}</small><h1 tabIndex={-1}>{info.name||"Portfolio"}</h1><p>{person.intro}</p><Contact info={info}/></div>
 {chapters.slice(1).map((c,i)=><section id={"summary-"+c.slug} key={c.slug} tabIndex={-1}>
 <OverviewSection ch={i+1} info={info} open={open}/>
 </section>)}
 {selection&&<DetailView overview selection={selection} info={info} close={()=>open(null)}/>}
 </main>
}
function Room({ch,info,reduced,skip,instant,reveal,follow,home,expandMap,paused,guide,select}:{
 guide:GuideProps;select:(i:number)=>void;
 ch:number;info:Personal;reduced:boolean;skip:()=>void;instant:boolean;reveal:()=>void
 follow:(n:number)=>void;home:()=>void;expandMap:()=>void;paused:boolean
}){
 const [failed,fail]=useState(()=>!supportsWebGL()),[loaded,ready]=useState(false)
 const [reading,read]=useState(false)
 const galleries=useMemo(()=>chapters.map((_,i)=>i===0?[]:exhibits(i,info).slice(0,i===1?1:undefined)),[info])
 const stops=useMemo(()=>galleries.flatMap((items,hall)=>items.map((item,index)=>({hall,index,item}))),[galleries])
 const entering=!instant&&!failed&&!reduced
 const {walk,position,step,gesture,scroll,seek}=useMuseumWalk(stops,ch,follow,reduced||paused,entering,skip)
 const {item,index}=stops[position]
 const next=stops[position+1]
 const count=galleries[ch].length
 const multiple=count>1
 useLayoutEffect(()=>select(index),[select,index])
 const label=["","Welcome lobby","Projects","Skills","Experience","Education","Certifications","Hackathons","Rooftop lounge"][ch]
 const nextLabel=!next?"Return to campus":next.hall!==ch?chapters[next.hall].label+(ch===1?" · 10 projects":""):next.item.title
 const unavailable=useCallback(()=>{fail(true);reveal()},[reveal])
 const onReady=useCallback(()=>ready(true),[])
 useLayoutEffect(()=>{
  const region=walk.current?.querySelector<HTMLElement>(".story")
  if(!region)return
  region.scrollTop=0
  function measure(){
   if(region)region.classList.toggle("longText",region.scrollHeight>region.clientHeight+1)
  }
  measure()
  const resize=new ResizeObserver(measure)
  resize.observe(region)
  return ()=>resize.disconnect()
 },[walk,position,guide.hidden,guide.leading])
 const guided=!guide.hidden&&(!failed||guide.leading)
 const highlight=guide.leading?nextHighlight({ch,index},info):null
 function advance(){
  if(!highlight){guide.finish();return}
  const n=stops.findIndex(stop=>stop.hall===highlight.ch&&stop.index===highlight.index)
  if(n>=0)seek(n)
 }
 const action=["","About me","Project details","Explore skill graph","Read experience","Academic journey","Inspect credential","Event details"][ch]
 const hero=ch===1?"Welcome to the museum.":ch===8?"Rooftop lounge":item.title
 return <main className="museum">
 <div className="walk" tabIndex={0} aria-label="Campus tour. Scroll or use the arrow keys to walk between exhibits." ref={walk} onScroll={scroll} {...gesture}>
 <section className={"room room"+ch+(multiple?" multi":"")+(failed?" no3d":"")+(loaded?" rendered":"")+(entering?" entering":"")} aria-label={chapters[ch].room}>
 <div className="environment" aria-hidden="true">
 {!failed&&<Guard fail={unavailable}><Suspense fallback={null}>
 <Interior skip={!entering} arrived={skip} interactive={!!next} {...{ch,item,index,step,onReady,unavailable}} quiet={reduced||paused||reading} />
 </Suspense></Guard>}
 </div>
 <div className="shade"/>
 <div className="script" inert={entering} aria-live="polite" aria-atomic="true">
 <div className="story">
 <small>{label}{galleries[ch].length>1&&<> <i/> {two(index)} of {String(galleries[ch].length).padStart(2,"0")}</>}</small>
 <div key={position} className="caption">
 <h1 tabIndex={-1}>{hero}</h1>
 {ch!==1&&ch!==8&&<strong>{item.caption}</strong>}
 <p>{ch===1?"My ten projects are in the engineering tower. First up, see how ResearchMate AI traces an answer back to the page that supports it.":item.detail}</p>
 {ch===8&&<ContactDetails info={info}/>}
 </div>
 <div className={guided?"guidance":undefined}>
 {guided&&!failed&&(loaded&&!entering?<Host ask={guide.ask} quiet={paused||reduced||reading} event={ch+"-"+index} room/>:<div className="hostSpace"/>)}
 <div className={guided?"guideNote":undefined}>
 {guided&&<div key={position} className="tip"><b>NOVA</b> {guide.leading?narration({ch,index},info):tourTip({ch,index},info)}</div>}
 <div className={guide.leading?"tourActions":undefined}>
 {ch!==8&&<button className="discover" onClick={()=>read(true)}>{action} <ArrowUpRight size={16}/></button>}
 {guide.leading&&<button className="followNova" onClick={advance}
   aria-label={highlight?"Next stop with NOVA, "+chapters[highlight.ch].label:"Finish tour"}>
   {highlight?chapters[highlight.ch].label:"Finish tour"} <ArrowRight size={16}/>
 </button>}
 </div>
 </div>
 </div>
 </div>
 {!multiple&&!guide.leading&&<button className="continue" disabled={entering} onClick={e=>next?step(1,e.detail>0):home()}>
  {next?<><span className="cueIcon"><ArrowDown className="scrollHint" size={20}/><ArrowUp className="swipeHint" size={20}/></span>
   <span className="cueText"><span><span className="scrollHint">Scroll or click</span><span className="swipeHint">Swipe up or tap</span></span>
   <b>Next · {nextLabel}</b></span></>:<><Map size={17}/>{nextLabel}</>}
 </button>}
 </div>
 {multiple&&<nav className="exhibitBar" aria-label={label+" exhibits"} inert={entering}>
   <button aria-label="Previous exhibit" onClick={e=>step(-1,e.detail>0)}><ChevronLeft size={18}/><span>Previous</span></button>
   <div className="meter">
    <b>{two(index)} / {String(count).padStart(2,"0")}</b>
    <input type="range" min={1} max={count} value={index+1} aria-label="Select exhibit" aria-valuetext={item.title}
      onChange={e=>seek(position-index+Number(e.currentTarget.value)-1)}/>
    <div><i style={{width:(index+1)*100/count+"%"}}/></div>
   </div>
   <button className="continue" onClick={e=>step(1,e.detail>0)} aria-label={"Next exhibit, "+nextLabel}>Next <ChevronRight size={18}/></button>
   <button className="upNext" onClick={e=>step(1,e.detail>0)}><span className="scrollHint">Scroll or click</span><span className="swipeHint">Swipe up or tap</span><ArrowRight size={14}/><b>{nextLabel}</b></button>
 </nav>}
 </section>
 <div className="stops" aria-hidden="true">{stops.map((_,i)=><div key={i}/>)}</div>
 </div>
 <footer className="wayfinding">
 <button className="expandMap" onClick={expandMap} aria-label="Campus map"><MapPin size={17}/>Campus map</button>
 {guide.leading?<button className="stopNumber endTour" onClick={guide.end} aria-label="Leave guided tour" title="Leave guided tour">NOVA · {two(ch-1)} / 08 <X size={15}/></button>:<span className="stopNumber">Stop {two(ch-1)} / 08</span>}
 <div className="routeLine"><div style={{width:100*(guide.leading?ch/(chapters.length-1):(position+1)/stops.length)+"%"}}/></div>
 </footer>
 {reading&&<DetailView selection={{ch,index}} info={info} close={()=>read(false)}/>}
 </main>
}
export default function Home(){
 const [ch,chapter]=useState(0),[menu,expand]=useState(false),[mounted,mount]=useState(false)
 const [view,change]=useState(startView),[info,personalize]=useState<Personal>(publicProfile)
 const [flight,fly]=useState(-1),[reduced,reduce]=useState(true),[skip,cut]=useState(true)
 const timer=useRef<number>(0),after=useRef<number>(0),trigger=useRef<HTMLButtonElement>(null)
 const [crossing,cross]=useState(false)
 const reveal=useCallback(()=>{cross(false);change(startView)},[])
 const [paused,hold]=useState(false),[entry,restart]=useState(0)
 const quick=ch<0
 const [preparing,prepare]=useState(false)
 const [section,highlight]=useState(0)
 const [index,select]=useState(0),[hidden,setHidden]=useState(false)
 const [leading,lead]=useState(false),[finished,complete]=useState(false)
 const dialog=useRef<HTMLDialogElement>(null)
 function toggle(){
  lead(false)
  setHidden(!hidden)
  try{sessionStorage.setItem("tour.noGuide",hidden?"0":"1")}catch{/* Session storage is optional. */}
 }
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
  if(n<=0)lead(false)
  prepare(false);follow(n);restart(i=>i+1);fly(-1);cross(walk);if(!walk)change(startView);expand(false)
  if(n>=0)window.scrollTo({top:0,behavior:"instant"})
  cut(!walk)
  if(walk)after.current=window.setTimeout(()=>{cut(true);reveal()},6500)
  if(n>=0)requestAnimationFrame(()=>document.querySelector<HTMLElement>("main h1")?.focus({preventScroll:true}))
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
   const [hash]=location.hash.slice(1).split("/")
   show(hash==="overview"?-1:Math.max(0,chapters.findIndex(c=>c.slug===hash)))
  }
  const mq=matchMedia("(prefers-reduced-motion: reduce)")
  const motion=()=>{reduce(mq.matches);if(mq.matches){cut(true);reveal()}}
  const init=requestAnimationFrame(()=>{
   try{
    setHidden(sessionStorage.getItem("tour.noGuide")==="1")
    const saved=JSON.parse(sessionStorage.getItem("tour.visits")||"[]")
    if(Array.isArray(saved)){
     visited.current=Array.from(new Set<number>(saved.filter(i=>Number.isInteger(i)&&i>=0&&i<8)))
     remember(visited.current)
    }
   }catch{/* Storage is optional */}
   const data=privateReview()
   personalize({...publicProfile,...data});if(data.name)document.title=data.name+" · "+person.role
   motion();route();mount(true)
  })
  window.addEventListener("hashchange",route);mq.addEventListener("change",motion)
  return ()=>{cancelAnimationFrame(init);clearTimeout(timer.current);clearTimeout(after.current);window.removeEventListener("hashchange",route);mq.removeEventListener("change",motion)}
 },[show,reveal])
 useEffect(()=>{
  function key(e:KeyboardEvent){
   if(e.key!=="Escape"||document.querySelector("dialog[open]"))return
   if(menu){expand(false);trigger.current?.focus()}else if(!quick)go(0)
  }
  document.addEventListener("keydown",key)
  return ()=>document.removeEventListener("keydown",key)
 },[menu,quick,go])
 function skipFlight(){
  clearTimeout(after.current)
  if(flight>=0)show(flight)
  if(crossing)reveal()
  cut(true)
 }
 function startTour(){
  lead(true)
  complete(false)
  if(ch===0)go(1,true)
 }
 function navigate(index:number){
  if(!quick){go(index);return}
  prepare(false)
  const href=overviewHref(index)
  if(location.hash!==href)history.pushState(null,"",href)
  expand(false)
  restart(i=>i+1)
 }
 const guide={ask:()=>{expand(false);dialog.current?.showModal()},hidden,leading,
  end:()=>lead(false),finish:()=>{complete(true);go(0)}}
 const current=quick?section:flight>=0?flight:ch
 return <>
 <header className="navigation visiting">
  <button className="wordmark" onClick={()=>navigate(0)} aria-label={quick?"Quick Overview home":"Campus home"}><span>{info.name?"VB":<Layers/>}</span>{info.name||"Portfolio"}</button>
  <nav className={menu?"chapters open":"chapters"} aria-label={quick?"Overview sections":"Chapters"}>
   {chapters.map((c,i)=><a key={c.slug} href={quick?overviewHref(i):"#"+c.slug} aria-current={current===i?(quick?"location":"page"):undefined} onClick={e=>{if(!e.metaKey&&!e.ctrlKey&&!e.shiftKey&&!e.altKey){e.preventDefault();navigate(i)}}}>{quick&&i===0?"Overview":c.label}</a>)}
  </nav>
  <div className="right">
   {ch<=0&&<Resume info={info}/>}
   <button className="mode" aria-busy={preparing} onClick={()=>{if(quick){expand(false);prepare(true)}else go(-1)}}>{quick?<Map/>:<List/>}{preparing?"Opening…":quick?"Campus":"Quick Overview"}</button>
   <Assistant startTour={!hidden&&!leading&&!quick&&ch>0?startTour:undefined} visit={navigate} personal={info} quick={quick} focus={{ch:quick?section:ch,index:quick?-1:index}} {...{dialog,hidden,toggle}}/>
   <button className="menu" ref={trigger} onClick={()=>expand(!menu)} aria-expanded={menu} aria-label="Navigation">{menu?<X/>:<Menu/>}</button>
  </div>
 </header>
 {quick&&<Overview info={info} entry={entry} highlight={highlight}/>}
 {(ch===0||crossing||preparing)&&<main inert={preparing} className={preparing?"explorer preparing":crossing?"explorer crossing":"explorer"} aria-hidden={crossing||preparing}>
 <City onPrepared={preparing?()=>go(0):undefined} atDoor={()=>{if(flight>=0)show(flight,true)}} seen={seen} mounted={mounted} view={view} change={change} visit={i=>go(chapterFor(i),true)}>
  {(live,quiet)=><section className="intro">
   <small><i/>{person.role}</small>
   <h1 tabIndex={-1}>{info.name||"Portfolio"}<em>.</em></h1>
   <p>I build AI tools and backend systems, from paper retrieval to concurrent job processing.</p>
   <div className="actions"><button className="primary" onClick={hidden?()=>go(1,true):startTour}>{hidden?"Explore Museum":"Tour with NOVA"} <ArrowRight size={18}/></button></div>
   <Contact info={info}/>
   {!hidden&&<div className="welcome">
     {live?<Host quiet={quiet||paused} ask={guide.ask} event="welcome"/>:<div className="hostSpace"/>}
     <div><p>{finished?"Thanks for exploring with me! Pick a building to revisit your favorite stop.":welcome(info)}</p>
     <button className="invite" onClick={guide.ask}><Sparkles size={15}/> Ask NOVA <ArrowUpRight size={14}/></button></div>
     <button className="dismiss" aria-label="Hide guide" onClick={toggle}><X size={16}/></button>
   </div>}
  </section>}
 </City>
 {flight>=0&&<div className="arrival"><span>Entering {chapters[flight].room.toLowerCase()}</span></div>}
 </main>}
 {ch>0&&<Room {...{guide,select,follow,expandMap,paused}} home={()=>go(0)} reveal={reveal} key={entry} ch={ch} info={info} reduced={reduced} skip={skipFlight} instant={skip}/>}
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
