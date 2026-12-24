import {createServer} from "node:http"
import {readFile} from "node:fs/promises"
import {resolve,sep,extname} from "node:path"

const base=process.env.NEXT_PUBLIC_BASE_PATH||""
const root=resolve("out")
const mime={".html":"text/html; charset=utf-8",".css":"text/css",".js":"text/javascript",".svg":"image/svg+xml",".webp":"image/webp",".png":"image/png",".woff2":"font/woff2",".txt":"text/plain",".xml":"application/xml"}
createServer(async(req,res)=>{
  try{
    const url=new URL(req.url,"http://localhost")
    if(!url.pathname.startsWith(base+"/"))throw new Error()
    const path=url.pathname.slice(base.length)
    const file=resolve(root,"."+(path==="/"?"/index.html":path))
    if(!file.startsWith(root+sep))throw new Error()
    const body=await readFile(file)
    res.writeHead(200,{"Content-Type":mime[extname(file)]||"application/octet-stream"})
    res.end(body)
  }catch{res.writeHead(404);res.end()}
}).listen(Number(process.env.PORT||3000),"127.0.0.1",()=>console.log("Serving portfolio at "+(base||"/")))
