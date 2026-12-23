import {unlock} from './badges.js'
import {readSongs,storeSong,deleteSong,validateFile} from './library.js'
import {toast,get,set} from './storage.js'
// Generated procedurally via Web Audio API - no external audio files.
export const tracks=[
 ['Midnight Run',110,[45,41,48,43]],['Neon Drift',108,[40,43,45,48]],
 ['Palm Coast',94,[43,47,48,50]],['Afterglow',90,[38,34,41,36]],
 ['Turbo Pulse',110,[45,43,38,40]],['Neon Coast',106,[40,43,45,48]],['Last Exit',92,[38,34,41,36]]
].map(([name,bpm,chords],i)=>({id:'synth-'+i,name,bpm,chords,duration:256*15/bpm}))
let currentAudio,source,url,generation=0
let ctx,musicBus,sfxBus,tick,origin=0,step=0,offset=0,wasPlaying=false
const voices=new Set()
const settings=get('settings',{})||{}
export let current=tracks.find(t=>t.id===settings.lastTrack)||tracks[0]
export let playing=false,shuffle=settings.shuffle===true,repeat=['off','one','all'].includes(settings.repeat)?settings.repeat:'all'
let musicVolume=valid(settings.musicVolume,.5),sfxVolume=valid(settings.sfxVolume,.7)
function valid(n,fallback){return typeof n==='number'&&n>=0&&n<=1?n:fallback}
export function remember(patch){
 set('settings',{...get('settings',{}),...patch})
}
function update(){
 window.dispatchEvent(new Event('radiochange'))
 if('mediaSession' in navigator&&window.MediaMetadata){
  navigator.mediaSession.metadata=new MediaMetadata({title:current.name,artist:'Type Rush'})
  navigator.mediaSession.playbackState=playing?'playing':'paused'
 }
}
export function init(){
 if(!currentAudio){
  currentAudio=new Audio()
  currentAudio.onended=()=>repeat==='one'?play():advance(1,true)
  currentAudio.onerror=()=>{
   if(current.blob&&currentAudio.error&&url)rejectSong(current)
  }
  currentAudio.onloadedmetadata=()=>{
   if(!current.blob||!Number.isFinite(currentAudio.duration))return
   if(current.duration!==currentAudio.duration){current.duration=currentAudio.duration;storeSong(current)}
   currentAudio.currentTime=offset;update()
  }
 }
 if(!window.AudioContext){currentAudio.volume=musicVolume;return}
 if(!ctx){
  ctx=new AudioContext()
  musicBus=ctx.createGain();sfxBus=ctx.createGain()
  source=ctx.createMediaElementSource(currentAudio);source.connect(musicBus)
  musicBus.connect(ctx.destination);sfxBus.connect(ctx.destination)
  musicBus.gain.value=musicVolume;sfxBus.gain.value=sfxVolume
  if('mediaSession' in navigator)for(const [name,fn] of Object.entries({play:()=>play(),pause,nexttrack:next,previoustrack:prev})){
   try{navigator.mediaSession.setActionHandler(name,fn)}catch{}
  }
 }
 if(ctx.state==='suspended')ctx.resume().catch(()=>toast('Tap play to start music'))
}
export function setMusicVolume(v){
 musicVolume=valid(v,.5)
 if(musicBus)musicBus.gain.value=musicVolume
 else if(currentAudio)currentAudio.volume=musicVolume
 remember({musicVolume})
}
export function setSfxVolume(v){
 sfxVolume=valid(v,.7)
 if(sfxBus)sfxBus.gain.value=sfxVolume
 remember({sfxVolume})
}
export const levels=()=>({musicVolume,sfxVolume})
function note(freq,duration,amount,wave='sine',delay=0,end=freq,bus=sfxBus){
 if(!ctx||bus===sfxBus&&!sfxVolume)return
 const t=ctx.currentTime+Math.max(0,delay),osc=ctx.createOscillator(),gain=ctx.createGain()
 osc.type=wave;osc.frequency.setValueAtTime(freq,t);osc.frequency.exponentialRampToValueAtTime(end,t+duration)
 gain.gain.setValueAtTime(.0001,t);gain.gain.linearRampToValueAtTime(amount,t+.006);gain.gain.exponentialRampToValueAtTime(.0001,t+duration)
 osc.connect(gain);gain.connect(bus);osc.start(t);osc.stop(t+duration)
 if(bus===musicBus){voices.add(osc);osc.onended=()=>voices.delete(osc)}
}
// Keep the engine independent of the music transport and typing cues.
let motor
export function engine(rpm=0,tier=0){
 if(!rpm||!ctx||!sfxVolume){
  if(motor){
   const t=ctx.currentTime
   motor.gain.gain.setTargetAtTime(0,t,.015)
   for(const osc of motor.voices)osc.stop(t+.08)
   motor=null
  }
  return
 }
 const t=ctx.currentTime
 if(!motor){
  const gain=ctx.createGain(),filter=ctx.createBiquadFilter()
  gain.gain.value=0;filter.type='lowpass';filter.connect(gain);gain.connect(sfxBus)
  const voices=['triangle','sawtooth','triangle'].map(type=>{
   const osc=ctx.createOscillator()
   osc.type=type;osc.frequency.value=44;osc.connect(filter);osc.start(t)
   return osc
  })
  motor={gain,filter,voices}
 }
 if(motor.rpm===rpm&&motor.tier===tier)return
 const gear=Math.min(4,Math.floor((rpm-900)/1500))
 const hz=36+(rpm-900)*.022-gear*18
 if(gear>motor.gear)note(138,.09,.045,'triangle',0,62)
 motor.voices.forEach((osc,i)=>osc.frequency.setTargetAtTime(hz*[1,2.015,3.01][i],t,.055))
 motor.filter.frequency.setTargetAtTime(hz*(3.4+tier*.3),t,.055)
 motor.gain.gain.setTargetAtTime(.014+rpm*.000004+tier*.002,t,.045)
 Object.assign(motor,{rpm,tier,gear})
}
let lastKey=-Infinity,keyboard=true,analyser,beatFrame
export function configure(settings){
 keyboard=settings.keyboardSound
 const on=settings.visualizer&&!settings.reducedMotion&&settings.effects&&!(navigator.hardwareConcurrency<4)
 if(!ctx)return
 if(!on&&analyser){
  cancelAnimationFrame(beatFrame);musicBus.disconnect(analyser);analyser=null
  document.documentElement.style.removeProperty('--beat')
 }
 if(!on||analyser)return
 analyser=ctx.createAnalyser();analyser.fftSize=128;musicBus.connect(analyser)
 const bins=new Uint8Array(analyser.frequencyBinCount)
 function pulse(){
  analyser.getByteFrequencyData(bins)
  document.documentElement.style.setProperty('--beat',bins[0]/255)
  beatFrame=requestAnimationFrame(pulse)
 }
 pulse()
}
export function fx(kind){
 if(!ctx||!sfxVolume)return
 if(kind==='key'){
  if(!keyboard||ctx.currentTime-lastKey<.03)return
  lastKey=ctx.currentTime;note(880,.025,.05,'square')
 }else if(kind==='bad')note(220,.09,.12,'sawtooth',0,110)
 else if(kind==='boost')[523.25,659.25,784].forEach((n,i)=>note(n,.1,.12,'triangle',i*.05))
 else if(kind==='finish')[440,554.37,659.25].forEach((n,i)=>note(n,.2,.15,'triangle',i*.1))
 else if(kind==='pb')[880,1109,1318,1760,2217].forEach((n,i)=>note(n,.24,.085,'sine',i*.09))
 else if(kind==='countdown'||kind==='go')note(kind==='go'?880:660,.12,.15)
 else note(420,.13,.13,'sine',0,670)
}
function beat(){
 const now=ctx.currentTime,dt=15/current.bpm
 if(now-origin>=current.duration){
  if(repeat==='one'){origin+=current.duration;step=0}
  else{advance(1,true);return}
 }
 step=Math.max(step,Math.floor((now-origin)/dt))
 while(step<256&&origin+step*dt<now+.1){
  const root=current.chords[Math.floor(step/16)%4],freq=v=>440*2**((v-69)/12)
  const tone=(f,d,g,w='sine',end=f)=>note(f,d,g,w,origin+step*dt-now,end,musicBus)
  if(step%4===0)tone(135,.25,.4,'sine',36)
  if(step%8===4)tone(240,.14,.12,'triangle',95)
  if(step%2===0)tone(freq(root-12),.27,.29,'triangle')
  if(step%16===0)for(let i of [0,7,12,19])tone(freq(root+i),2.7,.09,'triangle')
  tone(freq(root+[12,19,24,26,31,26,24,19][(step+tracks.indexOf(current)*2)%8]),.32,.055)
  if(step%2)tone(7600,.048,.022,'square',4200)
  step++
 }
}
export function position(){return !playing?offset:current.blob?currentAudio.currentTime:Math.max(0,ctx.currentTime-origin)}
export function pause(){
 offset=position();playing=false;clearInterval(tick);generation++
 if(url){
  currentAudio.pause();currentAudio.removeAttribute('src');currentAudio.load()
  URL.revokeObjectURL(url);url=null
 }
 for(const osc of voices)osc.stop()
 voices.clear();update()
}
export async function play(id=current.id){
 init()
 const track=tracks.find(t=>t.id===id)||tracks[0]
 if(playing)pause()
 if(track!==current||offset>=track.duration)offset=0
 current=track;remember({lastTrack:current.id})
 if(track.blob){
  const seq=++generation
  try{
   url=URL.createObjectURL(track.blob);currentAudio.src=url;currentAudio.load()
   playing=true;update()
   await currentAudio.play()
  }catch(err){
   if(generation!==seq)return
   if(err.name==='NotSupportedError')rejectSong(track)
   else{pause();toast('Tap play to start music')}
  }
  return
 }
 if(!ctx){toast('Generated music needs Web Audio.');return}
 playing=true;origin=ctx.currentTime-offset;step=Math.floor(offset*current.bpm/15)
 beat();tick=setInterval(beat,25);update()
}
function advance(dir,automatic=false){
 const index=tracks.indexOf(current)
 if(automatic&&repeat==='off'&&index===tracks.length-1){pause();offset=0;return}
 const delta=shuffle?1+Math.floor(Math.random()*(tracks.length-1)):dir
 pause();offset=0;play(tracks[(index+delta+tracks.length)%tracks.length].id)
}
export const next=()=>advance(1),prev=()=>advance(-1)
export function seek(t){
 const resume=playing
 pause();offset=Math.min(current.duration,Math.max(0,t))
 if(resume)play()
}
export function toggleShuffle(){shuffle=!shuffle;remember({shuffle});update()}
export function cycleRepeat(){repeat=({off:'one',one:'all',all:'off'})[repeat];remember({repeat});update()}
function suspend(){if(playing){wasPlaying=true;pause()}}
function restore(){if(wasPlaying&&!document.hidden){wasPlaying=false;play()}}
document.addEventListener('visibilitychange',()=>document.hidden?suspend():restore())
window.addEventListener('pagehide',e=>{suspend();if(!e.persisted)destroy()})
window.addEventListener('pageshow',restore)
let loaded
export function loadLibrary(){
 return loaded??=readSongs().then(rows=>{
  tracks.push(...rows)
  if(!playing&&current===tracks[0])current=tracks.find(t=>t.id===settings.lastTrack)||current
  update()
 })
}
export async function importFiles(files){
 init();await loadLibrary()
 for(const file of files){
  const error=validateFile(file)
  if(error){toast(error,{type:'error'});continue}
  const base=file.name.replace(/\.[^.]+$/,'')||file.name
  let name=base,n=2
  while(tracks.some(t=>t.name===name))name=base+' ('+(n++)+')'
  let duration=0
  if(ctx&&file.size<8388608){
   try{duration=(await ctx.decodeAudioData(await file.arrayBuffer())).duration}
   catch{toast('Could not play '+name,{type:'error'});continue}
  }
  const track={id:crypto.randomUUID?.()||Date.now()+'-'+Math.random(),name,blob:file,size:file.size,duration,importedAt:Date.now()}
  tracks.push(track);update();await storeSong(track);unlock(false,false,false,false,false,false,true)
 }
}
function rejectSong(track){
 toast('Could not play '+track.name,{type:'error'});removeTrack(track)
}
export async function removeTrack(track){
 if(!track.blob||!tracks.includes(track))return
 if(track===current){pause();offset=0;current=tracks[0];remember({lastTrack:current.id})}
 tracks.splice(tracks.indexOf(track),1);update()
 await deleteSong(track.id)
}
export function destroy(){
 engine();pause();cancelAnimationFrame(beatFrame);source?.disconnect();ctx?.close()
}
