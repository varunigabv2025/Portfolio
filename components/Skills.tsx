"use client"
import {useState} from "react"
import {related,skills} from "../lib/answers"
import {skillGroups} from "../lib/exhibits"
import {source} from "../lib/profile"
export default function Skills({initial="Go",onChange}:{initial?:string;onChange?:(s:string)=>void}){
 const [current,set]=useState(initial)
 function choose(s:string){set(s);onChange?.(s)}
 const matches=related(current)
 return <>
 <div className="chips">{["Go","FastAPI","BM25","PyTorch","Python","TypeScript","PostgreSQL","React Native"].map(s=><button key={s} aria-pressed={current===s} onClick={()=>choose(s)}>{s}</button>)}
 <select aria-label="Explore all skills" value={current} onChange={e=>choose(e.target.value)}>{skills.slice().sort().map(s=><option key={s}>{s}</option>)}</select></div>
 <div className="graph" aria-live="polite"><strong>{current}</strong><div>{matches.map(p=><a key={p.name} href={source(p)}><b>{p.name} ↗</b><span>{p.concepts.join(" · ")}</span></a>)}</div></div>
 <div className="skillList">{skillGroups.map(([group,list])=><div key={group}><h3>{group}</h3><p>{list.join(" · ")}</p></div>)}</div>
 </>
}
