import {all} from "./profile"
import * as T from "three"
import {Reflector} from "three/examples/jsm/objects/Reflector.js"
import {buildCity} from "./architecture"
import {chapters} from "./districts"
import type {Exhibit} from "./exhibits"

const tau=Math.PI*2
const accents=["","#8ddfff","#bfe8ff","#8ddfff","#c4e4ff","#a7d2ff","#a7d2ff","#95cdff","#bde9ff"]
const floorColors=["","#90afc9","#4b607c","#36506d","#93acc3","#718fa8","#a4bed4","#394f67","#879eb4"]
function surface(w:number,h:number){
 const el=document.createElement("canvas")
 el.width=w;el.height=h
 const ctx=el.getContext("2d")!
 const map=new T.CanvasTexture(el)
 map.colorSpace=T.SRGBColorSpace
 map.anisotropy=4
 return {ctx,map}
}
// A live wall display. The same records are also presented as readable HTML.
export function displayTexture(ch:number,index:number,item:Exhibit){
 const {ctx,map}=surface(1200,630)
 const accent=accents[ch],light=ch===6||ch===5
 const bg=ctx.createLinearGradient(0,0,1200,420)
 bg.addColorStop(0,light?"#f0f4f9":"#081321")
 bg.addColorStop(1,light?"#afcfe9":"#214e77")
 ctx.fillStyle=bg;ctx.fillRect(0,0,1200,630)
 ctx.strokeStyle=light?"#6aa6d8":"#ffffff47";ctx.lineWidth=2
 ctx.strokeRect(28,28,1144,574)
 ctx.fillStyle=light?"#305989":accent
 ctx.font="600 25px Arial"
 ctx.fillText(chapters[ch].room.toUpperCase(),80,104)
 ctx.textAlign="right";ctx.fillText(String(index+1).padStart(2,"0"),1120,104);ctx.textAlign="left"
 const lines:string[]=[]
 let line=""
 const size=item.title.length>37?55:76
 ctx.font="600 "+size+"px Arial"
 for(const word of item.title.split(" ")){
  const next=(line+" "+word).trim()
  if(ctx.measureText(next).width>990&&line){lines.push(line);line=word}
  else line=next
 }
 lines.push(line)
 ctx.fillStyle=light?"#102338":"#fff"
 const y=302-(lines.length-1)*size*.55
 lines.forEach((l,i)=>ctx.fillText(l,80,y+i*size*1.14,1030))
 ctx.font="32px Arial"
 ctx.fillStyle=light?"#284b72":accent
 ctx.fillText(item.caption,82,y+(lines.length-1)*size*1.14+64,1010)
 if(ch===1){
  // Engraved campus skyline with the observatory, waterfront and engineering tower.
  ctx.strokeStyle=accent;ctx.lineWidth=3
  ctx.beginPath()
  ctx.moveTo(30,542);ctx.lineTo(1170,542)
  for(const [x,w,h] of [[85,90,53],[190,50,81],[254,65,46],[339,86,63],[691,76,74],[778,58,134],[847,67,181],[926,48,153],[992,109,62]]){
   ctx.rect(x,542-h,w,h)
   for(let y=552-h;y<542;y+=13){ctx.moveTo(x,y);ctx.lineTo(x+w,y)}
  }
  ctx.moveTo(880,361);ctx.lineTo(880,328)
  ctx.rect(466,483,185,59);ctx.rect(449,501,218,9);ctx.rect(453,530,210,9)
  for(const r of [28,61]){
   ctx.moveTo(558-r,483);ctx.ellipse(558,483,r,62,0,Math.PI,tau)
  }
  ctx.stroke()
  ctx.fillStyle=accent;ctx.beginPath();ctx.arc(1035,402,39,0,tau);ctx.fill()
  return map
 }
 ctx.lineWidth=1.9;ctx.strokeStyle=light?"#3a6eac88":accent
 for(let i=0;i<28;i++){
   ctx.globalAlpha=.18+i*.018
   ctx.beginPath()
   for(let j=0;j<=150;j++){
    const x=j/150
    ctx.lineTo(30+x*1140,515+Math.sin(x*9.4+index+i*.052)*42+Math.cos(x*4+i*.095)*31)
   }
   ctx.stroke()
 }
 return map
}

function sceneSky(roof:boolean){
 const {ctx,map}=surface(1536,640)
 const g=ctx.createLinearGradient(0,0,0,640)
 ;["#132947","#475779","#82c6eb","#e6edf5","#6a5f71"].forEach((v,i)=>g.addColorStop(i/4,v))
 ctx.fillStyle=g;ctx.fillRect(0,0,1536,640)
 const sx=roof?917:756,sy=roof?313:339
 const glow=ctx.createRadialGradient(sx,sy,22,sx,sy,296)
 glow.addColorStop(0,"#f3f6fa");glow.addColorStop(.26,"#c8e8f8aa");glow.addColorStop(1,"#8ddfff00")
 ctx.fillStyle=glow;ctx.fillRect(0,0,1536,640)
 ctx.fillStyle="#f3f6fa";ctx.beginPath();ctx.arc(sx,sy,26,0,tau);ctx.fill()
 let seed=322
 const rand=()=> (seed=seed*16807%2147483647)/2147483647
 for(let i=0;i<80;i++){
  ctx.fillStyle="rgba(201,234,255,"+rand()*.23+")"
  ctx.beginPath();ctx.ellipse(rand()*1536,115+rand()*262,rand()*124,rand()*2.8,-.045,0,tau);ctx.fill()
 }
 for(let layer=0;layer<3;layer++)for(let x=0;x<1536;){
  const w=12+rand()*30,y=405+layer*32-rand()**2*112+(roof?38:0)
  ctx.fillStyle=["#5995d1","#2d5683","#243950"][layer]
  ctx.fillRect(x,y,w,640-y)
  ctx.fillRect(x+w*.17,y-6,w*.48,6)
  if(rand()>.76)ctx.fillRect(x+w*.33,y-23,1.4,20)
  ctx.fillStyle="#d0e9f850";ctx.fillRect(x+(x<sx?w*.75:0),y,w*.25,640-y)
  for(let j=x+3;j<x+w-3;j+=5)for(let k=y+5;k<640;k+=7){
   ctx.fillStyle=rand()>.76?"#ebf0f7":"#ebf0f722";ctx.fillRect(j,k,2,3.6)
  }
  x+=w+rand()*5
 }
 return map
}

export function createHall(ch:number,compact:boolean){
 const root=new T.Group(),accent=accents[ch],roof=ch===8
 const black="#081321",slate="#314e72",alloy="#799bbb",trim="#437fc7",cream="#e7edf5"
 const batches=new Map<string,{matrix:T.Matrix4;color:T.Color}[]>()
 const shape=new T.Object3D()
 let seed=100+ch
 const random=()=> (seed=seed*16807%2147483647)/2147483647
 const geometry:Record<string,T.BufferGeometry>={
  cube:new T.BoxGeometry(),glow:new T.BoxGeometry(),leg:new T.CylinderGeometry(.5,.5,1,32),
  sphere:new T.SphereGeometry(.5,14,10),leaf:new T.SphereGeometry(.5,8,6),
  ring:new T.TorusGeometry(.5,.009,6,64),orb:new T.SphereGeometry(.5,18,12)
 }
 function piece(kind:string,x:number,y:number,z:number,w:number,h:number,d:number,c:string,rx=0,ry=0,rz=0){
  shape.position.set(x,y,z);shape.scale.set(w,h,d);shape.rotation.set(rx,ry,rz);shape.updateMatrix()
  if(!batches.has(kind))batches.set(kind,[])
  batches.get(kind)!.push({matrix:shape.matrix.clone(),color:new T.Color(c)})
 }
 const box=(x:number,y:number,z:number,w:number,h:number,d:number,c:string,rot=0)=>piece("cube",x,y,z,w,h,d,c,0,rot)
 const light=(x:number,y:number,z:number,w:number,h:number,d:number,c="#f1f4f9")=>piece("glow",x,y,z,w,h,d,c)
 const cylinder=(x:number,y:number,z:number,w:number,h:number,c:string)=>piece("leg",x,y,z,w,h,w,c)
 const halo=(x:number,y:number,z:number,r:number,c:string)=>piece("ring",x,y,z,r,r,r,c,Math.PI/2)
 const pot=(x:number,z:number,s:number)=>{
  cylinder(x,.35*s,z,.81*s,.7*s,cream);cylinder(x,.702*s,z,.72*s,.06*s,black)
  for(let i=0;i<(compact?10:20);i++){
   const a=i*2.4,r=(.15+.48*random())*s
   piece("leaf",x+r*Math.sin(a),(.9+random()*.78)*s,z+r*Math.cos(a),.25*s,(.8+random())*s,.16*s,["#3d7953","#275346","#65934e"][i%3],.7*random(),a,.3*random())
  }
 }
 const pendant=(x:number,z:number,y:number,s=.32)=>{
   cylinder(x,(7+y)/2,z,.026,7-y,trim)
   cylinder(x,y+.11,z,s*.92,.19,slate)
   piece("orb",x,y-.03,z,s,s,s,"#eef2f8")
 }
 function seat(x:number,z:number,w:number,c:string){
   box(x,.23,z,w-.28,.34,.67,black)
   box(x,.51,z,w,.29,.95,c);box(x,.89,z-.4,w,.61,.2,c)
   for(const k of [-1,1])box(x+k*(w/2-.08),.69,z,.17,.48,.9,c)
 }
 function plinth(x:number,z:number,w:number,h:number,c:string){
  cylinder(x,h/2,z,w,h,c)
  cylinder(x,h,z,w+.07,.08,black)
  halo(x,h+.055,z,w-.05,accent)
  halo(x,.04,z,w+.22,accent)
 }
 const skyline=sceneSky(roof)
 const sky=new T.Mesh(new T.PlaneGeometry(110,43),new T.MeshBasicMaterial({map:skyline,fog:false}))
 sky.position.set(0,7,-40);root.add(sky)
 const material=new T.MeshStandardMaterial({vertexColors:false,roughness:.65})
 const bright=new T.MeshBasicMaterial()
 const span=ch===2?112:30
 const floor=new Reflector(new T.PlaneGeometry(span,roof?13:28),{color:floorColors[ch],textureWidth:compact?320:640,textureHeight:compact?240:390,multisample:0,clipBias:.001})
 floor.rotation.x=-Math.PI/2;floor.position.set(ch===2?36:0,0,roof?4.4:0)
 root.add(floor)
 const tile=new T.Mesh(new T.PlaneGeometry(span,roof?13:28),new T.MeshStandardMaterial({color:floorColors[ch],transparent:true,opacity:compact?.86:.73,roughness:.67}))
 tile.receiveShadow=true;tile.rotation.x=-Math.PI/2;tile.position.copy(floor.position);tile.position.y=.013
 root.add(tile)
 for(let j=-11;j<=(ch===2?62:11);j++){
  box(j*1.42,.02,roof?4.4:0,.012,.006,roof?13:28,"#6a7278")
  if(j<=11&&(!roof||j>=-1))box(ch===2?36:0,.02,j*1.42,span,.006,.012,"#6a7278")
 }
 const campus=roof?buildCity(true):null
 // A single colonnade, with ten physical exhibits spaced eight units apart.
 // The camera travels along X so the neighbouring plinths remain in view.
 const plaques:T.Mesh<T.PlaneGeometry,T.MeshBasicMaterial>[]=[]
 if(ch===2){
  box(36,4,-6,112,9,.3,"#142232")
  box(36,8,0,112,.28,26,"#0e1924")
  const titanium="#89b5d8",ivory="#f3f6fa",navy="#172737",blue="#58c1d6"
  const colors=["#eaeff6","#89e7cc","#85caff","#6cdfc3","#e7edf5","#9ae4e1","#edf1f7","#d4eaf7","#b2c9ff","#90dcfd"]
  all.forEach((project,i)=>{
   const center=i*8,ink=colors[i]
   const cube=(x:number,y:number,z:number,w:number,h:number,d:number,c=ivory,rz=0,ry=0)=>piece("cube",x+center,y,z,w,h,d,c,0,ry,rz)
   const dot=(x:number,y:number,z:number,d:number,c=ink)=>piece("sphere",x+center,y,z,d,d,d,c)
   const link=(x:number,y:number,u:number,v:number,z:number,c=titanium)=>cube((x+u)/2,(y+v)/2,z,Math.hypot(x-u,y-v),.065,.065,c,Math.atan2(v-y,u-x))
   const hoop=(x:number,y:number,z:number,w:number,c=ink)=>piece("ring",center+x,y,z,w,w,w,c)
   for(let j=-9;j<=9;j++)cube(j*.415,3.85,-5.74,.16,7.7,.24,"#273749")
   for(const side of [-1,1]){
    cube(side*3.92,4,-3.75,.24,8,.36,navy)
    light(center+side*3.79,3.9,-3.55,.036,7.8,.035,"#e6edf5")
    cube(side*3.92,7.74,0,.35,.4,23,titanium)
   }
   cube(0,3.78,-5.36,6.44,6.86,.28,"#0d2033")
   hoop(0,3.6,-5.14,5.4,"#7ebce4")
   hoop(0,3.6,-5.13,5.62,"#4783c9")
   for(let j=0;j<3;j++)halo(center,6.15+j*.32,0,3.4+j*.78,j===1?ink:ivory)
   for(const [r,h] of [[5.14,.13],[4.68,.29],[4.22,.43],[3.06,1.32]])plinth(center,0,r,h,navy)
   for(let j=0;j<40;j++){
    const a=j*Math.PI/20
    piece("cube",center+1.53*Math.cos(a),.87,1.53*Math.sin(a),.024,.8,.024,titanium)
   }
   halo(center,1.46,0,2.32,ink)
   if(i===0){
    // Paper retrieval and a magnifying lens.
    for(let k=0;k<5;k++)cube(-.32,3.39+k*.055,-.15*k,2.03,2.7,.09,k?titanium:ivory,.05*k,-.12)
    for(let k=0;k<7;k++)cube(-.53,4.28-k*.26,.17,k%3===0?.94:1.3,.055,.03,navy)
    for(let j=0;j<5;j++)hoop(.58,3.38,.46,1.34+.045*j,j===4?ink:titanium)
    cube(1.43,2.48,.47,1.22,.21,.2,titanium,-.82)
    dot(.63,3.48,.47,.32,blue)
   }else if(i===1){
    for(let j=0;j<8;j++){
     const a=j*.61
     piece("cube",center+Math.sin(a)*.96,1.92+j*.35,Math.cos(a)*.96,1.5,.17,.64,j%2?ink:ivory,0,a)
    }
    cylinder(center,3,0,.11,3.12,titanium);dot(0,4.83,0,.57,ink)
   }else if(i===2){
    for(const j of [-1,0,1]){
     cube(.26,3.34+j*1.12,0,1.05,.74,.8,j===0?ivory:ink,.04,.46)
     link(-1.56,3.34,-.22,3.34+j*1.12,0);link(.84,3.34+j*1.12,1.63,3.34,0)
     dot(.23,3.34+j*1.12,.5,.19,navy)
    }
    dot(-1.55,3.34,0,.66,titanium);dot(1.63,3.34,0,.66,titanium)
   }else if(i===3){
    for(let j=0;j<4;j++)cube(-1.25+j*.83,3.25,0,.82,2.48,.1,j%2?ivory:blue,0,j%2?.48:-.48)
    link(-1.26,2.48,-.36,3.51,.34,navy);link(-.36,3.51,.32,3,.34,navy);link(.32,3,1.01,3.72,.34,navy)
    dot(-1.26,2.48,.34,.31,titanium);dot(1.01,4.12,.34,.82,"#85ccf0");dot(1.01,4.14,.72,.26,ivory)
   }else if(i===4){
    cube(0,3.34,0,3.3,2.24,.77,titanium);cube(0,4.66,0,1.33,.42,.57,navy)
    for(let j=0;j<4;j++)piece("leg",center,3.34,.47+j*.12,2-j*.36,.23,2-j*.36,j%2?navy:ink,Math.PI/2)
    dot(.15,3.54,1,.18,ivory)
   }else if(i===5){
    cube(-.4,3.38,0,2.19,2.76,.58,blue,0,-.24)
    for(let j=0;j<6;j++)cube(-1.29,2.43+j*.38,.24,.42,.08,.18,titanium)
    for(let j=0;j<8;j++)cylinder(center+.96,1.75+j*.18,.52,1.23,.15,titanium)
    cube(-.35,3.77,.46,.93,.84,.09,ivory);cube(-.35,3.77,.52,.64,.12,.03,navy)
   }else if(i===6){
    cylinder(center,1.96,0,1.44,.3,navy);cylinder(center,2.59,0,.33,1.03,titanium)
    for(let j=0;j<13;j++)cylinder(center,3.05+j*.115,0,.62+Math.sqrt(j)*.51,.113,titanium)
    for(const s of [-1,1])hoop(s,3.82,0,1.33,ink)
    halo(center,4.52,0,2.51,ivory)
   }else if(i===7){
    for(let k=0;k<7;k++){
     const a=k*Math.PI/3,x=k<6?Math.cos(a)*1.16:0,y=3.4+(k<6?Math.sin(a)*1.16:0)
     for(let j=0;j<6;j++){
      const t=j*Math.PI/3
      cube(x+.54*Math.cos(t),y+.54*Math.sin(t),0,.66,.09,.63,titanium,t+Math.PI/2)
     }
     dot(x,y,0,k===6?.8:.3,k===6?ivory:ink)
    }
   }else if(i===8){
    for(let j=0;j<4;j++)hoop(0,3.39,0,2.88+j*.06)
    for(const s of [-1,1])cube(s*1.4,3.04,0,.57,1.29,.71,ivory,s*.09)
    link(1.33,2.64,.37,2.04,.3);dot(.27,2.04,.3,.33,titanium)
    for(let j=-2;j<=2;j++)cube(j*.31,3.39,0,.16,1.34-Math.abs(j)*.43,.21,ink)
   }else{
    link(-.82,2.1,-.82,4.66,0);link(-.82,3,.88,3.86,0);link(.88,3.86,.88,4.63,0)
    for(const [x,y] of [[-.82,2.1],[-.82,3],[-.82,4.66],[.88,3.86],[.88,4.63]]){dot(x,y,0,.6,ink);dot(x,y,.27,.24,navy)}
   }
   const {ctx,map}=surface(768,144)
   ctx.fillStyle="#102236";ctx.fillRect(0,0,768,144);ctx.strokeStyle=ink;ctx.lineWidth=5;ctx.strokeRect(3,3,762,138)
   ctx.fillStyle=ink;ctx.font="bold 48px Arial";ctx.fillText(String(i+1).padStart(2,"0"),30,89)
   ctx.fillStyle="#fff";ctx.font="bold 39px Arial";ctx.fillText(project.name,121,86,610)
   const plaque=new T.Mesh(new T.PlaneGeometry(3.08,.578),new T.MeshBasicMaterial({map}))
   plaque.position.set(center,.91,1.58);root.add(plaque);plaques.push(plaque)
  })
 }
 else if(campus){
  campus.group.position.set(1,-4.35,-11.3);campus.group.scale.setScalar(.68);campus.group.rotation.y=-.48
  root.add(campus.group)
  for(let x=-14;x<=14;x+=2)box(x,.59,-1.94,.055,1.16,.06,black)
  box(0,1.17,-1.94,29,.065,.076,trim)
  for(let i=0;i<25;i++)piece("orb",-10+i*.88,6.4-Math.sin(i*.25)*.46,-2,.118,.118,.118,"#eff3f8")
  seat(6.2,1.17,2.64,"#64a0d6");seat(-.83,.91,2.3,cream)
  plinth(3.28,1.85,1.3,.57,slate);pot(6.25,2.83,1.2);pot(1,1.13,.85)
 }else{
  const high=ch===7,night=high||ch===3
  const H=high?8.4:7
  if(!night){
   for(let i=-8;i<=8;i++)box(i*1.77,3.5,-7,.095,7,.19,black)
   for(const h of [1,5.74])box(0,h,-7,28,.11,.15,black)
  }else{
   box(0,4.3,-9,32,9,.45,black)
   for(let i=-32;i<32;i++)box(i*.44,4,-8.68,.16,8,.27,ch===3?"#1e3b5b":"#2f4158")
  }
  box(0,H+.14,1,30,.23,24,night?"#0c1b2d":cream)
  for(let x=-13;x<14;x+=night?1.54:.45){
   box(x,H-.14,0,night?.17:.14,.29,22,ch===3?"#193350":night?steelBlue:ch===6?trim:alloy)
  }
  for(let j=0;j<8;j++){
   const z=-7.3+j*2.27
   box(0,H-.28,z,28,.16,.27,night?black:slate)
   light(0,H-.38,z,27,.045,.085,night?accent:"#f2f5f9")
   for(const x of [-10.2,10.2]){
     box(x,H/2,z,.42,H,.53,night?black:cream)
     light(x-.225,3.14,z,.045,5.9,.055,accent)
   }
  }
  const frame=(x:number,y:number,z:number,w:number,h:number,c:string)=>{
   box(x,y,z,w+.42,h+.42,.34,c)
   box(x,y,z+.192,w+.14,h+.14,.08,black)
   light(x,y+h/2+.07,z+.24,w+.1,.032,.03,accent)
   light(x,y-h/2-.07,z+.24,w+.1,.032,.03,accent)
  }
  if(ch===1){
    // Atrium with suspended rings, a fluted reception desk and a glass curtain wall.
    for(let i=0;i<3;i++)halo(2.5,5.56+i*.39,-1,4.1+i*1.75,"#f0f4f9")
    for(let i=0;i<15;i++)pendant(-2.42+random()*2.7,-3+random()*3,2.75+random()*3.3,.22)
    frame(3.5,3.28,-3.4,6.2,3.25,slate)
    for(let j=0;j<19;j++)box(6.98+j*.14,3.4,-3.6,.067,6.8,.31,alloy)
    for(let i=0;i<48;i++)box(.91+i*.112,.61,-1.65,.078,1.1,.73,i%3===0?slate:alloy)
    box(3.55,1.22,-1.67,5.69,.15,.94,cream)
    light(3.55,1.13,-1.282,5.47,.053,.036)
    pot(6.85,-1.2,1.2);pot(-.15,-.32,.92);seat(7.52,1.9,2.1,"#4e8acc")
    halo(2.75,.033,0,8.2,"#edf2f8")
  }else if(ch===3){
    frame(3.5,3.28,-3.4,6.2,3.25,trim)
    for(let i=0;i<4;i++)halo(3.25,5.2+i*.33,-2,5.3+.4*i,"#ebf0f7")
    plinth(3.45,-2.74,5.4,.88,"#19324f")
    for(let i=0;i<12;i++){
     const a=tau*i/12
     const x=3.4+3.85*Math.cos(a),z=-3.9+3.25*Math.sin(a)
     plinth(x,z,.62,.66+random()*.69,black)
     if(i>5)light(x,2.6,z,.06,4.25,.06,accent)
    }
    for(let i=0;i<8;i++){
     const x=-3.7+1.88*i
     box(x,2.2,-7.42,1.62,4.4,.95,"#224164")
     for(let j=0;j<15;j++){
      box(x,.36+j*.25,-6.91,1.39,.18,.11,black)
      light(x-.5,.36+j*.25,-6.84,.15,.046,.03,j%4===0?"#aee4fb":accent)
     }
    }
  }else if(ch===4){
    frame(3.5,3.28,-3.4,6.2,3.25,black)
    for(let i=0;i<4;i++){
     const x=-1.8+i*2.61,z=.36+(i%2)*.87
     box(x,1,z,2.45,.11,1.07,alloy)
     for(const d of [-1,1])box(x+d, .48,z,.068,.96,.86,black)
     box(x,1.51,z,1.15,.64,.075,black)
     light(x,1.51,z+.04,1.07,.56,.01,i%2?accent:"#85cdf0")
     box(x,1.17,z,.088,.23,.1,black);seat(x+.29,z+.97,.8,"#3b596c")
     pendant(x,z-.3,4.95,.5)
    }
    pot(.15,-2,1.35);pot(7.91,-2,1.5)
  }else if(ch===5){
    box(0,3.5,-5,27,7,.26,slate);frame(3.5,3.28,-3.4,6.2,3.25,alloy)
    for(const x of [-4,-1.3,8.3,11]){
      for(let i=0;i<7;i++){
       box(x,.26+i*.84,-3.9,2.7,.087,.88,alloy)
       for(let j=0;j<14;j++){
        const h=.34+random()*.37
        box(x-1.15+j*.173,.3+i*.84+h/2,-3.96,.154,h,.54,[slate,"#3b5b6d","#437fc7",cream,"#273b41"][Math.floor(random()*5)])
       }
      }
      pendant(x,-1,4.94,.52)
    }
    for(let j=0;j<3;j++)for(let i=0;i<5;i++){
     const x=-3.6+i*2.92,z=1+j*1.78
     box(x,.94+j*.1,z,2.54,.105,.62,alloy);box(x,.52,z,2.4,.86,.11,slate)
     seat(x,z+.72,2.05,"#36669e")
    }
    box(1.42,.81,-1.39,1.15,1.59,.7,slate);box(1.42,1.64,-1.39,1.36,.12,.78,cream)
  }else if(ch===6){
    box(0,3.4,-4.12,24,7,.55,"#15514d")
    for(let i=-38;i<45;i++)box(i*.28,3.5,-3.76,.083,7,.21,"#27665e")
    frame(3.5,3.28,-3.4,6.2,3.25,trim)
    for(const x of [-3.56,-.48,7.53,10.94]){
     cylinder(x,3.29,-2.35,.57,6.66,cream)
     for(const y of [.13,.38,6.46])cylinder(x,y,-2.35,.8,.21,trim)
     pendant(x-.65,-1.22,4.74,.32)
    }
    for(let i=0;i<4;i++){
     const x=.32+i*1.95
     cylinder(x,.57,-1.33,.059,1.07,trim)
     cylinder(x,.09,-1.33,.42,.12,black)
     piece("sphere",x,1.11,-1.33,.156,.156,.156,trim)
     if(i<3)for(let k=0;k<14;k++)box(x+k*.14,1.06-Math.sin(k*Math.PI/14)*.27,-1.33,.17,.055,.064,"#214062")
    }
    seat(3.5,2,2.98,"#74b0dc")
  }else{
    frame(3.5,3.28,-3.4,6.2,3.25,black)
    for(const d of [-1,1])for(let i=0;i<6;i++){
     const x=3.46+d*(4.3+i*.83)
     box(x,.27+i*.38,-1,.88,.48+i*.76,12,"#11243b")
     light(x,.55+i*.76,-1,.83,.038,12,accent)
     for(let j=0;j<11;j++)box(x,.78+i*.76,-5.7+j*.92,.65,.38,.73,j%3===0?"#6fabda":"#1f3d5e")
    }
    for(let i=0;i<3;i++)plinth(3.53,-1.79,6.4-i*.54,.22+i*.16,"#12263e")
    for(let i=0;i<12;i++)light(3.5,5.75+i*.15,-3.5+i*.52,8.27,.032,.09,i%2?"#edf2f8":accent)
   }
 }
 const meshes:T.InstancedMesh[]=[]
 batches.forEach((entries,kind)=>{
  const mesh=new T.InstancedMesh(geometry[kind],["ring","glow","orb"].includes(kind)?bright:material,entries.length)
  entries.forEach(({matrix,color},i)=>{mesh.setMatrixAt(i,matrix);mesh.setColorAt(i,color)})
  mesh.castShadow=mesh.material===material;mesh.receiveShadow=true
  meshes.push(mesh);root.add(mesh)
 })
 return {root,dispose(){
  meshes.forEach(m=>m.dispose());Object.values(geometry).forEach(g=>g.dispose())
  for(const p of plaques){p.geometry.dispose();p.material.map?.dispose();p.material.dispose()}
  campus?.release();sky.geometry.dispose();sky.material.dispose();skyline.dispose()
  material.dispose();bright.dispose();floor.dispose();floor.geometry.dispose();tile.material.dispose();tile.geometry.dispose()
 }}
}
const steelBlue="#3a4e65"
