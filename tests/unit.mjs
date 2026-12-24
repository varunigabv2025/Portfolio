import test from "node:test"
import assert from "node:assert/strict"
import {answer,related,prompts} from "../lib/answers.ts"
import {projects,archive,all,source} from "../lib/profile.ts"
import {filterProjects,exhibits,swipeDirection} from "../lib/exhibits.ts"
import {chapters,districts,paths,clampZoom} from "../lib/districts.ts"

test("All questions offered by the interface return sources",()=>{
 for(const q of prompts){
   const results=answer(q)
   assert.ok(results.length,q)
   for(const r of results)assert.match(r.href,/^(https:\/\/|#)/)
 }
})
test("No invented responses or personal records",()=>{
 for(const q of ["","compensation","phone number","CGPA","which university?"])assert.deepEqual(answer(q),[])
})
test("Graph and lookup share project relationships",()=>{
 for(const [s,name] of [["Go","GoTask"],["BM25","ResearchMate AI"],["PyTorch","SentryLight"]]){
  assert.deepEqual(related(s).map(p=>p.name),[name])
  assert.ok(answer("What uses "+s+"?")[0].text.includes(name))
 }
 assert.equal(related("FastAPI").length,4)
})
test("Benchmark trade-offs and scoped tests",()=>{
 assert.match(answer("ResearchMate")[0].text,/latency/)
 assert.equal(answer("Golang tests").length,1)
 assert.equal(answer("live demos").length,2)
})
test("Every exhibit has an implementation, architecture steps and distinct source",()=>{
 assert.equal(new Set(all.map(source)).size,all.length)
 for(const p of projects){assert.equal(p.steps.length,4);assert.ok(p.evidence&&p.result&&p.design)}
})
test("Every district is unique and maps to valid project records",()=>{
 assert.equal(new Set(districts.map(d=>d.title)).size,8)
 assert.equal(chapters.length,9)
 assert.equal(new Set(chapters.map(c=>c.building)).size,9)
 assert.deepEqual(exhibits(2,{}).map(e=>e.title),all.map(p=>p.name))
 for(const p of paths)assert.ok(districts[p.from]&&districts[p.to]&&p.from!==p.to)
})
test("Zoom stays within the range of the miniature",()=>{
 assert.equal(clampZoom(.1),.78)
 assert.equal(clampZoom(4),2.25)
 assert.equal(clampZoom(1),1)
})

test("Gallery filters apply together",()=>{
 assert.equal(filterProjects("","All").length,10)
 assert.equal(filterProjects("","Featured").length,5)
 assert.equal(filterProjects("pgvector","AI / ML")[0].p.name,"ResearchMate AI")
 assert.equal(filterProjects("Express","Mobile").length,2)
 assert.equal(filterProjects("not-a-record","Mobile").length,0)
})
test("Public chapters are navigable without personal records",()=>{
 for(let i=1;i<9;i++)assert.ok(exhibits(i,{}).every(item=>item.title&&item.detail))
 assert.equal(exhibits(6,{}).length,3)
 assert.equal(exhibits(7,{})[0].caption,"Finalist")
 assert.ok(exhibits(7,{}).slice(1).every(e=>e.caption.startsWith("Participant")))
})

test("Only deliberate horizontal swipes advance a display",()=>{
 assert.equal(swipeDirection(-95,9),1)
 assert.equal(swipeDirection(75,-12),-1)
 for(const [x,y] of [[2,2],[38,4],[15,98],[90,67],[-60,-80]])assert.equal(swipeDirection(x,y),0)
})

test("Solo builds have a technical focus and only team records identify a contribution",()=>{
 for(const p of projects)assert.ok(p.focus&&p.work)
 for(const record of archive){
  assert.equal(Boolean(record.contribution),record.status.includes("team project"))
  assert.ok(record.sections.length>=2)
 }
 assert.equal(archive.find(p=>p.contribution).repo,"SkillHive")
})

import {guide,introduction,welcome,tourTip,nextHighlight,narration} from "../lib/guide.ts"
const focus={ch:2,index:2}
test("Guide scopes sources, demos and stacks to the selected project",()=>{
 assert.match(introduction(focus,{}),/GoTask/)
 assert.match(guide("Open GitHub",focus,{})[0].href,/concurrent-job-processor/)
 assert.equal(guide("live demo",focus,{})[0].href,all[2].demo)
 assert.match(guide("Tech stack",focus,{})[0].text,/Go/)
 assert.match(guide("ResearchMate live demo",focus,{})[0].text,/No verified/)
 assert.equal(guide("Python certification",focus,{}).length,1)
 assert.equal(guide("team projects",focus,{}).length,1)
 assert.match(guide("team projects",focus,{})[0].text,/SkillSwap/)
 assert.equal(guide("solo projects",focus,{}).length,9)
})
test("NOVA uses local evidence, contextual routes and unavailable states",()=>{
 assert.ok(welcome({name:"Ada B"}).includes("Ada's"))
 for(const q of ["salary","unlisted qualification","CGPA","unknown projects",""])assert.deepEqual(guide(q,focus,{}),[])
 assert.equal(guide("how do I reach her?",focus,{})[0].href,"#contact")
 assert.ok(guide("compare papers",focus,{})[0].text.includes("ResearchMate"))
 assert.ok(guide("web projects",focus,{}).length>=2)
 assert.ok(guide("AI/ML projects",focus,{}).length>=2)
 for(let ch=1;ch<chapters.length;ch++)assert.ok(introduction({ch,index:0},{}))
})

test("NOVA guides all eight stops and gives each project its own cue",()=>{
 for(let ch=1;ch<=8;ch++){
  const tips=exhibits(ch,{}).map((_,index)=>tourTip({ch,index},{}))
  assert.ok(tips.length&&tips.every(t=>t&&!t.includes("undefined")))
  if(ch===2)assert.equal(new Set(tips).size,10)
 }
})

test("NOVA leads through each room and adapts the lab stop to the project",()=>{
 let focus={ch:0,index:0}
 for(let ch=1;ch<=8;ch++){
  focus=nextHighlight(focus,{})
  assert.equal(focus.ch,ch)
  assert.ok(exhibits(ch,{})[focus.index])
  assert.ok(narration(focus,{}))
 }
 assert.equal(nextHighlight(focus,{}),null)
 const projects=exhibits(2,{})
 for(const [name,skill] of [["ResearchMate AI","BM25"],["GoTask","Go"],["MiniLedger","React Native"]]){
  const current={ch:2,index:projects.findIndex(item=>item.title===name)}
  const next=nextHighlight(current,{})
  assert.equal(exhibits(next.ch,{})[next.index].title,skill)
  assert.ok(narration(current,{}).includes(skill))
 }
})
