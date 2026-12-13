import {ArrowDown,ArrowUpRight,ArrowUp,Braces,Database,BrainCircuit} from "lucide-react"
import Navigation,{Logo} from "../components/Navigation"
import Core from "../components/Core"
import Exhibition from "../components/Exhibition"
import Skills from "../components/Skills"
import {person,experience,achievements,source,credentials} from "../lib/profile"
function Title({n,children}:{n:string;children:string}){return <h2><small className="mono">{n} /</small> {children}</h2>}
function Timeline({items}:{items:typeof experience}){return <div className="timeline">{items.map((e,i)=><details key={e.name} open={i===0}>
 <summary><span className="mono">{e.date}</span><b>{e.name}</b></summary>
 <div><p>{e.detail}</p>{e.repo&&<a href={source(e)}>Project source ↗</a>}</div>
 </details>)}</div>}
export default function Home(){
 const schema={"@context":"https://schema.org","@type":"WebSite",name:"NEXUS",description:person.intro}
 return <>
 <script type="application/ld+json" dangerouslySetInnerHTML={{__html:JSON.stringify(schema)}}/>
 <a className="skip" href="#projects">Skip to projects</a>
 <Navigation/>
 <main id="home">
 <section className="hero wrap">
   <div className="intro">
   <div className="identity"><i/> {person.role}</div>
   <h1>Engineering<br/><em>intelligence.</em><br/>Building systems<br/>that matter.</h1>
   <p>{person.intro}</p>
   <div className="actions"><a className="primary" href="#projects">View projects <ArrowDown size={18}/></a>
   <a className="secondary" href="#skills">Explore skills <ArrowUpRight size={17}/></a></div>
   </div>
   <Core/>
 </section>
 <div className="wrap sections">
 <section id="projects"><Title n="01">Selected projects</Title><Exhibition/></section>
 <section id="about"><Title n="02">About me</Title>
 <div className="about"><h3>I like finding out where a system <em>breaks down.</em></h3><div><p>What does a search model miss? What happens to a job when the queue fills up? Those questions shape the way I build and test software.</p><p>My work spans research tools, accessible routing and backend services. I use evaluation results to decide when extra complexity earns its place.</p>
 <a href="#experience">Engineering experience <ArrowDown size={16}/></a></div></div></section>
 <section id="skills"><Title n="03">Skills in practice</Title><p>Choose a skill to see the projects and concepts behind it.</p><Skills/></section>
 <section id="experience"><Title n="04">Experience</Title><Timeline items={experience}/></section>
 <section id="achievements"><Title n="05">Achievements & milestones</Title><Timeline items={achievements}/></section>
 <section id="certifications"><Title n="06">Certifications</Title>
 <div className="credentials">{credentials.map((c,i)=>{const Icon=[BrainCircuit,Braces,Database][i];return <article key={c.title}><Icon aria-hidden="true" size={36}/><span className="mono">{c.date}</span><h3>{c.title}</h3>{c.url?<a href={c.url}>{c.issuer} <ArrowUpRight size={15}/></a>:<span>{c.issuer}</span>}</article>})}</div></section>
 </div></main>
 <footer className="wrap bar"><Logo/><span>The Intersection of Intelligence &amp; Engineering</span><a href="#home">Back to top <ArrowUp size={16}/></a></footer></>
}
