"use client"
import {useEffect,useMemo,useRef,useState} from "react"
import {Canvas,useFrame,useThree} from "@react-three/fiber"
import * as T from "three"
import {createHall,displayTexture} from "../lib/interiors"
import type {Exhibit} from "../lib/exhibits"

type Props={arrived:()=>void;ch:number;item:Exhibit;index:number;quiet:boolean;skip:boolean;step:(d:number,pointer?:boolean)=>void;interactive:boolean;onReady:()=>void;unavailable:()=>void}
function positionDoors(frame:T.Group|null,t:number,x:number,y:number,z:number){
 if(!frame)return
 frame.visible=t<.62
 frame.position.set(x,y,z)
 const gap=.04+T.MathUtils.smoothstep(t,.04,.56)*1.96
 frame.children[0].position.x=-gap
 frame.children[1].position.x=gap
}
function Installation({arrived,ch,item,index,quiet,skip,step,interactive,onReady,unavailable}:Props){
 const {gl,invalidate,size}=useThree()
 const small=size.width<760
 const hall=useMemo(()=>createHall(ch,small),[ch,small])
 const display=useMemo(()=>ch===8||ch===2?null:displayTexture(ch,index,item),[ch,index,item])
 const spinner=useRef<T.Group>(null)
 const slide=useRef<T.Group>(null)
 const doorway=useRef<T.Group>(null)
 const rim=useRef<T.MeshBasicMaterial>(null)
 const light=useRef<T.PointLight>(null)
 const fade=useRef<T.MeshBasicMaterial>(null)
 const [hover,highlight]=useState(false)
 const rig=useRef({start:0,time:0,yaw:0,pan:0,reveal:0,slide:0,last:-1,from:index,at:index})
 useEffect(()=>()=>hall.dispose(),[hall])
 // Keep just the outgoing texture for the brief crossfade.
 useEffect(()=>{
  if(!display)return
  const layer=fade.current!
  return ()=>{
   layer.map?.dispose()
   layer.map=display;layer.needsUpdate=true
  }
 },[display])
 useEffect(()=>{
  const layer=fade.current
  return ()=>{layer?.map?.dispose()}
 },[])
 useEffect(()=>{
  const canvas=gl.domElement
  Object.assign(gl.shadowMap,{autoUpdate:false,needsUpdate:true})
  canvas.addEventListener("webglcontextlost",unavailable)
  return ()=>canvas.removeEventListener("webglcontextlost",unavailable)
 },[gl,hall,unavailable])
 useEffect(()=>{
  invalidate()
  if(quiet)return
  const interval=window.setInterval(()=>{if(!document.hidden)invalidate()},small?80:50)
  return ()=>window.clearInterval(interval)
 },[quiet,index,small,invalidate,skip])
 useFrame(({camera,pointer},delta)=>{
  const state=rig.current
  if(!state.start){state.start=performance.now();onReady()}
  if(state.last!==index){state.slide=state.last<0?-1000:performance.now();state.from=state.at;state.last=index}
  const t=quiet||skip?1:Math.min(1,(performance.now()-state.start)/1450)
  const approach=1-t*t*(3-2*t)
  if(!skip&&t===1&&!state.reveal){state.reveal=1;arrived()}
  const u=quiet?1:Math.min(1,(performance.now()-state.slide)/620)
  const shift=Math.sin(u*Math.PI)
  if(!quiet)state.time+=Math.min(delta,.12)
  state.yaw+=((quiet||small?0:pointer.x)*.32-state.yaw)*.12
  state.pan+=((quiet||small?0:pointer.y)*.12-state.pan)*.12
  const roof=ch===8,aspect=size.width/size.height
  if(roof){
   const x=small?3.5:Math.min(2.44,Math.max(-1.8,3.5-2.05*aspect))
   const depth=small?Math.max(9.5,6.75/aspect-3.16):8.55
   positionDoors(doorway.current,t,x+1.2,3.76,depth+1.45)
   camera.position.set(x+state.yaw+approach*1.2,4.18+.14*approach,depth+3.7*approach)
   camera.lookAt(x-state.yaw*.26,small?-.62:1.58,-3.15)
   return
  }
  const h=size.height,w=size.width
  if(ch===2){
   state.at=T.MathUtils.lerp(state.from,index,u*u*(3-2*u))
   const depth=small?Math.max(7.85,6.05/aspect):Math.max(10.3,11.1/aspect)
   const offset=small?0:.182*depth*aspect
   const x=8*state.at-offset
   const y=small?2.96:2.43
   positionDoors(doorway.current,t,x+.9,y,depth+1.45)
   camera.position.set(x+state.yaw+.9*approach,y+state.pan+.04*Math.sin(t*Math.PI*4),depth+3.7*approach+.48*shift)
   camera.lookAt(x+.9*approach,2.89,0)
   return
  }
  const screenHeight=small?Math.min(w*.435,h*.5):Math.min(w*.213,h*.323)
  const center=small?h*.47:.455*h
  const scale=3.23/Math.max(80,screenHeight)
  const depth=scale*h/(2*Math.tan(23*Math.PI/180))
  const x=small?3.5:3.5-.212*w*scale
  const y=2.33+state.pan+approach*.18+.045*Math.sin(t*4*Math.PI)*Math.sin(t*Math.PI)
  camera.position.set(x+state.yaw+approach*1.2+shift*.32,y,depth-3.13+approach*3.7-shift*(ch===6?.42:.18))
  camera.lookAt(x+state.yaw*.8+shift*.26+approach*1.2,3.28-(.5*h-center)*scale,-3.13)
  positionDoors(doorway.current,t,x+1.2,2.3,depth-1.68)
  if(slide.current){
   slide.current.position.y=3.28+.09*shift
   slide.current.rotation.y=shift*.058
   const over=hover&&interactive
   const target=over&&!quiet?1.012:1
   slide.current.scale.setScalar(T.MathUtils.lerp(slide.current.scale.x,target,quiet?1:.34))
   rim.current!.opacity=(over?.84:.06)+shift*.14
   light.current!.intensity=(over?1.8:0)+shift*4
   fade.current!.opacity=fade.current!.map?Math.max(0,1-u*2.5):0
  }
  if(spinner.current)spinner.current.rotation.y=state.time*.19+index*.6
 })
 const accent=ch===1?"#ffba67":ch===3?"#8affde":"#ffc58a"
 return <>
  <color attach="background" args={[ch===8?"#fbaf7d":"#e2b498"]}/>
  <fog attach="fog" args={[ch===8?"#815966":"#dfaf97",19,ch===8?48:60]}/>
  <hemisphereLight args={["#f7fbff","#e4c9a8",ch===2||ch===7?1.0:1.65]}/>
  <directionalLight color={ch===8?"#ffbc83":"#ffe0ba"} intensity={ch===8?2.6:1.5} position={ch===8?[7,5,-5]:[5,6,4]} castShadow
    shadow-mapSize={[small?512:1024,small?512:1024]} shadow-camera-left={-12} shadow-camera-right={12} shadow-camera-top={11} shadow-camera-bottom={-11} shadow-bias={-.0004} shadow-normalBias={.025}/>
  <pointLight position={[3.2,4.92,-.55]} intensity={ch===3?24:13} color={accent} distance={12}/>
  <pointLight position={[-2,3.9,2.55]} intensity={19} color={ch===7?"#f75c41":"#89c4ff"} distance={11}/>
  <primitive object={hall.root} dispose={null}/>
  {ch===2&&<group position={[index*8,3,0]}>
    <pointLight position={[0,1,2.85]} color="#ffdda3" intensity={hover?33:19} distance={9}/>
    <pointLight position={[-2,.2,1.3]} color="#72baff" intensity={9} distance={6}/>
    <mesh onClick={e=>{e.stopPropagation();step(1,true)}}
     onPointerOver={()=>{highlight(true);Object.assign(gl.domElement.style,{cursor:"pointer"})}}
     onPointerOut={()=>{highlight(false);Object.assign(gl.domElement.style,{cursor:""})}}>
      <boxGeometry args={[4.22,5.4,3.2]}/><meshBasicMaterial transparent opacity={0} depthWrite={false}/>
    </mesh>
  </group>}
  {ch!==8&&ch!==2&&<group ref={slide} position={[3.5,3.28,-3.13]}
   onClick={e=>{if(interactive){e.stopPropagation();step(1,true)}}}
   onPointerOver={e=>{
    if(!interactive||e.pointerType==="touch")return
    highlight(true);Object.assign(gl.domElement.style,{cursor:"pointer"});invalidate()
   }}
   onPointerOut={()=>{highlight(false);Object.assign(gl.domElement.style,{cursor:""});invalidate()}}>
    <mesh position-z={-.014}><planeGeometry args={[6.26,3.31]}/><meshBasicMaterial ref={rim} color="#bce8ff" transparent depthWrite={false}/></mesh>
    <mesh><planeGeometry args={[6.18,3.23]}/><meshBasicMaterial map={display}/></mesh>
    <mesh position-z={.007}><planeGeometry args={[6.18,3.23]}/><meshBasicMaterial ref={fade} transparent opacity={0} depthWrite={false}/></mesh>
    <pointLight ref={light} position={[0,0,.35]} color="#b6e7ff" distance={5} intensity={0}/>
  </group>}
  {!skip&&<group ref={doorway}>
   {[-1,1].map(side=><group key={side}>
    <mesh position-x={side*1.8}><boxGeometry args={[3.6,6,.04]}/><meshStandardMaterial color="#427999" metalness={.25} roughness={.19} transparent opacity={.53} depthWrite={false}/></mesh>
    <mesh><boxGeometry args={[.076,6,.086]}/><meshStandardMaterial color="#80583c" metalness={.45}/></mesh>
    <mesh position={[side*.038,0,.05]}><boxGeometry args={[.012,6,.009]}/><meshBasicMaterial color="#f9deb0"/></mesh>
    <mesh position={[side*.15,-.02,.102]}><cylinderGeometry args={[.025,.025,.66,12]}/><meshStandardMaterial color="#d6c5ab" metalness={.55}/></mesh>
    {[-.26,.22].map(y=><mesh key={y} position={[side*.15,y,.06]}><boxGeometry args={[.043,.043,.112]}/><meshStandardMaterial color="#826e5a"/></mesh>)}
    {[-.29,-.22].map(y=><mesh key={y} position={[side*1.8,y,.03]}><boxGeometry args={[3.6,.036,.005]}/><meshBasicMaterial color="#e4f5ff" transparent opacity={.51}/></mesh>)}
   </group>)}
  </group>}
  {ch===3&&<group ref={spinner} position={[3.43,1.64,-1.69]}>
    {Array.from({length:9},(_,i)=><group key={i} rotation={[0,i*6.283/9,0]}>
      <mesh position={[1.53,Math.sin(i*3)*.35,0]}><icosahedronGeometry args={[.135,1]}/><meshStandardMaterial color={accent} emissive="#188c79"/></mesh>
      <mesh position={[.76,0,0]} rotation={[0,0,Math.PI/2]}><cylinderGeometry args={[.016,.016,1.54,6]}/><meshBasicMaterial color={accent}/></mesh>
    </group>)}
    <mesh><icosahedronGeometry args={[.45,1]}/><meshStandardMaterial color="#9cf4ff" wireframe/></mesh>
  </group>}
 </>
}
export default function Interior(props:Props){
 return <Canvas shadows="percentage" frameloop="demand" dpr={[1,1.3]} camera={{fov:46,near:.05,far:116}} gl={{antialias:true,powerPreference:"high-performance"}}>
  <Installation key={props.ch} {...props}/>
 </Canvas>
}
