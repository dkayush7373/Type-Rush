import {get,set,toast} from './storage.js'
const labels=['First finish','30 WPM','60 WPM','90 WPM','Perfect accuracy','50-key streak','Imported a song','Four vehicles']
function earned(){
 const values=get('achievements',[])
 return new Set(Array.isArray(values)?values.filter(id=>Number.isInteger(id)&&labels[id]):[])
}
export function unlock(...tests){
 const ids=earned(),fresh=[]
 tests.forEach((ok,i)=>{
  if(ok&&!ids.has(i)){ids.add(i);fresh.push(labels[i])}
 })
 if(fresh.length){
  set('achievements',[...ids])
  toast('Badges · '+fresh.join(' · '),{type:'success'})
 }
}
export function badges(){
 const ids=earned()
 return '<details><summary>Badges · '+ids.size+' / 8</summary>'+labels.map((label,i)=>'<div class="row"><span>'+label+'</span><b>'+(ids.has(i)?'Earned':'Locked')+'</b></div>').join('')+'</details>'
}
