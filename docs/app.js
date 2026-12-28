{
// ---- EDIT HERE: WhatsApp number, styles, colours and prices ----
const WHATSAPP='233248928277';
const FABRIC={Charcoal:'#3b4648',Sand:'#cfa983',White:'#f4f2f0',Navy:'#1e2a52',Wine:'#6f1730','Royal blue':'#24489a','Sky blue':'#9db9d6',Green:'#1f4f3d',Gold:'#c08f33',Black:'#1c1a1d'};
const THREAD={Gold:'#e2c07f',Bronze:'#8a6444',Silver:'#c9ced4',White:'#ffffff',Rose:'#a8485a',Black:'#1c1a1d',Navy:'#1e2a52'};
// Add price:'GHS ...' to any style to show it. Until then the site says "Price on request".
// img is Kofi's own photo. sim is the 3D picture of the same style.
const STYLES=[
 {id:'charcoal-agbada',img:'images/agbada-charcoal.jpg',sim:'images/s-charcoal-agbada.jpg',name:'Charcoal agbada',text:'Full robe with gold geometric embroidery at the neck and chest.',d:{type:'agbada',cloth:'cotton',fabric:'Charcoal',trim:'Black',thread:'Gold',motif:'arches',layout:'neck',sleeve:'long',head:'cap'}},
 {id:'sand-agbada',img:'images/agbada-sand.jpg',sim:'images/s-sand-agbada.jpg',name:'Sand agbada',text:'Soft sand robe with a bronze embroidered neckline and panel.',d:{type:'agbada',cloth:'cotton',fabric:'Sand',trim:'Bronze',thread:'Gold',motif:'circles',layout:'neck',sleeve:'long',head:'cap'}},
 {id:'navy-cream-kaftan',img:'images/kaftan-navy-cream.jpg',sim:'images/s-navy-cream-kaftan.jpg',name:'Navy and cream kaftan',text:'Short sleeves, cream yoke and a framed wine floral panel.',d:{type:'kaftan',cloth:'cotton',fabric:'Navy',trim:'Wine',thread:'Rose',motif:'floral',layout:'panel',sleeve:'short',head:'hair',yoke:'#e9dfc8'}},
 {id:'white-stripe-kaftan',img:'images/kaftan-white-stripe.jpg',sim:'images/s-white-stripe-kaftan.jpg',name:'White kaftan, blue stripe',text:'Short sleeves with one patterned strip running into royal blue.',d:{type:'kaftan',cloth:'linen',fabric:'White',trim:'Wine',thread:'Gold',motif:'diamonds',layout:'stripe',sleeve:'short',head:'cap',stripe:'#24489a'}},
 {id:'white-panel-kaftan',img:'images/kaftan-white-panel.jpg',sim:'images/s-white-panel-kaftan.jpg',name:'White kaftan, navy panel',text:'Long sleeves with a navy chest panel edged in black.',d:{type:'kaftan',cloth:'linen',fabric:'White',trim:'Navy',thread:'Silver',motif:'dots',layout:'panel',sleeve:'long',head:'hair',edge:'#1c1a1d'}},
 {id:'two-button-suit',sim:'images/s-two-button-suit.jpg',name:'Two-button suit',text:'Notch lapels, two buttons and matching trousers.',d:{type:'suit',cloth:'wool',fabric:'Navy',trim:'Wine',thread:'Gold',motif:'none',layout:'plain',sleeve:'long',head:'hair'}},
 {id:'official-shirt',sim:'images/s-official-shirt.jpg',name:'Official shirt and trousers',text:'Clean button front with a chest pocket and dark trousers.',d:{type:'shirt',cloth:'cotton',fabric:'Sky blue',trim:'White',thread:'White',motif:'none',layout:'plain',sleeve:'long',head:'hair'}},
 {id:'flared-dress',sim:'images/s-flared-dress.jpg',name:"Ladies' flared dress",text:'Fitted waist and a full skirt with a patterned border.',d:{type:'dress',cloth:'brocade',fabric:'Wine',trim:'Gold',thread:'Wine',motif:'diamonds',layout:'neck',sleeve:'short',head:'hair'}}];
// Usual sizes in inches: neck, shoulder, chest, waist, hip
const STANDARD={men:{S:[14.5,17.25,37,31,37],M:[15.5,18,40,34,40],L:[16.5,18.75,43,37,43],XL:[17.5,19.5,46,40.5,46],'2XL':[18.5,20.25,50,44.5,49.5],'3XL':[19.5,21,54,49,53]},women:{S:[13.25,14.75,35,28,38],M:[13.75,15.25,37.5,30.5,40.5],L:[14.25,15.75,40.5,33.5,43.5],XL:[15,16.5,44,37,47],'2XL':[15.75,17.25,48,41,51],'3XL':[16.5,18,52,45.5,55]}};
// ---- END OF EDIT AREA ----
THREAD.Wine=FABRIC.Wine;const TRIM={...FABRIC,...THREAD};
const TYPES=[['agbada','Agbada'],['kaftan','Kaftan'],['suit','Suit'],['shirt','Shirt'],['dress','Dress']],CLOTHS=[['cotton','Cotton'],['linen','Linen'],['brocade','Brocade'],['wool','Suit wool']],LAY=[['neck','Neck and chest'],['panel','Chest panel'],['stripe','Side stripe'],['plain','Plain']],MOT=[['arches','Arches'],['circles','Circles'],['diamonds','Diamonds'],['floral','Floral'],['dots','Dots']],SLV=[['long','Long'],['short','Short']],HEAD=[['cap','Cap'],['hair','Hair'],['none','No hair']];
const WHO=[['men','Man'],['women','Woman'],['boy','Boy'],['girl','Girl']],BODY={men:[175,75],women:[165,65],boy:[125,25],girl:[125,25]},SKIN=['#3f261b','#573524','#6f4732','#8a5a3e','#a87450','#c99a76','#e6c3a4'];
const SIZE=[['height','Height','Without shoes'],['weight','Weight','In kilograms'],['neck','Neck','Around the base, one finger under the tape'],['shoulder','Shoulder','Across the back, edge to edge'],['chest','Chest','Around the fullest part, arms down'],['waist','Waist','Where trousers sit'],['hip','Hip','Around the widest part'],['sleeve','Sleeve','Shoulder edge to wrist'],['top','Top length','Shoulder to where the hem should fall'],['trouser','Trouser length','Waist to ankle, on the outside']];
const $=i=>document.getElementById(i),wa=t=>'https://wa.me/'+WHATSAPP+'?text='+encodeURIComponent(t),calm=matchMedia('(prefers-reduced-motion:reduce)').matches,nm=(l,v)=>l.find(x=>x[0]===v)?.[1],esc=s=>String(s).replace(/[&<>"']/g,c=>'&#'+c.charCodeAt(0)+';');
const send=t=>window.open(wa(t),'_blank','noopener'),load=(k,d)=>{try{return JSON.parse(localStorage.getItem(k))??d}catch{return d}},store=(k,v)=>{try{localStorage.setItem(k,JSON.stringify(v));return true}catch{return false}};
let tt=0;const toast=t=>{const e=$('toast');e.hidePopover?.();e.textContent=t;e.showPopover?.();clearTimeout(tt);tt=setTimeout(()=>e.hidePopover?.(),3200)};
let st={d:{...STYLES[0].d},style:STYLES[0].name,sex:'men',skin:SKIN[2],unit:'in',m:{height:175,weight:75},own:{},std:''},view=null,photo=null,bag=load('kgk-bag',[]),saved=load('kgk-saved',[]),filter='all';
{const s=load('kgk-fit',null);if(s?.d&&s.m&&s.own)st={...st,...s}}if(!Array.isArray(bag))bag=[];if(!Array.isArray(saved))saved=[];
const isKid=()=>st.sex==='boy'||st.sex==='girl';
// Each model keeps its own sizes, so switching back never loses what was typed
const who=v=>{if(v===st.sex)return;st.saved={...st.saved,[st.sex]:{m:st.m,own:st.own,std:st.std}};const o=st.saved[v];st.sex=v;st.own=o?{...o.own}:{};st.std=o?.std||'';st.m=o?{...o.m}:{height:BODY[v][0],weight:BODY[v][1]};if(isKid()&&photo)dropFace()};
const real=(d=st.d,x=st)=>({...d,cloth:d.cloth||'cotton',fabric:TRIM[d.fabric],trim:TRIM[d.trim],thread:TRIM[d.thread],sex:x.sex,skin:x.skin});
const has3d=(()=>{try{return!!(window.KGK&&document.createElement('canvas').getContext('webgl2'))}catch{return false}})();
const guess=()=>{const g=has3d?KGK.estimate(st.m.height,st.m.weight,st.sex,st.d.type):{},t=STANDARD[st.sex]?.[st.std];if(t)['neck','shoulder','chest','waist','hip'].forEach((k,i)=>g[k]=t[i]*2.54);return g};
const all=()=>({...st.m,...guess(),...st.own});
const isCm=k=>st.unit==='cm'||k==='height'||k==='weight',out=(k,v)=>isCm(k)?Math.round(v*10)/10:Math.round(v/2.54*4)/4,back=(k,v)=>isCm(k)?v:v*2.54,un=k=>k==='weight'?'kg':isCm(k)?'cm':'in';

// ---- Shop ----
const HEART='<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 20S4 15 4 9a4.3 4.3 0 0 1 8-2 4.3 4.3 0 0 1 8 2c0 6-8 11-8 11z"/></svg>';
const price=s=>s?.price||'Price on request',heart=s=>`<button class="ic heart" type="button" data-heart="${s.id}" aria-pressed="${saved.includes(s.id)}" aria-label="Save ${esc(s.name)}">${HEART}</button>`;
$('cats').innerHTML=TYPES.map(([v,n])=>`<button type="button" data-f="${v}"><img src="images/c-${v}.jpg" alt="" loading="lazy"><span>${n}</span></button>`).join('');
function shop(){
 $('filters').innerHTML=[['all','All'],...TYPES,['saved','Saved'+(saved.length?` (${saved.length})`:'')]].map(([v,n])=>`<button type="button" data-f="${v}" aria-pressed="${v===filter}">${n}</button>`).join('');
 const L=STYLES.filter(s=>filter==='all'||(filter==='saved'?saved.includes(s.id):s.d.type===filter));
 $('goods').innerHTML=L.map(s=>`<article>${heart(s)}<button class="shot" type="button" data-open="${s.id}" tabindex="-1" aria-hidden="true"><img src="${s.img||s.sim}" alt="" loading="lazy">${s.img?`<img src="${s.sim}" alt="" loading="lazy">`:''}</button><h3><button type="button" data-open="${s.id}">${esc(s.name)}</button></h3><p>${s.img?'':'3D preview. '}${esc(price(s))}</p><button class="link" type="button" data-try="${STYLES.indexOf(s)}" aria-label="Try ${esc(s.name)} in 3D">Try in 3D</button></article>`).join('');
 $('none').hidden=L.length>0;$('n-saved').hidden=!saved.length;$('n-saved').textContent=saved.length}
function openItem(id){const s=STYLES.find(x=>x.id===id);if(!s)return;const d=s.d,emb=d.layout!=='plain',P=[s.img&&[s.img,'Photo from the shop'],[s.sim,'3D preview']].filter(Boolean);
 $('i-body').innerHTML=`<div class="pics"><img class="big" src="${P[0][0]}" alt="${esc(s.name)}, ${P[0][1].toLowerCase()}">${P.length>1?`<div>${P.map(([u,n],i)=>`<button type="button" data-pic="${u}" aria-pressed="${!i}" aria-label="${n}"><img src="${u}" alt=""></button>`).join('')}</div>`:''}</div><div class="info"><h2 id="i-name">${esc(s.name)}</h2><p class="price">${esc(price(s))}</p><p>${esc(s.text)}${s.img?'':' Shown as a 3D preview.'}</p><dl><dt>Colour</dt><dd>${d.fabric}</dd>${emb?`<dt>Embroidery</dt><dd>${d.thread} on ${d.trim.toLowerCase()}</dd>`:''}<dt>Sleeves</dt><dd>${nm(SLV,d.sleeve)}</dd><dt>Size</dt><dd>Made to your measurements</dd></dl><button class="btn" type="button" data-try="${STYLES.indexOf(s)}">Try in 3D and change it</button><button class="btn line" type="button" data-add="${s.id}">Add to bag as shown</button><div class="two"><button class="link" type="button" data-heart="${s.id}" data-words aria-pressed="${saved.includes(s.id)}">${saved.includes(s.id)?'Saved':'Save'}</button><button class="link" type="button" data-share="${s.id}">Share</button><button class="link" type="button" data-guide>Size guide</button></div></div>`;
 if(!$('item').open)$('item').showModal();$('item').scrollTop=0;history.replaceState(null,'','#style='+s.id)}
$('item').addEventListener('close',()=>{if(location.hash.startsWith('#style='))history.replaceState(null,'',location.pathname+location.search)});
const setFilter=f=>{filter=f;shop();$('shop').scrollIntoView()};
document.addEventListener('click',async e=>{const b=e.target.closest('[data-f],[data-open],[data-heart],[data-pic],[data-add],[data-share],[data-guide],[data-close],[data-try]');
 if(e.target.tagName==='DIALOG'&&e.target.id!=='dlg'){const r=e.target.getBoundingClientRect();if(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom)e.target.close()}
 if(!b)return;const D=b.dataset;
 if(D.close!==undefined)b.closest('dialog').close();
 else if(D.f){if(b.tagName==='A')e.preventDefault();b.closest('#filters')?(filter=D.f,shop(),document.querySelector(`#filters [data-f="${D.f}"]`).focus()):setFilter(D.f)}
 else if(D.open)openItem(D.open);
 else if(D.pic){document.querySelector('.pics .big').src=D.pic;document.querySelectorAll('[data-pic]').forEach(x=>x.setAttribute('aria-pressed',x===b))}
 else if(D.heart){const on=!saved.includes(D.heart);saved=on?[...saved,D.heart]:saved.filter(x=>x!==D.heart);store('kgk-saved',saved);shop();if(D.words!==undefined){b.setAttribute('aria-pressed',on);b.textContent=on?'Saved':'Save'}else document.querySelector(`#goods [data-heart="${D.heart}"]`)?.focus()}
 else if(D.add){const s=STYLES.find(x=>x.id===D.add);put({name:s.name,d:s.d,img:s.sim,lines:[],price:s.price})}
 else if(D.share){const u=location.origin+location.pathname+'#style='+D.share,s=STYLES.find(x=>x.id===D.share);try{if(navigator.share)await navigator.share({title:s.name,url:u});else{await navigator.clipboard.writeText(u);toast('Link copied')}}catch(x){if(x.name!=='AbortError')toast('Could not share. Copy the address from your browser.')}}
 else if(D.guide!==undefined)guide();
 else if(D.try){const s=STYLES[D.try];document.querySelectorAll('dialog[open]').forEach(x=>x.close());if(s.d.type!==st.d.type)delete st.own.top;st.d={...s.d};st.style=s.name;if(s.d.type==='dress')who(isKid()?'girl':'women');drawDesign();sizes();open('design');push();toRoom()}});
document.querySelectorAll('[data-wa]').forEach(a=>{a.href=wa(a.dataset.wa);a.target='_blank';a.rel='noopener'});
$('b-saved').onclick=()=>setFilter('saved');$('menu').onclick=()=>$('menu').setAttribute('aria-expanded',$('nav').classList.toggle('open'));$('nav').onclick=()=>{$('nav').classList.remove('open');$('menu').setAttribute('aria-expanded',false)};

// ---- Size guide ----
let gw='men';function guide(){if(STANDARD[st.sex]&&!$('guide').open)gw=st.sex;$('g-who').innerHTML=[['men','Men'],['women','Women']].map(([v,n])=>`<button type="button" data-w="${v}" aria-pressed="${v===gw}">${n}</button>`).join('');
 $('g-table').innerHTML='<thead><tr><th>Size</th><th>Chest</th><th>Waist</th><th>Hip</th><th>Neck</th><th>Shoulder</th></tr></thead><tbody>'+Object.entries(STANDARD[gw]).map(([k,[n,s,c,w,h]])=>`<tr><th>${k}</th><td>${c}</td><td>${w}</td><td>${h}</td><td>${n}</td><td>${s}</td></tr>`).join('')+'</tbody>';
 $('g-how').innerHTML=SIZE.slice(2).map(([,n,t])=>`<dt>${n}</dt><dd>${t}</dd>`).join('');if(!$('guide').open)$('guide').showModal()}
$('g-who').onclick=e=>{if(e.target.dataset.w){gw=e.target.dataset.w;guide()}};

// ---- Choices ----
const opts=(key,list,cur)=>list.map(([v,n])=>`<button type="button" data-k="${key}" data-v="${v}" aria-pressed="${v===cur}">${n}</button>`).join('');
const sw=(key,list,cur)=>Object.entries(list).map(([n,c])=>`<button type="button" data-k="${key}" data-v="${n}" style="--c:${c}" aria-label="${n}" title="${n}" aria-pressed="${n===cur}"></button>`).join('');
const group=(t,h,c='')=>`<fieldset><legend>${t}</legend><div class="opts ${c}">${h}</div></fieldset>`;
const styleName=()=>st.style||`Your own ${nm(TYPES,st.d.type).toLowerCase()}`;
function drawDesign(){
 const d=st.d,emb=!['suit','shirt'].includes(d.type),pat=emb&&d.layout!=='plain';
 $('p-design').innerHTML=group('Outfit',opts('type',TYPES,d.type))+group('Cloth',opts('cloth',CLOTHS,d.cloth||'cotton'))+group('Colour: '+d.fabric,sw('fabric',FABRIC,d.fabric),'sw')+(emb?group('Embroidery',opts('layout',LAY,d.layout)):'')+(pat?group('Pattern',opts('motif',MOT,d.motif))+group('Panel: '+d.trim,sw('trim',{...FABRIC,Bronze:THREAD.Bronze},d.trim),'sw')+group('Thread: '+d.thread,sw('thread',THREAD,d.thread),'sw'):'')+(d.type==='suit'?group('Tie: '+d.trim,sw('trim',FABRIC,d.trim),'sw'):'')+(['kaftan','shirt','dress'].includes(d.type)?group('Sleeves',opts('sleeve',SLV,d.sleeve)):'');
 $('o-sex').innerHTML=opts('sex',WHO,st.sex);$('facebox').hidden=isKid();$('kidmsg').hidden=!isKid();$('o-unit').innerHTML=opts('unit',[['in','Inches'],['cm','Centimetres']],st.unit);
 $('stdbox').hidden=isKid();$('o-std').innerHTML=opts('std',Object.keys(STANDARD.men).map(k=>[k,k]),st.std);
 $('o-head').innerHTML=opts('head',HEAD,d.head);$('o-skin').innerHTML=SKIN.map((c,i)=>`<button type="button" data-k="skin" data-v="${c}" style="--c:${c}" aria-label="Skin tone ${i+1}" aria-pressed="${c===st.skin}"></button>`).join('');
 $('addname').textContent=styleName();$('addprice').textContent=price(STYLES.find(s=>s.name===st.style))}
document.querySelector('.panel').addEventListener('click',e=>{const b=e.target.closest('button[data-k]');if(!b)return;const{k,v}=b.dataset;
 if(k==='sex')who(v);else if(k==='std')st.std=st.std===v?'':v;else if(k==='unit'||k==='skin')st[k]=v;else{st.d[k]=v;if(k!=='head')st.style='';
  if(k==='type'){delete st.own.top;for(const x of['yoke','stripe','edge'])delete st.d[x];if(v==='dress')who(isKid()?'girl':'women');if(v==='suit')st.d.cloth='wool';else if(st.d.cloth==='wool')st.d.cloth='cotton';if((v==='suit'||v==='dress')&&st.d.head==='cap')st.d.head='hair';if(v==='agbada'||v==='suit')st.d.sleeve='long';if(!['suit','shirt'].includes(v)&&st.d.motif==='none')Object.assign(st.d,{motif:'arches',layout:'neck',trim:'Black',thread:'Gold'})}
  if(k==='fabric')delete st.d.yoke;if(k==='trim'){delete st.d.stripe;delete st.d.edge}}
 drawDesign();sizes();push();document.querySelector(`[data-k="${k}"][data-v="${CSS.escape(v)}"]`)?.focus({preventScroll:true})});

// ---- Sizes ----
$('sizes').innerHTML=SIZE.map(([k,n,t])=>`<div class="size" id="z-${k}"><label for="n-${k}">${n}<small id="s-${k}">${t}</small></label><input type="range" id="r-${k}" aria-label="${n} slider"><input type="number" id="n-${k}" inputmode="decimal" step="any"></div>`).join('');
function sizes(skip){const LIM=has3d?KGK.limits(st.sex):{};const a=all();for(const[k,n,t]of SIZE){const L=LIM[k];if(!L)continue;const r=$('r-'+k),i=$('n-'+k);r.min=out(k,L[0]);r.max=out(k,L[1]);r.step=isCm(k)?(k==='height'||k==='weight'?1:.5):.25;r.value=out(k,a[k]);if(i!==skip)i.value=out(k,a[k]);
 const set=k==='height'||k==='weight'||k in st.own,off=a[k]<L[0]-.2||a[k]>L[1]+.2,s=$('s-'+k);s.className=off?'bad':'';s.textContent=off?`Please check this. The model shows ${out(k,L[0])} to ${out(k,L[1])} ${un(k)}.`:`${t} · ${un(k)}${set?'':st.std&&['neck','shoulder','chest','waist','hip'].includes(k)?', from size '+st.std:', estimated'}`;$('z-'+k).hidden=k==='trouser'&&st.d.type==='dress'}}
$('sizes').addEventListener('input',e=>{const k=e.target.id.slice(2),v=parseFloat(e.target.value);if(!(v>0))return;const c=back(k,v);if(k==='height'||k==='weight')st.m[k]=c;else st.own[k]=c;sizes(e.target);push()});
$('reset').onclick=()=>{st.own={};st.std='';drawDesign();st.m={height:BODY[st.sex][0],weight:BODY[st.sex][1]};sizes();push()};

// ---- 3D ----
const keep=()=>store('kgk-fit',st),push=()=>{keep();if(!view)return;view.set(all(),real())};
function start(){if(view||!has3d)return;
 view=new KGK.Viewer($('stage'),{spin:false,yaw:-.35,small:innerWidth<700,still:calm,onDraw:tags});push()}
const tagEl=[];
function tags(v){const L=v.tape?v.labels.map(([[n,k],p])=>[`${n} ${out(k,all()[k])} ${un(k)}`,v.where(p)]):v.apart>.6?v.pieces():[];
 const used=[];L.sort((a,b)=>a[1][1]-b[1][1]).forEach(([t,[x,y]],i)=>{while(used.some(u=>Math.abs(u[0]-x)<104&&Math.abs(u[1]-y)<25))y+=5;used.push([x,y]);const e=tagEl[i]||(tagEl[i]=$('stage').appendChild(Object.assign(document.createElement('span'),{className:'tag'})));e.hidden=false;if(e.textContent!==t)e.textContent=t;const w=e.offsetWidth/2+4,W=$('stage').clientWidth;e.style.left=Math.min(W-w,Math.max(w,x-(v.tape?w:0)))+'px';e.style.top=y+'px'});
 for(let i=L.length;i<tagEl.length;i++)tagEl[i].hidden=true}
if(has3d){
 new IntersectionObserver((e,o)=>{if(e[0].isIntersecting){o.disconnect();start()}},{rootMargin:'500px'}).observe($('stage'));
 const h=new KGK.Viewer($('hero3d'),{small:innerWidth<700,still:calm,spin:!calm,frame:innerWidth<=820?204:210}),hero=[0,7,5,3,1];let n=0;
 const next=()=>{const s=STYLES[hero[n++%hero.length]],w=s.d.type==='dress',x={sex:w?'women':'men',skin:SKIN[2]};h.set({height:176,weight:74,...KGK.estimate(176,74,x.sex,s.d.type)},real(s.d,x))};next();
 if(!calm)setInterval(()=>{if(h.seen&&!document.hidden&&!h.drag)next()},7000);
}else{const m='This browser cannot show 3D, but you can still fill in your sizes and order.';$('stage').innerHTML=`<p style="padding:24px">${m}</p>`;$('hero3d').innerHTML='<img src="images/agbada-charcoal.jpg" alt="" style="height:100%;margin:auto">'}
const tog=(id,f)=>$(id).onclick=()=>{start();if(!view)return;const on=$(id).getAttribute('aria-pressed')!=='true';$(id).setAttribute('aria-pressed',on);f(on)};
const offBtn=(id,f)=>{$(id).setAttribute('aria-pressed',false);f(false)};
tog('b-spin',on=>view.spin=on);
tog('b-near',on=>{view.nearTo=on?1:0;if(on){view.yaw=-.12;offBtn('b-spin',()=>view.spin=false);offBtn('b-apart',x=>view.takeApart(x));offBtn('b-tape',x=>view.showTape(x));offBtn('b-close',()=>view.focusTo=0)}});
tog('b-apart',on=>{view.takeApart(on);if(on){offBtn('b-near',()=>view.nearTo=0);view.yaw=-.8;offBtn('b-tape',x=>view.showTape(x));offBtn('b-close',()=>view.focusTo=0)}});
tog('b-tape',on=>{view.showTape(on);if(on){offBtn('b-near',()=>view.nearTo=0);view.yaw=0;offBtn('b-spin',()=>view.spin=false);offBtn('b-apart',x=>view.takeApart(x));offBtn('b-close',()=>view.focusTo=0)}});
tog('b-close',on=>{view.focusTo=on?1:0;if(on){offBtn('b-near',()=>view.nearTo=0);view.yaw=0;offBtn('b-apart',x=>view.takeApart(x))}});
$('b-save').onclick=()=>{start();if(!view)return;view.picture(['#f3e6e1','#cfafa4']).toBlob(async b=>{const f=new File([b],'my-kgk-outfit.jpg',{type:'image/jpeg'});if(matchMedia('(pointer:coarse)').matches&&navigator.canShare?.({files:[f]})){try{await navigator.share({files:[f]});return}catch(e){if(e.name==='AbortError')return}}const a=document.createElement('a');a.href=URL.createObjectURL(b);a.download=f.name;a.click();setTimeout(()=>URL.revokeObjectURL(a.href),5000)},'image/jpeg',.92)};

// ---- Tabs ----
const toRoom=()=>scrollTo({top:document.querySelector('.room').getBoundingClientRect().top+scrollY-64,behavior:'instant'});
const tabs=['design','size','face'];$('seecloth').onclick=()=>{open('design');toRoom();start();if($('b-near').getAttribute('aria-pressed')!=='true')$('b-near').click()};
const open=t=>{for(const x of tabs){$('p-'+x).hidden=x!==t;$('t-'+x).setAttribute('aria-selected',x===t);$('t-'+x).tabIndex=x===t?0:-1}if(view&&(t==='face')!==($('b-close').getAttribute('aria-pressed')==='true'))$('b-close').click();const y=document.querySelector('.room').getBoundingClientRect().top;if(y<60||innerWidth<=820)toRoom()};
tabs.forEach((t,i)=>{$('t-'+t).onclick=()=>open(t);$('t-'+t).onkeydown=e=>{const d={ArrowRight:1,ArrowLeft:-1}[e.key];if(d){const n=tabs[(i+d+3)%3];open(n);$('t-'+n).focus()}}});

// ---- Face: everything happens on this device ----
const cam=$('cam'),cx=cam.getContext('2d',{willReadFrequently:true});let src=null,live=null,vid=null,frozen=false,px=0,py=0,raf=0,step=0,shots={},busy=false;
const STEPS=[['f','Look straight at the camera','Stand in even light, with no glasses or cap. Hairline at the top of the oval, chin at the bottom.'],['l','Now turn your head to your left','Turn until your ear faces the camera, then hold still. The picture takes itself after 3 seconds.'],['r','Now turn your head to your right','The same again on the other side.']];
function frame(c,q,mirror){if(!src)return;const w=src.videoWidth||src.width,h=src.videoHeight||src.height;if(!w)return;const s=Math.max(480/w,600/h)*$('zoom').value;c.setTransform(q,0,0,q,0,0);c.fillStyle='#2a0b14';c.fillRect(0,0,480,600);c.save();if(mirror){c.translate(480,0);c.scale(-1,1)}c.translate(240+px,285+py);c.scale(s,s);c.drawImage(src,-w/2,-h/2);c.restore()}
// The guide: an oval for the front, the outline of a head from the side for the other two
function shape(c){if(!step){c.moveTo(375,285);c.ellipse(240,285,135,177,0,0,7,true);return}
 const k=(step===1?1:-1)*(live&&!frozen?-1:1),X=x=>240+k*x;c.moveTo(X(150),130);c.bezierCurveTo(X(158),190,X(150),225,X(152),245);c.lineTo(X(186),318);c.lineTo(X(158),334);c.lineTo(X(166),366);c.lineTo(X(156),390);c.lineTo(X(154),440);c.quadraticCurveTo(X(120),470,X(60),455);c.lineTo(X(-20),410);c.quadraticCurveTo(X(-150),400,X(-184),270);c.quadraticCurveTo(X(-190),110,X(-20),84);c.quadraticCurveTo(X(110),70,X(150),130)}
function look(){const m=live&&!frozen;frame(cx,1,m);cx.setTransform(1,0,0,1,0,0);cx.fillStyle='#2a0b1488';cx.beginPath();cx.rect(0,0,480,600);shape(cx);cx.fill('evenodd');cx.strokeStyle='#ebc06a';cx.lineWidth=4;cx.beginPath();shape(cx);cx.stroke();if(!step){cx.globalAlpha=.6;cx.lineWidth=2;cx.beginPath();cx.moveTo(120,268);cx.lineTo(360,268);cx.stroke();cx.globalAlpha=1}
 if(count){cx.fillStyle='#fff';cx.font='600 120px Jost,sans-serif';cx.textAlign='center';cx.fillText(count,240,590)}raf=requestAnimationFrame(look)}
let count=0;
function ui(){const m=live&&!frozen;[...$('steps').children].forEach((e,i)=>e.className=i===step?'on':i<step?'ok':'');$('dt').textContent=STEPS[step][1];$('dtip').textContent=m||!step?STEPS[step][2]:live?'Line your head up with the outline.':'Choose a photo of this side, then line it up with the outline.';
 $('use').textContent=m?'Take picture':'Use this picture';$('use').disabled=!src||busy;$('again').hidden=!(live&&frozen);$('pick').hidden=!!live;$('pick').textContent=src?'Choose another photo':'Choose a photo';$('skip').hidden=!step;$('zl').hidden=!src}
const fresh=()=>{px=py=0;$('zoom').value=1;$('dwarn').textContent='';frozen=false;src=live?vid:null;ui()};
const show=()=>{step=0;shots={};fresh();if(!$('dlg').open)$('dlg').showModal();cancelAnimationFrame(raf);look()};
const stop=()=>{live?.getTracks().forEach(t=>t.stop());live=vid=src=null;busy=false;count=0;cancelAnimationFrame(raf)};
$('scan').onclick=async()=>{$('facemsg').textContent='';try{live=await navigator.mediaDevices.getUserMedia({video:{facingMode:'user',width:{ideal:1920},height:{ideal:1080}}});vid=document.createElement('video');vid.playsInline=vid.muted=true;vid.srcObject=live;await vid.play();show()}catch{stop();$('facemsg').textContent='The camera could not be opened. Allow it in your browser, or use photos.'}};
$('up').onclick=()=>{$('facemsg').textContent='';show()};$('pick').onclick=()=>$('file').click();
$('file').onchange=async e=>{const f=e.target.files[0];e.target.value='';if(!f)return;const i=new Image();i.src=URL.createObjectURL(f);try{await i.decode();fresh();src=i;ui();check()}catch{$('dwarn').textContent='That picture could not be opened. Try a JPG or PNG.'}};
let pd=null;cam.onpointerdown=e=>{pd=[e.clientX,e.clientY];cam.setPointerCapture(e.pointerId)};cam.onpointermove=e=>{if(!pd)return;const s=600/cam.clientHeight,k=live&&!frozen?-1:1;px+=k*(e.clientX-pd[0])*s;py+=(e.clientY-pd[1])*s;pd=[e.clientX,e.clientY]};cam.onpointerup=cam.onpointercancel=()=>pd=null;
// Looks at light and sharpness, and says what to fix
function check(){const c=document.createElement('canvas');c.width=480;c.height=600;const q=c.getContext('2d',{willReadFrequently:true});frame(q,1);const d=q.getImageData(150,150,180,270).data,L=(x,y)=>{const i=(y*180+x)*4;return d[i]*.3+d[i+1]*.59+d[i+2]*.11};let a=0,b=0,e=0,n=0;
 for(let y=1;y<269;y+=2)for(let x=1;x<179;x+=2){const v=L(x,y);x<90?a+=v:b+=v;e+=Math.abs(4*v-L(x-1,y)-L(x+1,y)-L(x,y-1)-L(x,y+1));n++}
 const m=(a+b)/n;$('dwarn').textContent=m<38?'This looks too dark. Face a window or a lamp and take it again.':m>225?'This looks too bright. Move out of the strong light and take it again.':!step&&Math.max(a,b)/Math.min(a,b)>1.7?'One side of the face is much darker. Turn towards the light and take it again.':e/n<1.1?'This looks blurry. Hold still and take it again.':''}
function snap(){const c=document.createElement('canvas');c.width=vid.videoWidth;c.height=vid.videoHeight;c.getContext('2d').drawImage(vid,0,0);src=c;frozen=true;check();ui()}
$('use').onclick=async()=>{if(live&&!frozen){if(!step)return snap();busy=true;ui();for(count=3;count;count--){await new Promise(r=>setTimeout(r,1000));if(!$('dlg').open)return}busy=false;navigator.vibrate?.(120);snap();return}
 const c=document.createElement('canvas');c.width=960;c.height=1200;frame(c.getContext('2d',{willReadFrequently:true}),2);shots[STEPS[step][0]]=c;if(step<2){step++;fresh()}else done()};
$('again').onclick=fresh;$('skip').onclick=()=>done();$('cancel').onclick=()=>$('dlg').close();$('dlg').addEventListener('close',stop);
function done(){photo=shots;const q=photo.f.getContext('2d'),c=[0,0,0];let n=0;
 // skin tone from both cheeks, so the hands and neck match
 for(const x of[356,568]){const p=q.getImageData(x,606,36,36).data;for(let i=0;i<p.length;i+=4,n++)for(let j=0;j<3;j++)c[j]+=p[i+j]}
 st.skin='#'+c.map(v=>Math.round(v/n).toString(16).padStart(2,'0')).join('');$('dlg').close();start();view?.setPhoto(photo);$('noface').hidden=false;$('facemsg').textContent=photo.l&&photo.r?'Your face is on the model, front and sides.':'Your face is on the model. Scan again with both sides for a closer match.';drawDesign();push()}
function dropFace(){photo=null;view?.setPhoto(null);st.skin=SKIN[2];$('noface').hidden=true;$('facemsg').textContent=''}
$('noface').onclick=()=>{dropFace();drawDesign();push()};

// ---- Bag and WhatsApp order ----
function lines(){const a=all(),d=st.d,L=[`For a ${nm(WHO,st.sex).toLowerCase()}, ${out('height',a.height)} cm, ${out('weight',a.weight)} kg`+(st.std&&!isKid()?`, usual size ${st.std}`:'')];
 const f=SIZE.slice(2).filter(([k])=>a[k]&&!(k==='trouser'&&d.type==='dress')),row=([k,l])=>`${l} ${out(k,a[k])} ${un(k)}`,own=f.filter(([k])=>k in st.own),est=f.filter(([k])=>!(k in st.own));
 if(own.length)L.push('Measured: '+own.map(row).join(', '));if(est.length)L.push('Estimated, please measure: '+est.map(row).join(', '));return L}
const looks=d=>{const L=[`${d.fabric}${d.yoke?' with cream top':''} ${(nm(CLOTHS,d.cloth)||'Cotton').toLowerCase()}`,`${nm(SLV,d.sleeve).toLowerCase()} sleeves`];if(!['suit','shirt'].includes(d.type)&&d.layout!=='plain')L.push(`${d.thread.toLowerCase()} ${nm(MOT,d.motif).toLowerCase()} embroidery on ${d.trim.toLowerCase()} (${nm(LAY,d.layout).toLowerCase()})`+(d.stripe?', blue stripe':''));if(d.type==='suit')L.push(d.trim.toLowerCase()+' tie');return L.join(', ')};
function put(i){const same=bag.find(x=>x.name===i.name&&JSON.stringify(x.d)===JSON.stringify(i.d)&&x.lines.join()===i.lines.join());if(same)same.q++;else bag.push({...i,q:1});keepBag();document.querySelectorAll('dialog[open]').forEach(x=>x.close());showBag()}
const keepBag=()=>{if(!store('kgk-bag',bag))toast('This browser is not saving your bag. Send it before you close the page.');drawBag()};
$('addfit').onclick=()=>{start();let img='images/c-'+st.d.type+'.jpg';if(view)try{while(view.dirty)view.step(.1);if(view.paintNow){view.colour();view.paintNow=false}img=view.thumb()}catch{}put({name:styleName(),d:{...st.d},img,lines:lines(),price:STYLES.find(s=>s.name===st.style)?.price})};
function drawBag(){const n=bag.reduce((a,b)=>a+b.q,0);$('n-bag').hidden=!n;$('n-bag').textContent=n;$('b-bag').setAttribute('aria-label',`Your bag, ${n} ${n===1?'outfit':'outfits'}`);$('order').hidden=!n;
 $('lines').innerHTML=n?bag.map((b,i)=>`<div class="li"><img src="${esc(b.img)}" alt=""><div><h3>${esc(b.name)}</h3><p>${esc(looks(b.d))}</p><p>${esc(b.lines[0]||'Kofi to measure')}</p><div class="qty"><button type="button" data-q="-1" data-i="${i}" aria-label="One less ${esc(b.name)}">−</button><span>${b.q}</span><button type="button" data-q="1" data-i="${i}" aria-label="One more ${esc(b.name)}">+</button><button class="link" type="button" data-q="0" data-i="${i}">Remove</button></div></div></div>`).join(''):'<p class="empty">Your bag is empty. Choose a style or design your own.</p><button class="btn" type="button" data-close>Keep looking</button>';message()}
function showBag(){drawBag();if(!$('bag').open)$('bag').showModal();$('bag').scrollTop=0}$('b-bag').onclick=showBag;
$('lines').addEventListener('click',e=>{const b=e.target.closest('[data-q]');if(!b)return;const i=+b.dataset.i,q=+b.dataset.q;if(!q||bag[i].q+q<1)bag.splice(i,1);else bag[i].q+=q;keepBag()});
const day=w=>{const[y,m,q]=w.split('-').map(Number);return new Date(y,m-1,q).toLocaleDateString('en-GB',{weekday:'long',day:'numeric',month:'long',year:'numeric'})};
function text(){const n=$('name').value.trim(),w=$('when').value,o=$('note').value.trim(),L=['Hello Kofi Ghana Kloding,'+(n?` my name is ${n}.`:''),"I'd like to order:"];
 bag.forEach((b,i)=>L.push('',`${bag.length>1?i+1+'. ':''}${b.name}${b.q>1?` x ${b.q}`:''}${b.price?` (${b.price})`:''}`,looks(b.d),...(b.lines.length?b.lines:['I still need to be measured.'])));
 if(w||o)L.push('');if(w)L.push('Needed by: '+day(w));if(o)L.push('Note: '+o);L.push('','Please tell me the price and when it can be ready.');return L.join('\n')}
function message(){$('prev').textContent=bag.length?text():''}
$('order').addEventListener('input',message);$('order').addEventListener('submit',e=>{e.preventDefault();send(text())});
$('copy').onclick=async()=>{try{await navigator.clipboard.writeText(text());toast('Message copied')}catch{$('prev').parentElement.open=true;const r=document.createRange();r.selectNodeContents($('prev'));const s=getSelection();s.removeAllRanges();s.addRange(r);$('copy').textContent='Selected, now copy it';setTimeout(()=>$('copy').textContent='Copy message',2500)}};
$('book').addEventListener('submit',e=>{e.preventDefault();send(`Hello Kofi Ghana Kloding, my name is ${$('k-name').value.trim()}.\nI'd like to book a visit.\n\nFor: ${$('k-why').value}\nDay: ${day($('k-day').value)}\nTime: ${$('k-time').value}\n\nPlease tell me if that works.`)});
{const n=new Date(),v=[n.getFullYear(),n.getMonth()+1,n.getDate()].map(v=>String(v).padStart(2,'0')).join('-');$('when').min=$('k-day').min=v}
shop();drawDesign();sizes();drawBag();
const link=()=>{const h=location.hash;if(h.startsWith('#style='))openItem(decodeURIComponent(h.slice(7)))};link();addEventListener('hashchange',link);
window.kgk={get view(){return view},st,text}; // handy for testing
}
