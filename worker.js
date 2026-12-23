import {api} from './rooms.js'
import {assets} from './dist/assets.js'
export default {async fetch(req,env){
 const path=new URL(req.url).pathname
 if(path==='/api/room')return api(req,env.DB)
 const item=Object.hasOwn(assets,path)?assets[path]:null
 if(!item)return new Response('Not found',{status:404})
 const [type,content]=item
 let bytes
 if(Uint8Array.fromBase64)bytes=Uint8Array.fromBase64(content)
 else{
  const raw=atob(content)
  bytes=new Uint8Array(raw.length)
  for(let i=0;i<raw.length;i++)bytes[i]=raw.charCodeAt(i)
 }
 return new Response(bytes,{headers:{'Content-Type':type,'Cache-Control':path==='/'||type.startsWith('text/')?'no-cache':'public, max-age=1800'}})
}}
