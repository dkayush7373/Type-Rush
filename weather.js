// A bounded, repeatable field avoids random flicker and per-frame DOM work.
const particles=Array.from({length:156},(_,i)=>({
 x:(i*.754877666)%1,y:(i*.56984029)%1,depth:.35+(i%13)*.054
}))
const wrap=n=>n-Math.floor(n)
export function paintWeather(canvas,map,ms){
 const c=canvas.getContext('2d'),w=canvas.width,h=canvas.height,t=ms/1000
 c.clearRect(0,0,w,h)
 const rain=map==='tokyo'||map==='midnight'
 const sand=map==='desert',snow=map==='arctic',ash=map==='volcano'
 const cloud=map==='sky'||map==='mumbai'
 if(cloud||sand){
  const haze=c.createLinearGradient(0,h*.15,0,h*.88)
  haze.addColorStop(0,'#fff0')
  haze.addColorStop(.42,sand?'#ffb34c44':'#d9ebff35')
  haze.addColorStop(1,'#fff0')
  c.fillStyle=haze;c.fillRect(0,0,w,h)
  for(let i=0;i<8;i++){
   const x=wrap(i*.67+t*(.016+i*.002))*w*1.8-w*.4,y=h*(.34+(i%4)*.08)
   const fog=c.createRadialGradient(x,y,0,x,y,w*.36)
   fog.addColorStop(0,sand?'#ffab452b':'#fdfbff2b');fog.addColorStop(1,'#ffffff00')
   c.save();c.translate(0,y*.75);c.scale(1,.25)
   c.fillStyle=fog;c.fillRect(x-w*.36,y-w*.36,w*.72,w*.72);c.restore()
  }
  if(cloud)return
 }
 if(map==='midnight'){
  // One soft pulse in the clouds, no full-screen white flashes.
  const peak=Math.max(0,1-Math.abs(t%11-4)/.85)
  if(peak){
   c.globalAlpha=peak
   const light=c.createRadialGradient(w*.67,0,1,w*.67,0,h*.52)
   light.addColorStop(0,'#c9ddff8a');light.addColorStop(1,'#808aff00')
   c.fillStyle=light;c.fillRect(0,0,w,h*.55)
   c.strokeStyle='#e5f2ffbb';c.lineWidth=1.5;c.beginPath()
   for(const [x,y] of [[.67,0],[.64,.08],[.658,.075],[.62,.17],[.643,.16],[.61,.25]])c.lineTo(w*x,h*y)
   c.stroke();c.globalAlpha=1
  }
 }
 const count=rain?map==='tokyo'?90:156:sand?106:snow?90:ash?62:28
 c.beginPath()
 for(let i=0;i<count;i++){
  const p=particles[i],d=p.depth
  if(rain){
   const y=wrap(p.y+t*d*1.34)*h,x=wrap(p.x-y*.23/w)*w
   c.moveTo(x,y);c.lineTo(x-d*3,y+d*14)
  }else if(sand){
   const x=wrap(p.x+t*d*.55)*w,y=wrap(p.y+t*.02)*h
   c.moveTo(x,y);c.lineTo(x-28*d,y+2*d)
  }else{
   const x=wrap(p.x+Math.sin(t*.8+i)*.029+t*(snow?.009:.021))*w
   const y=wrap(p.y+t*d*(snow?.14:ash?-.21:-.056))*h
   c.fillStyle=snow?'#e7faffc2':ash?i%2?'#ffb438':'#ff6545':'#ffe491a6'
   c.beginPath();c.ellipse(x,y,1.65*d,(ash?3.5:1.65)*d,Math.sin(t+i),0,Math.PI*2);c.fill()
  }
 }
 if(rain||sand){
  c.strokeStyle=sand?'#ffcd784d':map==='tokyo'?'#9feaff72':'#cadbff88'
  c.lineWidth=1.1;c.stroke()
 }
}
