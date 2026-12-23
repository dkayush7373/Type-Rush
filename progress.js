import {get,set} from './storage.js'
import {fleet} from './vehicles.js'
// XP = rounded accuracy-adjusted WPM plus the finishing position bonus.
export function xpGained(wpm,accuracy,position){
 return Math.round(wpm*accuracy/100)+([0,30,15,5][position]||0)
}
// Level = 1 + floor((XP/100)^0.75), capped at 50.
export function levelFromXp(xp){return Math.min(50,1+Math.floor((xp/100)**.75))}
export function levelProgress(xp){
 const level=levelFromXp(xp)
 const start=100*(level-1)**(4/3),end=100*level**(4/3)
 return level===50?100:Math.max(0,100*(xp-start)/(end-start))
}
const modes=['Sprint','Classic','Endurance'].flatMap(k=>[k+' · Lowercase',k+' · Punctuation'])
export function modeName(length,expert){
 return modes[[1,2,4].indexOf(length)*2+Number(expert)]
}
function valid(n,max=Number.MAX_SAFE_INTEGER){return Number.isSafeInteger(n)&&n>=0&&n<=max}
export function leaderboard(){
 const rows=get('leaderboard',[])
 return Array.isArray(rows)?rows.filter(r=>r&&valid(r.wpm)&&valid(r.accuracy,100)&&valid(r.ms)&&valid(r.date,8640000000000000)&&fleet.some(v=>v.id===r.vehicle)&&modes.includes(r.mode)).sort((a,b)=>b.wpm-a.wpm).slice(0,10):[]
}
export function recordRun(entry){
 const previous=get('pb',{})||{},pb={}
 for(const mode of modes)if(valid(previous[mode]))pb[mode]=previous[mode]
 const record=entry.wpm>(pb[entry.mode]||0)
 pb[entry.mode]=Math.max(entry.wpm,pb[entry.mode]||0)
 set('pb',pb)
 set('leaderboard',[entry,...leaderboard()].sort((a,b)=>b.wpm-a.wpm).slice(0,10))
 return {record,best:pb[entry.mode]}
}
export function speedChart(samples,final){
 const values=[...samples,final],max=Math.max(...values,1)
 const points=values.map((v,i)=>((i*292/Math.max(1,values.length-1))+4).toFixed(1)+','+(48-44*v/max).toFixed(1)).join(' ')
 return '<div class="chart">WPM over time · Peak '+Math.max(...values)+'<svg role="img" aria-label="Speed over time in WPM, from '+values[0]+' to '+final+'" viewBox="0 0 300 52"><polyline points="'+points+'" stroke="currentColor" stroke-width="2.5" fill="none"/></svg></div>'
}
export function heatmap(misses){
 const top=Object.entries(misses||{}).filter(([key])=>/^[a-z]$/.test(key)).sort((a,b)=>b[1]-a[1]).slice(0,5)
 if(!top.length)return ''
 return '<div class="misses">Practice next '+top.map(([key,count])=>'<strong style="--amount:'+count/top[0][1]+'">'+key.toUpperCase()+' × '+count+'</strong>').join('')+'</div>'
}
