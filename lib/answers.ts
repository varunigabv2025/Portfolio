import {all,credentials,experience,projects,source,type Entry} from "./profile.ts"

export const prompts=["Which projects use Go?","Which AI techniques are used?","Show backend work","Engineering experience","Automated tests","Live demos","Certifications"]
export const skills=Array.from(new Set(all.flatMap(p=>p.stack.concat(p.concepts))))
export function related(skill:string){
  return all.filter(p=>p.stack.includes(skill)||p.concepts.includes(skill))
}
export function answer(input:string):{text:string;href:string}[]{
  const q=" "+input.toLowerCase().replace(/[^a-z0-9+.#-]+/g," ").trim().replace(/[.?]+$/,"")+" "
  const list=(items:Entry[])=>items.map(p=>({text:p.name+" — "+p.summary,href:source(p)}))
  if(/certif|credential|courses/.test(q))return credentials.map(c=>({text:[c.title,c.issuer,c.date].join(" · "),href:c.url||"#certifications"}))
  if(/experience|contest/.test(q))return experience.map(e=>({text:e.name+" · "+e.detail,href:source(e)}))
  if(/deploy| live |demo|hosted/.test(q))return all.filter(p=>p.demo).map(p=>({text:p.name+" · "+p.status,href:p.demo!}))
  const skill=q.includes("golang")?"Go":skills.slice().sort((a,b)=>b.length-a.length).find(s=>q.includes(" "+s.toLowerCase()+" "))
  const named=all.filter(p=>q.includes(p.name.toLowerCase().replace(/ ai$/,"").split(" intelligence engine")[0]))
  const scoped=named.length?named:skill?related(skill):all
  if(/test| ci |quality/.test(q))return scoped.filter(p=>p.tests).map(p=>({text:p.name+" — "+p.tests,href:source(p)}))
  if(named.length||skill)return scoped.map(p=>({text:p.name+" · "+p.stack.join(", ")+". "+(projects.find(x=>x.repo===p.repo)?.result||p.summary),href:source(p)}))
  if(/back.?end| api |server/.test(q))return list(all.filter(p=>p.stack.some(s=>["Express","FastAPI","Go","FAISS"].includes(s))))
  if(/ ai | ml |machine learning|techniques/.test(q))return all.filter(p=>p.concepts.some(c=>["RAG","Classification","Computer vision"].includes(c))).map(p=>({text:p.name+" — "+p.concepts.join(", "),href:source(p)}))
  if(/featured|^ (projects|portfolio) $/.test(q))return list(projects)
  return []
}
