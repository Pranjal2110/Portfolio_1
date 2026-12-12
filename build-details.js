import { content, tour } from './content.js'

// Each marked element is a visible part of the portfolio. The crew uses its
// delivery type to select a trade, build the element and queue inspection.
export function addBuildDetails(){
  const {projects,process,github}=content
  function part(tag,job,text,href){
    const node=document.createElement(tag)
    node.dataset.buildJob=job
    node.textContent=text
    if(href)node.href=href
    return node
  }
  const title=(text)=>part('h3','heading',text)
  const copy=(text)=>part('p','prose',text)
  const link=(text,href,job='fit')=>part('a',job,text,href)
  const caseUrl=p=>'/portfolio/'+p.slug+'/'
  function row(section,nodes){
    const group=document.createElement('div')
    group.className='build-details'
    group.append(...nodes)
    document.querySelector(section).append(group)
  }
  const paint=(scene)=>{
    const node=part('span','paint','')
    node.className='build-illustration'
    node.style.backgroundImage='url(/assets/voxel/'+scene+'.webp)'
    node.setAttribute('aria-hidden','true')
    return node
  }
  row('#proof .wrap',[...projects.map(p=>link(p.title,p.url,'carry')),link('Project gallery','/portfolio/','carry'),link('World','/world/','carry')])
  row('#work .heading',[paint('product')])
  row('#people .wrap',[...['Project','Collaborator','Recommendation'].map(t=>part('span','pump',t+' · pending')),link('Contact Pranjal','/#contact')])
  const tools=['GitHub','Git','Node.js','Express','MongoDB','EJS','Qiskit','JavaScript']
  row('#ai .wrap',[title('Tools in the projects'),...tools.map(t=>part('span','carry',t)),copy('Explore the repositories and the work behind them.'),...projects.slice(0,5).map(p=>link(p.title,caseUrl(p),'belt')),link('All case studies','/portfolio/')])
  row('#experience .wrap',projects.filter(p=>p.approach).map(p=>link(p.title+' · '+p.summary,caseUrl(p),'chalk')))
  const categories=[
    ['Development',['JavaScript','Node.js','Express','EJS']],
    ['Data and sessions',['MongoDB','MongoDB Atlas','Session authentication']],
    ['Verification',['Qiskit','Unitary equivalence','Regression tests','URL validation']],
    ['Collaboration',['Git','GitHub','Pull requests']]
  ]
  for(const [name,items] of categories)row('#skills .wrap',[title(name),...items.map(t=>part('span','carry',t))])
  row('#skills .wrap',[title('Project evidence'),...projects.map(p=>link(p.title,p.url,'hang')),...projects.filter(p=>p.preview).map(p=>link(p.title+' case study',caseUrl(p),'hang'))])
  row('#story .wrap',[link('Explore the study','/world/study/')])
  row('#world .wrap',tour.filter(s=>s.slug).slice(0,17).map(s=>{
    const article=document.createElement('article')
    article.append(link(s.title,'/world/'+s.slug+'/','plant'),copy(s.notes[0]))
    return article
  }))
  for(const [index,[name,description]] of process.entries()){
    const project=projects.filter(p=>p.approach)[index]
    row('#mentorship .wrap',[title(name),copy(description),part('span','plate',project.title),copy(project.summary),link('Read the case study',caseUrl(project))])
  }
  row('#contact .heading',[paint('mentoring')])
  const destinations=document.querySelector('#contact .contact-links')
  for(const node of destinations.querySelectorAll('a,.placeholder'))node.dataset.buildJob='fit'
  destinations.append(link('View projects','/portfolio/'))
  row('footer .wrap',projects.slice(0,5).map(p=>link(p.title,caseUrl(p),'carry')))
}
