import test from 'node:test'
import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import {Window} from 'happy-dom'
import {api} from './rooms.js'
import {localDB} from './dev.mjs'
import {score} from './course.js'
import {createCanvas} from '@napi-rs/canvas'
const sessions=()=>{
 const db=localDB()
 return (token,action,code,options={})=>api(new Request('https://race.test/api/room',{method:'POST',body:JSON.stringify({token,action,code,name:'Racer',...options}),headers:{'content-type':'application/json'}}),db).then(r=>r.json())
}
test('friend code, countdown, synchronized results and late entry',async t=>{
 const run=sessions(), a=crypto.randomUUID(), b=crypto.randomUUID()
 t.mock.timers.enable({apis:['Date'],now:20000000})
 const host=await run(a,'host',undefined,{map:'volcano'})
 const {code}=host
 assert.equal(code.length,6)
 assert.ok((await run(a,'start',code)).error)
 const joined=await run(b,'join',code)
 assert.equal(joined.text,host.text)
 assert.equal(joined.map,'volcano')
 assert.equal(joined.players.length,2)
 assert.ok(!JSON.stringify(joined).includes(a))
 assert.ok((await run(b,'start',code)).error)
 const start=await run(a,'start',code)
 assert.equal(start.start,(await run(b,'sync',code)).start)
 assert.ok((await run(crypto.randomUUID(),'join',code)).error)
 assert.equal((await run(b,'sync',code,{n:15})).players[1].n,0)
 t.mock.timers.tick(10000)
 await Promise.all([run(a,'sync',code,{n:25}),run(b,'sync',code,{n:15})])
 assert.deepEqual((await run(a,'sync',code)).players.map(p=>p.n),[25,15])
 const edited=await run(a,'sync',code,{n:20})
 assert.equal(edited.players[0].n,20)
 t.mock.timers.tick(20000)
 await run(a,'sync',code,{n:host.text.length})
 t.mock.timers.tick(3000)
 const end=await run(b,'sync',code,{n:host.text.length})
 assert.deepEqual(end.players.map(p=>p.finished),[26000,29000])
})
test('eight-player limit, host handoff, cleaning up',async()=>{
 const run=sessions(),ids=Array.from({length:9},()=>crypto.randomUUID()),{code}=await run(ids[0],'host')
 await Promise.all(ids.slice(1,7).map(id=>run(id,'join',code)))
 const room=await run(ids[7],'join',code,{vehicle:'bike',color:'#38ef7d'})
 assert.equal(room.players[7].vehicle,'bike')
 assert.equal(room.players[7].color,'#38ef7d')
 assert.equal(new Set(room.players.map(p=>p.name)).size,8)
 assert.ok((await run(ids[8],'join',code)).error)
 await run(ids[0],'leave',code)
 assert.ok((await run(ids[1],'start',code)).start)
 for(let id of ids.slice(1,8))await run(id,'leave',code)
 assert.ok((await run(ids[8],'join',code)).error)
})
test('online matching never joins a private room',async()=>{
 const run=sessions(),a=await run(crypto.randomUUID(),'host'),b=await run(crypto.randomUUID(),'match'),c=await run(crypto.randomUUID(),'match')
 assert.notEqual(a.code,b.code)
 assert.equal(c.code,b.code)
 assert.ok(c.start)
 assert.deepEqual(c.players.map(p=>p.name),['Nova','Apex'])
})
test('retyping a deleted character counts toward accuracy without inflating WPM',()=>{
 assert.deepEqual(score(4,1,12000,5),{wpm:4,accuracy:83})
})
test('speed and accuracy',()=>{
 assert.deepEqual(score(200,50,60000),{wpm:40,accuracy:80})
})
test('driver can start a solo race, miss, recover, finish and replay',async()=>{
 const win=new Window({url:'https://race.test',settings:{disableJavaScriptFileLoading:true,disableCSSFileLoading:true,disableJavaScriptEvaluation:true}})
 const doc=win.document
 Object.assign(globalThis,{window:win,document:doc,matchMedia:win.matchMedia.bind(win),location:win.location,devicePixelRatio:1,requestAnimationFrame:()=>1,cancelAnimationFrame:()=>{}})
 doc.write(readFileSync('index.html','utf8'))
 const $=id=>doc.getElementById(id)
 win.HTMLCanvasElement.prototype.getContext=function(){return createCanvas(this.width,this.height).getContext('2d')}
 const savedCreate=doc.createElement.bind(doc)
 doc.createElement=(type,...args)=>type==='canvas'?createCanvas(1280,720):savedCreate(type,...args)
 for(const id of ['world','weather']){
  const el=$(id)
  Object.defineProperties(el,{clientWidth:{value:1280},clientHeight:{value:720}})
  el.getContext=()=>createCanvas(1280,720).getContext('2d')
 }
 $('dash').getBoundingClientRect=()=>({top:540})
 await import('./game.js')
 assert.ok($('online').querySelector('svg'))
 $('solo').click()
 $('length').children[0].click()
 $('launch').click()
 assert.ok(!$('race').hidden)
 const text=$('words').textContent
 assert.ok(text.length>25)
 const input=$('type-input')
 const press=key=>{
  input.value+=key
  input.dispatchEvent(new win.InputEvent('input',{data:key,inputType:'insertText'}))
 }
 press('1');await new Promise(resolve=>setTimeout(resolve,10))
 assert.equal($('words').querySelector('b').className,'miss')
 for(const key of text)press(key)
 await new Promise(resolve=>setTimeout(resolve,10))
 assert.equal($('panelTitle').textContent,'Race complete')
 $('again').click()
 assert.equal($('words').firstChild.textContent,'')
 $('exit').click();$('menu').click()
 $('stats').click()
 assert.match($('modal').textContent,/Solo/)
 await win.happyDOM.close()
})
test('two drivers entering the queue simultaneously meet',async()=>{
 const run=sessions()
 const [a,b]=await Promise.all([run(crypto.randomUUID(),'match'),run(crypto.randomUUID(),'match')])
 assert.equal(a.code,b.code)
 assert.ok(a.start||b.start)
})
test('stylesheet embeds both game typefaces and references local artwork',()=>{
 const css=readFileSync('style.css','utf8')
 for(const path of ['/space.woff2','/bar.woff2','/sunset.webp'])assert.ok(css.includes('url('+path+')'))
})
test('invalid profile values fall back and legacy progress migrates',async()=>{
 const {loadPrefs,savePrefs,get}=await import('./storage.js?test')
 const map=new Map([['rush.v1',JSON.stringify({name:'Nova',xp:703,volume:201,cpu:-1,records:[null]})]])
 globalThis.localStorage={getItem:k=>map.get(k),setItem:(k,v)=>map.set(k,v)}
 const data=loadPrefs({cpu:1,volume:35})
 assert.deepEqual(data,{cpu:1,custom:50,volume:35,name:'Nova',xp:703,records:[]})
 savePrefs(data,2)
 assert.deepEqual(get('xp'),{xp:703,level:2})
 assert.equal(get('playerName'),'Nova')
 delete globalThis.localStorage
})
test('race lifecycle disallows early finish and supports pause and quit',async()=>{
 const r=await import('./race-state.js?test')
 assert.throws(()=>r.setRaceState('finished'))
 for(const next of ['countdown','racing','paused','racing','finished','idle','countdown','quit','idle'])r.setRaceState(next)
 assert.equal(r.raceState,'idle')
})
test('eight designs and unlock fallback',async()=>{
 const {fleet,unlocked,vehicleSVG}=await import('./vehicles.js')
 assert.equal(new Set(fleet.map(v=>vehicleSVG(v.id))).size,8)
 assert.equal(unlocked('buggy',11),'sports')
 assert.equal(unlocked('buggy',12),'buggy')
 assert.equal(unlocked('mystery',50),'sports')
})
test('file validation permits empty MIME audio extensions and enforces size',async()=>{
 const {validateFile}=await import('./library.js')
 assert.equal(validateFile({name:'Night.M4A',type:'',size:40}),'')
 assert.match(validateFile({name:'a.txt',type:'text/plain'}),/Unsupported/)
 assert.match(validateFile({name:'a.wav',type:'audio/wav',size:52428801}),/too large/)
})
test('effects route through separate gain, throttle keys, and obey keyboard mute',async()=>{
 const calls=[]
 const param={setValueAtTime:f=>calls.push(f),exponentialRampToValueAtTime(){},linearRampToValueAtTime(){}}
 const ctx=class{
  currentTime=1
  createGain(){return {gain:{...param},connect(){}}}
  createMediaElementSource(){return {connect(){}}}
  createOscillator(){return {frequency:param,connect(){},start(){},stop(){}}}
 }
 globalThis.window={AudioContext:ctx,addEventListener(){}}
 globalThis.Audio=class{}
 globalThis.AudioContext=ctx
 const audio=await import('./audio.js?test')
 audio.init();audio.fx('key');audio.fx('key')
 assert.equal(calls.filter(n=>n===880).length,1)
 audio.configure({keyboardSound:false})
 for(const kind of ['bad','boost','finish','countdown','pb'])audio.fx(kind)
 for(const f of [220,523.25,440,660,2217])assert.ok(calls.includes(f))
 assert.equal(audio.levels().sfxVolume,.7)
})
test('original passage metadata, length, punctuation and 1000 non-repeating draws',async()=>{
 const {pickPassage,wpm,accuracy}=await import('./course.js')
 const {passages}=await import('./passages.js')
 assert.equal(new Set(passages.map(p=>p.text)).size,50)
 assert.equal(wpm(4,999),0);assert.equal(wpm(5,1000),60)
 assert.equal(accuracy(0,0),100);assert.equal(accuracy(0,1),0)
 let last=0
 for(let i=0;i<1000;i++){
  const [length,min,max]=[[1,60,90],[2,120,180],[4,250,350]][i%3]
  const p=pickPassage(length,i%2,last)
  assert.notEqual(p.id,last);last=p.id
  assert.match(p.text,i%2?/[A-Z]/:/^[a-z ]+$/)
  assert.ok(p.text.length>=min&&p.text.length<=max,p.text)
 }
})
test('XP adjusts for accuracy and placement and caps the level',async()=>{
 const {xpGained,levelFromXp,levelProgress}=await import('./progress.js')
 assert.deepEqual([1,2,3,4].map(pos=>xpGained(50,90,pos)),[75,60,50,45])
 assert.deepEqual([0,99,100,1e6].map(levelFromXp),[1,1,2,50])
 assert.equal(levelProgress(50),50)
})
test('input deltas count attempts once and backspace never repairs accuracy',async()=>{
 const {diffInput,inputDelta}=await import('./input.js')
 assert.deepEqual(diffInput('hi','hill'),{removed:0,added:'ll'})
 const g={text:'race',n:0,correct:0,errors:0,streak:0}
 inputDelta(g,'','rxa')
 assert.deepEqual([g.n,g.correct,g.errors,g.streak],[2,2,1,1])
 inputDelta(g,'ra','r')
 assert.deepEqual([g.n,g.correct,g.errors,g.streak],[1,2,1,0])
 inputDelta(g,'r','race')
 assert.deepEqual([g.n,g.correct,g.errors,g.streak],[4,5,1,3])
})
test('daily challenge uses one local calendar date and a deterministic course',async()=>{
 const {dailyCourse}=await import('./course.js')
 const a=dailyCourse(new Date(2030,4,20,0,3))
 assert.deepEqual(a,dailyCourse(new Date(2030,4,20,23,15)))
 assert.equal(a.day,20300520)
 assert.notEqual(a.text,dailyCourse(new Date(2030,4,21)).text)
})
test('road theme unlocks are cosmetic and invalid saves use Sunset',async()=>{
 const {availableTheme}=await import('./themes.js')
 assert.equal(availableTheme('Dawn',5),'Sunset')
 assert.equal(availableTheme('Dawn',6),'Dawn')
 assert.equal(availableTheme('Rain',4),'Rain')
 assert.equal(availableTheme('unknown',50),'Sunset')
})
test('practice letters reflect missed targets, capped at five',async()=>{
 const {inputDelta}=await import('./input.js')
 const {heatmap}=await import('./progress.js')
 const state={text:'Racer',n:0,correct:0,errors:0,streak:0}
 inputDelta(state,'','zzR')
 assert.deepEqual(state.misses,{r:2})
 assert.match(heatmap(state.misses),/R × 2/)
 assert.equal(heatmap({}),'')
 assert.ok(!heatmap({a:2,b:2,c:2,d:2,e:2,f:1}).includes('F ×'))
})
test('nitro has five cosmetic thresholds and resets after a miss',async()=>{
 const {boostStage,inputDelta}=await import('./input.js')
 assert.deepEqual([9,10,25,50,100,200].map(n=>boostStage(n).tier),[0,1,2,3,4,5])
 const g={text:'a'.repeat(202),n:0,streak:0,correct:0,errors:0}
 inputDelta(g,'','a'.repeat(200))
 assert.equal(g.n,200)
 inputDelta(g,'a'.repeat(200),'a'.repeat(200)+'b')
 assert.equal(boostStage(g.streak).tier,0)
 assert.equal(g.n,200)
})
test('engine reuses three voices, follows revs, stops and respects zero gain',async()=>{
 const changes=[],stops=[]
 const param=()=>({setTargetAtTime:value=>changes.push(value)})
 const node=()=>({gain:param(),frequency:param(),connect(){},start(){},stop:t=>stops.push(t)})
 globalThis.window={AudioContext:class{},addEventListener(){}}
 globalThis.AudioContext=class{
  currentTime=2
  createGain=node
  createMediaElementSource=node
  createBiquadFilter=node
  createOscillator=node
 }
 const audio=await import('./audio.js?motor')
 audio.init();audio.engine(900)
 const first=changes[0]
 audio.engine(1500,1)
 assert.ok(changes[5]>first)
 audio.engine()
 assert.equal(stops.length,3)
 audio.setSfxVolume(0)
 audio.engine(2500);audio.engine()
 assert.equal(stops.length,3)
})
test('eight distinct circuits and safe selection fallback',async()=>{
 const {worlds,worldFor}=await import('./worlds.js')
 assert.equal(new Set(worlds.map(m=>m.id)).size,8)
 for(const w of worlds)assert.equal(worldFor(w.id),w)
 assert.equal(worldFor({}).id,'sunset')
})
test('every weather field animates deterministically without retaining old frames',async()=>{
 const {paintWeather}=await import('./weather.js')
 const {worlds}=await import('./worlds.js')
 const canvas=createCanvas(320,180)
 for(const {id} of worlds){
  const render=ms=>{paintWeather(canvas,id,ms);return canvas.toBuffer('image/png')}
  const initial=render(0)
  assert.ok(!render(4000).equals(initial),id)
  assert.ok(render(0).equals(initial),id)
 }
})
test('built asset keys are root-relative and resolve chunk imports',async()=>{
 const {assets}=await import('./build.mjs')
 const bundle=await assets()
 const keys=Object.keys(bundle)
 assert.ok(keys.includes('/game.js'))
 for(const key of keys){
  assert.ok(key.startsWith('/'),key)
  assert.ok(!key.includes('\\')&&!key.includes(':'),key)
 }
 for(const key of keys.filter(k=>k.endsWith('.js'))){
  const code=Buffer.from(bundle[key][1],'base64').toString('utf8')
  for(const [,ref] of code.matchAll(/["']\.\/([^"']+\.js)["']/g)){
   assert.ok(Object.hasOwn(bundle,'/'+ref),`${key} missing /${ref}`)
  }
 }
})
