// Small, dependency-free WebGL architectural study. Geometry is conceptual, never a site plan.
// Rendering sleeps between interactions and while the scene is off screen.
const clamp = (n,a,b) => Math.min(b,Math.max(a,n));
const mix = (a,b,t) => a+(b-a)*t;
const hex = value => [1,3,5].map(i=>parseInt(value.slice(i,i+2),16)/255);
const subtract=(a,b)=>a.map((v,i)=>v-b[i]);
const normalize=a=>{const l=Math.hypot(...a)||1;return a.map(v=>v/l);};
const cross=(a,b)=>[a[1]*b[2]-a[2]*b[1],a[2]*b[0]-a[0]*b[2],a[0]*b[1]-a[1]*b[0]];
const dot=(a,b)=>a.reduce((sum,v,i)=>sum+v*b[i],0);
function multiply(a,b){const c=new Float32Array(16);for(let j=0;j<4;j++)for(let i=0;i<4;i++)for(let k=0;k<4;k++)c[j*4+i]+=a[k*4+i]*b[j*4+k];return c;}
function cameraMatrix(eye,target,aspect){const z=normalize(subtract(eye,target)),x=normalize(cross([0,1,0],z)),y=cross(z,x);const view=new Float32Array([x[0],y[0],z[0],0,x[1],y[1],z[1],0,x[2],y[2],z[2],0,-dot(x,eye),-dot(y,eye),-dot(z,eye),1]);const f=1/Math.tan(.62/2),near=.1,far=100;const projection=new Float32Array([f/aspect,0,0,0,0,f,0,0,0,0,(far+near)/(near-far),-1,0,0,2*far*near/(near-far),0]);return multiply(projection,view);}

export function createPropertyScene(canvas,options={}){
  const gl=canvas.getContext('webgl',{alpha:false,antialias:true,powerPreference:'low-power',preserveDrawingBuffer:false});
  if(!gl)throw new Error('WebGL unavailable');
  let disposed=false,visible=true,auto=false,reduced=Boolean(options.reducedMotion),raf=0,last=0,yaw=.56,targetYaw=.56,pitch=.52,targetPitch=.52,system='security',property='Home',gate=0,targetGate=0,geometryDirty=true,vertexCount=0,drag=null;
  const vertexSource=`attribute vec3 aPosition;attribute vec3 aNormal;attribute vec3 aColor;uniform mat4 uMatrix;varying vec3 vColor;varying vec3 vNormal;varying vec3 vPosition;void main(){vColor=aColor;vNormal=aNormal;vPosition=aPosition;gl_Position=uMatrix*vec4(aPosition,1.0);}`;
  const fragmentSource=`precision mediump float;varying vec3 vColor;varying vec3 vNormal;varying vec3 vPosition;void main(){vec3 n=normalize(vNormal);float key=max(dot(n,normalize(vec3(-0.5,1.0,0.7))),0.0);float rim=max(dot(n,normalize(vec3(0.7,0.3,-0.8))),0.0);vec3 light=vec3(0.43)+vec3(0.63,0.56,0.45)*key+vec3(0.12,0.16,0.22)*rim;vec3 c=vColor*light;c=mix(c,vec3(0.12,0.135,0.16),clamp(length(vPosition.xz)/35.0,0.0,0.15));gl_FragColor=vec4(c,1.0);}`;
  function shader(type,source){const s=gl.createShader(type);gl.shaderSource(s,source);gl.compileShader(s);if(!gl.getShaderParameter(s,gl.COMPILE_STATUS)){gl.deleteShader(s);throw new Error('Shader unavailable');}return s;}
  const vertex=shader(gl.VERTEX_SHADER,vertexSource),fragment=shader(gl.FRAGMENT_SHADER,fragmentSource),program=gl.createProgram();
  gl.attachShader(program,vertex);gl.attachShader(program,fragment);gl.linkProgram(program);
  if(!gl.getProgramParameter(program,gl.LINK_STATUS))throw new Error('Renderer unavailable');
  const buffer=gl.createBuffer();gl.useProgram(program);gl.bindBuffer(gl.ARRAY_BUFFER,buffer);
  ['aPosition','aNormal','aColor'].forEach((name,i)=>{const loc=gl.getAttribLocation(program,name);gl.enableVertexAttribArray(loc);gl.vertexAttribPointer(loc,3,gl.FLOAT,false,36,i*12);});
  const matrix=gl.getUniformLocation(program,'uMatrix');
  gl.enable(gl.DEPTH_TEST);gl.clearColor(.12,.135,.16,1);
  let data=[];
  function tri(a,b,c,color,normal){const n=normal||normalize(cross(subtract(b,a),subtract(c,a)));for(const p of [a,b,c])data.push(...p,...n,...color);}
  function quad(a,b,c,d,color){tri(a,b,c,color);tri(a,c,d,color);}
  function box(x,y,z,w,h,d,color){const c=typeof color==='string'?hex(color):color,X=w/2,Y=h/2,Z=d/2;const p=[[-X,-Y,-Z],[X,-Y,-Z],[X,Y,-Z],[-X,Y,-Z],[-X,-Y,Z],[X,-Y,Z],[X,Y,Z],[-X,Y,Z]].map(q=>[q[0]+x,q[1]+y,q[2]+z]);for(const f of [[0,3,2,1],[4,5,6,7],[0,4,7,3],[1,2,6,5],[3,7,6,2],[0,1,5,4]])quad(...f.map(i=>p[i]),c);}
  function sphere(x,y,z,rx,ry,rz,color,segments=12,rings=7){const c=hex(color),p=(i,j)=>{const a=i/segments*Math.PI*2,b=j/rings*Math.PI;return[x+rx*Math.cos(a)*Math.sin(b),y+ry*Math.cos(b),z+rz*Math.sin(a)*Math.sin(b)];};for(let j=0;j<rings;j++)for(let i=0;i<segments;i++)quad(p(i,j),p(i+1,j),p(i+1,j+1),p(i,j+1),c);}
  function plant(x,z,size=1){box(x,.34,z,.75*size,.45,.75*size,'#44483d');sphere(x,.93*size,z,.4*size,.65*size,.4*size,'#567052');sphere(x-.24*size,.75*size,z+.12,.25*size,.35*size,.3*size,'#70805c');}
  function build(){
    data=[];const commercial=property==='Business';const roofY=commercial?4.7:3.05;
    box(0,-.36,0,10,.42,8.5,'#5c605f');box(0,-.12,0,9.8,.16,8.3,'#bab6aa');
    // Patio paving and planting beds.
    for(let x=-4;x<=4;x++)for(let z=-3;z<=3;z++)box(x,.005,z,.97,.035,.97,(x+z)%3===0?'#a8a59c':'#bdb9ae');
    box(0,1.44,-1.7,6.8,2.8,3.25,'#ddd6c7');box(0,2.95,-1.7,7.3,.25,3.7,'#eee7d9');
    if(commercial){box(0,3.75,-1.8,6.2,1.4,2.9,'#ccc6b9');box(0,4.57,-1.7,6.7,.25,3.4,'#ebe4d7');for(let x=-2.3;x<2.5;x+=1.15){box(x,3.8,-.32,1,.85,.06,'#47636b');box(x,3.8,-.28,.025,.85,.06,'#b6c1be');}}
    box(0,1.2,-.045,1.35,2.4,.08,'#755641');box(.5,1.15,.04,.06,.66,.08,'#b8ac8a');
    for(const x of [-2.35,2.35]){box(x,1.48,-.04,1.4,1.95,.07,'#263e48');box(x,1.48,.02,.045,1.95,.08,'#b1b1a6');box(x,1.5,.02,1.4,.045,.08,'#b1b1a6');}
    box(0,2.64,.6,4,.16,1.5,'#51473d');for(let x=-1.8;x<2;x+=.4)box(x,2.73,.6,.1,.08,1.5,'#92785a');
    for(const x of [-1.8,1.8])box(x,1.3,1.2,.16,2.6,.16,'#c9c1b3');
    for(const x of [-4.4,4.4]){box(x,.8,.5,.2,1.55,6.5,'#8b867a');box(x,.035,.5,.25,.03,6.6,'#77786c');for(let z=-2;z<3.5;z+=1.0)box(x,.84,z,.22,.028,.95,'#696a61');}
    // Automated sliding gate: deliberate movement follows the Access selection.
    box(-3.05,.7,3.5,2.9,1.4,.2,'#aaa393');box(3.05,.7,3.5,2.9,1.4,.2,'#aaa393');
    const gateX=gate*2.7;for(let i=0;i<13;i++)box(-1.4+i*.23+gateX,.73,3.52,.13,1.4,.13,system==='access'?'#b57850':'#3e4447');box(gateX,.08,3.52,3.05,.12,.15,'#353a3c');box(gateX,1.4,3.52,3.05,.1,.15,'#353a3c');
    box(1.85,1.25,3.62,.22,.38,.12,'#20292f');box(1.85,1.2,3.7,.14,.03,.02,system==='access'?'#ffb45c':'#9c653f');
    // Solar array with individual cells; orange edge identifies the selected system.
    for(let row=0;row<2;row++)for(let col=0;col<4;col++){
      const x=-2.45+col*1.6,z=-2.6+row*1.45;
      box(x,roofY+.19,z,1.43,.12,1.19,system==='power'?'#e99b4f':'#a8b7b5');box(x,roofY+.27,z,1.35,.055,1.1,system==='power'?'#3d647b':'#243d53');
      for(let j=0;j<4;j++)box(x-.48+j*.32,roofY+.301,z,.012,.012,1.1,'#92a8b0');for(let j=0;j<3;j++)box(x,roofY+.302,z-.36+j*.36,1.35,.012,.012,'#92a8b0');
    }
    // Cameras and coverage markers.
    for(const [x,y,z] of [[3.2,2.55,.04],[-3.5,1.8,3.25]]){
      box(x,y+.1,z,.36,.18,.42,'#e9e8dc');sphere(x,y-.03,z+.1,.17,.18,.2,system==='security'?'#eaa354':'#363e42');sphere(x,y-.03,z+.25,.07,.07,.035,'#182a32');
      if(system==='security'){for(let k=0;k<4;k++)box(x+(x>0?-.2:.2)*k,.07,z+.35+k*.3,.12+k*.2,.035,.08,'#d49758');}
    }
    for(const x of [-2.7,2.7])for(const z of [1.1,2.4])plant(x,z,commercial?.8:1);
    for(const x of [-1.15,1.15])for(const z of [1.55,2.6]){box(x,.18,z,.1,.36,.1,'#4f534c');box(x,.37,z,.14,.04,.14,'#ffcd7f');}
    // A path of warm light connects the entry to the house.
    if(system==='power')for(let z=.2;z<3.1;z+=.45)box(0,.045,z,.06,.02,.26,'#f1b56d');
    gl.bindBuffer(gl.ARRAY_BUFFER,buffer);gl.bufferData(gl.ARRAY_BUFFER,new Float32Array(data),gl.DYNAMIC_DRAW);vertexCount=data.length/9;geometryDirty=false;
  }
  function resize(){if(disposed)return;const bounds=canvas.getBoundingClientRect(),dpr=Math.min(window.devicePixelRatio||1,1.5);const w=Math.max(1,Math.floor(bounds.width*dpr)),h=Math.max(1,Math.floor(bounds.height*dpr));if(canvas.width!==w||canvas.height!==h){canvas.width=w;canvas.height=h;}gl.viewport(0,0,w,h);request();}
  function draw(){if(disposed)return;if(geometryDirty)build();const radius=(property==='Business'?21:19.3)*Math.max(1,1.2/(canvas.width/canvas.height));const eye=[Math.sin(yaw)*Math.cos(pitch)*radius,Math.sin(pitch)*radius,Math.cos(yaw)*Math.cos(pitch)*radius];gl.clear(gl.COLOR_BUFFER_BIT|gl.DEPTH_BUFFER_BIT);gl.uniformMatrix4fv(matrix,false,cameraMatrix(eye,[0,property==='Business'?1.25:.9,0],canvas.width/canvas.height));gl.drawArrays(gl.TRIANGLES,0,vertexCount);canvas.dataset.rendered='true';}
  function frame(now){raf=0;if(disposed||!visible)return;const dt=Math.min((now-last)/1000,.05)||.016;last=now;if(auto)targetYaw+=dt*.1;const t=reduced?1:1-Math.pow(.001,dt);yaw=mix(yaw,targetYaw,t);pitch=mix(pitch,targetPitch,t);const next=mix(gate,targetGate,t);if(Math.abs(next-gate)>.001){gate=next;geometryDirty=true;}draw();if(auto||Math.abs(yaw-targetYaw)>.0005||Math.abs(pitch-targetPitch)>.0005||Math.abs(gate-targetGate)>.002)request();}
  function request(){if(!raf&&visible&&!disposed)raf=requestAnimationFrame(frame);}
  function pointerDown(e){if(e.pointerType==='mouse'&&e.button!==0)return;auto=false;options.onManual?.();drag={x:e.clientX,y:e.clientY,yaw:targetYaw,pitch:targetPitch};canvas.setPointerCapture(e.pointerId);}
  function pointerMove(e){if(!drag)return;targetYaw=drag.yaw-(e.clientX-drag.x)*.006;targetPitch=clamp(drag.pitch+(e.clientY-drag.y)*.003,.28,.95);request();}
  const pointerUp=()=>{drag=null;};
  const lost=e=>{e.preventDefault();options.onError?.();};
  canvas.addEventListener('pointerdown',pointerDown);canvas.addEventListener('pointermove',pointerMove);canvas.addEventListener('pointerup',pointerUp);canvas.addEventListener('pointercancel',pointerUp);canvas.addEventListener('webglcontextlost',lost);
  const observer=new ResizeObserver(resize);observer.observe(canvas);resize();draw();
  return {
    setSystem(value){system=value;targetGate=value==='access'?1:0;if(reduced)gate=targetGate;geometryDirty=true;request();},
    setProperty(value){property=value;geometryDirty=true;request();},
    rotate(delta){targetYaw+=delta;request();},reset(){targetYaw=.56;targetPitch=.52;request();},
    setAuto(value){auto=Boolean(value)&&!reduced;request();},setVisible(value){visible=value;last=0;if(value)request();else if(raf){cancelAnimationFrame(raf);raf=0;}},
    setReducedMotion(value){reduced=value;if(value){auto=false;yaw=targetYaw;pitch=targetPitch;gate=targetGate;geometryDirty=true;}request();},
    render(){resize();draw();},
    dispose(){if(disposed)return;disposed=true;cancelAnimationFrame(raf);observer.disconnect();canvas.removeEventListener('pointerdown',pointerDown);canvas.removeEventListener('pointermove',pointerMove);canvas.removeEventListener('pointerup',pointerUp);canvas.removeEventListener('pointercancel',pointerUp);canvas.removeEventListener('webglcontextlost',lost);gl.deleteBuffer(buffer);gl.deleteProgram(program);gl.deleteShader(vertex);gl.deleteShader(fragment);gl.getExtension('WEBGL_lose_context')?.loseContext();}
  };
}
