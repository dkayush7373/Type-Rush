// Cosmetic stages leave distance and scoring tied to typing.
const stages=[['Charge',0,'#d6cdec'],['Neon',10,'#ff266a'],['Blaze',25,'#22e6ff'],['Nitro',50,'#38ef7d'],['Hyperdrive',100,'#a855f7'],['Legend',200,'#ffe14d']]
export function boostStage(streak){
 const tier=stages.findLastIndex(([,threshold])=>streak>=threshold)
 const [name,,color]=stages[tier]
 return {tier,name,color}
}
// Return the deleted suffix length and the new characters, including IME replacements.
export function diffInput(previous,value){
 let common=0
 while(common<previous.length&&previous[common]===value[common])common++
 return {removed:previous.length-common,added:value.slice(common)}
}
export function inputDelta(g,previous,value){
 const {removed,added}=diffInput(previous,value.slice(0,g.text.length))
 if(removed){
  g.n=Math.max(0,g.n-removed)
  g.streak=0;g.bad=false;g.boost=0
 }
 const events=[]
 for(const key of added){
  if(g.n===g.text.length)break
  if(key!==g.text[g.n]){
   const missed=g.text[g.n].toLowerCase()
   if(/[a-z]/.test(missed)){
    const counts=g.misses??={}
    counts[missed]=(counts[missed]||0)+1
   }
   g.bad=true;g.streak=0;g.boost=0;g.errors++;events.push('bad')
   continue
  }
  g.n++;g.correct++;g.streak++;g.bad=false
  const combo={10:'NICE! x10',25:'ON FIRE! x25',50:'UNSTOPPABLE! x50',100:'HYPERDRIVE! x100',200:'LEGEND! x200'}[g.streak]
  if(combo)g.combo=combo
  events.push(combo?'boost':'key')
 }
 return events
}
