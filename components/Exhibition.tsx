"use client"
import {useState} from "react"
import {ArrowUpRight,ChevronLeft,ChevronRight,Plus} from "lucide-react"
import {archive,projects,source,type Project} from "../lib/profile"

function Model({p,step}:{p:Project;step:number}){
 const x=[46,176,308,436]
 const on=(i:number)=>i===step?"#72f5ff":"#7b83c1"
 const text=(i:number,s:string,y=202)=><text x={x[i]} y={y} fill={on(i)}>{s}</text>
 return <svg key={p.id+step} viewBox="0 0 480 240" className="model" role="img" aria-label={p.steps.map(s=>s[0]).join(" to ")+". "+p.steps[step][1]}>
 <defs><pattern id="dots" width="16" height="16" patternUnits="userSpaceOnUse"><circle cx="1" cy="1" r="1" fill="#939bd6" opacity=".23"/></pattern></defs>
 <rect width="480" height="240" fill="url(#dots)"/>
 {p.id==="gotask"?<>
 {[56,112,168].map((y,i)=><g key={i}>
 <path d={`M191 112 Q234 112 256 ${y} H330 Q363 ${y} 400 112`} stroke={on(2)} fill="none"/>
 <rect x="256" y={y-16} width="84" height="32" rx="8" stroke={on(2)} fill="#171c39"/>
 <text x="298" y={y+5}>Worker {i+1}</text></g>)}
 <path d="M44 112H201" stroke={on(0)}/>
 {[0,1,2,3].map(i=><rect key={i} className="job" x={86+i*27} y="96" width="20" height="32" rx="4" fill={on(1)} style={{animationDelay:i*.12+"s"}}/>)}
 {text(0,"POST",90)}{text(1,"Queue",164)}{text(3,"Store",90)}
 <circle cx={405} cy={112} r="9" fill={on(3)}/>
 </>:p.id==="access"?<>
 <g transform="rotate(-12 240 120)" stroke="#283259" fill="none" strokeWidth="8">
 {[40,96,152,208].map(y=><path key={y} d={`M0 ${y}h500`}/>)}
 {[60,132,220,279,360,425].map(x=><path key={x} d={`M${x} -20v300`}/>)}
 <path stroke="#a281ff" strokeWidth="4" d="M60 152H220V96H425"/>
 <path className="trace" stroke="#68eeff" strokeWidth="4" d="M60 152V40H360V96H425"/>
 {[[60,152],[425,96],[132,40],[279,40]].map(([x,y],i)=><circle key={i} cx={x} cy={y} r="8" strokeWidth="3" stroke="#fff" fill={on(i)}/>)}</g>
 <text x="290" y="206">Illustrative routes</text>
 </>:p.id==="vision"?<>
 {[["95.63%","Accuracy",.9563],["0.9365","Macro F1",.9365]].map(([v,label,n],i)=><g key={i} transform={`translate(${142+196*i} 106)`}>
 <circle r="64" stroke="#283054" fill="none" strokeWidth="7"/>
 <circle r="64" pathLength="100" strokeDasharray={Number(n)*100+" 100"} stroke={i?"#b695ff":"#6bf3ff"} transform="rotate(-90)" fill="none" strokeWidth="7"/>
 <text y="0" style={{fontSize:24}}>{v}</text><text y="24">{label}</text></g>)}<text x="240" y="215">252 test images · 2 classes</text>
 </>:<>
 {x.slice(1).map((a,i)=><path key={a} d={`M${x[i]} 114H${a}`} stroke={on(i)} strokeDasharray="4 4"/>)}
 {[0,1,2].map(i=><g key={i} transform={`translate(${14+i*7} ${65+i*8})`} stroke={on(0)}><rect width="48" height="65" rx="4" fill="#161c37"/><path d="M9 13h29M9 21h23M9 29h30M9 37h21"/></g>)}
 {p.id==="research"?<>
 {[62,132].map((y,i)=><g key={y}><path d={`M78 114L130 ${y+15}H220L283 114`} fill="none" stroke={on(1)}/><rect x="128" y={y} width="96" height="32" rx="5" stroke={on(1)} fill="#161c37"/>{text(1,i?"BM25":"Vectors",y+21)}</g>)}
 {[70,48,32,22].map((w,i)=><rect key={i} className="job" x="278" y={76+21*i} width={w} height="13" rx="2" fill={on(2)}/>)}
 <circle cx="436" cy="114" r="30" fill="#201b47" stroke={on(3)}/>{text(3,"[p.]",119)}
 </>:<>
 {Array.from({length:7},(_,i)=><g key={i}><path d={`M76 114 L176 ${39+25*i} L308 114`} stroke={on(1)} fill="none" opacity=".57"/><circle cx="176" cy={39+25*i} r="6" fill={on(1)}/></g>)}
 <circle cx="308" cy="114" r="32" stroke={on(2)} fill="#161c37"/>{text(2,"Gaps",119)}
 <path d="M398 137h22v-24h22V89h24" stroke={on(3)} strokeWidth="6" fill="none"/>
 </>}
 {text(0,p.id==="research"?"PDF":"Profile",224)}{text(1,p.id==="research"?"Hybrid":"7 models",224)}{text(2,p.id==="research"?"Rerank":"Compare",224)}{text(3,p.id==="research"?"Cite":"Plan",224)}
 </>}
 </svg>
}

export default function Exhibition(){
 const [index,set]=useState(0),[step,focus]=useState(0)
 const p=projects[index]
 function select(i:number){set((i+projects.length)%projects.length);focus(0)}
 return <>
 <div className="tabs">{projects.map((p,i)=><button key={p.id} aria-pressed={i===index} onClick={()=>select(i)}>{p.name.split(" Intelligence")[0]}</button>)}</div>
 <article key={index} className="exhibit">
   <div className="story" aria-live="polite">
   <div className="mono">0{index+1} / 05 &nbsp; · &nbsp; {p.domain}</div><h3>{p.name}</h3>
   <p>{p.summary}</p><div className="tags">{p.stack.map(t=><span key={t}>{t}</span>)}</div>
   <div className="links"><a href={source(p)}>GitHub <ArrowUpRight size={16}/></a>{p.demo&&<a href={p.demo}>Live demo <ArrowUpRight size={16}/></a>}<span>{p.status}</span></div>
   </div>
   <div className="diagram">
    <Model p={p} step={step}/>
    <div className="steps">{p.steps.map(([name],i)=><button key={i} aria-pressed={i===step} onClick={()=>focus(i)}>{name}</button>)}</div>
    <p aria-live="polite">{p.steps[step][1]}</p>
   </div>
   <details className="study"><summary>Read case study <Plus size={18}/></summary>
    {Object.entries({"The problem":p.challenge,"My contribution":p.work,"Architecture":p.design,"What I learned":p.result,"Testing":p.tests}).map(([k,v])=>v&&<div key={k}><h4>{k}</h4><p>{v}</p></div>)}
    <a href={source(p)+"/blob/main/"+p.evidence}>Inspect implementation ↗</a>
   </details>
   <div className="switch"><button aria-label="Previous project" onClick={()=>select(index-1)}><ChevronLeft/></button><button aria-label="Next project" onClick={()=>select(index+1)}><ChevronRight/></button></div>
 </article>
 <details className="archive"><summary>Project archive · {archive.length} more <Plus size={18}/></summary>
 {archive.map(a=><article key={a.repo}><div className="mono">{a.status}</div><h3>{a.name}</h3><p>{a.summary} {a.tests}</p><p>{a.stack.join(" · ")}</p><div className="links"><a href={source(a)}>GitHub ↗</a>{a.demo&&<a href={a.demo}>Live demo ↗</a>}</div></article>)}</details>
 </>
}
