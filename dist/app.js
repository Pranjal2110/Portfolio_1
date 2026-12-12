import { addBuildDetails } from './build-details.js'
import { content as c, tour } from './content.js'
import { projectCard, projectVisual } from './projects.js'
import { bindWorld, worldMarkup, worldUrl } from './world.js'

const esc = value => String(value ?? '').replace(/[&<>"']/g, ch => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[ch]))
const main = document.querySelector('main')
const dialog = document.querySelector('dialog')
const panel = document.querySelector('#panel-body')
const [route, slug] = location.pathname.split('/').filter(Boolean)
const urlFor = project => '/portfolio/' + project.slug + '/'
const link = (url, label, classes = '') => url
  ? `<a class="${classes}" href="${esc(url)}">${esc(label)}</a>`
  : `<span class="placeholder">${esc(label)} to add</span>`
const heading = (title, copy = '') => `<div class="heading"><h2>${esc(title)}</h2>${copy ? `<p>${esc(copy)}</p>` : ''}</div>`
const section = (id, title, copy, inner) => `<section class="band" id="${id}"><div class="wrap">${heading(title,copy)}${inner}</div></section>`
function vignette(name,width,height,frames,seconds) {
  return `<span class="vignette" aria-hidden="true" style="--sheet:url('/assets/voxel/${name}.webp');--frames:${frames};--frame-width:${width}px;aspect-ratio:${width}/${height};animation-duration:${seconds}s"></span>`
}
const tile = (title, copy) => `<article class="tile"><h3>${esc(title)}</h3><p>${esc(copy)}</p></article>`
const empty = label => `<p class="placeholder">${esc(label)} to add.</p>`
const callTo = (hash, label, style = 'button') => link('/#' + hash,label,style)
const nav = c.nav.map(([name,id]) => link('/#'+id,name)).join('')
const searchIndex = [
  ...c.projects.map(p => [p.title,p.summary,urlFor(p)]),
  ...c.nav.map(([name,id,desc]) => [name,desc,'/#'+id]),
  ...tour.map(stop => [stop.title,stop.notes.join(' '),worldUrl(stop)]),
  ['GitHub','Pranjal2110’s profile and repositories',c.github],
]
function brand(subtitle) {
  return `<a href="/" aria-label="${esc(c.name)} Home" class="wood brand"><span aria-hidden="true">⌘</span><span><small>${esc(c.name)}</small><b>${subtitle}</b></span></a>`
}
document.querySelector('header').innerHTML = `${brand(route === 'world' ? 'World' : route === 'portfolio' ? 'Work' : 'Home')}<nav aria-label="Main">${nav}</nav><div class="tools"><button id="sound" class="square" type="button" aria-label="Toggle sound" aria-pressed="false">♫</button><button id="about" class="square desktop-only" type="button" aria-label="About ${esc(c.name)}">♙</button><a href="/world/" class="square desktop-only" aria-label="${esc(c.name)}’s World">⬡</a><button id="menu" class="square menu-toggle" type="button" aria-label="Menu">☰</button></div>`
document.querySelector('footer').innerHTML = `<div class="wrap"><h3>${esc(c.name)}</h3><p>${esc(c.role ?? 'Projects and open source')}</p><nav aria-label="Footer">${link('/','Home')}${nav}${link('/world/',c.name+'’s World')}${link(c.github,'GitHub')}</nav></div>`

function cards(items, context) {
  return `<ul class="project-list project-list-${context}">${items.map(p=>projectCard(p,urlFor(p),context)).join('')}</ul>`
}
function photoGallery() {
  return c.photos.length ? `<div class="grid">${c.photos.map((p,i)=>`<button class="card" data-photo="${i}"><img src="${esc(p.image)}" alt="${esc(p.title)}"></button>`).join('')}</div>` : empty('Personal photos')
}
function home() {
  const [first,second,third,fourth,last] = c.headline.map(esc)
  return `<section class="hero" id="top"><div class="hero-art" aria-hidden="true"></div><h1>${first}<span class="green">${second}</span><br>${third.trimStart()}<br class="mobile-break"><span class="orange">${fourth}</span>${last}</h1><p class="intro">${esc(c.bio)}</p><div class="actions">${callTo('work','See my work','button primary')}${callTo('contact','Get in touch')}${callTo('resume','Get my résumé','text-link')}</div><button class="square theme" id="theme" aria-label="Switch to day" aria-pressed="false">☾</button></section>
  <section class="proof" id="proof"><div class="wrap"><dl class="stats"><div><dd>${c.projects.length}</dd><dt>Selected projects</dt></div><div><dd>${c.projects.filter(p=>p.type==='Open-source contribution').length}</dd><dt>Featured contributions</dt></div><div><dd>—</dd><dt>Experience to add</dt></div><div><dd>—</dd><dt>Location to add</dt></div></dl><h2>Where I build</h2><p>${link(c.github,'GitHub · Pranjal2110','chip')}</p></div></section>
  ${section('work','Work shaped by real constraints','Selected repositories and contributions from GitHub.',cards(c.projects,'home')+'<p>'+link('/portfolio/','See all case studies','button')+'</p>')}
  ${section('why','Why work with me?','A closer look at the decisions behind the work.',`<div class="grid four">${c.process.map(([a,b])=>tile(a,b)).join('')}</div>`)}
  ${section('people','What teammates say','Recommendations from people I’ve worked with.',c.testimonials.length ? c.testimonials.map(t=>tile(t.name,t.quote)).join('') : empty('Testimonials'))}
  ${section('ai','How I work with AI','From investigation and early prototypes to verification and review.',`<ol class="process-steps">${c.process.map(([a,b],i)=>`<li style="--step:${i}">${tile(a,b)}</li>`).join('')}</ol><div class="contact-box"><h3>Ask about ${esc(c.name)}’s work</h3><p>Find answers and links from this portfolio.</p><button class="button" data-search>Search or ask</button></div><h3 id="built-with-ai" style="margin-top:30px">Projects and experiments</h3><p>${link(c.github,'Browse public repositories')}</p>`)}
  ${section('experience','Experience','Roles and collaborations.',`<div class="timeline">${c.experience.length ? c.experience.map(e=>`<article class="entry"><time>${esc(e.date)}</time><h3>${esc(e.title)}</h3><p>${esc(e.description)}</p></article>`).join('') : '<article class="entry"><h3>Experience to add</h3><p>Role, company, dates and outcomes.</p></article>'}</div><p>${callTo('resume','Get my résumé','text-link')}</p>`)}
  ${section('skills','Tools and certificates','The tools behind the work, plus certifications.',`<div class="grid">${tile('Toolkit','GitHub · Version control and collaboration')}${c.credentials.length ? c.credentials.map(i=>tile(i.title,i.description)).join('') : tile('Licenses & certifications','Credentials to add.')}</div>`)}
  ${section('story','Story of a full-time learner','A place for the story behind the projects.',`<div class="story-scenes">${[['teaching',64],['research',66],['stories',73],['product',66]].map(([name,count])=>vignette(name,144,140,count,count*.3)).join('')}</div><div class="grid">${tile('About '+c.name,c.bio)}${c.portrait ? `<button class="card" data-portrait><img src="${esc(c.portrait)}" alt="Portrait of ${esc(c.name)}"></button>` : tile('Portrait','Portrait and personal biography to add.')}</div>`)}
  ${section('world','Outside work','A space for the things I enjoy away from a project.',`<div class="grid"><div id="photography" class="tile">${vignette('room-photo',74,112,73,21.9)}<h3>Photography</h3>${photoGallery()}</div><div id="chess">${tile('Chess','Personal interests to add.')}</div><div id="books">${tile('Books',c.books.length ? c.books.join(' · ') : 'Reading list to add.')}</div><div id="music">${tile('Music',c.music.length ? c.music.join(' · ') : 'Listening list to add.')}</div></div><div id="house" class="contact-box"><h3>${esc(c.name)}’s World</h3><p>Explore the rooms in an interactive voxel house.</p>${link('/world/','Enter house','button primary')}</div>`)}
  ${section('mentorship','Mentorship','Information about sessions and topics.',vignette('mentoring',171,148,75,30)+(c.mentoring ? link(c.mentoring,'Book a session','button') : empty('Mentorship details and booking link')))}
  ${section('contact','Let’s talk','Find me on GitHub or use the contact options below.',`<div class="contact-grid"><div class="contact-box" id="resume"><div class="tabs" role="tablist" aria-label="Contact options"><button class="button" role="tab" id="call-tab" aria-controls="contact-panel" aria-selected="true">Book call</button><button class="button" role="tab" id="resume-tab" aria-controls="contact-panel" aria-selected="false" tabindex="-1">Get my résumé</button></div><div id="contact-panel" role="tabpanel" aria-labelledby="call-tab"></div></div><aside class="contact-box contact-links"><h3>Elsewhere</h3>${link(c.github,'GitHub')}${link(c.email && 'mailto:'+c.email,'Email')}${link(c.linkedin,'LinkedIn')}</aside></div>`)}`
}
function portfolio() {
  const p = c.projects.find(item => item.slug === slug)
  if (slug && !p) return notFound()
  document.body.classList.add('project-page')
  document.querySelector('header .brand small').textContent='Back to home'
  if(p) document.querySelector('header .brand b').textContent=p.title
  const crumbs = `<nav class="project-crumbs" aria-label="Breadcrumb"><a href="/">Home</a><a href="/#work">Work</a>${p ? '<a href="/portfolio/">Case studies</a>' : '<span aria-current="page">Case studies</span>'}${p ? `<span aria-current="page">${esc(p.title)}</span>` : ''}</nav>`
  const sky = '<div class="project-sky" aria-hidden="true"></div>'
  if (!p) return `<div class="project-frame">${sky}${crumbs}<div class="gallery-heading"><h1>Selected case studies</h1><p>Open-source contributions and projects from Pranjal’s GitHub.</p></div>${cards(c.projects,'gallery')}</div>`
  document.title = p.title + ' — ' + c.name
  const index = c.projects.indexOf(p)
  const next = c.projects[index+1]
  const facts = [
    ['Type',p.type],
    ['Source','GitHub'],
    ['Timeline',p.timeline ?? 'Timeline to add'],
    ['Role',p.role ?? 'Role to add'],
  ]
  const heroVisual = p.image
    ? `<button class="case-visual-button" data-project-image aria-label="Enlarge ${esc(p.title)} preview">${projectVisual(p)}</button>`
    : projectVisual(p)
  return `<article class="project-frame case-page">${sky}${crumbs}
    <div class="case-intro">
      <div class="case-overview">
        <div class="case-emblem" style="--project-color:${esc(p.theme)}" aria-hidden="true">${esc(p.title[0])}</div>
        <h1>${esc(p.title)}</h1><p class="case-subtitle">${esc(p.summary)}</p>
        <p class="case-context">${esc(p.context ?? p.approach ?? 'Project context to add.')}</p>
        <dl class="case-facts">${facts.map(([term,value])=>`<div><dt>${term}</dt><dd>${esc(value)}</dd></div>`).join('')}</dl>
      </div>
      <div class="case-preview"><div class="case-preview-bar">${esc(p.title)} <span>Project preview</span></div>${heroVisual}</div>
    </div>
    <div class="case-chapters">
      <nav aria-label="In this case study"><a href="#context">Context</a><a href="#approach">Approach</a><a href="#outcome">Outcome</a></nav>
      <div>
        <section id="context">${heading('Context',p.context ?? 'Project context to add.')}</section>
        <section id="approach">${heading('Approach',p.approach ?? 'Implementation details to add.')}</section>
        <section id="outcome">${heading('Outcome',p.outcome ?? 'Verified outcomes to add.')}</section>
        <div class="actions">${link(p.url,'View on GitHub','button primary')}${p.demo ? link(p.demo,'Open live demo','button') : ''}</div>
      </div>
    </div>
    <nav class="case-next" aria-label="More case studies">${link('/portfolio/','All case studies','button')}${next ? link(urlFor(next),'Next case study: '+next.title,'button') : ''}</nav>
  </article>`
}
function world() {
  const stop = tour.find(item=>item.slug === (slug ?? ''))
  if (!stop) return notFound()
  document.body.classList.add('world-page')
  document.title = stop.title+' — '+c.name+'’s World'
  return worldMarkup()
}
function notFound() { return `<div class="wrap publication"><h1>Page not found</h1><p>${link('/','Return home')}</p></div>` }
main.innerHTML = route === 'portfolio' ? portfolio() : route === 'world' ? world() : route ? notFound() : home()
const meta = document.querySelector('meta[property="og:title"]')
meta.content = document.title
document.querySelector('meta[property="og:image"]').content = new URL(c.hero,location.origin)
const projectMeta = route === 'portfolio' && c.projects.find(p=>p.slug===slug)
if (projectMeta) for (const selector of ['meta[name="description"]','meta[property="og:description"]']) document.querySelector(selector).content = projectMeta.summary

let opener
function show(html, focusSelector) {
  opener = document.activeElement
  panel.innerHTML = html
  if (!dialog.open) dialog.showModal()
  if (focusSelector) panel.querySelector(focusSelector)?.focus()
}
dialog.querySelector('.close').onclick = () => dialog.close()
dialog.addEventListener('click', e => { if (e.target === dialog) dialog.close() })
dialog.addEventListener('close', () => opener?.focus({preventScroll:true}))
dialog.addEventListener('click',e=>{ if (e.target.closest('a')) dialog.close() })
function search() {
  show(`<h2>Search or ask</h2><p>What can I help you find?</p><label for="query">Search ${esc(c.name)}’s portfolio</label><input id="query" type="search" autocomplete="off" placeholder="Search, or ask a question"><div id="answer" aria-live="polite"></div><ul class="results" id="results"></ul>`,'#query')
  const field = panel.querySelector('#query')
  function results() {
    const terms = field.value.toLowerCase().match(/[a-z0-9-]+/g) ?? []
    const stop = new Set(['the','is','what','who','how','where','can','i','find','me','about','does','my','and','a','of','for','tell','more'])
    const tokens = terms.filter(t=>!stop.has(t))
    const ranked = searchIndex.map(item=>({item,score: tokens.filter(term=>item.join(' ').toLowerCase().includes(term)).length})).filter(x=>!tokens.length || x.score).sort((a,b)=>b.score-a.score)
    const list = ranked.slice(0,8).map(x=>x.item)
    panel.querySelector('#answer').textContent = field.value.trim() ? (list.length ? list[0][1] : 'I couldn’t find that in the portfolio.') : ''
    panel.querySelector('#results').innerHTML = list.map(([title,desc,url])=>`<li>${link(url,title)}<small>${esc(desc)}</small></li>`).join('')
  }
  field.addEventListener('input',results)
  results()
}
document.querySelector('#open-search').onclick = search
document.querySelector('[data-search]')?.addEventListener('click',search)
document.addEventListener('keydown',e=>{if((e.ctrlKey || e.metaKey) && e.key.toLowerCase()==='k'){e.preventDefault();if(dialog.open)dialog.close();else search()}})
document.querySelector('#menu').onclick = () => show(`<h2>Menu</h2><nav class="menu-links" aria-label="Mobile menu">${link('/','Home')}${c.nav.map(([name,id,desc])=>`<a href="/#${id}">${esc(name)}<br><small>${esc(desc)}</small></a>`).join('')}${link('/world/',c.name+'’s World')}</nav>`)
document.querySelector('#about').onclick = () => show(`<h2>About ${esc(c.name)}</h2><p>${esc(c.bio)}</p><p>${esc(c.role ?? 'Role to add')} · ${esc(c.location ?? 'Location to add')}</p>${link(c.github,'GitHub','button')}`)
let sound = false
let audio
document.querySelector('#sound').onclick = e => {
  sound = !sound
  e.currentTarget.setAttribute('aria-pressed',String(sound))
  e.currentTarget.textContent = sound ? '♫' : '♩'
  if (sound && window.AudioContext) {
    audio ??= new AudioContext()
    audio.resume().catch(()=>{})
    const note = audio.createOscillator()
    const amp = audio.createGain()
    note.type = 'triangle'
    note.frequency.value = 392
    amp.gain.setValueAtTime(.06,audio.currentTime)
    amp.gain.exponentialRampToValueAtTime(.001,audio.currentTime+.3)
    note.connect(amp).connect(audio.destination)
    note.start()
    note.stop(audio.currentTime+.31)
  }
}
const tablist = document.querySelector('[role=tablist]')
if(tablist){
  const tabs = [...tablist.querySelectorAll('[role=tab]')]
  function choose(tab, focus=false){
    tabs.forEach(t=>{t.setAttribute('aria-selected',String(t===tab));t.tabIndex=t===tab?0:-1})
    const cp = document.querySelector('#contact-panel')
    cp.setAttribute('aria-labelledby',tab.id)
    cp.innerHTML = tab.id === 'call-tab' ? link(c.booking,'Booking link','button primary') : link(c.resume,'Résumé','button primary')
    if(focus)tab.focus()
  }
  tabs.forEach(t=>t.onclick=()=>choose(t))
  tablist.onkeydown=e=>{
    if(!['ArrowLeft','ArrowRight','Home','End'].includes(e.key))return
    e.preventDefault()
    choose(e.key==='Home'?tabs[0]:e.key==='End'?tabs.at(-1):tabs.find(t=>t!==document.activeElement),true)
  }
  choose(location.hash === '#resume' ? tabs[1] : tabs[0])
  window.addEventListener('hashchange',()=>{if(location.hash==='#resume')choose(tabs[1])})
}
function viewImage(image,title){show(`<h2>${esc(title)}</h2><img src="${esc(image)}" alt="${esc(title)}">`)}
document.querySelectorAll('[data-photo]').forEach(b=>b.onclick=()=>{const p=c.photos[Number(b.dataset.photo)];viewImage(p.image,p.title)})
document.querySelector('[data-portrait]')?.addEventListener('click',()=>viewImage(c.portrait,'Portrait of '+c.name))
document.querySelector('[data-project-image]')?.addEventListener('click',()=>viewImage(projectMeta.image,projectMeta.title))
bindWorld({show,search})
if(location.hash) requestAnimationFrame(()=>document.getElementById(decodeURIComponent(location.hash.slice(1)))?.scrollIntoView())

import('./motion.js')

if (!route) {
  addBuildDetails()
  window.__crewGate='(min-width: 1024px) and (prefers-reduced-motion: no-preference)'
  if(matchMedia(window.__crewGate).matches){
    document.body.insertAdjacentHTML('beforeend', '<aside class="px-sign" hidden><button type="button" role="switch" aria-checked="true" data-crew-switch>Build mode</button><div role="progressbar" aria-label="Page construction" aria-valuemin="0" aria-valuemax="100"><span class="px-progress"><span></span></span><b data-crew-pct></b> <span data-crew-count></span></div><span class="crew-status" role="status" data-crew-say></span></aside>')
    import('./crew.js')
  }
}
