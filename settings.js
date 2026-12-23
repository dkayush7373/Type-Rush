import {themes,availableTheme} from './themes.js'
import * as audio from './audio.js'
import {clearProgress,toast,get,set} from './storage.js'
import {deleteSong} from './library.js'
export function settingsPanel({$,panel,settings,apply,back,level}){
 const switches={effects:'Visual effects',visualizer:'Beat pulse',engineSound:'Engine sounds',keyboardSound:'Typing sounds',haptics:'Haptics',reducedMotion:'Reduced motion',highContrast:'High contrast'}
 panel('Settings',Object.entries({musicVolume:'Music',sfxVolume:'Sound effects'}).map(([id,name])=>'<label>'+name+'<input type="range" min="0" max="1" step=".01" id="'+id+'"></label>').join('')+
 Object.entries(switches).map(([id,label])=>'<label>'+label+'<input id="'+id+'" type="checkbox"></label>').join('')+
 '<label>Road theme<select id="theme"></select></label><label>Typing size<select id="textSize"><option value="sm">Small</option><option value="md">Medium</option><option value="lg">Large</option></select></label><div id="sample">Type fast. Drive faster.</div><button class="primary" id="apply">Done</button><button class="secondary" id="reset">Reset progress and music</button>')
 $('modal').dataset.screen='settings'
 function sync(){
  const disabled=settings.reducedMotion||!settings.effects||navigator.hardwareConcurrency<4
  $('visualizer').disabled=disabled
  if(disabled)settings.visualizer=false
  $('visualizer').checked=settings.visualizer
  apply()
 }
 Object.assign(settings,audio.levels())
 for(const id of Object.keys(switches)){
  $(id).checked=settings[id]
  $(id).onchange=e=>{settings[id]=e.target.checked;sync()}
 }
 for(const [id,fn] of [['musicVolume',audio.setMusicVolume],['sfxVolume',audio.setSfxVolume]]){
  $(id).value=settings[id]
  $(id).oninput=e=>{settings[id]=+e.target.value;fn(settings[id])}
 }
 $('theme').innerHTML=themes.map(([name,needed])=>'<option '+(needed>level?'disabled':'')+' value="'+name+'">'+name+(needed>level?' · LV '+needed:'')+'</option>').join('')
 $('theme').value=availableTheme(get('theme'),level)
 $('theme').onchange=e=>set('theme',availableTheme(e.target.value,level))
 $('textSize').value=settings.textSize
 $('textSize').onchange=e=>{settings.textSize=e.target.value;sync()}
 $('apply').onclick=back
 let until=0
 const reset=$('reset')
 reset.onclick=async()=>{
  if(Date.now()>until){
   until=Date.now()+4000;reset.textContent='Tap again to confirm'
   setTimeout(()=>{if(Date.now()>=until)reset.textContent='Reset progress and music'},4010)
   return
  }
  reset.disabled=true;audio.pause()
  const cleared=await deleteSong()
  if(!cleared){reset.disabled=false;toast('Music storage could not be cleared. Reset cancelled.');return}
  if(clearProgress())location.reload()
  else reset.disabled=false
 }
 sync()
}
