import * as audio from './audio.js'
const clock=t=>Math.floor(t/60)+':'+String(Math.floor(t%60)).padStart(2,'0')
export function playlist({$,panel}){
 panel('Playlist','<strong id="song"></strong><div id="transport" class="options"><button id="prev">Prev</button><button id="toggle">Play</button><button id="next">Next</button></div><label><span id="elapsed"></span><input id="seek" type="range" min="0" step=".1" aria-label="Seek"><span id="duration"></span></label><label>Music volume<input id="musicLevel" type="range" min="0" max="1" step=".01"></label><div class="options"><button id="shuffle"></button><button id="repeat"></button></div><button id="import" class="primary">Import my song</button><input type="file" id="files" accept="audio/*" multiple hidden><p>Up to 50 MB per file. Drop audio here or pick files. Your music stays on this device.</p><div id="usage"></div><div id="list"></div>')
 const list=$('list')
 function render(){
  if($('list')!==list)return
  tick()
  $('song').textContent=audio.current.name
  $('toggle').textContent=audio.playing?'Pause':'Play'
  $('shuffle').textContent='Shuffle '+(audio.shuffle?'on':'off')
  $('repeat').textContent='Repeat '+audio.repeat
  $('usage').textContent=audio.tracks.length+' songs, '+(audio.tracks.reduce((n,t)=>n+(t.size||0),0)/1048576).toFixed(1)+' MB used'
  list.replaceChildren()
  for(const track of audio.tracks){
   const row=document.createElement('div'),button=document.createElement('button')
   row.className='row';button.textContent=track.name
   button.setAttribute('aria-pressed',track===audio.current)
   button.onclick=()=>audio.play(track.id)
   row.append(button);list.append(row)
   if(track.blob){
    const remove=document.createElement('button')
    remove.textContent='Delete';remove.setAttribute('aria-label','Delete '+track.name)
    remove.onclick=()=>audio.removeTrack(track)
    row.append(remove)
   }
  }
 }
 const tick=()=>{
  if(!$('modal').open||$('list')!==list){
   clearInterval(interval);window.removeEventListener('radiochange',render);return
  }
  $('elapsed').textContent=clock(audio.position());$('duration').textContent=clock(audio.current.duration)
  $('seek').max=audio.current.duration
  if(!$('seek').matches(':active'))$('seek').value=audio.position()
 }
 $('import').onclick=()=>$('files').click()
 $('files').onchange=e=>{audio.importFiles(Array.from(e.target.files));e.target.value=''}
 $('musicLevel').value=audio.levels().musicVolume
 $('musicLevel').oninput=e=>audio.setMusicVolume(+e.target.value)
 $('seek').onchange=e=>audio.seek(+e.target.value)
 $('toggle').onclick=()=>audio.playing?audio.pause():audio.play()
 $('prev').onclick=audio.prev;$('next').onclick=audio.next
 $('shuffle').onclick=audio.toggleShuffle;$('repeat').onclick=audio.cycleRepeat
 const interval=setInterval(tick,250)
 window.addEventListener('radiochange',render)
 render();tick()
}
