import {mkdir} from "node:fs/promises"
import sharp from "sharp"
await mkdir("public",{recursive:true})
const towers=Array.from({length:12},(_,i)=>{
 const h=[122,232,170,390,315,505,437,313,204,295,190,155][i]
 return '<g transform="translate('+(565+53*i)+' '+(630-h)+')"><path fill="#4985ca" d="M0 0l26 -12 27 12v'+h+'H0Z"/><rect x="26" width="27" height="'+h+'" fill="url(#glass)"/></g>'
}).join("")
const svg='<svg width="1200" height="630" xmlns="http://www.w3.org/2000/svg"><defs><pattern id="glass" width="7" height="13" patternUnits="userSpaceOnUse"><rect width="6" height="11" fill="#e2ecf6"/></pattern></defs><rect width="1200" height="630" fill="#081321"/>'+towers+'<g font-family="sans-serif" fill="#f5f8fb"><text x="65" y="308" font-weight="bold" font-size="88">Portfolio</text><text x="69" y="376" font-size="25" fill="#e2ecf6">AI/ML &amp; Software Developer</text></g></svg>'
await sharp(Buffer.from(svg)).png().toFile("public/preview.png")
