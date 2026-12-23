import {fleet,vehicleSVG,recolor,swatches} from './vehicles.js'
import {set} from './storage.js'
import {createElement,Lock} from 'lucide'
let savePaint
export function garage({$,panel,back,prefs,level}){
 panel('Garage','<div id="preview"></div><div id="fleet"></div><div id="colors"></div><button id="apply" class="primary">Back to Home</button>')
 $('modal').dataset.screen='garage'
 const cards=$('fleet')
 cards.innerHTML=fleet.map(v=>'<button data-id="'+v.id+'" aria-disabled="'+(v.level>level)+'">'+vehicleSVG(v.id)+'<strong>'+v.name+'</strong><small>'+(v.level>level?'Unlocks at LV '+v.level:'Available')+'</small></button>').join('')
 function select(v){
  if(v.level>level)return
  prefs.vehicle=v.id;set('vehicle',v.id)
  $('preview').innerHTML=vehicleSVG(v.id)+'<div><strong>'+v.name+'</strong>'+v.stats.map((n,i)=>'<div>'+['Speed','Handling','Boost'][i]+' <meter value="'+n+'" max="10"></meter> '+n+'</div>').join('')+'<small>Style stats only</small></div>'
  recolor($('preview').firstChild,prefs.color)
  for(const btn of cards.children)btn.setAttribute('aria-pressed',btn.dataset.id===v.id)
 }
 Array.from(cards.children).forEach((b,i)=>{
  const locked=fleet[i].level>level
  recolor(b.firstChild,locked?'#463468':prefs.color)
  if(locked)b.lastChild.prepend(createElement(Lock,{'aria-hidden':'true'}))
  b.onclick=()=>select(fleet[i])
  b.onkeydown=e=>{
   const cols=matchMedia('(min-width:1024px)').matches?4:matchMedia('(min-width:600px)').matches?3:2
   const d={ArrowLeft:-1,ArrowRight:1,ArrowUp:-cols,ArrowDown:cols}[e.key]
   if(d){e.preventDefault();cards.children[i+d]?.focus()}
  }
 })
 select(fleet.find(v=>v.id===prefs.vehicle))
 const colors=$('colors')
 colors.innerHTML='<div class="swatches">'+swatches.map((v,i)=>'<button aria-label="'+['Pink','Cyan','Purple','Yellow','Green','Orange','White','Black'][i]+'" style="--paint:'+v+'"></button>').join('')+'<input aria-label="Custom paint" id="custom" type="color"></div>'
 function paint(color){
  prefs.color=color
  $('custom').value=color
  for(const svg of document.querySelectorAll('#preview .vehicle,#fleet button[aria-disabled=false] .vehicle'))recolor(svg,color)
  colors.querySelectorAll('button').forEach((b,i)=>b.setAttribute('aria-pressed',swatches[i]===color))
  clearTimeout(savePaint)
  savePaint=setTimeout(()=>set('color',color),200)
 }
 colors.querySelectorAll('button').forEach((b,i)=>b.onclick=()=>paint(swatches[i]))
 $('custom').oninput=e=>paint(e.target.value)
 paint(prefs.color)
 $('apply').onclick=back
}
