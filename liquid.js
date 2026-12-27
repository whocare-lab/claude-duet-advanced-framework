// 液體渲染：把「流帶」畫成立體、會流動的液體。沒有 WebGL 時回傳 null，畫面改用一般色塊。
// ribbons: [{x,t,X,T,h,c:[r,g,b]}]，座標為 W×H 的畫布單位
function liquid(canvas,W,H){
 const gl=canvas.getContext('webgl',{alpha:true,antialias:true,premultipliedAlpha:true});if(!gl)return null;
 const vs=`attribute vec4 a;attribute vec4 b;uniform vec2 R;varying vec3 q;varying vec3 c;varying float d;void main(){q=a.zwx*vec3(1.,1.,0.)+vec3(0.,0.,b.w);c=b.rgb;d=a.x;gl_Position=vec4(a.x/R.x*2.-1.,1.-a.y/R.y*2.,0.,1.);}`;
 const fs=`precision highp float;varying vec3 q;varying vec3 c;varying float d;uniform float T;
 float rip(vec2 p){return sin(p.x*.045-T*2.1+p.y*.05)*1.+sin(p.x*.083-T*3.3-p.y*.09+1.7)*.55+sin(p.x*.021-T*1.2+p.y*.13)*.8+sin(p.x*.13-T*4.1+p.y*.19)*.22;}
 float hgt(vec2 p,float r){float v=clamp(p.y/r,-1.,1.);float e=sqrt(max(0.,1.-v*v));float k=min(r,34.);return k*.95*e+rip(p)*min(2.6,r*.13)*e;}
 void main(){float r=q.z;vec2 p=q.xy;float edge=r+min(2.4,r*.10)*sin(p.x*.05-T*2.2+sign(p.y)*1.3)*.8-min(2.4,r*.10);
  float a=smoothstep(edge+.7,edge-.9,abs(p.y));if(a<.01)discard;
  float h=hgt(p,r),hx=hgt(p+vec2(1.,0.),r)-h,hy=hgt(p+vec2(0.,1.),r)-h;vec3 n=normalize(vec3(-hx,-hy,.9));
  vec3 L=normalize(vec3(-.35,-.75,.6));float df=max(dot(n,L),0.);vec3 V=vec3(0.,0.,1.),rf=reflect(-V,n);
  float s1=smoothstep(.90,.985,dot(rf,normalize(vec3(-.25,-.72,.62)))),s2=smoothstep(.93,.99,dot(rf,normalize(vec3(.35,.70,.55))))*.35,fr=pow(1.-max(n.z,0.),2.6);
  vec3 col=c*(.30+.85*df)+c*c*.25+vec3(1.,.98,.94)*s1*.85+mix(c,vec3(.6,.85,1.),.6)*s2+c*fr*.35;
  gl_FragColor=vec4(col*a,a);}`;
 const sh=(t,s)=>{const o=gl.createShader(t);gl.shaderSource(o,s);gl.compileShader(o);if(!gl.getShaderParameter(o,gl.COMPILE_STATUS))throw Error(gl.getShaderInfoLog(o));return o};
 const P=gl.createProgram();try{gl.attachShader(P,sh(gl.VERTEX_SHADER,vs));gl.attachShader(P,sh(gl.FRAGMENT_SHADER,fs));gl.linkProgram(P);if(!gl.getProgramParameter(P,gl.LINK_STATUS))return null}catch(e){console.warn(e);return null}
 gl.useProgram(P);const B=gl.createBuffer();gl.bindBuffer(gl.ARRAY_BUFFER,B);
 for(const[n,o]of[['a',0],['b',16]]){const l=gl.getAttribLocation(P,n);gl.enableVertexAttribArray(l);gl.vertexAttribPointer(l,4,gl.FLOAT,false,32,o)}
 gl.uniform2f(gl.getUniformLocation(P,'R'),W,H);const uT=gl.getUniformLocation(P,'T');gl.enable(gl.BLEND);gl.blendFunc(gl.ONE,gl.ONE_MINUS_SRC_ALPHA);
 let count=0,seen=true,raf=0,dead=false;const still=matchMedia('(prefers-reduced-motion: reduce)').matches;
 function size(){const w=Math.max(1,Math.min(2000,Math.round(canvas.clientWidth*Math.min(2,devicePixelRatio||1)))),h=Math.round(w*H/W);if(canvas.width!==w||canvas.height!==h){canvas.width=w;canvas.height=h}gl.viewport(0,0,w,h)}
 function draw(ms){raf=0;if(dead)return;if(!canvas.isConnected){stop();return}size();gl.clearColor(0,0,0,0);gl.clear(gl.COLOR_BUFFER_BIT);gl.uniform1f(uT,still?1.3:ms/1000%6283);gl.drawArrays(gl.TRIANGLES,0,count);if(!still&&seen&&!document.hidden)raf=requestAnimationFrame(draw)}
 const wake=()=>{if(!raf&&!dead)raf=requestAnimationFrame(draw)};
 const io=new IntersectionObserver(e=>{seen=e[e.length-1].isIntersecting;if(seen)wake()});io.observe(canvas);document.addEventListener('visibilitychange',wake);addEventListener('resize',wake);
 function stop(){dead=true;io.disconnect();document.removeEventListener('visibilitychange',wake);removeEventListener('resize',wake);gl.getExtension('WEBGL_lose_context')?.loseContext()}
 return{stop,set(rs){const D=[];for(const r of rs){const N=56,hh=Math.max(r.h/2,1.6),k=(r.x+r.X)/2,pt=i=>{const u=i/N,v=1-u,f=(a,b,c,d)=>v*v*v*a+3*v*v*u*b+3*v*u*u*c+u*u*u*d;return[f(r.x,k,k,r.X),f(r.t,r.t,r.T,r.T)+r.h/2]};
   let s=r.x*1,prev=pt(0);const row=[[...prev,s]];for(let i=1;i<=N;i++){const p=pt(i);s+=Math.hypot(p[0]-prev[0],p[1]-prev[1]);row.push([...p,s]);prev=p}
   const vx=(o,g)=>D.push(o[0],o[1]+g*(hh+3),o[2],g*(hh+3),...r.c,hh);
   for(let i=0;i<N;i++){vx(row[i],-1);vx(row[i],1);vx(row[i+1],-1);vx(row[i+1],-1);vx(row[i],1);vx(row[i+1],1)}}
  count=D.length/8;gl.bufferData(gl.ARRAY_BUFFER,new Float32Array(D),gl.STATIC_DRAW);wake()}}
}
