// Original procedural signed-distance field. No sampled assets or external dependencies.
export function startField(canvas, reduced) {
  const gl=canvas.getContext('webgl',{alpha:true,antialias:false,powerPreference:'low-power'});
  if(!gl)return;
  const vertex='attribute vec2 a;void main(){gl_Position=vec4(a,0.,1.);}';
  const fragment=`precision highp float;
uniform vec2 res;uniform vec2 mouse;uniform float t;
mat2 rot(float a){return mat2(cos(a),-sin(a),sin(a),cos(a));}
float field(vec3 p){
 p.xy*=rot(.35+mouse.x*.28);p.xz*=rot(.48+t*.07);p.yz*=rot(-.42+mouse.y*.24);
 float ang=atan(p.y,p.x);float radius=length(p.xy);
 float wobble=.14*sin(ang*3.+t*.65)+.07*cos(ang*7.-t*.45);
 vec2 q=vec2(radius-1.03-wobble,p.z+.15*sin(ang*3.+t*.55));
 q*=rot(ang*2.+t*.2);
 return length(q*vec2(1.,1.25))-(.28+.055*sin(ang*6.));
}
vec3 normal(vec3 p){vec2 e=vec2(.003,0.);return normalize(vec3(field(p+e.xyy)-field(p-e.xyy),field(p+e.yxy)-field(p-e.yxy),field(p+e.yyx)-field(p-e.yyx)));}
float hash(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453);}
void main(){
 vec2 uv=(gl_FragCoord.xy-.5*res)/res.y;
 uv.x-=.10;uv.y+=.015;
 vec3 ro=vec3(0.,0.,4.5),rd=normalize(vec3(uv,-1.6));
 float d=0.;bool hit=false;vec3 p;
 for(int i=0;i<65;i++){p=ro+rd*d;float s=field(p);if(s<.003){hit=true;break;}d+=s*.83;if(d>8.)break;}
 float glow=exp(-length(uv-vec2(.06,.0))*3.5);vec3 col=mix(vec3(.065,.07,.057),vec3(.22,.18,.17),glow);
 if(hit){vec3 n=normal(p);float diff=max(dot(n,normalize(vec3(-.6,.9,1.))),0.);
 float rim=pow(1.-max(dot(n,-rd),0.),2.);float spec=pow(max(dot(reflect(-normalize(vec3(-.6,.9,1.)),n),-rd),0.),22.);
 float stripe=.5+.5*sin(p.y*67.+p.x*12.+sin(p.z*12.)*2.);
 col=mix(vec3(.14,.12,.10),vec3(.90,.49,.31),diff*.86)+vec3(.95,.86,.66)*spec+rim*vec3(.43,.32,.23);
 col*=.83+.17*stripe;
 }
 col+=(hash(gl_FragCoord.xy+floor(t*12.))-.5)*.045;
 gl_FragColor=vec4(col,1.);
}`;
  function shader(type,source){const s=gl.createShader(type);gl.shaderSource(s,source);gl.compileShader(s);if(!gl.getShaderParameter(s,gl.COMPILE_STATUS)){gl.deleteShader(s);return null;}return s}
  const vs=shader(gl.VERTEX_SHADER,vertex),fs=shader(gl.FRAGMENT_SHADER,fragment);if(!vs||!fs)return;
  const prog=gl.createProgram();gl.attachShader(prog,vs);gl.attachShader(prog,fs);gl.linkProgram(prog);if(!gl.getProgramParameter(prog,gl.LINK_STATUS))return;
  gl.useProgram(prog);const b=gl.createBuffer();gl.bindBuffer(gl.ARRAY_BUFFER,b);gl.bufferData(gl.ARRAY_BUFFER,new Float32Array([-1,-1,1,-1,-1,1,1,1]),gl.STATIC_DRAW);
  const a=gl.getAttribLocation(prog,'a');gl.enableVertexAttribArray(a);gl.vertexAttribPointer(a,2,gl.FLOAT,false,0,0);
  const loc={res:gl.getUniformLocation(prog,'res'),mouse:gl.getUniformLocation(prog,'mouse'),t:gl.getUniformLocation(prog,'t')};
  let x=0,y=0,tx=0,ty=0,raf=0,visible=true,stopped=false;
  function resize(){const box=canvas.getBoundingClientRect();const ratio=Math.min(devicePixelRatio,1.25,1000/Math.max(box.width,box.height));canvas.width=Math.max(1,Math.floor(box.width*ratio));canvas.height=Math.max(1,Math.floor(box.height*ratio));gl.viewport(0,0,canvas.width,canvas.height);gl.uniform2f(loc.res,canvas.width,canvas.height);if(reduced)draw(0)}
  function move(e){tx=(e.clientX/innerWidth-.5)*2;ty=(e.clientY/innerHeight-.5)*2}
  function draw(ms){raf=0;if(stopped)return;x+=(tx-x)*.05;y+=(ty-y)*.05;gl.uniform2f(loc.mouse,x,y);gl.uniform1f(loc.t,ms*.001);gl.drawArrays(gl.TRIANGLE_STRIP,0,4);if(!reduced&&visible&&!document.hidden)raf=requestAnimationFrame(draw)}
  const refresh=()=>{if(!reduced&&visible&&!document.hidden&&!raf&&!stopped)raf=requestAnimationFrame(draw);else if((document.hidden||!visible)&&raf){cancelAnimationFrame(raf);raf=0;}};
  const io=new IntersectionObserver(([entry])=>{visible=entry.isIntersecting;refresh()});io.observe(canvas);
  const robs=new ResizeObserver(resize);robs.observe(canvas);
  window.addEventListener('pointermove',move,{passive:true});document.addEventListener('visibilitychange',refresh);
  canvas.addEventListener('webglcontextlost',e=>{e.preventDefault();stopped=true;cancelAnimationFrame(raf);canvas.hidden=true});
  resize();draw(0);
  return ()=>{stopped=true;cancelAnimationFrame(raf);io.disconnect();robs.disconnect();window.removeEventListener('pointermove',move);document.removeEventListener('visibilitychange',refresh);gl.deleteBuffer(b);gl.deleteProgram(prog);gl.deleteShader(vs);gl.deleteShader(fs)};
}
