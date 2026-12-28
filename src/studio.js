// The 3D fitting room. Every garment is made from maths, not a downloaded model,
// so it can be rebuilt at any size. All lengths are in centimetres.
import * as T from 'three';
import {RoomEnvironment} from 'three/examples/jsm/environments/RoomEnvironment.js';
const PI=Math.PI, clamp=(v,a,b)=>Math.min(b,Math.max(a,v)), mix=(a,b,t)=>a+(b-a)*t;
const smooth=(v,a,b)=>{const t=clamp((v-a)/(b-a),0,1);return t*t*(3-2*t)};
const pow=(c,e)=>Math.sign(c)*Math.abs(c)**e;

// A guess at every measurement from height and weight. Kofi confirms the real ones.
export function estimate(h,w,sex,type){
  const b=clamp(w/(h/100)**2,15,45), s=h/172, f=sex==='women';
  const r={neck:(f?18+.65*b:22+.7*b)*s,shoulder:h*(f?.236:.262)+(b-22)*.15,chest:(f?48+1.9*b:52+1.9*b)*s,
    waist:(f?17+2.4*b:24+2.5*b)*s,hip:(f?56+1.9*b:55+1.8*b)*s,sleeve:h*.345,
    top:h*({agbada:.62,kaftan:.5,suit:.43,shirt:.43,dress:.62}[type]),trouser:h*.59};
  for(const k in r)r[k]=Math.round(r[k]*2)/2;
  return r;
}
export const LIMITS={height:[130,215],weight:[35,180],neck:[28,60],shoulder:[30,65],chest:[65,160],waist:[50,165],hip:[65,165],sleeve:[40,80],top:[50,150],trouser:[60,130]};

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
  circles(c,w,h){const r=w/4;c.lineWidth=.2;for(let y=0;y<=h+r;y+=r)for(let x=0;x<=w+r;x+=r){c.beginPath();c.arc(x,y,r,0,7);c.stroke();c.beginPath();c.arc(x,y,.4,0,7);c.fill()}},
  diamonds(c,w,h){const s=Math.max(w/Math.max(1,Math.round(w/6)),3);for(let y=0;y<h+s;y+=s*1.15)for(let x=s/2;x<w+s;x+=s){for(const[k,l]of[[.48,.3],[.32,.22],[.14,.5]]){c.lineWidth=l;c.beginPath();c.moveTo(x,y+s*(.55-k));c.lineTo(x+s*k,y+s*.55);c.lineTo(x,y+s*(.55+k));c.lineTo(x-s*k,y+s*.55);c.closePath();c.stroke()}}},
  floral(c,w,h){for(let y=2,j=0;y<h+5;y+=5.2,j++)for(let x=(j%2)*3.2;x<w+5;x+=6.4){c.save();c.translate(x,y);c.rotate(j+x);for(let i=0;i<5;i++){c.rotate(2*PI/5);c.beginPath();c.ellipse(0,1.45,.95,1.05,0,0,7);c.fill()}c.beginPath();c.moveTo(0,0);c.quadraticCurveTo(3,3,2,5.5);c.lineWidth=.3;c.stroke();c.restore()}},
  dots(c,w,h){for(let y=.6,j=0;y<h;y+=.9,j++)for(let x=j%2*.55+.4;x<w;x+=1.1){c.beginPath();c.arc(x,y,.17,0,7);c.fill()}}
};
function motif(c,name,x,y,w,h,bg,th){c.save();c.beginPath();c.rect(x,y,w,h);c.clip();c.fillStyle=bg;c.fillRect(x,y,w,h);c.translate(x,y);c.strokeStyle=c.fillStyle=th;(MOTIF[name]||(()=>{}))(c,w,h);c.restore()}
function paint(cv,g,d,robe){
  const c=cv.getContext('2d'),W=g.half*2,H=g.top-g.hem;c.setTransform(1,0,0,1,0,0);c.fillStyle=d.fabric;c.fillRect(0,0,cv.width,cv.height);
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

export class Viewer{
  constructor(box,o={}){
    this.box=box;this.o=o;this.parts={};this.apart=0;this.apartTo=0;this.yaw=o.yaw??-.35;this.pitch=.04;this.spin=o.spin??true;this.focus=0;this.focusTo=0;this.tape=false;this.cur=null;this.t=0;this.labels=[];
    const r=this.r=new T.WebGLRenderer({antialias:true,alpha:true,powerPreference:'low-power'});
    r.setPixelRatio(Math.min(devicePixelRatio,2));r.toneMapping=T.NeutralToneMapping;r.shadowMap.enabled=true;r.shadowMap.type=T.PCFSoftShadowMap;box.append(r.domElement);
    const s=this.s=new T.Scene();const pm=new T.PMREMGenerator(r);s.environment=pm.fromScene(new RoomEnvironment(),.04).texture;s.environmentIntensity=.42;
    this.cam=new T.PerspectiveCamera(26,1,10,3000);
    const sun=new T.DirectionalLight('#fff3e2',2.5);sun.position.set(-150,300,260);sun.target.position.set(0,90,0);sun.castShadow=true;sun.shadow.mapSize.set(1024,1024);
    Object.assign(sun.shadow.camera,{left:-150,right:150,top:150,bottom:-150,near:50,far:750});sun.shadow.bias=-.0008;sun.shadow.normalBias=1.2;s.add(sun,sun.target);
    const rim=new T.DirectionalLight('#ffd9b8',1.3);rim.position.set(220,190,-200);s.add(rim);
    this.g=new T.Group();s.add(this.g);
    const gc=document.createElement('canvas');gc.width=gc.height=128;const x=gc.getContext('2d'),gr=x.createRadialGradient(64,64,6,64,64,64);gr.addColorStop(0,'#0009');gr.addColorStop(1,'#0000');x.fillStyle=gr;x.fillRect(0,0,128,128);
    const fl=this.floor=new T.Mesh(new T.PlaneGeometry(130,100),new T.MeshBasicMaterial({map:new T.CanvasTexture(gc),transparent:true,depthWrite:false}));fl.rotation.x=-PI/2;fl.position.y=.2;s.add(fl);
    // weave
    const wc=document.createElement('canvas');wc.width=wc.height=32;const w=wc.getContext('2d');for(let i=0;i<8;i++)for(let j=0;j<8;j++){w.fillStyle=(i+j)%2?'#999':'#666';w.fillRect(i*4,j*4,4,4);w.fillStyle='#bbb';(i+j)%2?w.fillRect(i*4+1,j*4,1,4):w.fillRect(i*4,j*4+1,4,1)}
    this.weave=new T.CanvasTexture(wc);this.weave.wrapS=this.weave.wrapT=T.RepeatWrapping;this.weave.repeat.set(36,36);this.weave.anisotropy=4;
    this.time={value:0};this.sway={value:o.still?0:1};
    const cloth=(p={})=>{const m=new T.MeshPhysicalMaterial({roughness:.82,side:T.DoubleSide,bumpMap:this.weave,bumpScale:.35,sheen:.35,sheenRoughness:.6,...p});
      m.onBeforeCompile=q=>{q.uniforms.uT=this.time;q.uniforms.uS=this.sway;q.vertexShader='uniform float uT,uS;attribute float loose;\n'+q.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\nfloat ww=loose*uS;transformed.x+=ww*1.5*sin(uT*1.3+position.y*.045);transformed.z+=ww*1.8*sin(uT*1.7+position.x*.07+position.y*.03);')};return m};
    const tex=()=>{const c=document.createElement('canvas');c.width=c.height=o.small?1024:2048;const t=new T.CanvasTexture(c);t.colorSpace=T.SRGBColorSpace;t.anisotropy=8;return t};
    this.tx={top:tex(),robe:tex(),face:tex()};
    this.m={top:cloth({map:this.tx.top}),robe:cloth({map:this.tx.robe}),cloth:cloth(),robeBack:cloth(),trouser:cloth(),collar:cloth(),cap:cloth(),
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
    this.to={...m};for(const k in LIMITS)this.to[k]=clamp(+m[k]||LIMITS[k][0],...LIMITS[k]);
    const first=!this.cur||!this.d||this.d.type!==d.type||this.d.sex!==d.sex;this.d={...d};if(first)this.cur={...this.to};
    const key=JSON.stringify(this.d);if(first||key!==this.key)this.paintNow=true;this.key=key;this.dirty=true;this.loop();
  }
  mesh(key,mat,nu,nv,f,o={}){
    let q=this.parts[key];
    if(!q||q.nu!==nu||q.nv!==nv){
      if(q){this.g.remove(q.mesh);q.mesh.geometry.dispose()}
      const n=(nu+1)*(nv+1),g=new T.BufferGeometry(),ix=[];
      g.setAttribute('position',new T.BufferAttribute(new Float32Array(n*3),3));g.setAttribute('uv',new T.BufferAttribute(new Float32Array(n*2),2));g.setAttribute('loose',new T.BufferAttribute(new Float32Array(n),1));
      for(let j=0;j<nv;j++)for(let i=0;i<nu;i++){const a=j*(nu+1)+i,c=a+nu+1;ix.push(a,a+1,c,a+1,c+1,c)}g.setIndex(ix);
      q=this.parts[key]={mesh:new T.Mesh(g,mat),nu,nv};q.mesh.castShadow=q.mesh.receiveShadow=true;q.mesh.frustumCulled=false;this.g.add(q.mesh);
    }
    const g=q.mesh.geometry,P=g.attributes.position.array,U=g.attributes.uv.array,L=g.attributes.loose.array;let i=0;
    for(let v=0;v<=nv;v++)for(let u=0;u<=nu;u++,i++){const p=f(u/nu,v/nv);P[i*3]=p[0];P[i*3+1]=p[1];P[i*3+2]=p[2];const t=o.uv?o.uv(p,u/nu,v/nv):[u/nu,1-v/nv];U[i*2]=t[0];U[i*2+1]=t[1];L[i]=o.loose?o.loose(p,v/nv):0}
    g.attributes.position.needsUpdate=g.attributes.uv.needsUpdate=g.attributes.loose.needsUpdate=true;g.computeVertexNormals();
    if(o.closed){const N=g.attributes.normal;for(let v=0;v<=nv;v++){const a=v*(nu+1),b=a+nu,x=N.getX(a)+N.getX(b),y=N.getY(a)+N.getY(b),z=N.getZ(a)+N.getZ(b),l=Math.hypot(x,y,z)||1;N.setXYZ(a,x/l,y/l,z/l);N.setXYZ(b,x/l,y/l,z/l)}}
    q.mesh.material=mat;q.mesh.visible=true;q.used=true;q.off=o.off||[0,0,0];q.label=o.label;return q.mesh;
  }
  blob(key,mat,x,y,z,a,b,c,rz=0,flat){const co=Math.cos(rz),si=Math.sin(rz);return this.mesh(key,mat,20,14,(u,v)=>{const t=u*2*PI,p=v*PI,X=a*Math.sin(p)*Math.cos(t),Y=b*Math.cos(p),Z=c*Math.sin(p)*Math.sin(t);return[x+X*co-Y*si,Math.max(flat??-1e9,y+X*si+Y*co),z+Z]},{closed:true})}
  build(){
    const m=this.cur,d=this.d,H=m.height,ty=d.type,women=d.sex==='women',ag=ty==='agbada';
    for(const k in this.parts)this.parts[k].used=false;
    const yN=H*.838,yS=H*.818,yC=H*.725,yW=H*.62,yH=H*.52,sh=m.shoulder/2,nk=m.neck/(2*PI),k=clamp(m.chest/98,.75,1.35);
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
    const ang=ag?.42:.2,arm=m.sleeve,ar=m.chest*.32/(2*PI),lenS=d.sleeve==='short'?.44:.985;
    for(const s of[1,-1]){
      const B=[sh-1.6,yS-9],D=[Math.sin(ang),-Math.cos(ang)],P=(t,z)=>new T.Vector3(s*(B[0]+D[0]*t),B[1]+D[1]*t,z);
      const path=new T.CatmullRomCurve3([new T.Vector3(s*(sh-8),yS-8.4,0),P(0,0),P(arm*.27,-.6),P(arm*.54,-.8),P(arm*.78,1.6),P(arm-3,4.6)]),z=new T.Vector3(0,0,1),pt=new T.Vector3(),tg=new T.Vector3(),n1=new T.Vector3(),n2=new T.Vector3();
      const tube=(rad,sq=1)=>(u,v,t0=0,t1=1)=>{const t=mix(t0,t1,v);path.getPoint(t,pt);path.getTangent(t,tg);n1.crossVectors(z,tg).normalize();n2.crossVectors(tg,n1);const r=rad(t),th=u*2*PI,a=r*Math.cos(th),b=r*sq*Math.sin(th);return[pt.x+n1.x*a+n2.x*b,pt.y+n1.y*a+n2.y*b,pt.z+n1.z*a+n2.z*b]};
      const skin=tube(t=>mix(ar,2.7,smooth(t,.25,1)));this.mesh('arm'+s,this.m.skin,20,24,(u,v)=>skin(u,v,.1,1),{closed:true});
      const end=ty==='dress'?ar+3.6:ty==='shirt'?4.1:ty==='suit'?5.6:5.2,sr=curve([[0,ar+1.3],[.2,ar+2],[.5,mix(ar+2.4,d.sleeve==='short'?ar+3.4:end+1,.5)],[1,d.sleeve==='short'?ar+3.4:end]]),sl=tube(t=>sr(t)[0]);
      this.mesh('sleeve'+s,this.m.cloth,28,40,(u,v)=>{const w=.22*Math.sin(v*34+u*9)*smooth(v,.35,.6)*(1-smooth(v,.9,1)),p=sl(u,v,0,lenS);p[2]+=w;p[1]+=w;return p},{closed:true,off:[s*30,0,0],label:s<0?'Sleeve':0});
      if(d.sleeve!=='short'&&ty!=='shirt'){const cu=tube(()=>end+.25);this.mesh('cuff'+s,this.m.collar,28,3,(u,v)=>cu(u,v,lenS-.035,lenS),{closed:true,off:[s*30,0,0]})}
      const w=path.getPoint(1),dv=path.getTangent(1);const hx=w.x+dv.x*5.6,hy=w.y+dv.y*5.6;
      this.blob('hand'+s,this.m.skin,hx,hy,w.z+1.5,2.2,8.6,4,s*ang);this.blob('thumb'+s,this.m.skin,w.x+dv.x*4,w.y+dv.y*4,w.z+5.2,1.3,4.2,1.4,s*ang);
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
    const hh=H*.134,chin=H-hh;
    this.mesh('neck',this.m.skin,24,8,(u,v)=>{const a=u*2*PI,r=mix(Math.min(nk*.86,hh*.27),nk*.98,smooth(v,.1,1));return[r*Math.cos(a),mix(chin+5,yN-3,v),mix(-2.2,-.8,v)+r*Math.sin(a)]},{closed:true});
    const ch=ty==='suit'||ty==='shirt'?4.2:1.3;
    this.mesh('collar',this.m.collar,40,6,(u,v)=>{const a=u*2*PI+PI/2,fr=Math.max(0,Math.sin(a)),dip=ch>2?1.6*fr**8:0,r=nk+1+(ch>2?v*.9:.25*Math.sin(v*PI));return[r*Math.cos(a),yN+.6+(1-v)*ch-dip,-.6+r*Math.sin(a)]},{closed:true,off:[0,14,0]});
    // robe of the agbada: long at the front and back, short over the arms
    if(ag){
      const rh=Math.max(10,yS-m.top),sd=yS-arm*.8,R=sh+arm*.8*Math.sin(ang)+11,dp=Math.max(C[1],Wa[1]+belly,Hi[1]);this.gr={top:yN+1.9,hem:rh,half:R+5,k:k*1.02,waist:yW};
      const rp=curve([[yN+1.9,nk+1.5,nk+1.6],[yN-.4,nk+4,nk+3],[yS+1.8,sh*.82,C[1]*.78+1.2],[yS-2,sh+2,C[1]+1.6],[yS-9,sh+7.5,C[1]+3],[yC-4,mix(sh,R,.72),dp+4],[sd,R,dp+6],[rh,R*.93,dp+8.5]]);
      for(const[n,a,z]of[['robeFront',0,1],['robeBack',PI,-1]])this.mesh(n,z>0?this.m.robe:this.m.robeBack,96,80,(u,v)=>{
        const th=a+u*PI,co=Math.cos(th),y=mix(yN+1.9,mix(rh,sd,smooth(Math.abs(co),.72,.99)),v),p=rp(y),low=smooth(yS-y,4,70),side=smooth(Math.abs(p[0]*co),11*k,26*k),f=low*(.35+side)*(1.7*Math.cos(th*15+z)+1.1*Math.cos(th*26+1.3));
        return[p[0]*pow(co,.95)+f*.35*co,y,(z>0?belly*.5*low:0)+(p[1]+f)*pow(Math.sin(th),.8)]},{uv:planar(this.gr),loose:p=>smooth(yS-p[1],10,90),off:[0,0,z*82],label:z>0?'Robe front':'Robe back'});
    }
    // head
    const hr=hh*.335,hd=hh*.43,cy=H,hx=curve([[0,.02,.02,-.4],[.05,.46,.46,-.5],[.16,.8,.82,-.5],[.32,.98,1,-.4],[.5,1,.99,0],[.66,.93,.9,.6],[.8,.78,.78,1.4],[.91,.55,.6,2.2],[.975,.3,.36,2.6],[1,.02,.02,2.6]]);
    const G=(a,b)=>Math.exp(-a*a-b*b);
    const head=(th,t,g=0)=>{const p=hx(t),x=(hr*p[0]+g)*Math.cos(th),s=Math.sin(th);let z=p[2]+(hd*p[1]+g)*(s>0?s*.9:s);
      if(s>0){const X=x/hr;z+=hh*(.085*G(X/.17,(t-.63)/.055)+.045*G(X/.12,(t-.52)/.09)-.028*G((Math.abs(X)-.42)/.2,(t-.49)/.05)+.02*G(X/.32,(t-.775)/.035)+.018*G(X/.3,(t-.92)/.05))}return[x,cy-t*hh,z]};
    this.gf={hr,hh};
    this.mesh('faceF',this.m.face,56,56,(u,v)=>head(u*PI,v),{uv:p=>[p[0]/(2*hr*1.04)+.5,(p[1]-chin)/hh]});this.mesh('faceB',this.m.skin,32,32,(u,v)=>head(PI+u*PI,v));
    for(const s of[1,-1])this.blob('ear'+s,this.m.skin,s*hr*1.0,cy-hh*.56,-.8,.8,hh*.13,1.7);
    if(d.head!=='none'){const cap=d.head==='cap',mat=cap?this.m.cap:this.m.hair;
      this.mesh('hat',mat,48,20,(u,v)=>{const th=u*2*PI,s=Math.sin(th);
        if(cap){const e=mix(.36,.2,smooth(s,-.6,.8)),b=head(th,.33,.75),yb=cy-e*hh,yt=cy+hh*.13;if(v<.35){const r=v/.35;return[b[0]*r*.95,yt+(1-r)*.8,-.4+(b[2]+.4)*r*.95]}const q=(v-.35)/.65;return[b[0]*mix(.95,1,q),mix(yt,yb,q),-.4+(b[2]+.4)*mix(.95,1,q)]}
        const e=mix(.74,.2,smooth(s,-.35,.55));return head(th,v*e,.55*(1-smooth(v,.93,1))+.05)},{closed:true,off:[0,cap?24:0,0],label:cap?'Cap':0});
      if(!cap&&women)this.blob('bun',this.m.hair,0,cy-hh*.2,-hd*1.15,4.6,4.6,4.2)}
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
    paint(this.tx.top.image,this.gt,d.type==='agbada'?{...d,layout:'plain'}:d,false);this.tx.top.needsUpdate=true;
    if(d.type==='agbada'){paint(this.tx.robe.image,this.gr,d,true);this.tx.robe.needsUpdate=true}
    // face: the photo is feathered into the skin colour
    const cv=this.tx.face.image,c=cv.getContext('2d'),S=cv.width;c.fillStyle=d.skin;c.fillRect(0,0,S,S);
    if(this.photo){const o=document.createElement('canvas');o.width=o.height=S;const q=o.getContext('2d');q.drawImage(this.photo,S*.03,S*.13,S*.94,S*.88);q.globalCompositeOperation='destination-in';q.setTransform(S*.47,0,0,S*.45,S/2,S*.565);const g=q.createRadialGradient(0,0,.72,0,0,1);g.addColorStop(0,'#000');g.addColorStop(1,'#0000');q.fillStyle=g;q.fillRect(-2,-2,4,4);c.drawImage(o,0,0)}
    else{c.fillStyle='#0000001c';for(const s of[-1,1]){c.beginPath();c.ellipse(S*(.5+s*.19),S*.5,S*.085,S*.02,0,0,7);c.fill()}c.fillStyle='#5a10101f';c.beginPath();c.ellipse(S*.5,S*.775,S*.13,S*.018,0,0,7);c.fill()}
    this.tx.face.needsUpdate=true;
  }
  takeApart(on){this.apartTo=on?1:0;this.dirty=true;this.loop()}
  showTape(on){this.tape=on;this.dirty=true;this.loop()}
  setPhoto(cv){this.photo=cv;this.paintNow=true;this.loop()}
  step(dt){
    this.t+=dt;this.time.value=this.t;const q=1-Math.exp(-dt*7);
    if(this.dirty){let far=0;for(const k in this.to){if(typeof this.to[k]!=='number')continue;const v=this.to[k]-this.cur[k];far=Math.max(far,Math.abs(v));this.cur[k]=Math.abs(v)<.06?this.to[k]:this.cur[k]+v*q}this.build();if(far<.06)this.dirty=false;if(!this.dirty)this.paintNow=true}
    if(this.paintNow){this.colour();this.paintNow=false}
    this.apart+=(this.apartTo-this.apart)*q;this.focus+=(this.focusTo-this.focus)*q;
    if(!this.drag){if(this.spin)this.yaw+=dt*.32;else if(this.vel){this.yaw+=this.vel;this.vel*=.92;if(Math.abs(this.vel)<.0005)this.vel=0}}
  }
  draw(){
    const a=this.apart;for(const k in this.parts){const p=this.parts[k];p.mesh.position.set(p.off[0]*a,p.off[1]*a,p.off[2]*a)}
    if(this.parts.form)this.parts.form.mesh.visible=a>.04;
    const see=this.tape&&this.d?.type==='agbada';this.m.robe.transparent=this.m.robeBack.transparent=see;this.m.robe.opacity=this.m.robeBack.opacity=see?.28:1;this.m.robe.depthWrite=this.m.robeBack.depthWrite=!see;
    this.g.rotation.y=this.yaw;const H=this.cur.height,A=this.cam.aspect,tan=Math.tan(13*PI/180);
    const hF=mix(this.o.frame||212,300*Math.max(1,.8/A),a),wF=mix(this.d.type==='agbada'?148:118,235,a),dist=mix(Math.max(hF/2/tan,wF/2/tan/A),92+H*.05,this.focus),y=mix(this.o.mid??(98-a*2),H*.9,this.focus);
    this.cam.position.set(0,y+Math.sin(this.pitch)*dist,Math.cos(this.pitch)*dist);this.cam.lookAt(0,y,0);this.r.render(this.s,this.cam);this.o.onDraw?.(this);
  }
  where(v){const p=v.clone();this.g.localToWorld(p);p.project(this.cam);return[(p.x+1)/2*this.box.clientWidth,(1-p.y)/2*this.box.clientHeight]}
  pieces(){return Object.values(this.parts).filter(p=>p.mesh.visible&&p.label).map(p=>{const b=p.mesh.geometry;b.computeBoundingBox();const c=b.boundingBox.getCenter(new T.Vector3()).add(p.mesh.position);if(!/Trousers|Sleeve|Cap/.test(p.label))c.y=b.boundingBox.min.y+8;return[p.label,this.where(c)]})}
  loop(){if(this.raf||!this.cur)return;let last=performance.now();const f=n=>{this.raf=0;if(!this.seen||document.hidden)return;const dt=Math.min(.1,(n-last)/1000);last=n;this.step(dt);this.draw();this.raf=requestAnimationFrame(f)};this.raf=requestAnimationFrame(f);if(!this.vis){this.vis=true;document.addEventListener('visibilitychange',()=>document.hidden||this.loop())}}
  // A still picture, for saving
  picture(bg){const w=1080,h=1350,s=[this.box.clientWidth,this.box.clientHeight],pr=this.r.getPixelRatio();this.r.setPixelRatio(1);this.r.setSize(w,h,false);this.cam.aspect=w/h;this.cam.updateProjectionMatrix();this.draw();
    const c=document.createElement('canvas');c.width=w;c.height=h;const x=c.getContext('2d');x.fillStyle=bg;x.fillRect(0,0,w,h);x.drawImage(this.r.domElement,0,0);this.r.setPixelRatio(pr);this.r.setSize(...s);this.cam.aspect=s[0]/s[1];this.cam.updateProjectionMatrix();this.draw();return c}
}
