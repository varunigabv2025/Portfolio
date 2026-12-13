export const districts = [
  {title:"AI Research Laboratory",label:"AI Research",x:0,z:0,h:4.1,projects:[0,1,7,9]},
  {title:"Software Engineering Tower",label:"Engineering",x:0,z:-8,h:9.45,projects:[2]},
  {title:"Application Innovation Hub",label:"Applications",x:-8,z:0,h:4.4,projects:[5,6]},
  {title:"Smart Mobility Centre",label:"Mobility",x:8,z:0,h:2.9,projects:[3,4]},
  {title:"University Campus",label:"Campus",x:-8,z:-8,h:4.8,projects:[]},
  {title:"Professional Experience Centre",label:"Experience",x:8,z:-8,h:5.5,projects:[8]},
  {title:"Achievement Gallery",label:"Achievements",x:-8,z:8.8,h:2.7,projects:[]},
  {title:"Communication Centre",label:"Contact",x:3,z:8.8,h:5,projects:[]}
]
export const paths = [
  {label:"FastAPI",from:0,to:3},
  {label:"HTTP APIs",from:1,to:2},
  {label:"Computer vision",from:3,to:0}
]
export const clampZoom=(n:number)=>Math.max(.78,Math.min(n,2.25))
export type CameraView={angle:number;zoom:number;active:number}
export const startView:CameraView={angle:.54,zoom:1,active:-1}
export type Personal = {
 name?:string;school?:string;degree?:string;github?:string;linkedin?:string;resume?:string;
 experience?:{date:string;name:string;detail:string;repo:string}[];
 awards?:{date:string;name:string;detail:string;repo:string}[]
}
declare global { interface Window { portfolioReview?:Personal } }
export function privateReview():Personal{
 return typeof window==="undefined"?{}:window.portfolioReview||{}
}
