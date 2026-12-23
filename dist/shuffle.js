let busy=false,ctxAudio,volume,enabled=true
try{enabled=localStorage.getItem('ao-audio')!=='off'}catch{}
function soundControl(){
const title=enabled?t('Mute shuffle','आवाज़ बंद करें'):t('Enable shuffle sound','आवाज़ चालू करें')
return '<button data-do="sound" class="circle" aria-label="'+title+'" title="'+title+'"><svg aria-hidden="true" fill="none" stroke="currentColor" stroke-width="1.8" viewBox="0 0 24 24"><path d="M2 9H6L12 4V20L6 15H2Z '+(enabled?'M15 8Q19 12 15 16M18 4Q25 12 18 20':'M16 9L22 15M22 9L16 15')+'"/></svg></button>'
}
function toggleSound(){
enabled=!enabled
try{localStorage.setItem('ao-audio',enabled?'on':'off')}catch{}
if(volume)volume.gain.setTargetAtTime(enabled ? 1 : 0,ctxAudio.currentTime,.022)
$('[data-do=sound]').outerHTML=soundControl()
$('[data-do=sound]').focus({preventScroll:true})
}
const shuffleMs=3280
// Continuous filtered paper friction. No individual card strikes.
function paperTexture(samples,rate,short){
const slow=1-Math.exp(-2*Math.PI*430/rate)
let low=0,mid=0,soft=0,grain=0,target=0
const segment=Math.round(rate*.055)
for(let i=0;i<samples.length;i++){
const t=i/(samples.length-1)
if(i%segment===0)target=Math.random()-.5
grain+=(target-grain)*80/rate
const swell=(center,width)=>Math.exp(-(((t-center)/width)**2))
const envelope=short ? .58: .38*swell(.09,.07)+swell(.322,.116)+.91*swell(.675,.11)+.46*swell(.91,.073)
const fade=Math.sin(Math.PI*.5*Math.min(1,t*10,(1-t)*10))**2
const cutoff=1400+1250*envelope+330*grain
const fast=1-Math.exp(-2*Math.PI*cutoff/rate)
const noise=Math.random()*2-1
low+=slow*(noise-low)
mid+=fast*(noise-mid)
soft+=fast*(mid-low-soft)
samples[i]=.125*fade*envelope*(1+.29*grain)*soft
}
}
function paperSound(short){
if(!enabled)return
try{
if(!ctxAudio){
ctxAudio=new (window.AudioContext||window.webkitAudioContext)()
volume=ctxAudio.createGain();volume.connect(ctxAudio.destination)
}
const c=ctxAudio
if(c.state==='suspended')c.resume().catch(()=>{})
const buffer=c.createBuffer(1,Math.round(c.sampleRate*(short ? .35:shuffleMs/1000)),c.sampleRate)
paperTexture(buffer.getChannelData(0),c.sampleRate,short)
const source=c.createBufferSource()
source.buffer=buffer;source.connect(volume);source.start()
}catch{ /* The draw also works without Web Audio. */ }
}
async function riffle(){
if(busy)return
busy=true
const fan=$('.fan'),cards=[...fan.children],short=matchMedia('(prefers-reduced-motion:reduce)').matches
picked=[];update()
fan.inert=true;fan.classList.add('mixing')
$('header').inert=true
const button=$('[data-do=shuffle]');button.disabled=true
button.querySelector('span').textContent=t('Shuffling…','फेंट रहे हैं…')
$('.sub').textContent=t('Shuffling all 78 cards…','सभी 78 कार्ड फेंटे जा रहे हैं…')
try{
paperSound(short)
shuffle()
const ms=2360
await Promise.all(cards.map((el,i)=>{
if(short)return el.animate([{opacity:1},{opacity:.35},{opacity:1}],350).finished
const base=getComputedStyle(el).transform
const frames=[{offset:0,transform:base}]
function pose(time,dx,dy,deg,z){
frames.push({offset:time/ms,transform:'translate('+(-50+dx)+'%,'+dy+'%) rotate('+deg+'deg)',zIndex:z})
}
pose(305,0,-i*.16,0,i)
for(let r=0;r<2;r++){
const time=310+r*830,j=r?(i*3+2)%cards.length:i,side=j%2?1:-1
const wait=390*j/(cards.length-1)
pose(time+205,side*62,6-j*.22,side*5,j)
pose(time+229+wait,side*62,6-j*.22,side*5,j)
pose(time+307+wait,side*22,-7-j*.2,side*2,j+20)
pose(time+388+wait,side*5,-j*.18,0,j+20)
pose(time+810,0,-j*.18,0,j)
}
frames.push({offset:1,transform:base,zIndex:i})
return el.animate(frames,{duration:shuffleMs,easing:'linear'}).finished
}))
}catch{ /* Older browsers still get a fresh hand. */ }
finally{
busy=false;fan.inert=false;$('header').inert=false;button.disabled=false
button.querySelector('span').textContent=t('Shuffle','फेंटें')
deal();requestAnimationFrame(()=>requestAnimationFrame(()=>fan.classList.remove('mixing')))
}
}
