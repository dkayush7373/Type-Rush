// cosmetic-only: never affects WPM/accuracy
export const fleet=[
 ['sports','Sports Car',1,[7,7,6]],['scooter','Scooter',1,[3,9,4]],['muscle','Muscle Car',2,[8,5,7]],['supercar','Supercar',3,[10,8,9]],
 ['bike','Sports Bike',5,[9,9,7]],['auto','Auto-Rickshaw',7,[4,8,5]],['truck','Pickup Truck',10,[6,4,8]],['buggy','Buggy',12,[7,10,8]]
].map(([id,name,level,stats])=>({id,name,level,stats}))
export const swatches=['#ff2d8a','#22e6ff','#a855f7','#ffe14d','#38ef7d','#ff8a3d','#f5f5f5','#1a1a1a']
export const unlocked=(id,level)=>fleet.find(v=>v.id===id&&v.level<=level)?.id||'sports'
const shapes={
 sports:['M17 39L30 29H130L143 39L140 63H20Z','M34 31L48 14H112L126 31Z',18,51],
 muscle:['M12 34H148V62H12Z','M30 34L38 12H122L130 34Z',15,53],
 supercar:['M8 41L25 34H135L152 41L144 62H16Z','M26 35L54 19H106L134 35Z',14,52],
 truck:['M16 25H144V60H16Z','M29 25V6H131V25Z',20,54],
 buggy:['M32 37L58 27H102L128 37L120 59H40Z','M47 29L54 9H106L113 29Z',12,34],
 auto:['M40 29H120V63H40Z','M39 31L43 5H117L121 31Z',36,29],
 scooter:['M57 39Q80 31 103 39L100 61H60Z','M63 39L67 22H93L97 39Z',71,14],
 bike:['M52 38L80 29L108 38L97 58H63Z','M59 38L68 19H92L101 38Z',68,17]
}
export function recolor(svg,color){
 const style=svg.style
 style.setProperty('--body',color)
 const mix=(light,weight)=>'#'+[1,3,5].map(i=>Math.round(parseInt(color.slice(i,i+2),16)*(1-weight)+light*weight).toString(16).padStart(2,'0')).join('')
 const supported=globalThis.CSS?.supports('color','color-mix(in srgb, white, black)')
 style.setProperty('--body-dark',supported?'color-mix(in srgb,var(--body),black 55%)':mix(0,.55))
 style.setProperty('--body-light',supported?'color-mix(in srgb,var(--body),white 55%)':mix(255,.55))
 style.setProperty('--outline',color.toLowerCase()==='#1a1a1a'?'#ff5591':'var(--body-light)')
}
export function vehicleSVG(id){
 const [body,roof,axle,gap]=shapes[id],two=['scooter','bike'].includes(id)
 const pair=fn=>[-1,1].map(fn).join('')
 return `<svg class="vehicle" viewBox="0 0 160 80" aria-hidden="true">
 <ellipse class="shadow" cx="80" cy="70" rx="${two?32:74}" ry="7"/>
 ${pair(s=>`<rect x="${80+s*(80-axle-10)-10}" y="${id==='buggy'?27:37}" width="20" height="${id==='buggy'?45:34}" rx="5" class="tyre"/>`)}
 <path d="${body}" fill="var(--body)" stroke="var(--outline)"/>
 <path d="M${80-gap-8} 51h${gap*2+16}l-4 10H${80-gap-4}Z" fill="var(--body-dark)"/>
 <path d="M${80-gap-5} 39h${gap*2+10}" stroke="var(--body-light)" stroke-width="2"/>
 <path d="${roof}" class="glass" stroke="var(--body-light)" stroke-width="3"/>
 <path d="M${80-gap*.6} 23h${gap*1.2}" stroke="var(--glow)" stroke-width="3"/>
 ${pair(s=>`<circle cx="${80+s*gap}" cy="45" r="10" fill="var(--glow)"/><rect x="${75+s*gap}" y="42" width="10" height="6" rx="${id==='sports'?3:1}" fill="var(--taillight)" stroke="white"/><circle cx="${80+s*gap*.75}" cy="60" r="3" class="tyre"/>`)}
 ${two||id==='auto'?'<path class="glass" d="M61 35Q61 19 80 19T99 35Z"/><circle cx="80" cy="13" r="10" fill="var(--body-dark)" stroke="var(--body-light)"/><path d="M73 13h14" stroke="var(--body)"/>':''}
 ${['sports','supercar','buggy'].includes(id)?'<path class="wing" d="M39 36V29H121V36M15 28H145"/>':''}
 ${id==='buggy'?'<circle cx="80" cy="44" r="15" class="tyre"/><circle cx="80" cy="44" r="7" fill="var(--body)"/>':two?'':'<path class="wing" d="M69 53H91"/>'}
 </svg>`
}
export function mountCars(road,g,prefs){
 road.querySelectorAll('.racer').forEach(el=>el.remove())
 const marker=document.getElementById('marker')
 marker.innerHTML=vehicleSVG(prefs.vehicle)
 recolor(marker.firstChild,prefs.color)
 if(g.ghost){
  const ghost=document.createElement('div')
  ghost.className='racer ghost';ghost.innerHTML=vehicleSVG(prefs.vehicle)+'<span>Best · '+g.ghost+' WPM</span>'
  recolor(ghost.firstChild,'#b9b3d0');road.append(ghost)
  g.pace=ms=>{
   const gap=Math.min(g.text.length,ms*g.ghost/12000)-g.n
   const scale=Math.max(.4,Math.min(1.25,1-gap*.015))
   ghost.style.transform='translate(-50%,-50%) scale('+scale+')'
   ghost.style.top=(47+scale*8)+'%'
  }
 }
 const models=[prefs.vehicle,...g.rivals.map(r=>r.vehicle||fleet[Math.floor(Math.random()*fleet.length)].id)]
 const cars=models.map((model,i)=>{
  const node=document.createElement('div')
  node.className='racer'
  if(i>2)node.style.willChange='auto'
  node.innerHTML=vehicleSVG(model)
  recolor(node.firstChild,i?g.rivals[i-1].color||['#b9b3d0','#d6cdec'][(i-1)%2]:prefs.color)
  if(i){
   const label=document.createElement('span')
   label.textContent=g.rivals[i-1].name;node.append(label)
  }
  road.append(node)
  return node
 })
 const project=(i,x,y,width,boost)=>{
  const node=cars[i]
  node.hidden=!width
  if(width){
   node.style.transform='translate3d('+x+'px,'+y+'px,0) scale('+width/160+') translate(-50%,-90%)'
   node.classList.toggle('boost',!!boost)
  }
 }
 project.sports=prefs.vehicle==='sports'
 return project
}
