import {toast} from './storage.js'
function transact(mode,action){
 return new Promise((resolve,reject)=>{
  try{
   const open=indexedDB.open('typerush-music',1)
   open.onupgradeneeded=()=>{
    try{open.result.createObjectStore('tracks',{keyPath:'id'})}catch(err){reject(err)}
   }
   let blocked=false
   open.onerror=open.onblocked=()=>{blocked=true;reject(new Error('Music storage unavailable'))}
   open.onsuccess=()=>{
    try{
     if(blocked){open.result.close();return}
     const db=open.result,tx=db.transaction('tracks',mode)
     const request=action(tx.objectStore('tracks'))
     tx.oncomplete=()=>{db.close();resolve(request.result)}
     tx.onabort=tx.onerror=()=>{db.close();reject(tx.error)}
    }catch(err){reject(err)}
   }
  }catch(err){reject(err)}
 })
}
export async function readSongs(){
 try{
  const rows=await transact('readonly',s=>s.getAll())
  return rows.filter(r=>typeof r?.id==='string'&&!r.id.startsWith('synth-')&&typeof r.name==='string'&&r.name&&r.blob instanceof Blob&&r.size===r.blob.size&&r.size<=52428800&&Number.isFinite(r.duration)&&r.duration>=0&&Number.isFinite(r.importedAt)).sort((a,b)=>a.importedAt-b.importedAt)
 }catch{toast('Saved music unavailable. You can still import for this session.');return []}
}
export async function storeSong(track){
 try{await transact('readwrite',s=>s.put(track))}
 catch{toast('Could not save "'+track.name+'" permanently - it will play this session only.',{type:'error'})}
}
export async function deleteSong(id){
 try{await transact('readwrite',s=>id?s.delete(id):s.clear());return true}
 catch{toast('Could not update saved music. Changes will last for this session.',{type:'error'});return false}
}
export function validateFile(file){
 if(!(/^audio\//i.test(file.type)||(!file.type&&/\.(mp3|m4a|wav|ogg|aac|flac)$/i.test(file.name))))return 'Unsupported file type: '+file.name
 if(file.size>52428800)return 'File too large (max 50 MB): '+file.name
 return ''
}
