const $=q=>document.querySelector(q),all=q=>[...document.querySelectorAll(q)],reduce=matchMedia('(prefers-reduced-motion: reduce)').matches;
const products=[
 [['hb8','بقلاوة مشكّلة','علبة معدنية، ٤٤ قطعة',40],['hb11','كل وشكر بالفستق','٧٠٠ غرام',47],['hb13','بقلاوة بالفستق','٧٠٠ غرام',45]],
 [['hm7','معمول صغير مشكّل','٦٨٠ غرام',32],['hm8','معمول بالفستق','٦٧٠ غرام',35],['hm10','معمول بالتمر','٦٧٠ غرام',23]],
 [['hg17','تمر ترافل','٧٧٥ غرام',48],['hg18','بيتي فور مشكّل','٨٠٠ غرام',31],['hg19','بيتي فور كلاسيكي','٨٠٠ غرام',28]]
];
const pages=[
 ['بقلاوة','ha9','من صينيّة البقلاوة، يجتمع الفستق مع طبقات العجين الرقيقة.',0],
 ['معمول','hallabbg2','على قشرة كلّ حبّة نقشة، وفي الداخل تمر أو فستق أو جوز.',1],
 ['علب الهدايا','hallab4','من التمر إلى البيتي فور، خيارات للمائدة ولمن تحبّ.',2],
 ['سفرة العيد','hallab3','علبة معمول مشكّلة، وقهوة على مهل مع العائلة بعد الغداء.',1]
];
$('#bespoke').innerHTML=Array.from({length:96},(_,i)=>'<path d="M0-242L6-236L0-230L-6-236Z" transform="rotate('+i*3.75+')" fill="'+(i%3?'none':'currentColor')+'"/>').join('');
const plate=$('.platter'),hall=$('.hall'),copy=$('.copy'),opening=$('.opening'),reveal=$('.reveal');

const extra=[
 ['hb17','فيصليّة بالفستق','٩٠٠ غرام',71,'مثلّث مقرمش من خيوط الكنافة، مليان بحبّات الفستق.'],
 ['hm15','معمول بالفستق','٩٠٠ غرام',45,'معمول صغير، بنقشة ناعمة وحشوة فستق أخضر.'],
 ['hb19','عشّ البلبل','٩٠٠ غرام',33,'خيوط ذهبيّة ملتفّة حول حبّات الكاجو.'],
 ['hm16','معمول بالجوز','٩٠٠ غرام',31,'جوز مجروش تحت قشرة المعمول ورشّة سكّر.'],
 ['hb18','فيصليّة بالجوز','٩٠٠ غرام',35,'قرمشة من برّا، وطبقة سميكة من الجوز في الوسط.'],
 ['hm17','معمول بالتمر','٩٠٠ غرام',29,'نقشة على العجين، وقلب من التمر بين الطبقتين.'],
 ['hb24','بقلاوة بالجوز','٩٠٠ غرام',35,'طبقات هشّة تترك الجوز ظاهر على طرف كل قطعة.'],
 ['hb20','أصابع بالكاجو','٩٠٠ غرام',33,'رقائق ملفوفة حول حشوة كاجو ناعمة.']
];
products.push(extra);
const center=[[50,64,220],[48,65,189],[50,66,313],[49,65,188],[51,66,238],[49,67,181],[48,67,319],[49,72,195]];
const piece=i=>'<div class="piece" style="--cx:-'+center[i][0]+'%;--cy:-'+center[i][1]+'%;--magnify:'+center[i][2]+'%"><img draggable="false" src="'+extra[i][0]+'.webp" alt=""></div>';
$('.belt div').innerHTML='كل وشكر <span>✦</span> عشّ البلبل <span>✦</span> معمول بالجوز <span>✦</span> بقلاوة بالفستق <span>✦</span> '.repeat(6);
$('.nuts').innerHTML=[[12,28,6,0],[90,41,8,1],[28,53,4,0],[8,65,12,2],[77,67,4,0],[80,19,3,0],[93,85,4,1],[18,89,5,1],[75,37,2.7,0],[19,15,3,0]].map(([x,y,w,b],i)=>'<span style="left:'+x+'%;top:'+y+'%;--width:'+w+'vw;--lag:-'+i*.7+'s;--blur:'+b+'px;rotate:'+i*37+'deg"><img src="nut'+i%4+'.webp" alt=""></span>').join('');
const nuts=all('.nuts span'),empty=$('.plate'),tray=$('.tastingTray'),treats=$('#treats'),focus=$('.dessert');
let currentSweet=0,manual=false;
const wheel={angle:0};
treats.innerHTML=extra.map((q,i)=>'<button aria-label="'+q[1]+'">'+piece(i)+'</button>').join('');
const pieces=all('#treats button');
function drawRing(){
 pieces.forEach((q,i)=>{
  const a=i*45+wheel.angle;
  q.style.transform='rotate('+a+'deg) translateY(-172%) rotate('+(-a)+'deg)';
 });
}
function present(i,animate=true){
 currentSweet=(i+8)%8;
 const [id,name,weight,cost,detail]=extra[currentSweet];
 $('.current h2').textContent=name;$('.current p').textContent=detail;
 $('.rotateTray strong').innerHTML=weight+' · <bdi>$'+cost+'</bdi>';
 pieces.forEach((q,j)=>q.setAttribute('aria-pressed',j===currentSweet));
 const old=focus.firstElementChild;focus.insertAdjacentHTML('afterbegin',piece(currentSweet));
 const end=wheel.angle+(((-currentSweet*45-wheel.angle)%360+540)%360-180);
 if(reduce||!animate){old?.remove();wheel.angle=end;drawRing();return}
 gsap.to(wheel,{angle:end,duration:.85,ease:'power3.inOut',onUpdate:drawRing,overwrite:true});
 if(old)gsap.to(old,{scale:.2,rotation:50,opacity:0,duration:.31,overwrite:true,onComplete:()=>old.remove()});
 gsap.fromTo(focus.firstElementChild,{scale:.16,opacity:0,rotation:-42},{scale:1,opacity:1,rotation:0,delay:.1,duration:.74,ease:'back.out(1.4)'});
 gsap.fromTo('.current>*',{opacity:0,y:14},{y:0,opacity:1,stagger:.06,duration:.53,ease:'power3.out',overwrite:true})
}
present(0,false);
function choose(i){manual=true;present(i)}
$('#before').onclick=()=>choose(currentSweet-1);$('#after').onclick=()=>choose(currentSweet+1);
let press=0,drag=false;
pieces.forEach((q,i)=>q.onclick=e=>{if(!drag||!e.detail)choose(i)});
plate.onpointerdown=e=>{press=e.clientX;drag=false};
plate.onpointerup=e=>{if(Math.abs(e.clientX-press)>35){drag=true;choose(currentSweet+Math.sign(e.clientX-press))}};
const clamp=n=>Math.max(0,Math.min(1,n)),ease=n=>{const u=clamp(n);return u*u*(3-2*u)};
const album=$('#album'),cover=$('#cover');
function handoff(){
 const mobile=innerWidth<=760,offset=-opening.getBoundingClientRect().top;
 const raw=clamp(offset/(opening.offsetHeight-hall.offsetHeight));
 const p=reduce?+(raw>.30):raw;
 const u=ease(p/.57),morph=ease((p-.22)/.32),size=plate.offsetWidth,h=hall.offsetHeight,w=hall.offsetWidth;
 const x=mobile?0:-.232*w,y=(mobile?.257:.5)*h-plate.offsetTop-size*.5;
 const scale=Math.min(mobile?.92*w:.515*w,mobile?.485*h:.87*h)/size;
 plate.style.transform='translate3d('+x*u+'px,'+y*u+'px,0) scale('+(1+(scale-1)*u+.075*Math.sin(Math.PI*u))+') rotate('+u*180+'deg)';
 tray.style.transform='rotate('+(-180*u)+'deg)';
 empty.style.clipPath='circle('+(51*(1-morph))+'% at 50% 50%)';
 empty.style.opacity=1-ease((morph-.64)/.36);
 tray.style.visibility=morph===0?'hidden':'visible';
 tray.inert=p<.48;
 const opacity=ease((p-.32)/.22);
 reveal.style.opacity=opacity;reveal.style.visibility=opacity?'visible':'hidden';reveal.style.transform='translateY('+(1-opacity)*40+'px)';
 copy.style.opacity=1-ease(p/.19);copy.style.transform='translateY('+(-p*170)+'px)';copy.style.visibility=p>.2?'hidden':'visible';
 nuts.forEach((q,i)=>{q.style.transform='translate('+Math.cos(i+1)*u*16+'vw,'+u*(i%2?-44:55)+'vh) rotate('+(u*195)+'deg)';q.style.opacity=1-ease(p/.51)});
 if(raw<.13)manual=false;
 if(!manual){const i=p>.90?2:p>.72?1:0;if(i!==currentSweet)present(i)}
 const entered=reduce?1:ease((innerHeight-album.getBoundingClientRect().top-innerHeight*.25)/(.58*innerHeight));
 cover.style.transform='rotateY('+(entered*108)+'deg)';cover.style.opacity=1-ease((entered-.67)/.28);
 cover.style.visibility=entered>.98?'hidden':'visible';
}
if(!reduce){
 const tl=gsap.timeline({defaults:{ease:'power3.out'}});
 tl.from('.mark',{opacity:0,y:-26,duration:.65}).from('.edge',{scale:.5,opacity:0,duration:1.5,rotation:95},.08).from('.plate',{scale:.54,yPercent:25,rotation:-97,duration:1.55},.1).from('.copy>*',{y:42,opacity:0,stagger:.13,duration:.86},.22).from('.nuts img',{scale:.1,opacity:0,duration:.84,stagger:.045},.38);
}
let busy=false;
const request=()=>{if(!busy){busy=true;requestAnimationFrame(()=>{handoff();busy=false})}};
addEventListener('scroll',request,{passive:true});addEventListener('resize',request);document.fonts.ready.then(request);request();
let current=0,flipping=false,fromX=0;
const book=$('#book'),spread=$('.spread');
function markup(i){
 const [title,photo,desc,cat]=pages[i];
 return ['<div class="photo"><img src="'+photo+'.webp" alt="'+title+'"></div>','<div class="page"><h3>'+title+'</h3><p>'+desc+'</p><ul>'+products[cat].map(([k,n,w,p])=>'<li><span>'+n+'</span><b dir="ltr">$'+p+'</b></li>').join('')+'</ul><a href="#gift" data-cat="'+cat+'">اختَر علبة</a></div>'];
}
$('#chapters').innerHTML=pages.map(([title])=>'<button aria-label="'+title+'"></button>').join('');
function indicators(){all('#chapters button').forEach((q,j)=>q.setAttribute('aria-pressed',j===current))}
spread.innerHTML=markup(0).join('');indicators();
function turn(n){
 if(flipping)return;cover.style.visibility='hidden';
 const dir=n>current?1:-1,idx=(n+pages.length)%pages.length;
 if(idx===current)return;
 const old=markup(current),next=markup(idx);current=idx;indicators();
 if(reduce){spread.innerHTML=next.join('');return}
 flipping=true;
 if(innerWidth<=760){
  const clone=spread.cloneNode(true);clone.inert=true;book.appendChild(clone);spread.innerHTML=next.join('');
  gsap.to(clone,{rotationY:dir*96,transformOrigin:dir>0?'right center':'left center',duration:.72,ease:'power2.inOut',boxShadow:'0 5px 25px #230f0b66',onComplete:()=>{clone.remove();flipping=false}});
  gsap.from(spread.querySelectorAll('.page>*'),{opacity:0,y:13,duration:.45,stagger:.06,delay:.29});gsap.from(spread.querySelector('.photo img'),{scale:1.22,duration:1.15,ease:'power3.out'});
  return;
 }
 const leaf=document.createElement('div');leaf.id='leaf';leaf.inert=true;
 spread.innerHTML=(dir>0?old[0]+next[1]:next[0]+old[1]);
 leaf.innerHTML=(dir>0?old[1]+next[0]:old[0]+next[1]);
 if(dir<0){leaf.style.left='0';leaf.style.transformOrigin='right center'}
 book.appendChild(leaf);
 gsap.to(leaf,{duration:.91,rotationY:dir*-180,onUpdate:function(){leaf.style.setProperty('--shade',Math.sin(Math.PI*this.progress()))},ease:'power2.inOut',onComplete:()=>{leaf.remove();spread.innerHTML=next.join('');flipping=false}});
}
$('#next').onclick=()=>turn(current+1);$('#prev').onclick=()=>turn(current-1);
all('#chapters button').forEach((q,i)=>q.onclick=()=>turn(i));
book.onpointerdown=e=>{fromX=e.clientX};
book.onpointerup=e=>{const d=e.clientX-fromX;if(Math.abs(d)>54)turn(current+Math.sign(d))};
book.ondragstart=e=>e.preventDefault();
book.onclick=e=>{const a=e.target.closest('a[data-cat]');if(a)tab(+a.dataset.cat)};
const picks=new Map(),catalog=Object.fromEntries(products.flat().map(p=>[p[0],p])),summary=$('#summary');
function tab(i){
 all('.tabs button').forEach((q,j)=>q.setAttribute('aria-pressed',j===i));
 $('#products').innerHTML=products[i].map(([k,n,w,p])=>'<div class="row"><img src="'+k+'.webp" alt=""><div><strong>'+n+'</strong><small>'+w+' · <bdi>$'+p+'</bdi></small></div><button aria-label="أضف '+n+'" data-key="'+k+'">+</button></div>').join('');
 if(!reduce)gsap.from('.row',{opacity:0,x:24,stagger:.08,duration:.45});
}
all('.tabs button').forEach((q,i)=>q.onclick=()=>tab(i));
function paint(){
 let sum=0,count=0;
 summary.innerHTML=Array.from(picks,([key,qty])=>{
  const [,name,,price]=catalog[key];sum+=qty*price;count+=qty;
  return '<div><span>'+name+'</span><button data-key="'+key+'" aria-label="زد '+name+'">+</button>'+qty+'<button data-key="'+key+'" aria-label="أنقص '+name+'" data-sub="1">−</button></div>';
 }).join('')||'<p>شو بتحبّ تهدي؟<br>اضغط على علامة ＋ بجانب العلبة.</p>';
 showPacked(count);$('#basket span').textContent=count;$('#total').textContent='$'+sum.toFixed(2);
 $('#copy').disabled=count===0;$('#status').textContent='';
}
$('.counter').addEventListener('click',e=>{
 const b=e.target.closest('button[data-key]');if(!b)return;
 const {key,sub}=b.dataset,next=(picks.get(key)||0)+(sub?-1:1),inside=summary.contains(b);
 if(next)picks.set(key,next);else picks.delete(key);
 paint();
 if(inside)summary.querySelector('[data-key="'+key+'"]'+(sub?'[data-sub]':''))?.focus({preventScroll:true});
 if(!reduce){
  gsap.fromTo('#total',{scale:1.2},{scale:1,duration:.4,ease:'back.out(2)'});
  if(!inside){
   const img=b.parentElement.querySelector('img'),a=img.getBoundingClientRect(),target=summary.getBoundingClientRect();
   const ghost=img.cloneNode();document.body.append(ghost);
   Object.assign(ghost.style,{position:'fixed',left:a.left+'px',top:a.top+'px',width:a.width+'px',zIndex:9,mixBlendMode:'multiply',pointerEvents:'none'});
   gsap.to(ghost,{x:target.left+target.width/2-a.left-a.width/2,y:target.top-a.top,scale:.4,rotation:23,opacity:0,duration:.85,ease:'power2.inOut',onComplete:()=>ghost.remove()})
  }
 }
 if(innerWidth<=760&&!inside)$('#status').textContent='أضفنا '+catalog[key][1]+' إلى هديّتك.';
});
$('#copy').onclick=async()=>{const msg=Array.from(picks,([k,n])=>catalog[k][1]+' × '+n).join('، ')+' — '+$('#total').textContent;try{await navigator.clipboard.writeText(msg);$('#status').textContent='نسخنا اختياراتك.'}catch{$('#status').textContent=msg}};

const packed=$('#packed'),giftCard=$('#giftCard'),message=$('#message');
const picked=()=>Array.from(picks,([k,n])=>Array(Math.min(n,8)).fill(k)).flat().slice(0,8);

function showPacked(count){
 $('#wrap').disabled=!count;
 const contents=picked();
 packed.style.gridTemplateColumns='repeat('+Math.max(1,contents.length>3?Math.ceil(contents.length/2):contents.length)+',1fr)';
 packed.style.gridTemplateRows=contents.length<=3?'1fr':'1fr 1fr';
 packed.innerHTML=contents.length?contents.map(key=>{
  const choice=extra.findIndex(q=>q[0]===key);
  return '<div>'+(choice<0?'<img class="trueBox" src="'+key+'.webp" alt="">':'<div class="inside">'+piece(choice)+'</div>')+'</div>';
 }).join(''):'';
 $('.parcelText').textContent=count>8?'أول ثماني علب من هديّتك':count?'هديّتك من طرابلس':'هدية من طرابلس';
 gsap.to('.lid',{rotationX:count?110:0,duration:reduce?0:.86,overwrite:true,ease:'power3.inOut'});
 if(count&&!reduce)gsap.fromTo('#packed>div',{scale:.1,y:-14,opacity:0},{scale:1,y:0,opacity:1,stagger:.038,duration:.54,delay:.16,ease:'back.out(1.6)'});
}
$('#addTreat').onclick=()=>{
 const key=extra[currentSweet][0];picks.set(key,(picks.get(key)||0)+1);tab(3);paint();
 $('#gift').scrollIntoView();$('#status').textContent='أضفنا علبة '+extra[currentSweet][1]+' إلى هديّتك.'
};
const phrases=['ألف مبروك! عقبال ما نحتفل سوا.','اشتقنالك، وبعتنالك قطعة حلو من طرابلس.','شكراً من القلب، ضيافتك ما بتنتسى.'];
function typeMessage(){
 giftCard.classList.remove('sealed');$('#seal').textContent='اختم البطاقة';
 $('#notePreview').textContent=message.value.trim()||'هديّة صغيرة لأغلى الناس';
 $('#confirmation').textContent='';
}
message.oninput=typeMessage;
all('#phrases button').forEach((q,i)=>q.onclick=()=>{message.value=phrases[i];typeMessage()});
$('#wrap').onclick=()=>{
 $('.miniature').innerHTML=Array.from(picks.keys()).slice(0,3).map(k=>'<img src="'+k+'.webp" alt="'+catalog[k][1]+'">').join('');
 typeMessage();giftCard.showModal();
 if(!reduce)gsap.fromTo('.letter',{rotationY:55,xPercent:15,opacity:0},{rotationY:0,xPercent:0,opacity:1,duration:.76,ease:'power3.out'})
};
$('#seal').onclick=()=>{
 const sealed=giftCard.classList.toggle('sealed');$('#seal').textContent=sealed?'افتح البطاقة':'اختم البطاقة';
 if(!reduce)gsap.fromTo('.letter',{rotationZ:sealed?-2:2},{rotationZ:0,duration:.6,ease:'elastic.out(1,.4)'});
 $('#confirmation').textContent=sealed?'اكتملت معاينة بطاقتك.':'';
};
$('#share').onclick=async()=>{const text=$('#notePreview').textContent;try{await navigator.clipboard.writeText(text);$('#confirmation').textContent='نُسخ الإهداء.'}catch{$('#confirmation').textContent=text}};
giftCard.onclick=e=>{if(e.target===giftCard)giftCard.close()};
tab(0);paint();
$('.window input').oninput=e=>$('.window').style.setProperty('--pos',e.target.value+'%');