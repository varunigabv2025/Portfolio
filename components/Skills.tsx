"use client"
import {related,skills} from "../lib/answers"
import {skillGroups} from "../lib/exhibits"
import {ProjectButton} from "./Exhibition"
import {all} from "../lib/profile"

export function SkillList({open}:{open:(skill:string)=>void}){
 return <div className="skillList">{skillGroups.map(([group,list])=><div key={group}><h3>{group}</h3>
 {list.map(s=>skills.includes(s)?<button key={s} aria-haspopup="dialog" onClick={()=>open(s)}>{s}</button>:<span key={s}>{s}</span>)}
 </div>)}</div>
}

export default function Skills({current}:{current:string}){
 const matches=related(current)
 return <>
 <h2>{current}</h2>
 <p>Used in {matches.length} {matches.length===1?"project":"projects"}. Select a project to see its details.</p>
 <div className="graph"><strong>{current}</strong><div>{matches.map(p=><ProjectButton key={p.repo} index={all.indexOf(p)} back="skill"><b>{p.name} →</b><span>{p.concepts.join(" · ")}</span></ProjectButton>)}</div></div>
 </>
}
