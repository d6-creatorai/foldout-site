const $=(s,r=document)=>r.querySelector(s),$$=(s,r=document)=>[...r.querySelectorAll(s)];
const calm=matchMedia('(prefers-reduced-motion: reduce)').matches;

/* ---- the live scene ---- */
const SEG=3.2,DUR=SEG*4,poses=$$('.actor img'),range=$('.rail input'),play=$('.play'),segs=$$('.segs p');
segs.forEach(p=>p.innerHTML=p.textContent.split(' ').map(w=>`<span>${w}</span>`).join(' '));
const ICON={pause:'<path d="M4 2h4v16H4zM12 2h4v16h-4z"/>',play:'<path d="M4 1l14 9-14 9z"/>',again:'<path d="M10 3a7 7 0 1 0 7 7h-2.6A4.4 4.4 0 1 1 10 5.6V9l6-4.7L10 0z"/>'};
const setIcon=(k,l)=>{$('svg',play).innerHTML=ICON[k];play.setAttribute('aria-label',l)};
const H=()=>$('.stage').offsetHeight,off=()=>-H();
gsap.set('.actor img',{xPercent:-50,x:0});
let tl;
function build(){
  tl&&tl.kill();
  gsap.set('.food',{x:0,y:off(),rotation:0,scaleX:1,scaleY:1});gsap.set('.actor',{x:0,y:0,yPercent:60,rotation:0,scaleY:1});
  poses.forEach((p,i)=>gsap.set(p,{opacity:i?0:1}));
  tl=gsap.timeline({paused:true,onUpdate:sync,onComplete:()=>setIcon('again','Play the scene again')});
  const drop=(id,t,r=0)=>tl.fromTo(id,{y:off(),rotation:r-22},{y:0,rotation:r,duration:.5,ease:'power2.in',immediateRender:false},t).to(id,{scaleY:.9,scaleX:1.06,transformOrigin:'50% 100%',duration:.07,yoyo:true,repeat:1},t+.5);
  const pose=(i,t)=>{tl.set(poses[i],{opacity:1},t).to(poses[i-1],{opacity:0,duration:.2},t).fromTo('.actor',{scaleY:.97},{scaleY:1,duration:.45,ease:'back.out(3)',immediateRender:false},t)};
  tl.to('.actor',{yPercent:0,duration:.8,ease:'back.out(1.2)'},0);
  drop('#f-donut',.9,-6);tl.to('#f-donut',{x:-14,rotation:-16,duration:1.1,ease:'power1.inOut'},1.8);
  tl.to('.actor',{rotation:-1,duration:1.4,ease:'sine.inOut'},1.2);
  drop('#f-burger',SEG+.1,2);drop('#f-fries',SEG+.6,-5);drop('#f-cup',SEG+1.1,4);drop('#f-pizza',SEG+1.6,10);
  pose(1,SEG+.65);tl.to('.actor',{rotation:1.5,duration:1.2,ease:'sine.inOut'},SEG+1.2);
  pose(2,SEG*2+.2);
  ['#f-burger','#f-fries','#f-cup','#f-pizza','#f-donut'].forEach((f,i)=>tl.to(f,{y:-H()*(.05+.03*(i%3)),rotation:i%2?14:-14,duration:.28,yoyo:true,repeat:3,ease:'power1.out'},SEG*2+.6+i*.12));
  tl.to('.actor',{x:-22,rotation:-3,duration:.28,yoyo:true,repeat:5,ease:'power2.inOut'},SEG*2+.7);
  ['#f-donut','#f-fries','#f-burger','#f-pizza','#f-cup'].forEach((f,i)=>tl.to(f,{x:innerWidth*1.25,y:-H()*.12,rotation:200,duration:.75,ease:'power2.in'},SEG*3+i*.08));
  drop('#f-bag',SEG*3+.8,0);pose(3,SEG*3+1.2);
  tl.to('.actor',{rotation:0,duration:.4},SEG*3+1.2).to('.actor',{y:-16,duration:.22,yoyo:true,repeat:3,ease:'power1.out'},SEG*3+1.35).to({},{duration:.01},DUR-.01);
}
let words=[];
const at=()=>Math.min(3,tl.time()/SEG|0);
function measure(){const W=$('.rail').clientWidth;words=segs.flatMap((p,i)=>{const n=p.children.length;return [...p.children].map((s,j)=>({s,i,t:innerWidth>900?s.offsetLeft/W*DUR:SEG*(i+j/n*.6)}))})}
function sync(){const t=tl.time(),k=at();range.value=t/DUR*1000;words.forEach(w=>w.s.classList.toggle('on',t>=w.t&&k===w.i));segs.forEach((p,i)=>p.classList.toggle('cur',k===i));range.setAttribute('aria-valuetext',segs[k].textContent)}
range.addEventListener('input',()=>{tl.pause().time(range.value/1000*DUR);sync();setIcon('play','Play the scene')});
play.addEventListener('click',()=>{if(tl.isActive()){tl.pause();setIcon('play','Play the scene')}else{tl.progress()===1?tl.restart():tl.play();setIcon('pause','Pause the scene')}});
let rw=innerWidth;addEventListener('resize',()=>{measure();if(innerWidth!==rw){rw=innerWidth;const t=tl.time(),go=tl.isActive();build();tl.time(t);if(go)tl.play()}sync()});
build();
Promise.all([document.fonts.ready,...poses.map(i=>i.decode().catch(()=>0))]).then(()=>{measure();if(calm){tl.time(SEG*1.95);setIcon('play','Play the scene')}else tl.play();sync()});

/* ---- clips play only on screen ---- */
const io=new IntersectionObserver(es=>es.forEach(({target:v,isIntersecting:on})=>{if(on&&!v.dataset.off&&!calm)v.play().catch(()=>{});else v.pause()}),{threshold:.25});
$$('video').forEach(v=>io.observe(v));
$$('.clip').forEach(b=>{const v=$('video',b),s=document.createElement('span');s.className='st';b.append(s);const name=($('figcaption',b.parentElement)||$('h3',b.parentElement)||{textContent:'clip'}).textContent;
  const paint=()=>{s.textContent=v.paused?'Play':'Pause';b.classList.toggle('off',v.paused);b.setAttribute('aria-label',`${s.textContent}: ${name}`)};
  b.onclick=()=>{if(v.paused){delete v.dataset.off;v.play()}else{v.dataset.off=1;v.pause()}};v.onplay=v.onpause=paint;paint()});

/* ---- draft / finished wipe ---- */
const wipe=$('.wipe'),[fin,dr]=$$('video',wipe),wb=$('[data-wipe]');
$('input',wipe).oninput=e=>wipe.style.setProperty('--x',e.target.value+'%');
fin.ontimeupdate=()=>{if(Math.abs(fin.currentTime-dr.currentTime)>.15)dr.currentTime=fin.currentTime};
fin.onplay=fin.onpause=()=>wb.textContent=fin.paused?'Play':'Pause';fin.onpause();
wb.onclick=()=>{const go=fin.paused;[fin,dr].forEach(v=>{if(go){delete v.dataset.off;v.play()}else{v.dataset.off=1;v.pause()}})};

/* ---- checks ---- */
const bench=$('.bench'),ver=$('.verdict'),MSG={1:'the caption has too little contrast',2:'he is floating above the floor',3:'the cutout has a white edge'};
$$('.lab input').forEach(c=>c.onchange=()=>{const bad=$$('.lab input:checked').map(x=>x.value);bench.className='bench '+bad.map(x=>'f'+x).join(' ');ver.classList.toggle('bad',!!bad.length);ver.textContent=bad.length?`Stopped: ${bad.map(x=>MSG[x]).join(', ')}. Back to the table.`:'Passed. This scene can be shown.'});

/* ---- bottom buy bar: shown once the hero is gone, hidden at the price and the footer ---- */
const bar=$('.buybar'),seen=new Set(),bo=new IntersectionObserver(es=>{es.forEach(e=>seen[e.isIntersecting?'add':'delete'](e.target));bar.classList.toggle('on',!seen.size)});
$$('.stage,#buy,footer').forEach(e=>bo.observe(e));

/* ---- checkout ---- */
$$('[data-buy]').forEach(b=>b.onclick=()=>{location.href='https://buy.polar.sh/polar_cl_PklKzSb3jBqLsSDi3GAeMsrPmGBwGGGBfWqVA1GIimT'});$$('[data-quote]').forEach(b=>b.onclick=()=>{location.href='mailto:eastwaywork@gmail.com?subject=Foldout%20custom%20scene'});
