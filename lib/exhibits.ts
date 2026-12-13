import {all,credentials,person,experience,achievements} from "./profile.ts"
import type {Personal} from "./districts.ts"
export const categories=["All","Featured","AI / ML","Backend","Full stack","Mobile","Geospatial"]
export const projectCategories=[
 ["AI / ML","Full stack"],["AI / ML","Full stack"],["Backend"],["Geospatial","Full stack"],["AI / ML"],
 ["Mobile","Full stack"],["Mobile","Backend","Full stack"],["Full stack","AI / ML"],["AI / ML","Backend"],["AI / ML","Backend"]
]
export function filterProjects(query:string,category:string){
 const terms=query.trim().toLowerCase().split(/\s+/)
 return all.map((p,i)=>({p,i})).filter(({p,i})=>{
  const values=[p.name,p.summary,p.status,...p.stack,...p.concepts,...projectCategories[i]].join(" ").toLowerCase()
  return (category==="All"||(category==="Featured"&&"id" in p)||projectCategories[i].includes(category))&&terms.every(t=>values.includes(t))
 })
}
export const skillGroups=[
 ["Languages",["Python","Go","Java","C","C++","SQL","TypeScript","JavaScript"]],
 ["Machine learning & retrieval",["scikit-learn","PyTorch","ResNet18","BM25","FAISS","Qwen3","NumPy","Pandas"]],
 ["Applications & APIs",["React","Next.js","React Native","Expo","Express","FastAPI","Streamlit","REST APIs"]],
 ["Data & geospatial",["PostgreSQL","pgvector","PostGIS","MongoDB","SQLite","OSRM","OpenStreetMap"]],
 ["Quality & tooling",["Git","GitHub Actions","Docker","Pytest"]]
] as const
export const credentialTopics=[
 "Regression models estimate continuous values. Classifiers predict which category an example belongs to.",
 "Python syntax, data types, control flow and functions.",
 "Relational queries, filtering and aggregation."
]
export const extraDesign=[
 "An Expo client calls an Express API. JWT authentication protects loan and repayment records in PostgreSQL. The Android and web builds share the interface.",
 "Protected Express endpoints coordinate entries and submissions. A MongoDB transaction checks registration status and applies a conditional update to the capacity counter.",
 "The Express backend extracts résumé text, gathers public GitHub evidence and stores profile data in SQLite. The skill-swap demo matches complementary skills.",
 "The Streamlit portal retrieves relevant material with FAISS, supplies context for answers and hands unresolved requests to an agent.",
 "The FastAPI service packages repository signals for grounded analysis. The Next.js interface connects skill claims to supporting evidence."
]
export type Exhibit={title:string;caption:string;detail:string}
export const subjects=["Python","Go","FastAPI","BM25","PyTorch","PostgreSQL","TypeScript","React Native"]
export function events(info:Personal){return (info.awards||achievements).filter(e=>e.repo!=="concurrent-job-processor")}
export function exhibits(ch:number,info:Personal):Exhibit[]{
 switch(ch){
 case 1:return [
  {title:info.name||"Engineering portfolio",caption:person.role,detail:"I build AI tools and backend systems. I’m especially interested in what happens when search results miss the answer or a job queue fills up."},
  {title:"Applied AI",caption:"ResearchMate AI · SkillGap",detail:"I test what a model improves and what it costs. Reranking found more relevant passages in the top five, but made responses slower."},
  {title:"Software systems",caption:"GoTask · Feedants",detail:"I use worker pools and database transactions to handle competing requests, from processing jobs to reserving the last place in a competition."}]
 case 2:return all.map(p=>({title:p.name,caption:p.status,detail:p.summary}))
 case 3:return subjects.map(t=>{const m=all.filter(p=>p.stack.includes(t));return {title:t,caption:m.map(p=>p.name.split(" ")[0]).join(" · "),detail:m.length===1?m[0].summary:"Explore the skill graph to see how these "+m.length+" projects use "+t+"."}})
 case 4:return (info.experience||experience).map(e=>({title:e.name,caption:e.date,detail:e.detail}))
 case 5:return [{title:info.school||"Computer science",caption:info.years||"Artificial intelligence & machine learning",detail:info.degree||"I study how algorithms, machine learning and data systems work together."},
  {title:"Applied learning",caption:"Model evaluation",detail:"SkillGap uses cross-validation to compare classifiers. SentryLight evaluates how well a vision model distinguishes two vehicle classes."}]
 case 6:return credentials.map((c,i)=>({title:c.title,caption:c.issuer+" · "+c.date,detail:credentialTopics[i]}))
 case 7:return events(info).map(e=>({title:e.name,caption:e.repo?"Participant · "+e.date:e.date,detail:e.detail}))
 default:return [{title:info.name||"Contact",caption:person.role,detail:info.linkedin?"Have a question about a project or an internship opportunity? Connect with me on LinkedIn.":"This edition includes public project links. Personal contact details are reserved for the private preview."}]
 }
}

export function swipeDirection(dx:number,dy:number){
 if(Math.abs(dx)<50||Math.abs(dx)<1.7*Math.abs(dy))return 0
 return dx<0?1:-1
}
