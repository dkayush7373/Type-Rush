const prefix='typerush:v1:',memory=new Map()
let unavailable=false
export function toast(message,{type='info',duration=3000}={}){
 const box=document.getElementById('toasts')
 if(!box)return
 const item=document.createElement('div')
 item.className=type;item.textContent=message
 if(box.children.length>=3)box.firstChild.remove()
 box.append(item)
 if(box.showPopover&&!box.matches(':popover-open'))box.showPopover()
 setTimeout(()=>{item.remove();if(!box.childElementCount)box.hidePopover?.()},duration)
}
function fallback(){
 if(!unavailable)toast('Storage unavailable. Changes will last for this session.',{type:'error'})
 unavailable=true
}
function read(key,initial){
 let value=memory.get(key)
 if(!unavailable)try{value=localStorage.getItem(key);memory.set(key,value)}catch{fallback()}
 if(value==null)return initial
 try{return JSON.parse(value)}catch{toast('Invalid saved data. Using defaults.',{type:'error'});return initial}
}
export const get=(key,initial)=>read(prefix+key,initial)
export function set(key,value){
 const text=JSON.stringify(value)
 memory.set(prefix+key,text)
 if(!unavailable)try{localStorage.setItem(prefix+key,text)}catch{fallback()}
}
export function remove(key){
 memory.delete(prefix+key)
 if(!unavailable)try{localStorage.removeItem(prefix+key)}catch{fallback()}
}
export const bounded=(v,min,max,initial)=>Number.isFinite(v)&&v>=min&&v<=max?v:initial
const integer=(v,max=Number.MAX_SAFE_INTEGER)=>Number.isSafeInteger(v)&&v>=0&&v<=max
export function loadPrefs(defaults){
 const prev=read('rush.v1',{})||{},input=get('profile',prev)||{},data={...defaults}
 for(const k of ['sfx','expert','reduced'])if(typeof input[k]==='boolean')data[k]=input[k]
 for(const k of ['best','races'])if(integer(input[k]))data[k]=input[k]
 const name=get('playerName',input.name)
 if(typeof name==='string'&&/^[a-zA-Z0-9 _-]{1,12}$/.test(name)&&name.trim())data.name=name
 const xp=get('xp',prev)?.xp
 if(integer(xp))data.xp=xp
 if(integer(input.paint,5))data.paint=input.paint
 if(integer(input.cpu,3))data.cpu=input.cpu
 data.custom=Math.round(bounded(input.custom,10,120,50))
 if([1,2,4].includes(input.length))data.length=input.length
 data.volume=bounded(input.volume,0,100,data.volume)
 if(Array.isArray(input.records))data.records=input.records.filter(r=>r&&['Solo','Online','Friends'].includes(r.mode)&&integer(r.wpm)&&integer(r.accuracy,100)&&integer(r.ms)).slice(0,6)
 return data
}
export function savePrefs({name,xp,...profile},level){
 set('playerName',name);set('xp',{xp,level});set('profile',profile)
}
export function loadSettings(defaultMotion){
 const legacy=read('rush.v1',{})||{},saved=get('settings',{})||{}
 const settings={musicVolume:bounded(saved.musicVolume,0,1,bounded(legacy.volume,0,100,50)/100),sfxVolume:bounded(saved.sfxVolume,0,1,.7),
  effects:true,visualizer:false,engineSound:true,keyboardSound:true,haptics:false,highContrast:false,
  reducedMotion:typeof legacy.reduced==='boolean'?legacy.reduced:defaultMotion}
 for(const k of Object.keys(settings))if(typeof settings[k]==='boolean'&&typeof saved[k]==='boolean')settings[k]=saved[k]
 settings.textSize=['sm','md','lg'].includes(saved.textSize)?saved.textSize:'md'
 if(settings.reducedMotion||!settings.effects||navigator.hardwareConcurrency<4)settings.visualizer=false
 return settings
}
export function clearProgress(){
 try{
  const keys=Object.keys(localStorage).filter(k=>k.startsWith(prefix))
  for(const k of keys)localStorage.removeItem(k)
  localStorage.removeItem('rush.v1')
  memory.clear()
  return true
 }catch{fallback();return false}
}
