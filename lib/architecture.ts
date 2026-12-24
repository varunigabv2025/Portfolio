import * as T from "three"
import {districts,paths} from "./districts"

const stone="#e7edf5",white="#f7faf6",steel="#475978",bronze="#437fc7",aqua="#80d9ef",dark="#253750"
const tau=Math.PI*2

// A single procedural atlas gives each curtain wall panes, mullions, reflections and lit offices.
function facade(short:boolean){
 const c=document.createElement("canvas")
 c.width=384;c.height=512
 const ctx=c.getContext("2d")!
 const gradient=ctx.createLinearGradient(0,0,90,510)
 ;["#94e0fe","#43637c","#426681","#152e48","#264962","#152437"].forEach((v,i)=>gradient.addColorStop(i/5,v))
 ctx.fillStyle=gradient;ctx.fillRect(0,0,384,512)
 let seed=54
 const random=()=> (seed=seed*16807%2147483647)/2147483647
 const w=short?24:32,h=short?64:24
 for(let x=0;x<c.width;x+=w){
  for(let y=0;y<c.height;y+=h){
   ctx.fillStyle=random()<.26?["#dfecf6","#eff3f8","#a6e3fc"][Math.floor(random()*3)]:"rgba(2,26,60,"+random()*.44+")"
   ctx.fillRect(x,y,w,h)
   ctx.fillStyle="#243c55";ctx.fillRect(x,y+h-3,w,3)
   ctx.fillStyle="#cbdeee";ctx.fillRect(x,y,1.8,h)
   ctx.fillStyle="rgba(240,248,255,.32)";ctx.fillRect(x,y,w,1.5)
  }
 }
 ctx.fillStyle="#ecfcff21";ctx.beginPath();ctx.moveTo(0,0);ctx.lineTo(268,0);ctx.lineTo(65,512);ctx.lineTo(0,512);ctx.fill()
 const map=new T.CanvasTexture(c);map.colorSpace=T.SRGBColorSpace;map.anisotropy=4
 return map
}

// A single static reflection map keeps ripples fixed to the water while orbiting.
function harbour(small:boolean){
 const c=document.createElement("canvas")
 const size=small?1024:2048
 c.width=c.height=size
 const ctx=c.getContext("2d")!
 ctx.scale(size/2048,size/2048)
 const water=ctx.createLinearGradient(730,1430,1000,620)
 ;["#0c283e","#17415a","#286478","#619099","#bae6fa"].forEach((v,i)=>water.addColorStop(i/4,v))
 ctx.fillStyle=water;ctx.fillRect(0,0,2048,2048)
 ctx.translate(1024,1024);ctx.rotate(-.54)
 const glow=ctx.createRadialGradient(290,-275,0,290,-275,580)
 glow.addColorStop(0,"#eef2f8");glow.addColorStop(.4,"#c0e7f9b3");glow.addColorStop(1,"#8ddefe00")
 ctx.fillStyle=glow;ctx.fillRect(-930,-930,1860,1860)
 let seed=832
 const rand=()=> (seed=seed*16807%2147483647)/2147483647
 for(let i=0;i<(small?8500:16500);i++){
  const x=rand()*970-440,y=rand()*880-440
  const lit=Math.abs(x-270)<rand()*132
  ctx.globalAlpha=lit?rand()*.74:rand()*.26
  ctx.fillStyle=lit?"#ecf1f7":rand()<.5?"#9cd0db":"#0a293f"
  ctx.fillRect(x,y,rand()*12+1,rand()*1.3+.65)
 }
 const map=new T.CanvasTexture(c);map.colorSpace=T.SRGBColorSpace;map.anisotropy=4
 const sea=new T.Mesh(new T.PlaneGeometry(120,120),new T.MeshBasicMaterial({map}))
 sea.rotation.x=-Math.PI/2;sea.position.y=-.78
 return sea
}

export function buildCity(small:boolean){
 const group=new T.Group()
 const water=harbour(small)
 group.add(water)
 const batches=new Map<string,{mat:T.Matrix4;color:T.Color;district:number}[]>()
 let seed=6463,owner=-1,X=0,Z=0
 const rand=()=> (seed=seed*16807%2147483647)/2147483647
 const transform=new T.Object3D()
 function put(kind:string,x:number,y:number,z:number,w:number,h:number,d:number,color:string,yaw=0,roll=0,pitch=0){
   transform.position.set(x+X,y,z+Z);transform.scale.set(w,h,d)
   transform.rotation.set(pitch,yaw,roll,"YXZ");transform.updateMatrix()
   if(!batches.has(kind))batches.set(kind,[])
   batches.get(kind)!.push({mat:transform.matrix.clone(),color:new T.Color(color),district:owner})
 }
 const box=(x:number,y:number,z:number,w:number,h:number,d:number,c:string,r=0)=>put("box",x,y,z,w,h,d,c,r)
 const disc=(x:number,y:number,z:number,r:number,h:number,c:string)=>put("round",x,y,z,2*r,h,2*r,c)
 const glass=(x:number,y:number,z:number,w:number,h:number,d:number,c="#ffffff",r=0)=>put(h>4?"tower":"glass",x,y,z,w,h,d,c,r)
 function tree(x:number,z:number,s=1){
  const h=(.45+rand()*.56)*s
  disc(x,h*.31,z,.046,h*.64,"#2e5683")
  const color=["#378370","#49845d","#6d9a65","#82a866","#396e68","#81c4ea","#638749"][Math.floor(rand()*7)]
  put("leaf",x,h*.83,z,h*.76,h,h*.75,color,rand()*4)
  if(!small)put("leaf",x+h*.18,h*.93,z+h*.1,h*.53,h*.68,h*.58,color)
 }
 function street(x:number,z:number,length:number,r:number){
  box(x,-.015,z,length,.06,1.35,"#718093",r)
  for(const side of [-1,1])box(x+Math.sin(r)*.59*side,.025,z+Math.cos(r)*.59*side,length,.01,.027,white,r)
  const along=(v:number,l:number,b:number,h:number,c:string,s=0)=>box(x+Math.cos(r)*v+Math.sin(r)*s,.026+h/2,z-Math.sin(r)*v+Math.cos(r)*s,l,h,b,c,r)
  for(let i=-length/2+.25;i<length/2;i+=.67){
    along(i,.31,.028,.008,white)
    if(rand()<.15){
     const side=rand()>.5?.31:-.31
     along(i,.39,.17,.1,[white,white,steel,bronze,dark,"#9ee2fd"][Math.floor(rand()*6)],side)
     along(i,.23,.16,.16,"#a6c3cc",side)
    }
  }
 }
 function base(x:number,z:number,w:number,d:number){
  box(x,-.46,z,w,.78,d,"#688194")
  box(x,-.075,z,w+.05,.12,d+.05,"#8ad9fa")
 }
 base(0,-4.25,24,16)
 base(-1.6,9.1,20.8,5.8)
 base(17,-1,6.5,26);base(-17,-1,6.5,26)
 base(0,-19,43,9)
 for(const x of [-4,4])street(x,-4.2,16,Math.PI/2)
 street(0,-4,24,0)
 for(const x of [-4,4]){
  for(const offset of [-1,1])for(let k=-3;k<4;k++){
    box(x+offset,.039,-4+k*.16,.37,.012,.071,white)
    box(x+k*.16,.039,-4+offset,.071,.012,.37,white)
  }
  // Two waterfront bridges with concrete piers, a steel deck and cable stays.
  street(x,7.6,7.85,Math.PI/2)
  box(x,-.103,5,1.5,.17,3,steel)
  for(const offset of [-.704,.704]){
   const u=x+offset
   box(u,.13,5,.057,.12,3.4,stone)
   box(u,.46,4.2,.095,2.32,.1,white)
   for(let j=1;j<8;j++){
    const dz=j*.326,dy=1.5-j*.058
    put("box",u,.13+dy/2,4.2+dz/2,.022,Math.hypot(dz,dy),.022,white,0,0,-Math.atan2(dz,dy))
   }
  }
 }
 for(const z of [-12,3.6,6.36,11.8])box(z>5?-1.6:0,.03,z,z>5?20.9:24,.12,.11,white)
 for(let i=0;i<55;i++){
  const x=-11.6+i*.427
  if(Math.abs(Math.abs(x)-4)<1)continue
  if(i%2===0){tree(x,3.18,.67);if(x<8.63)tree(x,6.72,.62)}
  if(i%5===0){disc(x,.37,3.48,.023,.7,steel);put("lamp",x,.73,3.48,.095,.12,.095,"#f1f5f9")}
 }
 // Water ripples, marina pontoons and boats.
 for(let i=0;i<5;i++){
  const x=-9.3+i*1.18
  box(x,-.59,12.73,.25,.34,1.97,"#7ebde4")
  put("leaf",x+.52,-.53,12.77,.55,.38,1.26,white)
  box(x+.52,-.37,12.73,.31,.23,.62,steel);box(x+.52,-.225,12.73,.34,.08,.67,white)
 }
 // Distant city blocks become progressively paler at the waterfront.
 for(let j=0;j<3;j++)for(let k=-5;k<=5;k++){
  const xx=j===0?k*3.6:(j===1?-17:17)+(rand()-.5)*2
  const zz=j===0?-18+rand()*2:k*2.2
  const h=.86+rand()**2*(j===0?5:2.5)
  put("glass",xx,h/2,zz,1.9,h,1.78,"#8393aa")
  for(let i=.4;i<h;i+=.45)box(xx,i,zz,1.94,.074,1.82,"#6d798b")
  box(xx,h+.11,zz,.74,.22,.85,"#d9e2e2")
  tree(xx+1.25,zz,1.12)
 }
 function terrace(w:number,d:number){
   box(0,.041,0,w,.095,d,stone)
   box(0,.122,0,w-.34,.092,d-.34,white)
 }
 function block(x:number,z:number,w:number,d:number,h:number,trim:string){
   glass(x,.17+h/2,z,w,h,d)
   for(let i=.17;i<h+.1;i+=.69)box(x,i,z,w+.13,.09,d+.13,trim)
   box(x,.19+h,z,w+.2,.15,d+.2,trim)
   put("lamp",x,.133+h,z,w+.04,.045,d+.045,"#ebf0f7")
   box(x,.29+h,z,w*.72,.055,d*.7,"#9caeb3")
   for(const j of [-1,1])box(x+j*w*.24,h+.39,z,.32,.17,.4,white)
 }
 for(const [id,a] of districts.entries()){
  X=a.x;Z=a.z
  const depth=id>=6?2:2.77
  for(const s of [-1,1]){
   box(s*2.83,.012,0,.67,.07,depth*2,"#99bb84")
   for(let i=-depth;i<depth;i+=.62+rand()*.26)tree(s*2.83,i,.61+rand()*.53)
   if(id<6)for(let i=0;i<4;i++)tree(s*(1.15+.46*i),-2.88,.89)
   for(let i=0;i<3;i++)box(s*(.42+i*.73),.05,depth-.05,.59,.103,.32,"#c3c7ba")
  }
  owner=id
  if(id===0){
   // Circular research atrium, cantilevered rings and observatory.
   disc(0,.112,0,2.59,.22,stone)
   for(let i=0;i<3;i++){
    const r=2.14-.24*i,y=.28+i*.83
    put("drum",0,y+.37,0,r*2,.76,r*2,white)
    disc(0,y+.78,0,r+.18,.145,white)
    disc(0,y+.682,0,r+.07,.06,aqua)
    for(let j=0;j<32;j++){
     const t=tau*j/32
     box(Math.sin(t)*r,y+.38,Math.cos(t)*r,.05,.76,.093,white,t)
    }
   }
   disc(0,2.83,0,1.25,.22,steel)
   put("dome",0,2.91,0,2.29,2.03,2.29,"#5c96ac")
   for(let i=0;i<10;i++)put("hoop",0,2.91,0,2.33,2.09,2.33,white,i*Math.PI/10)
   disc(0,3.93,0,.22,.09,white)
  }else if(id===1){
   terrace(5.1,4.27)
   block(0,0,4.3,3.4,1.25,white)
   for(const [x,z,w,d,h] of [[-.94,.31,1.3,2.13,6.36],[.35,0,1.61,2.42,8.83],[1.32,-.42,.88,1.83,7.63]]){
    glass(x,h/2+.17,z,w,h,d)
    for(const s of [-1,1]){
     for(const q of [-1,1])box(x+s*w/2,h/2+.28,z+q*d/2,.094,h+.27,.096,white)
     for(let i=1;i<=3;i++)box(x+s*w/2,h/2+.22,z+d*(i/4-.5),.053,h+.12,.038,stone)
    }
    put("lamp",x,h+.1,z,w+.07,.049,d+.07,"#ebf0f7")
    box(x,h+.19,z,w+.15,.135,d+.14,white)
    box(x,h+.31,z,w*.85,.15,d*.82,steel)
    for(let i=1.8;i<h;i+=1.87)box(x,i,z,w+.064,.073,d+.09,white)
   }
   disc(.3,9.72,0,.024,1.4,steel);disc(.3,10.42,0,.06,.11,bronze)
  }else if(id===2){
   terrace(5.13,4.13)
   for(let i=0;i<5;i++){
    const r=i*.128-.23,dx=Math.sin(i*1.28)*.36
    glass(dx,.58+i*.78,0,3.52,.79,2.63,"#b9e5e8",r)
    box(dx,1+i*.78,0,3.94,.156,2.94,white,r)
    for(const s of [-1,1])box(dx+s*1.65,.6+i*.78,-Math.sin(r)*s*1.65,.16,.82,2.73,bronze,r)
   }
   box(0,4.23,0,2.64,.17,1.93,"#8bac78",.26)
   glass(0,4.51,0,1.45,.56,1.07,white,.26);box(0,4.84,0,1.6,.115,1.21,white,.26)
  }else if(id===3){
   terrace(5.16,4.47)
   block(0,-.84,4.52,1.67,2.41,white)
   for(let j=0;j<9;j++)box(-1.9+j*.48,1.52,.096,.11,2.43,.28,bronze)
   for(let j=0;j<14;j++){
    const t=j/13*Math.PI
    put("box",0,.45+Math.sin(t)*1.63,1.12+Math.cos(t)*1.02,4.72,.086,.4,j%3===0?white:"#84b6c8",0,0,t-Math.PI/2)
   }
   for(const z of [2.3,2.53])box(0,.23,z,6.55,.07,.057,steel)
   for(let i=-1;i<=1;i++){
    box(i*1.64,.45,2.41,1.58,.45,.48,white)
    box(i*1.64,.54,2.41,1.54,.195,.5,dark)
    box(i*1.64,.305,2.41,1.58,.082,.5,"#85cef1")
   }
  }else if(id===4){
   terrace(5.3,4.46)
   for(const s of [-1,1]){
    box(s*1.61,1.21,0,1.6,2.14,2.79,"#6ca8d9")
    box(s*1.61,2.27,0,1.79,.19,2.98,stone)
    for(const q of [-1,1])put("box",s*1.61+q*.43,2.62,0,1.11,.17,3.05,"#385a6a",0,-q*.51)
    for(let i=0;i<3;i++)for(const y of [.74,1.65]){
     box(s*(1.06+i*.52),y,1.414,.3,.6,.08,dark)
     box(s*2.43,y,i*.87-.82,.074,.58,.44,dark)
    }
   }
   box(0,1.91,0,1.47,3.55,1.62,"#72aedc")
   for(const y of [2.67,3.65])box(0,y,0,1.67,.17,1.8,white)
   put("spire",0,4.31,0,2.23,1.28,2.38,"#36536b",Math.PI/4)
   for(const x of [-.87,-.3,.3,.87])disc(x,1,1.37,.122,1.72,stone)
   box(0,1.94,1.28,2.26,.24,1,white)
   put("round",0,3.17,.825,.67,.092,.67,white,0,0,Math.PI/2)
   box(0,3.26,.895,.043,.23,.04,dark);box(.075,3.17,.9,.18,.044,.04,dark)
  }else if(id===5){
   terrace(5.1,4.24)
   block(-1.16,-.27,1.87,2.97,5.32,stone)
   block(1.1,.44,1.84,2.64,3.77,white)
   glass(0,3.05,0,1.3,.66,1,white)
   for(let i=0;i<6;i++)box(-1.99+i*.33,2.96,1.3,.13,5.55,.24,bronze)
  }else if(id===6){
   terrace(5.28,3.74)
   glass(0,.97,0,4.4,1.57,2.62)
   for(let i=0;i<12;i++){
    const h=1.94+.67*Math.cos(i*.51)
    put("box",-2.32+i*.42,h,0,.53,.32,3.28,stone,0,0,-.21)
    put("box",-2.32+i*.42,h/2,1.42,.12,h,.13,white,0,-.15)
   }
   disc(-1.48,.29,1.94,.69,.21,stone);put("hoop",-1.48,1,2,.99,1.49,.99,bronze,.22)
  }else{
   disc(0,.18,0,1.68,.36,stone)
   put("drum",0,.8,0,2.95,.94,2.95,white)
   disc(0,1.32,0,1.63,.19,white)
   put("shaft",0,2.58,0,1,2.48,1,stone)
   disc(0,3.69,0,1.01,.22,white);put("drum",0,4.03,0,1.82,.53,1.82,white)
   disc(0,4.34,0,.97,.16,white);disc(0,4.54,0,.51,.28,steel)
   disc(0,5.24,0,.045,1.32,white);disc(0,5.78,0,.061,.35,"#84caef")
  }
  // Paired glass entrance with an illuminated canopy, aligned to the camera path.
  const front=a.door
  box(0,.73,front,1.22,1.16,.24,dark)
  for(const q of [-1,1]){
    box(q*.266,.68,front+.135,.508,.97,.045,"#142b45")
    put("lamp",q*.014,.68,front+.162,.008,.97,.009,"#daebf6")
    for(const line of [-.12,.12])put("lamp",q*.266,.68+line,front+.16,.49,.005,.004,"#7ebce4")
    // Slender highlights in the smoked glass stay behind the titanium fittings.
    for(const edge of [.28,.32,.33])put("box",q*edge,.68,front+.16+edge*.01,.004,.956,.003,"#68a4d7",0,-.28)
    put("lamp",q*.072,.68,front+.18,.014,.24,.026,"#eaeff6")
    box(q*.587,.73,front+.21,.072,1.16,.11,bronze)
  }
  box(0,1.31,front+.23,1.47,.088,.66,stone)
  put("lamp",0,1.257,front+.52,1.34,.044,.028,"#eef2f8")
  box(0,.108,front+.3,1.53,.19,.76,stone)
  owner=-1;X=0;Z=0
 }
 // Public square with a reflecting pool and four garden walks.
 disc(-.8,.08,9,1.92,.14,stone);disc(-.8,.17,9,1.52,.1,"#418f9d")
 disc(-.8,.26,9,.73,.11,white);disc(-.8,.44,9,.43,.32,aqua)
 for(let j=0;j<18;j++)tree(5.6+rand()*2.5,7+rand()*4.2,1.08)

 const geometries:Record<string,T.BufferGeometry>={
  lamp:new T.BoxGeometry(),box:new T.BoxGeometry(),tower:new T.BoxGeometry(),glass:new T.BoxGeometry(),
  drum:new T.CylinderGeometry(.5,.5,1,48),round:new T.CylinderGeometry(.5,.5,1,32),
  shaft:new T.CylinderGeometry(.18,.58,1,24),spire:new T.CylinderGeometry(0,.5,1,4),
  leaf:new T.IcosahedronGeometry(.5,small?0:1),dome:new T.SphereGeometry(.5,30,12,0,tau,0,Math.PI/2),
  hoop:new T.TorusGeometry(.5,.011,5,36)
 }
 const maps=[facade(false),facade(true)]
 const meshes:T.InstancedMesh[]=[]
 for(const [kind,items] of batches){
  const map=kind==="tower"?maps[0]:["glass","drum"].includes(kind)?maps[1]:null
  const material=kind==="lamp"?new T.MeshBasicMaterial():new T.MeshStandardMaterial({
    map,emissiveMap:map,emissive:map?"#e7edf5":"#000000",emissiveIntensity:.62,roughness:map?.32:.78,metalness:map?.13:0,flatShading:kind==="leaf"})
  const mesh=new T.InstancedMesh(geometries[kind],material,items.length)
  mesh.userData.items=items
  mesh.name=kind
  items.forEach((item,i)=>{mesh.setMatrixAt(i,item.mat);mesh.setColorAt(i,item.color)})
  mesh.castShadow=true;mesh.receiveShadow=true
  group.add(mesh);meshes.push(mesh)
 }
 const balls=new T.InstancedMesh(new T.SphereGeometry(.103,8,6),new T.MeshBasicMaterial({color:"#f2f5fa"}),paths.length*3)
 balls.frustumCulled=false;group.add(balls)
 const curves=paths.map(({from,to},i)=>{
  const a=districts[from],b=districts[to]
  const start=new T.Vector3(a.x,1,a.z),end=new T.Vector3(b.x,1,b.z)
  const mid=start.clone().lerp(end,.5);mid.y=i===1?6:3.63;mid.z+=i===2?2.8:-1.8
  const curve=new T.QuadraticBezierCurve3(start,mid,end)
  const trail=new T.Mesh(new T.TubeGeometry(curve,40,.022,4,false),new T.MeshBasicMaterial({color:"#e8eef5",transparent:true,opacity:.53}))
  group.add(trail)
  return {curve,trail}
 })
 const light=new T.Color("#d3eaf7")
 return {group,meshes,
  highlight(index:number){
   for(const mesh of meshes){
    const items=mesh.userData.items as {color:T.Color;district:number}[]
    items.forEach(({district,color},i)=>{
      if(district>=0)mesh.setColorAt(i,district===index?color.clone().lerp(light,.47):color)
    })
    mesh.instanceColor!.needsUpdate=true
   }
  },
  animate(t:number){
   for(let i=0;i<balls.count;i++){
    const p=curves[i%curves.length].curve.getPointAt((t*.18+Math.floor(i/curves.length)/3)%1)
    balls.setMatrixAt(i,new T.Matrix4().makeTranslation(p.x,p.y,p.z))
   }
   balls.instanceMatrix.needsUpdate=true
  },
  release(){
   for(const mesh of meshes){mesh.dispose();(mesh.material as T.Material).dispose()}
   Object.values(geometries).forEach(g=>g.dispose());maps.forEach(m=>m.dispose())
   for(const {trail} of curves){trail.material.dispose();trail.geometry.dispose()}
   water.geometry.dispose();water.material.map?.dispose();water.material.dispose()
   balls.material.dispose();balls.geometry.dispose();balls.dispose()
  }
 }
}
