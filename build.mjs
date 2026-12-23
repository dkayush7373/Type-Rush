import {loadImage,createCanvas} from '@napi-rs/canvas'
import {build} from 'esbuild'
import {readFileSync as read,mkdirSync,writeFileSync,cpSync} from 'node:fs'
import {basename} from 'node:path'
let artwork
async function homeArtwork(){
 const image=await loadImage('public/sunset.png')
 const canvas=createCanvas(image.width,image.height)
 canvas.getContext('2d').drawImage(image,0,0)
 return canvas.encode('webp',94)
}
export async function assets(){
 const data={}
 function add(path,type,file){data[path]=[type,(typeof file==='string'?read(file):Buffer.from(file)).toString('base64')]}
 add('/','text/html; charset=utf-8','index.html')
 add('/style.css','text/css','style.css')
 add('/helmet.svg','image/svg+xml','public/helmet.svg')
 add('/sunset.webp','image/webp',await (artwork??=homeArtwork()))
 add('/bar.woff2','font/woff2','node_modules/@fontsource/barlow-condensed/files/barlow-condensed-latin-800-italic.woff2')
 add('/space.woff2','font/woff2','node_modules/@fontsource-variable/space-grotesk/files/space-grotesk-latin-wght-normal.woff2')
 const js=await build({entryPoints:['game.js'],write:false,format:'esm',splitting:true,outdir:'dist/browser',bundle:true,minify:true})
 for(const file of js.outputFiles)add('/'+basename(file.path),'text/javascript',file.contents)
 return data
}
if(process.argv[1]?.endsWith('build.mjs')){
 mkdirSync('dist/server',{recursive:true})
 writeFileSync('dist/assets.js','export const assets='+JSON.stringify(await assets()))
 await build({entryPoints:['worker.js'],minify:true,format:'esm',bundle:true,outfile:'dist/server/index.js'})
 cpSync('.openai','dist/.openai',{recursive:true});cpSync('drizzle','dist/drizzle',{recursive:true})
}
