const clock=document.getElementById('clock');
function updateClock(){clock.textContent=new Date().toLocaleTimeString('en-IN',{hour12:false,timeZone:'Asia/Kolkata'});}
updateClock();setInterval(updateClock,1000);
setInterval(()=>{document.getElementById('power').textContent=(76+Math.random()*5).toFixed(1)+' kW';},5000);
(() => {
 const canvas=document.getElementById('stationCanvas'), status=document.getElementById('viewerStatus');
 const gl=canvas.getContext('webgl',{antialias:true,alpha:true});
 if(!gl || !window.STATION_MODEL){status.textContent='3D unavailable. Enable browser hardware acceleration or try Chrome/Edge.';return;}
 function shader(type,source){const s=gl.createShader(type);gl.shaderSource(s,source);gl.compileShader(s);if(!gl.getShaderParameter(s,gl.COMPILE_STATUS))throw Error(gl.getShaderInfoLog(s));return s;}
 try {
 const program=gl.createProgram();
 gl.attachShader(program,shader(gl.VERTEX_SHADER,`attribute vec3 position,normal,color; uniform mat4 matrix; varying vec3 tint; void main(){vec3 n=normalize(normal);float diffuse=.53+.47*max(0.,dot(n,normalize(vec3(-.4,1.,.6))));tint=color*diffuse;gl_Position=matrix*vec4(position,1.);}`));
 gl.attachShader(program,shader(gl.FRAGMENT_SHADER,`precision mediump float;varying vec3 tint;void main(){gl_FragColor=vec4(tint,1.);}`));
 gl.linkProgram(program);if(!gl.getProgramParameter(program,gl.LINK_STATUS))throw Error(gl.getProgramInfoLog(program));gl.useProgram(program);
 const decode=s=>Uint8Array.from(atob(s),c=>c.charCodeAt(0)).buffer;
 const model=window.STATION_MODEL;const vb=gl.createBuffer();gl.bindBuffer(gl.ARRAY_BUFFER,vb);gl.bufferData(gl.ARRAY_BUFFER,new Float32Array(decode(model.vertices)),gl.STATIC_DRAW);
 ['position','normal','color'].forEach((name,i)=>{const loc=gl.getAttribLocation(program,name);gl.enableVertexAttribArray(loc);gl.vertexAttribPointer(loc,3,gl.FLOAT,false,36,i*12);});
 const ib=gl.createBuffer();gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER,ib);gl.bufferData(gl.ELEMENT_ARRAY_BUFFER,new Uint16Array(decode(model.indices)),gl.STATIC_DRAW);
 const matrix=gl.getUniformLocation(program,'matrix');gl.enable(gl.DEPTH_TEST);gl.clearColor(0,0,0,0);
 let az=.72,el=.62,zoom=1,auto=false,drag=null,last=0;
 const clamp=(x,a,b)=>Math.max(a,Math.min(b,x));const norm=v=>{const n=Math.hypot(...v);return v.map(x=>x/n);};const cross=(a,b)=>[a[1]*b[2]-a[2]*b[1],a[2]*b[0]-a[0]*b[2],a[0]*b[1]-a[1]*b[0]];const dot=(a,b)=>a.reduce((s,x,i)=>s+x*b[i],0);
 function draw(){
  const w=Math.max(1,Math.round(canvas.clientWidth*Math.min(devicePixelRatio,1.5))),h=Math.max(1,Math.round(canvas.clientHeight*Math.min(devicePixelRatio,1.5)));if(canvas.width!==w||canvas.height!==h){canvas.width=w;canvas.height=h;}gl.viewport(0,0,w,h);gl.clear(gl.COLOR_BUFFER_BIT|gl.DEPTH_BUFFER_BIT);
  const z=norm([Math.cos(el)*Math.sin(az),Math.sin(el),Math.cos(el)*Math.cos(az)]),x=norm(cross([0,1,0],z)),y=cross(z,x);const aspect=w/h,sy=zoom/(1.35*Math.max(1,1/aspect)),sx=sy/aspect;
  // Orthographic orbit camera; depth spans the normalized model.
  gl.uniformMatrix4fv(matrix,false,new Float32Array([x[0]*sx,y[0]*sy,-z[0]/4,0,x[1]*sx,y[1]*sy,-z[1]/4,0,x[2]*sx,y[2]*sy,-z[2]/4,0,0,0,0,1]));
  gl.drawElements(gl.TRIANGLES,model.indexCount,gl.UNSIGNED_SHORT,0);
 }
 function frame(t){if(auto){az+=Math.min(t-last,50)*.0005;draw();}last=t;requestAnimationFrame(frame);}
 canvas.addEventListener('pointerdown',e=>{drag=[e.clientX,e.clientY];canvas.setPointerCapture(e.pointerId);});
 canvas.addEventListener('pointermove',e=>{if(!drag)return;az-=(e.clientX-drag[0])*.008;el=clamp(el+(e.clientY-drag[1])*.008,.14,1.45);drag=[e.clientX,e.clientY];draw();});
 ['pointerup','pointercancel','lostpointercapture'].forEach(event=>canvas.addEventListener(event,()=>drag=null));
 function changeZoom(f){zoom=clamp(zoom*f,.55,3);draw();}
 canvas.addEventListener('wheel',e=>{e.preventDefault();changeZoom(Math.exp(-e.deltaY*.001));},{passive:false});
 document.getElementById('zoomIn').onclick=()=>changeZoom(1.2);document.getElementById('zoomOut').onclick=()=>changeZoom(1/1.2);
 const rotate=document.getElementById('rotate');rotate.onclick=()=>{auto=!auto;rotate.setAttribute('aria-pressed',String(auto));rotate.textContent=auto?'Ⅱ Pause rotation':'↻ Auto rotate';};
 document.getElementById('resetView').onclick=()=>{az=.72;el=.62;zoom=1;auto=false;rotate.setAttribute('aria-pressed','false');rotate.textContent='↻ Auto rotate';draw();};
 if(window.ResizeObserver)new ResizeObserver(draw).observe(canvas);else window.addEventListener('resize',draw);
 draw();status.textContent='Drag to orbit · Scroll or +/− to zoom';canvas.dataset.ready='true';requestAnimationFrame(frame);
 } catch(e){console.error(e);status.textContent='Unable to render station model. Try another browser.';}
})();
