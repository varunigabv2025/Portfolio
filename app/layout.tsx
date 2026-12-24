import type {Metadata} from "next"
import {origin} from "../lib/origin"
import {person} from "../lib/profile"
import "./globals.css"
import "./museum.css"
import "./nova-frame.css"

const title=person.name ? person.name+" · "+person.role : "Portfolio"
const description="Tour the engineering museum with NOVA, projects, skills, experience and credentials, or open the quick overview."
export const metadata:Metadata={
 metadataBase:new URL(origin),title,description,
 alternates:{canonical:origin+"/"},openGraph:{title,description,type:"website",url:origin+"/",images:[{url:origin+"/preview.png",width:1200,height:630,alt:"AI/ML and software developer"}]},
 twitter:{card:"summary_large_image",title,description,images:[origin+"/preview.png"]}
}
export default function Root({children}:{children:React.ReactNode}){return <html lang="en"><body>{children}</body></html>}
