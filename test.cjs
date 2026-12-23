const fs=require('node:fs'), assert=require('node:assert/strict')
const app=fs.readFileSync('dist/app.js','utf8')
eval(fs.readFileSync('dist/deck.js','utf8')+'\n'+app.slice(app.indexOf('const t='),app.indexOf('let saved'))+app.slice(app.indexOf('const positions='),app.indexOf('function toast'))+app.slice(app.indexOf('function shuffle'),app.indexOf('function deal'))+app.slice(app.indexOf('const themes='),app.indexOf('const note='))+`
let picked=[],pool=[],l=0,report=true
assert.equal(deck.length,78)
for(const x of deck){
assert(fs.existsSync('dist/cards/'+x.i+'.png'))
assert([0,1,2].includes(x.t))
for(const pair of [x.name,x.meaning,x.key,x.act])assert(pair.length===2&&pair.every(Boolean)&&/[ऀ-ॿ]/.test(pair[1]))
}
for(l=0;l<2;l++)for(let n=0;n<2500;n++){
picked=[];shuffle();assert.equal(new Set(pool).size,78)
picked=pool.slice(0,n%10?6:3);assert(valid(picked))
const r=interpret();assert.equal(r.qs.length,picked.length);assert.equal(positions().length,picked.length)
assert(!JSON.stringify(r).includes('undefined'))
for(const metric of [r.moods,r.counts])assert.equal(metric.reduce((a,b)=>a+b),picked.length)
}
assert(!valid([1,1,1]));assert(!valid([78,2,3]))
console.log('78 cards and 5000 spreads verified')
`)
const shuffleCode=fs.readFileSync('dist/shuffle.js','utf8')
const texture=Function(shuffleCode+'; return paperTexture')()
for(const rate of [44100,48000])for(const short of [true,false]){
const arr=new Float32Array(Math.round(rate*(short?.35:3.28)))
texture(arr,rate,short)
assert(arr[0]===0&&arr.at(-1)===0)
assert(arr.every(v=>Number.isFinite(v)&&Math.abs(v)<.2))
assert(arr.some(v=>Math.abs(v)>.01))
}
assert(!fs.readFileSync('dist/style.css','utf8').includes('url(logo.png)'))
assert.equal(fs.readFileSync('dist/pdf.js','utf8').split('drawImage(logo,').length,2)
console.log('Card overlays removed, audio envelopes verified')
eval(['deck','readings'].map(n=>fs.readFileSync('dist/'+n+'.js','utf8')).join('\n')+`
let report=true,picked=[0,1,2,3,4,5],l=0
const bounds=[[100,200],[50,100],[10,20]]
let errors=0
for(l=0;l<2;l++){
let counts=[[],[],[]]
for(let x of deck)for(let j=0;j<=6;j++)reading(x,j).forEach((s,k)=>{
let n=s.trim().split(/\\s+/).length;counts[k].push(n)
if(n<bounds[k][0]||n>bounds[k][1]||s.includes('undefined')){if(errors++<12)console.log(x.i,l,j,k,n)}
})
console.log(l,counts.map(a=>[Math.min(...a),Math.max(...a)]))
}
if(errors)throw Error(errors+' invalid sections')
`)

assert.equal(fs.readFileSync('LICENSE','utf8'),fs.readFileSync('dist/LICENSE.txt','utf8'))
const notices=fs.readFileSync('dist/THIRD-PARTY-NOTICES.txt','utf8')
assert.equal(require('node:crypto').createHash('sha256').update(notices.replace(/\r\n/g,'\n')).digest('hex'),'2adf74b82d95bf3e96c43e00f715a71aa76c21de30ded3ab42e8d89bc922acf1')
for(const path of ['LICENSE.txt','THIRD-PARTY-NOTICES.txt'])assert(app.includes('./'+path))
assert(app.includes('License & use')&&app.includes('लाइसेंस और उपयोग'))
console.log('License, in-app links and complete third-party notices verified')
