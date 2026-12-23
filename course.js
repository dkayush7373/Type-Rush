const simple=[
'the last light of the day falls on the sea as we turn for home',
'one more lap and the road will lead us to the top of the hill',
'we race past tall trees and a row of lights along the bay',
'take a deep breath and let your hands find a steady pace',
'look up at the stars as the moon comes into view above the city',
'a warm wind blows in from the west and the sky turns gold',
'a red car pulls ahead as the sound of the crowd fills the air',
'on the next bend the sun will slip behind the hills',
'the team in blue is just one turn away from a clean win',
'keep your eyes on the road and your hands light on the wheel',
'the road is wide and clear as we cross the old stone bridge',
'we can hear the waves below us all the way to the finish line']
const pro=[
'The road curves along the bay, where neon lights dance on the water.',
'After 3 laps, the only sound is the hum of a finely tuned engine.',
'Keep a steady rhythm. The last corner is closer than you think!',
'At midnight, a silver coupe rolls out of the garage and into the rain.',
'Beyond the ridge, a ribbon of asphalt winds through the pines.',
'The gap is shrinking fast. Can you hold the lead for another mile?',
'At the first sign of dawn, the team gathers near the start line.',
'Pink clouds fade to violet as the last train crosses the bridge.']
export function course(length=2,expert=false){
 let pool=[...(expert?pro:simple)],parts=[]
 for(let i=0;i<length;i++)parts.push(pool.splice(Math.floor(Math.random()*pool.length),1)[0])
 return parts.join(' ')
}
import {passages} from './passages.js'
export function pickPassage(length,expert,previous=0,random=Math.random){
 const pool=passages.filter(p=>p.id!==previous)
 const chunks=[]
 for(let i=0;i<length;i++)chunks.push(pool.splice(Math.floor(random()*pool.length),1)[0])
 const text=chunks.map(p=>p.text).join(' ')
 return {id:chunks[0].id,text:expert?text:text.toLowerCase().replace(/[^a-z ]/g,'')}
}
export function wpm(count,ms){return ms<1000?0:Math.round(count*12000/ms)}
export function accuracy(count,errors){return count+errors?Math.round(100*count/(count+errors)):100}
export function score(count,errors,ms,correctKeys=count){return {wpm:wpm(count,ms),accuracy:accuracy(correctKeys,errors)}}
export function dailyCourse(date=new Date()){
 const day=date.getFullYear()*10000+(date.getMonth()+1)*100+date.getDate()
 let seed=day
 const next=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296)
 return {...pickPassage(2,false,0,next),day}
}
