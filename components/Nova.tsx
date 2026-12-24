"use client"
import {useEffect,useMemo,useRef} from "react"
import {Canvas,useFrame,useThree} from "@react-three/fiber"
import * as T from "three"
import {RoundedBoxGeometry} from "three/examples/jsm/geometries/RoundedBoxGeometry.js"

type Mood={quiet:boolean;room:boolean;event:string;attention:boolean}

// Build a joint hierarchy once. Symmetric parts share geometry and finishes.
function buildGuide(){
 const root=new T.Group()
 const cache=new Map<string,T.BufferGeometry>()
 const shell=new T.MeshStandardMaterial({color:"#e7edf5",roughness:.27,metalness:.24})
 const blue=new T.MeshStandardMaterial({color:"#437fc7",roughness:.22,metalness:.36})
 const joint=new T.MeshStandardMaterial({color:"#20344c",roughness:.4,metalness:.55})
 const glass=new T.MeshPhongMaterial({color:"#030917",specular:"#314464",shininess:78})
 const ice=new T.MeshBasicMaterial({color:"#8dffff",toneMapped:false})
 const glint=new T.MeshBasicMaterial({color:"#f8faff"})
 const ring=new T.MeshBasicMaterial({color:"#437fc7"})
 function pivot(parent:T.Group,x:number,y:number,z=0){
  const g=new T.Group()
  g.position.set(x,y,z);parent.add(g);return g
 }
 function part(parent:T.Group,mat:T.Material,x:number,y:number,z:number,w:number,h:number,d:number,r=0){
  const key=[w,h,d,r].join("/")
  if(!cache.has(key))cache.set(key,r?new RoundedBoxGeometry(w,h,d,3,r):new T.SphereGeometry(1,24,16).scale(w/2,h/2,d/2))
  const m=new T.Mesh(cache.get(key),mat)
  m.position.set(x,y,z);parent.add(m);return m
 }
 function arc(parent:T.Group,mat:T.Material,x:number,y:number,z:number,r:number,b:number,start:number,sweep:number){
  const key=[r,b,sweep].join("-")
  if(!cache.has(key))cache.set(key,new T.TorusGeometry(r,b,8,36,sweep))
  const m=new T.Mesh(cache.get(key),mat)
  m.position.set(x,y,z);m.rotation.z=start;parent.add(m);return m
 }
 const body=pivot(root,0,-.25)
 const head=pivot(body,0,.86)
 part(body,joint,0,.36,0,.61,.35,.56)
 part(body,shell,0,0,0,1.07,.98,.85,.39)
 part(body,blue,0,.04,.422,.42,.42,.09)
 part(body,ice,0,.04,.475,.245,.245,.04)
 part(body,joint,0,-.43,0,.77,.26,.58)
 part(head,shell,0,0,0,1.94,1.36,1.31,.57)
 part(head,joint,0,-.025,.354,1.765,1.16,.78,.385)
 part(head,glass,0,-.025,.392,1.706,1.102,.79,.393)
 part(head,blue,0,.608,.365,.6,.095,.24,.045).rotation.x=.49
 // A slanted aerial and a fixed studio reflection on the curved visor.
 const antenna=pivot(head,-.6,.48)
 antenna.rotation.z=.3
 part(antenna,joint,0,.18,0,.066,.39,.066,.03)
 part(antenna,blue,0,.34,0,.17,.17,.17)
 part(antenna,ice,0,.4,0,.145,.145,.145)
 part(head,glint,.36,.335,.757,.215,.048,.045).rotation.z=-.16
 arc(head,ice,0,-.089,.795,.119,.021,Math.PI*1.18,Math.PI*.64)
 const limbs=[-1,1].map(s=>{
  part(head,joint,.948*s,0,0,.16,.69,.69)
  part(head,blue,.997*s,0,0,.23,.55,.55)
  part(head,ice,1.079*s,0,0,.073,.33,.33)
  const eye=pivot(head,s*.362,.035,.792)
  arc(eye,ice,0,0,0,.155,.037,0,Math.PI*2).scale.x=.82
  part(eye,glint,-.043,.062,.012,.064,.064,.031)
  const leg=pivot(root,.302*s,-.73)
  leg.rotation.z=.075*s
  part(leg,joint,0,-.04,0,.45,.41,.42)
  part(leg,shell,0,-.278,0,.49,.52,.5,.213)
  part(leg,blue,0,-.445,.065,.5,.16,.61,.079)
  part(leg,shell,0,-.379,.12,.51,.297,.66,.145)
  part(leg,ice,0,-.392,.442,.25,.055,.028,.012)
  const arm=pivot(body,s*.52,.206)
  part(arm,joint,0,0,0,.325,.32,.33)
  part(arm,shell,0,-.125,0,.35,.35,.361)
  const elbow=pivot(arm,0,-.316)
  part(elbow,joint,0,0,0,.242,.3,.26)
  part(elbow,shell,0,-.19,0,.334,.36,.33,.133)
  part(elbow,blue,0,-.31,0,.316,.105,.315,.05)
  part(elbow,joint,0,-.445,.024,.281,.242,.225)
  part(elbow,shell,0,-.457,.11,.24,.19,.108)
  part(elbow,joint,-s*.129,-.414,.114,.103,.15,.115)
  return {arm,elbow,eye,leg}
 })
 // Machined platform with a recessed edge and a soft footprint.
 part(root,joint,0,-1.315,0,2.36,.155,1.96)
 part(root,blue,0,-1.286,0,2.36,.091,1.94)
 part(root,joint,0,-1.258,0,2.28,.083,1.91)
 arc(root,ring,0,-1.25,0,1.065,.015,0,Math.PI*2).rotation.x=-Math.PI/2
 for(const side of [-1,1])part(root,glass,side*.31,-1.22,0,.86,.04,.91)
 function pose(time:number,age:number,delta:number,quiet:boolean,attention:boolean,room:boolean){
  const gesture=T.MathUtils.smoothstep(age,0,.42)*(1-T.MathUtils.smoothstep(age,1.54,2.28))
  const blink=quiet?1:1-.94*Math.pow(Math.max(0,Math.cos(time*1.57+1.6)),85)
  const mix=quiet?1:Math.min(1,delta*9)
  root.rotation.y=T.MathUtils.lerp(root.rotation.y,attention?0:room?.32:.145,mix)
  body.position.y=-.25+.019*Math.sin(time*2.15)
  head.rotation.z=T.MathUtils.lerp(head.rotation.z,attention?.13:-.054+.045*Math.sin(time*1.52)-gesture*.075,mix)
  head.rotation.y=.08*Math.sin(time*1.2)+gesture*(room?.32:-.125)
  head.rotation.x=-.05-.1*gesture
  limbs.forEach(({arm,elbow,eye,leg},i)=>{
   const side=i?1:-1
   eye.scale.y=blink
   leg.rotation.z=side*(.075+.013*Math.sin(time*2.15))
   const lift=i?gesture:0
   arm.rotation.z=side*(.29+.04*Math.cos(time*2)+lift*(room?1.61:1.32))
   elbow.rotation.z=lift*(room?.28:.97+.36*Math.sin(age*10))
   elbow.rotation.x=-.28
  })
 }
 return {root,pose,release(){
  cache.forEach(g=>g.dispose())
  for(const m of [shell,joint,blue,ice,glass,glint,ring])m.dispose()
 }}
}
function Character({quiet,room,event,attention}:Mood){
 const model=useMemo(()=>buildGuide(),[])
 const {invalidate,gl}=useThree()
 const timing=useRef({time:0,age:0,last:""})
 useEffect(()=>()=>model.release(),[model])
 useEffect(()=>{
  invalidate()
  if(quiet)return
  const node=gl.domElement
  let visible=false
  const observer=new IntersectionObserver(([v])=>{visible=v.isIntersecting})
  observer.observe(node)
  const id=setInterval(()=>{if(visible&&!document.hidden&&!document.querySelector("dialog[open]"))invalidate()},node.clientWidth<120?72:50)
  return ()=>{clearInterval(id);observer.disconnect()}
 },[gl,invalidate,quiet,event,attention])
 useFrame((_,delta)=>{
  const t=timing.current
  if(t.last!==event){t.age=0;t.last=event}
  if(!quiet){t.time+=Math.min(.09,delta);t.age+=Math.min(.09,delta)}
  const age=quiet?10:t.age,time=quiet?0:t.time
  model.pose(time,age,delta,quiet,attention,room)
 })
 return <primitive object={model.root} dispose={null}/>
}
export default function Nova(props:Mood){
 return <Canvas frameloop="demand" dpr={[1,1.5]} camera={{position:[0,.31,6],fov:32,near:.5,far:12}}
   gl={{antialias:true,alpha:true,powerPreference:"low-power"}}>
   <hemisphereLight args={["#eff8ff","#809bbe",1.65]}/>
   <directionalLight position={[3,5,5]} intensity={2.05}/>
   <directionalLight position={[-4,2,-3]} color="#87d9ff" intensity={3.5}/>
   <Character {...props}/>
 </Canvas>
}
