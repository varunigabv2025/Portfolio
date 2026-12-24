import {all,archive,projects,source,person} from "./profile.ts"
import {answer,related} from "./answers.ts"
import {exhibits,events,projectCategories,skillGroups} from "./exhibits.ts"
import {chapters,type Personal} from "./districts.ts"

export type Focus={ch:number;index:number}
export type Result={text:string;href:string;external?:boolean}
export function welcome(info:Personal){
 const name=info.name?.split(" ")[0]
 return "Welcome to "+(name?name+"'s":"my")+" digital museum. I'm NOVA, your virtual guide."
}
export function introduction({ch,index}:Focus,info:Personal){
 if(!ch)return welcome(info)
 if(index<0)return chapters[ch].room+" · "+chapters[ch].label
 const item=exhibits(ch,info)[index]
 if(!item)return chapters[ch].room
 if(ch===3)return item.title+" is used in "+related(item.title).map(p=>p.name).join(", ")+"."
 if(ch===8)return item.detail
 if(ch===2)return item.title+" · "+all[index].stack.slice(0,4).join(", ")+". "+item.detail
 return item.title+" · "+item.caption+". "+item.detail
}
const project=(i:number,description=all[i].summary):Result=>({text:all[i].name+" — "+description,href:source(all[i])})
const words=(s:string)=>s.toLowerCase().replace(/[^a-z0-9+]+/g," ").trim().split(/\s+/).filter(w=>w.length>2&&!/^(the|can|and|use|how|does|what|that|show|which|this|project|projects|with|about|her|your|tell|for|portfolio|from|work|are|has|you|where|using)$/.test(w))
// Local term index. IDF gives distinctive terms more weight than common stack names.
const docs=all.map((p,i)=>{
 const study=projects[i]
 const sections=archive[i-projects.length]?.sections.flat().join(" ")
 return new Set(words([p.name,p.summary,...p.stack,...p.concepts,study?.work,study?.result,sections].join(" ")))
})
const weights=new Map(Array.from(new Set(docs.flatMap(d=>Array.from(d))),word=>
 [word,Math.log((1+docs.length)/(1+docs.filter(d=>d.has(word)).length))+1]))
function search(q:string){
 const terms=[...new Set(words(q))]
 const scored=docs.map((doc,i)=>{
  const match=terms.filter(w=>doc.has(w))
  return {i,score:match.reduce((sum,w)=>sum+(weights.get(w)||0),0),hits:match.length}
 }).filter(d=>d.hits>=Math.max(1,Math.ceil(terms.length/2))).sort((a,b)=>b.score-a.score)
 return scored.slice(0,3).map(({i})=>project(i))
}
export function guide(input:string,{ch,index}:Focus,info:Personal):Result[]{
 const q=input.trim().toLowerCase()
 if(!q||/\bunknown\b/.test(q)||/salary|compensation|gpa|grades?|address of|birthday|\bage\b|private|password/.test(q))return []
 const section=(n:number,text:string)=>[{text,href:"#"+chapters[n].slug}]
 const named=all.findIndex(p=>q.includes(p.name.toLowerCase().replace(/ (ai|intelligence engine|competition platform)$/,"")))
 const current=named>=0?named:ch===2&&index>=0?index:-1
 const p=all[current]
 if(/contact|reach|e-?mail|phone|linkedin/.test(q))return section(8,exhibits(8,info)[0].detail)
 if(/intern/.test(q))return info.experience?info.experience.map(e=>({text:e.name+" — "+e.detail,href:"#experience"})):[]
 if(/college|school|degree|stud(y|ies)|education|university/.test(q)){
  const edu=exhibits(5,info)[0]
  return section(5,[edu.title,edu.caption,edu.detail].join(" · "))
 }
 if(/certif|credential|courses/.test(q)){
  const topics=q.match(/python|sql|regression|machine learning|classification/g)
  const matched=answer("certifications").filter(c=>!topics||topics.some(topic=>c.text.toLowerCase().includes(topic)))
  return matched
 }
 if(/hackathon|award|achieve|finalist|competition/.test(q)&&named<0)
  return events(info).map(e=>({text:e.name+" — "+e.detail,href:e.repo?source(e):"#hackathons",external:!!e.repo}))
 if(/experience/.test(q))return exhibits(4,info).map(e=>({text:e.title+" — "+e.detail,href:"#experience"}))
 if(/languages?|tech(nical)? skills|^skills$/.test(q))return section(3,/language/.test(q)?skillGroups[0][1].join(", "):skillGroups.map(([group,items])=>group+" · "+items.slice(0,3).join(", ")).join(". "))
 if(/team|contribut|individual|solo/.test(q)){
  const solo=/individual|solo/.test(q)
  const matches=all.flatMap((_,i)=>{
   if(/contribut/.test(q)&&current>=0&&i!==current)return []
   if(named>=0&&i!==named)return []
   const contribution=archive[i-projects.length]?.contribution
   if(solo)return contribution?[]:[project(i)]
   if(contribution)return [project(i,contribution)]
   if(i===current&&/contribut/.test(q)&&projects[i])return [project(i,projects[i].work)]
   return []
  })
  return matches
 }
 if(/demo|deployed|live\b/.test(q)){
  if(p&&(!/demos|all projects/.test(q)||named>=0))return p.demo?[{text:"Live demo · "+p.name,href:p.demo,external:true}]:[project(current,"No verified live demo is listed. Open the project for details.")]
  return answer("live demos")
 }
 if(/open github|source code|repository/.test(q)||(q.includes("github")&&!q.includes("github intelligence"))){
  if(p)return [{text:p.name+" on GitHub",href:source(p),external:true}]
  return info.github?[{text:"GitHub profile",href:info.github,external:true}]:all.map((p,i)=>project(i))
 }
 if(p&&/stack|technolog|built with|how (does|did)|this project|results?|limits?|explain it/.test(q)){
  const study=projects[current]
  const detail=/results?|limits?/.test(q)?study?.result:/how |explain/.test(q)?study?.design||archive[current-projects.length]?.sections[0][1]:p.stack.join(", ")
  return detail?[project(current,detail)]:[]
 }
 if(named>=0)return [project(named,projects[named]?.result||p.summary)]
 if(/web dev|full.?stack|web projects/.test(q))return all.flatMap((_,i)=>projectCategories[i].includes("Full stack")?[project(i)]:[])
 if(/ai\/ml|machine learning|ai projects|ml projects/.test(q))return all.flatMap((_,i)=>projectCategories[i].includes("AI / ML")?[project(i)]:[])
 if(/featured/.test(q))return projects.map((_,i)=>project(i))
 if(/about me|who is|introduc/.test(q))return section(1,person.intro)
 if(/^(show |all |show all |view )?projects[?]?$/.test(q))return section(2,"Explore all "+all.length+" projects")
 const evidence=answer(input)
 return evidence.length?evidence:search(q)
}
