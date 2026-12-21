// Procedural real-time light field. Original GLSL, no external textures.
export function startField(canvas, reduced=false) {
 const gl=canvas.getContext('webgl',{alpha:false,antialias:false,powerPreference:'low-power'});
 if(!gl){canvas.hidden=true;return ()=>{}};
 const vert='attribute vec2 a; void main(){gl_Position=vec4(a,0.,1.);}';
 const frag=`precision highp float;
 uniform vec2 resolution, pointer;
 uniform float time, mode, velocity;
 float hash(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453123);}
 float noise(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(hash(i),hash(i+vec2(1,0)),f.x),mix(hash(i+vec2(0,1)),hash(i+1.),f.x),f.y);}
 float fbm(vec2 p){float x=0.,a=.5;for(int i=0;i<5;i++){x+=a*noise(p);p=p*2.03+vec2(19.3,7.1);a*=.5;}return x;}
 mat2 rot(float a){return mat2(cos(a),-sin(a),sin(a),cos(a));}
 void main(){
 vec2 uv=gl_FragCoord.xy/resolution;
 vec2 p=(gl_FragCoord.xy-.5*resolution)/resolution.y;
 float t=time*.22; p+=pointer*.12;
 p.x+=sin(p.y*5.+t)*velocity*.025;
 float grain=(hash(gl_FragCoord.xy+floor(time*17.))-.5);
 float fine=(hash(gl_FragCoord.xy*vec2(.7,1.3))-.5);
 vec3 dark=vec3(.012,.036,.039),light=vec3(.68,.76,.70);
 float f=0.;
 if(mode<.5){
   vec2 q=p; q.x+=.23*sin(q.y*3.5+t)+.18*cos(q.y*8.-t*.5);
   float wave=q.y-.18*sin(q.x*3.2+t)-.11*cos(q.x*6.2-t*.9);
   float ribbon=exp(-pow(abs(wave)*3.3,2.));
   float split=exp(-pow(abs(q.y+.25+.23*sin(q.x*3.-t))*4.7,2.));
   float warp=fbm(q*3.+vec2(t*.2,-t*.14));
   f=clamp(ribbon*.8+split*.43+warp*.2-.15,0.,1.);
   f*=.7+.3*sin((q.x+q.y)*2.8+t);
 } else {
   vec2 q=p*rot(.18*sin(t)+.23*mode);
   vec2 flow=vec2(fbm(q*2.5+t),fbm(q*3.-t));
   float cloud=fbm(q*3.2+flow*3.+t*.35);
   float beams=.5+.5*sin(q.y*8.+sin(q.x*2.3+t)*2.4+flow.x*2.);
   float vignette=exp(-dot(q,q)*.47);
   f=clamp(cloud*.9+beams*.32,0.,1.)*vignette;
   if(mode<1.5){dark=vec3(.028,.13,.14);light=vec3(.53,.83,.80);}
   else if(mode<2.5){dark=vec3(.17,.035,.028);light=vec3(.94,.55,.24);}
   else {dark=vec3(.06,.045,.16);light=vec3(.65,.65,.86);}
 }
 float vignette=1.-smoothstep(.40,1.40,length(p)*.75);
 vec3 col=mix(dark,light,clamp(f,0.,1.));
 col*=.57+.43*vignette;
 col+=grain*.135+fine*.042;
 col*=.94+.06*sin(gl_FragCoord.y*2.);
 gl_FragColor=vec4(col,1.);
 }`;
 function compile(type,source){const s=gl.createShader(type);gl.shaderSource(s,source);gl.compileShader(s);if(!gl.getShaderParameter(s,gl.COMPILE_STATUS)){gl.deleteShader(s);return null;}return s}
 const v=compile(gl.VERTEX_SHADER,vert),f=compile(gl.FRAGMENT_SHADER,frag);
 if(!v||!f){canvas.hidden=true;return ()=>{}}
 const prog=gl.createProgram();gl.attachShader(prog,v);gl.attachShader(prog,f);gl.linkProgram(prog);
 if(!gl.getProgramParameter(prog,gl.LINK_STATUS)){canvas.hidden=true;return ()=>{}}
 gl.useProgram(prog);const buf=gl.createBuffer();gl.bindBuffer(gl.ARRAY_BUFFER,buf);
 gl.bufferData(gl.ARRAY_BUFFER,new Float32Array([-1,-1,1,-1,-1,1,1,1]),gl.STATIC_DRAW);
 const a=gl.getAttribLocation(prog,'a');gl.enableVertexAttribArray(a);gl.vertexAttribPointer(a,2,gl.FLOAT,false,0,0);
 const loc=Object.fromEntries(['resolution','pointer','time','mode','velocity'].map(n=>[n,gl.getUniformLocation(prog,n)]));
 gl.uniform1f(loc.mode,Number(canvas.dataset.mode||0));
 let raf=0,visible=false,dead=false,x=0,y=0,tx=0,ty=0,lastY=window.scrollY,speed=0,lastTime=-100;
 function draw(ms){raf=0;if(dead)return;if(reduced||ms-lastTime>=24){lastTime=ms;x+=(tx-x)*.06;y+=(ty-y)*.06;speed*=.88;gl.uniform2f(loc.pointer,x,y);gl.uniform1f(loc.time,reduced?0:ms/1000);gl.uniform1f(loc.velocity,speed);gl.drawArrays(gl.TRIANGLE_STRIP,0,4)}if(visible&&!document.hidden&&!reduced)raf=requestAnimationFrame(draw)}
 function refresh(){if(visible&&!document.hidden&&!reduced&&!raf&&!dead)raf=requestAnimationFrame(draw);else if((!visible||document.hidden)&&raf){cancelAnimationFrame(raf);raf=0}}
 function resize(){const r=canvas.getBoundingClientRect(),dpr=Math.min(devicePixelRatio,1.2,1500/Math.max(r.width,r.height));canvas.width=Math.max(1,Math.floor(r.width*dpr));canvas.height=Math.max(1,Math.floor(r.height*dpr));gl.viewport(0,0,canvas.width,canvas.height);gl.uniform2f(loc.resolution,canvas.width,canvas.height);if(reduced||!visible)draw(0)}
 function move(e){tx=e.clientX/innerWidth*2-1;ty=1-e.clientY/innerHeight*2}
 function scroll(){speed=Math.max(-3,Math.min(3,(scrollY-lastY)/35));lastY=scrollY}
 const io=new IntersectionObserver(([e])=>{visible=e.isIntersecting;if(visible&&reduced)draw(0);refresh()});io.observe(canvas);
 const ro=new ResizeObserver(resize);ro.observe(canvas);
 addEventListener('pointermove',move,{passive:true});addEventListener('scroll',scroll,{passive:true});document.addEventListener('visibilitychange',refresh);
 canvas.addEventListener('webglcontextlost',e=>{e.preventDefault();dead=true;cancelAnimationFrame(raf);canvas.hidden=true});
 resize();draw(0);
 return ()=>{dead=true;cancelAnimationFrame(raf);io.disconnect();ro.disconnect();removeEventListener('pointermove',move);removeEventListener('scroll',scroll);document.removeEventListener('visibilitychange',refresh);gl.deleteBuffer(buf);gl.deleteProgram(prog);gl.deleteShader(v);gl.deleteShader(f)};
}
