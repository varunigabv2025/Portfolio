import test from "node:test"
import assert from "node:assert/strict"
import {answer,related,prompts} from "../lib/answers.ts"
import {projects,all,source} from "../lib/profile.ts"
import {districts,paths,clampZoom} from "../lib/districts.ts"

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
 assert.deepEqual(new Set(districts.flatMap(d=>d.projects)),new Set(all.map((_,i)=>i)))
 for(const p of paths)assert.ok(districts[p.from]&&districts[p.to]&&p.from!==p.to)
})
test("Zoom stays within the range of the miniature",()=>{
 assert.equal(clampZoom(.1),.78)
 assert.equal(clampZoom(4),2.25)
 assert.equal(clampZoom(1),1)
})
