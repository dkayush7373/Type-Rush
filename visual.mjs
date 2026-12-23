import {createCanvas,GlobalFonts} from '@napi-rs/canvas'
import {draw,garageView,paints,resizeScene} from './scene.js'
import {writeFileSync} from 'node:fs'
GlobalFonts.registerFromPath('node_modules/@fontsource/barlow-condensed/files/barlow-condensed-latin-800-italic.woff2','Bar')
for(const [w,h] of [[1280,720],[390,844],[400,170],[850,390]]){
 globalThis.devicePixelRatio=1
 globalThis.document={createElement:()=>createCanvas(w,h),getElementById:()=>({getBoundingClientRect:()=>({top:h-(h<600?115:185)})})}
 const target=createCanvas(w,h);target.clientWidth=w;target.clientHeight=h
 resizeScene(target,h-(h<600?115:185))
 if(h===170)garageView(target,paints[0])
 else draw(target,0,paints[0],[{name:'Luna',lead:0,paint:paints[1]},{name:'Blitz',lead:0,paint:paints[2]}],false,false,300)
 writeFileSync('dist/frame'+w+'.png',target.toBuffer('image/png'))
}
