"use client"
import {useCallback,useEffect,useRef,useState} from "react"
import {Volume2,VolumeX} from "lucide-react"

// Generate the entire soundscape locally, only after a visitor gesture.
function makeAudio(){
 const ctx=new AudioContext()
 const master=ctx.createGain()
 master.gain.value=.32
 master.connect(ctx.destination)
 const noise=ctx.createBuffer(1,ctx.sampleRate*3,ctx.sampleRate)
 const data=noise.getChannelData(0)
 for(let i=0;i<data.length;i++)data[i]=Math.random()*2-1
 function filtered(frequency:number,volume:number){
  const source=ctx.createBufferSource(),filter=ctx.createBiquadFilter(),gain=ctx.createGain()
  source.buffer=noise;source.loop=true
  filter.type="lowpass";filter.frequency.value=frequency
  gain.gain.value=volume
  source.connect(filter).connect(gain).connect(master)
  return {source,filter,gain}
 }
 const bed=filtered(290,0)
 bed.source.start()
 const breeze=ctx.createOscillator(),depth=ctx.createGain()
 breeze.frequency.value=.17;depth.gain.value=0
 breeze.connect(depth).connect(bed.filter.frequency)
 breeze.start()
 function tap(){
  if(ctx.state!=="running")return
  const now=ctx.currentTime,note=ctx.createOscillator(),gain=ctx.createGain()
  note.frequency.value=580
  gain.gain.setValueAtTime(.0001,now)
  gain.gain.exponentialRampToValueAtTime(.069,now+.008)
  gain.gain.exponentialRampToValueAtTime(.0001,now+.105)
  note.connect(gain).connect(master);note.start();note.stop(now+.11)
 }
 function enter(){
  const now=ctx.currentTime
  const voices=[[0,.65,1250,.17],[.4,.17,162,.53],[.84,.17,136,.4],[1.18,.16,154,.32]].map(([delay,length,hz,level])=>{
   const {source,gain}=filtered(hz,0)
   const start=now+delay
   gain.gain.setValueAtTime(0,start)
   gain.gain.linearRampToValueAtTime(level,start+length*.24)
   gain.gain.exponentialRampToValueAtTime(.0001,start+length)
   source.start(start);source.stop(start+length)
   return source
  })
  return ()=>voices.forEach(s=>s.stop())
 }
 function room(ch:number){
  const roof=ch===8
  bed.filter.frequency.setTargetAtTime(roof?510:270,ctx.currentTime,.3)
  depth.gain.setTargetAtTime(roof?155:0,ctx.currentTime,.3)
  bed.gain.gain.setTargetAtTime(roof?.115:ch>0?.052:0,ctx.currentTime,.24)
 }
 return {ctx,tap,enter,room}
}
const key="tour.sound"
export function Sound({chapter,entering}:{chapter:number;entering:boolean}){
 const audio=useRef<ReturnType<typeof makeAudio>|null>(null)
 const [on,enable]=useState(false),[unavailable,fail]=useState(false)
 const start=useCallback(()=>{
  try{
   const a=audio.current??=makeAudio()
   void a.ctx.resume().then(()=>{if(audio.current===a){enable(true);a.tap()}}).catch(()=>fail(true))
  }catch{fail(true)}
 },[])
 useEffect(()=>{
  // A saved preference only takes effect on the next deliberate tour interaction.
  function interact(e:MouseEvent){
   if(!(e.target instanceof Element)||!e.isTrusted||e.target.closest(".sound"))return
   if(!e.target.closest(".station,.primary,.pin,.plan,.environment canvas,.viewport canvas,.chapters a,.rail button"))return
   if(audio.current){audio.current.tap();return}
   try{if(localStorage.getItem(key)==="on")start()}catch{/* Private browsing */}
  }
  function visibility(){
   const ctx=audio.current?.ctx
   if(ctx&&ctx.state!=="closed")void (document.hidden?ctx.suspend():ctx.resume()).catch(()=>{})
  }
  document.addEventListener("click",interact,true)
  document.addEventListener("visibilitychange",visibility)
  return ()=>{
   document.removeEventListener("click",interact,true)
   document.removeEventListener("visibilitychange",visibility)
   void audio.current?.ctx.close();audio.current=null
  }
 },[start])
 useEffect(()=>{
  if(!on||!audio.current)return
  audio.current.room(chapter)
  if(entering)return audio.current.enter()
 },[on,chapter,entering])
 function toggle(){
  if(on){void audio.current?.ctx.close();audio.current=null;enable(false)}
  else start()
  try{localStorage.setItem(key,on?"off":"on")}catch{/* Optional preference */}
 }
 const label=unavailable?"Sound unavailable":on?"Mute sound":"Enable sound"
 return <button className="sound" aria-label={label} aria-pressed={on} title={label} disabled={unavailable} onClick={toggle}>
 {on?<Volume2/>:<VolumeX/>}<span>{on?"Sound on":"Sound off"}</span></button>
}
