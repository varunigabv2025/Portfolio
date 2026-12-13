import * as T from "three"
import {Reflector} from "three/examples/jsm/objects/Reflector.js"
import {buildCity} from "./architecture"
import {chapters} from "./districts"
import type {Exhibit} from "./exhibits"

const tau=Math.PI*2
const accents=["","#98e2fd","#ffb460","#57f4c7","#b9d8ff","#f9c98e","#ffda8b","#ff7e58","#fbbea1"]
const floorColors=["","#adbabb","#576175","#3b5861","#baa38d","#9b6952","#ddb583","#48526c","#be926f"]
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
 bg.addColorStop(0,light?"#f6edd9":"#081326")
 bg.addColorStop(1,["","#19527c","#523425","#0f585b","#284b72","#d4b999","#efe1bd","#7e2c41"][ch])
 ctx.fillStyle=bg;ctx.fillRect(0,0,1200,630)
 ctx.strokeStyle=light?"#aa7944":"#ffffff47";ctx.lineWidth=2
 ctx.strokeRect(28,28,1144,574)
 ctx.fillStyle=light?"#74502a":accent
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
 ctx.fillStyle=light?"#33231d":"#fff"
 const y=302-(lines.length-1)*size*.55
 lines.forEach((l,i)=>ctx.fillText(l,80,y+i*size*1.14,1030))
 ctx.font="32px Arial"
 ctx.fillStyle=light?"#6a4827":accent
 ctx.fillText(item.caption,82,y+(lines.length-1)*size*1.14+64,1010)
 ctx.lineWidth=1.9;ctx.strokeStyle=light?"#92502188":accent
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

function sceneSky(sunset:boolean){
 const {ctx,map}=surface(1536,640)
 const g=ctx.createLinearGradient(0,0,0,640)
 ;(sunset?["#6d91c6","#e7acac","#ffdfaa","#95a3b5"]:["#648cb4","#bcdff0","#f9e6cf","#98b8c3"]).forEach((c,i)=>g.addColorStop(i/3,c))
 ctx.fillStyle=g;ctx.fillRect(0,0,1536,640)
 ctx.fillStyle="#fff8cf";ctx.beginPath();ctx.arc(954,325,35,0,tau);ctx.fill()
 let n=332
 const r=()=> (n=n*16807%2147483647)/2147483647
 for(let layer=0;layer<3;layer++)for(let x=0;x<1536;){
  const w=9+r()*42,h=80+r()*136+34*layer
  ctx.fillStyle=["#acb6c7","#8093a9","#59748a"][layer]
  ctx.fillRect(x,640-h+layer*28,w,h)
  for(let j=x+3;j<x+w-3;j+=6)for(let k=650-h+layer*28;k<640;k+=9){
   ctx.fillStyle=r()>.79?"#ffdda8":"#bdd5de99";ctx.fillRect(j,k,3,5)
  }
  x+=w+3
 }
 return map
}

export function createHall(ch:number,compact:boolean){
 const root=new T.Group(),accent=accents[ch],roof=ch===8
 const black="#172231",walnut="#8b5136",oak="#cd9463",gold="#cc9455",cream="#efe4d1"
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
 const light=(x:number,y:number,z:number,w:number,h:number,d:number,c="#ffebbe")=>piece("glow",x,y,z,w,h,d,c)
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
   cylinder(x,(7+y)/2,z,.026,7-y,gold)
   cylinder(x,y+.11,z,s*.92,.19,walnut)
   piece("orb",x,y-.03,z,s,s,s,"#ffe3ac")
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
 const floor=new Reflector(new T.PlaneGeometry(30,roof?13:28),{color:floorColors[ch],textureWidth:compact?320:640,textureHeight:compact?240:390,multisample:0,clipBias:.001})
 floor.rotation.x=-Math.PI/2;floor.position.set(0,0,roof?4.4:0)
 root.add(floor)
 const tile=new T.Mesh(new T.PlaneGeometry(30,roof?13:28),new T.MeshStandardMaterial({color:floorColors[ch],transparent:true,opacity:compact?.86:.73,roughness:.67}))
 tile.receiveShadow=true;tile.rotation.x=-Math.PI/2;tile.position.copy(floor.position);tile.position.y=.013
 root.add(tile)
 for(let j=-11;j<=11;j++){
  box(j*1.42,.02,roof?4.4:0,.012,.006,roof?13:28,"#6a7278")
  if(!roof||j>=-1)box(0,.02,j*1.42,30,.006,.012,"#6a7278")
 }
 const campus=roof?buildCity(true):null
 if(campus){
  campus.group.position.set(1,-4.7,-11.3);campus.group.scale.setScalar(.68);campus.group.rotation.y=-.48
  root.add(campus.group)
  for(let x=-14;x<=14;x+=2)box(x,.59,-1.94,.055,1.16,.06,black)
  box(0,1.17,-1.94,29,.065,.076,gold)
  for(let i=0;i<25;i++)piece("orb",-10+i*.88,6.4-Math.sin(i*.25)*.46,-2,.118,.118,.118,"#ffe8b3")
  seat(6.2,1.17,2.64,"#b26949");seat(-.83,.91,2.3,cream)
  plinth(3.28,1.85,1.3,.57,walnut);pot(6.25,2.83,1.2);pot(1,1.13,.85)
 }else{
  const high=ch===7||ch===2,night=high||ch===3
  const H=high?8.4:7
  if(!night){
   for(let i=-8;i<=8;i++)box(i*1.77,3.5,-7,.095,7,.19,black)
   for(const h of [1,5.74])box(0,h,-7,28,.11,.15,black)
  }else{
   box(0,4.3,-9,32,9,.45,black)
   for(let i=-32;i<32;i++)box(i*.44,4,-8.68,.16,8,.27,"#2f4158")
  }
  box(0,H+.14,1,30,.23,24,night?"#15202c":cream)
  for(let x=-13;x<14;x+=night?1.54:.45){
   box(x,H-.14,0,night?.17:.14,.29,22,night?steelBlue:ch===6?gold:oak)
  }
  for(let j=0;j<8;j++){
   const z=-7.3+j*2.27
   box(0,H-.28,z,28,.16,.27,night?black:walnut)
   light(0,H-.38,z,27,.045,.085,night?accent:"#ffedc8")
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
    for(let i=0;i<3;i++)halo(2.5,5.56+i*.39,-1,4.1+i*1.75,"#ffeda9")
    for(let i=0;i<15;i++)pendant(-2.42+random()*2.7,-3+random()*3,2.75+random()*3.3,.22)
    frame(3.5,3.28,-3.4,6.2,3.25,walnut)
    for(let j=0;j<19;j++)box(6.98+j*.14,3.4,-3.6,.067,6.8,.31,oak)
    for(let i=0;i<48;i++)box(.91+i*.112,.61,-1.65,.078,1.1,.73,i%3===0?walnut:oak)
    box(3.55,1.22,-1.67,5.69,.15,.94,cream)
    light(3.55,1.13,-1.282,5.47,.053,.036)
    pot(6.85,-1.2,1.2);pot(-.15,-.32,.92);seat(7.52,1.9,2.1,"#9d6241")
    halo(2.75,.033,0,8.2,"#ffe0ab")
  }else if(ch===2){
    // Long exhibition nave with trusses, projection screen and tiered exhibit turntable.
    frame(3.5,3.28,-3.4,6.2,3.25,black)
    for(let i=0;i<4;i++){
      const z=-6.8+i*3.42
      for(const x of [-3.42,9.3]){
       box(x,3.8,z,.6,7.61,.69,"#3a4c66");light(x,3.8,z+.38,.079,7.61,.06,accent)
      }
      box(2.94,7.24,z,13,.63,.68,black);light(2.94,6.89,z,12.64,.076,.14,accent)
    }
    for(let i=0;i<4;i++)plinth(3.39,-2.19,7.74-i*.74,.12+i*.14,"#28374d")
    for(const x of [-1.23,7.42]){
     plinth(x,-1,.98,.89,black)
     for(let i=0;i<4;i++)piece("ring",x,1.79,-1,.86,.86,.86,accent,.51,i*.76)
    }
    for(let j=0;j<3;j++)halo(3.4,5.72+.24*j,-2,5.4+j*.87,"#c2eaff")
    for(let x=-6;x<=9;x+=3)light(x,.05,2.9,.031,.012,7.3,accent)
  }else if(ch===3){
    for(let i=0;i<4;i++)halo(3.25,5.2+i*.33,-2,5.3+.4*i,"#81f4e6")
    plinth(3.45,-2.74,5.4,.88,"#203740")
    for(let i=0;i<12;i++){
     const a=tau*i/12
     const x=3.4+3.85*Math.cos(a),z=-3.9+3.25*Math.sin(a)
     plinth(x,z,.62,.66+random()*.69,black)
     if(i>5)light(x,2.6,z,.06,4.25,.06,accent)
    }
    for(let i=0;i<8;i++){
     const x=-3.7+1.88*i
     box(x,2.2,-7.42,1.62,4.4,.95,"#324558")
     for(let j=0;j<15;j++){
      box(x,.36+j*.25,-6.91,1.39,.18,.11,black)
      light(x-.5,.36+j*.25,-6.84,.15,.046,.03,j%4===0?"#ffa15b":accent)
     }
    }
  }else if(ch===4){
    frame(3.5,3.28,-3.4,6.2,3.25,black)
    for(let i=0;i<4;i++){
     const x=-1.8+i*2.61,z=.36+(i%2)*.87
     box(x,1,z,2.45,.11,1.07,oak)
     for(const d of [-1,1])box(x+d, .48,z,.068,.96,.86,black)
     box(x,1.51,z,1.15,.64,.075,black)
     light(x,1.51,z+.04,1.07,.56,.01,i%2?accent:"#789cc2")
     box(x,1.17,z,.088,.23,.1,black);seat(x+.29,z+.97,.8,"#3b596c")
     pendant(x,z-.3,4.95,.5)
    }
    pot(.15,-2,1.35);pot(7.91,-2,1.5)
  }else if(ch===5){
    box(0,3.5,-5,27,7,.26,walnut);frame(3.5,3.28,-3.4,6.2,3.25,oak)
    for(const x of [-4,-1.3,8.3,11]){
      for(let i=0;i<7;i++){
       box(x,.26+i*.84,-3.9,2.7,.087,.88,oak)
       for(let j=0;j<14;j++){
        const h=.34+random()*.37
        box(x-1.15+j*.173,.3+i*.84+h/2,-3.96,.154,h,.54,[walnut,"#3b5b6d","#985847",cream,"#273b41"][Math.floor(random()*5)])
       }
      }
      pendant(x,-1,4.94,.52)
    }
    for(let j=0;j<3;j++)for(let i=0;i<5;i++){
     const x=-3.6+i*2.92,z=1+j*1.78
     box(x,.94+j*.1,z,2.54,.105,.62,oak);box(x,.52,z,2.4,.86,.11,walnut)
     seat(x,z+.72,2.05,"#80513b")
    }
    box(1.42,.81,-1.39,1.15,1.59,.7,walnut);box(1.42,1.64,-1.39,1.36,.12,.78,cream)
  }else if(ch===6){
    box(0,3.4,-4.12,24,7,.55,"#15514d")
    for(let i=-38;i<45;i++)box(i*.28,3.5,-3.76,.083,7,.21,"#27665e")
    frame(3.5,3.28,-3.4,6.2,3.25,gold)
    for(const x of [-3.56,-.48,7.53,10.94]){
     cylinder(x,3.29,-2.35,.57,6.66,cream)
     for(const y of [.13,.38,6.46])cylinder(x,y,-2.35,.8,.21,gold)
     pendant(x-.65,-1.22,4.74,.32)
    }
    for(let i=0;i<4;i++){
     const x=.32+i*1.95
     cylinder(x,.57,-1.33,.059,1.07,gold)
     cylinder(x,.09,-1.33,.42,.12,black)
     piece("sphere",x,1.11,-1.33,.156,.156,.156,gold)
     if(i<3)for(let k=0;k<14;k++)box(x+k*.14,1.06-Math.sin(k*Math.PI/14)*.27,-1.33,.17,.055,.064,"#782422")
    }
    seat(3.5,2,2.98,"#ba744f")
  }else{
    frame(3.5,3.28,-3.4,6.2,3.25,black)
    for(const d of [-1,1])for(let i=0;i<6;i++){
     const x=3.46+d*(4.3+i*.83)
     box(x,.27+i*.38,-1,.88,.48+i*.76,12,"#273349")
     light(x,.55+i*.76,-1,.83,.038,12,accent)
     for(let j=0;j<11;j++)box(x,.78+i*.76,-5.7+j*.92,.65,.38,.73,j%3===0?"#c96047":"#652843")
    }
    for(let i=0;i<3;i++)plinth(3.53,-1.79,6.4-i*.54,.22+i*.16,"#2d3551")
    for(let i=0;i<12;i++)light(3.5,5.75+i*.15,-3.5+i*.52,8.27,.032,.09,i%2?"#97e1ff":accent)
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
  campus?.release();sky.geometry.dispose();sky.material.dispose();skyline.dispose()
  material.dispose();bright.dispose();floor.dispose();floor.geometry.dispose();tile.material.dispose();tile.geometry.dispose()
 }}
}
const steelBlue="#3a4e65"
