/* Forge Meridian AI: 3D-блок платформы инженерной аналитики на главной.
   Three.js r128 и OrbitControls лежат в /assets/vendor и грузятся, только когда блок появляется на экране.
   Интерактив работает на компьютерах, планшетах и телефонах.
   На сенсорных экранах: свайп вбок крутит сцену, вертикальный свайп листает страницу, щипок - масштаб, тап по оборудованию - данные.
   Статичная картинка: без WebGL, при отключенной анимации, в режиме экономии трафика и на телефонах с памятью до 2 ГБ. */
(function(){
'use strict';
const root=document.getElementById('p3d');if(!root)return;
let T;try{T=JSON.parse(document.getElementById('p3d-i18n').textContent)}catch(e){return}
function webgl(){try{const c=document.createElement('canvas');return !!(window.WebGLRenderingContext&&(c.getContext('webgl')||c.getContext('experimental-webgl')))}catch(e){return false}}
const lowEnd=!!((navigator.deviceMemory&&navigator.deviceMemory<=2)||(navigator.connection&&navigator.connection.saveData));
const touch=matchMedia('(pointer:coarse)').matches;
const want3d=webgl()&&!matchMedia('(prefers-reduced-motion: reduce)').matches&&!lowEnd;
function run(){
if(run.done)return;run.done=1;

const STEPS=[
 {k:T.s[0],t:T.s[1],p:T.s[2]},
 {k:T.s[3],t:T.s[4],p:T.s[5]},
 {k:T.s[6],t:T.s[7],p:T.s[8]},
 {k:T.s[9],t:T.s[10],p:T.s[11]},
 {k:T.s[12],t:T.s[13],p:T.s[14]}
];
const box=document.getElementById('p3d-box'),cv=document.getElementById('p3d-c'),tagsEl=document.getElementById('p3d-tags');
const reduce=matchMedia('(prefers-reduced-motion: reduce)').matches;
let ok=true;try{if(!window.THREE||!THREE.OrbitControls)throw 0;const t=document.createElement('canvas');if(!(t.getContext('webgl')||t.getContext('experimental-webgl')))throw 0}catch(e){ok=false}
const stepsEl=document.getElementById('p3d-steps');
if(touch)document.getElementById('p3d-hint').textContent=T.s[15];
stepsEl.innerHTML='<button class="play" id="p3d-play" aria-label="'+T.s[17]+'">❚❚</button>'+STEPS.map((s,i)=>`<button data-i="${i}">${s.k}<span class="bar"></span></button>`).join('');
let cur=0,playing=!reduce,tStep=0,activeBar=null;const DUR=4.2;
const pb=document.getElementById('p3d-play');function setPlay(v){playing=v;pb.textContent=v?'❚❚':'▶';pb.setAttribute('aria-label',v?T.s[17]:T.s[18])}setPlay(playing);
function setStep(i){cur=i;tStep=0;const s=STEPS[i];document.getElementById('p3d-nowK').textContent=s.k;document.getElementById('p3d-nowT').textContent=s.t;document.getElementById('p3d-nowP').textContent=s.p;stepsEl.querySelectorAll('button[data-i]').forEach(b=>{b.classList.toggle('on',+b.dataset.i===i);const r=b.querySelector('.bar');if(r)r.style.width='0%'});activeBar=stepsEl.querySelector('button.on .bar')}
stepsEl.addEventListener('click',e=>{const b=e.target.closest('button');if(!b)return;if(b.id==='p3d-play'){setPlay(!playing);return}setPlay(false);setStep(+b.dataset.i)});
setStep(0);
if(!ok){root.classList.add('is-static')}else{
{const st=document.createElement('style');st.textContent='#p3d-c{touch-action:pan-y}.p3d-tag,.p3d-chip,.p3d-trend{left:0;top:0;will-change:transform}@media(max-width:1100px){.p3d.is-live .p3d-steps .play{display:block}.p3d.is-live .p3d-hint{bottom:10px}.p3d.is-live .p3d-box{overflow:hidden}}@media(max-width:600px){.p3d.is-live .p3d-box{aspect-ratio:1/1}}';document.head.appendChild(st)}
const C={mint:0x8fd9c4,yel:0xffbd17,grn:0x0a7164,body:0x06463f,dark:0x042f2b,red:0xff6b5a};
const renderer=new THREE.WebGLRenderer({canvas:cv,antialias:true,alpha:true});
renderer.setPixelRatio(Math.min(devicePixelRatio,2));
const scene=new THREE.Scene();scene.fog=new THREE.Fog(0x022b28,44,90);
const cam=new THREE.PerspectiveCamera(38,1,0.1,200);
const ctl=new THREE.OrbitControls(cam,cv);ctl.enableDamping=true;ctl.dampingFactor=.06;ctl.target.set(0,6.6,0);ctl.minDistance=16;ctl.maxDistance=60;ctl.maxPolarAngle=Math.PI*.47;ctl.enablePan=false;ctl.autoRotate=false;ctl.autoRotateSpeed=.35;
scene.add(new THREE.HemisphereLight(0xcff5ea,0x01201d,.9));const dl=new THREE.DirectionalLight(0xffffff,.75);dl.position.set(8,16,10);scene.add(dl);
const grid=new THREE.GridHelper(44,44,C.grn,C.grn);grid.material.transparent=true;grid.material.opacity=.35;scene.add(grid);
const floor=new THREE.Mesh(new THREE.CircleGeometry(22,64),new THREE.MeshBasicMaterial({color:0x01231f,transparent:true,opacity:.6}));floor.rotation.x=-Math.PI/2;floor.position.y=-.01;scene.add(floor);
const parts={},pick=[];
function solid(geo,name,pos,rot){const m=new THREE.Mesh(geo,new THREE.MeshStandardMaterial({color:C.body,roughness:.55,metalness:.25,transparent:true,opacity:.92}));const e=new THREE.LineSegments(new THREE.EdgesGeometry(geo,18),new THREE.LineBasicMaterial({color:C.mint,transparent:true,opacity:.85}));const g=new THREE.Group();g.add(m,e);g.position.set(...pos);if(rot)g.rotation.set(...rot);scene.add(g);if(name){parts[name]=parts[name]||[];parts[name].push({m,e});m.userData.part=name;pick.push(m)}return g}
function lathe(pts,seg){return new THREE.LatheGeometry(pts.map(p=>new THREE.Vector2(p[0],p[1])),seg||28)}
const DZ=5.6,SZ=-6.5;const mark0=scene.children.length;
// газовая турбина: компрессор - камера - турбина
solid(lathe([[0,0],[.7,0],[.95,.8],[1.05,2.2],[1.25,3.2],[1.35,4.4],[1.2,5],[0,5]]),'gt',[-8.6,2,0],[0,0,-Math.PI/2]);
solid(new THREE.BoxGeometry(6.2,.7,2.4),'gt',[-6,.35,0]);
// генератор ГТ
solid(new THREE.CylinderGeometry(.95,.95,2.6,28),'gen1',[-11,2,0],[0,0,Math.PI/2]);solid(new THREE.BoxGeometry(3,1.05,2.2),null,[-11,.52,0]);solid(new THREE.CylinderGeometry(.18,.18,1,12),null,[-9.2,2,0],[0,0,Math.PI/2]);
// диффузор к котлу
solid(lathe([[1.2,0],[1.45,.9],[1.7,1.9],[1.75,2.4],[0,2.4]]),'hrsg',[-3.6,2,0],[0,0,-Math.PI/2]);
// котел-утилизатор и дымовая труба
const hr=solid(new THREE.BoxGeometry(3.6,6,3.4),'hrsg',[0.6,3,0]);
for(let i=0;i<6;i++){const l=new THREE.LineSegments(new THREE.EdgesGeometry(new THREE.BoxGeometry(3.62,.02,3.42)),new THREE.LineBasicMaterial({color:C.mint,transparent:true,opacity:.35}));l.position.set(.6,.9+i*.85,0);scene.add(l)}
solid(new THREE.CylinderGeometry(.42,.55,5.5,24),'hrsg',[1.7,8.75,-.95]);
solid(new THREE.CylinderGeometry(.48,.48,3.6,24),'hrsg',[-.35,6.5,0],[Math.PI/2,0,0]);[-1.8,1.8].forEach(z=>solid(new THREE.SphereGeometry(.48,20,12,0,Math.PI*2,0,Math.PI/2),'hrsg',[-.35,6.5,z],[z>0?Math.PI/2:-Math.PI/2,0,0]));
// паровая турбина и генератор
solid(lathe([[0,0],[.75,0],[1.1,1.2],[1.35,2.6],[1.1,3.4],[0,3.4]]),'st',[5.6,1.7,0],[0,0,-Math.PI/2]);solid(new THREE.BoxGeometry(4.2,.5,2.4),null,[7.2,.25,0]);solid(new THREE.CylinderGeometry(.42,.42,.9,20),'st',[6.4,2.95,0]);solid(new THREE.CylinderGeometry(.18,.18,1,12),null,[9.4,1.7,0],[0,0,Math.PI/2]);
solid(new THREE.CylinderGeometry(.95,.95,2.6,28),'gen2',[11,1.7,0],[0,0,Math.PI/2]);solid(new THREE.BoxGeometry(3,.5,2.2),null,[11,.25,0]);
// конденсатор и питательный насос
solid(new THREE.BoxGeometry(2.6,1.2,2),'st',[7.4,.85,2.6]);
const pump=solid(new THREE.CylinderGeometry(.42,.42,1.3,20),'pump',[3.6,.75,2.6],[0,0,Math.PI/2]);solid(new THREE.BoxGeometry(1.6,.3,1),null,[3.6,.15,2.6]);
// трубопроводы
function route(pts,rad){const cp=new THREE.CurvePath();const V=pts.map(p=>new THREE.Vector3(...p));let a=V[0].clone();for(let i=1;i<V.length;i++){const b=V[i];if(i<V.length-1){const n=V[i+1];const d1=b.clone().sub(a),d2=n.clone().sub(b);const r=Math.min(rad,d1.length()/2,d2.length()/2);const p1=b.clone().sub(d1.normalize().multiplyScalar(r)),p2=b.clone().add(d2.normalize().multiplyScalar(r));cp.add(new THREE.LineCurve3(a,p1));cp.add(new THREE.QuadraticBezierCurve3(p1,b.clone(),p2));a=p2}else cp.add(new THREE.LineCurve3(a,b))}return cp}
const pipes=[];
function pipe(pts,r,rad){const cu=route(pts,rad||.6);const g=new THREE.TubeGeometry(cu,240,r||.16,14,false);const m=new THREE.Mesh(g,new THREE.MeshStandardMaterial({color:C.grn,roughness:.35,metalness:.45}));scene.add(m);[0,1].forEach(t=>{const p=cu.getPoint(t),tg=cu.getTangent(t);const f=new THREE.Mesh(new THREE.TorusGeometry((r||.16)*1.55,(r||.16)*.38,8,24),new THREE.MeshStandardMaterial({color:C.mint,roughness:.4}));f.position.copy(p).addScaledVector(tg,t?-.06:.06);f.lookAt(p.clone().add(tg));scene.add(f)});pipes.push(cu);return cu}
pipe([[-.35,6.98,0],[-.35,8.3,0],[6.4,8.3,0],[6.4,3.4,0]],.2,.7);[1.6,3.4,5.2].forEach(x=>{solid(new THREE.BoxGeometry(.16,8.1,.16),null,[x,4.05,.5]);solid(new THREE.BoxGeometry(.16,8.1,.16),null,[x,4.05,-.5]);solid(new THREE.BoxGeometry(.2,.14,1.3),null,[x,8.02,0])});
pipe([[6.1,.75,2.6],[4.25,.75,2.6]],.14,.3);
pipe([[2.95,.75,2.6],[2.0,.75,2.6],[2.0,1.7,2.6],[2.0,1.7,1.7]],.14,.35);
scene.children.slice(mark0).forEach(o=>o.position.z+=DZ);
// ядро платформы
const coreP=new THREE.Vector3(0,15,0);
const core=new THREE.Group();core.position.copy(coreP);scene.add(core);
const ico=new THREE.Mesh(new THREE.IcosahedronGeometry(1.25,1),new THREE.MeshStandardMaterial({color:C.grn,emissive:C.grn,emissiveIntensity:.55,roughness:.3,transparent:true,opacity:.9}));
const icoE=new THREE.LineSegments(new THREE.EdgesGeometry(ico.geometry),new THREE.LineBasicMaterial({color:C.mint}));core.add(ico,icoE);
const rings=[2.1,2.8].map((r,i)=>{const t=new THREE.Mesh(new THREE.TorusGeometry(r,.035,8,96),new THREE.MeshBasicMaterial({color:i?C.mint:C.yel,transparent:true,opacity:.7}));t.rotation.x=Math.PI/2+(i?.35:-.25);core.add(t);return t});
// выходы
function node(pos,col){const g=new THREE.Group();g.position.copy(pos);const s=new THREE.Mesh(new THREE.OctahedronGeometry(.62,0),new THREE.MeshStandardMaterial({color:C.dark,emissive:col,emissiveIntensity:.15,roughness:.4}));const e=new THREE.LineSegments(new THREE.EdgesGeometry(s.geometry),new THREE.LineBasicMaterial({color:col}));g.add(s,e);scene.add(g);return {g,s}}
const engP=new THREE.Vector3(-7.8,14.2,0),resP=new THREE.Vector3(7.8,14.2,0);
const eng=node(engP,C.mint),res=node(resP,C.yel);
// волна сигнала
const wave=new THREE.Mesh(new THREE.RingGeometry(.6,.72,48),new THREE.MeshBasicMaterial({color:C.yel,transparent:true,opacity:0,side:THREE.DoubleSide}));wave.rotation.x=-Math.PI/2;wave.position.set(3.6,.05,2.6+DZ);scene.add(wave);
// потоки частиц
const srcs=[[-6.1,3.4,0],[-11,3.0,0],[0.6,6.1,0],[1.7,11.5,-.95],[7.8,3.1,0],[11,2.8,0],[3.6,1.3,2.6]].map(p=>new THREE.Vector3(p[0],p[1],p[2]+DZ));
function curve(a,b,lift){const m=a.clone().lerp(b,.5);m.y+=lift;return new THREE.QuadraticBezierCurve3(a,m,b)}
const flows=[];
function flow(curves,n,col,size){const pos=new Float32Array(n*3);const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.BufferAttribute(pos,3));const mat=new THREE.PointsMaterial({color:col,size:size||.22,transparent:true,opacity:0,depthWrite:false,blending:THREE.AdditiveBlending});const pts=new THREE.Points(g,mat);scene.add(pts);const seeds=[...Array(n)].map((_,i)=>({c:i%curves.length,o:Math.random()}));
 const lines=curves.map(c=>{const lg=new THREE.BufferGeometry().setFromPoints(c.getPoints(40));const l=new THREE.Line(lg,new THREE.LineBasicMaterial({color:col,transparent:true,opacity:0}));scene.add(l);return l});
 const f={pts,mat,seeds,curves,lines,on:0};flows.push(f);return f}
// источники вне оборудования: история работ и документы
// корпоративные источники: ряд за станцией, симметрично относительно ядра
const SRC=[['rack',-10,T.s[19]],['store',-5,T.s[20]],['lab',0,T.s[21]],['docs',5,T.s[22]],['oem',10,T.s[23]]].map(([k,x,n])=>({k,n,p:new THREE.Vector3(x,0,SZ)}));
solid(new THREE.BoxGeometry(24.6,.18,3.2),null,[0,.09,SZ]);
const leds=[];
SRC.forEach(({k,p})=>{const Y=.18;
 if(k==='rack'){solid(new THREE.BoxGeometry(1.5,3.2,1.1),'rack',[p.x,Y+1.6,p.z]);for(let i=0;i<7;i++){const l=new THREE.LineSegments(new THREE.EdgesGeometry(new THREE.BoxGeometry(1.36,.02,1.12)),new THREE.LineBasicMaterial({color:0xffd77a,transparent:true,opacity:.55}));l.position.set(p.x,Y+.4+i*.41,p.z);scene.add(l);const d=new THREE.Mesh(new THREE.SphereGeometry(.06,8,6),new THREE.MeshBasicMaterial({color:0xffd77a}));d.position.set(p.x+.45,Y+.6+i*.41,p.z+.56);scene.add(d);leds.push(d)}}
 if(k==='store'){solid(new THREE.BoxGeometry(2.6,2.6,1.1),'store',[p.x,Y+1.3,p.z]);[0,1,2].forEach(r=>[-.8,0,.8].forEach((dx,j)=>{if((r+j)%3===2)return;const b=solid(new THREE.BoxGeometry(.62,.5,.7),'store',[p.x+dx,Y+.38+r*.85,p.z+.15]);b.children[1].material.color.setHex(0xffd77a)}))}
 if(k==='docs'){solid(new THREE.BoxGeometry(2.2,.9,1.6),null,[p.x,Y+.45,p.z]);for(let i=0;i<7;i++){const sh=solid(new THREE.BoxGeometry(1.5,.07,2.0),'docs',[p.x+Math.sin(i*2.1)*.08,Y+.95+i*.09,p.z+Math.cos(i*1.7)*.06],[0,Math.sin(i*1.3)*.18,0]);sh.children[1].material.color.setHex(0xffffff)}}
 if(k==='lab'){solid(new THREE.BoxGeometry(2.4,.9,1.3),null,[p.x,Y+.45,p.z]);[[-.75,.34,.75,'c'],[-.2,.26,1.05,'f'],[.35,.22,.65,'c'],[.85,.28,.9,'f']].forEach(([dx,rr,hh,t])=>{const g=t==='c'?new THREE.CylinderGeometry(rr,rr,hh,16):new THREE.CylinderGeometry(.08,rr,hh,16);const b=solid(g,'lab',[p.x+dx,Y+.9+hh/2,p.z],null);b.children[1].material.color.setHex(0xffffff)});}
 if(k==='oem'){[-0.55,0,0.55].forEach((dx,i)=>{const b=solid(new THREE.BoxGeometry(.42,2.2-i*.25,1.5),'oem',[p.x+dx,Y+1.1-i*.12,p.z],[0,0,i===2?-.12:0]);b.children[1].material.color.setHex(0xffffff)});}
});





const fIn=flow(srcs.map(s=>curve(s,coreP,3)),140,C.mint,.2);
const fHist=flow(SRC.filter(s=>s.k==='rack'||s.k==='store').map(s=>curve(new THREE.Vector3(s.p.x,3.2,s.p.z),coreP,2.6)),40,0xffd77a,.22);
const fDocs=flow(SRC.filter(s=>s.k==='docs'||s.k==='oem'||s.k==='lab').map(s=>curve(new THREE.Vector3(s.p.x,2.6,s.p.z),coreP,2.6)),56,0xffffff,.22);
const fEng=flow([curve(coreP,engP,1.6)],34,C.yel,.26);
const pumpTop=new THREE.Vector3(3.6,1.3,2.6+DZ);
const fWork=flow([curve(engP,pumpTop,4)],30,C.yel,.24);
const fRes=flow([curve(pumpTop,resP,6)],30,0x54ee92,.24);
const loopC=curve(resP,coreP,-4.2);const fLoop=flow([loopC],26,0x54ee92,.26);
// среда в трубах
const pf=pipes.map((cu,i)=>{const n=i?16:46;const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.BufferAttribute(new Float32Array(n*3),3));const m=new THREE.PointsMaterial({color:i?0x8fd9c4:0xffffff,size:i?.16:.2,transparent:true,opacity:.75,depthWrite:false,blending:THREE.AdditiveBlending});const pt=new THREE.Points(g,m);scene.add(pt);return {cu,g,n,sp:i?.09:.16}});
// датчики
const SENS=[[-7.2,3.3,.4],[-5.2,3.25,.6],[-11,2.95,.4],[.6,4.2,1.72],[-.35,6.95,.9],[6.4,3.42,.2],[8.1,2.95,.6],[11,2.65,.4],[3.6,1.2,2.6]];
const sens=SENS.map((q,i)=>{const d=new THREE.Mesh(new THREE.SphereGeometry(.11,12,8),new THREE.MeshBasicMaterial({color:i===8?C.yel:C.mint}));d.position.set(q[0],q[1],q[2]+DZ);scene.add(d);return d});
// подписи
const TAGS=[[T.s[24],[-6.2,3.8,0+DZ],'gt'],[T.s[25],[-11,3.6,0+DZ],'gen1'],[T.s[26],[0.9,6.4,1.9+DZ],'hrsg'],[T.s[27],[8.7,3.1,0+DZ],'st'],[T.s[25],[11,3.2,0+DZ],'gen2'],[T.s[28],[3.6,1.9,2.6+DZ],'pump'],[T.s[29],[coreP.x,coreP.y+3.4,coreP.z],'core'],[T.s[30],[engP.x,engP.y+1.3,engP.z],'eng'],[T.s[31],[resP.x,resP.y+1.3,resP.z],'res'],...SRC.map(q=>[q.n,[q.p.x,q.k==='store'||q.k==='docs'?2.9:5.0,q.p.z],q.k]),[T.s[32],[0,0,0],'loop']];
const loopMid=loopC.getPoint(.5);
tagsEl.innerHTML=TAGS.map((t,i)=>`<div class="p3d-tag${t[2]==='core'?' core':''}${t[2]==='rack'||t[2]==='store'?' src':''}${t[2]==='docs'||t[2]==='oem'||t[2]==='lab'?' doc':''}${t[2]==='loop'?' loop':''}${['core','eng','res','pump','rack','store','lab','docs','oem','loop'].includes(t[2])?'':' eq'}" id="p3d-tg${i}">${t[0]}</div>`).join('')+[T.s[33],T.s[34],T.s[35],T.s[3]].map((c,i)=>`<div class="p3d-chip" id="p3d-ch${i}">${c}</div>`).join('');
const chips=[0,1,2,3].map(i=>document.getElementById('p3d-ch'+i));
const SHORT={rack:T.s[36],store:T.s[37],lab:T.s[38],docs:T.s[39],oem:T.s[40],eng:T.s[9],res:T.s[12]};
function shortTags(){const n=box.clientWidth<760;TAGS.forEach((t,i)=>{if(SHORT[t[2]])tagEls[i].textContent=n?SHORT[t[2]]:t[0]});tagW.fill(0)}
const tagEls=TAGS.map((t,i)=>document.getElementById('p3d-tg'+i)),tagV=TAGS.map(t=>new THREE.Vector3(...t[1]));
// на телефоне и планшете только подписи текущего шага
const MOBK=[['pump'],['rack','store','lab','docs','oem'],[],['eng','pump'],['res','loop']];
const tagW=new Array(TAGS.length).fill(0),tagH=new Array(TAGS.length).fill(0),tagHide=new Array(TAGS.length).fill(false),PL=TAGS.map((t,i)=>({i,x:0,y:0,w:0,h:0}));
if(document.fonts)document.fonts.ready.then(()=>tagW.fill(0));
let intro=reduce?1:0,camD=37,manual=false,hover=null,uAz=0,uAzT=0,zoom=1,zoomT=1,boxW=0,boxH=0;
const FOCUS=[[1.2,5.8,3.2],[0,6.6,0],[0,8,0],[0,7.6,.6],[0,7.6,.6]].map(p=>new THREE.Vector3(...p));
ctl.addEventListener('start',()=>{manual=true});
stepsEl.addEventListener('click',()=>{manual=false});
const INFO={gt:[T.s[24],[[T.s[41],T.s[42]],[T.s[43],'598 °C']]],gen1:[T.s[44],[[T.s[45],'86%'],[T.s[46],'74 °C']]],hrsg:[T.s[26],[[T.s[47],T.s[48]],[T.s[49],'92 °C']]],st:[T.s[27],[[T.s[41],T.s[50]],[T.s[51],T.s[52]]]],gen2:[T.s[53],[[T.s[45],'84%'],[T.s[46],'71 °C']]],pump:[T.s[28],[[T.s[54],'81 °C'],[T.s[55],T.s[56]]]],rack:[T.s[19],[[T.s[57],T.s[58]],[T.s[59],T.s[60]]]],store:[T.s[20],[[T.s[61],T.s[62]],[T.s[63],T.s[64]]]],docs:[T.s[22],[[T.s[65],T.s[66]],[T.s[67],T.s[68]]]],lab:[T.s[21],[[T.s[69],T.s[70]],[T.s[71],T.s[72]]]],oem:[T.s[23],[[T.s[73],T.s[74]],[T.s[75],T.s[76]]]]};
const tipEl=document.getElementById('p3d-tip'),trendEl=document.getElementById('p3d-trend'),trL=document.getElementById('p3d-trL'),trV=document.getElementById('p3d-trV');
const ray=new THREE.Raycaster(),mp=new THREE.Vector2();
function pickAt(cx,cy){const r=cv.getBoundingClientRect();mp.set((cx-r.left)/r.width*2-1,-(cy-r.top)/r.height*2+1);ray.setFromCamera(mp,cam);const hit=ray.intersectObjects(pick,false)[0];return hit?hit.object.userData.part:null}
function showTip(part,cx,cy){if(!part||!INFO[part]){tipEl.style.display='none';return}const r=cv.getBoundingClientRect();const [n,rows]=INFO[part];tipEl.innerHTML='<b>'+n+'</b>'+rows.map(x=>'<span>'+x[0]+'<i>'+x[1]+'</i></span>').join('')+T.s[77];tipEl.style.display='block';const x=cx-r.left,y=cy-r.top;tipEl.style.left=Math.max(8,Math.min(x+16,r.width-tipEl.offsetWidth-8))+'px';tipEl.style.top=Math.max(8,y-tipEl.offsetHeight-12)+'px'}
if(!touch){cv.addEventListener('pointermove',e=>{if(e.pointerType!=='mouse')return;hover=pickAt(e.clientX,e.clientY);showTip(hover,e.clientX,e.clientY)});
 cv.addEventListener('pointerleave',()=>{hover=null;tipEl.style.display='none'})}
else{
 // сенсорный экран: свои жесты вместо OrbitControls, чтобы страница продолжала листаться
 ctl.enabled=false;const P=new Map();let pinch0=0,z0=1,moved=false,sx=0,sy=0;
 const hintEl=document.getElementById('p3d-hint');hintEl.style.transition='opacity .5s';
 cv.addEventListener('pointerdown',e=>{if(e.pointerType==='mouse')return;hintEl.style.opacity='0';P.set(e.pointerId,{x:e.clientX,y:e.clientY});if(P.size===1){moved=false;sx=e.clientX;sy=e.clientY}if(P.size===2){const [a,b]=[...P.values()];pinch0=Math.hypot(a.x-b.x,a.y-b.y)||1;z0=zoomT;moved=true}});
 cv.addEventListener('pointermove',e=>{const q=P.get(e.pointerId);if(!q)return;const dx=e.clientX-q.x;q.x=e.clientX;q.y=e.clientY;if(Math.abs(e.clientX-sx)+Math.abs(e.clientY-sy)>10)moved=true;
  if(P.size===1)uAzT-=dx/Math.max(240,boxW)*Math.PI*1.3;else if(P.size===2){const [a,b]=[...P.values()];zoomT=Math.max(.72,Math.min(1.35,z0*pinch0/(Math.hypot(a.x-b.x,a.y-b.y)||1)))}});
 const end=e=>{if(!P.has(e.pointerId))return;P.delete(e.pointerId);if(e.type==='pointerup'&&!moved&&P.size===0){hover=pickAt(e.clientX,e.clientY);showTip(hover,e.clientX,e.clientY)}};
 ['pointerup','pointercancel'].forEach(t=>cv.addEventListener(t,end));
 stepsEl.addEventListener('click',()=>{hover=null;tipEl.style.display='none'});
}
function trendPts(up){let o='';for(let i=0;i<=24;i++){const x=i/24*160;const base=up?30-Math.max(0,(i-10))*1.55:26-Math.sin(i*.9)*1.2-(i>14?0:0);const y=up?base+Math.sin(i*1.3)*1.2:base;o+=x.toFixed(1)+','+y.toFixed(1)+' '}return o}
const plume=(()=>{const n=36,g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.BufferAttribute(new Float32Array(n*3),3));const m=new THREE.PointsMaterial({color:0xcfeee6,size:.55,transparent:true,opacity:.1,depthWrite:false});const pt=new THREE.Points(g,m);scene.add(pt);return {g,n,seed:[...Array(n)].map(()=>Math.random())}})();
function size(){const w=box.clientWidth,h=box.clientHeight;boxW=w;boxH=h;tagW.fill(0);renderer.setSize(w,h,false);cam.aspect=w/h;const d=(w<760?42:w<1100?40:43);camD=d;cam.position.set(.4+d*.55,7.2+d*.34,-1.2+d*.76);cam.fov=(w<760?44:38);if(w>=1100)cam.setViewOffset(w,h,-w*.1,0,w,h);else cam.clearViewOffset();cam.updateProjectionMatrix()}
const ro=new ResizeObserver(()=>{size();shortTags()});ro.observe(box);size();
const tmp=new THREE.Vector3();let last=performance.now(),visible=true,time=0;
new IntersectionObserver(es=>{visible=es[0].isIntersecting},{threshold:.05}).observe(box);
function hot(name,on,col){(parts[name]||[]).forEach(p=>{p.e.material.color.setHex(on?(col||C.yel):C.mint);p.m.material.emissive.setHex(on?(col||C.yel):0);p.m.material.emissiveIntensity=on?.28:0})}
function ease(x){return x<.5?2*x*x:1-Math.pow(-2*x+2,2)/2}
function frame(now){requestAnimationFrame(frame);if(!visible||document.hidden){last=now;return}
 const dt=Math.min((now-last)/1000,.05);last=now;time+=dt;
 if(playing){tStep+=dt;if(tStep>DUR)setStep((cur+1)%STEPS.length)}
 if(activeBar)activeBar.style.width=(playing?Math.min(tStep/DUR,1)*100:0)+'%';
 const s=cur;
 // подсветка
 hot('pump',s<=2||s===4,s===0?C.red:s===4?C.mint:C.yel);['gt','gen1','hrsg','st','gen2'].forEach(n=>hot(n,s===1&&Math.sin(time*3+n.length)>.2,C.yel));
 wave.material.opacity=s===0?(1-((time*.8)%1))*.9:0;const ws=1+((time*.8)%1)*4;wave.scale.set(ws,ws,ws);
 const late=tStep>1.6||!playing;const inT=s>=1&&s<=2?1:s>=3?.2:0;[fIn,fHist,fDocs].forEach(f=>f.on+=(inT-f.on)*dt*3);fEng.on+=((s>=3?1:0)-fEng.on)*dt*3;fWork.on+=(((s===3&&late)?1:s===4?.3:0)-fWork.on)*dt*3;fRes.on+=((s===4?1:0)-fRes.on)*dt*3;fLoop.on+=(((s===4&&late)?1:0)-fLoop.on)*dt*3;
 leds.forEach((d,i)=>d.material.color.setHex(Math.sin(time*(s===1?7:2)+i*1.9)>.3?0xffd77a:0x3a3420));
 const spin=s===2?2.6:.5;core.rotation.y+=dt*spin;rings[0].rotation.z+=dt*spin*.8;rings[1].rotation.z-=dt*spin*.6;
 ico.material.emissiveIntensity=.45+(s===2?.4+.3*Math.sin(time*6):0);rings[0].material.color.setHex(s===2?C.yel:C.yel);
 core.position.y=coreP.y+Math.sin(time*1.2)*.15;
 eng.s.material.emissiveIntensity=s>=3?.9:.12;res.s.material.emissiveIntensity=s>=4?1:.12;eng.g.rotation.y+=dt*.8;res.g.rotation.y+=dt*.8;
 flows.forEach(f=>{const vis=f.on>=.01;if(f.pts.visible!==vis){f.pts.visible=vis;f.lines.forEach(l=>l.visible=vis)}if(!vis)return;f.mat.opacity=f.on*.95;f.lines.forEach(l=>l.material.opacity=f.on*.28);const a=f.pts.geometry.attributes.position;f.seeds.forEach((sd,i)=>{const u=(sd.o+time*.32)%1;f.curves[sd.c].getPoint(u,tmp);a.setXYZ(i,tmp.x,tmp.y,tmp.z)});a.needsUpdate=true});
 if(intro<1)intro=Math.min(1,intro+dt/2.8);
 uAz+=(uAzT-uAz)*Math.min(1,dt*9);zoom+=(zoomT-zoom)*Math.min(1,dt*9);
 if(!manual){const az=(reduce?0:Math.sin(time*.14)*.16)+uAz,pol=.96,dist=camD*zoom*(1.45-.45*ease(intro)),T=ctl.target;cam.position.set(T.x+dist*Math.sin(pol)*Math.sin(az),T.y+dist*Math.cos(pol),T.z+dist*Math.sin(pol)*Math.cos(az))}
 pf.forEach(q=>{const a=q.g.attributes.position;for(let i=0;i<q.n;i++){q.cu.getPoint(((i/q.n)+time*q.sp*(s===1?2:1))%1,tmp);a.setXYZ(i,tmp.x,tmp.y,tmp.z+DZ)}a.needsUpdate=true});
 sens.forEach((d,i)=>{const bl=.5+.5*Math.sin(time*2.4+i*1.7);d.material.color.setHex(i===8&&s===0?C.red:i===8&&s===4?0x54ee92:(s===1?C.yel:C.mint));d.scale.setScalar(.8+bl*.6*(s<=1?1:.4))});
 if(!manual&&intro>=1){tmp.copy(FOCUS[s]);if(boxW<1100&&s>=2)tmp.y+=2.6;ctl.target.lerp(tmp,Math.min(1,dt*.9))}
 if(hover&&parts[hover])parts[hover].forEach(p=>p.e.material.color.setHex(0xffffff));
 {const a=plume.g.attributes.position;plume.seed.forEach((sd,i)=>{const u=(sd+time*.12)%1;a.setXYZ(i,1.7+Math.sin(sd*40+time)*.25*u+u*1.6,11.6+u*4.2,-.95+DZ+Math.cos(sd*30)*.3*u)});a.needsUpdate=true}
 ctl.update();renderer.render(scene,cam);
 const w=boxW,h=boxH;
 // подписи: размеры запоминаются, позиция через transform, запись в DOM один раз за кадр
 const pl=[];tagV.forEach((v,i)=>{const el=tagEls[i],k=TAGS[i][2];
  el.classList.toggle('hot',(k==='pump'&&(s===0||(s===3&&late)))||(k==='eng'&&s>=3)||(k==='res'&&s>=4));
  if(k==='loop')el.classList.toggle('on',s===4&&late);
  if(k==='pump'){const t=s===3&&late?T.s[78]:T.s[28];if(el.textContent!==t){el.textContent=t;tagW[i]=0}}
  tmp.copy(k==='loop'?loopMid:v);if(k==='core')tmp.y=core.position.y+3.4;tmp.project(cam);
  const hide=tmp.z>1||(w<1100&&k!=='core'&&!MOBK[s].includes(k));if(hide!==tagHide[i]){tagHide[i]=hide;el.style.display=hide?'none':''}if(hide)return;
  if(!tagW[i]){tagW[i]=el.offsetWidth;tagH[i]=el.offsetHeight}
  const hw=tagW[i]/2+6,q=PL[i];q.x=Math.max(hw,Math.min(w-hw,(tmp.x+1)/2*w));q.y=Math.max(tagH[i]+6,(1-tmp.y)/2*h);q.w=tagW[i];q.h=tagH[i];pl.push(q)});
 pl.sort((a,b)=>a.y-b.y);for(let i=1;i<pl.length;i++){const a=pl[i];for(let j=0;j<i;j++){const b=pl[j];if(Math.abs(a.x-b.x)<(a.w+b.w)/2+4&&Math.abs(a.y-b.y)<(a.h+b.h)/2+3)a.y=b.y+(a.h+b.h)/2+3}}
 pl.forEach(q=>{tagEls[q.i].style.transform='translate3d('+q.x.toFixed(1)+'px,'+q.y.toFixed(1)+'px,0) translate(-50%,-100%)'});
 chips.forEach((el,i)=>{const on=s===2;el.classList.toggle('on',on);const ang=time*.35+i*Math.PI/2;const cr=w<760?6:4.4;tmp.set(core.position.x+Math.cos(ang)*cr,core.position.y-.6+Math.sin(ang)*(w<760?1.9:1.1),core.position.z+Math.sin(ang)*cr).project(cam);el.style.transform='translate3d('+((tmp.x+1)/2*w).toFixed(1)+'px,'+((1-tmp.y)/2*h).toFixed(1)+'px,0) translate(-50%,-50%)';const zi=tmp.z<0.985?'2':'1';if(el.style.zIndex!==zi)el.style.zIndex=zi});
 {const showT=s===0||s===4;trendEl.classList.toggle('on',showT);if(showT){tmp.set(3.6,4.1,2.6+DZ).project(cam);const hw=113;trendEl.style.transform='translate3d('+Math.max(hw,Math.min(w-hw,(tmp.x+1)/2*w)).toFixed(1)+'px,'+((1-tmp.y)/2*h).toFixed(1)+'px,0) translate(-50%,-100%)';const up=s===0;if(trendEl.dataset.m!==String(up)){trendEl.dataset.m=String(up);trL.setAttribute('points',trendPts(up));trL.setAttribute('stroke',up?'#ff6b5a':'#8fd9c4');trV.textContent=up?T.s[79]:T.s[80];trV.style.color=up?'#ff6b5a':'#8fd9c4';trendEl.style.borderColor=up?'rgba(255,107,90,.7)':'rgba(143,217,196,.6)'}}}
}
requestAnimationFrame(frame);
}

if(ok)root.classList.add('is-live');
}
if(!want3d){root.classList.add('is-static');run();return}
function load(src){return new Promise((ok,no)=>{const s=document.createElement('script');s.src=src;s.onload=ok;s.onerror=no;document.head.appendChild(s)})}
const io=new IntersectionObserver(es=>{if(!es[0].isIntersecting)return;io.disconnect();
 const v=root.dataset.v||'1';
 load('/assets/vendor/three.min.js?v='+v).then(()=>load('/assets/vendor/OrbitControls.js?v='+v)).then(run).catch(()=>{root.classList.add('is-static');run()})},{rootMargin:'200px'});
io.observe(root);
})();
