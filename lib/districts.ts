export const chapters = [
 {slug:"home",label:"Home",room:"Campus arrival",building:-1},
 {slug:"about",label:"About Me",room:"Welcome lobby",building:0},
 {slug:"projects",label:"Projects",room:"Engineering exhibition",building:1},
 {slug:"skills",label:"Skills",room:"Technology lab",building:2},
 {slug:"experience",label:"Experience",room:"Professional workspace",building:5},
 {slug:"education",label:"Education",room:"University library",building:4},
 {slug:"certifications",label:"Certifications",room:"Achievement gallery",building:6},
 {slug:"hackathons",label:"Hackathons",room:"Innovation arena",building:3},
 {slug:"contact",label:"Contact",room:"Rooftop lounge",building:7}
]
export const chapterFor=(id:number)=>chapters.findIndex(c=>c.building===id)
export const districts = [
  {x:0,z:0,h:4.1,door:2.19},
  {x:0,z:-8,h:9.45,door:1.72},
  {x:-8,z:0,h:4.4,door:1.72},
  {x:8,z:0,h:2.9,door:2.62},
  {x:-8,z:-8,h:4.8,door:1.25},
  {x:8,z:-8,h:5.5,door:1.79},
  {x:-8,z:8.8,h:2.7,door:1.59},
  {x:3,z:8.8,h:5,door:1.49}
].map((geometry,i)=>{
 const item=chapters[chapterFor(i)]
 return {...geometry,title:item.room,label:item.label}
})
export const paths = [
  {label:"FastAPI",from:0,to:3},
  {label:"HTTP APIs",from:1,to:2},
  {label:"Computer vision",from:3,to:0}
]
export const clampZoom=(n:number)=>Math.max(.78,Math.min(n,2.25))
export type CameraView={angle:number;zoom:number;active:number}
export const startView:CameraView={angle:.54,zoom:1,active:-1}
export const campusPitch={desktop:.615,phone:.695}
// Project each roof onto the starting camera's right and down axes, in world
// units. CSS supplies the responsive scale before the WebGL bundle arrives.
export const roofOffsets=districts.map(({x,z,h})=>{
 const sin=Math.sin(startView.angle),cos=Math.cos(startView.angle)
 const down=(pitch:number)=>Number(((sin*x+cos*z)*Math.sin(pitch)-h*Math.cos(pitch)).toFixed(6))
 return {"--roof-x":Number((cos*x-sin*z).toFixed(6)),"--roof-y":down(campusPitch.desktop),"--phone-y":down(campusPitch.phone)}
})
export type Personal = {
 phone?:string;email?:string;
 years?:string;name?:string;school?:string;degree?:string;github?:string;linkedin?:string;resume?:string;
 experience?:{date:string;name:string;detail:string;repo:string}[];
 awards?:{date:string;name:string;detail:string;repo:string}[]
}
declare global { interface Window { portfolioReview?:Personal } }
export function privateReview():Personal{
 return typeof window==="undefined"?{}:window.portfolioReview||{}
}
