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
picked=[];page=0;update()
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
const rect=el.getBoundingClientRect(),bounds=fan.getBoundingClientRect()
const dx=bounds.left+bounds.width/2-rect.left-rect.width/2,dy=bounds.top+bounds.height/2-rect.top-rect.height/2
const side=i%2?1:-1
return el.animate([{transform:'none'},{transform:`translate(${dx}px,${dy}px) rotate(0deg)`,offset:.2},{transform:`translate(${dx+side*rect.width*.65}px,${dy}px) rotate(${side*8}deg)`,offset:.4},{transform:`translate(${dx}px,${dy}px)`,offset:.6},{transform:`translate(${dx-side*rect.width*.65}px,${dy}px)`,offset:.75},{transform:'none'}],{duration:shuffleMs,easing:'ease-in-out'}).finished
}))
}catch{ /* Older browsers still get a fresh hand. */ }
finally{
busy=false;fan.inert=false;$('header').inert=false;button.disabled=false
button.querySelector('span').textContent=t('Shuffle','फेंटें')
deal();requestAnimationFrame(()=>requestAnimationFrame(()=>fan.classList.remove('mixing')))
}
}
