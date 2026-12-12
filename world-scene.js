const palette = {
  grass:'#526846', grassLight:'#65794d', lake:'#526f8a', path:'#938976',
  plaster:'#b8aca0', timber:'#503932', roof:'#804838', glass:'#edc27c',
  floor:'#9a6f53', wall:'#dfcdb1', book:'#b95a53', green:'#799573',
  stone:'#777c84', leaf:'#355444', wood:'#694a39'
}

function geometry() {
  const boxes = []
  const box = (x,y,z,w,h,d,c) => boxes.push({x,y,z,w,h,d,c:palette[c] ?? c})
  return { boxes, box }
}

function exterior() {
  const {boxes,box} = geometry()
  box(-22,-1,-19,44,1,36,'grass')
  for(let row=0;row<7;row++){
    box(-32,row*.55-1,-30-row*1.7,65,1+row*.18,12,'#3f594c')
    box(-31,row*.44-1,-19-row*1.1,7+row*.25,.7,32,'#476147')
    box(22+row*.9,row*.42-1,-18-row*.8,8,.65,30,'#50664b')
  }
  for(let i=0;i<48;i++){
    const x=-20+(i*5.37)%40,z=-15+(i*9.61)%30
    if((x>-6&&x<6&&z>-5&&z<10)||(x>6&&z>0))continue
    box(x,.004,z,.7,.035,.48,i%3?'#4b6042':'#596f47')
  }
  box(7,-.14,1,15,.18,17,'lake')
  for(let i=0;i<15;i++) {
    box(8+(i*13)%13,.02,2+(i*7.39)%14,1+(i%3),.015,.11,i%3?'#899fb0':'#b4bec5')
  }
  for(let i=0;i<20;i++) {
    const x=-20+(i*7.71)%38
    const z=i%2===0?-11-(i*2.1)%6:8+(i*3.7)%8
    if(x>5&&z>0)continue
    box(x,0,z,.24,1.55,.24,'wood')
    box(x-.62,1.1,z-.62,1.45,1.34,1.45,'leaf')
    box(x-.37,2.23,z-.42,.94,.66,.98,'green')
  }
  box(-1,.02,3.4,2.1,.05,9,'path')
  box(7.2,.04,5,2.5,.17,1.4,'wood')
  box(-5,0,-4,10,.25,8,'stone')
  for(let floor=0;floor<2;floor++) {
    const y=.25+floor*2.05
    box(-5,y,-4,10,1.99,8,'plaster')
    box(-5.04,y,-4.04,10.08,.28,8.08,'timber')
    box(-5.04,y+1.74,-4.04,10.08,.26,8.08,'timber')
    for(const x of [-4.3,-2.4,1.6,3.55]){
      box(x,y+.58,4,1.04,.89,.07,'timber')
      box(x+.08,y+.66,4.075,.88,.73,.035,'glass')
      box(x+.48,y+.66,4.12,.08,.73,.025,'timber')
    }
    for(const z of [-3,-1,1.6])box(5,y+.6,z,.08,.82,1.03,'glass')
    for(const x of [-5,-.15,4.76])box(x,y,4.03,.24,2,.16,'timber')
  }
  box(-.68,.25,4.07,1.36,1.76,.25,'wood')
  box(-.31,.54,4.34,.62,.87,.05,'glass')
  for(let level=0;level<8;level++) {
    box(-5.6,4.32+level*.26,-4.57+level*.54,11.2,.28,9.14-level*1.08,level%2?'roof':'#714131')
  }
  box(3.2,4.33,-2.5,.62,2.58,.63,'stone')
  for(let i=0;i<13;i++)box(-8+i*.9,.04,6,.58,.14,.54,'stone')
  for(let i=0;i<12;i++) {
    const x=-13+(i%4)*.75,z=2+Math.floor(i/4)*.72
    box(x,0,z,.48,.17,.48,'grassLight')
    box(x+.17,.17,z+.16,.16,.32,.16,i%2?'#c78662':'#d1b063')
  }
  return boxes
}

function interior(kind) {
  const {boxes,box} = geometry()
  // Split large surfaces so their faces stay in depth order as the visitor moves.
  for(let row=0;row<16;row++)for(let col=0;col<5;col++){
    box(-5+col*2,-.18,-4+row*.5,1.99,.18,.49,['#b18158','#b78b66','#a87a57'][(row+col)%3])
    box(-5+col*2,3.24,-4+row*.5,1.99,.12,.49,['#9c704a','#ad8055','#946841'][(row+col)%3])
  }
  box(4.94,0,-4,.12,3.25,8,'wall')
  box(-5,0,3.93,10,3.25,.15,'wall')
  for(let x=-5;x<5;x+=.45)box(x,.005,-4,.019,.012,8,'wood')
  box(-5,0,-4,10,3.2,.18,'wall')
  box(-5,0,-4,.18,3.2,8,'wall')
  box(-4.8,0,-3.78,9.61,.23,.11,'wood')
  box(-4.8,2.78,-3.78,9.61,.16,.11,'wood')
  box(2.34,1.24,-3.78,1.8,1.4,.15,'timber')
  box(2.48,1.37,-3.61,1.52,1.13,.06,'glass')
  box(3.19,1.37,-3.53,.08,1.13,.04,'wood')
  box(-2.5,.03,-1.85,4.8,.02,3.9,'#bb805e')
  box(-2.28,.055,-1.63,4.36,.015,3.43,'#a45c46')
  for(const x of [-4.76,-2.35,.12,2.27,4.72])
    box(x,.2,-3.76,.10,2.58,.13,'#8d6648')
  for(const z of [-3.6,-1.25,1.1,3.62])
    box(-4.78,.2,z,.13,2.58,.10,'#8d6648')
  for(const x of [-2.15,2.02])box(x,.08,-1.55,.055,.015,3.32,'#e4c397')
  for(const z of [-1.54,1.74])box(-2.15,.08,z,4.22,.015,.055,'#e4c397')
  const table=(x,z,w=2.9)=> {
    box(x,.89,z,w,.18,1.22,'wood')
    for(const a of [x+.1,x+w-.23])for(const b of [z+.08,z+1.01])box(a,0,b,.14,.91,.14,'timber')
  }
  const chair=(x,z)=> {
    box(x,.52,z,.62,.14,.58,'wood')
    box(x,0,z,.12,.54,.12,'timber')
    box(x+.49,0,z+.45,.12,.54,.12,'timber')
    box(x,.68,z+.46,.62,.5,.1,'wood')
  }
  if(['teaching','research','story'].includes(kind)) {
    box(-4.45,0,-3.55,5.2,2.57,.48,'wood')
    for(let row=0;row<3;row++){
      for(let n=0;n<19;n++)box(-4.31+n*.253,.19+row*.75,-3.05,.145+(n%3)*.025,.29+(n*3%7)*.041,.18,['book','green','stone','glass'][n%4])
      box(-4.47,.10+row*.75,-3.65,5.26,.09,.86,'timber')
    }
    for(let n=0;n<4;n++) {
      const x=-4.28+n*1.17
      box(x,2.65,-3.68,.89,.49,.09,'timber')
      box(x+.06,2.71,-3.57,.77,.37,.04,'#d9bd91')
      box(x+.11,2.76,-3.52,.67,.27,.02,['lake','leaf','roof','stone'][n])
    }
    box(.96,1.1,-3.55,3.66,1.56,.11,'wood')
    box(1.05,1.18,-3.42,3.47,1.39,.055,'#364c46')
    for(let i=0;i<6;i++)box(1.27,2.32-i*.15,-3.35,1.28+(i%3)*.47,.022,.018,'#ccceb8')
    for(let i=0;i<4;i++)for(let j=0;j<3;j++)
      box(1.48+i*.56,.092,-1.39+j*.52,.26,.012,.25,'#d4a074')
    // A second bookcase follows the return wall.
    box(-4.72,0,-2.76,.35,2.42,3.65,'wood')
    for(let row=0;row<3;row++){
      box(-4.73,.16+row*.72,-2.8,.63,.08,3.72,'timber')
      for(let n=0;n<16;n++)box(-4.35,.24+row*.72,-2.7+n*.218,.19,.34+(n%5)*.052,.15,['book','green','glass','stone','roof'][(row+n)%5])
    }
    table(-1.65,-.2);chair(-.9,1.2)
    box(-1.42,1.08,.04,.35,.05,.35,'timber')
    box(-1.28,1.13,.18,.07,.35,.07,'glass')
    box(-1.46,1.48,-.01,.43,.23,.43,'#d9ae75')
    box(.44,1.08,.26,.46,.018,.36,'#e7d6bc')
    box(-.25,1.08,.03,.64,.075,.45,'book')
    box(-.22,1.16,.07,.56,.025,.37,'plaster')
  } else if(['projects','lab','work','collaboration','mentor'].includes(kind)){
    table(-2.6,-.8,4.2);chair(-.9,1.1);chair(.25,1.1)
    box(-1.7,1.12,-.55,1.41,.95,.13,'timber')
    box(-1.6,1.22,-.40,1.20,.75,.04,'#81a4a6')
    box(-1.35,1.29,-.34,.63,.055,.02,'#3a535f')
    box(-1.35,1.47,-.34,.81,.055,.02,'#3a535f')
    box(-1.14,1.06,-.49,.24,.13,.29,'timber')
    box(-.8,1.08,.06,.78,.05,.22,'stone')
  } else if(kind==='music'){
    box(-2.8,0,-2.2,4,.97,.58,'wood')
    for(let i=0;i<26;i++)box(-2.74+i*.147,.97,-1.68,.127,.075,.35,'plaster')
    for(let i=0;i<20;i++)if(i%7!==2&&i%7!==6)box(-2.62+i*.148,1.04,-1.69,.075,.075,.21,'timber')
    chair(-.8,-.47)
  } else if(kind==='photography'){
    for(let i=0;i<4;i++) {
      box(-4+i*1.36,1.04,-3.73,1.18,1.1,.12,'timber')
      box(-3.91+i*1.36,1.14,-3.58,1,.9,.05,['lake','green','roof','stone'][i])
    }
    table(-1.6,-.52);box(-.71,1.07,-.20,.59,.38,.33,'stone')
  } else {
    table(-1.5,-.5);chair(-1,1);chair(.1,1)
    box(-.42,1.07,-.13,1,.045,.79,'wood')
    for(let i=0;i<6;i++)for(let j=0;j<6;j++)box(-.39+i*.15,1.12,-.1+j*.12,.15,.02,.12,(i+j)%2?'timber':'plaster')
    if(kind==='telescope'){
      box(-.2,1.2,-.25,.15,.95,.15,'wood')
      box(-.48,2.05,-.58,.78,.26,.97,'stone')
    }
  }
  return boxes
}

const scenes = new Map([['outside',exterior()]])
const faces = [
  [[0,4,6,2],.60], [[1,3,7,5],.86], [[0,1,5,4],.55],
  [[2,6,7,3],1.12], [[0,2,3,1],.69], [[4,5,7,6],.95]
]
const colors = new Map()
function shade(color, amount) {
  const key = color+amount
  if(!colors.has(key)){
    const n = parseInt(color.slice(1),16)
    colors.set(key,'rgb('+[((n>>16)&255),((n>>8)&255),n&255].map(channel=>Math.min(255,Math.round(channel*amount))).join(',')+')')
  }
  return colors.get(key)
}

export function createScene(canvas) {
  const ctx = canvas.getContext('2d')
  const reducedMotion = matchMedia('(prefers-reduced-motion: reduce)')
  let mode='outside', day=false, frame=0
  let camera={yaw:-.57,pitch:.36,zoom:.29,x:0,y:2.1,z:0}
  let target={...camera}
  function draw() {
    const width = canvas.clientWidth, height = canvas.clientHeight
    if(!width || !height)return
    const pixelRatio = Math.min(devicePixelRatio,2)
    if(canvas.width!==Math.round(width*pixelRatio)||canvas.height!==Math.round(height*pixelRatio)){
      canvas.width=Math.round(width*pixelRatio);canvas.height=Math.round(height*pixelRatio)
    }
    ctx.setTransform(pixelRatio,0,0,pixelRatio,0,0)
    const sky=ctx.createLinearGradient(0,0,0,height)
    sky.addColorStop(0,day?'#6c9cb7':'#111a32')
    sky.addColorStop(1,day?'#bdc8aa':'#3a4a59')
    ctx.fillStyle=sky;ctx.fillRect(0,0,width,height)
    if(!day) {
      ctx.fillStyle='#e5dfc5'
      for(let i=0;i<71;i++){const s=i%11===0?2:1;ctx.fillRect((i*359.17)%width,(i*83.13)%(height*.6),s,s)}
    }
    const cos=Math.cos(camera.yaw), sin=Math.sin(camera.yaw)
    const cp=Math.cos(camera.pitch), sp=Math.sin(camera.pitch)
    const scale=Math.min(width/12,height/8)*camera.zoom
    const indoor=mode!=='outside'
    const lens=Math.max(height*.69,width*.55)*camera.zoom
    const screen=([x,y,depth])=>[width/2+x*lens/(-depth),height*.49-y*lens/(-depth),depth]
    function clipNear(vertices){
      const clipped=[]
      let prev=vertices.at(-1)
      for(const curr of vertices){
        if((prev[2]<-.09)!==(curr[2]<-.09)){
          const t=(-.09-prev[2])/(curr[2]-prev[2])
          clipped.push([prev[0]+t*(curr[0]-prev[0]),prev[1]+t*(curr[1]-prev[1]),-.09])
        }
        if(curr[2]<-.09)clipped.push(curr)
        prev=curr
      }
      return clipped
    }
    const project=(x,y,z)=>{
      const dx=x-camera.x,dz=z-camera.z,dy=y-camera.y
      const rx=dx*cos-dz*sin, rz=dx*sin+dz*cos
      const depth=rz*cp+dy*sp
      if(indoor)return [rx,dy*cp-rz*sp,depth]
      const perspective=1/Math.max(.48,1-depth*.015)
      return [width/2+rx*scale*perspective,height*.53+(rz*sp-dy*cp)*scale*perspective,depth]
    }
    const polygons=[]
    for(const b of scenes.get(mode)){
      const vertices=Array.from({length:8},(_,i)=>project(b.x+(i&1?b.w:0),b.y+(i&2?b.h:0),b.z+(i&4?b.d:0)))
      for(const [idx,light] of faces){
        const face=idx.map(i=>vertices[i])
        const points=indoor?clipNear(face).map(screen):face
        if(points.length<3)continue
        const [a,p,q]=points
        if((p[0]-a[0])*(q[1]-a[1])-(p[1]-a[1])*(q[0]-a[0])>=0)continue
        polygons.push({points,depth:points.reduce((sum,v)=>sum+v[2],0)/points.length,fill:shade(b.c,light*(day||mode!=='outside'||b.c===palette.glass?1:.72))})
      }
    }
    polygons.sort((a,b)=>a.depth-b.depth)
    for(const {points,fill} of polygons){
      ctx.beginPath();ctx.moveTo(points[0][0],points[0][1])
      for(const [x,y] of points.slice(1))ctx.lineTo(x,y)
      ctx.closePath();ctx.fillStyle=fill;ctx.fill();ctx.strokeStyle=fill;ctx.lineWidth=.6;ctx.stroke()
    }
  }
  function render(){
    frame=0
    let moving=false
    for(const key of Object.keys(camera)){
      const delta=target[key]-camera[key]
      if(!reducedMotion.matches&&Math.abs(delta)>.002){camera[key]+=delta*.17;moving=true}
      else camera[key]=target[key]
    }
    draw()
    if(moving)refresh()
  }
  function refresh(){if(!frame)frame=requestAnimationFrame(render)}
  new ResizeObserver(refresh).observe(canvas)
  return {
    enter(stop){
      mode=stop.scene??'outside'
      if(!scenes.has(mode))scenes.set(mode,interior(mode))
      const inside=mode!=='outside'
      target={yaw:inside?.23:-.57,pitch:inside?.18:.46,zoom:inside?1.62:.55,x:0,y:inside?1.38:1.4,z:inside?-1.4:0,...stop.camera}
      if(inside){
        Object.assign(target,{x:1.35,z:3.65,y:1.68,yaw:.25+(stop.camera?.yaw??0)*.35,pitch:.09,zoom:.94})
        camera={...target}
      }
      refresh()
    },
    walk(forward,side){
      if(mode==='outside')return
      const c=Math.cos(target.yaw),s=Math.sin(target.yaw)
      target.x=Math.max(-4.4,Math.min(4.5,target.x+side*c-forward*s))
      target.z=Math.max(-3.05,Math.min(3.8,target.z-side*s-forward*c))
      refresh()
    },
    orbit(dx,dy){
      target.yaw+=dx
      target.pitch=Math.max(mode==='outside'?.13:-.6,Math.min(.87,target.pitch+dy))
      refresh()
    },
    zoom(factor){target.zoom=Math.max(.27,Math.min(mode==='outside'?1.45:2.6,target.zoom*factor));refresh()},
    setDay(value){day=value;refresh()},
  }
}
