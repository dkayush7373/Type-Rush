import {createServer} from 'node:http'
import {DatabaseSync} from 'node:sqlite'
import {readFileSync} from 'node:fs'
import {assets} from './build.mjs'
import {api} from './rooms.js'
export function localDB(){
 const sql=new DatabaseSync(':memory:')
 sql.exec(readFileSync('drizzle/0000_rooms.sql','utf8'))
 return {prepare(query){const st=sql.prepare(query);return {bind(...args){return {first:()=>st.get(...args),run:()=>({meta:st.run(...args)})}}}}}
}
if(process.argv[1]?.endsWith('dev.mjs')){
 const db=localDB()
 let data=await assets()
 createServer(async(req,res)=>{
  try{
   const path=req.url.split('?')[0]
   if(path==='/api/room'){
    const response=await api(new Request('http://localhost'+path,{method:req.method,body:req,duplex:'half',headers:req.headers}),db)
    res.writeHead(response.status,Object.fromEntries(response.headers));res.end(await response.text());return
   }
   if(path==='/')data=await assets()
   if(!Object.hasOwn(data,path)){res.writeHead(404);res.end();return}
   const [type,bytes]=data[path];res.setHeader('Content-Type',type);res.end(Buffer.from(bytes,'base64'))
  }catch(e){console.error(e);res.writeHead(500);res.end('Server error')}
 }).listen(Number(process.env.PORT||process.argv[process.argv.indexOf('--port')+1]||4173)||4173,'0.0.0.0')
}
