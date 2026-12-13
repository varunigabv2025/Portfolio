import test from "node:test"
import assert from "node:assert/strict"
import {answer,related,prompts} from "../lib/answers.ts"
import {projects,all,source} from "../lib/profile.ts"
import {network} from "../lib/network.ts"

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
test("Indexed neural geometry stays bounded on both layouts",()=>{
 for(const small of [true,false]){
  const d=network(small)
  assert.equal(d.points.length,d.colors.length)
  assert.ok(d.edges.every(i=>i>=0&&i<d.sizes.length))
  assert.ok(d.points.every(Number.isFinite))
 }
 assert.ok(network(true).sizes.length<network().sizes.length)
})
