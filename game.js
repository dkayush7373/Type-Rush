import {paintWeather} from './weather.js'
import {worlds,worldFor} from './worlds.js'
import {availableTheme} from './themes.js'
import {badges,unlock} from './badges.js'
import {inputDelta,boostStage} from './input.js'
import {xpGained,levelFromXp,levelProgress,modeName,recordRun,leaderboard,speedChart,heatmap} from './progress.js'
import {fleet,unlocked,mountCars} from './vehicles.js'
import {raceState,setRaceState} from './race-state.js'
import {loadSettings,loadPrefs,savePrefs,get,set,toast as message} from './storage.js'
import {createIcons,Pencil,CarFront,Trophy,Settings,Globe,Users,Keyboard,Play,Pause,SkipForward,Maximize,Minimize,X,Volume2,VolumeX,Copy,Link} from 'lucide'
import {draw,paints,resizeScene,postcard} from './scene.js'
import * as audio from './audio.js'
import {pickPassage,score,dailyCourse} from './course.js'
const $=id=>document.getElementById(id),icons=()=>createIcons({icons:{Pencil,CarFront,Trophy,Settings,Globe,Users,Keyboard,Play,Pause,SkipForward,Maximize,Minimize,X,Volume2,VolumeX,Copy,Link}})
const modal=$('modal'),keys=$('type-input'),home=$('home'),race=$('race')
let prefs={name:'Rookie',xp:0,paint:0,sfx:true,volume:35,reduced:matchMedia('(prefers-reduced-motion: reduce)').matches,length:2,expert:false,cpu:1,records:[]}
prefs=loadPrefs(prefs)
const settings=loadSettings(prefs.reduced)
function applySettings(){
 audio.configure(settings)
 prefs.reduced=settings.reducedMotion
 document.documentElement.dataset.size=settings.textSize
 document.documentElement.classList.toggle('contrast',settings.highContrast)
 document.documentElement.classList.toggle('still',settings.reducedMotion)
 audio.remember({...settings,...audio.levels()})
}
audio.setMusicVolume(settings.musicVolume);audio.setSfxVolume(settings.sfxVolume);applySettings()
const driverLevel=()=>levelFromXp(prefs.xp)
prefs.vehicle=unlocked(get('vehicle'),driverLevel())
const savedColor=get('color')
prefs.color=typeof savedColor==='string'&&/^#[a-f0-9]{6}$/i.test(savedColor)?savedColor:paints[prefs.paint]
function save(){
 savePrefs(prefs,levelFromXp(prefs.xp))
 $('name').textContent=prefs.name;$('lvl').textContent='LV '+(levelFromXp(prefs.xp))
 $('xp').style.width=levelProgress(prefs.xp)+'%'
 document.querySelectorAll('.sound').forEach(b=>{
  b.innerHTML='<i data-lucide="'+(prefs.sfx?'volume-2':'volume-x')+'"></i>'
  b.setAttribute('aria-pressed',prefs.sfx);b.title='Sound effects '+(prefs.sfx?'on':'off')
 });icons()
}
const sound=kind=>{if(prefs.sfx)audio.fx(kind)}
const btn=(id,label,primary=true)=>'<button class="'+(primary?'primary':'secondary')+'" id="'+id+'">'+label+'</button>'
function panel(title,body,close=true){
 delete modal.dataset.screen
 modal.innerHTML=(close?'<button class="close" aria-label="Close" id="close"><i data-lucide="x"></i></button>':'')+'<h2 id="panelTitle">'+title+'</h2>'+body
 modal.setAttribute('aria-labelledby','panelTitle')
 if(!modal.open)modal.showModal()
 if(close)$('close').onclick=back
 icons()
}
function options(id,items,current,fn){
 const group=$(id)
 group.innerHTML=items.map((label,i)=>'<button aria-pressed="'+(i===current)+'" class="'+(i===current?'chosen':'')+'">'+label+'</button>').join('')
 Array.from(group.children).forEach((b,i)=>b.onclick=()=>{options(id,items,i,fn);fn(i);save()})
}
async function openGarage(){
 panel('Garage','<p id="loadingGarage">Loading vehicles…</p>')
 try{
  const {garage}=await import('./garage.js')
  if(modal.open&&$('loadingGarage'))garage({$,panel,back,prefs,level:driverLevel()})
 }catch{if($('loadingGarage'))$('loadingGarage').textContent='Garage unavailable. Close and try again.'}
}
$('garage').onclick=openGarage
$('profile').onclick=()=>{
 panel('Driver profile','<form id="edit"><label for="driver">Driver name</label><input id="driver" maxlength="12" required pattern="[a-zA-Z0-9 _\\-]+" autocomplete="off"><p>Choose a nickname for this device. Use up to 12 letters, numbers, spaces, hyphens or underscores.</p>'+btn('apply','Save name')+'</form>')
 $('driver').value=prefs.name;$('driver').select()
 $('edit').onsubmit=e=>{e.preventDefault();prefs.name=$('driver').value.trim()||'Rookie';save();back()}
}
$('settings').onclick=async()=>{
 panel('Settings','<p id="loadingSettings">Loading preferences…</p>')
 try{
  const {settingsPanel}=await import('./settings.js')
  if(modal.open&&$('loadingSettings'))settingsPanel({$,panel,settings,apply:applySettings,back,level:driverLevel()})
 }catch{if($('loadingSettings'))$('loadingSettings').textContent='Settings unavailable. Close and try again.'}
}
const metrics=items=>'<div class="metrics">'+items.map(([v,k])=>'<span><b>'+v+'</b>'+k+'</span>').join('')+'</div>'
$('stats').onclick=()=>{
 const rows=leaderboard()
 const board=rows.length?rows.map((r,i)=>'<div class="row"><div><strong>#'+(i+1)+' · '+r.wpm+' WPM</strong> · '+r.accuracy+'% · '+time(r.ms)+'<br><small>'+new Date(r.date).toLocaleDateString()+' · '+fleet.find(v=>v.id===r.vehicle).name+' · '+r.mode+'</small></div></div>').join(''):'<p>No races yet. Finish a Solo Race to appear here.</p>'
 const a=prefs.records
 panel('Leaderboard',metrics([[prefs.races||0,'Races'],[prefs.best||0,'Best WPM'],[prefs.xp,'Total XP']])+board+badges()+'<div class="field">Recent races</div>'+(a.length?a.slice(0,6).map(r=>'<div class="row"><strong>'+r.mode+'</strong><span>'+r.wpm+' WPM</span><span>'+r.accuracy+'%</span><b>'+time(r.ms)+'</b></div>').join(''):'<p>Finish a race to set your first record on this device.</p>')+btn('apply','Done'))
 $('apply').onclick=back
}
$('help').onclick=()=>{
 const steps=[
  ['car-front','Choose Solo Race, a distance, and your rivals.'],
  ['keyboard','Type each highlighted character, including spaces. Retry a miss.'],
  ['globe','Charge nitro at 10, 25 and 50 clean keys. Reach 100 for Hyperdrive and 200 for Legend.'],
  ['trophy','Finish the passage to earn XP and unlock new rides.'],
  ['settings','Adjust typing size, sound and motion in Settings.']
 ]
 panel('How to play',steps.map(([icon,label])=>'<div class="row"><i data-lucide="'+icon+'"></i><p>'+label+'</p></div>').join('')+'<p class="pcOnly">Enter · Start &nbsp; Esc · Close or quit &nbsp; Tab · Restart<br>Space · Play or pause &nbsp; M · Mute music</p>'+btn('apply','Got it'))
 $('apply').onclick=back
}
document.querySelectorAll('.sound').forEach(b=>b.onclick=()=>{prefs.sfx=!prefs.sfx;if(!prefs.sfx)audio.engine();if(game)game.rendered=false;save()})
function radio(){
 const {playing,current:{name:title}}=audio
 $('wave').classList.toggle('playing',playing);$('track').textContent=title
 $('play').innerHTML='<i data-lucide="'+(playing?'pause':'play')+'"></i>'
 $('play').setAttribute('aria-label',playing?'Pause music':'Play music');icons()
}
window.addEventListener('radiochange',radio)
radio()
$('play').onclick=()=>audio.playing?audio.pause():audio.play()
$('skip').onclick=audio.next
$('track').onclick=async()=>{
 panel('Playlist','<p id="loadingMusic">Loading tracks…</p>')
 try{
  const {playlist}=await import('./playlist.js')
  await audio.loadLibrary()
  if(modal.open&&$('loadingMusic'))playlist({$,panel})
 }catch{if($('loadingMusic'))$('loadingMusic').textContent='Playlist unavailable. Close and try again.'}
}
document.addEventListener('click',e=>{audio.init();audio.configure(settings);if(e.target.closest('button'))sound('click')},true)
if('indexedDB' in window)audio.loadLibrary()
window.addEventListener('dragover',e=>{if(e.dataTransfer.types.includes('Files'))e.preventDefault()})
window.addEventListener('drop',e=>{
 if(!e.dataTransfer.files.length||game)return
 e.preventDefault()
 audio.importFiles(Array.from(e.dataTransfer.files))
 if(!$('list')||!modal.open)$('track').click()
})
let circuit=worldFor(get('map'))
function trackButton(){
 return '<button id="circuit"><canvas aria-hidden="true"></canvas><span>'+circuit.name+'<small>'+circuit.place+'</small></span><b>Change</b></button>'
}
function bindCircuit(returnTo){
 postcard($('circuit').firstChild,circuit.id)
 $('circuit').onclick=()=>{
  panel('Choose a track','<div id="tracks">'+worlds.map(w=>'<button aria-pressed="'+(w===circuit)+'"><canvas aria-hidden="true"></canvas><strong>'+w.name+'</strong><small>'+w.place+'</small></button>').join('')+'</div>')
  $('modal').dataset.screen='tracks'
  $('close').onclick=returnTo
  Array.from($('tracks').children).forEach((card,i)=>{
   postcard(card.firstChild,worlds[i].id)
   card.onclick=()=>{circuit=worlds[i];set('map',circuit.id);returnTo()}
  })
 }
}
function solo(){
 const challenge=dailyCourse(),daily=get('daily')
 const best=daily?.day===challenge.day&&Number.isSafeInteger(daily.best)&&daily.best>0?daily.best:0
 panel('Solo race',trackButton()+'<div class="field">Race length</div><div class="options" id="length"></div><div class="field">Text</div><div class="options" id="level"></div><div class="field">Rivals</div><div id="cpu" class="options"></div><label id="customPace" hidden><span id="paceLabel"></span><input type="range" min="10" max="120" id="paceInput" aria-label="Custom WPM"></label><p id="pace"></p><label id="ghostOption" hidden>Race my best pace<input type="checkbox" id="ghostToggle"></label>'+btn('launch','Start race')+btn('daily','Daily Challenge · '+(best?best+' WPM':'Classic'),false))
 bindCircuit(solo)
 options('length',['Sprint','Classic','Endurance'],[1,2,4].indexOf(prefs.length),i=>prefs.length=[1,2,4][i])
 options('level',['Lowercase','Punctuation'],Number(prefs.expert),i=>prefs.expert=!!i)
 $('ghostToggle').checked=get('ghost',false)===true
 $('ghostToggle').onchange=e=>set('ghost',e.target.checked)
 const updatePace=()=>{$('paceLabel').textContent=prefs.custom+' WPM'}
 $('paceInput').value=prefs.custom;updatePace()
 $('paceInput').oninput=e=>{prefs.custom=+e.target.value;updatePace()}
 $('paceInput').onchange=save
 const pace=i=>{$('customPace').hidden=i!==3;$('ghostOption').hidden=i!==0;$('pace').textContent=['Race the clock on an empty track.','Two computer rivals at 25 and 40 WPM.','Two computer rivals at 60 and 85 WPM.','Set the fastest rival. The second drives at 80% pace.'][i]}
 pace(prefs.cpu)
 options('cpu',['Alone','Cruise','Turbo','Custom'],prefs.cpu,i=>{prefs.cpu=i;pace(i)})
 $('launch').onclick=()=>begin()
 $('daily').onclick=()=>begin(null,0,challenge)
}
$('solo').onclick=solo
let session=null,game=null,frame,lastPassage=0
function back(){
 if(session)leave()
 if(game){
  cancelAnimationFrame(frame);audio.engine()
  if(raceState!=='finished')setRaceState('quit')
  setRaceState('idle');game=null
 }
 modal.close();race.hidden=true;home.hidden=false;keys.blur()
}
modal.addEventListener('cancel',e=>{e.preventDefault();back()})
modal.onclick=e=>{if(e.target===modal){const b=modal.getBoundingClientRect();if(e.clientX<b.left||e.clientX>b.right||e.clientY<b.top||e.clientY>b.bottom)back()}}
async function request(s,action,extra={}){
 const resp=await fetch('/api/room',{method:'POST',headers:{'content-type':'application/json'},body:JSON.stringify({action,code:s.code,token:s.token,...extra}),keepalive:action==='leave',signal:AbortSignal.timeout(7000)})
 const data=await resp.json()
 if(!resp.ok)throw Object.assign(new Error(data.error),{status:resp.status})
 return data
}
function leave(){
 let s=session;session=null;clearTimeout(s.poll)
 if(s.code&&s.finish&&!s.confirmed)request(s,'sync',s.finish).catch(()=>{})
 else if(s.code&&!game?.end)request(s,'leave').catch(()=>{})
}
window.addEventListener('pagehide',()=>{if(session)leave()})
function friendMenu(code=''){
 panel('Play with friends',trackButton()+'<p>The host picks the track for 2–8 drivers. Share codes only with friends. Your nickname and vehicle appear in the room.</p>'+btn('host','Create room')+'<label for="codeInput">Or enter a room code</label><form id="joinForm"><input id="codeInput" maxlength="6" autocomplete="off" required placeholder="ABC123">'+btn('join','Join room',false)+'</form><div class="notice" role="alert"></div>')
 bindCircuit(()=>friendMenu(code))
 $('codeInput').value=code
 $('host').onclick=()=>connect('host');$('joinForm').onsubmit=e=>{e.preventDefault();connect('join',$('codeInput').value.toUpperCase().trim())}
}
$('friends').onclick=()=>friendMenu()
$('online').onclick=()=>connect('match')
function notice(t){const n=modal.querySelector('.notice');if(n)n.textContent=t;else message(t)}
function connect(action,code){
 if(session)leave()
 const s=session={token:Array.from(crypto.getRandomValues(new Uint8Array(18)),n=>n.toString(16).padStart(2,'0')).join(''),action,code}
 panel(action==='match'?'Online race':'Friend room','<p id="wait">Connecting…</p><div id="room"></div><div id="players"></div><div class="notice" role="alert"></div>'+btn('fallback',action==='match'?'Play solo instead':'Cancel',false))
 $('fallback').onclick=()=>{back();if(action==='match')solo()}
 sync(s,action)
}
async function copy(value,b){
 try{await navigator.clipboard.writeText(value);let text=b.innerHTML;b.textContent='Copied!';setTimeout(()=>b.innerHTML=text,1500)}
 catch{notice('Copy this manually  '+value)}
}
function lobby(s,data){
 const host=data.me===data.players[0].id
 $('wait').textContent=worldFor(data.map).name+' · '+(data.online?'Looking for another driver…':host?'Share the room code or invite link. Choose Start race when your friends are ready.':'Waiting for the host to start.')
 if(!data.online&&(!$('code')||host!==s.host)){
  s.host=host
  $('room').innerHTML='<div class="row"><b id="code">'+s.code+'</b><button id="copy"><i data-lucide="copy"></i>Copy</button></div>'+btn('link','Copy invite link',false)+(host?btn('start','Start race'):'')
  icons()
  $('copy').onclick=()=>copy(s.code,$('copy'))
  $('link').onclick=()=>copy(location.origin+'/?room='+s.code,$('link'))
  if(host)$('start').onclick=()=>{s.starting=true;wake(s)}
 }
 if($('start')){
  $('start').disabled=data.players.length<2||s.starting
  $('start').textContent=data.players.length<2?'Waiting for a friend':'Start race · '+data.players.length+'/8'
 }
 $('players').innerHTML=data.players.map(p=>'<div class="row"><strong>'+p.name+(p.id===data.me?' · You':'')+'</strong><b>'+(data.online?'Searching':p===data.players[0]?'Host':'Ready')+'</b></div>').join('')
}
function wake(s){clearTimeout(s.poll);if(!s.busy)sync(s)}
async function sync(s,action=s.starting?'start':'sync'){
 if(s!==session||s.busy)return
 s.busy=true
 try{
  const sent=Date.now()
  const data=await request(s,action,{name:prefs.name,paint:prefs.paint,vehicle:prefs.vehicle,color:prefs.color,map:circuit.id,n:game?.n||0,errors:game?.errors||0})
  if(s!==session){if(['host','join','match'].includes(action))request({...s,code:data.code},'leave').catch(()=>{});return}
  s.code=data.code;s.data=data;s.starting=false
  if(modal.open&&modal.querySelector('.notice'))notice('')
  if(!data.start)lobby(s,data)
  else{
   if(!game)begin(data,Date.now()+data.start-data.now-(Date.now()-sent)/2)
   else{
    const rivals=data.players.filter(p=>p.id!==data.me)
    const changed=rivals.length!==game.rivals.length
    game.rivals=rivals
    if(changed&&!game.end)game.project=mountCars($('road'),game,prefs)
    game.rendered=false
   }
   if(game.end){
    const elapsed=data.players.find(p=>p.id===data.me)?.finished
    if(elapsed&&!s.confirmed){
     s.confirmed=true;game.end=game.start+elapsed
     results()
    }else if(s.confirmed)standings()
    if(data.players.every(p=>p.finished))s.complete=true
   }
  }
 }catch(e){
  if(session!==s)return
  s.starting=false
  if(!s.data||e.status===404){
   session=null
   panel('Connection issue','<p id="reason"></p>'+btn('retry','Try again')+btn('menu','Main menu',false))
   $('reason').textContent=e.status===404||e.status===400?e.message:'Could not reach the race server. Please check your connection.'
   $('retry').onclick=()=>{back();if(s.action==='match')connect('match');else friendMenu()}
   $('menu').onclick=back
   if(game){cancelAnimationFrame(frame);audio.engine()}
   return
  }
  notice(e.status===400?e.message:'Reconnecting…')
 }finally{
  s.busy=false
  if(s===session&&!s.complete)s.poll=setTimeout(()=>sync(s),s.starting?1:!game?850:game.end&&s.confirmed?1000:360)
 }
}
function time(ms){return Math.floor(ms/60000)+':'+String(Math.floor(ms/1000)%60).padStart(2,'0')+'.'+Math.floor(ms/100)%10}
function sizeRace(){
 const vp=window.visualViewport
 if(vp){race.style.height=vp.height+'px';race.style.top=vp.offsetTop+'px'}
 if(game&&vp&&!modal.open){
  const keyboard=vp.height<window.innerHeight*.8
  if(game.keyboard&&!keyboard&&raceState==='racing'&&!fine.matches)pauseRace()
  game.keyboard=keyboard
  if(keyboard)$('dash').scrollIntoView?.({block:'end'})
 }
 const world=$('world')
 if(!race.hidden){
  resizeScene(world,Math.min(world.clientHeight,$('dash').getBoundingClientRect().top-world.getBoundingClientRect().top))
  const weather=$('weather')
  weather.width=world.clientWidth;weather.height=world.clientHeight
  if(game)game.lastWeather=-100
 }
 if(game&&!game.end){game.rendered=false;showText()}
}
window.visualViewport?.addEventListener('resize',sizeRace)
window.visualViewport?.addEventListener('scroll',sizeRace)
function pauseRace(){
 if(raceState!=='racing')return
 if(game.n===game.text.length){finish();return}
 setRaceState('paused');game.pausedAt=Date.now();cancelAnimationFrame(frame);audio.engine()
 panel(session?'Race still live':'Paused',(session?'<p>The race clock continues for everyone.</p>':'')+btn('continue','Click / tap to continue')+btn('menu','Quit race',false),false)
 $('continue').onclick=resumeRace;$('menu').onclick=back
}
function resumeRace(){
 if(raceState!=='paused')return
 if(!session)game.start+=Date.now()-game.pausedAt
 game.prev=Date.now();game.rendered=false
 modal.close();setRaceState('racing');keys.blur();keys.focus({preventScroll:true});keys.setSelectionRange(game.n,game.n);loop()
}
window.addEventListener('blur',pauseRace)
document.addEventListener('visibilitychange',()=>{if(document.hidden)pauseRace()})
function begin(data,start=0,daily=null){
 setRaceState('countdown')
 $('road').dataset.theme=availableTheme(get('theme'),driverLevel())
 modal.close();home.hidden=true;race.hidden=false;sizeRace()
 const chosen=data||daily||pickPassage(prefs.length,prefs.expert,lastPassage)
 if(!data)lastPassage=chosen.id
 const text=chosen.text
 const bots=!data&&prefs.cpu?(prefs.cpu===1?[25,40]:prefs.cpu===2?[60,85]:[Math.round(prefs.custom*.8),prefs.custom]).map((speed,i)=>({name:i?'Blitz':'Luna',speed,n:0,paint:paints[i+1],finished:0})):[]
 const map=data?worldFor(data.map).id:circuit.id
 $('road').dataset.map=map
 game={text,daily,map,lastWeather:-100,samples:[0],sampleAt:1000,mode:data?data.online?'Online':'Friends':'Solo',rivals:data?data.players.filter(p=>p.id!==data.me):bots,n:0,correct:0,prevValue:'',events:[],pending:false,errors:0,streak:0,combo:'',boost:0,start,end:0,dist:0,prev:0,last:'',bad:false}
 if(!data){
  const best=get('pb',{})?.[modeName(daily?2:prefs.length,daily?false:prefs.expert)]
  if(!prefs.cpu&&get('ghost')===true&&Number.isSafeInteger(best)&&best>0)game.ghost=best
  else if(!prefs.cpu&&get('ghost')===true)message('Finish this mode to set a ghost pace.')
 }
 game.project=mountCars($('road'),game,prefs)
 $('rank').classList.toggle('pack',game.rivals.length>3)
 keys.value='';game.focused=false;race.classList.remove('typing')
 if(fine.matches)focusTyping()
 showText();loop()
}
function showText(){
 const g=game
 const prev=document.createElement('span'),cursor=document.createElement('b')
 prev.textContent=g.text.slice(0,g.n);cursor.textContent=g.text[g.n]||''
 cursor.className=g.bad?'miss':''
 $('words').replaceChildren(prev,cursor,document.createTextNode(g.text.slice(g.n+1)))
 const offset=cursor.offsetTop
 $('words').style.transform='translateY(-'+offset+'px)'
 $('count').textContent=g.n+' / '+g.text.length
 $('streak').textContent=g.streak+' streak'
 const progress=g.n/g.text.length*100
 $('done').style.width=progress+'%'
 $('marker').style.transform='translateX('+progress+'%)'
}
function flushTyping(g){
 if(game!==g||g.end)return
 g.pending=false
 race.classList.add('typing')
 for(const kind of g.events){
  sound(kind)
  if(kind==='boost'&&g.combo==='UNSTOPPABLE! x50')g.fifty=true
  if(kind==='boost'&&settings.effects&&!prefs.reduced){
   const road=$('road');road.classList.add('shake');setTimeout(()=>road.classList.remove('shake'),220)
   if(settings.haptics)navigator.vibrate?.(35)
  }
 }
 g.events.length=0
 if(g.n===g.text.length&&raceState==='racing')finish()
 else showText()
}
function rejectPaste(e){
 e.preventDefault();keys.value=game?.prevValue||''
 message('No pasting',{type:'error'})
}
keys.onpaste=keys.ondrop=rejectPaste
keys.onbeforeinput=e=>{
 if(['insertFromPaste','insertFromDrop'].includes(e.inputType))rejectPaste(e)
}
keys.oninput=e=>{
 const g=game,now=Date.now()
 if(['insertFromPaste','insertFromDrop'].includes(e.inputType)){rejectPaste(e);return}
 if(e.isComposing)return
 if(!g||g.end||now<g.start||modal.open||g.n===g.text.length){keys.value=g?.prevValue||'';return}
 if(raceState==='countdown'){
  if(!keys.value)return
  if(!g.start)g.start=now
  setRaceState('racing')
 }
 if(raceState!=='racing')return
 const value=keys.value
 const events=inputDelta(g,g.prevValue,value)
 if(events.includes('boost')&&g.streak)g.boost=now+1000
 g.events.push(...events)
 g.rendered=false
 g.prevValue=g.text.slice(0,g.n)
 if(value!==g.prevValue)keys.value=g.prevValue
 if(!g.pending){g.pending=true;setTimeout(()=>flushTyping(g),0)}
}
const fullscreen=$('fullscreen')
if(document.fullscreenEnabled&&document.documentElement.requestFullscreen){
 fullscreen.hidden=false
 fullscreen.onclick=async()=>{
  try{
   if(document.fullscreenElement)await document.exitFullscreen()
   else await document.documentElement.requestFullscreen()
  }catch{message('Fullscreen unavailable in this window.',{type:'error'})}
 }
 document.addEventListener('fullscreenchange',()=>{
  const active=!!document.fullscreenElement
  fullscreen.setAttribute('aria-label',active?'Exit fullscreen':'Fullscreen')
  fullscreen.title=fullscreen.getAttribute('aria-label')
  fullscreen.innerHTML='<i data-lucide="'+(active?'minimize':'maximize')+'"></i>'
  icons();sizeRace()
 })
}
function quitCard(){
 if(raceState==='racing')pauseRace()
 if(game.end)return
 panel('Quit race?',btn('continue','Keep racing')+btn('menu','Quit race',false),false)
 $('continue').onclick=()=>{
  if(raceState==='paused')resumeRace()
  else{modal.close();keys.blur();focusTyping()}
 }
 $('menu').onclick=back
}
const fine=matchMedia('(pointer: fine) and (hover: hover)')
let previousVolume=.5
document.addEventListener('keydown',e=>{
 if(e.ctrlKey||e.metaKey||e.altKey||e.isComposing)return
 if(e.target!==keys&&['INPUT','TEXTAREA','SELECT'].includes(e.target.tagName))return
 if(game&&!game.end&&!modal.open){
  if(e.key==='Escape'){e.preventDefault();quitCard();return}
  if(e.key==='Tab'&&fine.matches&&!session){e.preventDefault();const daily=game.daily;back();begin(null,0,daily);return}
  if(e.key===' '&&e.target!==keys)e.preventDefault()
  return
 }
 if(game&&!game.end){
  if(['Escape','Enter'].includes(e.key)&&$('continue')){e.preventDefault();$('continue').click()}
  return
 }
 if(e.key===' '){
  e.preventDefault()
  if(!e.repeat)$('play').click()
 }else if(e.key.toLowerCase()==='m'&&!e.repeat){
  const level=audio.levels().musicVolume
  if(level)previousVolume=level
  audio.setMusicVolume(level?0:previousVolume)
  message(level?'Music muted':'Music on')
 }else if(e.key==='Enter'&&!e.repeat&&!e.target.closest?.('button:not(.close)')){
  const target=modal.open?modal.querySelector('button.primary'):$('solo')
  if(target){e.preventDefault();target.click()}
 }
})
$('exit').onclick=quitCard
function focusTyping(){
 if(game&&!game.end&&!modal.open){keys.focus({preventScroll:true});keys.setSelectionRange(game.n,game.n)}
}
keys.onfocus=()=>{if(game)game.focused=true}
keys.onblur=()=>{
 const current=game
 setTimeout(()=>{
  if(current===game&&current&&!modal.open&&document.activeElement!==keys&&raceState==='racing')pauseRace()
 },100)
}
window.addEventListener('orientationchange',()=>{
 if(game?.focused)setTimeout(focusTyping,250)
})
race.addEventListener('click',focusTyping)
race.addEventListener('pointermove',()=>race.classList.remove('typing'))
window.addEventListener('resize',sizeRace)
function opponents(g,ms){
 for(const r of g.rivals)if(r.speed){
  let t=g.text.length*12000/r.speed
  r.finished=ms>=t?t:0;r.n=Math.min(g.text.length,Math.floor(ms*r.speed/12000))
 }
}
function ranked(g,ms){
 return [...g.rivals,{name:'You',you:true,n:g.n,finished:g.end?ms:0}].sort((a,b)=>b.n-a.n||(a.finished||0)-(b.finished||0))
}
function loop(){
 const g=game
 if(!g||!['countdown','racing'].includes(raceState))return
 frame=requestAnimationFrame(loop)
 const now=Date.now()
 if(raceState==='countdown'&&g.start&&now>=g.start){
  setRaceState('racing')
  if(document.hidden||modal.open){pauseRace();return}
 }
 const ms=raceState==='racing'?Math.max(0,now-g.start):0
 const dt=Math.min(.08,(now-g.prev)/1000)
 if(dt<.015)return
 g.prev=now
 if(settings.effects&&!prefs.reduced&&ms-g.lastWeather>=33){
  g.lastWeather=ms
  paintWeather($('weather'),$('road').dataset.theme==='Rain'?'midnight':g.map,ms)
 }
 if(raceState==='racing')opponents(g,ms)
 let msg=!g.start?'Ready?':g.start>now?Math.ceil((g.start-now)/1000)+'':ms<600?'Go!':''
 if(msg!==g.last){$('ready').textContent=msg;g.last=msg;if(g.start&&msg)sound(msg==='Go!'?'go':'countdown')}
 const {wpm,accuracy}=score(g.n,g.errors,ms,g.correct)
 if(ms>=g.sampleAt){
  if(g.samples.length===180)g.samples.shift()
  g.samples.push(wpm);g.sampleAt=ms+1000
 }
 $('road').classList.toggle('fast',settings.effects&&!prefs.reduced&&wpm>60)
 $('wpm').textContent=wpm;$('acc').textContent=accuracy+'%';$('timer').textContent=time(ms)
 const order=ranked(g,ms)
 $('place').textContent=order.length>1?'POS  '+(order.findIndex(p=>p.you)+1)+' / '+order.length:'TIME TRIAL'
 const ranks=order.length>1?order.map((p,i)=>'<div>'+(i+1)+(p.you?'<em>You</em>':' '+p.name)+'</div>').join(''):''
 if(ranks!==g.ranks){$('rank').innerHTML=ranks;$('rank').hidden=!ranks;g.ranks=ranks}
 const hint=!fine.matches&&!g.focused?'Tap here on mobile':g.start>now?'Get ready to type':g.bad?'Try again  ·  '+(g.text[g.n]===' '?'Space':g.text[g.n]):!g.start?'Type the highlighted text to start':g.boost>now?g.combo:g.text[g.n]===' '?'Press space':'Keep typing to accelerate'
 if(hint!==$('hint').textContent)$('hint').textContent=hint
 const diff=g.n*4-g.dist
 if(g.ghost)g.pace(ms)
 if(Math.abs(diff)<.002&&g.boost===0&&g.rendered&&!(g.speed>.01)&&g.rivals.every(r=>Math.abs(r.n*4-r.dist)<.002))return
 g.dist+=diff*(1-Math.exp(-dt*6))
 const throttle=Math.min(1,Math.max(0,diff)/7)
 g.speed=(g.speed||0)+(throttle-(g.speed||0))*(1-Math.exp(-dt*3))
 if(g.shownStreak!==g.streak){
  g.shownStreak=g.streak;g.stage=boostStage(g.streak)
  $('nitro').textContent=g.stage.name
  $('rev').style.setProperty('--flame',g.stage.color)
 }
 const power=settings.effects&&!prefs.reduced?g.speed:0
 const rpm=900+Math.round(g.speed*68)*100
 if(raceState==='racing'&&prefs.sfx&&settings.engineSound)audio.engine(rpm,g.stage.tier)
 if(g.rpm!==rpm){
  g.rpm=rpm;$('rpm').textContent=rpm
  $('rev').style.setProperty('--rpm',rpm/8000)
 }
 for(const r of g.rivals){
  r.dist=(g.positions?.[r.id||r.name]||0)
  r.dist+=(4*r.n-r.dist)*(1-Math.exp(-dt*5))
  ;(g.positions??={})[r.id||r.name]=r.dist
  r.lead=r.dist-g.dist
 }
 draw($('world'),prefs.reduced?0:g.dist,prefs.color,g.rivals,g.boost>now&&settings.effects&&!prefs.reduced,prefs.reduced,4*g.text.length-g.dist+7,g.project,power,g.stage,g.map)
 g.rendered=true;if(g.boost<now)g.boost=0
}
function roomOrder(s){
 return s.data.players.map(p=>({...p,you:p.id===s.data.me})).sort((a,b)=>b.n-a.n||a.finished-b.finished)
}
function standings(){
 if(!$('standing'))return
 const g=game,s=session
 let list=ranked(g,g.end-g.start)
 if(s){
  list=roomOrder(s)
 }
 $('standing').innerHTML=list.length<2?'':list.map((p,i)=>'<div class="row"><strong>'+(i+1)+'. '+(p.you?'You':p.name)+'</strong><b>'+(p.finished?time(p.finished):Math.floor(p.n*100/g.text.length)+'%')+'</b></div>').join('')
}
function finish(){
 setRaceState('finished')
 const g=game;showText();g.end=Date.now();cancelAnimationFrame(frame);audio.engine();keys.blur();sound('finish')
 if(session){
  panel('Photo finish','<p>Confirming your time with the race server…</p><div class="notice" role="alert"></div>'+btn('menu','Leave race',false),false)
  $('menu').onclick=back
  session.finish={n:g.n,errors:g.errors};wake(session)
 }else results()
}
function results(){
 const g=game
 const ms=Math.max(1,g.end-g.start)
 opponents(g,ms)
 const {wpm,accuracy}=score(g.n,g.errors,ms,g.correct)
 const position=(session?roomOrder(session):ranked(g,ms)).findIndex(r=>r.you)+1
 const xp=xpGained(wpm,accuracy,position),before=driverLevel()
 const mode=modeName(g.daily?2:prefs.length,g.daily?false:prefs.expert)
 if(g.daily){
  const prev=get('daily'),day=g.daily.day
  set('daily',{day,best:Math.max(prev?.day===day&&Number.isSafeInteger(prev.best)?prev.best:0,wpm)})
 }
 const {record,best}=g.mode==='Solo'?recordRun({wpm,accuracy,ms,mode,vehicle:prefs.vehicle,date:Date.now()}):{record:false,best:prefs.best||0}
 if(record)sound('pb')
 prefs.xp+=xp;prefs.races=(prefs.races||0)+1
 prefs.best=Math.max(wpm,prefs.best||0)
 prefs.records=[{wpm,accuracy,ms,mode:g.mode},...prefs.records.slice(0,5)]
 save()
 const rewards=fleet.filter(v=>v.level>before&&v.level<=driverLevel()).map(v=>'<p>Unlocked · '+v.name+'</p>').join('')
 panel('Race complete',metrics([[wpm,'WPM'],[accuracy+'%','Accuracy'],[time(ms),'Time']])+(g.daily?'<p>Daily Challenge · '+get('daily').best+' WPM best</p>':'')+'<p>Position '+position+'/'+(g.rivals.length+1)+' · +'+xp+' XP</p><p>Personal best · '+best+' WPM '+(record?'<b class="badge">New PB!</b>':'')+'</p>'+rewards+speedChart(g.samples,wpm)+heatmap(g.misses)+'<div id="standing"></div><div class="notice"></div>'+btn('again',g.mode==='Friends'?'Friend rooms':g.mode==='Online'?'Find another race':'Race again')+btn('menu','Home',false)+btn('change','Change vehicle',false))
 unlock(true,wpm>=30,wpm>=60,wpm>=90,g.errors===0,g.fifty,false,driverLevel()>=3)
 if(driverLevel()>before)message('LEVEL UP! LV '+driverLevel(),{type:'success'})
 if(record&&settings.effects&&!prefs.reduced){
  const party=document.createElement('div')
  party.className='party';party.setAttribute('aria-hidden','true')
  for(let i=0;i<10;i++)party.append(document.createElement('i'))
  modal.append(party);setTimeout(()=>party.remove(),1500)
 }
 $('change').onclick=()=>{back();openGarage()}
 standings()
 $('again').onclick=()=>{back();if(g.mode==='Friends')friendMenu();else if(g.mode==='Online')connect('match');else begin(null,0,g.daily)}
 $('menu').onclick=back
}
save()
const invite=new URLSearchParams(location.search).get('room')
if(invite){friendMenu(invite.toUpperCase().slice(0,6));history.replaceState({},'',location.pathname)}
