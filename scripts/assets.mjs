import {mkdir} from "node:fs/promises"
import sharp from "sharp"
import {network} from "../lib/network.ts"

await mkdir("public",{recursive:true})
const {points,edges,sizes,colors}=network()
const x=i=>Math.round(520+points[i*3]*460)
const y=i=>Math.round(520-points[i*3+1]*460)
const color=i=>"rgb("+colors.slice(i*3,i*3+3).map(t=>Math.round(Math.sqrt(t)*255)).join(",")+")"
let lines="",nodes=""
for(let k=0;k<edges.length;k+=2){
  const a=edges[k], b=edges[k+1]
  lines+='<path stroke="'+color(a)+'" d="M'+x(a)+' '+y(a)+'L'+x(b)+' '+y(b)+'"/>'
}
sizes.forEach((r,i)=>{
  const circle=(radius,fill,opacity)=>'<circle cx="'+x(i)+'" cy="'+y(i)+'" r="'+radius+'" fill="'+fill+'" opacity="'+opacity+'"/>'
  if(r>4)nodes+=circle(r*1.9,color(i),.12)+circle(r*.96,color(i),.38)
  nodes+=circle(r*.58,color(i),.95)+circle(r*.31,"white",.9)
})
const svg=Buffer.from('<svg xmlns="http://www.w3.org/2000/svg" width="1040" height="1040"><g stroke-opacity=".26">'+lines+'</g>'+nodes+'</svg>')
await sharp(svg).resize(880).webp({quality:86,alphaQuality:65}).toFile('public/core.webp')
const title=Buffer.from('<svg width="1200" height="630" xmlns="http://www.w3.org/2000/svg"><rect width="1200" height="630" fill="#060811"/><g font-family="sans-serif"><text x="72" y="142" fill="#72efff" font-size="28" letter-spacing="6">NEXUS</text><text x="70" y="300" fill="#fff" font-size="80" font-weight="bold">Engineering</text><text x="70" y="389" font-size="80" font-weight="bold" fill="#b7a5ff">intelligence.</text><text x="72" y="496" fill="#dce2ef" font-size="28">Applied AI · Search · Backend systems</text></g></svg>')
await sharp(title).composite([{input:await sharp(svg).resize(620).png().toBuffer(),left:580,top:0}]).png({palette:true}).toFile('public/preview.png')
