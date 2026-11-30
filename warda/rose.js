import * as THREE from 'three';
import {RoomEnvironment} from 'three/addons/environments/RoomEnvironment.js';
const cl=(x,a=0,b=1)=>Math.min(b,Math.max(a,x)),lerp=(a,b,x)=>a+(b-a)*x;
const eio=x=>x<.5?4*x*x*x:1-Math.pow(-2*x+2,3)/2;
const reduce=matchMedia('(prefers-reduced-motion: reduce)').matches;
const $=id=>document.getElementById(id);
const GA=137.5*Math.PI/180,NP=34,SU=18,SV=24;

const canvas=$('gl');
const R=new THREE.WebGLRenderer({canvas,antialias:true});
R.setPixelRatio(Math.min(devicePixelRatio,2));
R.toneMapping=THREE.ACESFilmicToneMapping;R.toneMappingExposure=.95;
const S=new THREE.Scene();S.background=new THREE.Color(0x0A0A0B);
const pm=new THREE.PMREMGenerator(R);S.environment=pm.fromScene(new RoomEnvironment(),.04).texture;S.environmentIntensity=.22;
const cam=new THREE.PerspectiveCamera(36,1,.02,60);
S.add(new THREE.HemisphereLight(0x55443c,0x080606,.8));
const key=new THREE.DirectionalLight(0xffe2c8,2.2);key.position.set(2,4,3);S.add(key);
const rim=new THREE.DirectionalLight(0xff6a1a,2.4);rim.position.set(-3,1.5,-2.5);S.add(rim);
const fill=new THREE.PointLight(0xffb366,3,6,1.5);fill.position.set(.8,.6,1.4);S.add(fill);

const rose=new THREE.Group();rose.scale.setScalar(.58);S.add(rose);
const mat=new THREE.MeshPhysicalMaterial({vertexColors:true,roughness:.55,sheen:1,sheenRoughness:.45,sheenColor:new THREE.Color(0xff5a3c),side:THREE.DoubleSide,clearcoat:.15});
const petals=[];
for(let i=0;i<NP;i++){const g=new THREE.PlaneGeometry(1,1,SU,SV);g.setAttribute('color',new THREE.BufferAttribute(new Float32Array(g.attributes.position.count*3),3));const m=new THREE.Mesh(g,mat);rose.add(m);petals.push(m);}
const stem=new THREE.Mesh(new THREE.CylinderGeometry(.028,.034,2.2,16),new THREE.MeshStandardMaterial({color:0x1f2a1a,roughness:.6}));stem.position.y=-1.1;rose.add(stem);
const recep=new THREE.Mesh(new THREE.SphereGeometry(.11,24,16),new THREE.MeshStandardMaterial({color:0x26321f,roughness:.6}));recep.scale.y=.8;rose.add(recep);

function petalPoint(i,u,v,b,out){
 const f=i/(NP-1),fe=Math.pow(f,.8);
 const L=lerp(.32,.92,Math.pow(f,.6)),Wd=lerp(.30,.78,fe);
 const tilt=lerp(lerp(.03,.22,f),lerp(.18,1.18,Math.pow(f,1.15)),b);
 const curl=b*lerp(.05,.85,f),r0=lerp(.015,.16,f);
 const wv=v<.62?Math.pow(v/.62,.55)*(.25+.75*Math.pow(v/.62,.4)):Math.sqrt(Math.max(0,1-Math.pow((v-.62)/.4,2)));
 const x=u*Wd*wv*.5,a0=tilt+curl*v*v*.75;
 const py=L*v*Math.cos(a0)*(1-.08*v)+lerp(.06,0,f),pz=L*v*Math.sin(a0);
 const Rr=r0+pz,rr=Rr+lerp(1.5,.8,f)*x*x,a=x/Math.max(Rr,.07)*.85,phi=i*GA,X=rr*Math.sin(a),Z=rr*Math.cos(a);
 out[0]=X*Math.cos(phi)+Z*Math.sin(phi);out[1]=py;out[2]=-X*Math.sin(phi)+Z*Math.cos(phi);return out;}
const tmp=[0,0,0];let lastB=-1;
function updateRose(b){if(Math.abs(b-lastB)<1e-4)return;lastB=b;
 for(let i=0;i<NP;i++){const g=petals[i].geometry,p=g.attributes.position,c=g.attributes.color,f=i/(NP-1);let n=0;
  for(let y=0;y<=SV;y++)for(let x=0;x<=SU;x++){const u=x/SU*2-1,v=1-y/SV;petalPoint(i,u,v,b,tmp);p.setXYZ(n,tmp[0],tmp[1],tmp[2]);
   const e=Math.pow(v,1.4),dk=lerp(.22,1,e)*lerp(1,.78,f);c.setXYZ(n,lerp(.16,.62,e)*dk+.02,lerp(.004,.03,e)*dk,lerp(.012,.045,e)*dk);n++;}
  p.needsUpdate=true;c.needsUpdate=true;g.computeVertexNormals();}}

let W=0,H=0;
function resize(){W=innerWidth;H=innerHeight;R.setSize(W,H,false);cam.aspect=W/H;cam.fov=W/H<1?40:30;cam.updateProjectionMatrix();}
addEventListener('resize',resize);resize();

let px=0,py=0,tx=0,ty=0;
addEventListener('pointermove',e=>{tx=e.clientX/W*2-1;ty=e.clientY/H*2-1;},{passive:true});
let scr=0;const readScroll=()=>{const max=document.querySelector('.spacer').offsetHeight-H;scr=cl(scrollY/Math.max(1,max));};
addEventListener('scroll',readScroll,{passive:true});readScroll();

const v3=new THREE.Vector3();
const clock=new THREE.Clock();let shown=0;
function frame(){
 const t=clock.getElapsedTime();
 shown+=(scr-shown)*(reduce?1:.08);
 const b=eio(cl(shown*1.15));updateRose(b);
 px+=(tx-px)*.06;py+=(ty-py)*.06;
 rose.rotation.y=(reduce?0:t*.1)+px*.9;
 // camera: side view (bud) -> high 3/4 (open) -> top (spiral)
 const portrait=W/H<1,d=portrait?3.4:2.9;
 const el=lerp(.25,1.35,eio(cl(shown*1.1)))-py*.25;
 cam.position.set(0,.15+Math.sin(el)*d,Math.cos(el)*d);cam.lookAt(0,lerp(.25,.15,shown),0);
 R.render(S,cam);
 // UI
 const tl=1-cl(shown*5);$('title').style.opacity=tl;$('hint').style.opacity=shown>.95?0:1;
 $('meter').innerHTML=`BLOOM <b>${Math.round(b*100)}%</b> · 34 PETALS · 137.5°`;
 rose.updateMatrixWorld();petalPoint(21,0,1,b,tmp);v3.set(tmp[0],tmp[1],tmp[2]).applyMatrix4(rose.matrixWorld).project(cam);
 const sx=(v3.x+1)/2*W,sy=(1-v3.y)/2*H,tb=$('tb');const vis=shown>.08&&shown<.98&&v3.z<1&&sx>40&&sx<W-120&&sy>90&&sy<H-60;
 tb.style.opacity=vis?1:0;tb.style.transform=`translate(${sx-32}px,${sy-32}px)`;
 $('tbl').textContent=`P_21 · θ ${(21*137.5%360).toFixed(1)}°`;$('tbe').textContent=`r ${Math.hypot(tmp[0],tmp[2]).toFixed(3)} · y ${tmp[1].toFixed(3)}`;
 requestAnimationFrame(frame);}
updateRose(0);requestAnimationFrame(frame);
