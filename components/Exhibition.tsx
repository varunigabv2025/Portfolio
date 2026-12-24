"use client"
import {useState,useRef,useLayoutEffect,type ReactNode} from "react"
import {createPortal} from "react-dom"
import {ArrowUpRight,ArrowRight,ArrowLeft,Play} from "lucide-react"
import {all,projects,archive,source,type Project,type Entry} from "../lib/profile"
import Image from "next/image"
import {categories,filterProjects} from "../lib/exhibits"

function Model({p,step}:{p:Project;step:number}){
 const x=[46,176,308,436]
 const on=(i:number)=>i===step?"#e8edf5":"#80c0e7"
 const text=(i:number,s:string,y=202)=><text x={x[i]} y={y} fill={on(i)}>{s}</text>
 return <svg key={p.id+step} viewBox="0 0 480 240" className="model" role="img" aria-label={p.steps.map(s=>s[0]).join(" to ")+". "+p.steps[step][1]}>
 <defs><pattern id="dots" width="16" height="16" patternUnits="userSpaceOnUse"><circle cx="1" cy="1" r="1" fill="#c4e8f9" opacity=".23"/></pattern></defs>
 <rect width="480" height="240" fill="url(#dots)"/>
 {p.id==="gotask"?<>
 {[56,112,168].map((y,i)=><g key={i}>
 <path d={`M191 112 Q234 112 256 ${y} H330 Q363 ${y} 400 112`} stroke={on(2)} fill="none"/>
 <rect x="256" y={y-16} width="84" height="32" rx="8" stroke={on(2)} fill="#0c1a2c"/>
 <text x="298" y={y+5}>Worker {i+1}</text></g>)}
 <path d="M44 112H201" stroke={on(0)}/>
 {[0,1,2,3].map(i=><rect key={i} className="job" x={86+i*27} y="96" width="20" height="32" rx="4" fill={on(1)} style={{animationDelay:i*.12+"s"}}/>)}
 {text(0,"POST",90)}{text(1,"Queue",164)}{text(3,"Store",90)}
 <circle cx={405} cy={112} r="9" fill={on(3)}/>
 </>:p.id==="access"?<>
 <g transform="rotate(-12 240 120)" stroke="#224162" fill="none" strokeWidth="8">
 {[40,96,152,208].map(y=><path key={y} d={`M0 ${y}h500`}/>)}
 {[60,132,220,279,360,425].map(x=><path key={x} d={`M${x} -20v300`}/>)}
 <path stroke="#aee4fb" strokeWidth="4" d="M60 152H220V96H425"/>
 <path className="trace" stroke="#e8eef5" strokeWidth="4" d="M60 152V40H360V96H425"/>
 {[[60,152],[425,96],[132,40],[279,40]].map(([x,y],i)=><circle key={i} cx={x} cy={y} r="8" strokeWidth="3" stroke="#fff" fill={on(i)}/>)}</g>
 <text x="290" y="206">Illustrative routes</text>
 </>:p.id==="vision"?<>
 {[["95.63%","Accuracy",.9563],["0.9365","Macro F1",.9365]].map(([v,label,n],i)=><g key={i} transform={`translate(${142+196*i} 106)`}>
 <circle r="64" stroke="#234264" fill="none" strokeWidth="7"/>
 <circle r="64" pathLength="100" strokeDasharray={Number(n)*100+" 100"} stroke={i?"#bae6fa":"#e7edf5"} transform="rotate(-90)" fill="none" strokeWidth="7"/>
 <text y="0" style={{fontSize:24}}>{v}</text><text y="24">{label}</text></g>)}<text x="240" y="215">252 test images · 2 classes</text>
 </>:<>
 {x.slice(1).map((a,i)=><path key={a} d={`M${x[i]} 114H${a}`} stroke={on(i)} strokeDasharray="4 4"/>)}
 {[0,1,2].map(i=><g key={i} transform={`translate(${14+i*7} ${65+i*8})`} stroke={on(0)}><rect width="48" height="65" rx="4" fill="#0c1b2d"/><path d="M9 13h29M9 21h23M9 29h30M9 37h21"/></g>)}
 {p.id==="research"?<>
 {[62,132].map((y,i)=><g key={y}><path d={`M78 114L130 ${y+15}H220L283 114`} fill="none" stroke={on(1)}/><rect x="128" y={y} width="96" height="32" rx="5" stroke={on(1)} fill="#0c1b2d"/>{text(1,i?"BM25":"Vectors",y+21)}</g>)}
 {[70,48,32,22].map((w,i)=><rect key={i} className="job" x="278" y={76+21*i} width={w} height="13" rx="2" fill={on(2)}/>)}
 <circle cx="436" cy="114" r="30" fill="#102238" stroke={on(3)}/>{text(3,"[p.]",119)}
 </>:<>
 {Array.from({length:7},(_,i)=><g key={i}><path d={`M76 114 L176 ${39+25*i} L308 114`} stroke={on(1)} fill="none" opacity=".57"/><circle cx="176" cy={39+25*i} r="6" fill={on(1)}/></g>)}
 <circle cx="308" cy="114" r="32" stroke={on(2)} fill="#0c1b2d"/>{text(2,"Gaps",119)}
 <path d="M398 137h22v-24h22V89h24" stroke={on(3)} strokeWidth="6" fill="none"/>
 </>}
 {text(0,p.id==="research"?"PDF":"Profile",224)}{text(1,p.id==="research"?"Hybrid":"7 models",224)}{text(2,p.id==="research"?"Rerank":"Compare",224)}{text(3,p.id==="research"?"Cite":"Plan",224)}
 </>}
 </svg>
}


function WorkerPool(){
 const [tick,setTick]=useState(0)
 const waiting=["J01","J02","J03","J04","J05","J06"]
 const rounds=[
  ["Idle","Idle","Idle"],["J01","J02","J03"],["J04","J02 · retry","J05"],["J06","Idle","Idle"],["Idle","Idle","Idle"]
 ]
 const sent=[0,3,5,6,6][tick]
 const finished=[0,0,2,5,6][tick]
 return <div className="simulation">
  <div className="row"><b>Worker pool</b><small>Illustrative run</small></div>
  <p>Buffered channel</p>
  <div className="queue">{waiting.map((id,i)=><span className={i<sent?"gone":""} key={id}>{id}</span>)}</div>
  <div className="workers" aria-live="polite">{rounds[tick].map((job,i)=><div key={i}>Worker {i+1}<b>{job}</b></div>)}</div>
  <div className="row"><span>{finished} of 6 complete</span><button onClick={()=>setTick((tick+1)%5)}><Play size={15}/>{["Dispatch jobs","Retry J02","Finish retry","Drain queue","Reset jobs"][tick]}</button></div>
 </div>
}

function RouteDemo(){
 const [mode,pick]=useState(0)
 return <div className="simulation">
  <div className="row"><b>Route comparison</b><small>Illustrative map</small></div>
  <svg viewBox="0 0 360 164" aria-label="Two illustrative paths between A and B" role="img">
   <defs><pattern id="blocks" width="55" height="40" patternUnits="userSpaceOnUse"><rect width="50" height="35" fill="#244467" rx="4"/></pattern></defs>
   <rect x="0" y="0" width="360" height="164" fill="url(#blocks)"/>
   {["M20 118H217V78H327V38","M20 118H52V38H327"].map((d,i)=><path key={i} d={d} strokeWidth={mode===i?6:3} stroke={mode===i?"#e8eef5":"#ebf0f6"} fill="none" strokeDasharray={mode===i?"none":"5 5"}/>)}
   <circle cx="20" cy="118" r="7" fill="#fff"/><circle cx="327" cy="38" r="7" fill="#fff"/>
   <text x="15" y="145">A</text><text x="324" y="24">B</text>
  </svg>
  <div className="choices">{["Shortest time","More evidence"].map((v,i)=><button key={v} aria-pressed={mode===i} onClick={()=>pick(i)}>{v}</button>)}</div>
  <p aria-live="polite">{mode?"The detour has mapped curb cuts and more reported sidewalk coverage. Those details still need field checks.":"The quicker route crosses a segment with no sidewalk data. Its accessibility remains unknown."}</p>
 </div>
}
function Competition(){
 const [run,start]=useState(false)
 return <div className="simulation"><div className="row"><b>One available place</b><small>Example</small></div>
  <p>Two registration requests arrive together. The transaction checks capacity before recording a registration.</p>
  <div className="workers" aria-live="polite"><div>Request A<b>{run?"Registered":"Waiting"}</b></div><div>Request B<b>{run?"Full":"Waiting"}</b></div><div>Available<b>{run?0:1}</b></div></div>
  <button onClick={()=>start(!run)}>{run?"Reset example":"Process requests"}</button></div>
}
function Links({p}:{p:Entry}){
 return <div className="projectLinks">
 {p.demo&&<a href={p.demo} target="_blank" rel="noopener noreferrer">Live demo <ArrowUpRight size={15}/></a>}
 <a href={source(p)} target="_blank" rel="noopener noreferrer">GitHub <ArrowUpRight size={15}/></a>
 </div>
}

export function Reading({title,back,close,children}:{title:string;back:string;close:()=>void;children:ReactNode}){
 const dialog=useRef<HTMLDialogElement>(null)
 useLayoutEffect(()=>{dialog.current?.showModal()},[])
 return createPortal(<dialog ref={dialog} className="detailsPage" aria-label={title+" details"} onClose={event=>{event.stopPropagation();close()}}>
 <div className="backBar"><button onClick={()=>dialog.current?.close()}><ArrowLeft size={18}/> Back to {back}</button><small>{title}</small></div>
 <section className="reading">{children}</section>
 </dialog>,document.body)
}

// Opening a project from a skill or a search result preserves the original dialog and its focus.
export function ProjectButton({index,back,children}:{index:number;back:string;children:ReactNode}){
 const [opened,show]=useState(false)
 return <>
 <button aria-haspopup="dialog" onClick={()=>show(true)}>{children}</button>
 {opened&&<Reading title="Engineering exhibition" back={back} close={()=>show(false)}><Exhibition index={index}/></Reading>}
 </>
}

const highlights:Record<string,string>={
 research:"Built a paper comparison tool with page citations. Reranking improved top-five retrieval on a small benchmark but slowed responses.",
 skillgap:"Compared seven classifiers on synthetic data and built personalized learning plans with explanations for each recommendation.",
 gotask:"Built a Go worker pool with bounded queues, retries, graceful shutdown and a live dashboard.",
 access:"Ranked wheelchair routes using travel time, reported barriers and the quality of the available map data.",
 vision:"Fine-tuned ResNet18 to distinguish ambulances from police vehicles. It reached 95.63% accuracy on 252 test images."
}

export function ProjectList({open}:{open:(index:number)=>void}){
 const [query,search]=useState(""),[category,pick]=useState("All")
 const results=filterProjects(query,category)
 return <>
 <div className="galleryHeading"><h2>Projects <span role="status">({results.length}{results.length!==all.length&&" of "+all.length})</span></h2>
 <input type="search" aria-label="Search projects" placeholder="Search projects or technologies" value={query} onChange={e=>search(e.target.value)}/></div>
 <div className="filters" role="group" aria-label="Project categories">{categories.map(c=>
  <button key={c} onClick={()=>pick(c)} aria-pressed={category===c}>{c}</button>)}</div>
 {!results.length&&<p>No matches. <button onClick={()=>{search("");pick("All")}}>Clear filters</button></p>}
 {results.map(({p,i})=><article className="projectRow" key={p.repo}>
 <h3><button aria-haspopup="dialog" onClick={()=>open(i)}>{p.name} <ArrowRight size={18}/></button></h3>
 <p>{highlights[projects[i]?.id]||p.summary}</p>
 <div className="byline"><span>{p.stack.slice(0,3).join(" · ")}</span><Links p={p}/></div>
 </article>)}
 </>
}

function Process({p}:{p:Project}){
 const [step,focus]=useState(0)
 return <>
 {p.id==="gotask"?<WorkerPool/>:p.id==="access"?<RouteDemo/>:null}
 <div className="simulation">
 <small>Illustrated workflow</small>
 {p.id!=="gotask"&&p.id!=="access"&&<Model p={p} step={step}/>}
 <div className="steps">{p.steps.map(([name],i)=><button key={i} aria-pressed={i===step} onClick={()=>focus(i)}>{name}</button>)}</div>
 <p aria-live="polite">{p.steps[step][1]}</p>
 </div>
 </>
}

export default function Exhibition({index}:{index:number}){
 const p=all[index]
 const study=index<projects.length?projects[index]:undefined
 const record=archive[index-projects.length]
 const visual=study||p.repo==="MiniLedger"||p.repo==="Feedant"
 return <article className={visual?"case withDemo":"case"}>
 <div>
 <small>{study&&study.domain+" · "}{p.status}</small>
 <h2>{p.name}</h2>
 <p className="abstract">{p.summary}</p>
 <Links p={p}/>
 <div className="tags">{p.stack.map(t=><span key={t}>{t}</span>)}</div>
 {study?<><h3>{study.focus}</h3><p>{study.work}</p>
 <h3>Results &amp; limits</h3><p>{study.result}</p>
 <details><summary>Technical details</summary>
 <h4>Challenge</h4><p>{study.challenge}</p>
 <h4>Architecture</h4><p>{study.design}</p>
 {study.tests&&<><h4>Testing</h4><p>{study.tests}</p></>}
 <a href={source(p)+"/blob/main/"+study.evidence} target="_blank" rel="noopener noreferrer">Inspect implementation <ArrowUpRight size={15}/></a></details></>:
 <>
 {record.contribution&&<><h3>My contribution</h3><p>{record.contribution}</p></>}
 {record.sections.map(([title,body])=><div key={title}><h3>{title}</h3><p>{body}</p></div>)}
 </>}
 </div>
 {visual&&<div className="demonstration">
 {study&&<Process p={study}/>}
 {p.repo==="MiniLedger"&&<figure><Image loading="eager" unoptimized src={(process.env.NEXT_PUBLIC_BASE_PATH||"")+"/miniledger.png"} width="390" height="795" alt="MiniLedger sign-in with a phone field and an instant demo option"/><figcaption>MiniLedger · Local web build</figcaption></figure>}
 {p.repo==="Feedant"&&<Competition/>}
 </div>}
 </article>
}
