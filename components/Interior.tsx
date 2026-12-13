"use client"
import {useEffect,useMemo,useRef} from "react"
import {Canvas,useFrame,useThree} from "@react-three/fiber"
import * as T from "three"
import {createHall,displayTexture} from "../lib/interiors"
import type {Exhibit} from "../lib/exhibits"

type Props={ch:number;item:Exhibit;index:number;quiet:boolean;skip:boolean;next:()=>void;onReady:()=>void;unavailable:()=>void}
function Installation({ch,item,index,quiet,skip,next,onReady,unavailable}:Props){
 const {gl,invalidate,size}=useThree()
 const small=size.width<760
 const hall=useMemo(()=>createHall(ch,small),[ch,small])
 const display=useMemo(()=>ch===8?null:displayTexture(ch,index,item),[ch,index,item])
 const spinner=useRef<T.Group>(null)
 const slide=useRef<T.Group>(null)
 const rig=useRef({start:0,time:0,yaw:0,pan:0,reveal:0,slide:0,last:-1})
 useEffect(()=>()=>hall.dispose(),[hall])
 useEffect(()=>()=>display?.dispose(),[display])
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
  if(state.last!==index){state.last=index;state.slide=performance.now()}
  const t=quiet||skip?1:Math.min(1,(performance.now()-state.start)/1060)
  const approach=(1-t)**3
  const u=quiet?1:Math.min(1,(performance.now()-state.slide)/620)
  const shift=Math.sin(u*Math.PI)
  if(!quiet)state.time+=Math.min(delta,.12)
  state.yaw+=((quiet?0:pointer.x)*.65-state.yaw)*.08
  state.pan+=((quiet?0:pointer.y)*.23-state.pan)*.08
  const roof=ch===8,aspect=size.width/size.height
  const x=small?3.5:Math.min(2.44,Math.max(-1.8,3.5-2.05*aspect))
  const z=small?Math.max(9.5,(roof?6.75:9.3)/aspect-3.16):8.55
  camera.position.set(x+state.yaw+approach*1.7+shift*.62,roof?4.18+approach:2.33+state.pan+approach*.48,z+approach*4.3-shift*.23)
  camera.lookAt(x-state.yaw*.26,roof?(small?-2.1:1.45):small?3.28-.21*(z+3.15):2.96,-3.15)
  if(slide.current){slide.current.position.y=3.28+.17*shift;slide.current.rotation.y=shift*.082}
  if(spinner.current)spinner.current.rotation.y=state.time*.19+index*.6
 })
 const accent=ch===1?"#ffba67":ch===3?"#8affde":"#ffc58a"
 return <>
  <color attach="background" args={[ch===8?"#f7bf94":"#c2d8e7"]}/>
  <fog attach="fog" args={[ch===8?"#edc2ae":"#cfdae7",ch===8?12:19,ch===8?40:60]}/>
  <hemisphereLight args={["#f7fbff","#e4c9a8",ch===2||ch===7?1.0:1.65]}/>
  <directionalLight color="#ffe3ba" intensity={ch===8?2.25:1.5} position={[5,6,4]} castShadow
    shadow-mapSize={[small?512:1024,small?512:1024]} shadow-camera-left={-12} shadow-camera-right={12} shadow-camera-top={11} shadow-camera-bottom={-11} shadow-bias={-.0004} shadow-normalBias={.025}/>
  <pointLight position={[3.2,4.92,-.55]} intensity={ch===3?24:13} color={accent} distance={12}/>
  <pointLight position={[-2,3.9,2.55]} intensity={19} color={ch===7?"#f75c41":"#89c4ff"} distance={11}/>
  <primitive object={hall.root} dispose={null}/>
  {ch!==8&&<group ref={slide} position={[3.5,3.28,-3.13]} onClick={e=>{e.stopPropagation();next()}}
   onPointerOver={e=>{(e.nativeEvent.target as HTMLElement).style.cursor="pointer"}}
   onPointerOut={e=>{(e.nativeEvent.target as HTMLElement).style.cursor=""}}>
    <mesh><planeGeometry args={[6.18,3.23]}/><meshBasicMaterial map={display}/></mesh>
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
  <Installation {...props}/>
 </Canvas>
}
