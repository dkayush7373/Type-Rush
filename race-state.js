const transitions={
 idle:['countdown'],countdown:['racing','quit'],racing:['paused','finished','quit'],
 paused:['racing','quit'],finished:['idle'],quit:['idle']
}
export let raceState='idle'
export function setRaceState(next){
 if(!transitions[raceState].includes(next))throw new Error('Invalid race transition '+raceState+' to '+next)
 raceState=next
}
