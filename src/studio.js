// The 3D fitting room. Every garment is made from maths, not a downloaded model,
// so it can be rebuilt at any size. All lengths are in centimetres.
import * as T from 'three';
import {RoomEnvironment} from 'three/examples/jsm/environments/RoomEnvironment.js';
const PI=Math.PI, clamp=(v,a,b)=>Math.min(b,Math.max(a,v)), mix=(a,b,t)=>a+(b-a)*t;
const smooth=(v,a,b)=>{const t=clamp((v-a)/(b-a),0,1);return t*t*(3-2*t)};
const pow=(c,e)=>Math.sign(c)*Math.abs(c)**e;

// A guess at every measurement from height and weight. Kofi confirms the real ones.
export function estimate(h,w,sex,type){
  const child=sex==='boy'||sex==='girl', b=clamp(w/(h/100)**2,child?12:15,45), s=h/172, f=sex==='women';
  if(child){const r={neck:(27+.65*b)*s,shoulder:h*.258+(b-16)*.12,chest:(54+1.9*b)*s,waist:(38+2.2*b)*s,hip:(58+1.9*b)*s,sleeve:h*.335,top:h*({agbada:.58,kaftan:.48,suit:.42,shirt:.42,dress:.6}[type]),trouser:h*.57};for(const k in r)r[k]=Math.round(r[k]*2)/2;return r}
  const r={neck:(f?18+.65*b:22+.7*b)*s,shoulder:h*(f?.236:.262)+(b-22)*.15,chest:(f?48+1.9*b:52+1.9*b)*s,
    waist:(f?17+2.4*b:24+2.5*b)*s,hip:(f?56+1.9*b:55+1.8*b)*s,sleeve:h*.345,
    top:h*({agbada:.62,kaftan:.5,suit:.43,shirt:.43,dress:.62}[type]),trouser:h*.59};
  for(const k in r)r[k]=Math.round(r[k]*2)/2;
  return r;
}
export const LIMITS={height:[130,215],weight:[35,180],neck:[28,60],shoulder:[30,65],chest:[65,160],waist:[50,165],hip:[65,165],sleeve:[40,80],top:[50,150],trouser:[60,130]};
export const CHILD={height:[85,165],weight:[10,80],neck:[20,40],shoulder:[20,45],chest:[45,100],waist:[42,95],hip:[45,105],sleeve:[25,62],top:[28,110],trouser:[38,100]};
export const limits=sex=>sex==='boy'||sex==='girl'?CHILD:LIMITS;

// Half-widths of an oval with a given distance around it
const axes=(c,r)=>{const a=c/(PI*(3*(1+r)-Math.sqrt((3+r)*(1+3*r))));return[a,a*r]};
// Smooth curve through points, with no overshoot
function curve(k){
  k=[...k].sort((a,b)=>a[0]-b[0]);const n=k.length,d=k[0].length-1,m=k.map(()=>Array(d).fill(0));
  for(let c=0;c<d;c++)for(let i=1;i<n-1;i++){const p=(k[i][c+1]-k[i-1][c+1])/(k[i][0]-k[i-1][0]),q=(k[i+1][c+1]-k[i][c+1])/(k[i+1][0]-k[i][0]);m[i][c]=p*q>0?2*p*q/(p+q):0}
  return y=>{if(y<=k[0][0])return k[0].slice(1);if(y>=k[n-1][0])return k[n-1].slice(1);
    let i=0;while(y>k[i+1][0])i++;const h=k[i+1][0]-k[i][0],t=(y-k[i][0])/h,t2=t*t,t3=t2*t,o=[];
    for(let c=0;c<d;c++)o.push((2*t3-3*t2+1)*k[i][c+1]+(t3-2*t2+t)*h*m[i][c]+(3*t2-2*t3)*k[i+1][c+1]+(t3-t2)*h*m[i+1][c]);return o};
}

// ---------- Fabric and embroidery, painted on a canvas in centimetres ----------
const MOTIF={
  arches(c,w,h){const s=w/4;for(let y=s*.2;y<h-s*.7;y+=s*1.02)for(let i=0;i<4;i++){const x=i*s,d=i%2?1:0,p=(o)=>{c.beginPath();const t=y+o+(d?s*.18:0);c.moveTo(x+o,t+s*.72);c.lineTo(x+o,t+s*.25);c.lineTo(x+s/2,t+(d?s*.42:s*.02));c.lineTo(x+s-o,t+s*.25);c.lineTo(x+s-o,t+s*.72);c.stroke()};c.lineWidth=.28;c.setLineDash([]);p(.35);c.lineWidth=.22;c.setLineDash([.4,.4]);p(1.1)}c.setLineDash([])},
  circles(c,w,h){const r=w/4;c.lineWidth=.32;for(let y=0;y<=h+r;y+=r)for(let x=0;x<=w+r;x+=r){c.beginPath();c.arc(x,y,r,0,7);c.stroke();c.beginPath();c.arc(x,y,.4,0,7);c.fill()}},
  diamonds(c,w,h){const s=Math.max(w/Math.max(1,Math.round(w/6)),3);for(let y=0;y<h+s;y+=s*1.15)for(let x=s/2;x<w+s;x+=s){for(const[k,l]of[[.48,.3],[.32,.22],[.14,.5]]){c.lineWidth=l;c.beginPath();c.moveTo(x,y+s*(.55-k));c.lineTo(x+s*k,y+s*.55);c.lineTo(x,y+s*(.55+k));c.lineTo(x-s*k,y+s*.55);c.closePath();c.stroke()}}},
  floral(c,w,h){for(let y=2,j=0;y<h+5;y+=5.2,j++)for(let x=(j%2)*3.2;x<w+5;x+=6.4){c.save();c.translate(x,y);c.rotate(j+x);for(let i=0;i<5;i++){c.rotate(2*PI/5);c.beginPath();c.ellipse(0,1.45,.95,1.05,0,0,7);c.fill()}c.beginPath();c.moveTo(0,0);c.quadraticCurveTo(3,3,2,5.5);c.lineWidth=.3;c.stroke();c.restore()}},
  dots(c,w,h){for(let y=.6,j=0;y<h;y+=.9,j++)for(let x=j%2*.55+.4;x<w;x+=1.1){c.beginPath();c.arc(x,y,.17,0,7);c.fill()}}
};
function motif(c,name,x,y,w,h,bg,th){c.save();c.beginPath();c.rect(x,y,w,h);c.clip();c.fillStyle=bg;c.fillRect(x,y,w,h);c.translate(x,y);c.strokeStyle=c.fillStyle=th;const m=MOTIF[name]||(()=>{});
  if(!/^#00/.test(th)){const q=c.canvas.width/2048;c.shadowColor='#000b';c.shadowBlur=2.5*q;c.shadowOffsetX=2.2*q;c.shadowOffsetY=2.8*q}m(c,w,h);c.shadowColor='transparent';
  c.restore()}
function paint(cv,g,d,robe,shine){
  const c=cv.getContext('2d');c.shadowColor='transparent';const W=g.half*2,H=g.top-g.hem;c.setTransform(1,0,0,1,0,0);c.fillStyle=d.fabric;c.fillRect(0,0,cv.width,cv.height);
  c.setTransform(cv.width/W,0,0,cv.height/H,cv.width/2,0);           // now 1 unit = 1 cm, x=0 is the middle
  const seam=(a)=>{c.beginPath();a.forEach((p,i)=>i?c.lineTo(...p):c.moveTo(...p));c.stroke()};
  const k=g.k,box=(x,y,w,h,l=.35)=>{c.strokeStyle=d.thread;c.lineWidth=l;c.strokeRect(x,y,w,h)};
  if(d.type==='suit'){
    c.fillStyle='#f6f4f1';c.beginPath();c.moveTo(-9*k,-1);c.lineTo(9*k,-1);c.lineTo(0,34*k);c.fill();
    c.fillStyle=d.trim;c.beginPath();c.moveTo(-2*k,3);c.lineTo(2*k,3);c.lineTo(1.4*k,7*k);c.lineTo(3.2*k,33*k);c.lineTo(-3.2*k,33*k);c.lineTo(-1.4*k,7*k);c.fill();
    for(const s of[-1,1]){c.fillStyle=d.fabric;c.strokeStyle='#0007';c.lineWidth=.3;c.beginPath();c.moveTo(s*7*k,-1);c.lineTo(s*15*k,11*k);c.lineTo(s*11.5*k,13*k);c.lineTo(s*14*k,15.5*k);c.lineTo(0,36*k);c.closePath();c.fill();c.fillStyle='#ffffff12';c.fill();c.stroke();
      c.strokeRect(s*13*k-6*k,H*.68,12*k,4.2)}
    seam([[0,35*k],[.6,H-6],[5,H]]);c.fillStyle='#15100f';for(const y of[37*k,47*k]){c.beginPath();c.arc(-1.4,y,.95,0,7);c.fill()}
    c.fillStyle='#f6f4f1';c.fillRect(9*k,20*k,7,1.4);return}
  if(d.type==='shirt'){
    c.strokeStyle='#0003';c.lineWidth=.2;seam([[-1.6,0],[-1.6,H]]);seam([[1.6,0],[1.6,H]]);c.fillStyle=d.trim;
    for(let y=7;y<H-6;y+=9){c.beginPath();c.arc(0,y,.6,0,7);c.fill()}
    c.strokeRect(6*k,20*k,10*k,11*k);return}
  if(d.yoke){c.fillStyle=d.yoke;c.fillRect(-W,0,W*2,31*k)}
  if(d.type==='dress'&&d.layout!=='plain'){motif(c,d.motif,-W,g.top-g.waist-2.5,W*2,5,d.trim,d.thread);motif(c,d.motif,-W,H-9,W*2,9,d.trim,d.thread)}
  if(d.layout==='neck'){
    const w=(robe?11:8)*k,y=(robe?17:15)*k,h=(robe?30:20)*k,b=6*k;
    for(const s of[-1,1]){c.save();c.beginPath();c.moveTo(s*w,-2);c.lineTo(s*w,y);c.lineTo(s>0?s*w-b*.2:s*w+2*w*.8,y);c.lineTo(s*(w-b),s>0?y*.75:-2);if(s>0)c.lineTo(s*(w-b),-2);c.closePath();c.clip();motif(c,d.motif,-w,-2,w*2,y+2,d.trim,d.thread);c.restore()}
    motif(c,d.motif,-w,y,w*2,h,d.trim,d.thread);box(-w,y,w*2,h,.45);box(-w-.7,y-.7,w*2+1.4,h+1.4,.18);
    c.strokeStyle=d.thread;c.lineWidth=.4;seam([[-w,-2],[-w,y]]);seam([[w,-2],[w,y]]);
  }else if(d.layout==='panel'){
    const w=9.5*k,y=16*k,h=31*k;c.fillStyle=d.edge||d.trim;c.fillRect(-w-1.6,y-1.6,w*2+3.2,h+3.2);motif(c,d.motif,-w,y,w*2,h,d.trim,d.thread);box(-w,y,w*2,h,.3);
  }else if(d.layout==='stripe'){
    const x=7*k,w=7*k;c.fillStyle=d.stripe||d.trim;c.fillRect(x,-2,w,H+2);motif(c,d.motif,x+.7,-1,w-1.4,36*k,d.trim,d.thread)}
}

// Each cloth is a small repeating height picture. `size` is how many centimetres it covers.
function noise(n){const a=new Float32Array(n);let s=7;for(let i=0;i<n;i++){s=(s*16807)%2147483647;a[i]=s/2147483647}return a}
const CLOTH={
  cotton:{size:3,bump:.5,sheen:.25,rough:.86,h(x,y,n){const a=Math.floor(x*32),b=Math.floor(y*32),u=x*32%1,v=y*32%1;return(a+b)%2?.35+.6*Math.sin(u*PI)*(.8+.2*n[a%64]):.35+.6*Math.sin(v*PI)*(.8+.2*n[b%64+64])}},
  linen:{size:5,bump:.95,sheen:.12,rough:.93,h(x,y,n){const a=Math.floor(x*34),b=Math.floor(y*34),u=x*34%1,v=y*34%1,q=n[a%64]*.5+.5,w=n[b%64+64]*.5+.5;return(a+b)%2?.15+.8*Math.sin(u*PI)*q:.15+.8*Math.sin(v*PI)*w}},
  wool:{size:3,bump:.6,sheen:.5,rough:.9,h(x,y,n){const d=(x*20+y*20)%1,b=Math.floor(y*40);return .3+.5*Math.sin(d*PI)+.16*n[(b*7+Math.floor(x*40))%512]}},
  brocade:{size:16,bump:.28,sheen:.3,rough:.62,gloss:1,h(x,y){const f=(cx,cy)=>{let dx=x-cx,dy=y-cy;dx-=Math.round(dx);dy-=Math.round(dy);const d=Math.hypot(dx,dy),t=Math.atan2(dy,dx);return d<.2+.075*Math.cos(t*8)&&!(d>.1&&d<.125)&&d>.035||Math.abs(d-.315)<.012+.008*Math.cos(t*16)},on=f(.25,.25)||f(.75,.75)||f(.25,1.25)||f(1.25,.25);const g=.12*Math.sin(x*160*PI);return on?.78+g:.3+.12*Math.sin((x+y)*110*PI)}}
};
const clothTex={};
function clothMaps(name){
  if(clothTex[name])return clothTex[name];const c=CLOTH[name],S=512,n=noise(512),mk=()=>{const v=document.createElement('canvas');v.width=v.height=S;return v},a=mk(),b=mk(),A=a.getContext('2d'),B=b.getContext('2d'),I=A.createImageData(S,S),J=B.createImageData(S,S);
  for(let y=0,i=0;y<S;y++)for(let x=0;x<S;x++,i+=4){const h=clamp(c.h(x/S,y/S,n),0,1),g=c.gloss?(h>.55?.62:1):1;I.data[i]=I.data[i+1]=I.data[i+2]=h*255;I.data[i+3]=J.data[i+3]=255;J.data[i]=J.data[i+2]=0;J.data[i+1]=g*255}
  A.putImageData(I,0,0);B.putImageData(J,0,0);const t=v=>{const q=new T.CanvasTexture(v);q.wrapS=q.wrapT=T.RepeatWrapping;q.channel=1;q.repeat.set(1/c.size,1/c.size);q.anisotropy=8;return q};
  return clothTex[name]={...c,map:t(a),shine:t(b)};
}

export class Viewer{
  constructor(box,o={}){
    this.box=box;this.o=o;this.parts={};this.apart=0;this.apartTo=0;this.yaw=o.yaw??-.35;this.pitch=.04;this.spin=o.spin??true;this.focus=0;this.focusTo=0;this.near=0;this.nearTo=0;this.tape=false;this.cur=null;this.t=0;this.labels=[];
    const r=this.r=new T.WebGLRenderer({antialias:true,alpha:true,powerPreference:'low-power'});
    r.setPixelRatio(Math.min(devicePixelRatio,2));r.toneMapping=T.NeutralToneMapping;r.shadowMap.enabled=true;r.shadowMap.type=T.PCFSoftShadowMap;box.append(r.domElement);
    const s=this.s=new T.Scene();const pm=new T.PMREMGenerator(r);s.environment=pm.fromScene(new RoomEnvironment(),.04).texture;s.environmentIntensity=.55;
    this.cam=new T.PerspectiveCamera(26,1,10,3000);
    const sun=new T.DirectionalLight('#fff1e0',2.35);sun.position.set(-190,270,250);sun.target.position.set(0,90,0);sun.castShadow=true;sun.shadow.mapSize.set(1024,1024);
    Object.assign(sun.shadow.camera,{left:-150,right:150,top:150,bottom:-150,near:50,far:750});sun.shadow.bias=-.0008;sun.shadow.normalBias=1.2;s.add(sun,sun.target);
    const rim=new T.DirectionalLight('#ffe2c8',2.1);rim.position.set(210,210,-190);s.add(rim);const fill=new T.DirectionalLight('#e9e4ff',.55);fill.position.set(230,90,220);s.add(fill);
    this.g=new T.Group();s.add(this.g);
    const gc=document.createElement('canvas');gc.width=gc.height=128;const x=gc.getContext('2d'),gr=x.createRadialGradient(64,64,6,64,64,64);gr.addColorStop(0,'#1c0d0c90');gr.addColorStop(.45,'#1c0d0c38');gr.addColorStop(1,'#1c0d0c00');x.fillStyle=gr;x.fillRect(0,0,128,128);
    const fl=this.floor=new T.Mesh(new T.PlaneGeometry(130,100),new T.MeshBasicMaterial({map:new T.CanvasTexture(gc),transparent:true,depthWrite:false}));fl.rotation.x=-PI/2;fl.position.y=.2;s.add(fl);
    this.time={value:0};this.sway={value:o.still?0:1};
    this.cloths=[];const cloth=(p={})=>{const m=new T.MeshPhysicalMaterial({roughness:.82,side:T.DoubleSide,sheen:.35,sheenRoughness:.55,...p});this.cloths.push(m);
      m.onBeforeCompile=q=>{q.uniforms.uT=this.time;q.uniforms.uS=this.sway;q.vertexShader='uniform float uT,uS;attribute float loose;\n'+q.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\nfloat ww=loose*uS;transformed.x+=ww*1.5*sin(uT*1.3+position.y*.045);transformed.z+=ww*1.8*sin(uT*1.7+position.x*.07+position.y*.03);')};return m};
    const tex=()=>{const c=document.createElement('canvas');c.width=c.height=o.small?1024:2048;const t=new T.CanvasTexture(c);t.colorSpace=T.SRGBColorSpace;t.anisotropy=8;return t},gl=()=>{const c=document.createElement('canvas');c.width=c.height=1024;return new T.CanvasTexture(c)};
    this.tx={top:tex(),robe:tex(),face:tex(),topShine:gl(),robeShine:gl()};this.tx.face.image.width=1024;this.tx.face.image.height=768;
    this.m={top:cloth({map:this.tx.top,roughnessMap:this.tx.topShine,metalnessMap:this.tx.topShine,roughness:1,metalness:1}),robe:cloth({map:this.tx.robe,roughnessMap:this.tx.robeShine,metalnessMap:this.tx.robeShine,roughness:1,metalness:1}),cloth:cloth(),robeBack:cloth(),trouser:cloth(),collar:cloth(),cap:cloth(),
      skin:new T.MeshStandardMaterial({roughness:.62}),face:new T.MeshStandardMaterial({roughness:.66,map:this.tx.face}),hair:new T.MeshStandardMaterial({color:'#17110f',roughness:.95}),shoe:new T.MeshStandardMaterial({color:'#1b1110',roughness:.32}),form:new T.MeshStandardMaterial({color:'#d8c3b4',roughness:.9}),tape:new T.MeshBasicMaterial({color:'#c2183f',side:T.DoubleSide})};
    this.controls();
    new ResizeObserver(()=>this.size()).observe(box);this.size();
    this.seen=true;new IntersectionObserver(e=>{this.seen=e[0].isIntersecting;if(this.seen)this.loop()},{rootMargin:'80px'}).observe(box);
    r.domElement.addEventListener('webglcontextlost',e=>e.preventDefault());
  }
  controls(){
    const e=this.r.domElement;e.style.touchAction='pan-y';let p=null;
    e.addEventListener('pointerdown',v=>{p=[v.clientX,v.clientY];this.drag=true;this.vel=0;e.setPointerCapture(v.pointerId)});
    e.addEventListener('pointermove',v=>{if(!p)return;const d=(v.clientX-p[0])*.01;this.yaw+=d;this.vel=d;if(v.pointerType==='mouse')this.pitch=clamp(this.pitch+(v.clientY-p[1])*.004,-.12,.7);p=[v.clientX,v.clientY]});
    const up=()=>{p=null;this.drag=false};e.addEventListener('pointerup',up);e.addEventListener('pointercancel',up);
  }
  size(){const w=this.box.clientWidth,h=this.box.clientHeight;if(!w||!h)return;this.r.setSize(w,h);this.cam.aspect=w/h;this.cam.updateProjectionMatrix();if(this.cur)this.draw()}
  // Change the measurements (m) and the design (d)
  set(m,d){
    const LM=limits(d.sex);this.to={...m};for(const k in LM)this.to[k]=clamp(+m[k]||LM[k][0],...LM[k]);
    const first=!this.cur||!this.d||this.d.type!==d.type||this.d.sex!==d.sex;this.d={...d};if(first)this.cur={...this.to};
    const key=JSON.stringify(this.d);if(first||key!==this.key)this.paintNow=true;this.key=key;this.dirty=true;this.loop();
  }
  mesh(key,mat,nu,nv,f,o={}){
    let q=this.parts[key];
    if(!q||q.nu!==nu||q.nv!==nv){
      if(q){this.g.remove(q.mesh);q.mesh.geometry.dispose()}
      const n=(nu+1)*(nv+1),g=new T.BufferGeometry(),ix=[];
      g.setAttribute('position',new T.BufferAttribute(new Float32Array(n*3),3));g.setAttribute('uv',new T.BufferAttribute(new Float32Array(n*2),2));g.setAttribute('uv1',new T.BufferAttribute(new Float32Array(n*2),2));g.setAttribute('loose',new T.BufferAttribute(new Float32Array(n),1));
      for(let j=0;j<nv;j++)for(let i=0;i<nu;i++){const a=j*(nu+1)+i,c=a+nu+1;ix.push(a,a+1,c,a+1,c+1,c)}g.setIndex(ix);
      q=this.parts[key]={mesh:new T.Mesh(g,mat),nu,nv};q.mesh.castShadow=q.mesh.receiveShadow=true;q.mesh.frustumCulled=false;this.g.add(q.mesh);
    }
    const g=q.mesh.geometry,P=g.attributes.position.array,U=g.attributes.uv.array,L=g.attributes.loose.array,V=g.attributes.uv1.array;let i=0;
    for(let v=0;v<=nv;v++)for(let u=0;u<=nu;u++,i++){const p=f(u/nu,v/nv);P[i*3]=p[0];P[i*3+1]=p[1];P[i*3+2]=p[2];const t=o.uv?o.uv(p,u/nu,v/nv):[u/nu,1-v/nv];U[i*2]=t[0];U[i*2+1]=t[1];V[i*2]=o.closed?Math.round((o.girth||48)/16)*16*u/nu:p[0];V[i*2+1]=p[1];L[i]=o.loose?o.loose(p,v/nv):0}
    g.attributes.position.needsUpdate=g.attributes.uv.needsUpdate=g.attributes.uv1.needsUpdate=g.attributes.loose.needsUpdate=true;g.computeVertexNormals();
    if(o.closed){const N=g.attributes.normal;for(let v=0;v<=nv;v++){const a=v*(nu+1),b=a+nu,x=N.getX(a)+N.getX(b),y=N.getY(a)+N.getY(b),z=N.getZ(a)+N.getZ(b),l=Math.hypot(x,y,z)||1;N.setXYZ(a,x/l,y/l,z/l);N.setXYZ(b,x/l,y/l,z/l)}}
    q.mesh.material=mat;q.mesh.visible=true;q.used=true;q.off=o.off||[0,0,0];q.label=o.label;return q.mesh;
  }
  blob(key,mat,x,y,z,a,b,c,rz=0,flat){const co=Math.cos(rz),si=Math.sin(rz);return this.mesh(key,mat,20,14,(u,v)=>{const t=u*2*PI,p=v*PI,X=a*Math.sin(p)*Math.cos(t),Y=b*Math.cos(p),Z=c*Math.sin(p)*Math.sin(t);return[x+X*co-Y*si,Math.max(flat??-1e9,y+X*si+Y*co),z+Z]},{closed:true})}
  build(){
    // A child is built at adult height with a child's proportions, then shrunk,
    // so hands, feet, collars and seams all come out at the right scale.
    const d=this.d,child=d.sex==='boy'||d.sex==='girl',sc=child?172/this.cur.height:1,m={};for(const k in this.cur)m[k]=this.cur[k]*sc;this.g.scale.setScalar(1/sc);this.floor.scale.setScalar(1/sc);
    const H=m.height,ty=d.type,women=d.sex==='women',fem=women||d.sex==='girl',ag=ty==='agbada',hf=child?clamp(.134+(168-this.cur.height)*.00062,.138,.182):women?.131:.134,hh=H*hf;
    for(const k in this.parts)this.parts[k].used=false;
    const yN=H*(.972-hf),yS=yN-H*.02,yC=yS-H*(child?.085:.093),yW=H*(child?.6:.62),yH=H*(child?.505:.52),sh=m.shoulder/2,nk=m.neck/(2*PI),k=clamp(m.chest/98,.75,1.35);
    const e={agbada:[7,9,6],kaftan:[8,11,7],suit:[9,9,7],shirt:[9,11,11],dress:[4,4,6]}[ty];
    const loose=ty==='kaftan'||ag;
    const c0=m.chest+e[0],w0=loose?Math.max(m.waist+e[1],c0*.92):ty==='shirt'?Math.max(m.waist+e[1],c0*.86):m.waist+e[1],h0=Math.max(m.hip+e[2],loose?w0:0);
    const C=axes(c0,.72),Wa=axes(w0,.76),Hi=axes(h0,.76),belly=clamp((m.waist/m.chest-.84)*14,0,5),bust=women?1.6:0;
    const len=ag?Math.min(m.top,H*.5):m.top,hem=Math.max(8,yS-len),fl=ty==='dress'?1.75:loose?1.06:1.01;
    const pts=[[yN+1.5,nk+.9,nk+.9,-.6],[yN-.6,nk+2.6,nk+1.9,-.6],[yS+.6,sh*.78,C[1]*.68,-.4],[yS-3,sh*.96,C[1]*.86,0],[yS-8,sh*.99,C[1]*.95,.2],[yC,C[0]+.6,C[1],.4+bust],[yW,Wa[0],Wa[1],belly],[yH,Hi[0],Hi[1],belly*.3]];
    if(hem<yH-4)pts.push([hem,Hi[0]*fl,Hi[1]*fl,0]);
    const prof=curve(pts),wide=smooth(ty==='dress'?1:0,0,1);
    const at=(th,y,grow=0)=>{const p=prof(y),low=smooth(yW-y,0,45),f=(wide*2.6+.35)*low*Math.cos(th*(wide?18:14)+.6);return[(p[0]+grow+f)*pow(Math.cos(th),.92),y,p[2]+(p[1]+grow+f)*pow(Math.sin(th),.92)]};
    const top=yN+1.5,half=Math.max(sh,Hi[0]*fl,C[0],Wa[0])+4;this.gt={top,hem,half,k,waist:yW};
    const planar=q=>p=>[p[0]/(2*q.half)+.5,(p[1]-q.hem)/(q.top-q.hem)];
    const lt=(p)=>smooth(yW-p[1],0,60)*(ty==='dress'?1:.35);
    const nm=ty==='suit'?'Jacket':ty==='dress'?'Dress':ty==='shirt'?'Shirt':'Kaftan';
    for(const[n,a,z]of[['front',0,1],['back',PI,-1]])this.mesh(n,z>0?this.m.top:this.m.cloth,56,72,(u,v)=>at(a+u*PI,mix(top,hem,v)),{uv:planar(this.gt),loose:lt,off:[0,0,z*(ag?34:42)],label:nm+' '+n});
    // arms and sleeves
    const ang=ag?.33:.17,arm=m.sleeve,ar=m.chest*.32/(2*PI),lenS=d.sleeve==='short'?.44:.985;
    const hs=women?.88:1;
    for(const s of[1,-1]){
      const B=[sh-1.6,yS-9],D=[Math.sin(ang),-Math.cos(ang)],P=(t,z)=>new T.Vector3(s*(B[0]+D[0]*t),B[1]+D[1]*t,z);
      const path=new T.CatmullRomCurve3([new T.Vector3(s*(sh-8),yS-8.4,0),P(0,0),P(arm*.27,-.6),P(arm*.54,-.8),P(arm*.78,1.6),P(arm-3,4.6)]),z=new T.Vector3(0,0,1),pt=new T.Vector3(),tg=new T.Vector3(),n1=new T.Vector3(),n2=new T.Vector3();
      const tube=(rad,sq=1)=>(u,v,t0=0,t1=1)=>{const t=mix(t0,t1,v);path.getPoint(t,pt);path.getTangent(t,tg);n1.crossVectors(z,tg).normalize();n2.crossVectors(tg,n1);const r=rad(t),th=u*2*PI,a=r*Math.cos(th),b=r*sq*Math.sin(th);return[pt.x+n1.x*a+n2.x*b,pt.y+n1.y*a+n2.y*b,pt.z+n1.z*a+n2.z*b]};
      const skin=tube(t=>mix(ar,2.7,smooth(t,.25,1)));this.mesh('arm'+s,this.m.skin,20,24,(u,v)=>skin(u,v,.1,1),{closed:true});
      const end=ty==='dress'?ar+3.6:ty==='shirt'?4.1:ty==='suit'?5.6:5.2,sr=curve([[0,ar+1.3],[.2,ar+2],[.5,mix(ar+2.4,d.sleeve==='short'?ar+3.4:end+1,.5)],[1,d.sleeve==='short'?ar+3.4:end]]),sl=tube(t=>sr(t)[0]);
      this.mesh('sleeve'+s,this.m.cloth,28,40,(u,v)=>{const w=.22*Math.sin(v*34+u*9)*smooth(v,.35,.6)*(1-smooth(v,.9,1)),p=sl(u,v,0,lenS);p[2]+=w;p[1]+=w;return p},{closed:true,off:[s*30,0,0],label:s<0?'Sleeve':0});
      if(d.sleeve!=='short'&&ty!=='shirt'){const cu=tube(()=>end+.25);this.mesh('cuff'+s,this.m.collar,28,3,(u,v)=>cu(u,v,lenS-.035,lenS),{closed:true,off:[s*30,0,0]})}
      const w=path.getPoint(1),dv=path.getTangent(1);const hx=w.x+dv.x*5.6,hy=w.y+dv.y*5.6;
      this.blob('hand'+s,this.m.skin,hx,hy,w.z+1.5,2.2*hs,8.6*hs,4*hs,s*ang);this.blob('thumb'+s,this.m.skin,w.x+dv.x*4,w.y+dv.y*4,w.z+5.2*hs,1.3*hs,4.2*hs,1.4*hs,s*ang);
      // legs, trousers, shoes
      const lx=s*Math.max(m.hip/(2*PI)*.56,7.4),th=m.hip*.57/(2*PI),wy=yW-3,cr=H*.465;
      const leg=curve([[4,3.4,3.6],[H*.16,4.8,5.4],[H*.27,5.2,5.4],[cr,th*.92,th*.95]]);
      if(ty==='dress')this.mesh('leg'+s,this.m.skin,20,24,(u,v)=>{const y=mix(cr,4,v),p=leg(y),a=u*2*PI;return[lx+p[0]*Math.cos(a),y,p[1]*Math.sin(a)]},{closed:true});
      else{const hm=clamp(wy-m.trouser,1.5,cr-10),tr=curve([[hm,8.6,9.4],[H*.27,8.8,9.2],[cr-2,th+.7,th+1.6],[yH,th*.92,Hi[1]*.8]]);
        this.mesh('leg'+s,this.m.trouser,26,40,(u,v)=>{const y=mix(this.apartTo?yH:Math.min(yH,hem+10),hm,v),p=tr(y),a=u*2*PI,f=.25*Math.sin(y*.5+a*3)*(1-smooth(y,hm,hm+30));return[lx+(p[0]+f)*Math.cos(a),y,(p[1]+f)*Math.sin(a)]},{closed:true,off:[s*8,-0,0],label:s>0?'Trousers':0})}
      this.blob('shoe'+s,this.m.shoe,lx,2.6,5.5,4.7,4.4,13.5,0,0);
    }
    if(ty!=='dress'){const hp=axes(m.hip+1,.74),wp=axes(m.waist+1,.76),q=curve([[H*.455,hp[0]*.9,hp[1]*.8],[yH,hp[0],hp[1]],[yW-3,wp[0],wp[1]]]);this.mesh('seat',this.m.trouser,36,18,(u,v)=>{const p=q(mix(yW-3,H*.455,v)),a=u*2*PI;return[p[0]*Math.cos(a),mix(yW-3,H*.455,v),p[1]*Math.sin(a)]},{closed:true})}
    // a tailor's form, only seen when the outfit is taken apart
    const bw=axes(m.waist,.76),bc=axes(m.chest-2,.7),bq=curve([[yW-5,bw[0]*1.02,bw[1]*1.02],[yW,bw[0]*.97,bw[1]*.97],[yC,bc[0],bc[1]],[yS-7,sh*.88,bc[1]*.85],[yS-1,sh*.7,bc[1]*.6],[yN,nk+1,nk+1]]);
    this.mesh('form',this.m.form,36,30,(u,v)=>{const y=mix(yN,yW-5,v),p=bq(y),a=u*2*PI;return[p[0]*Math.cos(a),y,p[1]*Math.sin(a)]},{closed:true});
    // collar and neck
    const chin=H-hh;
    this.mesh('neck',this.m.skin,24,8,(u,v)=>{const a=u*2*PI,r=mix(Math.min(nk*.86,hh*.27),nk*.98,smooth(v,.1,1));return[r*Math.cos(a),mix(chin+5,yN-3,v),mix(-2.2,-.8,v)+r*Math.sin(a)]},{closed:true});
    const ch=ty==='suit'||ty==='shirt'?4.2:1.3;
    this.mesh('collar',this.m.collar,40,6,(u,v)=>{const a=u*2*PI+PI/2,fr=Math.max(0,Math.sin(a)),dip=ch>2?1.6*fr**8:0,r=nk+1+(ch>2?v*.9:.25*Math.sin(v*PI));return[r*Math.cos(a),yN+.6+(1-v)*ch-dip,-.6+r*Math.sin(a)]},{closed:true,off:[0,14,0]});
    // robe of the agbada: long at the front and back, short over the arms
    if(ag){
      const rh=Math.max(10,yS-m.top),sd=yS-arm*.8,R=sh+arm*.8*Math.sin(ang)+8.5,dp=Math.max(C[1],Wa[1]+belly,Hi[1]);this.gr={top:yN+1.9,hem:rh,half:R+5,k:k*1.02,waist:yW};
      const rp=curve([[yN+1.9,nk+1.5,nk+1.6],[yN-.4,nk+4,nk+3],[yS+1.8,sh*.82,C[1]*.78+1.2],[yS-2,sh+.8,C[1]+1.6],[yS-9,sh+4.6,C[1]+2.6],[yC-4,mix(sh,R,.6),dp+3],[mix(yC,sd,.55),mix(sh,R,.88),dp+3.6],[sd,R,dp+4.5],[rh,R*.95,dp+7]]);
      for(const[n,a,z]of[['robeFront',0,1],['robeBack',PI,-1]])this.mesh(n,z>0?this.m.robe:this.m.robeBack,96,80,(u,v)=>{
        const th=a+u*PI,co=Math.cos(th),y=mix(yN+1.9,mix(rh,sd,smooth(Math.abs(co),.72,.99)),v),p=rp(y),low=smooth(yS-y,4,70),side=smooth(Math.abs(p[0]*co),11*k,26*k),bend=(yS-y)*.012*Math.sign(co),f=low*(.4+side)*(1.9*Math.cos(th*13+z+bend)+1.15*Math.cos(th*23+1.3-bend)+.55*Math.cos(th*41+bend*2));
        return[p[0]*pow(co,.95)+f*.35*co,y,(z>0?belly*.5*low:0)+(p[1]+f)*pow(Math.sin(th),.8)]},{uv:planar(this.gr),loose:p=>smooth(yS-p[1],10,90),off:[0,0,z*82],label:z>0?'Robe front':'Robe back'});
    }
    // head
    const hr=hh*(child?.36:women?.325:.335),hd=hh*(child?.44:.43),cy=H,jw=child?.93:women?.9:1,hx=curve([[0,.02,.02,-.4],[.05,.46,.46,-.5],[.16,.8,.82,-.5],[.32,.98,1,-.4],[.5,1,.99,0],[.66,.93,.9,.6],[.8,.78*jw,.78,1.4],[.91,.55*jw,.6,2.2],[.975,.3,.36,2.6],[1,.02,.02,2.6]]);
    const G=(a,b)=>Math.exp(-a*a-b*b);
    const head=(th,t,g=0)=>{const p=hx(t),x=(hr*p[0]+g)*Math.cos(th),s=Math.sin(th);let z=p[2]+(hd*p[1]+g)*(s>0?s*.9:s);
      if(s>0){const X=x/hr;z+=hh*((child?.055:women?.072:.085)*G(X/.17,(t-.63)/.055)+.045*G(X/.12,(t-.52)/.09)-.028*G((Math.abs(X)-.42)/.2,(t-.49)/.05)+.02*(fem?1.35:1)*G(X/.32,(t-.775)/.035)+.018*G(X/.3,(t-.92)/.05))}return[x,cy-t*hh,z]};
    this.gf={hr,hd,hx,fem};
    this.mesh('face',this.m.face,112,64,(u,v)=>head(u*2*PI,v),{closed:true});
    for(const s of[1,-1])if(!this.photo?.[s>0?'r':'l'])this.blob('ear'+s,this.m.skin,s*hr*1.0,cy-hh*.56,-.8,.8,hh*.13,1.7);
    if(d.head!=='none'){const cap=d.head==='cap',mat=cap?this.m.cap:this.m.hair;
      this.mesh('hat',mat,48,20,(u,v)=>{const th=u*2*PI,s=Math.sin(th);
        if(cap){const e=mix(.36,.2,smooth(s,-.6,.8)),b=head(th,.33,.75),yb=cy-e*hh,yt=cy+hh*.13;if(v<.35){const r=v/.35;return[b[0]*r*.95,yt+(1-r)*.8,-.4+(b[2]+.4)*r*.95]}const q=(v-.35)/.65;return[b[0]*mix(.95,1,q),mix(yt,yb,q),-.4+(b[2]+.4)*mix(.95,1,q)]}
        const e=mix(.74,.2,smooth(s,-.35,.55));return head(th,v*e,.55*(1-smooth(v,.93,1))+.05)},{closed:true,off:[0,cap?24:0,0],label:cap?'Cap':0});
      if(!cap&&fem)this.blob('bun',this.m.hair,0,cy-hh*.2,-hd*1.15,4.6,4.6,4.2)}
    // measuring tapes
    if(this.tape){const ring=(n,y,l)=>{const mx=at(0,y,1);this.mesh('tape'+n,this.m.tape,64,1,(u,v)=>at(u*2*PI,y+.55-v*1.1,.7),{});this.labels.push([l,new T.Vector3(mx[0],y,3)])};
      this.labels=[];ring('c',yC,['Chest','chest']);ring('w',yW,['Waist','waist']);if(hem<yH)ring('h',yH,['Hip','hip']);
      this.mesh('tapes',this.m.tape,30,1,(u,v)=>{const x=mix(-sh,sh,u),y=yS-3.5;return[x,y+v*1.1,prof(y)[1]*Math.sqrt(Math.max(0,1-(x/(sh+1))**2))+1.2]},{});this.labels.push([['Shoulder','shoulder'],new T.Vector3(-sh,yS-3,2)]);
      const lx=-(half+(ag?0:14)),ye=yS-m.top;this.mesh('tapel',this.m.tape,1,1,(u,v)=>[lx+u*1.1,mix(yS,Math.max(ye,3),v),0],{});this.labels.push([['Length','top'],new T.Vector3(lx,(yS+ye)/2,0)]);
    }
    for(const k in this.parts)if(!this.parts[k].used)this.parts[k].mesh.visible=false;
  }
  colour(){
    const d=this.d,M=this.m,dark=new T.Color(d.fabric);M.cloth.color.set(d.fabric);M.robeBack.color.set(d.fabric);M.trouser.color.set(d.trousers||(d.type==='shirt'?'#23252b':d.fabric));
    M.collar.color.set(d.type==='suit'?'#f4f2ef':d.type==='shirt'?d.fabric:d.layout==='plain'?d.fabric:d.trim);M.cap.color.copy(dark).multiplyScalar(.92);M.skin.color.set(d.skin);
    const cl=clothMaps(d.cloth||'cotton');for(const m of this.cloths){const own=m===M.top||m===M.robe;if(m.bumpMap!==cl.map){m.bumpMap=cl.map;m.needsUpdate=true}m.bumpScale=cl.bump*3;m.sheen=cl.sheen;m.sheenColor=new T.Color(d.fabric).lerp(new T.Color('#fff'),.45);if(!own){m.roughness=cl.rough;const sh=cl.gloss?cl.shine:null;if(m.roughnessMap!==sh){m.roughnessMap=sh;m.needsUpdate=true}}}
    const g=Math.round(cl.rough*255).toString(16).padStart(2,'0'),metal=/^#(e2c07f|8a6444|c9ced4|c08f33)$/i.test(d.thread),gd={...d,fabric:'#00'+g+'00',trim:'#00'+g+'00',yoke:d.yoke&&'#00'+g+'00',stripe:'#00'+g+'00',edge:'#00'+g+'00',thread:metal?'#005c90':'#007800'};
    const top=d.type==='agbada'?{layout:'plain'}:{};paint(this.tx.top.image,this.gt,{...d,...top},false);this.tx.top.needsUpdate=true;
    if(d.type==='suit'||d.type==='shirt'){const c=this.tx.topShine.image.getContext('2d');c.setTransform(1,0,0,1,0,0);c.fillStyle='#00'+g+'00';c.fillRect(0,0,1024,1024)}else paint(this.tx.topShine.image,this.gt,{...gd,...top},false);this.tx.topShine.needsUpdate=true;
    if(d.type==='agbada'){paint(this.tx.robe.image,this.gr,d,true);this.tx.robe.needsUpdate=true;paint(this.tx.robeShine.image,this.gr,gd,true);this.tx.robeShine.needsUpdate=true}
    this.paintFace(d);
    this.tx.face.needsUpdate=true;
  }
  takeApart(on){this.apartTo=on?1:0;this.dirty=true;this.loop()}
  showTape(on){this.tape=on;this.dirty=true;this.loop()}
  // Pictures of the front (f) and both sides (l, r), each 960 x 1200 with the head in the guide
  setPhoto(p){this.photo=p;this.dirty=true;this.paintNow=true;this.loop()}
  step(dt){
    this.t+=dt;this.time.value=this.t;const q=1-Math.exp(-dt*7);
    if(this.dirty){let far=0;for(const k in this.to){if(typeof this.to[k]!=='number')continue;const v=this.to[k]-this.cur[k];far=Math.max(far,Math.abs(v));this.cur[k]=Math.abs(v)<.06?this.to[k]:this.cur[k]+v*q}this.build();if(far<.06)this.dirty=false;if(!this.dirty)this.paintNow=true}
    if(this.paintNow){this.colour();this.paintNow=false}
    this.apart+=(this.apartTo-this.apart)*q;this.focus+=(this.focusTo-this.focus)*q;this.near+=(this.nearTo-this.near)*q;
    if(!this.drag){if(this.spin)this.yaw+=dt*.32;else if(this.vel){this.yaw+=this.vel;this.vel*=.92;if(Math.abs(this.vel)<.0005)this.vel=0}}
  }
  draw(){
    const a=this.apart;for(const k in this.parts){const p=this.parts[k];p.mesh.position.set(p.off[0]*a,p.off[1]*a,p.off[2]*a)}
    if(this.parts.form)this.parts.form.mesh.visible=a>.04;
    const see=this.tape&&this.d?.type==='agbada';this.m.robe.transparent=this.m.robeBack.transparent=see;this.m.robe.opacity=this.m.robeBack.opacity=see?.28:1;this.m.robe.depthWrite=this.m.robeBack.depthWrite=!see;
    this.g.rotation.y=this.yaw;this.g.updateMatrixWorld();const kid=/boy|girl/.test(this.d.sex),H=this.cur.height,A=this.cam.aspect,tan=Math.tan(13*PI/180);
    const hF=mix(this.o.frame||(kid?H*1.3:212),300*Math.max(1,.8/A)*(kid?H/172:1),a),wF=mix(this.d.type==='agbada'?148*(kid?H/172:1):118*(kid?H/172:1),235*(kid?H/172:1),a),dist=mix(Math.max(hF/2/tan,wF/2/tan/A),(kid?70:92)+H*.05,this.focus),y=mix(this.o.mid??(kid?H*.57:98-a*2),H*.91,this.focus);
    const D=mix(dist,kid?70:92,this.near),Y=mix(y,H*.725,this.near);
    this.cam.position.set(0,Y+Math.sin(this.pitch)*D,Math.cos(this.pitch)*D);this.cam.lookAt(0,Y,0);this.r.render(this.s,this.cam);this.o.onDraw?.(this);
  }
  where(v){const p=v.clone();this.g.localToWorld(p);p.project(this.cam);return[(p.x+1)/2*this.box.clientWidth,(1-p.y)/2*this.box.clientHeight]}
  pieces(){return Object.values(this.parts).filter(p=>p.mesh.visible&&p.label).map(p=>{const b=p.mesh.geometry;b.computeBoundingBox();const c=b.boundingBox.getCenter(new T.Vector3()).add(p.mesh.position);if(!/Trousers|Sleeve|Cap/.test(p.label))c.y=b.boundingBox.min.y+8;return[p.label,this.where(c)]})}
  // On a slow phone, drop to a simpler picture so it keeps moving
  slow(dt){this.fr=(this.fr||0)+1;this.ft=(this.ft||0)+dt;if(this.fr<25)return;const a=this.ft/this.fr;this.fr=this.ft=0;const p=this.r.getPixelRatio();if(a>.045){if(p>1){this.r.setPixelRatio(Math.max(1,p-.5));this.size()}else if(this.r.shadowMap.enabled){this.r.shadowMap.enabled=false;this.s.traverse(o=>{if(o.material)o.material.needsUpdate=true})}}}
  loop(){if(this.raf||!this.cur)return;let last=performance.now();const f=n=>{this.raf=0;if(!this.seen||document.hidden)return;const dt=Math.min(.1,(n-last)/1000);last=n;this.slow(dt);this.step(dt);this.draw();this.raf=requestAnimationFrame(f)};this.raf=requestAnimationFrame(f);if(!this.vis){this.vis=true;document.addEventListener('visibilitychange',()=>document.hidden||this.loop())}}
  // Wraps the face pictures around the head. Each point takes its colour from the picture that saw it best.
  paintFace(d){
    const cv=this.tx.face.image,c=cv.getContext('2d'),W=cv.width,H=cv.height,{hr,hd,hx,fem}=this.gf,p=this.photo;c.fillStyle=d.skin;c.fillRect(0,0,W,H);
    if(!p?.f){c.fillStyle=fem?'#7a1f2a55':'#5a101022';c.beginPath();c.ellipse(W*.25,H*.778,W*.03,H*.016,0,0,7);c.fill();c.fillStyle='#0000001c';for(const s of[-1,1]){c.beginPath();c.ellipse(W*(.25+s*.062),H*.49,W*.026,H*.016,0,0,7);c.fill()}return}
    const read=q=>q&&q.getContext('2d',{willReadFrequently:true}).getImageData(0,0,960,1200).data,F=read(p.f),L=read(p.l),R=read(p.r),out=c.getImageData(0,0,W,H),O=out.data,sk=[O[0],O[1],O[2]],t3=[0,0,0];
    const px=(I,x,y,o)=>{x=clamp(x,0,958);y=clamp(y,0,1198);const X=x|0,Y=y|0,a=x-X,b=y-Y,i=(Y*960+X)*4;for(let j=0;j<3;j++)o[j]=(I[i+j]*(1-a)+I[i+4+j]*a)*(1-b)+(I[i+3840+j]*(1-a)+I[i+3844+j]*a)*b};
    const zMid=.02*hd,zHalf=1.075*hd,yy=t=>216+(t-.12)/.88*708,fx=x=>480+x/hr*270,sx=(z,s)=>480-s*(z-zMid)/zHalf*373;
    // match the light in the side pictures to the front one, on the cheek both can see
    const gain=(I,s)=>{const g=[1,1,1];if(!I)return g;const a=[0,0,0],b=[0,0,0];for(let t=.55;t<.72;t+=.02)for(let q=.75;q<.95;q+=.04){const r=hx(t),th=PI/2-s*q,x=hr*r[0]*Math.cos(th),z=r[2]+hd*r[1]*.9*Math.sin(th);px(F,fx(x),yy(t),t3);t3.forEach((v,j)=>a[j]+=v);px(I,sx(z,s),yy(t),t3);t3.forEach((v,j)=>b[j]+=v)}return g.map((_,j)=>clamp(a[j]/(b[j]||1),.6,1.7))};
    const gl=gain(L,-1),gr=gain(R,1);
    for(let j=0;j<H;j++){const t=j/(H-1),r=hx(t),y=yy(t),edge=smooth(t,.1,.17)*(1-smooth(t,.965,1));
      for(let i=0;i<W;i++){const th=i/(W-1)*2*PI,co=Math.cos(th),si=Math.sin(th),x=hr*r[0]*co,z=r[2]+hd*r[1]*(si>0?si*.9:si),s=co>0?1:-1,I=s>0?R:L,g=s>0?gr:gl,k=(j*W+i)*4;
        const wf=I?smooth(si,.42,.78):smooth(si,.2,.5),ws=I?(1-wf)*smooth(si,-.62,-.3)*(1-smooth(t,.8,.88)):0;let o0=0,o1=0,o2=0;
        if(wf>0){px(F,fx(x),y,t3);o0+=t3[0]*wf;o1+=t3[1]*wf;o2+=t3[2]*wf}
        if(ws>0){px(I,sx(z,s),y,t3);o0+=t3[0]*g[0]*ws;o1+=t3[1]*g[1]*ws;o2+=t3[2]*g[2]*ws}
        const w=wf+ws;O[k]=mix(sk[0],o0+sk[0]*(1-w),edge);O[k+1]=mix(sk[1],o1+sk[1]*(1-w),edge);O[k+2]=mix(sk[2],o2+sk[2]*(1-w),edge)}}
    c.putImageData(out,0,0);
  }
  // A small picture of the outfit from the shoulders down. The face is left out on purpose.
  thumb(){const k=['apart','focus','near','yaw','tape'],o=k.map(n=>this[n]);this.apart=this.focus=this.near=0;this.yaw=-.3;const c=this.picture(['#f3e6e1','#d9bdb3'],600,750);k.forEach((n,i)=>this[n]=o[i]);this.draw();
    const v=new T.Vector3(0,this.cur.height*.845,0),y=(()=>{const a=this.cam.aspect;this.cam.aspect=.8;this.cam.updateProjectionMatrix();const f=this.focus,n=this.near,ap=this.apart;this.focus=this.near=this.apart=0;this.draw();v.project(this.cam);this.focus=f;this.near=n;this.apart=ap;this.cam.aspect=a;this.cam.updateProjectionMatrix();this.draw();return(1-v.y)/2*750})();
    const q=document.createElement('canvas');q.width=200;q.height=230;const h=Math.min(750-y,400),w=h*200/230;q.getContext('2d').drawImage(c,300-w/2,y,w,h,0,0,200,230);return q.toDataURL('image/jpeg',.8)}
  // A still picture, for saving
  picture(bg,w=1080,h=1350){const s=[this.box.clientWidth,this.box.clientHeight],pr=this.r.getPixelRatio();this.r.setPixelRatio(1);this.r.setSize(w,h,false);this.cam.aspect=w/h;this.cam.updateProjectionMatrix();this.draw();
    const c=document.createElement('canvas');c.width=w;c.height=h;const x=c.getContext('2d');if(Array.isArray(bg)){const g=x.createRadialGradient(w*.5,h*.4,0,w*.5,h*.4,h*.75);g.addColorStop(0,bg[0]);g.addColorStop(1,bg[1]);x.fillStyle=g}else x.fillStyle=bg;x.fillRect(0,0,w,h);x.drawImage(this.r.domElement,0,0);this.r.setPixelRatio(pr);this.r.setSize(...s);this.cam.aspect=s[0]/s[1];this.cam.updateProjectionMatrix();this.draw();return c}
}
