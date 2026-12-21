import {startField} from './field.js';
import {projects} from './projects.js';
document.documentElement.classList.add('js');
const reduced=matchMedia('(prefers-reduced-motion: reduce)').matches;
const loader=document.querySelector('.loader'), bar=loader.querySelector('i'), percent=document.querySelector('#percent');
function progress(p){bar.style.width=p+'%';percent.textContent=p+'%'}
progress(35);
const cleanup=startField(document.querySelector('#field'),reduced);
progress(80);
function ready(){progress(100);loader.classList.add('loaded');setTimeout(()=>loader.hidden=true,800)}
if(document.readyState==='complete')ready();else window.addEventListener('load',ready,{once:true});
window.addEventListener('pagehide',()=>cleanup?.(),{once:true});
const reveal=new IntersectionObserver(entries=>entries.forEach(e=>{if(e.isIntersecting){e.target.classList.add('visible');reveal.unobserve(e.target)}}),{threshold:.08});
document.querySelectorAll('.reveal').forEach(e=>reveal.observe(e));
const cases=new IntersectionObserver(entries=>entries.forEach(e=>{if(e.isIntersecting){document.querySelectorAll('[data-index]').forEach(a=>a.classList.toggle('active',a.dataset.index===e.target.id))}}),{rootMargin:'-20% 0px -40% 0px'});document.querySelectorAll('[data-case]').forEach(e=>cases.observe(e));
let queued=false;function scroll(){if(queued)return;queued=true;requestAnimationFrame(()=>{queued=false;const max=document.documentElement.scrollHeight-innerHeight;document.querySelector('.read-progress').style.width=(max>0?scrollY/max*100:0)+'%';if(!reduced)document.querySelector('.hero-art').style.transform='translateY('+Math.min(scrollY*.18,180)+'px)'})}addEventListener('scroll',scroll,{passive:true});
const menu=document.querySelector('.menu-toggle'), mobile=document.querySelector('#mobile-menu');
function closeMenu(){menu.setAttribute('aria-expanded','false');mobile.hidden=true;}
menu.addEventListener('click',()=>{const open=menu.getAttribute('aria-expanded')==='true';menu.setAttribute('aria-expanded',String(!open));mobile.hidden=open});
mobile.querySelectorAll('a').forEach(a=>a.addEventListener('click',closeMenu));addEventListener('keydown',e=>{if(e.key==='Escape')closeMenu()});
const dlg=document.querySelector('#case-dialog'), close=document.querySelector('#close-dialog');let previous;
document.querySelectorAll('[data-open]').forEach(btn=>btn.addEventListener('click',()=>{previous=btn;const p=projects[btn.dataset.open];const panel=document.querySelector('#dialog-content');panel.replaceChildren();
const mk=(tag,text,cls)=>{const el=document.createElement(tag);el.textContent=text;if(cls)el.className=cls;return el};const h=mk('h2',p.title);h.id='dialog-title';panel.append(h,mk('p',p.summary),mk('h3','Implementation'));
const ul=document.createElement('ul');p.features.forEach(f=>ul.append(mk('li',f)));panel.append(ul,mk('h3','Scope & evidence'),mk('p',p.scope),mk('p',p.stack,'small'));
p.links.forEach(l=>{const a=mk('a',l.label+' ↗');a.href=l.url;a.target='_blank';a.rel='noopener';panel.append(a)});dlg.showModal();close.focus()}));
close.addEventListener('click',()=>dlg.close());dlg.addEventListener('click',e=>{if(e.target===dlg){const r=dlg.getBoundingClientRect();if(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom)dlg.close()}});dlg.addEventListener('close',()=>previous?.focus());
if(!reduced&&matchMedia('(pointer:fine)').matches){const cursor=document.querySelector('.cursor');addEventListener('pointermove',e=>{cursor.style.left=e.clientX+'px';cursor.style.top=e.clientY+'px';cursor.style.opacity='1';cursor.classList.toggle('active',!!e.target.closest('a,button'))},{passive:true});document.addEventListener('pointerleave',()=>cursor.style.opacity='0');document.querySelectorAll('.case-art').forEach(e=>{e.addEventListener('pointermove',ev=>{const r=e.getBoundingClientRect();e.style.setProperty('--ry',((ev.clientX-r.left)/r.width-.5)*7+'deg');e.style.setProperty('--rx',-((ev.clientY-r.top)/r.height-.5)*7+'deg')});e.addEventListener('pointerleave',()=>{e.style.removeProperty('--rx');e.style.removeProperty('--ry')})});document.querySelectorAll('.magnetic').forEach(e=>{e.addEventListener('pointermove',ev=>{const r=e.getBoundingClientRect();e.style.transform='translate('+((ev.clientX-r.left-r.width/2)*.15)+'px,'+((ev.clientY-r.top-r.height/2)*.15)+'px)'});e.addEventListener('pointerleave',()=>e.style.transform='')})}
