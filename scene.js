// Camera-space units are metres. Road segments and body panels are projected
// from world space, then painted back to front. Runs without GPU extensions.
import {worldFor} from './worlds.js'
let c,w,h,sky,f,eye,hz,bend,camX,camZ,world,skyId,skyLine
const tau=Math.PI*2
function random(seed){return ()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296)}
function fill(col,x,y,a,b){c.fillStyle=col;c.fillRect(x,y,a,b)}
function grad(y,end,...colors){const g=c.createLinearGradient(0,y,0,end);colors.forEach((s,i)=>g.addColorStop(i/(colors.length-1),s));return g}
function poly(col,points){c.beginPath();points.forEach(([x,y])=>c.lineTo(x,y));c.closePath();c.fillStyle=col;c.fill()}
function oval(col,x,y,a,b){c.beginPath();c.ellipse(x,y,a,b,0,0,tau);c.fillStyle=col;c.fill()}
function glow(x,y,r,col){const g=c.createRadialGradient(x,y,0,x,y,r);g.addColorStop(0,col);g.addColorStop(1,col.slice(0,7)+'00');fill(g,x-r,y-r,2*r,2*r)}
function screen(x,y,z){return [w/2+f*(x-camX+bend*z*z)/z,hz+f*(eye-y)/z]}
function tile(col,x1,x2,z1,z2,y=0,y2=y){poly(col,[screen(x1,y,z1),screen(x2,y2,z1),screen(x2,y2,z2),screen(x1,y,z2)])}
const sizes=new WeakMap()
export function resizeScene(target,bottom){
 sizes.set(target,{width:target.clientWidth,height:target.clientHeight,bottom})
}
function canvas(target){
 const size=sizes.get(target)
 w=size.width;h=size.height;const ratio=Math.min(devicePixelRatio,1.6)
 if(target.width!==Math.round(w*ratio)||target.height!==Math.round(h*ratio)){target.width=Math.round(w*ratio);target.height=Math.round(h*ratio);sky=null}
 c=target.getContext('2d');c.setTransform(ratio,0,0,ratio,0,0)
}
function mountains(id,r){
 const snow=id==='arctic',sand=id==='desert'
 for(let layer=0;layer<3;layer++){
  const cols=(snow?['#608cbc','#315981','#17335b']:sand?['#e57540','#af493a','#5e2440']:['#ad2634','#661e37','#30142f'])
  for(let i=-1;i<10;i++){
   const x=(i+r()*.45)*w/8,a=w*(.13+r()*.11)
   const tall=hz*(.18+.38*Math.abs(x/w-.5)+r()*.22)*(1-layer*.24)
   const y=hz-tall
   if(sand){
    poly(cols[layer],[[x-a,hz],[x-a*.43,y+tall*.46],[x-a*.35,y],[x+a*.14,y],[x+a*.21,y+tall*.46],[x+a,hz]])
    poly('#40133055',[[x-a*.1,y],[x+a*.14,y],[x+a*.21,y+tall*.46],[x+a,hz],[x,hz]])
    for(let j=0;j<3;j++)fill('#ffb47533',x-a*.33,y+tall*(.17+j*.1),a*.48,1)
   }else{
    poly(cols[layer],[[x-a,hz],[x,y],[x+a,hz]])
    poly('#0c0a304d',[[x,y],[x+a,hz],[x+.12*a,hz],[x-.1*a,y+tall*.4]])
    if(snow)poly('#e6ffff',[[x-.35*a,y+tall*.35],[x,y],[x+.3*a,y+tall*.3],[x+.08*a,y+tall*.19],[x-.04*a,y+tall*.28],[x-.09*a,y+tall*.2]])
   }
  }
 }
 if(id==='volcano'){
  const x=w*.61,y=hz*.35,a=Math.min(hz,w*.31)
  glow(x,y,a*.78,'#ff8800fd')
  poly('#36122c',[[x-a*1.35,hz],[x-a*.39,y+hz*.2],[x-.16*a,y],[x+.16*a,y],[x+.48*a,y+hz*.28],[x+a*1.38,hz]])
  fill('#fff5ab',x-.16*a,y,a*.32,3)
  for(let i=0;i<9;i++){
   let u=x+a*(r()-.5)*.29
   for(let j=0;j<10;j++){
    const v=y+(hz-y)*j/10,b=u+(u-x)*.24+(r()-.5)*a*.11
    poly(i%2?'#ff562a':'#ff9a30',[[u,v],[u+2,v],[b+3,v+(hz-y)/10],[b,v+(hz-y)/10]])
    u=b
   }
  }
 }
}
function skyline(r){
 const id=world.id
 if(id==='arctic'){
  for(let j=0;j<230;j++){
   const x=j/230,y=hz*(.23+.1*Math.sin(x*9)+.05*Math.sin(x*16))
   fill(grad(y-hz*.32,y,'#35fff900','#6effb763','#2bffcb00'),x*w,y-hz*.32,w/230+1,hz*(.25+r()*.12))
  }
 }
 if(['desert','arctic','volcano'].includes(id)){mountains(id,r);return}
 if(id==='sky'){
  for(let j=0;j<65;j++){
   const x=r()*w,y=hz*(.52+r()*.48),a=(.03+r()*.12)*w
   oval('#fffaff88',x,y,a,a*.14)
   oval('#fffaff99',x-a*.22,y-a*.06,a*.5,a*.19)
  }
  return
 }
 const neon=id==='tokyo'||id==='midnight'
 for(let layer=0;layer<3;layer++){
  for(let x=0;x<w;){
   const a=8+r()*(neon?43:22),edge=Math.abs(x/w-.5)
   const high=hz*(.08+r()*(neon?1.26:.51))*(.17+edge*1.55)*(1-layer*.23)
   const y=hz-high,col=(neon?['#392875','#21184b','#0b0e30']:['#933478','#542561','#2b174e'])[layer]
   fill(col,x,y,a,high+2);fill(col,x+3,y-high*.12,a*.41,high*.14)
   if(r()<.25){fill(col,x+a/2,y-21,1,24);fill('#ff95aa',x+a/2,y-21,2,2)}
   for(let j=3;j<high;j+=5)for(let k=2;k<a-2;k+=5)if(r()<.36)fill(r()<.5?world.light+'aa':world.edge+'99',x+k,y+j,2,2)
   if(neon&&high>hz*.19){
    fill(world.edge,x,y,a,1.6);fill(world.light,x,y,1,high)
    if(id==='tokyo'&&layer===2){
     fill('#ed2082',x+3,y+2,7,high*.72)
     for(let i=0;i<high*.66;i+=7)fill('#fff',x+4,y+4+i,5,3)
    }
   }
   x+=a
  }
 }
 if(id==='mumbai'){
  for(let side of [-1,1]){
   for(let i=0;i<3;i++){
    const x=w*(.5+side*(.16+i*.14)),a=w*.07,y=hz*(.56-i*.12)
    for(let j=-9;j<10;j++){
     c.strokeStyle='#ffdab4';c.lineWidth=.85;c.beginPath();c.moveTo(x,y);c.lineTo(x+a*j/9,hz-5);c.stroke()
    }
    fill('#291746',x-3,y,6,hz-y);fill('#ffd078',x-1,y,2,hz-y)
    glow(x,y,12,'#ffc569cc')
   }
  }
  fill('#311447',0,hz-5,w,5)
 }
}
function background(){
 const ctx=c,r=random(2026)
 sky=document.createElement('canvas');sky.width=c.canvas.width;sky.height=c.canvas.height
 c=sky.getContext('2d');c.setTransform(ctx.getTransform())
 skyId=world.id;skyLine=hz
 fill(grad(0,hz,...world.sky),0,0,w,hz+2)
 for(let i=0;i<170;i++)fill('#ffffffa0',r()*w,r()*hz*.66,r()*2,1.3)
 const moon=['arctic','tokyo','midnight','mumbai'].includes(world.id)
 let rad=Math.min(w*.17,h*.137,hz*.43)*(moon?.6:1),sx=w*(moon?.43:.49),sy=hz*(moon?.43:.65)
 if(world.id!=='volcano'){
 glow(sx,sy,rad*2.2,moon?'#86f2ff99':'#ff8d40ff');c.save();c.beginPath();c.arc(sx,sy,rad,0,tau);c.clip()
 fill(moon?'#fff6fa':grad(sy-rad,sy+rad,'#fff5a3','#ff9f56','#ff246b'),0,0,w,hz)
 if(!moon&&world.id==='sunset')for(let i=0;i<8;i++)fill('#ec4a72',0,sy+i*rad*.12,w,1+i*.5)
 c.restore()
 }
 for(let i=0;i<35;i++){let x=r()*w,y=hz*(.48+r()*.45);poly('#fe7c993b',[[x,y],[x+w*r()*.22,y],[x+40,y-r()*4]])}
 skyline(r)
 const ground=world.id==='sky'?'#e8f7ff':world.id==='arctic'?'#8acedd':world.id==='desert'?'#f9753c':world.id==='volcano'?'#ef4421':world.sky[2]
 fill(grad(hz,h,ground,world.id==='sky'?'#599ded':'#341551','#110a27'),0,hz,w,h-hz)
 for(let i=0;i<750;i++){fill(i%2?world.light+'55':'#180d465c',w*r(),hz+h*.26*r(),r()*60,1)}
 c=ctx
}
function palm(x,y,k,dir){
 c.save();c.translate(x,y);c.scale(k*dir,k);let ink='#150d30'
 poly(ink,[[-.19,0],[.18,0],[.35,-3],[.27,-5],[.12,-5],[.16,-3]])
 c.translate(.22,-5)
 for(let j=0;j<8;j++){
  c.save();if(j>3)c.scale(-1,1);c.rotate([-.97,-.53,-.09,.56,-1.23,-.67,-.26,.4][j])
  let length=1.8+Math.cos(j*5)*.46
  c.scale(length/2,length*.55)
  c.beginPath();c.moveTo(0,0);c.quadraticCurveTo(1.2,-1.1,2,.55)
  for(let i=14;i>0;i--){let x=i/8,y=.73*(x-1)*(x-1)-.24;c.lineTo(x,y);c.lineTo(x-.05,y-.15);c.lineTo(x-.09,y+.09)}
  c.fillStyle=ink;c.fill();c.restore()
 }
 c.restore()
}
function landmark(x,y,k,dir){
 if(world.id==='sunset'||world.id==='mumbai'){palm(x,y,k,dir);return}
 c.save();c.translate(x,y);c.scale(k*dir,k)
 if(world.id==='arctic'){
  fill('#132640',-.1,-4,.2,4)
  for(let i=0;i<4;i++){
   const a=1.42-i*.23,b=-.22-i*1.16
   poly('#0b3850',[[-a,b],[0,b-2.5],[a,b]])
   poly('#c4f7fd',[[-a*.9,b-.25],[0,b-2.5],[a*.8,b-.5],[0,b-1.1]])
  }
 }else if(world.id==='desert'){
  fill('#392633',-.23,-4.3,.46,4.3)
  for(let i of [-1,1]){
   fill('#392633',0,-2+i*.4,i, .34)
   fill('#392633',i-.16,-3+i*.4,.32,1.34)
  }
 }else if(world.id==='volcano'){
  poly('#28132d',[[-1.42,0],[-.44,-2.74],[.28,-4.5],[.93,-1.72],[1.3,0]])
  poly('#ff562a',[[-.1,0],[.18,-2],[-.11,-2.35],[.22,-4],[.04,-2.5],[.37,-2]])
 }else if(world.id==='sky'){
  fill('#b1cfff',-.11,-6,.22,6);c.translate(0,-6)
  for(let i=0;i<3;i++){c.rotate(tau/3);poly('#fff',[[0,0],[.22,-.48],[0,-2.4],[-.14,-.48]])}
 }else{
  fill('#120932',-.75,-6,1.5,6)
  fill(world.edge,-.7,-5.9,1.4,4.2)
  fill('#190e32',-.62,-5.82,1.24,4.04)
  for(let i=0;i<3;i++){const b=-5.52+i*1.31;poly(world.light,[[-.45,b],[0,b+.38],[.45,b],[.45,b+.4],[0,b+.8],[-.45,b+.4]])}
 }
 c.restore()
}
function highway(dist){
 if(!sky||skyId!==world.id||skyLine!==hz||sky.width!==c.canvas.width||sky.height!==c.canvas.height)background()
 c.drawImage(sky,0,0,w,h)
 const start=4-dist%4
 const asphalt=grad(hz,h,world.sky[2],'#302043','#0e0d21')
 for(let j=49;j>=-1;j--){
  let z=Math.max(1,start+j*4),end=start+j*4+4,n=Math.floor(dist/4)+j
  if(end<=1)continue
  tile(asphalt,-7.8,7.8,z,end+.04)
  for(let side of [-1,1]){
   let edge=side*7.8
   tile(world.edge,edge,edge-side*.2,z,end+.05)
   tile(world.light,edge-side*.6,edge-side*.67,z,end+.05)
   tile('#211431',edge,edge,z,end+.03,.08,.89)
   tile(n%2?world.edge:'#45335c',edge,edge,z,end+.01,.28,.47)
   tile(world.light,edge,edge,z,end+.01,.82,.9)
   tile('#e97bba15',edge*.87,edge*.72,z,end)
   if(n%6===0){
    const [a,b]=screen(edge*.91,.02,z),k=f/z
    glow(a,b,k*.92,'#ff257345')
    tile('#ff68bf55',edge*.95,edge*.89,z,end)
    tile('#ffd2eb',edge*.945,edge*.91,z,z+.21)
   }
   if((n+2)%12===0&&z>2){
    for(let j=0;j<3;j++){
     const [a,b]=screen(edge,1.55,z+j*1.2),k=f/(z+j*1.2)
     c.save();c.translate(a,b);c.scale(side*k,k)
     poly('#201437',[[-.59,-.66],[.57,-.66],[.57,.66],[-.59,.66]])
     poly(world.id==='sunset'?'#70fce0':world.light,[[-.49,0],[.06,-.5],[.46,-.5],[-.06,0],[.46,.5],[.06,.5]])
     c.restore()
    }
   }
   if(n%2)for(let t=0;t<4;t++){
    let a=side*(.62+t*1.87)
    tile('#120c2366',a,a+.063,z,end)
    tile('#f466bc13',a+.083,a+.11,z,end)
   }
   tile('#ac8cbc15',edge*.55,edge*.48,z,end)
   if(n%5===0){
    let [x,y]=screen(edge+side*.55,0,z),k=f/z
    if(x>-3*k&&x<w+3*k)landmark(x,y,k,side)
   }
   if((n+2)%5===0){
    let [x,y]=screen(edge,.8,z),k=f/z
    fill('#211633',x-k*.07,y-k*4,k*.14,k*4)
    fill('#241433',x,y-k*4,-side*k*1.35,k*.18)
    fill('#fff5fc',x,y-k*3.9,-side*k*1.24,k*.09)
    glow(x-side*k*.9,y-k*3.8,k*.85,world.light+'ae')
   }
  }
  if(n%2===0)for(let x of [-5.4,-1.8,1.8,5.4])tile('#efdafa',x-.064,x+.064,z,end)
  if(n%3===0)for(let x of [-6.3,-3,2.3,4.2,6.4])tile('#febaff22',x,x+.02,z,end)
 }
}
export const paints=['#eeeaff','#ff336f','#33dafb','#ffb035','#9865ff','#65ffa5']
function vehicle(x,z,paint,boost,angle=0,label='',travel=0){
 const co=Math.cos(angle),si=Math.sin(angle),k=f/z
 function P(a,b,d){return screen(x+co*a+si*d,b,z+co*d-si*a)}
 function panel(color,...points){poly(color,points.map(v=>P(...v)))}
 function slab(col,l,r,y,t,d,e=d){panel(col,[l,y,d],[r,y,d],[r,t,e],[l,t,e])}
 let [u,v]=P(0,0,0)
 const shade=(...cols)=>grad(v-k*1.25,v,...cols)
 if(!angle)for(const s of [-1,1]){
  let [a,b]=P(s*.77,.05,0)
  poly('#ff316537',[[a-k*.19,b],[a+k*.19,b],[a+k*(s*.36+.16),b+k*.6],[a+k*(s*.36-.16),b+k*.6]])
 }
 oval('#0d061cc2',u,v-.06*k,k*1.31,k*.19)
 glow(u,v,k*1.7,paint+'77')
 // Spinning tyres, polished wheel lips and side skirts
 for(const s of [-1,1]){
  for(const d of [.6,3.32]){
   let [a,b]=P(s*.96,.34,d)
   oval('#0c0914',a,b,k*.21,k*.34)
   if((angle||x)*s>0){
    let [m,l]=P(s*1.17,.33,d)
    oval('#111024',m,l,k*.116,k*.325);oval('#aaa9ce',m,l,k*.092,k*.265);oval('#251839',m,l,k*.08,k*.236)
    for(let i=0;i<9;i++){let t=i*tau/9+travel/.34;panel('#968eae',[s*1.18,.33,d],[s*1.18,.33+Math.sin(t)*.25,d+Math.cos(t)*.25],[s*1.18,.33+Math.sin(t+.15)*.25,d+Math.cos(t+.15)*.25])}
   }
  }
  panel(shade(paint,'#63497e','#211333',paint),[s*1.12,.2,0],[s*1.15,.73,0],[s*1.05,.75,4.05],[s*.97,.22,4.12])
  panel('#241535',[s*.99,.79,.82],[s*.73,1.35,1.28],[s*.72,1.34,2.3],[s*.96,.76,3.16])
  panel(paint,[s*1.04,.8,.67],[s*.78,1.36,1.26],[s*.68,1.38,1.41],[s*.82,.79,1.4])
  panel(paint,[s*.94,.94,2.15],[s*1.28,1.03,2.15],[s*1.35,.91,2.15],[s*.94,.88,2.15])
 }
 slab(paint,-1.04,1.04,.74,.77,4.05,2.7)
 panel('#322048',[-1,.78,3.2],[1,.78,3.2],[.74,1.34,2.32],[-.74,1.34,2.32])
 for(const s of [-1,1]){
  panel(paint,[s*1.1,.83,0],[s*1.09,.74,3.91],[s*.95,.83,3.09],[s*.93,.88,.3])
  panel(paint,[s*.96,.76,3.16],[s*.72,1.34,2.3],[s*.8,1.36,2.37],[s*1.04,.76,3.2])
  panel(paint,[s*.96,.76,3.16],[s*1.04,.73,3.2],[s*1.14,.74,0],[s*1.09,.83,0])
  panel(paint,[s*.94,.85,.39],[s*1.09,.81,.05],[s*.75,1.36,1.3],[s*.71,1.35,1.25])
  panel('#171327',[s*.98,.79,1.36],[s*.76,1.31,1.54],[s*.73,1.31,2.23],[s*.96,.79,3.06])
  panel('#3b2448',[s*1.13,.28,0],[s*1.13,.38,0],[s*1.06,.4,3.99],[s*1.06,.34,3.99])
  slab('#0d0921',s*.84,s*1.1,.01,.27,.06)
 }
 
 slab(paint,-.77,.77,1.36,1.36,1.24,2.34)
 panel(grad(v-k*1.45,v-k*.5,'#fa93b6','#4b2958','#13132f','#30264c'),[-.96,.87,.39],[.96,.87,.39],[.72,1.35,1.28],[-.72,1.35,1.28])
 for(let i=1;i<6;i++)slab('#fc6eaa45',-.78,.78,.87+i*.07,.878+i*.07,.39+i*.13)
 slab(paint,-1.08,1.08,.84,.88,.03,.42)
 slab('#ffc2dc',-1.08,1.08,.82,.86,0)
 panel(shade('#fff',paint,'#63447a','#100f24'),[-1.16,.38,0],[-1.1,.84,0],[1.1,.84,0],[1.16,.38,0],[1.07,.14,0],[-1.07,.14,0])
 slab(paint,-1.115,1.115,.495,.53,-.02)
 slab('#24142b',-1.1,1.1,.53,.795,-.01)
 slab('#261d38',-.83,.83,.285,.314,-.01)
 for(const side of [-1,1]){
  slab('#281734',side*.45,side*1.02,.32,.455,-.035)
  for(let i=0;i<3;i++)slab('#97638d',side*.48,side*.99,.33+i*.04,.343+i*.04,-.04)
  for(let i=0;i<3;i++)slab('#070417',side*(.33+i*.13),side*(.38+i*.13),.025,.19,-.06)
 }
 slab('#120f22',-1.03,1.03,.08,.21,-.02)
 slab(paint,-1.11,1.11,.215,.26,-.025)
 slab('#ff468e',-1.11,1.11,.205,.22,-.025)
 slab('#110d23',-.32,.32,.31,.51,-.03)
 c.textAlign='center';c.fillStyle='#ffeaf5';c.font='italic 800 '+Math.max(5,k*.135)+'px Bar';c.fillText('RUSH',...P(0,.35,-.05))
 for(const s of [-1,1]){
  slab('#150e27',s*.8,s*.88,.83,1.08,.04)
  for(const l of [.62,.925]){
   const [a,b]=P(s*l,.67,-.045)
   glow(a,b,k*.42,'#ff0033ee')
   oval('#ff124c',a,b,k*.132,k*.132);oval('#ffecde',a,b,k*.099,k*.099);oval('#d60738',a,b,k*.075,k*.075)
  }
  const [a,b]=P(s*.81,.16,-.05)
  oval('#cba4ba',a,b,k*.088,k*.071);oval('#0f0822',a,b,k*.068,k*.054)
  if(boost){
   const power=.6+Math.random()*.45
   poly('#38c9ffad',[[a-k*.09,b],[a+k*.09,b],[a+k*s*.25*power,b+k*.65*power]])
   glow(a,b,k*.42,'#07e4ffff');oval('#fff',a,b,k*.069,k*.056)
  }
 }
 slab('#16102c',-1.19,1.19,1.01,1.09,.03);slab('#ef8fbe',-1.19,1.19,1.09,1.11,.03)
 if(label){const [a,b]=P(0,1.5,0);c.font='bold 14px Space';let width=c.measureText(label).width+16;fill('#100e27dd',a-width/2,b-23,width,23);c.fillStyle='white';c.fillText(label,a,b-6)}
}
export function garageView(target,paint){
 resizeScene(target);canvas(target);c.clearRect(0,0,w,h);f=Math.min(h*2.07,w*.86);eye=1.82;hz=h*.08;bend=0;camX=0
 glow(w*.5,h*.58,h*1.05,paint+'66');vehicle(0,4.68,paint,false,0)
}
function jets(x,y,k,stage,speed,dist,wide){
 const force=speed*(1+stage.tier*.21)
 const tint=stage.color
 for(const side of [-1,1]){
  const u=x+side*(wide?.81:.44)*k,v=y-.15*k
  const length=k*force*(.72+.09*Math.sin(dist*3+side))
  glow(u,v,k*.6*force,tint+'bb')
  for(let i=0;i<3;i++){
   const a=k*(.14-i*.035),b=length*(1-i*.27)
   poly([tint+'99',tint,'#fff'][i],[[u-a,v],[u+a,v],[u+side*b*.28,v+b]])
  }
  for(let i=0;i<stage.tier+2;i++){
   const t=(dist*.13+i*.372)%1
   fill(i%2?tint:'#fff',u+side*t*k*(.2+.5*Math.sin(i*25)),v+t*length*1.35,1.5,2+t*3)
  }
 }
}
export function draw(target,dist,player,rivals,boost,reduced,finish,project,speed=0,stage,map){
 world=worldFor(map)
 canvas(target)
 hz=h*(w<h?.32:.31)
 f=Math.min(h*1.04,w*.91)
 camZ=Math.min(7.6,Math.max(4.45,f/(w*.125)))
 const bottom=sizes.get(target).bottom
 eye=Math.max(1.4,Math.min(3.15,(Math.min(h*.69,bottom-20)-hz)*camZ/f));if(w<h)hz=Math.max(hz,Math.min(h*.67,bottom-20)-eye*f/camZ)
 bend=reduced?0:Math.sin(dist*.012)*.00087
 f*=1-speed*(.1+(stage?.tier||0)*.012)
 camX=speed*Math.sin(dist*.012)*.36
 eye-=speed*.27
 highway(dist)
 if(finish<100&&finish>1){
  for(let i=-18;i<18;i++)for(let j=0;j<3;j++)tile((i+j)%2?'#1c1028':'#fff',i*.42,(i+1)*.42,finish+j*.42,finish+(j+1)*.42)
 }
 if(project){
  const [a,b]=screen(0,0,camZ),k=f/camZ
  const shine=grad(b,b+k*1.35,player+'5a',player+'00')
  poly(shine,[[a-k,b],[a+k,b],[a+k*1.6,b+k*1.35],[a-k*1.6,b+k*1.35]])
  if(project.sports)vehicle(0,camZ,player,false,camX*.18,'',dist)
  if(stage?.tier&&speed>.02)jets(a,b,k,stage,speed,dist,project.sports)
  project(0,a,b,project.sports?0:k*3.1,boost)
  rivals.forEach((r,i)=>{
   const row=Math.floor(i/2)
   const z=Math.max(camZ*.82,Math.min(camZ+21,camZ+1.8+r.lead*.22))+row*5
   const lane=Math.min(3.6,w*z/f*.315)
   project(i+1,...screen(i%2?lane:-lane,0,z),Math.min(w*.3,f*2.8/z),false)
  })
  return
 }
 const cars=[{x:0,z:camZ,paint:player,boost}]
 for(let i=0;i<rivals.length;i++){
  const r=rivals[i],z=camZ+1.8+r.lead
  if(z>1.6&&z<138)cars.push({x:[-3.6,3.6,5.9][i],z,paint:r.paint,label:r.name})
 }
 cars.sort((a,b)=>b.z-a.z).forEach(car=>vehicle(car.x,car.z,car.paint,car.boost,0,car.label))
}

export function postcard(target,id){
 world=worldFor(id)
 w=320;h=156;target.width=w;target.height=h;c=target.getContext('2d')
 hz=78;f=172;camX=0;eye=2.45;bend=.0002
 highway(6)
}
