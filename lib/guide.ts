import {all,archive,projects,source,person,experience} from "./profile.ts"
import {answer,related} from "./answers.ts"
import {exhibits,events,projectCategories,skillGroups,subjects} from "./exhibits.ts"
import {chapters,type Personal} from "./districts.ts"

export type Focus={ch:number;index:number}
export type Result={text:string;href:string;external?:boolean}
export function welcome(info:Personal){
 const name=info.name?.split(" ")[0]
 return "I’m NOVA. I’ll show you "+(name?name+"'s":"the")+" museum in eight stops. You can also pick any building."
}
// A shortcut between galleries. Regular arrows and swipes still visit every exhibit.
export function nextHighlight({ch,index}:Focus,info:Personal):Focus|null{
 if(ch<0||ch>=chapters.length-1)return null
 const hall=ch+1
 const items=exhibits(hall,info)
 let target=0
 if(ch===2){
  const stack=all[index]?.stack||[]
  const topic=["BM25","Go","PyTorch","React Native","PostgreSQL","FastAPI","TypeScript","Python"]
   .find(skill=>subjects.includes(skill)&&stack.includes(skill))
  target=items.findIndex(item=>item.title===topic)
 }else if(hall===5)target=items.findIndex(item=>item.title==="Applied learning")
 else if(hall===7)target=events(info).findIndex(event=>event.repo==="SkillHive")
 return {ch:hall,index:Math.max(0,target)}
}
export function narration(focus:Focus,info:Personal){
 const {ch,index}=focus
 if(ch===1)return "I’ll lead you through each room. Let’s start with a research tool."
 if(ch===2){
  const next=nextHighlight(focus,info)!
  const skill=subjects[next.index]
  if(all[index]?.stack.includes(skill))return "Let’s visit the lab and see where "+skill+" fits in."
  return "Let’s explore the tools behind these projects in the lab."
 }
 if(ch===3){
  if(subjects[index]==="BM25")return "BM25 finds exact terms in papers. Next, the workspace."
  if(subjects[index]==="Go")return "Go lets workers run jobs in parallel. Let’s visit the workspace."
  return "Open the graph to see "+subjects[index]+" in use, or follow me to the workspace."
 }
 if(ch===4)return "I’ll show you how two AI models were tested."
 if(ch===5)return "Let’s look at the machine learning certificate."
 if(ch===6)return "Come see what the team built with SkillHive AI."
 if(ch===7)return "Let’s head up to the rooftop to get in touch."
 if(ch===8)return "We’re at the last stop. Get in touch here or come back to campus with me."
 return tourTip(focus,info)
}
// Keep prompts attached to projects even if their gallery order changes.
const projectTips:Record<string,string>={
 ResearchMateAI:"Follow an answer back to the page it came from.",
 Skillgap:"See why the model was tested on synthetic data.",
 "concurrent-job-processor":"Dispatch a job, then retry the one that fails.",
 AccessAI:"Compare the fastest route with the best documented one.",
 SentryLight:"See how the model did on 252 test images.",
 MiniLedger:"Try the demo account to explore sample loans.",
 Feedant:"Send two requests for the last place and see who gets it.",
 SkillHive:"See how GitHub activity backs up a résumé.",
 "Autonomous-customer-care-ai":"Trace a support answer to the knowledge base.",
 "Github-analyser":"Look for evidence of tests and automation in a repo."
}
export function tourTip({ch,index}:Focus,info:Personal){
 switch(ch){
  case 1:return "Meet the developer here, then head to Projects."
  case 2:return projectTips[all[index]?.repo]||"Open the project to explore its code."
  case 3:return "Follow "+exhibits(ch,info)[index]?.title+" into a project in the skill graph."
  case 4:return (info.experience||experience)[index]?.repo?"Open this story to find the code on GitHub.":"Open this role to see the work behind it."
  case 5:return index?"Compare the two ways these models were tested.":"Next, see how these studies shaped two AI projects."
  case 6:return ["Compare prediction with classification.","Review the Python fundamentals tested here.","See which SQL queries this credential covers."][index]||"Check the skills behind this credential."
  case 7:return events(info)[index]?.repo?"Open the event to explore the team’s code.":"Start with this finalist story, then explore the team entries."
  case 8:return "That’s our last stop. Get in touch or head back to the map."
  default:return welcome(info)
 }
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
