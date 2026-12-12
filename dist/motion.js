const reduced = matchMedia('(prefers-reduced-motion: reduce)')
const desktop = matchMedia('(min-width:1280px)')
const clamp = n => Math.min(1, Math.max(0,n))
const ease = n => { const t=clamp(n); return t*t*(3-2*t) }

const hero = document.querySelector('.hero')
if(hero){
  const toggle=hero.querySelector('#theme')
  const art=hero.querySelector('.hero-art')
  const layers=['mid','end'].map(name=>{
    const layer=document.createElement('span')
    layer.className='sky-layer sky-'+name
    art.append(layer)
    return layer
  })
  let run
  function paint(day){
    hero.classList.toggle('day',day)
    toggle.setAttribute('aria-pressed',String(day))
    toggle.setAttribute('aria-label',day?'Switch to night':'Switch to day')
  }
  function tick(now){
    run.progress=clamp(run.progress+run.direction*Math.min(now-(run.last??now),48)/run.duration)
    run.last=now
    const p=run.progress, incoming=p>=.5
    const phase=incoming?ease((p-.36)/.64):ease(p/.56)
    const drop=incoming?1-phase:phase
    toggle.dataset.body=String(incoming?run.to:!run.to)
    toggle.style.setProperty('--orb-x',(incoming?-1:1)*drop*82+'px')
    toggle.style.setProperty('--orb-y',drop*(desktop.matches?240:110)+'px')
    toggle.style.opacity=String(1-ease((drop-.5)*2))
    layers[0].style.opacity=String(ease(p/.42)*(1-ease((p-.48)/.38)))
    layers[1].style.opacity=String(ease((p-.42)/.44))
    if((run.direction>0&&p===1)||(run.direction<0&&p===0)){
      paint(p===1?run.to:!run.to)
      delete hero.dataset.turn
      delete toggle.dataset.body
      toggle.removeAttribute('style')
      layers.forEach(layer=>layer.removeAttribute('style'))
      run=null
      return
    }
    requestAnimationFrame(tick)
  }
  toggle.addEventListener('click',()=>{
    if(run){run.direction*=-1;return}
    const to=!hero.classList.contains('day')
    if(reduced.matches){paint(to);return}
    hero.dataset.turn=to?'dawn':'dusk'
    run={to,progress:0,direction:1,duration:desktop.matches?4200:3400}
    requestAnimationFrame(tick)
  })
  const sky=document.createElement('span')
  sky.className='sky-particles'
  for(let i=0;i<45;i++){
    const star=document.createElement('i')
    star.style.cssText='left:'+((i*37.79)%100)+'%;top:'+((i*11.39)%82)+'%;animation-delay:-'+(i*.73)+'s;animation-duration:'+(6+i%14)+'s'
    sky.append(star)
  }
  art.prepend(sky)
  const canopy=document.createElement('span')
  canopy.className='sky-canopy'
  for(let i=0;i<5;i++){
    const leaf=document.createElement('i')
    leaf.style.setProperty('--leaf',i)
    canopy.append(leaf)
  }
  hero.append(canopy)
}
