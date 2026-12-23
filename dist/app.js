const $=s=>document.querySelector(s),modal=$('dialog'),mobile=matchMedia('(max-width:740px)')
function read(k,d){try{return JSON.parse(localStorage.getItem('ao-'+k))??d}catch{return d}}
function write(k,v){try{localStorage.setItem('ao-'+k,JSON.stringify(v));return true}catch{return false}}
let l=Number(read('lang',0)===1),light=read('light',false),picked=[],pool=[],report=false,notice,filter=0,page=0
const t=(a,b)=>l?b:a,valid=a=>Array.isArray(a)&&[3,6].includes(a.length)&&new Set(a).size===a.length&&a.every(i=>Number.isInteger(i)&&i>=0&&i<78)
let saved=read('saved',[]);saved=Array.isArray(saved)?saved.filter(valid).slice(0,24):[]
const paths={
book:'M12 6Q8 3 2 5V20Q8 18 12 21Q16 18 22 20V5Q16 3 12 6V21',
sun:'M12 2V4M12 20V22M2 12H4M20 12H22M5 5L6 6M18 18L19 19M19 5L18 6M6 18L5 19M17 12A5 5 0 1 0 7 12A5 5 0 1 0 17 12',
moon:'M20 14A9 9 0 1 1 10 3A8 8 0 0 0 20 14Z',
save:'M5 3H19V21L12 16L5 21Z',
shuffle:'M3 6H6C11 6 13 18 18 18H21M18 15L21 18L18 21M3 18H6Q8 18 10 15M14 9Q16 6 18 6H21M18 3L21 6L18 9',
star:'M10 3Q11 12 19 13Q11 14 10 22Q9 14 1 13Q9 12 10 3ZM19 2V8M16 5H22',
lock:'M5 10H19V21H5ZM8 10V7A4 4 0 0 1 16 7V10M12 15V17',
close:'M5 5L19 19M19 5L5 19',pdf:'M12 2V16M6 10L12 16L18 10M3 16V21H21V16',
share:'M8 11L16 6M8 13L16 18M8 12a3 3 0 1 1-6 0a3 3 0 1 1 6 0M22 5a3 3 0 1 1-6 0a3 3 0 1 1 6 0M22 19a3 3 0 1 1-6 0a3 3 0 1 1 6 0'}
const icon=k=>'<svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-linecap="round" stroke-linejoin="round" stroke-width="1.7"><path d="'+paths[k]+'"/></svg>'
const button=(id,ic,title,cls='')=>`<button data-do="${id}" class="${cls}" aria-label="${title}" title="${title}">${icon(ic)}<span>${title}</span></button>`
const positions=()=>report&&picked.length===3?t(['Past','Present','Future'],['अतीत','वर्तमान','भविष्य']):t(['Past','Present','Challenge','Strength','Guidance','Future'],['अतीत','वर्तमान','चुनौती','शक्ति','मार्गदर्शन','भविष्य']),tones=()=>t(['Challenging','Reflective','Encouraging'],['चुनौतीपूर्ण','मननशील','आशावान']),groups=()=>l?hSuits:suits
function toast(s){clearTimeout(notice);$('#toast').textContent=s;notice=setTimeout(()=>$('#toast').textContent='',3000)}
function shuffle(){
pool=deck.map(c=>c.i).filter(i=>!picked.includes(i))
for(let i=pool.length-1;i;i--){const j=Math.floor(Math.random()*(i+1));[pool[i],pool[j]]=[pool[j],pool[i]]}}
const pageSize=()=>mobile.matches?18:26
function pageCards(cards,p,size){return cards.slice(p*size,(p+1)*size)}
function deal(){
const n=pageSize();page=Math.max(0,Math.min(page,Math.ceil(pool.length/n)-1));const ids=pageCards(pool,page,n)
$('.fan').innerHTML=ids.map((id,i)=>`<button class="card" data-do="pick-${id}" aria-label="${t('Card','कार्ड')} ${page*n+i+1}"><span class="back"></span></button>`).join('')
$('.deck-nav').innerHTML=`<button class="outline" data-do="prev" ${page===0?'disabled':''}>‹ ${t('Previous','पिछला')}</button><span role="status">${page*n+1}–${page*n+ids.length} / 78</span><button class="outline" data-do="next" ${(page+1)*n>=pool.length?'disabled':''}>${t('Next','अगला')} ›</button>`
update()
}
function movePage(delta){page+=delta;deal()}
let touchStart=null
 document.addEventListener('touchstart',e=>{touchStart=e.target.closest('.fan')?[e.touches[0].clientX,e.touches[0].clientY]:null},{passive:true})
 document.addEventListener('touchend',e=>{if(!touchStart||busy||report)return;const dx=e.changedTouches[0].clientX-touchStart[0],dy=e.changedTouches[0].clientY-touchStart[1];touchStart=null;if(Math.abs(dx)>55&&Math.abs(dx)>Math.abs(dy)*1.5)movePage(dx<0?1:-1)},{passive:true})
function update(){
document.querySelectorAll('.card').forEach(b=>{const j=picked.indexOf(+b.dataset.do.slice(5));b.classList.toggle('sel',j>=0);b.disabled=j<0&&picked.length===6;b.setAttribute('aria-pressed',j>=0);b.firstChild.innerHTML=j<0?'':'<b>'+(j+1)+'</b>'})
$('.steps').innerHTML=positions().map((p,j)=>`<span><b class="${j<picked.length?'done':''}">${j<picked.length?'✓':j+1}</b>${p}</span>`).join('<i></i>')
$('#view').disabled=picked.length!==6
$('#view span').textContent=t('View reading','रीडिंग देखें')+' ('+picked.length+'/6)'
$('.sub').textContent=picked.length===6?t('Your cards are ready. Tap a selected card to undo.','कार्ड तैयार हैं। चुनाव बदलने के लिए चुना कार्ड फिर छुएँ।'):picked.length?t('Choose '+(6-picked.length)+' more. Tap a selected card to undo.',(6-picked.length)+' और चुनें। हटाने के लिए चुना कार्ड फिर छुएँ।'):t('Let your intuition guide you. Choose any 6 cards from all 78.','अपने अंतर्मन की आवाज़ सुनें। 78 कार्डों में से कोई भी 6 चुनें।')
}
const copyright=()=>t('© 2026 Ankahee Originals. All rights reserved.','© 2026 अनकही ओरिजिनल्स। सर्वाधिकार सुरक्षित।')
const termsTitle=()=>t('License & use','लाइसेंस और उपयोग')
const licenseLabel=()=>t('Proprietary license','स्वामित्व लाइसेंस')
const thirdLabel=()=>t('Third-party notices','तृतीय-पक्ष सूचनाएँ')
function terms(){
const entries=[
[t('Using the app','ऐप कैसे इस्तेमाल करें'),t('Choose six cards, then select View reading. You can use the app for personal, non-commercial reflection. No name, birth date or registration is required.','छह कार्ड चुनें और रीडिंग देखें दबाएँ। आप निजी, गैर-व्यावसायिक आत्मचिंतन के लिए ऐप का उपयोग कर सकते हैं। नाम, जन्मतिथि या पंजीकरण की ज़रूरत नहीं है।')],
[t('Saving and sharing','सहेजना और साझा करना'),t('You may share the official link and save, download, print or share your own reading and PDF for personal, non-commercial use. Keep the credits and copyright notices intact. Anyone who receives your report can read all six cards.','आप आधिकारिक लिंक साझा कर सकते हैं। निजी, गैर-व्यावसायिक उपयोग के लिए अपनी रीडिंग और PDF सहेजें, डाउनलोड करें, प्रिंट करें या साझा करें। श्रेय और कॉपीराइट की सूचना बनाए रखें। रिपोर्ट पाने वाला व्यक्ति सभी छह कार्डों की व्याख्या पढ़ सकता है।')],
[t('When you need permission','अनुमति कब ज़रूरी है'),t('Request written permission before republishing the original readings as a collection, embedding or rehosting the app, distributing a modified version or using Ankahee branding commercially. Applicable law and platform permissions, including GitHub’s fork rights, still apply.','मूल व्याख्याओं को संग्रह के रूप में प्रकाशित करने, ऐप को दूसरी साइट में जोड़ने या होस्ट करने, बदला हुआ संस्करण बाँटने या अनकही के ब्रांड का व्यावसायिक उपयोग करने से पहले लिखित अनुमति लें। लागू कानून और GitHub पर फ़ोर्क करने जैसे प्लेटफ़ॉर्म के अधिकार प्रभावी रहते हैं।')],
[t('Artwork and fonts','चित्र और फ़ॉन्ट'),t('Ankahee Originals claims rights only in material it owns or controls. Traditional tarot symbols are outside this license. Pamela Colman Smith’s card illustrations and the fonts have separate notices. Check those terms before reusing them.','अनकही ओरिजिनल्स केवल अपनी या अपने नियंत्रण वाली सामग्री पर अधिकार का दावा करता है। पारंपरिक टैरो प्रतीक इस लाइसेंस के दायरे से बाहर हैं। पामेला कोलमैन स्मिथ के कार्ड चित्रों और फ़ॉन्ट की सूचनाएँ अलग हैं। दोबारा उपयोग से पहले उन्हें पढ़ें।')],
[t('About the readings','रीडिंग के बारे में'),t('Treat the interpretations as prompts for reflection. They cannot reliably predict events or replace medical, legal or financial advice.','इन व्याख्याओं का उपयोग आत्मचिंतन के लिए करें। ये घटनाओं की विश्वसनीय भविष्यवाणी या चिकित्सा, कानूनी अथवा वित्तीय सलाह का विकल्प नहीं हैं।')]
]
show(termsTitle(),'<div class="license-info"><p>'+copyright()+'</p>'+entries.map(([h,p])=>'<h3>'+h+'</h3><p>'+p+'</p>').join('')+`<p class="license-links"><a href="./LICENSE.txt" target="_blank" rel="noopener">${licenseLabel()}</a><a href="./THIRD-PARTY-NOTICES.txt" target="_blank" rel="noopener">${thirdLabel()}</a><a href="https://www.youtube.com/@ankaheeoriginals" target="_blank" rel="noopener noreferrer">${t('Contact Ankahee Originals for permission','अनुमति के लिए अनकही ओरिजिनल्स से संपर्क करें')}</a></p></div>`)
}
function render(){
document.documentElement.lang=l?'hi':'en'
document.title=t('Tarot Reading','टैरो रीडिंग')+' · Ankahee Originals'
document.body.className=(light?'light ':'')+(report?'report':'')
$('header').innerHTML=`<button class="home" data-do="home"><img class="logo" src="logo.png" alt="Ankahee Originals"></button><nav>${button('guide','book',t('Card guide','कार्ड गाइड'))}${button('saved','save',t('Saved','सहेजे गए'))}<div class="langs"><button data-do="en" lang="en" aria-pressed="${!l}" class="${l?'':'active'}">EN</button><button data-do="hi" lang="hi" aria-pressed="${!!l}" class="${l?'active':''}">हिंदी</button></div><button class="circle" data-do="theme" aria-label="${light?t('Dark mode','डार्क मोड'):t('Light mode','लाइट मोड')}">${icon(light?'moon':'sun')}</button></nav>`
$('footer').innerHTML=`<div class="foot-tools"><span>${icon('lock')}${t('Private by design · No personal details needed','निजी रीडिंग · व्यक्तिगत जानकारी की ज़रूरत नहीं')}</span><button data-do="help">${t('How it works','यह कैसे काम करता है')}</button><button data-do="privacy">${t('Privacy','गोपनीयता')}</button></div>
<div class="foot-brand"><img src="logo.png" alt="Ankahee Originals"><div><strong>${t('Every truth has an untold story.','हर सच की एक अनकही कहानी।')}</strong><p>${copyright()}</p></div>
<div class="foot-links"><button data-do="terms">${termsTitle()}</button><a href="./LICENSE.txt" target="_blank" rel="noopener">${licenseLabel()}</a><a href="./THIRD-PARTY-NOTICES.txt" target="_blank" rel="noopener">${thirdLabel()}</a></div></div>`
if(report){results();return}
$('main').innerHTML=`<div class="orn">✦ &nbsp; ${t('Six-card tarot','छह कार्ड की टैरो रीडिंग')} &nbsp; ✦</div><h1>${t('Choose your cards','अपने कार्ड चुनें')}</h1><p class="sub" role="status"></p><div class="fan"></div><div class="deck-nav"></div><div class="steps"></div><div class="tools">${soundControl()}${button('shuffle','shuffle',t('Shuffle','फेंटें'),'outline big')}<button id="view" data-do="view" class="cta">${icon('star')}<span></span></button></div>`
deal()
}
const themes=()=>t(['life direction','emotional connections','initiative','thoughts and communication','practical resources'],['जीवन की दिशा','भावनात्मक रिश्ते','पहल','सोच और संवाद','व्यावहारिक संसाधन'])
function interpret(){
const cards=picked.map(id=>deck[id]),counts=groups().map((_,i)=>cards.filter(x=>x.g===i).length),moods=tones().map((_,i)=>cards.filter(x=>x.t===i).length)
const [a,b]=cards.map(x=>x.key[l]),c=cards.at(-1).key[l],dominant=counts.indexOf(Math.max(...counts))
const arc=t([
['The first two images both carry tension. Consider which part of the burden is still yours to carry.','A difficult opening gives way to a pause. This may be a useful moment to separate what happened from what it means to you.','A lighter middle card suggests looking for a strength that survived a difficult experience.'],
['The middle card puts a tension into focus. What changed while you were still thinking things through?','Two reflective cards leave room for uncertainty. Give the question time before settling on one explanation.','A thoughtful beginning gives way to a more encouraging image. Which idea now feels ready for a small test?'],
['The contrast between the first two cards highlights a difficulty. Think about a resource from the earlier card that could help.','A bright opening slows to a pause. What is worth preserving before you move forward?','The first two cards share an encouraging tone. Look for one condition that helped things go well and could be recreated.']
],[
['पहले दो चित्रों में तनाव है। सोचें कि कितना बोझ अभी भी आपको उठाना है।','कठिन शुरुआत के बाद ठहराव है। घटना और उसके अर्थ को अलग करके देखें।','बीच का आशावान कार्ड पूछता है कि मुश्किल के बाद भी कौन सी ताक़त बनी रही।'],
['बीच का कार्ड तनाव दिखाता है। सोचते समय क्या बदल गया?','दो मननशील कार्ड अनिश्चितता की जगह छोड़ते हैं। निष्कर्ष से पहले थोड़ा समय लें।','मनन के बाद आशा की झलक है। किस विचार को छोटे स्तर पर आज़मा सकते हैं?'],
['पहले दो कार्डों के बीच तनाव है। पुरानी कौन सी ताक़त अब काम आ सकती है?','ख़ुशहाल शुरुआत के बाद ठहराव है। आगे बढ़ने से पहले क्या सँभालना चाहेंगे?','दोनों कार्ड आशा दिखाते हैं। पहले जो सहायक रहा उसे कैसे दोहरा सकते हैं?']
])[cards[0].t][cards[1].t]
const end=t(['Treat the last image as a prompt to plan support, never as a warning of inevitable harm.','The final image leaves an open question. Allow new information to change your mind.','The last image offers a possibility to cultivate through small, deliberate choices.'],['आख़िरी चित्र सहारे की योजना बनाने का संकेत है। इससे अनहोनी तय नहीं होती।','आख़िरी चित्र सवाल खुला रखता है। नई जानकारी पर अपनी राय बदलने की जगह रखें।','अंतिम चित्र ऐसी संभावना दिखाता है जिसे छोटे कदमों से बढ़ा सकते हैं।'])[cards.at(-1).t]
const recurring=counts.flatMap((n,i)=>n>=2?[themes()[i]]:[])
const pattern=recurring.length?t('Recurring themes include '+recurring.join(' and ')+'.','बार-बार उभरते विषय हैं '+recurring.join(' और ')+'।'):t('The cards bring together '+cards.map(x=>themes()[x.g]).join(', ')+'.','कार्डों में तीन पहलू जुड़ते हैं — '+cards.map(x=>themes()[x.g]).join(', ')+'।')
const qs=[t('Looking back, what did “'+a.toLowerCase()+'” teach you that you can still use?','पीछे मुड़कर देखें। “'+a+'” से मिली कौन सी सीख अब काम आ सकती है?'),t('Where do you notice “'+b.toLowerCase()+'” in a choice you face today?','आज के किसी चुनाव में “'+b+'” की क्या भूमिका है?'),t('If “'+c.toLowerCase()+'” becomes relevant, how would you like to respond?','अगर आगे “'+c+'” का अनुभव हो तो आप कैसे जवाब देना चाहेंगे?')]
let bridge=''
if(cards.length===6){
const [x,y,z]=cards.slice(2,5).map(k=>k.key[l])
bridge=t('Read “'+x.toLowerCase()+'” as the challenge and “'+y.toLowerCase()+'” as a resource. To bring “'+z.toLowerCase()+'” into that situation, try this step. '+cards[4].act[l],'“'+x+'” को चुनौती और “'+y+'” को अपनी ताक़त के रूप में देखें। “'+z+'” को व्यवहार में लाने के लिए यह कदम आज़माएँ। '+cards[4].act[l])
qs.splice(2,0,t('What makes “'+x.toLowerCase()+'” difficult to navigate right now?','इस समय “'+x+'” से जुड़ी सबसे बड़ी मुश्किल क्या है?'),t('How could the lesson of “'+y.toLowerCase()+'” help you meet the challenge of “'+x.toLowerCase()+'”?','“'+y+'” की सीख से “'+x+'” की चुनौती को कैसे सँभाल सकते हैं?'),t('What would putting the theme of “'+z.toLowerCase()+'” into practice look like today?','आज आप “'+z+'” की सीख को कैसे अपना सकते हैं?'))
}
return {cards,counts,moods,qs,summary:[arc,bridge,end,pattern].filter(Boolean).join(' '),flow:cards.map(x=>x.key[l]).join(' → ')}
}
const note=()=>t('For reflection only. The future card suggests one possibility, never a fixed outcome.','केवल आत्मचिंतन के लिए। भविष्य का कार्ड एक संभावना है, निश्चित परिणाम नहीं।')
const chartNote=()=>t('Each bar counts cards out of '+picked.length+'. Tone describes the imagery, not your mood or the odds of an event.','हर पट्टी '+picked.length+' में से कार्डों की गिनती है। भाव चित्रों का है, आपकी मनोदशा या किसी घटना की संभावना का माप नहीं।')
function chart(labels,nums,title){
return '<div class="block"><h3>'+title+'</h3>'+nums.map((n,i)=>`<div class="bar">${labels[i]}<div><i style="width:${n*100/picked.length}%;background:${['#ea9b89','#ae9ee9','#72cdb8','#8da9f1','#deab5d'][i]}"></i></div>${n}</div>`).join('')+'</div>'}
function results(){
revealObserver?.disconnect()
const {cards,counts,moods,summary,flow,qs}=interpret()
$('main').innerHTML=`<div class="wrap"><div class="orn">${t('Ankahee Originals','अनकही ओरिजिनल्स')}</div><h1 tabindex="-1">${t('Your tarot reading','आपकी टैरो रीडिंग')}</h1><p>${note()}</p><div class="spread size${cards.length}">${cards.map((x,j)=>`<button data-do="jump-${j}"><small>${positions()[j]}</small><span class="face"><img src="cards/${x.i}.png" alt=""></span>${x.name[l]}</button>`).join('')}</div>
<div class="tools">${button('pdf','pdf',t('Download PDF','PDF डाउनलोड करें'),'cta')}${button('share','share',t('Share','साझा करें'),'outline')}${button('save','save',isSaved()?t('Remove from saved','सहेजी रीडिंग हटाएँ'):t('Save on device','डिवाइस पर सहेजें'),'outline')}${button('new','shuffle',t('New reading','नई रीडिंग'),'outline')}</div>
<div class="block"><div class="eyebrow">${t('Your cards together','सभी कार्ड एक साथ')}</div><h2>${flow}</h2><p>${summary}</p></div><div class="chart">${chart(tones(),moods,t('Emotional tone','भावनात्मक स्वर'))}${chart(groups(),counts,t('Card families','कार्ड समूह'))}</div><p>${chartNote()}</p>
${cards.map((x,j)=>`<article class="block detail" id="d${j}"><div class="art face"><img src="cards/${x.i}.png" alt=""></div><div><div class="eyebrow">${positions()[j]} · ${tones()[x.t]} · ${x.key[l]}</div><h2>${x.name[l]}</h2>${sections(x,j)}</div></article>`).join('')}${button('new','shuffle',t('Draw again','फिर से चुनें'),'outline')}</div>`
revealSections($('main'))
}
function show(title,html){modal.innerHTML=`<div class="head"><h2>${title}</h2><button class="circle" aria-label="${t('Close','बंद करें')}" data-do="close">${icon('close')}</button></div>${html}`;if(!modal.open)modal.showModal();modal.scrollTop=0}
function guide(){
show(t('Card guide','कार्ड गाइड'),`<select aria-label="${t('Card family','कार्ड समूह')}">${groups().map((g,i)=>`<option value="${i}" ${i===filter?'selected':''}>${g} · ${themes()[i]}</option>`).join('')}</select>`+deck.filter(x=>x.g===filter).map(x=>`<details><summary><span class="face"><img loading="lazy" src="cards/${x.i}.png" alt=""></span>${x.name[l]} · ${x.key[l]}</summary>${sections(x)}</details>`).join(''))
modal.querySelectorAll('details').forEach(d=>d.ontoggle=()=>{if(d.open)revealSections(d)})
$('select').onchange=e=>{filter=+e.target.value;guide();$('select').focus()}
}
function isSaved(){return saved.some(a=>a.join()==picked.join())}
function historyList(){show(t('Saved readings','सहेजी रीडिंग'),'<p>'+t('Only on this browser. Select a reading to reopen it.','केवल इस ब्राउज़र पर। खोलने के लिए रीडिंग चुनें।')+'</p>'+(saved.map((a,j)=>`<div class="history"><button data-do="open-${j}">${a.map(i=>deck[i].name[l]).join(' → ')}</button>${button('delete-'+j,'close',t('Remove','हटाएँ'))}</div>`).join('')||t('No readings saved yet.','अभी कोई रीडिंग नहीं है।')))}
function persist(next){if(write('saved',next)){saved=next;return true}modal.close();toast(t('Storage unavailable','संग्रहण उपलब्ध नहीं है'));return false}
function reveal(){report=true;render();window.scrollTo(0,0);$('h1').focus({preventScroll:true})}
function reset(){page=0;picked=[];shuffle();report=false;render();window.scrollTo(0,0)}
function share(){
const {cards,summary,qs,flow}=interpret(),text=t('My tarot reading','मेरी टैरो रीडिंग')+' · Ankahee Originals\n'+flow+'\n'+summary+'\n\n'+cards.map((x,i)=>positions()[i]+' · '+x.name[l]+'\n'+letterText(x,i)).join('\n\n')+'\n\n'+note()+'\n'+copyright()
const fallback=()=>{show(t('Copy your reading','रीडिंग कॉपी करें'),'<textarea readonly style="width:100%;height:45vh"></textarea>');$('textarea').value=text;$('textarea').select()}
function copy(){if(navigator.clipboard)navigator.clipboard.writeText(text).then(()=>toast(t('Reading copied','रीडिंग कॉपी हुई')),fallback);else fallback()}
if(navigator.share&&text.length<=12000)navigator.share({text}).catch(e=>{if(e.name!=='AbortError')copy()});else copy()
}
document.addEventListener('click',e=>{
const btn=e.target.closest('[data-do]');if(!btn||busy&&btn.dataset.do!=="sound")return
const [op,id]=btn.dataset.do.split('-'),i=Number(id)
switch(op){
case 'home':if(report)reset();break
case 'new':reset();break
case 'theme':light=!light;write('light',light);document.body.classList.toggle('light',light);btn.innerHTML=icon(light?'moon':'sun');btn.ariaLabel=light?t('Dark mode','डार्क मोड'):t('Light mode','लाइट मोड');break
case 'hi':case 'en':l=+(op==='hi');write('lang',l);render();break
case 'pick':if(picked.includes(i))picked.splice(picked.indexOf(i),1);else if(picked.length<6)picked.push(i);update();break
case 'prev':movePage(-1);break
case 'next':movePage(1);break
case 'shuffle':if(!picked.length||confirm(t('Shuffle all 78 cards and clear your selection?','सभी 78 कार्ड फेंटें और चुनाव हटाएँ?')))riffle();break
case 'sound':toggleSound();break
case 'view':if(picked.length===6&&valid(picked))reveal();break
case 'jump':$('#d'+i).scrollIntoView({block:'center'});break
case 'close':modal.close();break
case 'guide':guide();break
case 'share':share();break
case 'pdf':downloadPDF(btn);break
case 'saved':historyList();break
case 'save':if(!isSaved()&&saved.length>=24)return toast(t('Remove a saved reading first (24 max)','पहले एक रीडिंग हटाएँ (सीमा 24)'))
if(persist(isSaved()?saved.filter(a=>a.join()!=picked.join()):[picked.slice(),...saved])){results();toast(isSaved()?t('Saved on this device','डिवाइस पर सहेजा गया'):t('Removed','हटाया गया'))}break
case 'delete':if(persist(saved.filter((_,j)=>i!==j))){historyList();if(report)results()}break
case 'open':picked=saved[i].slice();modal.close();reveal();break
case 'help':show(t('How it works','यह कैसे काम करता है'),t('We shuffle all 78 cards on your device and let you browse the complete deck. Tap six cards for past, present, challenge, strength, guidance and a possible future. Tap again to undo. Shuffle clears your picks and reorders the complete deck. Select View reading to reveal all six.','सभी 78 कार्ड आपके डिवाइस पर फेंटकर सभी कार्ड पन्नों में दिखाए जाते हैं। अतीत, वर्तमान, चुनौती, शक्ति, मार्गदर्शन और संभावित भविष्य के लिए क्रम से छह चुनें। हटाने के लिए फिर छुएँ। फेंटने से चुनाव मिटेगा। छहों देखने के लिए रीडिंग देखें दबाएँ।')+'<p>'+note()+'</p><p>'+t('We use upright Rider–Waite–Smith illustrations by Pamela Colman Smith and original symbolic interpretations.','पामेला कोलमैन स्मिथ के राइडर–वेट–स्मिथ चित्र सीधे रूप में और मौलिक प्रतीकात्मक व्याख्याएँ इस्तेमाल होती हैं।')+'</p>');break
case 'terms':terms();break
case 'privacy':show(t('Privacy','गोपनीयता'),t('No forms, analytics or tracking cookies in this app. A private preview may require a host login. Language, theme and sound preferences stay in your browser. Readings stay in memory unless you save them here or export them. Remove saved readings under Saved. Like any website, the host may log connection details and requests for card images. Sharing sends the reading text to your chosen app or copies it to your clipboard.','ऐप में कोई फ़ॉर्म या ट्रैकिंग नहीं है। निजी प्रीव्यू के लिए होस्ट लॉगिन माँग सकता है। भाषा, थीम और ध्वनि की पसंद ब्राउज़र में रहती है। रीडिंग केवल आपके सहेजने या डाउनलोड करने पर रहती है। सहेजी रीडिंग सूची से हटा सकते हैं। होस्ट कनेक्शन और कार्ड के चित्रों के अनुरोध दर्ज कर सकता है। साझा करने पर पाठ चुने ऐप में जाता है या क्लिपबोर्ड पर कॉपी होता है।'));break
}})
mobile.addEventListener('change',()=>{if(!report&&!busy)deal()})
shuffle();render()
