import {createServer} from 'node:http'
import {networkInterfaces} from 'node:os'
import {DatabaseSync} from 'node:sqlite'
import {readFileSync} from 'node:fs'
import worker from './dist/server/index.js'
const sql=new DatabaseSync(':memory:')
sql.exec(readFileSync(new URL('./drizzle/0000_rooms.sql',import.meta.url),'utf8'))
const DB={prepare(query){const st=sql.prepare(query);return {bind(...args){return {first:()=>st.get(...args),run:()=>({meta:st.run(...args)})}}}}}
const port=Number(process.env.PORT)||4173
createServer(async(req,res)=>{
 try{
  const init={method:req.method,headers:req.headers}
  if(req.method==='POST')Object.assign(init,{body:req,duplex:'half'})
  const reply=await worker.fetch(new Request('http://localhost'+req.url,init),{DB})
  res.writeHead(reply.status,Object.fromEntries(reply.headers))
  res.end(Buffer.from(await reply.arrayBuffer()))
 }catch{res.writeHead(500);res.end('Server error')}
}).listen(port,'0.0.0.0',()=>{
 console.log('Type Rush is ready at http://localhost:'+port)
 for(const net of Object.values(networkInterfaces()).flat())if(net.family==='IPv4'&&!net.internal)console.log('Local network: http://'+net.address+':'+port)
})
