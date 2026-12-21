import {startField} from './field.js';
import {projects} from './projects.js';
document.documentElement.classList.add('js');
const reduced=matchMedia('(prefers-reduced-motion: reduce)').matches;
const loader=document.querySelector('.loader'),bar=loader.querySelector('i'),percent=document.querySelector('#percent');
function progress(p){bar.style.width=p+'%';percent.textContent=p;}
progress(35);
const cleanups=[];
try{document.querySelectorAll('canvas[data-mode]').forEach(canvas=>cleanups.push(startField(canvas,reduced)))}catch(e){console.warn('Canvas fallback enabled',e)}
progress(85);
function ready(){progress(100);loader.classList.add('loaded');setTimeout(()=>loader.hidden=true,850)}
if(document.readyState==='complete')ready();else addEventListener('load',ready,{once:true});
setTimeout(ready,1500);
addEventListener('pagehide',e=>{if(!e.persisted)cleanups.forEach(fn=>fn())},{once:true});
const reveal=new IntersectionObserver(entries=>entries.forEach(e=>{if(e.isIntersecting){e.target.classList.add('visible');reveal.unobserve(e.target)}}),{threshold:.08});
document.querySelectorAll('.reveal').forEach(e=>reveal.observe(e));
const menu=document.querySelector('.menu-toggle'),mobile=document.querySelector('#mobile-menu');
function closeMenu(){menu.setAttribute('aria-expanded','false');mobile.hidden=true}
menu.addEventListener('click',()=>{const open=menu.getAttribute('aria-expanded')==='true';menu.setAttribute('aria-expanded',String(!open));mobile.hidden=open});
mobile.querySelectorAll('a').forEach(a=>a.addEventListener('click',closeMenu));addEventListener('keydown',e=>{if(e.key==='Escape')closeMenu()});
document.querySelectorAll('.skill-row button').forEach(b=>b.addEventListener('click',()=>{const open=b.getAttribute('aria-expanded')==='true';b.setAttribute('aria-expanded',String(!open));b.nextElementSibling.hidden=open}));
const dlg=document.querySelector('#case-dialog'),close=document.querySelector('#close-dialog');let previous;
document.querySelectorAll('[data-open]').forEach(btn=>btn.addEventListener('click',()=>{previous=btn;const p=projects[btn.dataset.open],panel=document.querySelector('#dialog-content');panel.replaceChildren();
const mk=(tag,text,cls)=>{const el=document.createElement(tag);el.textContent=text;if(cls)el.className=cls;return el};const h=mk('h2',p.title);h.id='dialog-title';panel.append(h,mk('p',p.summary),mk('h3','Implementation'));
const ul=document.createElement('ul');p.features.forEach(f=>ul.append(mk('li',f)));panel.append(ul,mk('h3','Scope & evidence'),mk('p',p.scope),mk('p',p.stack,'small'));
p.links.forEach(l=>{const a=mk('a',l.label+' ↗');a.href=l.url;a.target='_blank';a.rel='noopener';panel.append(a)});dlg.showModal();close.focus()}));
close.addEventListener('click',()=>dlg.close());dlg.addEventListener('click',e=>{if(e.target===dlg){const r=dlg.getBoundingClientRect();if(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom)dlg.close()}});dlg.addEventListener('close',()=>previous?.focus());
if(!reduced){let pending=false;const cases=[...document.querySelectorAll('.project')];function frame(){pending=false;for(const card of cases){const r=card.getBoundingClientRect();if(r.bottom<0||r.top>innerHeight)continue;const p=Math.max(-1,Math.min(1,(r.top-innerHeight*.15)/innerHeight));card.style.setProperty('--title-y',Math.max(0,-p*40)+'px');card.querySelector('.scene').style.setProperty('--scale',String(1+Math.abs(p)*.07))}}addEventListener('scroll',()=>{if(!pending){pending=true;requestAnimationFrame(frame)}},{passive:true});frame()}
if(!reduced&&matchMedia('(pointer:fine)').matches){const cursor=document.querySelector('.cursor');addEventListener('pointermove',e=>{cursor.style.left=e.clientX+'px';cursor.style.top=e.clientY+'px';cursor.style.opacity='1';cursor.classList.toggle('active',!!e.target.closest('a,button'));cursor.classList.toggle('case-active',!!e.target.closest('.project-hit'))},{passive:true});document.documentElement.addEventListener('pointerleave',()=>cursor.style.opacity='0');document.querySelectorAll('.project').forEach(e=>{const scene=e.querySelector('.scene');e.addEventListener('pointermove',ev=>{const r=e.getBoundingClientRect();scene.style.setProperty('--ry',((ev.clientX-r.left)/r.width-.5)*15+'deg');scene.style.setProperty('--rx',-((ev.clientY-r.top)/r.height-.5)*12+'deg')});e.addEventListener('pointerleave',()=>{scene.style.removeProperty('--rx');scene.style.removeProperty('--ry')})})}
