import {worldFor} from './worlds.js'
import {course} from './course.js'
import {fleet} from './vehicles.js'
const alphabet='ABCDEFGHJKLMNPQRSTUVWXYZ23456789'
const codeGen=()=>Array.from(crypto.getRandomValues(new Uint8Array(6)),i=>alphabet[i%32]).join('')
function response(body,status=200){return Response.json(body,{status,headers:{'Cache-Control':'no-store'}})}
const error=(msg,status=400)=>response({error:msg},status)
const read=(db,sql,...args)=>db.prepare(sql).bind(...args).first()
const write=(db,sql,...args)=>db.prepare(sql).bind(...args).run()
function view(room,token){
 return response({...room,now:Date.now(),me:room.players.find(p=>p.token===token)?.id,
  players:room.players.map(({token,last,...p})=>p)})
}
export async function api(request,db){
 if(request.method!=='POST'||!request.headers.get('content-type')?.includes('application/json'))return error('Invalid request')
 const raw=await request.text()
 if(raw.length>1000)return error('Request too long')
 let data
 try{data=JSON.parse(raw)}catch{return error('Invalid input')}
 if(!data||!['host','join','match','sync','start','leave'].includes(data.action))return error('Invalid action')
 const {action,token}=data
 if(typeof token!=='string'||!/^[-a-f0-9]{36}$/.test(token))return error('Invalid driver')
 const online=action==='match',enter=online||action==='join',create=action==='host'||online
 const driver={id:crypto.randomUUID().slice(0,8),token,name:String(data.name||'').replace(/[^a-zA-Z0-9 _-]/g,'').slice(0,12).trim()||'Rookie',
  vehicle:fleet.find(v=>v.id===data.vehicle)?.id||'sports',
  color:typeof data.color==='string'&&/^#[a-f0-9]{6}$/i.test(data.color)?data.color:'#eeeaff',
  paint:Number.isInteger(data.paint)&&data.paint>=0&&data.paint<6?data.paint:0,n:0,errors:0,finished:0}
 if(!create&&(typeof data.code!=='string'||!/^[A-Z0-9]{6}$/.test(data.code)))return error('Enter a six-character code.')
 if(create)await write(db,'DELETE FROM rooms WHERE updated < ?',Date.now()-1200000)
 if(online)await write(db,'DELETE FROM rooms WHERE open=1 AND updated<=?',Date.now()-12000)
 for(let attempt=0;attempt<6;attempt++){
  const now=Date.now()
  let row=online?await read(db,'SELECT * FROM rooms WHERE open=1 AND updated>? ORDER BY updated DESC LIMIT 1',now-12000):
   action==='host'?null:await read(db,'SELECT * FROM rooms WHERE code=?',data.code)
  if(!row&&!create)return error('Room not found. Check your code or create a new room.',404)
  const room=row?JSON.parse(row.state):{code:codeGen(),text:course(),map:worldFor(data.map).id,online,start:0,players:[]}
  const racing=room.start>0
  if(enter&&room.online&&!online)return error('Use Online Race to find an opponent.')
  if(enter&&racing)return error('That race has already started.')
  room.players=room.players.filter(p=>p.finished||now-p.last<(racing?45000:16000))
  if(row&&!room.players.length&&!create)return error('This room expired.',404)
  let player=room.players.find(p=>p.token===token)
  let changed=!row||row&&room.players.length!==JSON.parse(row.state).players.length
  if(!player&&(create||enter)){
   if(room.players.length>=8)return error('This room is full.')
   player={...driver,last:now}
   if(online)player.name=['Nova','Apex','Echo','Blaze'][room.players.length]
   const base=player.name.slice(0,9)
   for(let n=2;room.players.some(p=>p.name===player.name);n++)player.name=base+' '+n
   room.players.push(player);changed=true
  }
  if(!player)return error('Your connection expired. Join again.',404)
  if(action==='leave'){
   room.players=room.players.filter(p=>p!==player);changed=true
  }else if(action==='start'){
   if(player!==room.players[0]||room.online)return error('Only the host can start.')
   if(room.players.length<2)return error('Waiting for a second driver.')
   if(!racing){room.start=now+4000;changed=true}
  }else if(action==='sync'&&racing&&now>=room.start&&!player.finished){
   let n=Number(data.n)
   if(Number.isInteger(n)&&n>=0&&n!==player.n&&n<=room.text.length&&n<=(now-room.start)*.03+8){
    player.n=n;changed=true
    if(Number.isSafeInteger(data.errors)&&data.errors>=player.errors)player.errors=data.errors
    if(n===room.text.length)player.finished=now-room.start
   }
  }
  if(!racing&&room.online&&room.players.length>=2){room.start=now+4500;changed=true}
  if(changed||now-player.last>4000){
   player.last=now
   let key=room.code,state=JSON.stringify(room),open=Number(room.online&&!room.start&&!!room.players.length)
   let result=!room.players.length?await write(db,'DELETE FROM rooms WHERE code=? AND revision=?',key,row.revision):
    row?await write(db,'UPDATE rooms SET revision=revision+1,open=?,updated=?,state=? WHERE code=? AND revision=?',open,now,state,key,row.revision):
    await write(db,'INSERT OR IGNORE INTO rooms (code,revision,open,updated,state) VALUES (?,0,?,?,?)',key,open,now,state)
   if(!result.meta.changes)continue
  }
  return view(room,token)
 }
 return error('Server busy. Trying again.',503)
}
