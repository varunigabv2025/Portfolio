import type {Metadata} from "next"
import {person} from "../lib/profile"
import {origin} from "../lib/origin"
import "./globals.css"

const title="NEXUS | "+person.role
const description="The Intersection of Intelligence & Engineering. Explore applied ML, retrieval and backend projects, code and evaluations."
export const metadata:Metadata={
 metadataBase:new URL(origin),title,description,
 alternates:{canonical:"/"},openGraph:{title,description,type:"website",url:"/",images:[{url:"/preview.png",width:1200,height:630,alt:"NEXUS · AI/ML and software developer"}]},
 twitter:{card:"summary_large_image",title,description,images:["/preview.png"]}
}
export default function Root({children}:{children:React.ReactNode}){return <html lang="en"><body>{children}</body></html>}
