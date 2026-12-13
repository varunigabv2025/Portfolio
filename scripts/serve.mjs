import {createServer} from "node:http"
import {readFile} from "node:fs/promises"
import {resolve,sep,extname} from "node:path"

const root=resolve("out")
const mime={".html":"text/html; charset=utf-8",".css":"text/css",".js":"text/javascript",".svg":"image/svg+xml",".webp":"image/webp",".png":"image/png",".woff2":"font/woff2",".txt":"text/plain",".xml":"application/xml"}
createServer(async(req,res)=>{
  try{
    const url=new URL(req.url,"http://localhost")
    const file=resolve(root,"."+(url.pathname==="/"?"/index.html":url.pathname))
    if(!file.startsWith(root+sep))throw new Error()
    const body=await readFile(file)
    res.writeHead(200,{"Content-Type":mime[extname(file)]||"application/octet-stream"})
    res.end(body)
  }catch{res.writeHead(404);res.end()}
}).listen(3000,"127.0.0.1",()=>console.log("http://127.0.0.1:3000"))
