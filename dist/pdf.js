// A4 pages use the browser's native shaping engine for Devanagari.
function makePDF(images){
let parts=[],offsets=[0],size=0
function put(s){parts.push(s);size+=typeof s==='string'?s.length:s.length}
function obj(n,s){offsets[n]=size;put(n+' 0 obj\n'+s+'\nendobj\n')}
put('%PDF-1.4\n')
obj(1,'<< /Type /Catalog /Pages 2 0 R >>')
obj(2,'<< /Type /Pages /Count '+images.length+' /Kids ['+images.map((_,i)=>(i*3+3)+' 0 R').join(' ')+'] >>')
images.forEach((jpg,i)=>{
const n=i*3+3,cmd='q 595 0 0 842 0 0 cm /Im Do Q'
obj(n,`<< /Type /Page /Parent 2 0 R /MediaBox [0 0 595 842] /Resources << /XObject << /Im ${n+2} 0 R >> >> /Contents ${n+1} 0 R >>`)
obj(n+1,'<< /Length '+cmd.length+' >>\nstream\n'+cmd+'\nendstream')
offsets[n+2]=size;put((n+2)+' 0 obj\n<< /Type /XObject /Subtype /Image /Width 1190 /Height 1684 /ColorSpace /DeviceRGB /BitsPerComponent 8 /Filter /DCTDecode /Length '+jpg.length+' >>\nstream\n');put(jpg);put('\nendstream\nendobj\n')
})
const start=size
put('xref\n0 '+offsets.length+'\n0000000000 65535 f \n')
offsets.slice(1).forEach(o=>put(String(o).padStart(10,'0')+' 00000 n \n'))
put('trailer\n<< /Size '+offsets.length+' /Root 1 0 R >>\nstartxref\n'+start+'\n%%EOF')
return new Blob(parts,{type:'application/pdf'})
}
async function downloadPDF(btn){
btn.disabled=true
const orig=btn.innerHTML
btn.textContent=t('Preparing…','तैयार हो रहा है…')
try{
const pics=[...document.querySelectorAll('.spread img')],logo=$('.logo')
await Promise.all([document.fonts.ready,...[logo,...pics].map(im=>im.decode())])
if(!btn.isConnected)return
const {cards,summary,qs,flow,moods,counts}=interpret()
const canvas=document.createElement('canvas');canvas.width=1190;canvas.height=1684
const ctx=canvas.getContext('2d'),pages=[],ink='#201937',accent='#864322'
function box(x,y,w,h,color){ctx.fillStyle=color;ctx.fillRect(x,y,w,h)}
function line(s,x,y,size=26,color=ink,width=1040,center=false){
ctx.textAlign=center?'center':'left';ctx.fillStyle=color;ctx.font=size+'px Text,Hindi,sans-serif';ctx.fillText(s,x,y,width)}
function para(s,x,y,w,size=27,color=ink){
ctx.font=size+'px Text,Hindi,sans-serif';let row=''
for(const word of s.split(' ')){if(ctx.measureText(row+' '+word).width>w&&row){line(row,x,y,size,color,w);y+=size*1.55;row=''}row+=(row?' ':'')+word}
line(row,x,y,size,color,w);return y+size*1.55}
function paintCard(i,x,y,w,h){
ctx.drawImage(pics[i],x,y,w,h)
}
function base(title,num){
box(0,0,1190,1684,'#fffaf2');box(0,0,1190,155,ink)
ctx.drawImage(logo,57,16,196,121);line(title,300,96,42,'#ffdeac',800)
box(65,1540,1060,2,'#cfb699')
para(note(),65,1577,930,21);line(num+' / '+(1+cards.length),1035,1577,24)
line(copyright()+'  ·  '+t('Personal, non-commercial use','केवल निजी, गैर-व्यावसायिक उपयोग'),65,1650,20,accent,1050)}
function push(){pages.push(Uint8Array.from(atob(canvas.toDataURL('image/jpeg',.94).split(',')[1]),s=>s.charCodeAt(0)))}
base(t('Your tarot reading','आपकी टैरो रीडिंग'),1)
cards.forEach((x,j)=>{
const count=cards.length,mid=55+(j+.5)*1080/count,w=count===6?148:184,h=w*1.74
line(positions()[j],mid,225,25,accent,1060/count,true)
paintCard(j,mid-w/2,248,w,h)
line(x.name[l],mid,248+h+46,24,ink,1010/count,true)
})

const offset=cards.length===6?0:55
line(cards.slice(0,3).map(x=>x.key[l]).join(' → '),595,635+offset,35,accent,1040,true)
if(cards.length===6)line(cards.slice(3).map(x=>x.key[l]).join(' → '),595,693,35,accent,1040,true)
para(summary,75,770,1040,25)
function graph(labels,nums,x,title){
line(title,x,1140,32)
labels.forEach((v,j)=>{const y=1203+j*52;line(v,x,y,24,ink,192);box(x+205,y-16,210,15,'#ebe2db');box(x+205,y-16,210*nums[j]/cards.length,15,['#be624d','#7460b9','#357f74','#5179b6','#b78942'][j]);line(String(nums[j]),x+440,y,24)})}
graph(tones(),moods,75,t('Emotional tone','भावनात्मक स्वर'));graph(groups(),counts,633,t('Card families','कार्ड समूह'))
para(chartNote(),75,1475,1030,21)
push()
function stars(y){
ctx.save()
ctx.strokeStyle='#c49c56';ctx.lineWidth=1.4
ctx.beginPath();ctx.moveTo(415,y);ctx.lineTo(535,y);ctx.moveTo(655,y);ctx.lineTo(775,y);ctx.stroke()
ctx.fillStyle='#9d6a17'
for(const [x,r] of [[595,15],[567,7],[623,7],[548,2],[642,2]]){
ctx.beginPath();ctx.moveTo(x,y-r)
for(const [dx,dy] of [[.75,0],[0,1],[-.75,0],[0,-1]])ctx.quadraticCurveTo(x,y,x+r*dx,y+r*dy)
ctx.fill()
}
ctx.restore()
}
cards.forEach((card,j)=>{
base(positions()[j],j+2)
paintCard(j,75,183,118,207)
line(card.key[l]+' · '+tones()[card.t],238,260,26,accent,860)
line(card.name[l],238,336,48,ink,860)
const [body,insight,quote]=reading(card,j)
function layout(size,draw){
let y=443
function lines(s,width,font){
ctx.font=font
const rows=[]
let row=''
for(const word of s.split(' ')){
const next=row?row+' '+word:word
if(row&&ctx.measureText(next).width>width){rows.push(row);row=word}
else row=next
}
return [...rows,row]
}
function paragraph(s,color){
ctx.fillStyle=color;ctx.textAlign='left'
for(const row of lines(s,1040,size+'px Text,Hindi,sans-serif')){
if(draw)ctx.fillText(row,75,y)
y+=size*1.47
}
}
for(const p of body.split('\n\n')){paragraph(p,'#40386e');y+=9}
if(draw)stars(y+2)
y+=56
if(draw)line(insightTitle(),595,y,35,'#08605a',1040,true)
y+=46
paragraph(insight,'#08605a')
if(draw)stars(y+11)
y+=46
const qsize=size+6,font='bold '+qsize+'px Display,Hindi,serif'
const rows=lines(quotation(quote),950,font)
const height=rows.length*qsize*1.45+39
if(draw){
ctx.beginPath();ctx.roundRect(75,y,1040,height,19)
ctx.fillStyle='#fff0cc';ctx.fill();ctx.strokeStyle='#d4ad62';ctx.lineWidth=1.3;ctx.stroke()
ctx.fillStyle='#81500d';ctx.textAlign='center';ctx.font=font
rows.forEach((r,i)=>ctx.fillText(r,595,y+20+qsize*(1+i*1.45)))
}
return y+height
}
let size=28
while(size>16&&layout(size,false)>1512)size--
layout(size,true)
push()
})
const url=URL.createObjectURL(makePDF(pages)),a=document.createElement('a')
a.href=url;a.download='Ankahee-Tarot-'+(l?'HI':'EN')+'.pdf';document.body.append(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(url),60000)
}catch{toast(t('Could not export. Check images and try again.','चित्र लोड होने पर फिर कोशिश करें।'))}
finally{btn.disabled=false;btn.innerHTML=orig}
}
