"use client"
import {useRef,useState} from "react"
import {useThree,useFrame} from "@react-three/fiber"
import {RoundedBoxGeometry} from "three/examples/jsm/geometries/RoundedBoxGeometry.js"
import {extend} from "@react-three/fiber"
import type {Group} from "three"

const RoundedBox=extend(RoundedBoxGeometry)
type Props={step:(direction:number,pointer:boolean)=>void;compact:boolean}
export default function Remote({step,compact}:Props){
 const holder=useRef<Group>(null)
 const [over,hover]=useState(0)
 const {gl,size,invalidate}=useThree()
 // The near desk edge and its dock share a transform. Keep the buttons
 // large enough to tap even when the camera pulls back on narrow phones.
 useFrame(({camera})=>{
  const root=holder.current!
  const height=size.height
  const scale=2*2.6*Math.tan(Math.PI*23/180)/height
  const x=compact?0:size.width*.212
  const y=compact?height/2-138:height*.405
  root.position.set(x*scale,-y*scale,-2.6).applyQuaternion(camera.quaternion).add(camera.position)
  root.quaternion.copy(camera.quaternion)
  root.scale.setScalar(scale)
 })
 return <group ref={holder}>
  <group position={[0,-37,-33]} rotation={[.11,0,0]}>
   <mesh receiveShadow><RoundedBox args={[249,12,126,2,5]}/><meshStandardMaterial color="#936044" roughness={.48}/></mesh>
   <mesh position-y={-10}><boxGeometry args={[224,10,106]}/><meshStandardMaterial color="#583a32"/></mesh>
   <mesh position-y={-116}><boxGeometry args={[126,205,88]}/><meshStandardMaterial color="#614439"/></mesh>
  </group>
  <group rotation={[-.34,0,0]}>
   <mesh castShadow position={[0,-8,-10]}><RoundedBox args={[138,51,19,2,8]}/><meshStandardMaterial color="#13191f"/></mesh>
   <mesh castShadow><RoundedBox args={[144,58,13,3,11]}/><meshStandardMaterial color="#242933" roughness={.68} metalness={.2}/></mesh>
   <mesh position={[0,0,7]}><RoundedBox args={[3,17,1,1,.45]}/><meshBasicMaterial color="#78869a"/></mesh>
   {[-1,1].map(d=><group key={d} position={[d*35,0,8]}
     onPointerOver={e=>{e.stopPropagation();hover(d);gl.domElement.style.cursor="pointer";invalidate()}}
     onPointerOut={()=>{hover(0);gl.domElement.style.cursor="";invalidate()}}
     onClick={e=>{e.stopPropagation();step(d,true)}}>
    <mesh castShadow><RoundedBox args={[56,47,7,3,9]}/>
     <meshStandardMaterial color="#353d49" emissive={over===d?"#214c70":"#000000"} roughness={.7}/></mesh>
    {[-1,1].map(s=><mesh key={s} position={[0,s*4,4]} rotation-z={-d*s*.73}>
      <boxGeometry args={[13,3,1]}/><meshBasicMaterial color={over===d?"#a2ecff":"#e5f0ff"}/>
    </mesh>)}
   </group>)}
  </group>
 </group>
}
