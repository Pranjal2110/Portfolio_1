import { content, tour } from './content.js'
import { createScene } from './world-scene.js'

export const worldUrl = stop => '/world/'+(stop.slug ? stop.slug+'/' : '')
export function worldMarkup() {
  return `<div class="tour" id="tour" aria-label="${content.name}’s World">
    <canvas id="world-canvas" tabindex="0" aria-label="3D house. Drag to turn. Arrow keys move between stops."></canvas>
    <div class="tour-top">
      <button class="wood tour-room" id="world-map" type="button" aria-label="Rooms">
        <span aria-hidden="true">⬡</span><span><small>${content.name}’s World</small><b id="room-name"></b></span><span aria-hidden="true">⌄</span>
      </button>
      <time id="world-time" class="square"></time>
      <div class="tools">
        <button class="square" id="world-light" aria-label="Switch to day" aria-pressed="false">☾</button>
        <button class="square" id="world-map-alt" aria-label="Map">▤</button>
        <a class="wood tour-return" href="/" aria-label="Return to website"><span>Return to website</span><span aria-hidden="true">⇥</span></a>
      </div>
    </div>
    <div id="walk-pad" class="walk-pad" aria-label="Walk around room"><button class="square" data-walk="1,0" aria-label="Walk forward">↑</button><div><button class="square" data-walk="0,-1" aria-label="Step left">←</button><button class="square" data-walk="-1,0" aria-label="Walk backward">↓</button><button class="square" data-walk="0,1" aria-label="Step right">→</button></div></div>
    <h1 class="world-title" id="world-title"></h1>
    <button class="tour-start" id="tour-start" type="button"><strong>Press any key to start</strong><span>Or tap or scroll to come down to the house.</span><small>Any key · Tap · Scroll</small></button>
    <section class="tour-guide" id="tour-guide" aria-label="Tour guide">
      <div class="guide-top"><small>GUIDE</small><button type="button" id="guide-close" aria-label="Hide guide">×</button></div>
      <p id="world-note" aria-live="polite"></p>
      <div class="guide-actions"><a href="/" id="world-detail" class="button" hidden>Look closer</a><button class="button primary" id="guide-next">Continue</button></div>
    </section>
    <nav class="tour-bottom" aria-label="Tour trail">
      <button class="wood trail-previous" id="world-prev" aria-label="Previous stop"><span aria-hidden="true">‹</span><span class="trail-label">Previous</span></button>
      <div class="trail" aria-label="Tour stops"></div>
      <button class="button primary trail-next" id="world-next" aria-label="Next stop"></button>
      <button class="square" id="world-ask" aria-label="Ask about the portfolio">…</button>
      <button class="square" id="world-ui" aria-label="Hide interface" aria-pressed="false">◉</button>
      <button class="square" id="world-full" aria-label="Full screen">⛶</button>
    </nav>
    <button class="square show-world-ui" id="world-show" aria-label="Show interface">◉</button>
    <div class="world-move" aria-label="Camera controls">
      <button class="square" data-turn="-1" aria-label="Turn left">↶</button><button class="square" data-turn="1" aria-label="Turn right">↷</button>
      <button class="square" data-zoom="1.17" aria-label="Zoom in">+</button><button class="square" data-zoom=".855" aria-label="Zoom out">−</button>
    </div>
  </div>`
}
export function bindWorld({show,search}) {
  const byId = id => document.getElementById(id)
  const viewport = byId('tour')
  if(!viewport)return
  const canvas = byId('world-canvas')
  const scene = createScene(canvas)
  const trail = viewport.querySelector('.trail')
  const previous = byId('world-prev'), next = byId('world-next')
  const start = byId('tour-start'), guide = byId('tour-guide')
  const detail = byId('world-detail')
  const stopButtons = tour.map((stop,i)=>{
    const button = document.createElement('button')
    button.type='button'
    button.setAttribute('aria-label',`${i+1}. ${stop.title}`)
    button.title=stop.title
    button.onclick=()=>select(i)
    trail.append(button)
    return button
  })
  let active=0, lastWheel=0
  function routeIndex(){
    const slug = location.pathname.split('/').filter(Boolean)[1]??''
    return Math.max(0,tour.findIndex(stop=>stop.slug===slug))
  }
  function select(index,push=true){
    index=Math.max(0,Math.min(tour.length-1,index))
    const stop=tour[index]
    if(push&&location.pathname!==worldUrl(stop))history.pushState(null,'',worldUrl(stop))
    active=index
    scene.enter(stop)
    byId('walk-pad').hidden=!stop.scene
    start.hidden=index!==0
    guide.hidden=false
    byId('world-title').textContent=stop.title
    byId('room-name').textContent=stop.title
    byId('world-note').textContent=stop.notes.join(' ')
    detail.hidden=!stop.link
    if(stop.link)detail.href=stop.link
    previous.disabled=index===0
    next.disabled=index===tour.length-1
    next.textContent=next.disabled?'End of tour':`Next: ${tour[index+1].title} ›`
    byId('guide-next').textContent=index===0?'Next: Front door ›':index===tour.length-1?'Back to arrival':'Continue ›'
    stopButtons.forEach((button,i)=>button.setAttribute('aria-current',i===index?'step':'false'))
    const button=stopButtons[index]
    trail.scrollLeft=button.offsetLeft-trail.offsetLeft-trail.clientWidth/2+button.clientWidth/2
    document.title=stop.title+' — '+content.name+'’s World'
  }
  select(routeIndex(),false)
  addEventListener('popstate',()=>select(routeIndex(),false))
  previous.onclick=()=>select(active-1)
  next.onclick=start.onclick=()=>select(active+1)
  byId('guide-next').onclick=()=>select(active===tour.length-1?0:active+1)
  byId('guide-close').onclick=()=>{guide.hidden=true;canvas.focus()}
  function map(){
    const groups = ['Arriving','Inside','Outside'].map(zone=>`<section><h3>${zone}</h3><div class="map-grid">${tour.map((stop,i)=>stop.zone===zone?`<a class="button" data-stop="${i}" href="${worldUrl(stop)}"${i===active?' aria-current="step"':''}>${stop.title}</a>`:'').join('')}</div></section>`)
    show(`<h2>Rooms and map</h2><div class="tour-map">${groups.join('')}</div>`)
    const dialog=document.querySelector('#panel')
    dialog.querySelectorAll('[data-stop]').forEach(a=>a.onclick=e=>{e.preventDefault();select(Number(a.dataset.stop));dialog.close()})
  }
  byId('world-map').onclick=byId('world-map-alt').onclick=map
  viewport.querySelectorAll('[data-walk]').forEach(button=>button.onclick=()=>scene.walk(...button.dataset.walk.split(',').map(n=>Number(n)*.45)))
  byId('world-ask').onclick=search
  byId('world-light').onclick=e=>{
    const day=e.currentTarget.getAttribute('aria-pressed')==='false'
    e.currentTarget.setAttribute('aria-pressed',String(day))
    e.currentTarget.setAttribute('aria-label',day?'Switch to night':'Switch to day')
    e.currentTarget.textContent=day?'☀':'☾'
    scene.setDay(day)
  }
  const updateClock=()=>{byId('world-time').textContent=new Date().toLocaleTimeString([], {hour12:false})}
  updateClock()
  const timer=setInterval(updateClock,1000)
  addEventListener('pagehide',e=>{if(!e.persisted)clearInterval(timer)},{once:true})
  viewport.querySelectorAll('[data-turn]').forEach(b=>b.onclick=()=>scene.orbit(Number(b.dataset.turn)*.23,0))
  viewport.querySelectorAll('[data-zoom]').forEach(b=>b.onclick=()=>scene.zoom(Number(b.dataset.zoom)))
  if(!document.documentElement.requestFullscreen)byId('world-full').hidden=true
  byId('world-full').onclick=()=>{(document.fullscreenElement?document.exitFullscreen():document.documentElement.requestFullscreen()).catch(()=>{})}
  byId('world-ui').onclick=()=>{viewport.classList.add('quiet');byId('world-show').focus()}
  byId('world-show').onclick=()=>{viewport.classList.remove('quiet');byId('world-ui').focus()}
  let pointer
  canvas.onpointerdown=e=>{pointer={x:e.clientX,y:e.clientY,moved:false};canvas.setPointerCapture(e.pointerId)}
  canvas.onpointermove=e=>{
    if(!pointer)return
    const dx=e.clientX-pointer.x,dy=e.clientY-pointer.y
    if(Math.abs(dx)+Math.abs(dy)>1)pointer.moved=true
    scene.orbit(dx*.012,-dy*.008)
    pointer.x=e.clientX;pointer.y=e.clientY
  }
  canvas.onpointerup=()=>{if(active===0&&pointer&&!pointer.moved)select(1)}
  canvas.onlostpointercapture=()=>{pointer=undefined}
  canvas.addEventListener('wheel',e=>{
    e.preventDefault()
    if(e.ctrlKey){scene.zoom(Math.exp(-e.deltaY*.006));return}
    if(Math.abs(e.deltaY)<8||performance.now()-lastWheel<480)return
    lastWheel=performance.now()
    select(active+(e.deltaY>0?1:-1))
  },{passive:false})
  document.addEventListener('keydown',e=>{
    if(document.querySelector('dialog[open]')||e.altKey||e.ctrlKey||e.metaKey)return
    const step={w:[.22,0],s:[-.22,0],a:[0,-.22],d:[0,.22]}[e.key.toLowerCase()]
    if(step&&tour[active].scene){e.preventDefault();scene.walk(...step);return}
    if(e.repeat)return
    if(e.key==='Escape'&&viewport.classList.contains('quiet')){byId('world-show').click();return}
    if(e.target.closest('button,a,input'))return
    if(e.key==='ArrowRight'||e.key==='ArrowDown'||e.key==='PageDown'){e.preventDefault();select(active+1)}
    else if(e.key==='ArrowLeft'||e.key==='ArrowUp'||e.key==='PageUp'){e.preventDefault();select(active-1)}
    else if(e.key==='+'||e.key==='=')scene.zoom(1.17)
    else if(e.key==='-')scene.zoom(.855)
    else if(active===0&&e.key.length===1){e.preventDefault();select(1)}
  })
}
