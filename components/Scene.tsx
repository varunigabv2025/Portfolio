"use client"
import {Canvas,useFrame,useThree} from "@react-three/fiber"
import {useMemo,useRef} from "react"
import {AdditiveBlending,Group} from "three"
import {network} from "../lib/network"

function Lattice({small}:{small:boolean}){
 const data=useMemo(()=>network(small),[small])
 const group=useRef<Group>(null)
 const width=useThree(s=>s.size.width)
 const uniforms=useMemo(()=>({scale:{value:Math.min(1.28,width/620)}}),[width])
 useFrame(({pointer,clock},dt)=>{
   const g=group.current
   if(!g)return
   const t=clock.elapsedTime,ease=1-Math.exp(-3*dt)
   g.rotation.x+=(-pointer.y*.32+Math.sin(t*.32)*.13-g.rotation.x)*ease
   g.rotation.y+=(pointer.x*.4+Math.sin(t*.25)*.25-g.rotation.y)*ease
   g.rotation.z=.14*Math.sin(t*.22)
 })
 return <group ref={group}>
   <lineSegments>
     <bufferGeometry>
       <float32BufferAttribute attach="attributes-position" args={[data.points,3]}/>
       <float32BufferAttribute attach="attributes-color" args={[data.colors,3]}/>
       <uint16BufferAttribute attach="index" args={[data.edges,1]}/>
     </bufferGeometry>
     <lineBasicMaterial vertexColors transparent depthWrite={false} opacity={.24} blending={AdditiveBlending}/>
   </lineSegments>
   <points>
     <bufferGeometry>
       <float32BufferAttribute attach="attributes-position" args={[data.points,3]}/>
       <float32BufferAttribute attach="attributes-color" args={[data.colors,3]}/>
       <float32BufferAttribute attach="attributes-weight" args={[data.sizes,1]}/>
     </bufferGeometry>
     <shaderMaterial transparent depthWrite={false} blending={AdditiveBlending} uniforms={uniforms}
       vertexShader={`attribute vec3 color; attribute float weight; uniform float scale; varying vec3 tint;
       void main(){vec4 p=modelViewMatrix*vec4(position,1.);gl_Position=projectionMatrix*p;
       gl_PointSize=max(2.,weight*4.6*scale*3./(-p.z)); tint=sqrt(color);}`}
       fragmentShader={`varying vec3 tint;
       void main(){float r=length(gl_PointCoord-.5);float a=exp(-10.*r);
       gl_FragColor=vec4(mix(tint,vec3(1.),1.-smoothstep(.0,.096,r)),a+.82*(1.-smoothstep(.045,.12,r)));}`}/>
   </points>
 </group>
}
export default function Scene({small,running}:{small:boolean;running:boolean}){
 return <Canvas dpr={[1,small?1:1.5]} frameloop={running?"always":"demand"} camera={{position:[0,0,3],fov:41}} gl={{alpha:true,antialias:true,powerPreference:"low-power"}}>
   <Lattice small={small}/>
 </Canvas>
}
